#!/usr/bin/env python3
"""对比「平台导出 xmind」与「本地 xmind」同名同路径用例的正文差异（pc + 步骤 + 预期）。

平台把多检查点拆成多个 topic、本地把多检查点合并进一格并用 "1. " 编号，
所以比对前先做归一：按行拆分、去空行、去行首编号。
"""
import json
import re
import sys
import zipfile
import xml.etree.ElementTree as ET

NS = "{urn:xmind:xmap:xmlns:content:2.0}"
CASE_RE = re.compile(r"^tc-[pP]\d-[^:：]+[:：]\s*")


def norm_pc(s):
    return re.sub(r"^pc\s*[：:]\s*", "pc: ", s.strip())


def split_lines(s):
    out = []
    for line in s.replace("\r", "").split("\n"):
        line = line.strip()
        if not line:
            continue
        line = re.sub(r"^\d+[.、)]\s*", "", line)
        out.append(line)
    return out


def load_xml(path):
    root = ET.fromstring(zipfile.ZipFile(path).read("content.xml").decode("utf-8"))
    top = root.find(NS + "sheet").find(NS + "topic")
    out = {}

    def kids(topic):
        ch = topic.find(NS + "children")
        if ch is None:
            return []
        tp = ch.find(NS + "topics")
        return tp.findall(NS + "topic") if tp is not None else []

    def walk(topic, path):
        title = (topic.findtext(NS + "title") or "").strip()
        if title.lower().startswith("tc-"):
            lines = []
            for node in kids(topic):
                t = (node.findtext(NS + "title") or "").strip()
                if t.lower().startswith("id:"):
                    continue
                if t.lower().startswith("pc"):
                    lines.append(norm_pc(t))
                    continue
                lines.extend(split_lines(t))
                for s in kids(node):
                    for x in split_lines(s.findtext(NS + "title") or ""):
                        lines.append("└ " + x)
            out[(path, CASE_RE.sub("", title).strip())] = (title, lines)
            return
        for c in kids(topic):
            walk(c, path + (title,))

    walk(top, ())
    return out


def load_json(path):
    data = json.loads(zipfile.ZipFile(path).read("content.json").decode("utf-8"))
    top = data[0]["rootTopic"]
    out = {}

    def kids(t):
        return t.get("children", {}).get("attached", [])

    def walk(topic, path):
        title = (topic.get("title") or "").strip()
        if title.lower().startswith("tc-"):
            lines = []
            for node in kids(topic):
                t = (node.get("title") or "").strip()
                if t.lower().startswith("id:"):
                    continue
                if t.lower().startswith("pc"):
                    lines.append(norm_pc(t))
                    continue
                lines.extend(split_lines(t))
                for s in kids(node):
                    for x in split_lines(s.get("title") or ""):
                        lines.append("└ " + x)
            out[(path, CASE_RE.sub("", title).strip())] = (title, lines)
            return
        for c in kids(topic):
            walk(c, path + (title,))

    walk(top, ())
    return out


def main():
    plat_path, local_path = sys.argv[1], sys.argv[2]
    plat, local = load_xml(plat_path), load_json(local_path)
    pd, ld = 3, 1

    pmap = {(p[pd:], n): v for (p, n), v in plat.items()}
    lmap = {(p[ld:], n): v for (p, n), v in local.items()}

    common = set(pmap) & set(lmap)
    seq_diff = [k for k in common if pmap[k][1] != lmap[k][1]]
    changed = [k for k in seq_diff if set(pmap[k][1]) != set(lmap[k][1])]
    order_only = len(seq_diff) - len(changed)

    print("同名同路径 %d / 正文真差异 %d / 仅顺序不同（无害）%d" % (len(common), len(changed), order_only))
    for k in sorted(changed):
        a, b = pmap[k], lmap[k]
        print("\n=== [%s] %s" % (" / ".join(k[0]), k[1]))
        pset, lset = set(a[1]), set(b[1])
        for line in a[1]:
            if line not in lset:
                print("  - " + line[:120])
        for line in b[1]:
            if line not in pset:
                print("  + " + line[:120])
    return 0


if __name__ == "__main__":
    sys.exit(main())
