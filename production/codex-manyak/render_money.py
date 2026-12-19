"""5만 원 편: 장면 그림을 코드로 그림. 화면 배치는 붕어빵 편(9:16 꽉 채움)과 같음."""
import math, sys
import numpy as np
from PIL import ImageDraw
import render as R
import render_bungeo as B
from render import A, SS, f, text_c, arrow, ease, INK, PINK, WHITE

BILL, BILLD, ROAD, CAT, CATD = "#F2C36B", "#B98A2E", "#B9B2A6", "#F3B86E", "#C9833A"


def bill(d, cx, cy, s=1.0, ang=0.0):
    w, h = 300 * SS * s, 140 * SS * s
    c, si = math.cos(ang), math.sin(ang)
    T = lambda x, y: (cx + x * c - y * si, cy + x * si + y * c)
    pts = [T(-w / 2, -h / 2), T(w / 2, -h / 2), T(w / 2, h / 2), T(-w / 2, h / 2)]
    d.polygon(pts, fill=BILL); d.line(pts + [pts[0]], fill=BILLD, width=5 * SS)
    ox, oy = T(w * .22, 0)
    r = h * .32
    d.ellipse([ox - r, oy - r, ox + r, oy + r], outline=BILLD, width=5 * SS)
    x, y = T(-w * .2, 0)
    text_c(d, (x, y), "50000", f(int(46 * SS * s)), BILLD)


def cat(d, cx, cy, s=1.0, grin=False):
    r = 200 * SS * s
    for sg in (-1, 1):
        d.polygon([(cx + sg * r * .9, cy - r * .3), (cx + sg * r * .75, cy - r * 1.15), (cx + sg * r * .25, cy - r * .85)], fill=CAT, outline=CATD)
    d.ellipse([cx - r, cy - r * .9, cx + r, cy + r * .9], fill=CAT, outline=CATD, width=5 * SS)
    d.ellipse([cx - r * .45, cy + r * .05, cx + r * .45, cy + r * .6], fill=WHITE)
    for sg in (-1, 1):
        ex = cx + sg * r * .4
        if grin:
            d.arc([ex - r * .14, cy - r * .3, ex + r * .14, cy - r * .02], 200, 340, fill=INK, width=7 * SS)
        else:
            d.ellipse([ex - r * .08, cy - r * .25, ex + r * .08, cy - r * .09], fill=INK)
    d.ellipse([cx - r * .08, cy + r * .1, cx + r * .08, cy + r * .2], fill="#E57A8A")
    if grin:
        d.arc([cx - r * .25, cy + r * .1, cx + r * .25, cy + r * .45], 20, 160, fill=INK, width=6 * SS)


def ground(d):
    d.rectangle([0, A * .62, A, A], fill=ROAD)
    for k in range(5):
        d.line([(k * A * .25, A * .62), (k * A * .25 - 80 * SS, A)], fill="#A39C90", width=5 * SS)


def sc_street(d, p, t):
    ground(d)
    bill(d, A * .5, A * .75, .9, ang=.15 + .03 * math.sin(t * 3))
    for k in range(3):  # 반짝
        a = t * 4 + k * 2
        x, y = A * .5 + math.cos(a) * 260 * SS, A * .7 + math.sin(a) * 90 * SS
        r = 26 * SS
        d.polygon([(x, y - r), (x + r * .35, y), (x, y + r), (x - r * .35, y)], fill="#F7C948")
        d.polygon([(x - r, y), (x, y - r * .35), (x + r, y), (x, y + r * .35)], fill="#F7C948")
    cat(d, A * .5, A * .3, .7)


def sc_pickup(d, p, t):
    ground(d)
    y = A * .75 - A * .4 * ease(p)
    bill(d, A * .5, y, .9, ang=.15 * (1 - p))
    d.rounded_rectangle([A * .5 - 90 * SS, y - 260 * SS, A * .5 + 90 * SS, y - 60 * SS], 60 * SS, fill=CAT, outline=CATD, width=5 * SS)


def sc_pocket(d, p, t):
    d.rounded_rectangle([A * .2, A * .35, A * .8, A * .85], 60 * SS, fill="#4A6FA5")
    d.rounded_rectangle([A * .3, A * .45, A * .7, A * .75], 40 * SS, fill="#3A5A8C", outline="#2B4570", width=6 * SS)
    y = A * .15 + A * .45 * ease(p)
    if p < .85:
        bill(d, A * .5, y, .8, ang=1.4)
    d.rectangle([A * .3, A * .45, A * .7, A * .5], fill="#3A5A8C")
    text_c(d, (A * .82, A * .2), "슬쩍…", f(70 * SS), INK)


def sc_law(d, p, t):
    d.rounded_rectangle([A * .2, A * .15, A * .8, A * .8], 30 * SS, fill="#7A2E2E", outline=INK, width=6 * SS)
    d.rectangle([A * .2, A * .15, A * .26, A * .8], fill="#5A1F1F")
    text_c(d, (A * .53, A * .32), "형법", f(110 * SS), "#F3D9A4")
    text_c(d, (A * .53, A * .5), "제360조", f(90 * SS), "#F3D9A4")
    text_c(d, (A * .53, A * .66), "점유이탈물횡령", f(54 * SS), "#F3D9A4")
    s = ease(min(p * 2, 1))
    d.rectangle([A * .62, A * .78 - 40 * SS * s, A * .92, A * .78], fill="#5A3A22")  # 의사봉 받침


def sc_fine(d, p, t):
    v = int(300 * ease(min(p * 1.5, 1)))
    text_c(d, (A * .5, A * .4), f"{v}만 원", f(190 * SS), "#D9332B", 8 * SS, INK)
    text_c(d, (A * .5, A * .62), "이하 벌금", f(80 * SS), INK)
    text_c(d, (A * .5, A * .76), "또는 1년 이하 징역", f(64 * SS), "#7A8AA5")


def sc_cctv(d, p, t):
    ground(d)
    a = .3 * math.sin(t * 1.5)
    cx, cy = A * .72, A * .2
    d.line([(A * .92, A * .05), (cx, cy)], fill=INK, width=14 * SS)
    c, s = math.cos(a + 2.6), math.sin(a + 2.6)
    body = [(cx + x * c - y * s, cy + x * s + y * c) for x, y in ((-40 * SS, -60 * SS), (220 * SS, -60 * SS), (220 * SS, 60 * SS), (-40 * SS, 60 * SS))]
    d.polygon(body, fill="#E6E6E6", outline=INK)
    lx, ly = cx + 230 * SS * c, cy + 230 * SS * s
    d.polygon([(lx, ly), (lx - 380 * SS, ly + 620 * SS), (lx + 160 * SS, ly + 620 * SS)], fill="#FFE9A8")
    d.ellipse([A * .6 - 40 * SS, A * .2 - 40 * SS, A * .6 + 40 * SS, A * .2 + 40 * SS], fill="#D9332B" if int(t * 2) % 2 else "#7A1F1F")
    cat(d, A * .32, A * .62, .55)
    bill(d, A * .32, A * .86, .5)


def sc_police(d, p, t):
    ground(d)
    d.rectangle([A * .2, A * .25, A * .8, A * .62], fill="#E8EEF7", outline=INK, width=6 * SS)
    d.rectangle([A * .2, A * .25, A * .8, A * .35], fill="#2B4C8C")
    text_c(d, (A * .5, A * .3), "파출소", f(70 * SS), WHITE)
    d.rectangle([A * .44, A * .45, A * .56, A * .62], fill="#9DB3D6", outline=INK, width=5 * SS)
    x = A * .1 + A * .3 * ease(p)
    cat(d, x, A * .74, .35)
    bill(d, x + 100 * SS, A * .82, .35)


def sc_reward(d, p, t):
    cx, cy, r = A * .5, A * .45, 300 * SS
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill="#E8E2D6", outline=INK, width=6 * SS)
    span = 72 * ease(min(p * 1.6, 1))  # 20% = 72도
    d.pieslice([cx - r, cy - r, cx + r, cy + r], -90, -90 + span, fill=BILL, outline=INK, width=6 * SS)
    d.pieslice([cx - r, cy - r, cx + r, cy + r], -90, -90 + 18, fill="#E39B2D")
    text_c(d, (cx, cy + r + 90 * SS), "보상금 5~20%", f(72 * SS), INK)


def sc_calendar(d, p, t):
    m = 1 + int(5.99 * ease(min(p * 1.4, 1)))
    d.rounded_rectangle([A * .25, A * .18, A * .75, A * .72], 30 * SS, fill=WHITE, outline=INK, width=6 * SS)
    d.rounded_rectangle([A * .25, A * .18, A * .75, A * .3], 30 * SS, fill="#D9332B")
    text_c(d, (A * .5, A * .24), "주인 안 나타나면", f(44 * SS), WHITE)
    text_c(d, (A * .5, A * .5), f"{m}개월", f(150 * SS), INK)


def sc_punch(d, p, t):
    cat(d, A * .5, A * .42, .9, grin=True)
    bill(d, A * .5 + 40 * SS * math.sin(t * 6), A * .78, .8, ang=.1 * math.sin(t * 6))
    text_c(d, (A * .8, A * .14), "합법!", f(90 * SS), PINK, 6 * SS, INK)


def sc_why(d, p, t):
    cat(d, A * .5, A * .55, .7)
    s = 1 + .06 * math.sin(t * 8)
    text_c(d, (A * .5, A * .2), "?", f(int(240 * SS * s)), PINK, 8 * SS, INK)


DRAW = {k[3:]: v for k, v in globals().items() if k.startswith("sc_")}
R.DRAW.update(DRAW)

if __name__ == "__main__":
    R.main(sys.argv[1], sys.argv[2])
