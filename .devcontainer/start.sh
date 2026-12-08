#!/bin/bash
# 코드스페이스가 켜질 때마다 대시보드를 자동 실행
cd "03-자동화/shorts-studio"
pkill -f "python app.py" 2>/dev/null || true
setsid nohup python app.py --no-browser > /tmp/shorts-studio.log 2>&1 < /dev/null &
echo "쇼츠 스튜디오 실행됨 (포트 8765). 로그: /tmp/shorts-studio.log"
