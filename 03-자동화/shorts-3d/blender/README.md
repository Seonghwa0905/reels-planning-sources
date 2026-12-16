# 블렌더 시험편 (지구가 1초 멈추면)

three.js 대신 블렌더(Cycles)로 같은 밤티 고양이를 더 고급스럽게 만들어 본 시험판입니다.
- `lines.json`: 내레이션 9문장, `voice/`: Gemini 음성, `durs.json`: 장면 길이(초)
- `world.py`: 장면 하나를 렌더 (`pip install bpy==5.3.1`, `python world.py -- <장면> <초> <폴더>`). 1080x1080, 24fps, 한 장에 약 5초(4코어 CPU).
- `compose.py`: 장면 영상 + 제목/자막/라벨 + 음성·효과음 + 끝 화면(구독하고 알림 켜면…)을 합쳐 mp4.
