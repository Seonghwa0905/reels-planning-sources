"""Remotion 으로 모션 편집(줌 펀치 등장, 팝 자막, 숫자 카운터, 진행 바, 효과음).

produce.py 가 부르며, 실패하면 기존 FFmpeg 편집(render.py)으로 자동으로 돌아갑니다.
필요한 것: Node.js 18+ 와 remotion/ 폴더의 npm 패키지 (`npm ci`).
"""
import json
import os
import shutil
import subprocess
from pathlib import Path

from . import config, render
from .fonts import FONT_DIR

RM_DIR = config.ROOT / "remotion"
PUBLIC = RM_DIR / "public"
JOB = PUBLIC / "job"
SFX_OUT = PUBLIC / "sfx"


def available() -> bool:
    if os.getenv("MOTION_EDIT", "on").lower() in ("off", "0", "false"):
        return False
    return shutil.which("npx") is not None and (RM_DIR / "node_modules" / "remotion").exists()


def _ensure_sfx() -> dict:
    """효과음을 FFmpeg 로 직접 합성 (저작권 걱정 없음). assets/sfx 에 파일이 있으면 그걸 씀."""
    SFX_OUT.mkdir(parents=True, exist_ok=True)
    whoosh, pop, impact = SFX_OUT / "whoosh.wav", SFX_OUT / "pop.wav", SFX_OUT / "impact.wav"
    user_whoosh = render._pick(config.SFX_DIR, "whoosh") or render._pick(config.SFX_DIR, "transition")
    user_pop = render._pick(config.SFX_DIR, "pop")
    ff = render.ffmpeg_bin()
    if user_whoosh:
        shutil.copy(user_whoosh, whoosh)
    elif not whoosh.exists():
        render.run([ff, "-y", "-f", "lavfi", "-i",
                    "anoisesrc=d=0.45:color=pink:amplitude=0.9,highpass=f=400,lowpass=f=5000,"
                    "afade=t=in:d=0.28:curve=exp,afade=t=out:st=0.28:d=0.17,volume=1.6",
                    "-ar", "44100", "-ac", "2", str(whoosh)])
    if user_pop:
        shutil.copy(user_pop, pop)
    elif not pop.exists():
        render.run([ff, "-y", "-f", "lavfi", "-i",
                    "aevalsrc='0.9*sin(2*PI*(500+1800*exp(-35*t))*t)*exp(-22*t)':d=0.25:s=44100",
                    "-ac", "2", str(pop)])
    user_impact = render._pick(config.SFX_DIR, "impact")
    if user_impact:
        shutil.copy(user_impact, impact)
    elif not impact.exists():
        # 반전 순간 '쿵': 낮은 음이 빠르게 내려가며 사라짐 + 살짝 잔향
        render.run([ff, "-y", "-f", "lavfi", "-i",
                    "aevalsrc='0.9*sin(2*PI*(45+90*exp(-9*t))*t)*exp(-4*t)+0.15*(random(0)-0.5)*exp(-30*t)':d=0.9:s=44100",
                    "-af", "aecho=0.6:0.4:60:0.25,lowpass=f=1800", "-ac", "2", str(impact)])
    return {"whoosh": "sfx/whoosh.wav", "pop": "sfx/pop.wav", "impact": "sfx/impact.wav"}


def _chunks(narration: str, dur: float, keyword: str) -> list[dict]:
    parts = render.chunk_subtitles(narration, 12) or [""]
    weights = [max(len(c), 1) for c in parts]
    total = sum(weights)
    out, t = [], 0.0
    for c, w in zip(parts, weights):
        span = dur * w / total
        out.append({"text": c, "start": round(t, 3), "end": round(t + span, 3),
                    "kw": keyword if keyword and keyword in c else ""})
        t += span
    return out


def render_video(scenes: list[dict], images: list[Path], wavs: list[Path], durs: list[float],
                 band: tuple[str, str], out: Path, pad: float = 0.3) -> Path:
    """scenes: 대본 장면 목록. images/wavs/durs: 장면별 그림, 음성, 음성 길이(초)."""
    if JOB.exists():
        shutil.rmtree(JOB)
    JOB.mkdir(parents=True)
    (PUBLIC / "fonts").mkdir(parents=True, exist_ok=True)
    for name in ("Pretendard-ExtraBold.otf", "Pretendard-Bold.otf"):
        src = FONT_DIR / name
        if src.exists():
            shutil.copy(src, PUBLIC / "fonts" / name)

    items = []
    for i, (sc, img, wav, d) in enumerate(zip(scenes, images, wavs, durs), start=1):
        shutil.copy(img, JOB / f"scene{i}{img.suffix}")
        shutil.copy(wav, JOB / f"scene{i}.wav")
        items.append({
            "img": f"job/scene{i}{img.suffix}",
            "audio": f"job/scene{i}.wav",
            "dur": round(d + pad, 3),
            "label": "",  # 라벨은 정신없어서 끔 (2026-12-08 피드백)
            "chunks": _chunks(sc.get("narration", ""), d, sc.get("keyword", "")),
            "number": (sc.get("big_number") or "").strip(),
            "twist": bool(sc.get("twist")),
        })
    music = ""
    bgm = render._pick(config.MUSIC_DIR)
    if bgm:
        shutil.copy(bgm, JOB / f"bgm{bgm.suffix}")
        music = f"job/bgm{bgm.suffix}"
    props = {"fps": config.FPS, "band": {"l1": band[0], "l2": band[1]}, "scenes": items,
             "sfx": _ensure_sfx(), "music": music}
    props_file = JOB / "props.json"
    props_file.write_text(json.dumps(props, ensure_ascii=False), encoding="utf-8")

    raw = out.with_name(out.stem + ".raw.mp4")
    cmd = ["npx", "remotion", "render", "src/index.ts", "Short", str(raw.resolve()),
           f"--props={props_file.resolve()}", "--codec=h264", "--crf=20", "--log=error"]
    browser = os.getenv("REMOTION_BROWSER", "").strip()
    if browser:
        cmd.append(f"--browser-executable={browser}")
    p = subprocess.run(cmd, cwd=RM_DIR, capture_output=True, text=True, encoding="utf-8", errors="replace",
                       shell=(os.name == "nt"))
    if p.returncode != 0 or not raw.exists():
        raise render.RenderError("Remotion 렌더링 실패:\n" + (p.stderr or p.stdout)[-1500:])
    raw.replace(out)
    return render.loudnorm(out)
