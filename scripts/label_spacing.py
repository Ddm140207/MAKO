import pathlib
root=pathlib.Path("C:/Users/pator/Desktop/MAKO/frontend/src")
for p in root.rglob("*.tsx"):
    s=p.read_text(encoding="utf-8")
    s=s.replace("<div><Label>", '<div className="space-y-2"><Label>')
    s=s.replace("<div><Label htmlFor", '<div className="space-y-2"><Label htmlFor')
    p.write_text(s,encoding="utf-8")
print("done")