import pathlib
root=pathlib.Path("C:/Users/pator/Desktop/MAKO/frontend/src")
repls=[
("bg-white/5","bg-card"),
("border-white/10","border-border"),
("border-white/5","border-border"),
("bg-black/40","bg-muted"),
("bg-black/60","bg-card"),
("text-white/70","text-muted-foreground"),
("text-white/60","text-muted-foreground"),
("text-white/50","text-muted-foreground"),
("text-white/40","text-muted-foreground"),
("text-white/30","text-muted-foreground"),
("bg-black","bg-background"),
("text-white","text-foreground"),
]
for p in root.rglob("*.tsx"):
    s=p.read_text(encoding="utf-8")
    for a,b in repls:
        s=s.replace(a,b)
    p.write_text(s,encoding="utf-8")
print("done")