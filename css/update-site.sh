#!/bin/bash
# 一次完成：1) 把旧页面（首页/课程内容/预约）的导航换成新的五项  2) 网站改名为 nǐ hǎo · Your Chinese Pub
# 可重复运行
cd "$(dirname "$0")/.." || exit 1
python3 - <<'PY'
import re
NAV=[("services.html","课程","Courses"),("tools.html","教具","Teaching Tools"),
     ("resources.html","资源","Resources"),("enroll.html","预约","Book"),("contact.html","联系方式","Contact")]
def items(active, indent):
    return ("\n"+indent).join(
      '<li><a href="%s"%s data-zh="%s" data-en="%s">%s</a></li>' % (h, ' class="active"' if h==active else '', z, e, z) for h,z,e in NAV)
pairs=[('<span>外汉语<span class="brand-sub">Wàihànyǔ Studio</span></span>','<span>nǐ hǎo<span class="brand-sub">Your Chinese Pub</span></span>'),
 ('外汉语 · 对外汉语教学','nǐ hǎo · Your Chinese Pub'),('外汉语 Wàihànyǔ Studio','nǐ hǎo · Your Chinese Pub'),
 ('外汉语 Wàihànyǔ','nǐ hǎo · Your Chinese Pub'),('Wàihànyǔ Studio','nǐ hǎo · Your Chinese Pub')]
for f,active in [("index.html",None),("courses.html",None),("enroll.html","enroll.html")]:
    try: s=open(f,encoding="utf-8").read()
    except FileNotFoundError: print(f,"找不到，跳过"); continue
    o=s
    s=re.sub(r'<ul class="nav-links">.*?</ul>', lambda m:'<ul class="nav-links">\n        '+items(active,"        ")+'\n      </ul>', s, flags=re.S)
    s=re.sub(r'(<h4 data-zh="导航" data-en="Navigation">导航</h4>\s*)<ul>.*?</ul>', lambda m:m.group(1)+'<ul>\n          '+items(None,"          ")+'\n        </ul>', s, flags=re.S)
    if f!="courses.html": s=s.replace('href="courses.html"','href="services.html"')
    for a,b in pairs: s=s.replace(a,b)
    if s!=o: open(f,"w",encoding="utf-8").write(s); print(f,"已更新")
    else: print(f,"无需修改")
PY
