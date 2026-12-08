"""잘 되는 한국 이야기형/잡학 쇼츠를 YouTube Data API 로 찾고, Gemini 가 영상을 직접 보고 분석.
GitHub Actions 에서 실행 (YT_* , GEMINI_API_KEY 비밀값 사용)."""
import json, re, sys, time
from pathlib import Path
import requests

sys.path.insert(0, "03-자동화/shorts-studio")
from studio import youtube, gemini, config  # noqa: E402

OUT = Path("research/out"); OUT.mkdir(parents=True, exist_ok=True)
API = "https://www.googleapis.com/youtube/v3"
tok = youtube.access_token()
H = {"Authorization": f"Bearer {tok}"}
QUERIES = ["왜 이렇게 생겼을까", "숨은 이유", "몰랐던 사실", "알고 보면", "의외의 이유", "잡학 상식",
           "이거 왜 그런지 아세요", "진짜 이유", "소름 돋는 사실", "아무도 모르는"]

ids = set()
for q in QUERIES:
    r = requests.get(f"{API}/search", headers=H, params={
        "part": "id", "q": q + " #shorts", "type": "video", "videoDuration": "short", "order": "viewCount",
        "regionCode": "KR", "relevanceLanguage": "ko", "publishedAfter": "2025-06-01T00:00:00Z", "maxResults": 25})
    if r.status_code != 200:
        print("search fail", q, r.status_code, r.text[:200]); continue
    ids |= {it["id"]["videoId"] for it in r.json().get("items", [])}
print("found", len(ids))

def iso_secs(d):
    m = re.match(r"PT(?:(\d+)M)?(?:(\d+)S)?", d or "")
    return int(m.group(1) or 0) * 60 + int(m.group(2) or 0) if m else 999

vids, idl = [], list(ids)
for i in range(0, len(idl), 50):
    r = requests.get(f"{API}/videos", headers=H, params={"part": "snippet,statistics,contentDetails", "id": ",".join(idl[i:i+50])})
    for it in r.json().get("items", []):
        sec = iso_secs(it["contentDetails"]["duration"])
        lang = (it["snippet"].get("defaultAudioLanguage") or it["snippet"].get("defaultLanguage") or "")
        if sec > 70 or (lang and not lang.startswith("ko")):
            continue
        if not re.search(r"[가-힣]", it["snippet"]["title"]):
            continue
        vids.append({"id": it["id"], "title": it["snippet"]["title"], "channel": it["snippet"]["channelTitle"],
                     "views": int(it["statistics"].get("viewCount", 0)), "likes": int(it["statistics"].get("likeCount", 0) or 0),
                     "duration": sec, "published": it["snippet"]["publishedAt"][:10],
                     "tags": it["snippet"].get("tags", [])[:12]})
vids.sort(key=lambda v: -v["views"])
picked, per = [], {}
for v in vids:
    if per.get(v["channel"], 0) >= 2: continue
    per[v["channel"]] = per.get(v["channel"], 0) + 1
    picked.append(v)
    if len(picked) >= 14: break
(OUT / "candidates.json").write_text(json.dumps(vids[:60], ensure_ascii=False, indent=1), encoding="utf-8")
print("picked", [(v["views"], v["title"]) for v in picked])

PROMPT = """이 한국어 유튜브 쇼츠를 직접 보고 듣고 분석해 JSON 으로만 답하세요.
- transcript: 내레이션/대사 전체를 시간과 함께 ("[0:00] 문장" 줄바꿈)
- hook: {first_line: 첫 말 그대로, first_3s_visual: 0~3초 화면에 보이는 것, first_3s_text: 화면 글자, hook_type: 질문/반전 제시/결론 먼저/충격 숫자/공감/금지·경고 등}
- title_on_screen: 영상 내내 고정된 제목 글자가 있으면 그대로
- structure: [{t: "0~3초", role: "훅" 등, what: 무엇을 하는지}] 
- twist_time: 반전·핵심 답이 나오는 시각(초)
- ending: 끝나는 방식 (루프, 펀치라인, 질문 던지기, 구독 유도 등)
- speech_style: 말투 특징과 예시 2개, 문장 평균 길이(글자), 말 속도(빠름/보통)
- visuals: {source: 실사 영상/AI 그림/일러스트/짤/스톡, cuts: 장면 전환 횟수, avg_shot_sec: 평균 장면 길이, motion: 줌·패닝·흔들림 등 움직임, captions: 자막 위치·크기·색·강조 방식, layout: 화면 구성}
- audio: 배경음악·효과음 사용
- why_it_works: 조회수가 높은 이유 3가지"""

SCHEMA = None
results = []
for v in picked:
    body = {"contents": [{"role": "user", "parts": [
        {"file_data": {"file_uri": f"https://www.youtube.com/watch?v={v['id']}"}},
        {"text": PROMPT}]}],
        "generationConfig": {"responseMimeType": "application/json", "temperature": 0.2}}
    try:
        model, data = gemini._call_with_retry(["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite"], body)
        text = "".join(p.get("text", "") for p in data["candidates"][0]["content"]["parts"])
        v["analysis"] = json.loads(text); v["model"] = model
    except Exception as e:
        v["error"] = str(e)[:300]
    results.append(v)
    print(v["views"], v["title"], "ok" if "analysis" in v else v.get("error"))
    (OUT / "results.json").write_text(json.dumps(results, ensure_ascii=False, indent=1), encoding="utf-8")
    time.sleep(4)

ok = [r for r in results if "analysis" in r]
summary_prompt = ("아래는 조회수 높은 한국 잡학/이야기형 쇼츠들의 분석입니다. 공통 패턴을 뽑아 우리 채널 '너무 궁금해'"
    "(일상 속 숨은 이유·반전을 AI 그림+AI 목소리로 50초 안에 설명)용 레시피를 한국어 마크다운으로 쓰세요.\n"
    "1) 후킹 공식 8개 (빈칸 템플릿 + 실제 예시), 2) 초 단위 대본 골격, 3) 말투 규칙과 좋은/나쁜 문장 예, "
    "4) 편집 규칙 (평균 장면 길이 초, 화면 움직임, 자막, 효과음), 5) 끝맺음 방식, 6) 하지 말 것.\n"
    "각 규칙 옆에 근거가 된 영상 제목을 괄호로.\n\n" + json.dumps(ok, ensure_ascii=False)[:150000])
try:
    _, data = gemini._call_with_retry(["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite"],
        {"contents": [{"role": "user", "parts": [{"text": summary_prompt}]}], "generationConfig": {"temperature": 0.3}})
    (OUT / "recipe.md").write_text("".join(p.get("text", "") for p in data["candidates"][0]["content"]["parts"]), encoding="utf-8")
except Exception as e:
    (OUT / "recipe.md").write_text(f"요약 실패: {e}", encoding="utf-8")
