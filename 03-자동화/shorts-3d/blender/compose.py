"""블렌더 프레임 + 제목/자막 + 음성 + 끝 화면을 합쳐 final.mp4 로.
사용: python compose.py <프레임폴더> <durs.json> <출력.mp4>"""
import json, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
FONT = str(HERE.parent / "Pretendard-ExtraBold.otf")
frames, durs, out = Path(sys.argv[1]), json.load(open(sys.argv[2])), Path(sys.argv[3])
work = out.parent / "compose_tmp"; work.mkdir(exist_ok=True)
lines = json.loads((HERE / "lines.json").read_text(encoding="utf-8"))
KEY = ["1초", "이렇게", "엄청 빠르게", "천육백칠십", "두 배", "급정거", "그 속도 그대로", "파도", "안심하세요"]
LABEL = ["", "", "", "시속 1,670km", "여객기 × 2", "", "", "", ""]
TITLE = ("지구가 1초 멈추면", "어떻게 될까?")
WHITE, PINK, LPINK = (253, 252, 252), (253, 81, 157), (255, 136, 192)
FPS = 24

def wrap(t, n=16):
    out, cur = [], ""
    for w in t.split(" "):
        if len((cur + " " + w).strip()) > n and cur: out.append(cur); cur = w
        else: cur = (cur + " " + w).strip()
    return out + [cur]

def overlay(i):
    im = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 1080, 495), fill=(0, 0, 0, 255)); d.rectangle((0, 1575, 1080, 1920), fill=(0, 0, 0, 255))
    ft = ImageFont.truetype(FONT, 100)
    for j, (txt, col) in enumerate(zip(TITLE, (WHITE, PINK))):
        d.text((540, 190 + j * 120), txt, font=ft, fill=col, anchor="mm")
    if LABEL[i]:
        fl = ImageFont.truetype(FONT, 66); w = d.textlength(LABEL[i], font=fl)
        d.rounded_rectangle((540 - w / 2 - 30, 545, 540 + w / 2 + 30, 640), 14, fill=(0, 0, 0, 255))
        d.text((540, 592), LABEL[i], font=fl, fill=LPINK, anchor="mm")
    fs = ImageFont.truetype(FONT, 68); ls = wrap(lines[i]); y0 = 1330 - (len(ls) - 1) * 42
    for j, ln in enumerate(ls):
        y = y0 + j * 85; w = d.textlength(ln, font=fs); x = 540 - w / 2
        k = KEY[i]; segs = [(ln, WHITE)]
        if k and k in ln:
            a = ln.index(k); segs = [(ln[:a], WHITE), (k, PINK), (ln[a + len(k):], WHITE)]
        for seg, col in segs:
            if seg: d.text((x, y), seg, font=fs, fill=col, anchor="lm", stroke_width=7, stroke_fill=(0, 0, 0, 255))
            x += d.textlength(seg, font=fs)
    p = work / f"ov{i}.png"; im.save(p); return p

def outro():
    im = Image.new("RGB", (1080, 1920), (0, 0, 0)); d = ImageDraw.Draw(im); f = ImageFont.truetype(FONT, 96)
    for j, (t, c) in enumerate((("구독하고 알림 켜면", WHITE), ("새 이야기를", WHITE), ("가장 먼저 볼 수 있어요", PINK))):
        d.text((540, 830 + j * 130), t, font=f, fill=c, anchor="mm")
    p = work / "outro.png"; im.save(p); return p

# 1) 장면별 영상 조각
parts = []
for i, du in enumerate(durs):
    ov = overlay(i); pp = work / f"p{i}.mp4"
    mp = frames / f"s{i+1}.mp4"
    src = ["-i", str(mp)] if mp.exists() else ["-framerate", str(FPS), "-start_number", "1", "-i", str(frames / f"s{i+1}_%04d.jpg")]
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *src,
                    "-i", str(ov), "-filter_complex", "color=black:s=1080x1920:r=24[bg];[bg][0:v]overlay=0:495:shortest=1[a];[a][1:v]overlay=0:0,format=yuv420p",
                    "-c:v", "libx264", "-crf", "18", "-r", str(FPS), str(pp)], check=True)
    parts.append(pp)
op = work / "outro.mp4"
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-loop", "1", "-t", "3", "-framerate", str(FPS), "-i", str(outro()),
                "-vf", "fade=in:st=0:d=0.3,format=yuv420p", "-c:v", "libx264", "-crf", "18", str(op)], check=True)
parts.append(op)
(work / "list.txt").write_text("".join(f"file '{p}'\n" for p in parts))
video = work / "video.mp4"
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(work / "list.txt"), "-c", "copy", str(video)], check=True)

# 2) 소리: 내레이션 + 잔잔한 배경음 + 전환 휘익 + 1장면 끝 '쿵' + 날아갈 때 바람
starts = [sum(durs[:i]) for i in range(len(durs))]; T = sum(durs) + 3
inputs, fc, lab = [], [], []
for i, s in enumerate(starts):
    inputs += ["-i", str(HERE / "voice" / f"v{i+1}.wav")]
    fc.append(f"[{i+1}:a]aresample=48000,adelay={int((s + .15) * 1000)}:all=1[v{i}]"); lab.append(f"[v{i}]")
fc.append(f"sine=f=261.6:d={T},volume=0.012[a];sine=f=329.6:d={T},volume=0.01[b];sine=f=392:d={T},volume=0.01[c];sine=f=130.8:d={T},volume=0.012[e];"
          f"[a][b][c][e]amix=4,tremolo=f=2:d=0.25,afade=t=out:st={T-1.5}:d=1.5[pad]")
for i, s in enumerate(starts[1:]):
    fc.append(f"anoisesrc=d=0.3:c=pink:a=0.05,highpass=f=700,lowpass=f=4000,afade=t=in:d=0.12,afade=t=out:st=0.12:d=0.18,adelay={int(s*1000)}:all=1[w{i}]"); lab.append(f"[w{i}]")
boom = durs[0] - .35
fc.append(f"sine=f=55:d=0.9,volume=0.9,afade=t=out:st=0.05:d=0.85,adelay={int(boom*1000)}:all=1[boom]"); lab.append("[boom]")
fc.append(f"anoisesrc=d={durs[1]}:c=brown:a=0.25,highpass=f=200,afade=t=in:d=0.1,afade=t=out:st={durs[1]-0.6}:d=0.6,adelay={int(starts[1]*1000)}:all=1[wind]"); lab.append("[wind]")
fc.append(f"[pad]{''.join(lab)}amix={len(lab)+1}:normalize=0,apad,atrim=0:{T},loudnorm=I=-14:TP=-1[out]")
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(video), *inputs, "-filter_complex", ";".join(fc),
                "-map", "0:v", "-map", "[out]", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", str(out)], check=True)
print("done", out)
