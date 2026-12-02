#!/bin/bash
# 把所有页面左上角的 Logo 换成 nǐ hǎo 艺术体印章图标（可重复运行）
cd "$(dirname "$0")/.." || exit 1
python3 - <<'PY'
import re, glob
logo = open("css/logo-mark.svg", encoding="utf-8").read().strip()
for f in sorted(glob.glob("*.html")):
    s = open(f, encoding="utf-8").read()
    n = re.sub(r'<svg class="brand-mark".*?</svg>', lambda m: logo, s, flags=re.S)
    if n != s:
        open(f, "w", encoding="utf-8").write(n); print(f, "已换 Logo")
    else:
        print(f, "无需修改")
PY
