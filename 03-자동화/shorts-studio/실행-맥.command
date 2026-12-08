#!/bin/bash
cd "$(dirname "$0")"
command -v python3 >/dev/null || { echo "Python 이 없습니다. 안내서의 1단계를 먼저 해 주세요."; read; exit; }
command -v ffmpeg >/dev/null || { echo "FFmpeg 이 없습니다. 안내서의 1단계를 먼저 해 주세요."; read; exit; }
if [ ! -d .venv ]; then
  echo "처음 실행: 필요한 프로그램을 설치합니다. 1~2분 걸립니다..."
  python3 -m venv .venv
  .venv/bin/python -m pip install -q --upgrade pip
  .venv/bin/python -m pip install -q -r requirements.txt
fi
if [ ! -f .env ]; then
  cp .env.example .env
  echo ".env 파일을 만들었습니다. 텍스트 편집기에서 키를 붙여넣고 저장하세요."
  open -e .env
  read -p "저장했으면 Enter 를 누르세요"
fi
.venv/bin/python app.py
