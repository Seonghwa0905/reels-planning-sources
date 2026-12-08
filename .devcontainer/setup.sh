#!/bin/bash
# 코드스페이스를 처음 만들 때 한 번 실행: FFmpeg, 한글 폰트, 파이썬 패키지 설치
set -e
sudo apt-get update -qq
sudo apt-get install -y -qq ffmpeg fonts-nanum > /dev/null
pip install -q -r "03-자동화/shorts-studio/requirements.txt"
