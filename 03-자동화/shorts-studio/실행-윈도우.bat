@echo off
chcp 65001 > nul
cd /d "%~dp0"
where python > nul 2>&1 || (echo Python 이 없습니다. 안내서의 1단계를 먼저 해 주세요. & pause & exit /b)
where ffmpeg > nul 2>&1 || (echo FFmpeg 이 없습니다. 안내서의 1단계를 먼저 해 주세요. & pause & exit /b)
if not exist .venv (
  echo 처음 실행: 필요한 프로그램을 설치합니다. 1~2분 걸립니다...
  python -m venv .venv
  .venv\Scripts\python -m pip install -q --upgrade pip
  .venv\Scripts\python -m pip install -q -r requirements.txt
)
if not exist .env (
  copy .env.example .env > nul
  echo .env 파일을 만들었습니다. 메모장이 열리면 키를 붙여넣고 저장한 뒤 창을 닫으세요.
  notepad .env
)
.venv\Scripts\python app.py
pause
