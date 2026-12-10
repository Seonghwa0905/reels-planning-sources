#!/bin/bash
cd "$(dirname "$0")" && python3 timing.py $1 || exit 1
curl -s localhost:8765/engine.html >/dev/null || { (setsid python3 -m http.server 8765 >/dev/null 2>&1 &); sleep 1; }
NODE_PATH=$(npm root -g) node render.js $1 ${2:-preview} out_$1_${2:-preview}
if [ "${2:-preview}" = preview ]; then cd out_$1_preview && ffmpeg -loglevel error -y -i %05d.jpg -vf "scale=300:-1,tile=6x2" -frames:v 1 contact_$1.jpg; fi
