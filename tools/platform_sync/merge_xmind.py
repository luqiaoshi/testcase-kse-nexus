#!/usr/bin/env python3
"""把本地 md/xmind 的变更合并进「平台导出的 xmind」，产出可走【导入更新】的文件。

为什么不能直接导本地生成的 xmind：
    平台【导入更新】按 xmind 里每条用例的 `id: <平台用例ID>` 子节点匹配，
    本地生成的文件没有这个节点，平台会把 158 条全部当新用例建，
    结果是 133 + 158 = 291 条并存。

做法：
    1. 平台导出文件作骨架，用例 topic 的 id 属性 + `id: xxx` 子节点原样保留
    2. 同名同路径 / 改名映射 / 同名换路径 三种方式匹配到的用例 → 替换标题与 pc+步骤子树
    3. 本地多出来的用例 → 追加到对应测试集（没有该测试集就新建），不带 id 节点（平台视为新增）
    4. 平台有、本地已无且不在改名映射里的用例 → 保留并在报告里列出（需要人工删）

用法：
    python tools/platform_sync/merge_xmind.py <平台导出.xmind> <本地.xmind> -o <输出.xmind>
"""
import argparse
import json
import re
import sys
import time
import uuid
import zipfile
import xml.etree.ElementTree as ET

NS = "urn:xmind:xmap:xmlns:content:2.0"
NSDECL = {
    "": NS,
    "fo": "http://www.w3.org/1999/XSL/Format",
    "xhtml": "http://www.w3.org/1999/xhtml",
    "xlink": "http://www.w3.org/1999/xlink",
    "svg": "http://www.w3.org/2000/svg",
}
for p, u in NSDECL.items():
    ET.register_namespace(p, u)

CASE_PREFIX = re.compile(r"^tc-[pP]\d-[^:：]+[:：]\s*")
# 平台导出多出的包装层数：导出根（如「导出测试用例」）/ 项目名 / 导入根测试集。
# 换项目或换导入根时用 --plat-drop 覆盖。
PLAT_DROP = 3
# 本地生成文件多出的层数：根节点本身。用 --local-drop 覆盖。
LOCAL_DROP = 1

# 平台旧名 → 本地新名（同一用例改名，必须走改名匹配才能保住平台 ID）。
# 默认空，用 --rename rename.json 载入：{"平台旧名": "本地新名", ...}
RENAME = {}


def now_ms():
    return str(int(time.time() * 1000))


def new_id():
    return uuid.uuid4().hex[:26]


def tag(name):
    return "{%s}%s" % (NS, name)


def children_of(elem):
    ch = elem.find(tag("children"))
    if ch is None:
        return None
    tp = ch.find(tag("topics"))
    return tp


def norm_title(title):
    """统一成平台导出的写法：`tc-P1-接口测试: 名称`（大写 P + 半角冒号）、`pc: ...`。"""
    m = re.match(r"^tc-([pP]\d)-([^:：]+)[:：]\s*(.*)$", title, re.S)
    if m:
        return "tc-%s-%s: %s" % (m.group(1).upper(), m.group(2).strip(), m.group(3))
    m = re.match(r"^pc[：:]\s*(.*)$", title, re.S)
    if m:
        return "pc: " + m.group(1)
    return title


def make_topic(title, tree=None):
    """造一个 topic 元素；tree 为 [(标题, [(子标题, ...)])] 嵌套结构。"""
    t = ET.Element(tag("topic"), {"id": new_id(), "timestamp": now_ms()})
    ET.SubElement(t, tag("title")).text = norm_title(title)
    if tree:
        ch = ET.SubElement(t, tag("children"))
        tp = ET.SubElement(ch, tag("topics"), {"type": "attached"})
        for sub_title, subs in tree:
            tp.append(make_topic(sub_title, subs))
    return t


# ---------- 本地内容 ----------

def load_local(path):
    """读本地 xmind，返回 {用例名: (业务路径元组, 标题, 子树)}。

    子树保持本地层级：用例 → [pc, 步骤] → 步骤的子节点是预期。
    业务路径剥掉根节点「KubeSphere Nexus 全局层接口测试」。
    """
    z = zipfile.ZipFile(path)
    data = json.loads(z.read("content.json").decode("utf-8"))
    top = data[0]["rootTopic"]
    out = {}

    def conv(topic):
        title = (topic.get("title") or "").strip()
        return (title, [conv(c) for c in topic.get("children", {}).get("attached", [])])

    def walk(topic, path):
        title = (topic.get("title") or "").strip()
        p = path + (title,)
        if title.lower().startswith("tc-"):
            # 用例业务路径 = 父路径，不含用例标题本身
            out[CASE_PREFIX.sub("", title).strip()] = (
                path[LOCAL_DROP:], title, [conv(c) for c in topic.get("children", {}).get("attached", [])])
            return
        for c in topic.get("children", {}).get("attached", []):
            walk(c, p)

    walk(top, ())
    return out


# ---------- 平台骨架 ----------

def load_platform(path):
    z = zipfile.ZipFile(path)
    xml = z.read("content.xml").decode("utf-8")
    root = ET.fromstring(xml)
    sheet = root.find(tag("sheet"))
    return z, root, sheet


def biz(path):
    """剥掉平台导出的包装层（根 / 项目名 / 导入根），得到业务路径。"""
    return tuple(path[PLAT_DROP:]) if len(path) >= PLAT_DROP else None


def case_index(root):
    """收集平台用例节点：[(元素, 业务路径, 用例名, 父 topics 容器)]，并保留测试集索引。"""
    cases = []
    set_nodes = {}

    def walk(topic, path, parent_tp):
        title = (topic.findtext(tag("title")) or "").strip()
        p = path + (title,)
        if title.lower().startswith("tc-"):
            # 用例业务路径 = 父路径
            cases.append((topic, biz(path), CASE_PREFIX.sub("", title).strip(), parent_tp))
            return
        b = biz(p)
        if b is not None:
            set_nodes[b] = topic
        tp = children_of(topic)
        if tp is None:
            return
        for c in tp.findall(tag("topic")):
            walk(c, p, tp)

    walk(root.find(tag("sheet")).find(tag("topic")), (), None)
    return cases, set_nodes


# ---------- 替换 ----------

def replace_case(topic, local_title, tree):
    """保留 topic 本身与 `id: xxx` 子节点，重写标题和 pc/步骤子树。"""
    ttl = topic.find(tag("title"))
    if ttl is None:
        ttl = ET.SubElement(topic, tag("title"))
    ttl.text = norm_title(local_title)

    keep = []
    tp = children_of(topic)
    if tp is not None:
        for node in tp.findall(tag("topic")):
            t = (node.findtext(tag("title")) or "").strip()
            if t.lower().startswith("id:"):
                keep.append(node)

    old = topic.find(tag("children"))
    if old is not None:
        topic.remove(old)
    ch = ET.SubElement(topic, tag("children"))
    tp = ET.SubElement(ch, tag("topics"), {"type": "attached"})
    for node in keep:
        tp.append(node)
    for sub_title, subs in tree:
        tp.append(make_topic(sub_title, subs))


def body_to_children(body):
    """把本地用例的子节点标题列表转成 make_topic 需要的结构。

    本地结构：`pc：...` / `1. 步骤` / `预期`（预期是上一个步骤的子节点）。
    """
    out = []
    for entry in body:
        m = re.match(r"^(pc)[：:]\s*(.*)$", entry, re.S)
        if m:
            out.append(("pc: " + m.group(2), []))
            continue
        m = re.match(r"^(\d+)\.\s*(.*)$", entry, re.S)
        if m:
            out.append(("%s. %s" % (m.group(1), m.group(2)), []))
            continue
        # 不是 pc 也不是步骤 → 视为上一个步骤的预期结果
        if out:
            out[-1] = (out[-1][0], out[-1][1] + [(entry, [])])
        else:
            out.append((entry, []))
    return out


def main():
    global PLAT_DROP, LOCAL_DROP, RENAME
    ap = argparse.ArgumentParser()
    ap.add_argument("platform")
    ap.add_argument("local")
    ap.add_argument("-o", "--output", required=True)
    ap.add_argument("--new-only", action="store_true",
                    help="只输出本地新增的用例（去掉已匹配的），用于「导入新建」补差")
    ap.add_argument("--matched-only", action="store_true",
                    help="只输出能命中平台 ID 的既有用例，不追加本地新增（平台拒绝无 id 用例时用）")
    ap.add_argument("--plat-drop", type=int, default=3,
                    help="平台导出文件要剥掉的包装层数，默认 3（导出根/项目名/导入根测试集）")
    ap.add_argument("--local-drop", type=int, default=1,
                    help="本地文件要剥掉的根层数，默认 1")
    ap.add_argument("--rename", metavar="JSON",
                    help='改名映射文件，JSON 对象 {"平台旧名": "本地新名"}')
    args = ap.parse_args()

    PLAT_DROP, LOCAL_DROP = args.plat_drop, args.local_drop
    if args.rename:
        with open(args.rename, encoding="utf-8") as f:
            RENAME = json.load(f)
        print("载入改名映射 %d 条" % len(RENAME))

    local = load_local(args.local)
    z, root, sheet = load_platform(args.platform)
    cases, set_nodes = case_index(root)

    unmatched_local = dict(local)
    updated = renamed = moved = 0
    leftover = []

    for topic, ppath, pname, parent_tp in cases:
        target = None
        kind = None
        if pname in local and local[pname][0] == ppath:
            target, kind = local[pname], "same"
        elif pname in RENAME and RENAME[pname] in local:
            target, kind = local[RENAME[pname]], "rename"
        elif pname in local and local[pname][0] != ppath:
            target, kind = local[pname], "move"
        if target is None:
            leftover.append((ppath, pname))
            continue
        path, title, tree = target
        if args.new_only:
            parent_tp.remove(topic)
        else:
            replace_case(topic, title, tree)
        unmatched_local.pop(CASE_PREFIX.sub("", title).strip(), None)
        if kind == "same":
            updated += 1
        elif kind == "rename":
            renamed += 1
        else:
            moved += 1

    # 本地多出来的用例 → 追加到对应测试集（无 id 节点，平台按新增处理）
    added = 0
    if args.new_only:
        # 清掉导入根下的空测试集，避免建出一堆只有目录没有用例的壳
        imp = set_nodes.get(())
        if imp is not None:
            tp_imp = children_of(imp)
            if tp_imp is not None:
                for c in list(tp_imp.findall(tag("topic"))):
                    tp_imp.remove(c)
        set_nodes.clear()
        if imp is not None:
            set_nodes[()] = imp
    for name, (path, title, tree) in ([] if args.matched_only else unmatched_local.items()):
        parent = set_nodes.get(path)
        if parent is None:
            # 从导入根（业务路径 ()）往下逐层补测试集
            cur = set_nodes.get((), sheet.find(tag("topic")))
            p = ()
            for seg in path:
                p = p + (seg,)
                if p in set_nodes:
                    cur = set_nodes[p]
                    continue
                node = make_topic(seg)
                ch = cur.find(tag("children"))
                if ch is None:
                    ch = ET.SubElement(cur, tag("children"))
                tp = ch.find(tag("topics"))
                if tp is None:
                    tp = ET.SubElement(ch, tag("topics"), {"type": "attached"})
                tp.append(node)
                set_nodes[p] = node
                cur = node
            parent = cur
        ch = parent.find(tag("children"))
        if ch is None:
            ch = ET.SubElement(parent, tag("children"))
        tp = ch.find(tag("topics"))
        if tp is None:
            tp = ET.SubElement(ch, tag("topics"), {"type": "attached"})
        tp.append(make_topic(title, tree))
        added += 1

    xml = ET.tostring(root, encoding="utf-8", xml_declaration=True)
    with zipfile.ZipFile(args.output, "w", zipfile.ZIP_DEFLATED) as out:
        out.writestr("content.xml", xml.decode("utf-8"))
        for extra in ("styles.xml", "comments.xml"):
            try:
                out.writestr(extra, z.read(extra))
            except KeyError:
                pass

    print("覆盖更新 %d / 改名更新 %d / 换路径更新 %d / 新增 %d" % (updated, renamed, moved, added))
    if leftover:
        print("\n[注意] 以下平台用例未被匹配，导入后仍保留（需人工删）：%d 条" % len(leftover))
        for p, n in leftover:
            print("  - [%s] %s" % (" / ".join(p), n))

    # 自检：解析输出文件
    with zipfile.ZipFile(args.output) as zz:
        r2 = ET.fromstring(zz.read("content.xml").decode("utf-8"))
    cs, _ = case_index(r2)
    n_id = 0
    for topic, _, _, _ in cs:
        tp = children_of(topic)
        if tp is not None and any((n.findtext(tag("title")) or "").lower().startswith("id:")
                                  for n in tp.findall(tag("topic"))):
            n_id += 1
    print("\n输出用例总数 %d / 带平台 id 的 %d / 无 id（新增）%d" % (len(cs), n_id, len(cs) - n_id))
    return 0


if __name__ == "__main__":
    sys.exit(main())
