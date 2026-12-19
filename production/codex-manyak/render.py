"""대본 JSON -> 1080x1920 쇼츠 영상. 그림·움직임·효과음 전부 코드로 생성 (AI 그림 없음)."""
import json, math, os, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fonts", "Pretendard-ExtraBold.otf")
PINK, WHITE, INK, DISC, BG = "#FD519D", "#FDFCFC", "#1E2A44", "#FF7A2F", "#F3EEE4"
AIR, LIFT = "#3A8DFF", "#19B37A"
SS = 2                      # 그림 슈퍼샘플링 배율
A = 1080 * SS               # 그림 영역 한 변 (2x)

f = lambda s: ImageFont.truetype(FONT, s)
F_TITLE, F_SUB, F_LAB, F_BIG = f(96), f(74), f(56), f(150 * SS)


def ease(p):
    return 0.5 - 0.5 * math.cos(math.pi * min(max(p, 0), 1))


# ---------- 도형 도우미 (2x 좌표) ----------
def disc_profile(cx, cy, w, ang=0.0, scale=1.0):
    """프리스비 단면: 볼록한 윗면 + 아래로 굽은 테두리"""
    w *= scale; hgt = w * 0.24; th = w * 0.09; rim = w * 0.16; rimw = w * 0.07
    n = 40
    top = [(x, -hgt * (1 - (x / w) ** 2) ** 0.8) for x in np.linspace(-w, w, n)]
    inner = [(x, -hgt * (1 - (x / (w - rimw)) ** 2) ** 0.8 + th)
             for x in np.linspace(w - rimw, -(w - rimw), n)]
    pts = top + [(w, rim), (w - rimw, rim)] + inner + [(-(w - rimw), rim), (-w, rim)]
    c, s = math.cos(ang), math.sin(ang)
    return [(cx + x * c - y * s, cy + x * s + y * c) for x, y in pts]


def arrow(d, x1, y1, x2, y2, col, wd=14 * SS // 2, head=40):
    d.line([(x1, y1), (x2, y2)], fill=col, width=wd)
    a = math.atan2(y2 - y1, x2 - x1)
    h = head * SS
    d.polygon([(x2 + math.cos(a) * h * .4, y2 + math.sin(a) * h * .4),
               (x2 - math.cos(a - .5) * h, y2 - math.sin(a - .5) * h),
               (x2 - math.cos(a + .5) * h, y2 - math.sin(a + .5) * h)], fill=col)


def text_c(d, xy, s, font, fill, stroke=0, sc=None):
    d.text(xy, s, font=font, fill=fill, anchor="mm", stroke_width=stroke, stroke_fill=sc)


def top_disc(d, cx, cy, r, spin, tilt=0.35, wob=0.0):
    """위에서 비스듬히 본 원반 + 회전 줄무늬"""
    ry = r * tilt
    d.ellipse([cx - r, cy - ry + 18 * SS, cx + r, cy + ry + 18 * SS], fill="#C9581C")
    d.ellipse([cx - r, cy - ry, cx + r, cy + ry], fill=DISC)
    for k in range(3):
        a = spin + k * 2 * math.pi / 3
        x, y = cx + math.cos(a) * r * .72, cy + math.sin(a) * ry * .72
        d.ellipse([x - 22 * SS, y - 10 * SS, x + 22 * SS, y + 10 * SS], fill=WHITE)
    d.ellipse([cx - r * .45, cy - ry * .45, cx + r * .45, cy + ry * .45], outline="#E5651F", width=5 * SS)


# ---------- 장면별 그림 ----------
def sc_plate(d, p, t):
    x = A * .15 + A * .5 * p
    y = A * .30 + A * .55 * p ** 2
    d.line([(0, A * .9), (A, A * .9)], fill="#C9BFAE", width=6 * SS)
    d.ellipse([x - 170 * SS, y - 40 * SS, x + 170 * SS, y + 40 * SS], fill=WHITE, outline=INK, width=6 * SS)
    d.ellipse([x - 90 * SS, y - 20 * SS, x + 90 * SS, y + 20 * SS], outline="#C9BFAE", width=4 * SS)
    if p > .85:
        text_c(d, (A * .72, A * .74), "툭", f(110 * SS), INK)


def sc_fly(d, p, t):
    x = A * .12 + A * .76 * ease(p)
    y = A * .42 - A * .06 * math.sin(math.pi * p)
    for k in range(14):
        tx = A * .12 + (x - A * .12) * k / 14
        d.ellipse([tx - 6 * SS, y - 6 * SS + 40 * SS, tx + 6 * SS, y + 6 * SS + 40 * SS], fill="#C9BFAE")
    top_disc(d, x, y, 150 * SS, t * 14)
    d.line([(0, A * .9), (A, A * .9)], fill="#C9BFAE", width=6 * SS)


def sc_why(d, p, t):
    top_disc(d, A * .5, A * .55, 170 * SS, t * 10)
    s = 1 + .06 * math.sin(t * 8)
    text_c(d, (A * .5, A * .33), "?", f(int(300 * SS * s)), PINK, 8 * SS, INK)


def sc_section(d, p, t):
    pts = disc_profile(A * .5, A * .45, 380 * SS, scale=.9 + .1 * ease(p * 2))
    d.polygon(pts, fill=DISC, outline=INK)
    d.line(pts + [pts[0]], fill=INK, width=5 * SS)
    # 확대 원 표시
    r = 120 * SS
    d.ellipse([A * .5 - r, A * .23 - r, A * .5 + r, A * .23 + r], outline=PINK, width=8 * SS)
    text_c(d, (A * .5, A * .62), "옆에서 자른 모양", f(52 * SS), INK)


def flow_lines(d, t, fast_top=True, tilt=0.0):
    for row, (yy, spd) in enumerate([(-250, 1.9), (-160, 1.6), (110, 1.0), (180, 0.9)]):
        y0 = A * .42 + yy * SS
        bulge = -60 * SS if yy < 0 else 0
        pts = [(x, y0 + bulge * math.exp(-((x - A * .5) / (300 * SS)) ** 2)) for x in np.linspace(0, A, 60)]
        d.line(pts, fill="#9CC3FF", width=4 * SS)
        for k in range(6):  # 흐르는 점: 위쪽이 더 빠름
            u = ((t * spd * .35) + k / 6) % 1
            px, py = pts[int(u * 59)]
            d.ellipse([px - 13 * SS, py - 13 * SS, px + 13 * SS, py + 13 * SS], fill=AIR)


def sc_flow(d, p, t):
    flow_lines(d, t)
    pts = disc_profile(A * .5, A * .42, 330 * SS)
    d.polygon(pts, fill=DISC)
    d.line(pts + [pts[0]], fill=INK, width=5 * SS)
    text_c(d, (A * .82, A * .2), "빠름", f(60 * SS), AIR)
    text_c(d, (A * .85, A * .66), "느림", f(60 * SS), "#7A8AA5")


def sc_lift(d, p, t):
    flow_lines(d, t)
    lift = 30 * SS * math.sin(t * 3)
    pts = disc_profile(A * .5, A * .45 + lift, 330 * SS, ang=-0.08)
    d.polygon(pts, fill=DISC)
    d.line(pts + [pts[0]], fill=INK, width=5 * SS)
    L = 100 * SS + 120 * SS * ease(p * 1.5)
    arrow(d, A * .5, A * .38 + lift, A * .5, A * .38 + lift - L, LIFT, 22 * SS, 70)
    for dx in (-200, 0, 200):  # 아래로 밀려나는 공기
        arrow(d, A * .5 + dx * SS, A * .56, A * .5 + dx * SS - 40 * SS, A * .56 + 90 * SS * ease(p * 2), AIR, 8 * SS, 34)


def sc_tumble(d, p, t):
    x = A * .2 + A * .6 * p
    y = A * .3 + A * .45 * p ** 1.6
    pts = disc_profile(x, y, 200 * SS, ang=p * 5.5)
    d.polygon(pts, fill=DISC)
    d.line(pts + [pts[0]], fill=INK, width=4 * SS)
    d.line([(0, A * .9), (A, A * .9)], fill="#C9BFAE", width=6 * SS)
    text_c(d, (A * .75, A * .22), "휘청!", f(90 * SS), PINK, 6 * SS, INK)


def sc_spin(d, p, t):
    cx, cy = A * .5, A * .42
    top_disc(d, cx, cy, 260 * SS, t * 16)
    # 회전 화살표 (원 둘레)
    r, ry = 330 * SS, 330 * SS * .35
    for k in range(2):
        a0 = t * 2 + k * math.pi
        seg = [(cx + math.cos(a) * r, cy + math.sin(a) * ry) for a in np.linspace(a0, a0 + 2.0, 20)]
        d.line(seg, fill=LIFT, width=12 * SS)
        x2, y2 = seg[-1]; x1, y1 = seg[-3]
        arrow(d, x1, y1, x2, y2, LIFT, 12 * SS, 50)


def sc_wrap(d, p, t):
    pts = disc_profile(A * .5, A * .4, 300 * SS)
    d.polygon(pts, fill=DISC)
    d.line(pts + [pts[0]], fill=INK, width=5 * SS)
    arrow(d, A * .5, A * .33, A * .5, A * .1, LIFT, 20 * SS, 60)
    text_c(d, (A * .26, A * .6), "날개 = 양력", f(58 * SS), LIFT, 0)
    text_c(d, (A * .74, A * .6), "팽이 = 회전", f(58 * SS), DISC, 0)
    text_c(d, (A * .5, A * .6), "+", f(80 * SS), INK)


def sc_teaser(d, p, t):
    cx, cy, a = A * .5, A * .4, t * 6
    for k in (-1, 1):  # 부메랑: 두 팔
        ang = a + k * 0.9
        x2, y2 = cx + math.cos(ang) * 300 * SS, cy + math.sin(ang) * 300 * SS
        d.line([(cx, cy), (x2, y2)], fill="#8B5A2B", width=70 * SS)
    d.ellipse([cx - 35 * SS, cy - 35 * SS, cx + 35 * SS, cy + 35 * SS], fill="#8B5A2B")


DRAW = {k[3:]: v for k, v in globals().items() if k.startswith("sc_")}


# ---------- 화면 조립 ----------
def wrap_sub(s, n=13, kw=""):
    """두 줄 균형 나누기. 핵심어와 숫자+단위는 쪼개지 않음."""
    if len(s) <= n:
        return [s]
    words = s.split(" ")
    best = None
    for k in range(1, len(words)):
        a, b = " ".join(words[:k]), " ".join(words[k:])
        bad = max(len(a), len(b))
        if kw and kw not in a and kw not in b and kw in s:
            bad += 100
        if words[k - 1][-1:].isdigit() or words[k - 1].endswith("만"):
            bad += 6          # "12만 / 원" 같은 끊김 피하기
        if a.endswith(","):
            bad -= 3
        if best is None or bad < best[0]:
            best = (bad, [a, b])
    return best[1]


def draw_sub(d, s, kw, cy=1330):
    lines = wrap_sub(s, kw=kw)
    lh = 96
    for i, ln in enumerate(lines):
        y = cy + (i - (len(lines) - 1) / 2) * lh
        tw = d.textlength(ln, font=F_SUB)
        x = W / 2 - tw / 2
        j = ln.find(kw) if kw else -1
        parts = [(ln, WHITE)] if j < 0 else [(ln[:j], WHITE), (kw, PINK), (ln[j + len(kw):], WHITE)]
        for part, col in parts:
            d.text((x, y), part, font=F_SUB, fill=col, anchor="lm", stroke_width=8, stroke_fill="black")
            x += d.textlength(part, font=F_SUB)


def frame(meta, sc, p, t, gt):
    img = Image.new("RGB", (W, H), "black")
    art = Image.new("RGB", (A, A), BG)
    DRAW[sc["draw"]](ImageDraw.Draw(art), p, t)
    z = 1 + 0.01 * t                       # 초당 1% 느린 확대
    cw = int(A / z); o = (A - cw) // 2
    img.paste(art.crop((o, o, o + cw, o + cw)).resize((1080, 1080), Image.LANCZOS), (0, 495))
    d = ImageDraw.Draw(img)
    text_c(d, (W / 2, 250), meta["title_line1"], F_TITLE, WHITE)
    text_c(d, (W / 2, 370), meta["title_line2"], F_TITLE, PINK)
    if sc["on_screen_text"]:
        tw = d.textlength(sc["on_screen_text"], font=F_LAB)
        d.rectangle([W / 2 - tw / 2 - 28, 590 - 44, W / 2 + tw / 2 + 28, 590 + 44], fill="black")
        text_c(d, (W / 2, 590), sc["on_screen_text"], F_LAB, "#FF88C0")
    draw_sub(d, sc["narration"], sc["keyword"])
    # 진행 바
    d.rectangle([0, 488, W * gt, 495], fill=PINK)
    return img


def dur(s):
    return max(2.4, len(s.replace(" ", "")) / 6.0 + 0.9)


def audio(cuts, total, path, bgm_gain=1.0):
    sr = 44100
    n = int(total * sr); tt = np.arange(n) / sr
    out = np.zeros(n)
    # 잔잔한 배경: 두 음 패드 + 가벼운 킥
    for fq in (110, 164.8, 220):
        out += 0.025 * np.sin(2 * np.pi * fq * tt) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.25 * tt))
    beat = 60 / 100
    for b in np.arange(0, total, beat):
        i = int(b * sr); m = min(n - i, int(.15 * sr))
        k = np.arange(m) / sr
        out[i:i + m] += 0.18 * np.sin(2 * np.pi * (90 - 300 * k) * k) * np.exp(-k * 30)
    # 컷마다 휙 소리
    rng = np.random.default_rng(1)
    for c in cuts:
        i = int(max(c - .12, 0) * sr); m = min(n - i, int(.3 * sr))
        env = np.sin(np.pi * np.arange(m) / m) ** 2
        noise = np.convolve(rng.standard_normal(m), np.ones(12) / 12, "same")
        out[i:i + m] += 0.35 * noise * env
    out = np.clip(out * bgm_gain, -1, 1)
    fade = int(.4 * sr); out[-fade:] *= np.linspace(1, 0, fade)
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((out * 32767).astype(np.int16).tobytes())


def main(script_json, out_mp4, voice_wav=None, timing_json=None):
    meta = json.load(open(script_json))
    if voice_wav:
        tm = json.load(open(timing_json))["scenes"]
        assert len(tm) == len(meta["scenes"]), "timing/scene count mismatch"
        starts = [0.0] + [tm[i]["start"] - 0.1 for i in range(1, len(tm))]
        end = tm[-1]["end"] + 0.6
        durs = [b - a for a, b in zip(starts, starts[1:] + [end])]
    else:
        durs = [dur(s["narration"]) for s in meta["scenes"]]
    total = sum(durs)
    cuts = np.cumsum([0] + durs[:-1]).tolist()
    audio(cuts[1:], total, out_mp4 + ".wav", bgm_gain=0.35 if voice_wav else 1.0)
    if voice_wav:  # 내레이션 + 배경음(낮게) 섞기
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", voice_wav, "-i", out_mp4 + ".wav",
                        "-filter_complex", "[0:a]aresample=44100,loudnorm=I=-15:TP=-1.5[v];[v][1:a]amix=inputs=2:duration=longest:normalize=0",
                        "-ac", "1", "-ar", "44100", out_mp4 + ".mix.wav"], check=True)
        os.replace(out_mp4 + ".mix.wav", out_mp4 + ".wav")
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", out_mp4 + ".wav",
                           "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-preset", "medium",
                           "-c:a", "aac", "-b:a", "160k", "-shortest", out_mp4], stdin=subprocess.PIPE)
    gi = 0; gtot = int(total * FPS)
    for sc, dsec in zip(meta["scenes"], durs):
        nf = int(dsec * FPS)
        for i in range(nf):
            img = frame(meta, sc, i / nf, i / FPS, gi / gtot)
            if gi in (5, gtot // 2):
            ff.stdin.write(img.tobytes()); gi += 1
    ff.stdin.close(); ff.wait()
    print("done", round(total, 1), "s")


if __name__ == "__main__":
    main(*sys.argv[1:])
