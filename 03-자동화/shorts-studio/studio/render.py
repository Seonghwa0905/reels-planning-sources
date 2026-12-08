"""그림 + 음성 + 글자를 합쳐 세로 쇼츠 영상(1080x1920)을 만듭니다. FFmpeg 사용."""
import random
import shutil
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

from . import config
from .fonts import font_path

W, H, FPS = config.W, config.H, config.FPS

# 레이아웃 (가이드: 03-자동화/shorts-studio/assets/edit_guide.md)
BAND_H = 495          # 상단 검정 제목 띠 0~495px, 영상 내내 고정
IMG_TOP = BAND_H      # 그림 영역 495~1575 (1080x1080 정사각형)
IMG_SIZE = 1080
SUB_Y = 1330          # 내레이션 자막 중심 (하단 25% = 1440 아래는 비움)
LABEL_Y = 590         # 그림 위쪽 강조 라벨 중심
SUB_MAX_CHARS = 14
WHITE = (253, 252, 252)
PINK = (253, 81, 157)       # #FD519D
LABEL_PINK = (255, 136, 192)  # #FF88C0
ZOOM_PER_SEC = 0.01   # 아주 느린 확대: 5초에 약 105%

class RenderError(RuntimeError):
    pass


def ffmpeg_bin() -> str:
    b = shutil.which("ffmpeg")
    if not b:
        raise RenderError("FFmpeg 이 설치되어 있지 않습니다. 안내서의 설치 방법을 확인하세요.")
    return b


def run(cmd: list[str]) -> None:
    p = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if p.returncode != 0:
        raise RenderError("FFmpeg 오류:\n" + p.stderr[-1500:])


# ------------------------------------------------------------ 그림 합성

def compose_base(scene_img: Path, out: Path) -> Path:
    """장면 그림을 1080x1080 정사각형으로 맞춤 (가운데 기준 자르기)."""
    src = Image.open(scene_img).convert("RGB")
    w, h = src.size
    side = min(w, h)
    src = src.crop(((w - side) // 2, (h - side) // 2, (w + side) // 2, (h + side) // 2))
    src.resize((IMG_SIZE, IMG_SIZE), Image.LANCZOS).save(out)
    return out


def _font(weight: str, size: int):
    return ImageFont.truetype(font_path(weight), size)


def _wrap(text: str, font, max_w: int) -> list[str]:
    words, lines, cur = text.split(), [], ""
    for w in words:
        trial = (cur + " " + w).strip()
        if font.getlength(trial) <= max_w or not cur:
            cur = trial
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    out = []
    for ln in lines:
        while font.getlength(ln) > max_w and len(ln) > 1:
            cut = len(ln)
            while cut > 1 and font.getlength(ln[:cut]) > max_w:
                cut -= 1
            out.append(ln[:cut])
            ln = ln[cut:]
        out.append(ln)
    return out


def _fit(text: str, weight: str, start: int, min_size: int, max_w: int, max_lines: int = 1):
    size = start
    while size > min_size:
        f = _font(weight, size)
        lines = _wrap(text, f, max_w)
        if len(lines) <= max_lines:
            return f, lines
        size -= 4
    f = _font(weight, min_size)
    return f, _wrap(text, f, max_w)[:max_lines]


def _draw_rich(d, line: str, font, center_y: float, keyword: str = "", fill=WHITE, hl=PINK, stroke=0):
    """한 줄을 가운데 정렬로 그림. keyword 부분만 강조색."""
    parts = [(line, fill)]
    if keyword and keyword in line:
        i = line.index(keyword)
        parts = [(line[:i], fill), (keyword, hl), (line[i + len(keyword):], fill)]
    total = font.getlength(line)
    x = (W - total) / 2
    bb = font.getbbox("가")
    y = center_y - (bb[3] + bb[1]) / 2
    for txt, col in parts:
        if txt:
            d.text((x, y), txt, font=font, fill=col, stroke_width=stroke, stroke_fill=(0, 0, 0))
            x += font.getlength(txt)


def band_overlay(line1: str, line2: str, out: Path) -> Path:
    """상단 검정 띠 + 제목 2줄 (1줄 흰색, 2줄 핑크). 영상 내내 고정."""
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, BAND_H], fill=(0, 0, 0, 255))
    lines = [(t, c) for t, c in ((line1, WHITE), (line2, PINK)) if t]
    fonts = []
    for t, c in lines:
        f, _ = _fit(t, "ExtraBold", 96 if c == PINK else 86, 56, W - 120, 1)
        fonts.append(f)
    gap = 26
    heights = [f.getbbox("가")[3] - f.getbbox("가")[1] for f in fonts]
    total = sum(heights) + gap * (len(lines) - 1)
    y = BAND_H * 0.58 - total / 2
    for (t, c), f, h in zip(lines, fonts, heights):
        _draw_rich(d, t, f, y + h / 2, fill=c)
        y += h + gap
    img.save(out)
    return out


def text_overlay(label: str, subtitle: str, out: Path, keyword: str = "") -> Path:
    """그림 위 강조 라벨(검정 박스 + 핑크) + 아래 내레이션 자막(흰 글자, 핵심어 핑크)."""
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if label:
        f, ls = _fit(label, "ExtraBold", 54, 40, int(W * 0.74) - 60, 1)
        tw = f.getlength(ls[0])
        bw, bh = tw + 60, 92
        x0 = (W - bw) / 2
        d.rounded_rectangle([x0, LABEL_Y - bh / 2, x0 + bw, LABEL_Y + bh / 2], 18, fill=(0, 0, 0, 235))
        _draw_rich(d, ls[0], f, LABEL_Y, fill=LABEL_PINK)
    if subtitle:
        f, ls = _fit(subtitle, "ExtraBold", 76, 60, W - 140, 2)
        lh = f.getbbox("가")[3] - f.getbbox("가")[1] + 22
        y0 = SUB_Y - lh * (len(ls) - 1) / 2
        for i, ln in enumerate(ls):
            _draw_rich(d, ln, f, y0 + i * lh, keyword=keyword, stroke=8)
    img.save(out)
    return out


def chunk_subtitles(text: str, max_chars: int = SUB_MAX_CHARS) -> list[str]:
    words, chunks, cur = text.split(), [], ""
    for w in words:
        trial = (cur + " " + w).strip()
        if len(trial) <= max_chars or not cur:
            cur = trial
        else:
            chunks.append(cur)
            cur = w
        if cur.endswith((".", "?", "!", ",")) and len(cur) >= max_chars * 0.5:
            chunks.append(cur)
            cur = ""
    if cur:
        chunks.append(cur)
    return [c.rstrip(".,") for c in chunks]


# ------------------------------------------------------------ 장면 영상

def render_scene(base_png: Path, band_png: Path, label: str, narration: str, audio_wav: Path, dur: float,
                 workdir: Path, idx: int, keyword: str = "") -> Path:
    total = dur + 0.3
    chunks = chunk_subtitles(narration) or [""]
    weights = [max(len(c), 1) for c in chunks]
    s = sum(weights)
    overlays, t = [], 0.0
    for i, (c, wgt) in enumerate(zip(chunks, weights)):
        span = dur * wgt / s
        kw = keyword if keyword and keyword in c else ""
        p = text_overlay(label, c, workdir / f"s{idx}_t{i}.png", kw)
        end = total if i == len(chunks) - 1 else t + span
        overlays.append((p, t, end))
        t += span

    frames = int(total * FPS) + 1
    zmax = 1 + ZOOM_PER_SEC * total
    zoom = f"min(1+{ZOOM_PER_SEC * total:.4f}*on/{frames},{zmax:.4f})"
    cmd = [ffmpeg_bin(), "-y", "-loop", "1", "-i", str(base_png), "-i", str(band_png)]
    for p, _, _ in overlays:
        cmd += ["-i", str(p)]
    cmd += ["-i", str(audio_wav)]
    audio_idx = len(overlays) + 2
    fc = (
        f"[0:v]scale={IMG_SIZE*2}:{IMG_SIZE*2},zoompan=z='{zoom}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'"
        f":d={frames}:s={IMG_SIZE}x{IMG_SIZE}:fps={FPS},pad={W}:{H}:0:{IMG_TOP}:black[img]"
        f";[img][1:v]overlay=0:0[v0]"
    )
    last = "v0"
    for i, (_, a, b) in enumerate(overlays, start=2):
        fc += f";[{last}][{i}:v]overlay=0:0:enable='between(t,{a:.3f},{b:.3f})'[v{i}]"
        last = f"v{i}"
    fc += f";[{audio_idx}:a]aresample=44100,apad[a]"
    out = workdir / f"scene{idx}.mp4"
    cmd += [
        "-filter_complex", fc, "-map", f"[{last}]", "-map", "[a]",
        "-t", f"{total:.3f}", "-r", str(FPS),
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-ar", "44100", "-ac", "2", "-b:a", "160k",
        str(out),
    ]
    run(cmd)
    return out


def _pick(folder: Path, prefix: str = "") -> Path | None:
    files = [p for p in folder.iterdir() if p.suffix.lower() in (".mp3", ".wav", ".m4a", ".ogg") and p.name.lower().startswith(prefix)]
    return random.choice(files) if files else None


def loudnorm(path: Path) -> Path:
    """최종 음량을 -14 LUFS, 트루피크 -1 dBFS로 맞춤."""
    tmp = path.with_name(path.stem + ".ln.mp4")
    run([ffmpeg_bin(), "-y", "-i", str(path), "-af", "loudnorm=I=-14:TP=-1:LRA=11", "-c:v", "copy",
         "-c:a", "aac", "-b:a", "160k", "-ar", "44100", str(tmp)])
    tmp.replace(path)
    return path


def concat_and_mix(scene_files: list[Path], scene_durs: list[float], out: Path, workdir: Path) -> Path:
    lst = workdir / "list.txt"
    lst.write_text("".join(f"file '{p.as_posix()}'\n" for p in scene_files), encoding="utf-8")
    joined = workdir / "joined.mp4"
    run([ffmpeg_bin(), "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(joined)])

    bgm = _pick(config.MUSIC_DIR)
    sfx = _pick(config.SFX_DIR, "transition") or _pick(config.SFX_DIR, "whoosh")
    if not bgm and not sfx:
        shutil.copy(joined, out)
        return loudnorm(out)

    total = sum(scene_durs)
    cmd = [ffmpeg_bin(), "-y", "-i", str(joined)]
    fc_parts, mix = [], ["[0:a]"]
    n = 1
    if bgm:
        cmd += ["-stream_loop", "-1", "-i", str(bgm)]
        fc_parts.append(
            f"[{n}:a]volume={config.bgm_volume()},afade=t=out:st={max(total-1.5,0):.2f}:d=1.5,atrim=0:{total:.2f}[bgm]"
        )
        mix.append("[bgm]")
        n += 1
    if sfx:
        starts, acc = [], 0.0
        for d in scene_durs[:-1]:
            acc += d
            starts.append(acc)
        for i, st in enumerate(starts):
            cmd += ["-i", str(sfx)]
            ms = int(max(st - 0.15, 0) * 1000)
            fc_parts.append(f"[{n}:a]volume=0.5,adelay={ms}|{ms}[sfx{i}]")
            mix.append(f"[sfx{i}]")
            n += 1
    fc = ";".join(fc_parts) + ";" + "".join(mix) + f"amix=inputs={len(mix)}:duration=first:normalize=0[a]"
    cmd += ["-filter_complex", fc, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", str(out)]
    run(cmd)
    return loudnorm(out)


def thumbnail(base_png: Path, band_png: Path, out: Path) -> Path:
    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    canvas.paste(Image.open(base_png).convert("RGBA"), (0, IMG_TOP))
    canvas.alpha_composite(Image.open(band_png).convert("RGBA"))
    canvas.convert("RGB").save(out, quality=92)
    return out
