#!/usr/bin/env python3
"""对比「平台导出 xmind」与「本地生成 xmind」的测试集路径 + 用例名。

用途：接口用例批量变更后，在平台上做「导入更新」前后核对——
改名前/移动/删除的用例平台不会自动清理，靠这份 diff 出待删清单。

用法：
    python tools/platform_sync/diff_xmind.py <平台导出.xmind> <本地生成.xmind>

输出：
    - 两边用例总数、测试集路径数
    - 同名同路径（会被覆盖）
    - 仅本地（会新增）
    - 仅平台（导入更新后仍是孤儿，需手工删）
    - 路径差异（同一用例名两边路径不同 = 移动，会新增+残留）
"""
import argparse
import json
import re
import sys
import zipfile
import xml.etree.ElementTree as ET

NS = "{urn:xmind:xmap:xmlns:content:2.0}"
CASE_RE = re.compile(r"^tc-[pP]\d-[^:：]+[:：]\s*")


def read_tree(path):
    """返回 [(路径元组, 用例名)] 或 [(路径元组, None)] 形式的所有节点。"""
    z = zipfile.ZipFile(path)
    names = z.namelist()
    out = []

    if "content.xml" in names:
        root = ET.fromstring(z.read("content.xml").decode("utf-8"))
        sheet = root.find(NS + "sheet")
        top = sheet.find(NS + "topic")

        def walk(topic, path):
            title = (topic.findtext(NS + "title") or "").strip()
            kids = topic.find(NS + "children")
            children = []
            if kids is not None:
                topics = kids.find(NS + "topics")
                if topics is not None:
                    children = topics.findall(NS + "topic")
            if title.lower().startswith("tc-"):
                out.append((path, CASE_RE.sub("", title).strip()))
                return
            for c in children:
                walk(c, path + (title,))

        walk(top, ())
    else:
        data = json.loads(z.read("content.json").decode("utf-8"))
        top = data[0]["rootTopic"]

        def walk(topic, path):
            title = (topic.get("title") or "").strip()
            children = topic.get("children", {}).get("attached", [])
            if title.lower().startswith("tc-"):
                out.append((path, CASE_RE.sub("", title).strip()))
                return
            for c in children:
                walk(c, path + (title,))

        walk(top, ())
    return out


def normalize(path, drop_roots):
    """去掉平台导出的包装层（导出根 / 项目名 / 测试集库名），只留业务路径。"""
    p = list(path)
    for r in drop_roots:
        if p and p[0] == r:
            p = p[1:]
    return tuple(p)


def align_prefix(plat_paths, drop=2):
    """剥掉平台导出的包装层。

    平台导出的树是 `导出测试用例(根) / {项目名} / {导入根测试集} / {大模块} / {子模块} / 用例`，
    walk 已跳过根，剩下前两层是项目名与导入根（如 BYD / 接口用例），默认剥 2 层。
    不能用「首层是否等于本地模块名」来推断：地域管理改名后首层本来就对不上，
    那样会把 `集群组管理` 也当包装层剥掉，路径全错。
    """
    out = []
    for p in plat_paths:
        out.append(tuple(p[drop:]) if len(p) > drop else tuple(p))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("platform", help="平台导出的 .xmind")
    ap.add_argument("local", help="本地生成的 .xmind")
    ap.add_argument("--plat-drop", type=int, default=2,
                    help="平台导出文件剥掉的包装层数（根已被跳过），默认 2")
    ap.add_argument("--local-drop", type=int, default=1,
                    help="本地文件剥掉的根层数，默认 1")
    args = ap.parse_args()

    plat = read_tree(args.platform)
    local = read_tree(args.local)

    local_norm = [align_prefix([p], args.local_drop)[0] for p, _ in local]
    local_norm = list(zip(local_norm, [n for _, n in local]))
    local_roots = {p[0] for p, _ in local_norm if p}
    plat_paths_only = [normalize(p, ("导出测试用例",)) for p, _ in plat]
    aligned = align_prefix(plat_paths_only, drop=args.plat_drop)
    plat_norm = list(zip(aligned, [n for _, n in plat]))

    plat_set = {(p, n) for p, n in plat_norm}
    local_set = {(p, n) for p, n in local_norm}
    plat_names = {n: p for p, n in plat_norm}
    local_names = {n: p for p, n in local_norm}

    print("平台用例 %d 条 / 路径 %d 个" % (len(plat_norm), len({p for p, _ in plat_norm})))
    print("本地用例 %d 条 / 路径 %d 个" % (len(local_norm), len({p for p, _ in local_norm})))

    both = plat_set & local_set
    only_local = local_set - plat_set
    only_plat = plat_set - local_set
    print("\n同名同路径（导入更新会覆盖）：%d" % len(both))
    print("仅本地（导入后新增）：%d" % len(only_local))
    print("仅平台（导入后仍残留，需手工删或核对）：%d" % len(only_plat))

    same_name_diff_path = []
    for n, p in local_names.items():
        if n in plat_names and plat_names[n] != p:
            same_name_diff_path.append((n, plat_names[n], p))
    print("\n同名但路径不同（视为新增，旧条目残留）：%d" % len(same_name_diff_path))
    for n, pp, lp in same_name_diff_path[:50]:
        print("  * %s\n      平台: %s\n      本地: %s" % (n, " / ".join(pp), " / ".join(lp)))

    if only_plat:
        print("\n--- 仅平台有（待删/待确认） ---")
        for p, n in sorted(only_plat):
            print("  - [%s] %s" % (" / ".join(p), n))

    if only_local:
        print("\n--- 仅本地有（新增） ---")
        for p, n in sorted(only_local):
            print("  + [%s] %s" % (" / ".join(p), n))

    paths_plat = {p for p, _ in plat_norm}
    paths_local = {p for p, _ in local_norm}
    print("\n--- 测试集路径差异 ---")
    for p in sorted(paths_local - paths_plat):
        print("  本地新增路径: %s" % " / ".join(p))
    for p in sorted(paths_plat - paths_local):
        print("  平台独有路径: %s" % " / ".join(p))
    return 0


if __name__ == "__main__":
    sys.exit(main())
