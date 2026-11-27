from bs4 import BeautifulSoup
p="C:/Users/pator/Desktop/MAKO/LANDING PAGE/LANDING PAGE GUIDE/Kero - AI Framer Landing Page Template.htm"
html=open(p,encoding="utf-8",errors="ignore").read()
soup=BeautifulSoup(html,"html.parser")
print("TITLE:", soup.title.string if soup.title else None)
texts=[t.strip() for t in soup.stripped_strings]
print("TEXT COUNT:", len(texts))
for t in texts[:120]:
    print("-", t)