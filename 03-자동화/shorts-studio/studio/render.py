"""그림 + 음성 + 글자를 합쳐 세로 쇼츠 영상(1080x1920)을 만듭니다. FFmpeg 사용."""
import random
import shutil
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

from . import config
from .fonts import font_path

W, H, FPS = config.W, config.H, config.FPS
IMG_SIZE = 1000
IMG_TOP = 470
TOP_BOX = (60, 150, W - 60, 440)  # 위쪽 훅 문구 영역
SUB_Y = 1560  # 아래 자막 중심
SUB_MAX_CHARS = 14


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
    src = Image.open(scene_img).convert("RGB")
    # 배경: 같은 그림을 크게 흐리게
    side = max(W, H)
    bg = src.resize((side, side), Image.LANCZOS)
    left = (side - W) // 2
    bg = bg.crop((left, 0, left + W, H)).filter(ImageFilter.GaussianBlur(40))
    bg = Image.eval(bg, lambda v: int(v * 0.5))
    # 가운데 그림 + 그림자
    fg = src.resize((IMG_SIZE, IMG_SIZE), Image.LANCZOS)
    x = (W - IMG_SIZE) // 2
    shadow = Image.new("RGBA", (IMG_SIZE + 60, IMG_SIZE + 60), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle([30, 30, IMG_SIZE + 30, IMG_SIZE + 30], 40, fill=(0, 0, 0, 160))
    shadow = shadow.filter(ImageFilter.GaussianBlur(20))
    bg.paste(shadow, (x - 30, IMG_TOP - 20), shadow)
    mask = Image.new("L", (IMG_SIZE, IMG_SIZE), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, IMG_SIZE, IMG_SIZE], 36, fill=255)
    bg.paste(fg, (x, IMG_TOP), mask)
    bg.save(out)
    return out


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
    # 한 단어가 너무 길면 글자 단위로 자르기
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


def _draw_centered(d, lines, font, center_y, fill, stroke=8, spacing=14):
    heights = [font.getbbox(ln)[3] - font.getbbox(ln)[1] for ln in lines]
    total = sum(heights) + spacing * (len(lines) - 1)
    y = center_y - total / 2
    for ln, h in zip(lines, heights):
        wpx = font.getlength(ln)
        top_off = font.getbbox(ln)[1]
        d.text(((W - wpx) / 2, y - top_off), ln, font=font, fill=fill, stroke_width=stroke, stroke_fill=(0, 0, 0))
        y += h + spacing


def text_overlay(top_text: str, subtitle: str, out: Path) -> Path:
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if top_text:
        size = 92
        while size > 56:
            f = ImageFont.truetype(font_path("ExtraBold"), size)
            lines = _wrap(top_text, f, TOP_BOX[2] - TOP_BOX[0])
            if len(lines) <= 2:
                break
            size -= 6
        _draw_centered(d, lines[:3], f, (TOP_BOX[1] + TOP_BOX[3]) / 2, (255, 214, 0), stroke=10)
    if subtitle:
        f = ImageFont.truetype(font_path("Bold"), 74)
        lines = _wrap(subtitle, f, W - 140)
        _draw_centered(d, lines[:2], f, SUB_Y, (255, 255, 255), stroke=9)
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

def render_scene(base_png: Path, top_text: str, narration: str, audio_wav: Path, dur: float, workdir: Path, idx: int) -> Path:
    total = dur + 0.3
    chunks = chunk_subtitles(narration) or [""]
    weights = [max(len(c), 1) for c in chunks]
    s = sum(weights)
    overlays, t = [], 0.0
    for i, (c, wgt) in enumerate(zip(chunks, weights)):
        span = dur * wgt / s
        p = text_overlay(top_text, c, workdir / f"s{idx}_t{i}.png")
        end = total if i == len(chunks) - 1 else t + span
        overlays.append((p, t, end))
        t += span

    frames = int(total * FPS) + 1
    zoom = f"min(1+0.10*on/{frames},1.10)"
    cmd = [ffmpeg_bin(), "-y", "-loop", "1", "-i", str(base_png)]
    for p, _, _ in overlays:
        cmd += ["-i", str(p)]
    cmd += ["-i", str(audio_wav)]
    audio_idx = len(overlays) + 1
    fc = (
        f"[0:v]scale={W*2}:{H*2},zoompan=z='{zoom}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'"
        f":d={frames}:s={W}x{H}:fps={FPS}[v0]"
    )
    last = "v0"
    for i, (_, a, b) in enumerate(overlays, start=1):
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


def concat_and_mix(scene_files: list[Path], scene_durs: list[float], out: Path, workdir: Path) -> Path:
    lst = workdir / "list.txt"
    lst.write_text("".join(f"file '{p.as_posix()}'\n" for p in scene_files), encoding="utf-8")
    joined = workdir / "joined.mp4"
    run([ffmpeg_bin(), "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(joined)])

    bgm = _pick(config.MUSIC_DIR)
    sfx = _pick(config.SFX_DIR, "transition") or _pick(config.SFX_DIR, "whoosh")
    if not bgm and not sfx:
        shutil.copy(joined, out)
        return out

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
    return out


def thumbnail(base_png: Path, top_text: str, out: Path) -> Path:
    base = Image.open(base_png).convert("RGBA")
    ov = Image.open(text_overlay(top_text, "", out.with_suffix(".ov.png")))
    base.alpha_composite(ov)
    base.convert("RGB").save(out, quality=92)
    out.with_suffix(".ov.png").unlink(missing_ok=True)
    return out
