#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把 issue 截图上传到青云 QingStor 对象存储（S3 兼容接口），返回公网地址与 <img> 片段。

为什么用它：公众号图床（mmbiz.qpic.cn）依赖公众号主体，注销即全站断图；
                青云对象存储完全自控，且无 1MB 限制。

配置落在项目根的 .probe/.oss_creds.json（.gitignore 已排除，不入库）：
{
  "zone": "sh1a",
  "endpoint": "https://s3.sh1a.qsstor.com",
  "bucket": "<bucket-name>",
  "access_key": "<access_key_id>",
  "secret_key": "<secret_access_key>",
  "public_read": true,
  "public_base": ""            // 公网读前缀；留空按 path style 推导
}

用法：
  python tools/oss_upload.py --verify                     # 验桶/权限
  python tools/oss_upload.py --put x.png --key issues/2026-12/J-98/a.png
  python tools/oss_upload.py --put x.png                  # key 自动按 issues/{YYYY-MM}/{文件名} 生成
  python tools/oss_upload.py --put x.png --no-img         # 只上传，不打印 HTML 片段

输出：单行 JSON（含 url / width / height / img_html），便于脚本消费。
"""
import argparse
import datetime as _dt
import json
import os
import sys
import urllib.request

PROJ_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CREDS = os.path.join(PROJ_ROOT, ".probe", ".oss_creds.json")


def die(msg, code=1):
    print(json.dumps({"ok": False, "error": msg}, ensure_ascii=False))
    sys.exit(code)


def load_creds():
    if not os.path.isfile(CREDS):
        die(f"缺少凭据文件 {CREDS}（结构见本脚本 docstring）")
    with open(CREDS, "r", encoding="utf-8") as f:
        c = json.load(f)
    missing = [k for k in ("endpoint", "bucket", "access_key", "secret_key") if not c.get(k)]
    if missing:
        die(f"凭据文件缺字段: {', '.join(missing)}")
    return c


def client(c):
    import boto3
    from botocore.config import Config

    cfg = Config(
        signature_version="s3v4",
        s3={"addressing_style": "path"},  # 青云 S3 兼容接口走 path style 最稳
        retries={"max_attempts": 3, "mode": "standard"},
        connect_timeout=10,
        read_timeout=60,
    )
    return boto3.client(
        "s3",
        endpoint_url=c["endpoint"].rstrip("/"),
        aws_access_key_id=c["access_key"],
        aws_secret_access_key=c["secret_key"],
        region_name=c.get("zone") or None,
        config=cfg,
    )


def public_base(c):
    if c.get("public_base"):
        return c["public_base"].rstrip("/")
    return f"{c['endpoint'].rstrip('/')}/{c['bucket']}"


def http_status(url, timeout=20):
    try:
        req = urllib.request.Request(url, method="HEAD")
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, r.headers.get("Content-Type", "")
    except Exception as e:  # noqa: BLE001
        code = getattr(e, "code", None)
        return (code or 0), str(e)


def do_verify(c):
    cli = client(c)
    try:
        cli.head_bucket(Bucket=c["bucket"])
    except Exception as e:  # noqa: BLE001
        die(f"head_bucket 失败（bucket/区域/AK 是否匹配？）: {e}")
    try:
        r = cli.list_objects_v2(Bucket=c["bucket"], MaxKeys=5)
        n = r.get("KeyCount", 0)
    except Exception as e:  # noqa: BLE001
        n = f"list 被拒（仅 PutObject 权限也能用，不影响上传）: {e}"
    print(json.dumps({
        "ok": True,
        "action": "verify",
        "bucket": c["bucket"],
        "endpoint": c["endpoint"],
        "public_base": public_base(c),
        "public_read": bool(c.get("public_read", True)),
        "objects_preview": n,
    }, ensure_ascii=False))


def image_size(path):
    """纯 Python 读图片宽高（PNG/GIF/JPEG），不依赖 Pillow。
    本机 3.13 有 Pillow 无 boto3、3.9 有 boto3 无 Pillow，故不引第三方库。"""
    try:
        with open(path, "rb") as f:
            head = f.read(32)
            if head[:8] == b"\x89PNG\r\n\x1a\n":
                return (int.from_bytes(head[16:20], "big"), int.from_bytes(head[20:24], "big"))
            if head[:6] in (b"GIF87a", b"GIF89a"):
                return (int.from_bytes(head[6:8], "little"), int.from_bytes(head[8:10], "little"))
            if head[:2] == b"\xff\xd8":
                f.seek(2)
                while True:
                    b = f.read(1)
                    while b and b != b"\xff":
                        b = f.read(1)
                    while b == b"\xff":
                        b = f.read(1)
                    if not b:
                        return (None, None)
                    marker = b[0]
                    if marker in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7,
                                  0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF):
                        f.read(3)
                        h = int.from_bytes(f.read(2), "big")
                        w = int.from_bytes(f.read(2), "big")
                        return (w, h)
                    if marker in (0xD8, 0xD9) or 0xD0 <= marker <= 0xD7:
                        continue
                    seg = int.from_bytes(f.read(2), "big")
                    f.seek(seg - 2, 1)
    except Exception:  # noqa: BLE001
        pass
    return (None, None)


def do_put(c, path, key, acl_public, as_img, max_width):
    if not os.path.isfile(path):
        die(f"文件不存在: {path}")
    cli = client(c)
    if not key:
        stamp = _dt.datetime.now().strftime("%Y-%m")
        prefix = (c.get("prefix") or "").strip("/")
        key = f"{prefix + '/' if prefix else ''}{stamp}/{os.path.basename(path)}"
    ext = os.path.splitext(path)[1].lower()
    ctype = {".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
             ".gif": "image/gif", ".webp": "image/webp"}.get(ext, "application/octet-stream")

    extra = {"ContentType": ctype}
    if acl_public:
        extra["ACL"] = "public-read"
    try:
        cli.upload_file(path, c["bucket"], key, ExtraArgs=extra)
    except Exception as e:  # noqa: BLE001
        die(f"上传失败: {e}")

    url = f"{public_base(c)}/{key}"
    status, got_type = http_status(url)
    w, h = image_size(path)
    img_html = ""
    if as_img and w:
        if max_width and w > max_width:
            img_html = f'<img width="{max_width}" alt="image" src="{url}" />'
        else:
            img_html = f'<img width="{w}" height="{h}" alt="image" src="{url}" />'
    print(json.dumps({
        "ok": status == 200,
        "action": "put",
        "bucket": c["bucket"],
        "key": key,
        "size": os.path.getsize(path),
        "width": w,
        "height": h,
        "url": url,
        "public_http": status,
        "public_content_type": got_type,
        "img_html": img_html,
    }, ensure_ascii=False))
    if status != 200:
        sys.exit(2)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--verify", action="store_true", help="校验桶与权限")
    ap.add_argument("--put", metavar="FILE", help="上传本地图片")
    ap.add_argument("--key", default="", help="对象 key；默认 issues/{YYYY-MM}/{文件名}")
    ap.add_argument("--private", action="store_true", help="不加 object public-read（改由桶策略公开读）")
    ap.add_argument("--no-img", action="store_true", help="不输出 <img> 片段")
    ap.add_argument("--max-width", type=int, default=0, help="超过该宽度时按此宽度写 <img width>")
    a = ap.parse_args()
    c = load_creds()
    if a.verify:
        do_verify(c)
    elif a.put:
        do_put(c, a.put, a.key, not a.private, not a.no_img, a.max_width)
    else:
        ap.print_help()


if __name__ == "__main__":
    main()
