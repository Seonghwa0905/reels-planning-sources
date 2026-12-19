"""만약에 시리즈 공용 렌더러: 장면마다 템플릿(draw) + 이모지/숫자 파라미터로 그림을 코드로 그림."""
import math, os, sys, functools
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import render as R
import render_bungeo as B          # 9:16 꽉 채운 화면 배치(frame) 재사용
import render_money as M           # 밤티(cat) 그림 재사용
from render import A, SS, f, text_c, arrow, ease, INK, PINK, WHITE

EMOJI_FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fonts", "NotoColorEmoji.ttf")
RED, GREEN, GOLD, GREY = "#E5383B", "#19B37A", "#F2C36B", "#E8E2D6"


@functools.lru_cache(maxsize=256)
def emoji_img(ch, px):
    fnt = ImageFont.truetype(EMOJI_FONT, 109)
    im = Image.new("RGBA", (160, 160), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((80, 80), ch, font=fnt, embedded_color=True, anchor="mm")
    bb = im.getbbox() or (0, 0, 160, 160)
    im = im.crop(bb)
    s = px / max(im.size)
    return im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.LANCZOS)


def put_emoji(art, ch, cx, cy, px, ang=0):
    if not ch:
        return
    im = emoji_img(ch, int(px))
    if ang:
        im = im.rotate(ang, resample=Image.BICUBIC, expand=True)
    art.paste(im, (int(cx - im.width / 2), int(cy - im.height / 2)), im)


def pop(p, k=4.0):  # 튀어나오는 크기 (0 -> 1.08 -> 1)
    x = min(p * k, 1)
    return ease(x) * (1 + .08 * math.sin(math.pi * x))


# 각 템플릿: (art, d, sc, p, t)
def t_emoji(art, d, sc, p, t):
    s = pop(p)
    d.ellipse([A * .5 - 330 * SS, A * .45 - 330 * SS, A * .5 + 330 * SS, A * .45 + 330 * SS], fill="#FBE3C8")
    put_emoji(art, sc.get("emoji"), A * .5, A * .45 + 15 * SS * math.sin(t * 3), 480 * SS * max(s, .05))


def t_pair(art, d, sc, p, t):
    put_emoji(art, sc.get("emoji"), A * .24, A * .45, 330 * SS * max(pop(p), .05))
    mid = sc.get("value") or "→"
    if p > .2:
        if mid == "VS":
            text_c(d, (A * .5, A * .45), "VS", f(130 * SS), PINK, 6 * SS, INK)
        else:
            L = 120 * SS * ease((p - .2) * 3)
            arrow(d, A * .5 - 110 * SS, A * .45, A * .5 - 110 * SS + max(L, 1) + 60 * SS, A * .45, INK, 18 * SS, 60)
    if p > .35:
        put_emoji(art, sc.get("emoji2"), A * .76, A * .45, 330 * SS * max(pop(p - .35), .05))


def num_text(v, frac):
    import re
    m = re.match(r"^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$", v or "")
    # 금액·비율·점수만 숫자가 올라감 (전화번호·등급·범위는 그대로)
    if not m or frac >= 1 or len(re.findall(r"\d+", v.replace(",", "").replace(".", ""))) != 1 \
            or m.group(1) or not any(u in v for u in ("원", "%", "점", "ppm", "일", "개월", "년")):
        return v
    pre, n, post = m.groups()
    dec = len(n.split(".")[1]) if "." in n else 0
    val = float(n.replace(",", "")) * frac
    s = f"{val:,.{dec}f}" if "," in n else f"{val:.{dec}f}"
    return pre + s + post


def fit_font(d, s, maxw, start):
    sz = start
    while sz > 40 * SS and d.textlength(s, font=f(sz)) > maxw:
        sz -= 6 * SS
    return f(sz)


def t_number(art, d, sc, p, t):
    v = num_text(sc.get("value", ""), ease(min(p * 1.6, 1)))
    if sc.get("emoji"):
        put_emoji(art, sc["emoji"], A * .5, A * .25, 180 * SS)
    text_c(d, (A * .5, A * .5), v, fit_font(d, sc.get("value", ""), A * .9, 200 * SS), RED, 8 * SS, INK)
    if sc.get("sub"):
        text_c(d, (A * .5, A * .68), sc["sub"], fit_font(d, sc["sub"], A * .85, 76 * SS), INK)


def t_bars(art, d, sc, p, t):
    try:
        vals = [float(x) for x in sc.get("value", "1|1").split("|")][:2]
    except ValueError:
        vals = [1, 1]
    labs = (sc.get("sub", "|").split("|") + ["", ""])[:2]
    mx = max(vals) or 1
    base = A * .7
    for i, (v, lab, col) in enumerate(zip(vals, labs, (GOLD, RED))):
        x = A * (.32 + .36 * i)
        h = A * .42 * v / mx * ease(min(p * 1.8, 1))
        d.rectangle([x - 120 * SS, base - h, x + 120 * SS, base], fill=col, outline=INK, width=5 * SS)
        text_c(d, (x, base - h - 60 * SS), f"{v:g}", f(64 * SS), INK)
        text_c(d, (x, base + 70 * SS), lab, fit_font(d, lab, 330 * SS, 60 * SS), INK)
    d.line([(A * .1, base), (A * .9, base)], fill=INK, width=6 * SS)


def t_percent(art, d, sc, p, t):
    try:
        pct = float(str(sc.get("value", "0")).strip("%"))
    except ValueError:
        pct = 50
    cx, cy, r = A * .5, A * .46, 260 * SS
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=GREY, outline=INK, width=6 * SS)
    span = 360 * pct / 100 * ease(min(p * 1.6, 1))
    if span > 0.5:
        d.pieslice([cx - r, cy - r, cx + r, cy + r], -90, -90 + span, fill=RED, outline=INK, width=6 * SS)
    text_c(d, (cx, cy), f"{pct:g}%", f(110 * SS), WHITE, 8 * SS, INK)
    if sc.get("sub"):
        text_c(d, (cx, cy + r + 80 * SS), sc["sub"], fit_font(d, sc["sub"], A * .85, 66 * SS), INK)


def t_checklist(art, d, sc, p, t):
    items = [x for x in sc.get("sub", "").split("|") if x][:4]
    n = max(len(items), 1)
    for i, it in enumerate(items):
        y = A * (.5 - .14 * (n - 1) / 2 + .14 * i) - A * .05
        shown = p > i / (n + .5)
        d.rounded_rectangle([A * .12, y - 75 * SS, A * .88, y + 75 * SS], 30 * SS, fill=WHITE, outline=INK, width=5 * SS)
        d.rounded_rectangle([A * .16, y - 40 * SS, A * .16 + 80 * SS, y + 40 * SS], 14 * SS, outline=INK, width=6 * SS)
        if shown:
            d.line([(A * .16 + 15 * SS, y), (A * .16 + 35 * SS, y + 25 * SS), (A * .16 + 70 * SS, y - 30 * SS)], fill=GREEN, width=14 * SS)
        text_c(d, (A * .55, y), it, fit_font(d, it, A * .6, 66 * SS), INK if shown else "#A9A39A")
    if sc.get("emoji"):
        put_emoji(art, sc["emoji"], A * .86, A * .1, 150 * SS)


def t_warning(art, d, sc, p, t):
    sh = 14 * SS * math.sin(t * 30) * (1 - min(p * 2, 1))
    cx, cy, r = A * .5 + sh, A * .5, 330 * SS
    tri = [(cx, cy - r), (cx + r * .95, cy + r * .65), (cx - r * .95, cy + r * .65)]
    d.polygon(tri, fill=RED)
    d.line(tri + [tri[0]], fill="#8E1B1D", width=12 * SS, joint="curve")
    put_emoji(art, sc.get("emoji") or "❗", cx, cy + 70 * SS, 300 * SS)


def t_cat(art, d, sc, p, t):
    mood = sc.get("value", "normal")
    bob = 12 * SS * math.sin(t * 4)
    M.cat(d, A * .5, A * .5 + bob, 1.0, grin=(mood == "happy"))
    if mood == "shock":
        put_emoji(art, "💦", A * .78, A * .25, 140 * SS)
    if sc.get("emoji"):
        put_emoji(art, sc["emoji"], A * .82, A * .68, 200 * SS * max(pop(p), .05))


def t_question(art, d, sc, p, t):
    M.cat(d, A * .5, A * .6, .8)
    s = 1 + .06 * math.sin(t * 8)
    text_c(d, (A * .5, A * .2), "?", f(int(260 * SS * s)), PINK, 8 * SS, INK)
    if sc.get("emoji"):
        put_emoji(art, sc["emoji"], A * .8, A * .3, 170 * SS)


def t_timer(art, d, sc, p, t):
    cx, cy, r = A * .5, A * .38, 260 * SS
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=WHITE, outline=INK, width=12 * SS)
    for k in range(12):
        a = k * math.pi / 6
        d.line([(cx + math.cos(a) * r * .82, cy + math.sin(a) * r * .82), (cx + math.cos(a) * r * .92, cy + math.sin(a) * r * .92)], fill=INK, width=6 * SS)
    a = -math.pi / 2 + t * 4
    d.line([(cx, cy), (cx + math.cos(a) * r * .75, cy + math.sin(a) * r * .75)], fill=RED, width=12 * SS)
    d.line([(cx, cy), (cx + math.cos(a / 12) * r * .5, cy + math.sin(a / 12) * r * .5)], fill=INK, width=14 * SS)
    text_c(d, (cx, cy + r + 130 * SS), sc.get("value", ""), fit_font(d, sc.get("value", ""), A * .85, 150 * SS), RED, 6 * SS, INK)


TEMPLATES = {k[2:]: v for k, v in globals().items() if k.startswith("t_")}


def draw_scene(art, sc, p, t):
    d = ImageDraw.Draw(art)
    TEMPLATES.get(sc.get("draw"), t_emoji)(art, d, sc, p, t)


def frame(meta, sc, p, t, gt):
    img = Image.new("RGB", (R.W, R.H), B.BGW)
    art = Image.new("RGB", (A, A), B.BGW)
    draw_scene(art, sc, p, t)
    z = 1 + 0.01 * t
    cw = int(A / z); o = (A - cw) // 2
    img.paste(art.crop((o, o, o + cw, o + cw)).resize((1080, 1080), Image.LANCZOS), (0, 330))
    d = ImageDraw.Draw(img)
    for txt, y, col in ((meta["title_line1"], 140, INK), (meta["title_line2"], 255, PINK)):
        text_c(d, (R.W / 2, y), txt, fit_font(d, txt, R.W * .92, 96), col)
    if sc.get("on_screen_text"):
        tw = d.textlength(sc["on_screen_text"], font=R.F_LAB)
        d.rounded_rectangle([R.W / 2 - tw / 2 - 30, 420 - 46, R.W / 2 + tw / 2 + 30, 420 + 46], 20, fill=INK)
        text_c(d, (R.W / 2, 420), sc["on_screen_text"], R.F_LAB, "#FF88C0")
    R.draw_sub(d, sc["narration"], sc.get("keyword", ""), cy=1440)
    d.rectangle([0, 0, R.W * gt, 10], fill=PINK)
    return img


R.frame = frame

if __name__ == "__main__":
    R.main(*sys.argv[1:])
