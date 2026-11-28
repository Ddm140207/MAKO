import pathlib
root=pathlib.Path("C:/Users/pator/Desktop/MAKO/frontend/e2e")
for p in root.glob("*.ts"):
    s=p.read_text(encoding="utf-8")
    s=s.replace('page.goto("/")','page.goto("/app/")')
    for route in ["overview","approvals","calls","audit","storage","settings","treasury","procurement","new-task","tasks","operations","agents","suppliers","notifications","subscriptions"]:
        s=s.replace(f'page.goto("/{route}")', f'page.goto("/app/{route}")')
    p.write_text(s,encoding="utf-8")
print("done")