#!/usr/bin/env python3
"""Generate XPRO-DRS professional range assets + catalogue data.

Source: Salman's poster / series sheets / packaging PDF (23 Dec 2026).
Recreates a uniform amber dropper bottle + white box per product in the
packaging style (white label, red/black XPRO-DRS wordmark, series-colour
stripe), writes PNGs to public/images/products/xpro-drs/, merges the 33
products into api/_seed.json (removing the old HEXA-COMPLEX placeholder)
and writes src/data/xproDrsProducts.js for the frontend fallback catalogue.

Dummy prices only — Salman sets real prices later via admin.
"""
import json
import math
import os

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG_DIR = os.path.join(ROOT, "public/images/products/xpro-drs")
FONTS = "/usr/share/fonts/truetype/noto"

RED = "#D90429"
BLACK = "#111111"

# series: (category id, slug, display name, accent, [(code, dummy price, note)])
SERIES = [
    ("cat-xpro-ga", "xpro-ga", "GA", "#D90429", [
        ("GA-20", 1499, "pH Buffered"), ("GA-35", 1699, "pH Buffered"),
        ("GA-50", 1899, "pH Buffered"), ("GA-70", 2199, "pH Buffered"),
    ]),
    ("cat-xpro-tca", "xpro-tca", "TCA", "#009444", [
        ("TCA-15", 1599, ""), ("TCA-25", 1799, ""),
        ("TCA-35", 1999, ""), ("TCA-50", 2299, ""),
    ]),
    ("cat-xpro-saly-mandi", "xpro-saly-mandi", "SALY & MANDI", "#C4005A", [
        ("SALY-20", 1399, "Salicylic Acid"), ("SALY-30", 1549, "Salicylic Acid"),
        ("SALY-50", 1799, "Salicylic Acid"),
        ("MANDI-50", 1699, "Mandelic Acid"),  # orange accent per packaging
    ]),
    ("cat-xpro-combo", "xpro-combo", "COMBO", "#1B6FA8", [
        (f"Combo-{n}", 1999 + (n - 1) * 100, "") for n in range(1, 13)
    ]),
    ("cat-xpro-tca-complex", "xpro-tca-complex", "TCA COMPLEX", "#F26522", [
        (f"TCA Complex-{n}", 1899 + (n - 1) * 100, "") for n in range(1, 11)
    ]),
]
ACCENT_OVERRIDE = {"MANDI-50": "#F26522"}


def font(name, size):
    return ImageFont.truetype(os.path.join(FONTS, name), size)


def hex_rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def lerp(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def draw_wordmark(d, x, y, scale, dark=True):
    """XPRO-DRS wordmark: red slanted X + italic PRO-DRS. Returns width."""
    f = font("NotoSans-BlackItalic.ttf", int(64 * scale))
    # red X as two slanted strokes
    w_x, h_x = 58 * scale, 58 * scale
    d.polygon([(x, y + h_x), (x + 26 * scale, y), (x + 42 * scale, y),
               (x + 18 * scale, y + h_x)], fill=hex_rgb(RED))
    d.polygon([(x + 2 * scale, y), (x + 20 * scale, y),
               (x + w_x, y + h_x), (x + w_x - 20 * scale, y + h_x)],
              fill=hex_rgb(RED))
    tx = x + w_x + 2 * scale
    d.text((tx, y - 6 * scale), "PRO-DRS", font=f,
           fill=hex_rgb(BLACK) if dark else (255, 255, 255))
    return w_x + 2 * scale + d.textlength("PRO-DRS", font=f)


def wordmark_width(scale):
    f = font("NotoSans-BlackItalic.ttf", int(64 * scale))
    tmp = ImageDraw.Draw(Image.new("RGB", (10, 10)))
    return 60 * scale + tmp.textlength("PRO-DRS", font=f)


def centred(d, cx, y, text, f, fill, spacing=0):
    if spacing:
        total = sum(d.textlength(c, font=f) + spacing for c in text) - spacing
        x = cx - total / 2
        for c in text:
            d.text((x, y), c, font=f, fill=fill)
            x += d.textlength(c, font=f) + spacing
    else:
        d.text((cx - d.textlength(text, font=f) / 2, y), text, font=f, fill=fill)


def code_parts(code):
    """Split code into (prefix incl dash, number) for two-colour rendering."""
    i = len(code)
    while i > 0 and code[i - 1].isdigit():
        i -= 1
    return code[:i], code[i:]


def draw_code(d, cx, y, code, accent, size, maxw=400):
    pre, num = code_parts(code)
    f = font("NotoSans-ExtraBold.ttf", size)
    while d.textlength(code, font=f) > maxw and size > 24:
        size -= 4
        f = font("NotoSans-ExtraBold.ttf", size)
    total = d.textlength(code, font=f)
    x = cx - total / 2
    d.text((x, y), pre, font=f, fill=hex_rgb(BLACK))
    d.text((x + d.textlength(pre, font=f), y), num, font=f, fill=hex_rgb(accent))
    return size


def make_image(code, accent, note):
    S = 2  # supersample
    W = H = 900 * S
    img = Image.new("RGB", (W, H), (248, 248, 249))
    d = ImageDraw.Draw(img, "RGBA")
    # soft light background: vertical gradient + faint red glow top-right
    for yy in range(H):
        t = yy / H
        d.line([(0, yy), (W, yy)], fill=lerp((255, 255, 255), (238, 239, 241), t))
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([W * 0.45, -H * 0.45, W * 1.25, H * 0.35],
               fill=(217, 4, 41, 26))
    img = Image.alpha_composite(img.convert("RGBA"),
                                glow.filter(ImageFilter.GaussianBlur(120 * S)))
    d = ImageDraw.Draw(img, "RGBA")

    def R(v):
        return v * S

    # ground shadow
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    sd.ellipse([R(120), R(745), R(790), R(815)], fill=(0, 0, 0, 70))
    img = Image.alpha_composite(img, shadow.filter(ImageFilter.GaussianBlur(18 * S)))
    d = ImageDraw.Draw(img, "RGBA")

    # ---------- box (right, behind bottle) ----------
    bx0, by0, bx1, by1 = R(505), R(150), R(770), R(780)
    side = R(46)
    # side face
    d.polygon([(bx1, by0), (bx1 + side, by0 - R(28)), (bx1 + side, by1 - R(28)),
               (bx1, by1)], fill=(228, 229, 231, 255))
    d.polygon([(bx0, by0), (bx0 + side, by0 - R(28)), (bx1 + side, by0 - R(28)),
               (bx1, by0)], fill=(242, 242, 243, 255))
    d.rectangle([bx0, by0, bx1, by1], fill=(255, 255, 255, 255))
    d.rectangle([bx0, by0, bx1, by1], outline=(214, 216, 219, 255), width=R(2))
    # vertical wordmark on box
    strip = Image.new("RGBA", (R(560), R(120)), (0, 0, 0, 0))
    sdraw = ImageDraw.Draw(strip)
    draw_wordmark(sdraw, R(6), R(18), 0.92 * S)
    sdraw.text((R(70), R(88)), "DERMAL REJUVENATION SYSTEM",
               font=font("NotoSans-Bold.ttf", R(19)), fill=(70, 70, 70, 255))
    strip = strip.rotate(90, expand=True)
    img.alpha_composite(strip, (int(bx0 + R(18)), int(by0 + R(40))))
    d = ImageDraw.Draw(img, "RGBA")
    # box front: code + form/size (vertical wordmark occupies the left)
    bcx = bx0 + R(202)
    d.rectangle([bx0 + R(128), by0 + R(300), bx1 - R(18), by0 + R(306)],
                fill=hex_rgb(accent) + (255,))
    draw_code(d, bcx, by0 + R(330), code, accent, R(42), maxw=R(118))
    if note:
        centred(d, bcx, by0 + R(392), note,
                font("NotoSans-SemiBold.ttf", R(19)), (60, 60, 60))
    centred(d, bcx, by0 + R(432), "GEL / LIQUID",
            font("NotoSans-Bold.ttf", R(18)), (90, 90, 90), spacing=R(1))
    centred(d, bcx, by1 - R(70), "50 ml",
            font("NotoSans-Bold.ttf", R(26)), hex_rgb(BLACK))
    d.rectangle([bx0, by1 - R(14), bx1, by1], fill=hex_rgb(accent) + (255,))

    # ---------- bottle (left, front) ----------
    cx = R(295)
    # dropper bulb + white ribbed cap
    d.rounded_rectangle([cx - R(34), R(150), cx + R(34), R(215)], R(30),
                        fill=(250, 250, 250, 255), outline=(205, 207, 210, 255),
                        width=R(2))
    cap = [cx - R(62), R(205), cx + R(62), R(300)]
    d.rounded_rectangle(cap, R(10), fill=(246, 246, 247, 255),
                        outline=(200, 202, 205, 255), width=R(2))
    for i in range(-5, 6):
        x = cx + i * R(11)
        d.line([(x, R(214)), (x, R(292))], fill=(214, 216, 219, 255), width=R(3))
    # neck + shoulders + amber body with horizontal gradient
    body = [cx - R(150), R(345), cx + R(150), R(785)]
    amber = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ad = ImageDraw.Draw(amber)
    for xx in range(int(body[0]), int(body[2])):
        t = (xx - body[0]) / (body[2] - body[0])
        glow_t = math.exp(-((t - 0.30) ** 2) / 0.02)
        col = lerp((92, 42, 8), (196, 108, 32), glow_t * 0.9 + 0.08)
        if t > 0.82:
            col = lerp(col, (70, 30, 5), (t - 0.82) / 0.18)
        ad.line([(xx, R(290)), (xx, body[3])], fill=col + (255,))
    mask = Image.new("L", (W, H), 0)
    md = ImageDraw.Draw(mask)
    md.rounded_rectangle(body, R(34), fill=255)
    md.polygon([(cx - R(58), R(295)), (cx + R(58), R(295)),
                (cx + R(150), R(375)), (cx - R(150), R(375))], fill=255)
    img.paste(amber, (0, 0), mask)
    d = ImageDraw.Draw(img, "RGBA")
    # glass highlight
    hl = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    hd = ImageDraw.Draw(hl)
    hd.rounded_rectangle([cx - R(118), R(380), cx - R(84), R(745)], R(17),
                         fill=(255, 255, 255, 90))
    img = Image.alpha_composite(img, hl.filter(ImageFilter.GaussianBlur(8 * S)))
    d = ImageDraw.Draw(img, "RGBA")

    # label
    lx0, ly0, lx1, ly1 = cx - R(138), R(415), cx + R(138), R(740)
    d.rounded_rectangle([lx0, ly0, lx1, ly1], R(8), fill=(255, 255, 255, 255))
    scale = 0.52 * S
    wx = cx - wordmark_width(scale) / 2
    draw_wordmark(d, wx, ly0 + R(26), scale)
    centred(d, cx, ly0 + R(74), "DERMAL REJUVENATION SYSTEM",
            font("NotoSans-Bold.ttf", R(13)), (80, 80, 80), spacing=R(1))
    d.rectangle([lx0, ly0 + R(108), lx1, ly0 + R(140)],
                fill=hex_rgb(accent) + (255,))
    centred(d, cx, ly0 + R(114), "PROFESSIONAL USE ONLY",
            font("NotoSans-Bold.ttf", R(16)), (255, 255, 255), spacing=R(1))
    draw_code(d, cx, ly0 + R(158), code, accent, R(56))
    if note:
        centred(d, cx, ly0 + R(224), note,
                font("NotoSans-SemiBold.ttf", R(22)), (60, 60, 60))
    centred(d, cx, ly1 - R(66), "GEL / LIQUID  |  50 ml",
            font("NotoSans-Bold.ttf", R(20)), (70, 70, 70), spacing=R(1))
    d.rectangle([lx0 + R(24), ly1 - R(38), lx1 - R(24), ly1 - R(34)],
                fill=hex_rgb(accent) + (255,))

    return img.convert("RGB").resize((900, 900), Image.LANCZOS)


def slugify(code):
    return "xpro-drs-" + code.lower().replace(" ", "-")


def main():
    os.makedirs(IMG_DIR, exist_ok=True)
    categories, products, fallback = [], [], []
    for idx, (cat_id, cat_slug, cat_name, accent, items) in enumerate(SERIES):
        categories.append({
            "id": cat_id, "slug": cat_slug, "name": cat_name,
            "description": "XPRO-DRS professional chemical formulations. Professional use only.",
            "sortOrder": 50 + idx * 10, "isActive": True,
        })
        for code, price, note in items:
            acc = ACCENT_OVERRIDE.get(code, accent)
            fname = slugify(code) + ".png"
            make_image(code, acc, note).save(
                os.path.join(IMG_DIR, fname), optimize=True)
            desc_bits = [f"XPRO-DRS {code} professional chemical formulation."]
            if note:
                desc_bits.append(note + ".")
            desc_bits.append("Gel / Liquid, 50 ml. Professional use only.")
            products.append({
                "id": "xpro-" + code.lower().replace(" ", "-"),
                "slug": slugify(code),
                "name": f"XPRO-DRS {code}",
                "code": code, "brand": "XPRO-DRS", "series": cat_name,
                "accentColor": acc, "form": "Gel / Liquid",
                "description": " ".join(desc_bits),
                "categoryId": cat_id,
                "category": categories[-1],
                "pricePaise": price * 100, "stock": 50, "size": "50 ml",
                "audience": "PROFESSIONAL", "isFeatured": False, "isActive": True,
                "activeIngredients": [note] if note else [],
                "skinTypes": [],
                "keyBenefits": [
                    "Professional chemical formulation",
                    "Curated to dermatologist specifications",
                    "Gel / Liquid · 50 ml",
                    "Professional use only",
                ],
                "usageInstructions":
                    "For professional use only. Use as directed by the treating professional.",
                "images": [{
                    "id": f"xpro-{code.lower().replace(' ', '-')}-img-0",
                    "url": f"/images/products/xpro-drs/{fname}",
                    "altText": f"XPRO-DRS {code}", "sortOrder": 0,
                }],
            })
            fallback.append({
                "id": products[-1]["id"], "slug": slugify(code),
                "name": f"XPRO-DRS {code}", "code": code, "brand": "XPRO-DRS",
                "series": cat_name, "accentColor": acc, "form": "Gel / Liquid",
                "category": cat_name, "audience": "PROFESSIONAL",
                "price": price, "formattedPrice": f"₹ {price:,}",
                "imageUrl": f"/images/products/xpro-drs/{fname}",
                "description": products[-1]["description"],
                "size": "50 ml", "stock": 50, "inStock": True,
                "galleryImages": [{"id": 1, "label": "Product",
                                   "url": f"/images/products/xpro-drs/{fname}"}],
                "activeIngredients": [note] if note else [],
                "keyBenefits": products[-1]["keyBenefits"],
                "suitableFor": ["Professional use only"],
                "usageInstructions": products[-1]["usageInstructions"],
            })
            print("image", fname)

    # merge into seed: drop old professional placeholder + old prof category
    seed_path = os.path.join(ROOT, "api/_seed.json")
    seed = json.load(open(seed_path))
    seed["products"] = [p for p in seed["products"]
                        if p["id"] != "serum-hexacomplex"
                        and not p["id"].startswith("xpro-")] + products
    seed["categories"] = [c for c in seed["categories"]
                          if c["id"] != "cat-professional-peel"
                          and not c["id"].startswith("cat-xpro-")] + categories
    with open(seed_path, "w") as fh:
        json.dump(seed, fh, indent=1)
        fh.write("\n")

    js_path = os.path.join(ROOT, "src/data/xproDrsProducts.js")
    with open(js_path, "w") as fh:
        fh.write("// XPRO-DRS professional range (33 products) — generated by\n"
                 "// scripts/generate-xpro-drs.py from Salman's packaging material.\n"
                 "// Dummy prices; real prices are set in admin / backend.\n")
        fh.write("export const XPRO_DRS_PRODUCTS = ")
        json.dump(fallback, fh, indent=1)
        fh.write(";\n")
    print(f"done: {len(products)} products, seed total {len(seed['products'])}")


if __name__ == "__main__":
    main()
