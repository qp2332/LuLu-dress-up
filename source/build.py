#!/usr/bin/env python3
"""Inline src/ into a single self-contained dist/index.html."""
from pathlib import Path

root = Path(__file__).parent
src = root / "src"
html = (src / "shell.html").read_text()
html = html.replace("/*CSS*/", (src / "style.css").read_text())
html = html.replace("/*ART*/", (src / "art.js").read_text())
html = html.replace("/*ART2*/", (src / "art2.js").read_text())
html = html.replace("/*HOUSEART*/", (src / "house-art.js").read_text())
html = html.replace("/*YARDART*/", (src / "yard-art.js").read_text())
html = html.replace("/*MAP*/", (src / "map.js").read_text())
html = html.replace("/*HOUSE*/", (src / "house.js").read_text())
html = html.replace("/*APP*/", (src / "app.js").read_text())
html = html.replace("/*BOUTIQUE*/", (src / "boutique.js").read_text())
out = root / "dist" / "index.html"
out.parent.mkdir(exist_ok=True)
out.write_text(html)
print(f"wrote {out} ({len(html):,} bytes)")

# ---- installable (Home Screen) build ----
pwa = root / "dist-pwa"
pwa.mkdir(exist_ok=True)
head = """<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="icon" type="image/png" href="favicon.png">
</head>"""
reg = """<script>
if ('serviceWorker' in navigator) { addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); }); }
</script>
</body>"""
page = html.replace("</head>", head, 1).replace("</body>", reg, 1)
(pwa / "index.html").write_text(page)
for f in ("manifest.webmanifest", "sw.js"):
    (pwa / f).write_text((root / "pwa" / f).read_text())
print(f"wrote {pwa}/ (installable build)")
