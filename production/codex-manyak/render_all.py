"""사용법: python render_all.py <음성폴더> <출력폴더>
음성폴더에 NN-이름.wav(또는 .mp3) + NN-이름.timing.json 이 있으면 내레이션을 넣어 렌더링."""
import glob, os, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__))
voice, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
for js in sorted(glob.glob(os.path.join(here, "scripts", "*.json"))):
    name = os.path.splitext(os.path.basename(js))[0]
    wav = next((p for p in (os.path.join(voice, name + e) for e in (".wav", ".mp3")) if os.path.exists(p)), None)
    tm = os.path.join(voice, name + ".timing.json")
    args = [sys.executable, os.path.join(here, "render_generic.py"), js, os.path.join(out, name + ".mp4")]
    if wav and os.path.exists(tm):
        args += [wav, tm]
    print("rendering", name, "with voice" if len(args) > 4 else "WITHOUT voice", flush=True)
    subprocess.run(args, check=True, cwd=here)
