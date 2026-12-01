#!/bin/bash
# 清理旧的"课程内容"页（courses.html）：换成新导航、页脚只留邮箱（可重复运行）
cd "$(dirname "$0")/.." || exit 1
python3 - <<'PY'
import re
EMAIL="meridaxiao2@gmail.com"
NAV=[("china.html","走近中国","Explore China"),("services.html","课程","Courses"),
     ("resources.html","资源","Resources"),("tools.html","教具","Teaching Tools"),("enroll.html","预约","Book")]
def items(ind): return ("\n"+ind).join('<li><a href="%s" data-zh="%s" data-en="%s">%s</a></li>'%(h,z,e,z) for h,z,e in NAV)
f="courses.html"
try: s=open(f,encoding="utf-8").read()
except FileNotFoundError: print(f,"找不到，跳过"); raise SystemExit
o=s
s=re.sub(r'<ul class="nav-links">.*?</ul>',lambda m:'<ul class="nav-links">\n        '+items("        ")+'\n      </ul>',s,flags=re.S)
s=re.sub(r'(<h4 data-zh="导航" data-en="Navigation">导航</h4>\s*)<ul>.*?</ul>',lambda m:m.group(1)+'<ul>\n          '+items("          ")+'\n        </ul>',s,flags=re.S)
s=re.sub(r'(<h4 data-zh="联系方式" data-en="Contact">联系方式</h4>\s*)<ul>.*?</ul>',lambda m:m.group(1)+'<ul>\n          <li><a href="mailto:%s">%s</a></li>\n        </ul>'%(EMAIL,EMAIL),s,flags=re.S)
if s!=o: open(f,"w",encoding="utf-8").write(s); print(f,"已更新")
else: print(f,"无需修改")
PY
