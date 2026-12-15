"""lines.json 을 Gemini 음성으로 읽어 voice/ 에 장면별 wav 로 저장 (블렌더 시험편용)."""
import json, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / "shorts-studio"))
from studio import gemini  # noqa: E402
lines = json.loads((HERE / "lines.json").read_text(encoding="utf-8"))
out = [HERE / "voice" / f"v{i+1}.wav" for i in range(len(lines))]
print(gemini.speak_all(lines, out))
