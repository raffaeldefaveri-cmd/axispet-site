#!/usr/bin/env python3
"""Monta o site estático da Áxis Pet.

- Dados da unidade num lugar só (UNIDADE) -> páginas, links de WhatsApp e Schema.org.
- Ícones Lucide (lucide-static, licença ISC) embutidos como SVG: {{i:nome}} ou {{i:nome:classe}}.
- Parciais: {{> nome}} carrega src/partials/nome.html.
- Links de WhatsApp: {{wa:texto da mensagem}}.  Dados: {{u:chave}}.
Uso: python3 src/build.py  (gera index.html, franquia/index.html, links/index.html, assets/, sitemap.xml, robots.txt)
"""
import json, re, shutil, urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
LUCIDE = Path("/home/claude/tools/node_modules/lucide-static/icons")
FONTS = Path("/home/claude/tools/node_modules/@fontsource/nunito/files")

UNIDADE = {
    "nome": "Áxis Pet",
    "unidade": "Santa Luzia",
    "rua": "Av. Universitária, 2210",
    "bairro": "Santa Luzia",
    "cidade": "Criciúma",
    "uf": "SC",
    "cep": "88807-260",
    "wa": "5548999301673",
    "tel_fmt": "(48) 99930-1673",
    "email": "contato@axispet.com.br",
    "email_comercial": "comercial@axispet.com.br",
    "instagram": "https://www.instagram.com/axis_pet/",
    "instagram_user": "@axis_pet",
    "google": "https://share.google/BTIHC5FZAQWX4hvTd",
    "maps": "https://www.google.com/maps/search/?api=1&query=Av.+Universit%C3%A1ria%2C+2210+-+Santa+Luzia%2C+Crici%C3%BAma+-+SC%2C+88807-260",
    "inauguracao": "2027-02-19",
    "inauguracao_fmt": "19 de fevereiro de 2027",
    "horarios": [  # usados no texto e no Schema.org
        {"dias": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], "abre": "07:30", "fecha": "12:00"},
        {"dias": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], "abre": "13:30", "fecha": "18:00"},
        {"dias": ["Saturday"], "abre": "08:00", "fecha": "12:00"},
    ],
    "site": "https://axispet.com.br",
}

INSTAGRAM_SVG = ('<svg class="ic{cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" '
                 'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'
                 '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/>'
                 '<line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>')
_cache = {}

def icon(name, cls=""):
    extra = (" " + cls) if cls else ""
    if name == "instagram":
        return INSTAGRAM_SVG.format(cls=extra)
    if name not in _cache:
        raw = (LUCIDE / f"{name}.svg").read_text()
        body = re.search(r"<svg[^>]*>(.*)</svg>", raw, re.S).group(1)
        _cache[name] = re.sub(r"\s+", " ", body).strip()
    return (f'<svg class="ic{extra}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" '
            f'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">{_cache[name]}</svg>')

def wa(msg):
    return f"https://wa.me/{UNIDADE['wa']}?text=" + urllib.parse.quote(msg)

def render(text, depth=0):
    text = re.sub(r"\{\{>\s*([\w-]+)\s*\}\}", lambda m: render((SRC / "partials" / f"{m.group(1)}.html").read_text(), depth + 1), text)
    text = re.sub(r"\{\{i:([\w-]+)(?::([\w -]+))?\}\}", lambda m: icon(m.group(1), m.group(2) or ""), text)
    text = re.sub(r"\{\{wa:(.*?)\}\}", lambda m: wa(m.group(1)).replace("&", "&amp;"), text)
    text = re.sub(r"\{\{u:(\w+)\}\}", lambda m: str(UNIDADE[m.group(1)]).replace("&", "&amp;"), text)
    text = text.replace("{{schema}}", schema())
    return text

def schema():
    u = UNIDADE
    data = {
        "@context": "https://schema.org",
        "@type": "PetStore",
        "@id": u["site"] + "/#unidade-santa-luzia",
        "name": u["nome"],
        "url": u["site"] + "/",
        "image": u["site"] + "/og.jpg",
        "logo": u["site"] + "/icon-512.png",
        "telephone": "+" + u["wa"],
        "email": u["email"],
        "address": {"@type": "PostalAddress", "streetAddress": u["rua"], "addressLocality": u["cidade"],
                    "addressRegion": u["uf"], "postalCode": u["cep"], "addressCountry": "BR"},
        "areaServed": {"@type": "City", "name": "Criciúma"},
        "openingHoursSpecification": [{"@type": "OpeningHoursSpecification", "dayOfWeek": h["dias"],
                                       "opens": h["abre"], "closes": h["fecha"]} for h in u["horarios"]],
        "sameAs": [u["instagram"]],
        "makesOffer": [{"@type": "Offer", "itemOffered": {"@type": "Service", "name": n}} for n in
                       ["Banho e tosa", "Creche para cães", "Hotel para cães", "Loja de produtos pet"]],
    }
    return '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False) + "</script>"

def build_assets():
    out = ROOT / "assets"
    (out / "fonts").mkdir(parents=True, exist_ok=True)
    (out / "img").mkdir(parents=True, exist_ok=True)
    for w in (400, 700, 800, 900):
        shutil.copy(FONTS / f"nunito-latin-{w}-normal.woff2", out / "fonts" / f"nunito-{w}.woff2")
    shutil.copy(SRC / "css" / "site.css", out / "site.css")
    shutil.copy(SRC / "js" / "site.js", out / "site.js")
    from PIL import Image
    for name, widths in {"fachada": (760, 480), "loja": (1100, 640), "area-externa": (1000, 600)}.items():
        im = Image.open(ROOT / f"{name}.jpg").convert("RGB")
        for w in widths:
            r = im.copy(); r.thumbnail((w, 10000))
            r.save(out / "img" / f"{name}-{w}.webp", "WEBP", quality=78, method=6)
            r.save(out / "img" / f"{name}-{w}.jpg", "JPEG", quality=80, optimize=True, progressive=True)

def main():
    build_assets()
    pages = {"index.html": "index.html", "franquia.html": "franquia/index.html", "links.html": "links/index.html"}
    for src, dst in pages.items():
        html = render((SRC / "pages" / src).read_text())
        target = ROOT / dst
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(html)
    (ROOT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "".join(f"  <url><loc>{UNIDADE['site']}{p}</loc></url>\n" for p in ["/", "/franquia/"])
        + "</urlset>\n")
    (ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nDisallow: /src/\nSitemap: {UNIDADE['site']}/sitemap.xml\n")
    print("ok")

if __name__ == "__main__":
    main()
