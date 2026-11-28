import re
p="C:/Users/pator/Desktop/MAKO/LANDING PAGE/LANDING PAGE GUIDE/Kero - AI Framer Landing Page Template.htm"
html=open(p,encoding="utf-8",errors="ignore").read()
vars=set(re.findall(r"--[a-zA-Z0-9-]+:\s*[^;]+;", html))
for v in sorted(vars)[:120]:
    print(v)