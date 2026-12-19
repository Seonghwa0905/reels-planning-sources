"""고양이 3D 쇼츠 한 편을 음성까지 넣어 완성한다.
사용: python build.py <편 이름(ep1)> <영상 id(short-YYYYMMDD-HHMM)>
결과: out_<id>/final.mp4, thumbnail.jpg, scene1.jpg …
음성은 shorts-studio의 Gemini TTS(GEMINI_API_KEY, TTS_VOICE)를 그대로 쓴다.
"""
import json, subprocess, sys, time, wave
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "shorts-studio"))
from studio import gemini  # noqa: E402

GAP = 0.6  # 문장 사이 쉼 (편집 가이드)
LEAD = 0.15  # 장면 시작 후 말 시작까지


def wav_len(p: Path) -> float:
    with wave.open(str(p)) as w:
        return w.getnframes() / w.getframerate()


OUTRO_SEC = 3.0


def add_outro(mp4: Path, lines: list, total: float) -> float:
    """영상 끝에 검은 화면 + 안내 문구(예: 구독하고 알림 켜면 새 이야기를 가장 먼저 볼 수 있어요)를 붙인다.
    eps/<편>.json 의 "outro": ["줄1", "줄2", ...] 가 있을 때만. 마지막 줄은 핑크."""
    font = HERE / "Pretendard-ExtraBold.otf"
    n = len(lines)
    dt = []
    for i, ln in enumerate(lines):
        y = 960 + (i - (n - 1) / 2) * 130
        col = "0xFD519D" if i == n - 1 else "0xFDFCFC"
        txt = ln.replace("\\", "\\\\").replace("'", "\u2019").replace(":", "\\:").replace("%", "\\%")
        dt.append(f"drawtext=fontfile='{font}':text='{txt}':fontsize=96:fontcolor={col}:x=(w-text_w)/2:y={y:.0f}-text_h/2"
                  f":alpha='min(1,t/0.4)'")
    tmp = mp4.with_name("body.mp4")
    mp4.rename(tmp)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(tmp),
                    "-f", "lavfi", "-i", f"color=c=black:s=1080x1920:r=30:d={OUTRO_SEC}",
                    "-f", "lavfi", "-i", f"anullsrc=r=48000:cl=stereo:d={OUTRO_SEC}",
                    "-filter_complex", f"[1:v]{','.join(dt)},format=yuv420p[ov];[0:v][0:a][ov][2:a]concat=n=2:v=1:a=1[v][a]",
                    "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20",
                    "-c:a", "aac", "-b:a", "160k", str(mp4)], check=True)
    tmp.unlink()
    return round(total + OUTRO_SEC, 2)


def find_pauses(w):
    """음성 속 짧은 쉼(말 끊기는 곳)의 [시작, 끝] 목록. 자막을 실제 말에 맞춰 넘기는 데 쓴다 (2026-12-16)."""
    r = subprocess.run(["ffmpeg", "-i", str(w), "-af", "silencedetect=n=-38dB:d=0.12", "-f", "null", "-"],
                       capture_output=True, text=True)
    st, out = None, []
    for line in r.stderr.splitlines():
        if "silence_start:" in line:
            st = float(line.split("silence_start:")[1].split()[0])
        elif "silence_end:" in line and st is not None:
            en = float(line.split("silence_end:")[1].split()[0])
            if st > 0.05:
                out.append([round(st, 3), round(en, 3)])
            st = None
    return out


def main(ep: str, vid: str):
    out = HERE / f"out_{vid}"
    out.mkdir(exist_ok=True)
    d = json.loads((HERE / "eps" / f"{ep}.json").read_text(encoding="utf-8"))
    nars = [s[0] for s in d["scenes"]]

    # 1) 음성
    wavs = [out / f"voice{i+1}.wav" for i in range(len(nars))]
    gemini.speak_all(nars, wavs)
    # 음성 속 긴 쉼(0.35초 넘는 것)을 0.2초로 줄인다. TTS가 가끔 문장 중간에 2초씩 쉬어서 영상이 늘어지는 것 방지 (2026-12-16)
    for w in wavs:
        tmp = w.with_name(w.stem + "_t.wav")
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(w), "-af",
                        "silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_duration=0.35:stop_threshold=-42dB:stop_silence=0.2",
                        str(tmp)], check=True)
        tmp.replace(w)
    durs = [wav_len(w) for w in wavs]
    pauses = [find_pauses(w) for w in wavs]

    # 2) 장면 길이 = 말 길이 + 쉼
    t, scenes = 0.0, []
    for (n, k, l), vd in zip(d["scenes"], durs):
        du = round(max(2.2, LEAD + vd + GAP), 2)
        scenes.append(dict(narration=n, keyword=k, label=l, start=round(t, 2), dur=du, voice=vd, pauses=pauses[len(scenes)]))
        t += du
    total = round(t, 2)
    timed = dict(d, scenes=scenes, total=total)
    (HERE / "eps" / f"{ep}.timed.json").write_text(json.dumps(timed, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{ep}: {total}초, 장면 {len(scenes)}개")

    # 3) 프레임 렌더링
    srv = subprocess.Popen([sys.executable, "-m", "http.server", "8765"], cwd=HERE, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1.5)
    try:
        # "engine": "v2" 이면 9:16 전체 화면 + 새 배경(engine2.html, eps/_places.js)으로 렌더링
        v2 = d.get("engine") == "v2"
        env = dict(__import__("os").environ, ENGINE="engine2.html") if v2 else None
        subprocess.run(["node", "render2.js" if v2 else "render.js", ep, "full", f"out_{ep}_full"], cwd=HERE, check=True, env=env)
    finally:
        srv.terminate()
    frames = HERE / f"out_{ep}_full"

    # 4) 소리: 내레이션 + 아주 작은 배경음 + 전환 효과음
    inputs, fc, labels = [], [], []
    for i, (w, s) in enumerate(zip(wavs, scenes)):
        inputs += ["-i", str(w)]
        ms = int((s["start"] + LEAD) * 1000)
        fc.append(f"[{i+1}:a]aresample=48000,adelay={ms}:all=1[v{i}]")
        labels.append(f"[v{i}]")
    T = total
    fc.append(f"sine=f=261.6:d={T},volume=0.012[a];sine=f=329.6:d={T},volume=0.01[b];sine=f=392:d={T},volume=0.01[c];sine=f=130.8:d={T},volume=0.012[e];"
              f"[a][b][c][e]amix=4,tremolo=f=2:d=0.25,afade=t=out:st={max(T-1,0)}:d=1[pad]")
    for i, s in enumerate(scenes[1:]):
        fc.append(f"anoisesrc=d=0.3:c=pink:a=0.05,highpass=f=700,lowpass=f=4000,afade=t=in:d=0.12,afade=t=out:st=0.12:d=0.18,adelay={int(s['start']*1000)}:all=1[w{i}]")
        labels.append(f"[w{i}]")
    fc.append(f"[pad]{''.join(labels)}amix={len(labels)+1}:normalize=0,apad,atrim=0:{T},loudnorm=I=-14:TP=-1[out]")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-framerate", "30", "-i", str(frames / "%05d.jpg"), *inputs,
                    "-filter_complex", ";".join(fc), "-map", "0:v", "-map", "[out]", "-c:v", "libx264", "-pix_fmt", "yuv420p",
                    "-crf", "20", "-c:a", "aac", "-b:a", "160k", "-shortest", str(out / "final.mp4")], check=True)
    if d.get("outro"):
        total = add_outro(out / "final.mp4", d["outro"], total)

    # 5) 장면 사진, 썸네일
    for i, s in enumerate(scenes):
        f = round((s["start"] + s["dur"] * 0.55) * 30)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(frames / f"{f:05d}.jpg"), "-vf", "crop=1080:1080:0:" + ("300" if d.get("engine") == "v2" else "495"),
                        "-q:v", "4", str(out / f"scene{i+1}.jpg")], check=True)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(frames / f"{45:05d}.jpg"), "-q:v", "3", str(out / "thumbnail.jpg")], check=True)
    (out / "duration.txt").write_text(str(total))
    for w in wavs:
        w.unlink()


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
