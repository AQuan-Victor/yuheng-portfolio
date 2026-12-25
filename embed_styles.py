"""Refresh embedded site styles after changing CSS. Preserve cascade order."""
from pathlib import Path
import re
root = Path(__file__).resolve().parent
page = root / "index.html"
def embed(m):
    name = m[1]
    css = (root / name).read_text(encoding="utf-8-sig")
    return f'<style data-source="{name}">{css}</style>'
source = page.read_text(encoding="utf-8")
pattern = r'<(?:link [^>]*href|style data-source)="([\w.-]+\.css)"(?:[^>]*?/>|>.*?</style>)'
result,count = re.subn(pattern, embed, source, flags=re.S)
assert count >= 11
page.write_bytes(result.encode())
