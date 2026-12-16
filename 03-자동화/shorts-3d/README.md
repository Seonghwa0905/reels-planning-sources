# 고양이 3D 쇼츠 만들기

밤티 고양이가 나오는 로우폴리 3D 과학 쇼츠를 코드로 만드는 도구입니다. 무료 도구(three.js, 헤드리스 크롬, ffmpeg)만 씁니다.

## 한 편의 구성
- `eps/<편>.json`: 제목 2줄과 장면 목록 `[내레이션, 핑크 강조어, 라벨]`. 규칙은 `대본규칙-3D.md`(기본형 50~60초 / 압축형 25~35초, 장면 하나 = 문장 하나).
- `eps/<편>.js`: 그 편의 3D 소품과 장면별 카메라·움직임. 장면 수만큼 함수가 있어야 합니다.
- `engine.html`: 공통 틀. 화면 구성(제목 띠, 1080×1080 그림, 라벨, 자막), 밤티 고양이 `makeCat()`·`pose()`, 도우미(`box`, `ball`, `arrow`, `camAt` 등).

## 만드는 법
```
npm install
./prev.sh ep1            # 장면마다 사진 한 장 → out_ep1_preview/contact_ep1.jpg 로 먼저 확인
./prev.sh ep1 full       # 30fps 전체 프레임
python3 mkvid.py ep1 out.mp4   # 배경음·효과음 넣어 mp4로 합치기
```
- 장면 길이는 글자 수로 계산합니다(초당 7자 + 0.6초). 지금은 음성이 없어서 자막만 들어갑니다. 음성을 붙이려면 Gemini TTS로 장면별 음성을 만들고 그 길이로 `timed.json`을 맞추면 됩니다.

## 음성 넣어 완성하고 검토 사이트에 올리기 (자동)
1. `eps/<편>.json`, `eps/<편>.js`를 만들고 `queue.json`에 `{"ep", "id", "title"}`를 추가합니다.
2. `auto/videos.json`에 같은 id로 항목(status `ready`)을 넣습니다.
3. main에 올리면 GitHub Actions `make-3d`가 Gemini 음성을 만들고, 음성 길이에 맞춰 장면을 렌더링하고, Releases에 올립니다. 사이트에서 바로 보입니다.
- 로컬 `build.py`는 GEMINI_API_KEY가 있으면 똑같이 돌아갑니다.
