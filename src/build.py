#!/usr/bin/env python3
"""Monta o site estático da Áxis Pet.

- Dados da unidade num lugar só (UNIDADE) -> páginas, links de WhatsApp e Schema.org.
- Ícones Lucide (lucide-static, licença ISC) embutidos como SVG: {{i:nome}} ou {{i:nome:classe}}.
- Parciais: {{> nome}} carrega src/partials/nome.html.
- Links de WhatsApp: {{wa:texto da mensagem}}.  Dados: {{u:chave}}.
Uso: python3 src/build.py  (gera index.html, loja/index.html, franquia/index.html, links/index.html, assets/, sitemap.xml, robots.txt)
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
    "wa": "5548988293405",
    "tel_fmt": "(48) 98829-3405",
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

WHATSAPP_PATH = "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"  # logotipo do WhatsApp (Simple Icons, CC0), cor oficial #25D366

def icon(name, cls=""):
    extra = (" " + cls) if cls else ""
    if name == "whatsapp":
        return f'<svg class="ic ic--wa{extra}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="{WHATSAPP_PATH}"/></svg>'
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
    shutil.copy(SRC / "js" / "qrcode.js", out / "qrcode.js")
    shutil.copy(SRC / "js" / "loja.js", out / "loja.js")
    shutil.copy(SRC / "css" / "loja.css", out / "loja.css")  # QR Code do Pix (Kazuhiko Arase, MIT), carregado só na hora de pagar
    from PIL import Image
    for name, widths in {"fachada": (760, 480), "loja": (1100, 640), "area-externa": (1000, 600)}.items():
        im = Image.open(ROOT / f"{name}.jpg").convert("RGB")
        for w in widths:
            r = im.copy(); r.thumbnail((w, 10000))
            r.save(out / "img" / f"{name}-{w}.webp", "WEBP", quality=78, method=6)
            r.save(out / "img" / f"{name}-{w}.jpg", "JPEG", quality=80, optimize=True, progressive=True)

def main():
    build_assets()
    pages = {"index.html": "index.html", "franquia.html": "franquia/index.html", "links.html": "links/index.html", "loja.html": "loja/index.html"}
    for src, dst in pages.items():
        html = render((SRC / "pages" / src).read_text())
        target = ROOT / dst
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(html)
    (ROOT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "".join(f"  <url><loc>{UNIDADE['site']}{p}</loc></url>\n" for p in ["/", "/loja/", "/franquia/"])
        + "</urlset>\n")
    (ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nDisallow: /src/\nDisallow: /midia/\nSitemap: {UNIDADE['site']}/sitemap.xml\n")
    print("ok")

if __name__ == "__main__":
    main()
