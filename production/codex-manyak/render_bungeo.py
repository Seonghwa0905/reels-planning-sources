"""붕어빵 편: 그림·움직임을 코드로 그리고, 화면을 9:16 꽉 채우는 새 배치로 렌더링."""
import math, sys
import numpy as np
from PIL import Image, ImageDraw
import render as R
from render import A, SS, f, text_c, arrow, ease, INK, PINK, WHITE

GOLD, CRUST, BEAN, HOT, BGW = "#E9A949", "#B9712A", "#6B1F2A", "#FF4B3A", "#FFF3E0"


def fish(d, cx, cy, s=1.0, ang=0.0, bite=0.0, steam_t=None):
    """붕어빵 옆모습 (s=크기). bite>0 이면 머리 쪽이 잘려 나감."""
    L, Hh = 330 * SS * s, 150 * SS * s
    c, si = math.cos(ang), math.sin(ang)
    T = lambda x, y: (cx + x * c - y * si, cy + x * si + y * c)
    body = [T(math.cos(a) * L * .8, math.sin(a) * Hh) for a in np.linspace(0, 2 * math.pi, 60)]
    tail = [T(-L * .7, 0), T(-L * 1.1, -Hh * .8), T(-L * 1.0, 0), T(-L * 1.1, Hh * .8)]
    d.polygon(tail, fill=GOLD, outline=CRUST); d.line(tail + [tail[0]], fill=CRUST, width=6 * SS)
    d.polygon(body, fill=GOLD); d.line(body + [body[0]], fill=CRUST, width=6 * SS)
    for k in range(3):  # 비늘
        for j in (-1, 0, 1):
            x, y = -L * .25 + k * L * .22, j * Hh * .4
            d.arc([*T(x - 30 * SS * s, y - 30 * SS * s), *T(x + 30 * SS * s, y + 30 * SS * s)], 300, 60, fill=CRUST, width=5 * SS)
    ex, ey = T(L * .5, -Hh * .3)
    d.ellipse([ex - 18 * SS * s, ey - 18 * SS * s, ex + 18 * SS * s, ey + 18 * SS * s], fill=INK)
    if bite > 0:  # 한입 자국: 배경색 원으로 머리 쪽을 지움
        bx, by = T(L * (1.0 - .35 * bite), 0)
        r = Hh * 1.1 * bite
        d.ellipse([bx - r, by - r, bx + r, by + r], fill=BGW)
        d.ellipse([bx - r * .55 - 30 * SS * s, by - r * .55, bx - r * .55 + 30 * SS * s, by + r * .55], fill=BEAN)
    if steam_t is not None:
        steam(d, cx, cy - Hh * 1.1, steam_t, s)


def steam(d, x, y, t, s=1.0):
    for k in range(3):
        ph = (t * .8 + k / 3) % 1
        xx = x + (k - 1) * 90 * SS * s
        pts = [(xx + 25 * SS * s * math.sin(v * 6 + t * 4 + k), y - v * 220 * SS * s) for v in np.linspace(0, 1, 20)]
        a = int(255 * (1 - ph))
        d.line(pts[int(ph * 10):int(ph * 10) + 10], fill="#C8C2BA", width=12 * SS)


def sc_stall(d, p, t):
    d.rectangle([A * .08, A * .62, A * .92, A * .9], fill="#3B2B23")          # 노점 판
    d.rectangle([A * .08, A * .58, A * .92, A * .64], fill="#D9483B")
    for k in range(3):
        fish(d, A * (.26 + k * .24), A * .52, .42, steam_t=t + k * .3)
    text_c(d, (A * .5, A * .76), "붕어빵 3개 2천원", f(48 * SS), "#F7E3B5")


def sc_bite(d, p, t):
    # 크게 벌린 입 (오른쪽) 으로 붕어빵이 들어감
    mx, my = A * .72, A * .45
    d.ellipse([mx - 230 * SS, my - 250 * SS, mx + 230 * SS, my + 250 * SS], fill="#F2B8A0")
    op = 1 - ease(max(0, p - .55) / .45)
    d.ellipse([mx - 150 * SS, my - 150 * SS * op - 10, mx + 150 * SS, my + 150 * SS * op + 10], fill="#5A1A22")
    x = A * .15 + (mx - A * .15) * ease(min(p / .6, 1))
    if p < .62:
        fish(d, x, my, .55, steam_t=t)
    else:
        text_c(d, (A * .35, A * .25), "꿀꺽!", f(100 * SS), PINK, 6 * SS, INK)


def sc_why(d, p, t):
    fish(d, A * .5, A * .6, .6, steam_t=t)
    s = 1 + .06 * math.sin(t * 8)
    text_c(d, (A * .5, A * .25), "?", f(int(260 * SS * s)), PINK, 8 * SS, INK)


def sc_section(d, p, t):
    cx, cy = A * .5, A * .45
    L, Hh = 400 * SS, 190 * SS
    d.ellipse([cx - L, cy - Hh, cx + L, cy + Hh], fill=GOLD, outline=CRUST, width=8 * SS)
    k = .55 + .2 * ease(p * 2)
    d.ellipse([cx - L * k, cy - Hh * k * .9, cx + L * k, cy + Hh * k * .9], fill=BEAN)
    text_c(d, (cx, cy), "팥", f(90 * SS), "#F6D7B0")
    arrow(d, cx + L * .95, cy - Hh * 1.4, cx + L * .9, cy - Hh * .95, INK, 8 * SS, 36)
    text_c(d, (cx + L * .7, cy - Hh * 1.6), "얇은 빵", f(52 * SS), INK)
    r = 110 * SS  # 확대 원
    d.ellipse([cx - L * .4 - r, cy - r, cx - L * .4 + r, cy + r], outline=PINK, width=8 * SS)


def sc_thermo(d, p, t):
    cx, top, bot = A * .5, A * .12, A * .68
    d.rounded_rectangle([cx - 50 * SS, top, cx + 50 * SS, bot], 50 * SS, fill=WHITE, outline=INK, width=6 * SS)
    d.ellipse([cx - 90 * SS, bot - 60 * SS, cx + 90 * SS, bot + 120 * SS], fill=HOT, outline=INK, width=6 * SS)
    lvl = bot - (bot - top - 60 * SS) * ease(min(p * 1.6, 1)) * .92
    d.rectangle([cx - 28 * SS, lvl, cx + 28 * SS, bot], fill=HOT)
    for k in range(6):
        y = top + 60 * SS + k * (bot - top - 100 * SS) / 5
        d.line([(cx + 50 * SS, y), (cx + 90 * SS, y)], fill=INK, width=5 * SS)
    steam(d, cx + 250 * SS, A * .5, t, .7)


def sc_compare(d, p, t):
    base = A * .7
    for x, val, col, lab in ((A * .32, .38, GOLD, "겉 빵"), (A * .68, .9, BEAN, "속 팥")):
        h = A * .5 * val * ease(min(p * 1.8, 1))
        d.rectangle([x - 110 * SS, base - h, x + 110 * SS, base], fill=col, outline=INK, width=5 * SS)
        text_c(d, (x, base + 70 * SS), lab, f(60 * SS), INK)
    d.line([(A * .1, base), (A * .9, base)], fill=INK, width=6 * SS)


def tongue(d, cx, cy, red):
    d.ellipse([cx - 300 * SS, cy - 160 * SS, cx + 300 * SS, cy + 200 * SS], fill="#F2B8A0")
    col = tuple(int(a + (b - a) * red) for a, b in zip((235, 130, 140), (230, 40, 40)))
    d.chord([cx - 220 * SS, cy - 120 * SS, cx + 220 * SS, cy + 260 * SS], 180, 360, fill=col)
    d.line([(cx, cy - 100 * SS), (cx, cy + 60 * SS)], fill=(180, 70, 80), width=6 * SS)


def sc_heat(d, p, t):
    tongue(d, A * .5, A * .62, .3 + .5 * p)
    d.ellipse([A * .5 - 140 * SS, A * .2 - 70 * SS, A * .5 + 140 * SS, A * .2 + 70 * SS], fill=BEAN)
    text_c(d, (A * .5, A * .2), "팥", f(70 * SS), "#F6D7B0")
    for dx in (-120, 0, 120):
        u = (t * 1.2 + dx / 300) % 1
        y1 = A * .3 + u * A * .15
        arrow(d, A * .5 + dx * SS, y1, A * .5 + dx * SS, y1 + 70 * SS, HOT, 12 * SS, 40)


def sc_mouth(d, p, t):
    sh = 10 * SS * math.sin(t * 40) * (1 - p)
    tongue(d, A * .5 + sh, A * .55, .9)
    text_c(d, (A * .5, A * .2), "앗 뜨거!", f(120 * SS), HOT, 8 * SS, INK)


def sc_tip(d, p, t):
    g = 160 * SS * ease(min(p * 2, 1))
    for sgn in (-1, 1):
        cx = A * .5 + sgn * (g + 150 * SS)
        d.ellipse([cx - 160 * SS, A * .5 - 150 * SS, cx + 160 * SS, A * .5 + 150 * SS], fill=GOLD, outline=CRUST, width=6 * SS)
        d.ellipse([cx - 90 * SS, A * .5 - 90 * SS, cx + 90 * SS, A * .5 + 90 * SS], fill=BEAN)
    steam(d, A * .5, A * .38, t, 1.2)


def sc_punch(d, p, t):
    fish(d, A * .5, A * .5, .75, steam_t=t, bite=min(1, p * 1.5))
    text_c(d, (A * .78, A * .22), "후~ 후~", f(80 * SS), INK)


DRAW = {k[3:]: v for k, v in globals().items() if k.startswith("sc_")}


def frame(meta, sc, p, t, gt):
    """새 배치: 검은 띠 없이 9:16 전체를 밝은 배경으로 채움."""
    img = Image.new("RGB", (R.W, R.H), BGW)
    art = Image.new("RGB", (A, A), BGW)
    R.DRAW[sc["draw"]](ImageDraw.Draw(art), p, t)
    z = 1 + 0.01 * t
    cw = int(A / z); o = (A - cw) // 2
    img.paste(art.crop((o, o, o + cw, o + cw)).resize((1080, 1080), Image.LANCZOS), (0, 330))
    d = ImageDraw.Draw(img)
    text_c(d, (R.W / 2, 140), meta["title_line1"], R.F_TITLE, INK)
    text_c(d, (R.W / 2, 255), meta["title_line2"], R.F_TITLE, PINK)
    if sc["on_screen_text"]:
        tw = d.textlength(sc["on_screen_text"], font=R.F_LAB)
        d.rounded_rectangle([R.W / 2 - tw / 2 - 30, 420 - 46, R.W / 2 + tw / 2 + 30, 420 + 46], 20, fill=INK)
        text_c(d, (R.W / 2, 420), sc["on_screen_text"], R.F_LAB, "#FF88C0")
    R.draw_sub(d, sc["narration"], sc["keyword"], cy=1440)
    d.rectangle([0, 0, R.W * gt, 10], fill=PINK)
    return img


R.DRAW.update(DRAW)
R.frame = frame
R.BG = BGW

if __name__ == "__main__":
    R.main(sys.argv[1], sys.argv[2])
