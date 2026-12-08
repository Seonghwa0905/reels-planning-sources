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
  echo "키는 대시보드의 설정 화면에서 넣으면 됩니다."
fi
.venv/bin/python app.py
