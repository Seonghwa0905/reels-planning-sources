# 쇼츠 검토함 (사이트 하나로 전부)

- 🎬 만든 영상 보기 (폰, 컴퓨터 어디서나)
- 🎞️ 장면별 소스(그림, 대본, 그림 주문서)와 AI 사실 확인 메모 보기
- 📝 지금까지 만든 주제 보기, **[영상 만들기 시작]** 으로 원하는 주제 바로 제작
- 📅 시간 골라 **[예약]** → 유튜브 예약 업로드, 마음에 안 들면 **[보류]**
컴퓨터를 켜 둘 필요가 없어요. (Cloudflare Pages 무료 + GitHub Actions 무료)

```
매일 09시  GitHub Actions가 영상 제작 → Releases에 보관 → 목록(videos.json)에 '검토 대기'로 추가
     ↓
폰으로 사이트 열기 → 영상 재생, 대본, 사실확인 메모 보기
     ↓
시간 고르고 [이 시간에 예약하기] → GitHub Actions(upload.yml)가 유튜브에 '예약 공개'로 업로드
     ↓
2~4분 뒤 '예약됨'으로 바뀜 (유튜브 스튜디오 링크 표시)
```

## 처음 한 번만 하는 설정 (약 10분, 복사·붙여넣기 2번)

### 1. GitHub 토큰 만들기 (사이트가 목록을 읽고 예약 버튼을 누르는 열쇠)
1. https://github.com/settings/personal-access-tokens/new 접속
2. Token name: `shorts-review-site`, Expiration: 1년(366 days) 정도
3. Repository access → **Only select repositories** → `reels-planning-sources`
4. Permissions → Repository permissions에서
   - **Contents: Read and write**
   - **Actions: Read and write**
5. Generate token → `github_pat_…` 로 시작하는 값을 복사해 둡니다 (다시 안 보여줘요)

### 2. Cloudflare Pages에 사이트 올리기
1. https://dash.cloudflare.com → 왼쪽 **Workers & Pages** → **Create** → **Pages** 탭 → **Connect to Git**
2. GitHub 연결 → `reels-planning-sources` 선택
3. 설정값
   - Production branch: `main`
   - Framework preset: `None`
   - Build command: (비워 둠)
   - Build output directory: `public`
   - **Root directory (advanced)**: `review-site`
4. **Environment variables** 에 두 개 추가 (Type은 Secret 권장)
   - `GITHUB_TOKEN` = 1번에서 복사한 토큰
   - `SITE_PASSWORD` = 사이트 비밀번호로 쓸 아무 문장 (8자 이상 권장)
5. **Save and Deploy** → 1분쯤 뒤 `https://<프로젝트이름>.pages.dev` 주소가 나와요
6. 폰에서 그 주소 열기 → 비밀번호 입력 → 홈 화면에 추가해 두면 앱처럼 쓸 수 있어요

> 환경 변수를 나중에 넣었거나 바꿨다면: Deployments → 최신 배포 오른쪽 `…` → **Retry deployment** 를 한 번 눌러야 적용돼요.

(선택) 매일 영상 기록이 저장될 때마다 사이트가 다시 배포되는 게 싫다면:
Settings → Builds → **Build watch paths** → Include paths에 `review-site/*`.

### 3. 알림 이슈에 사이트 주소 넣기 (선택)
GitHub 저장소 → Settings → Secrets and variables → Actions → **Variables** 탭 →
`REVIEW_SITE_URL` = `https://<프로젝트이름>.pages.dev`
→ 매일 오는 "오늘의 쇼츠" 알림에 사이트 바로가기가 붙어요.

### 4. 유튜브 연결 (예약 버튼이 실제로 올리려면 필요)
`03-자동화/shorts-studio/완전자동-설정법.md` 의 '유튜브 연결' 단계대로
`YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN` 을 저장소 Secrets에 넣어요.

⚠️ **꼭 알아 둘 것:** 구글이 심사(감사)하지 않은 API 프로젝트로 올린 영상은 **비공개로 잠겨요**. 예약 시간이 와도 공개되지 않아요.
YouTube API 감사 신청(무료, 보통 몇 주)이 통과돼야 예약 공개가 제대로 돼요.
- 신청서: https://support.google.com/youtube/contact/yt_api_form
- 통과 전에는: 사이트에서 영상을 보고 **다운로드**한 뒤 유튜브 앱에서 직접 예약하는 방식으로 쓰면 돼요.
- 유튜브 연결 전에 [예약]을 누르면 '실패: 유튜브 연결 전입니다' 로 표시되고, 나중에 다시 누를 수 있어요.

## 상태 설명
| 상태 | 뜻 |
|---|---|
| 검토 대기 | 새로 만들어진 영상. 보고 예약하거나 보류 |
| 업로드 중 | [예약]을 누른 뒤 유튜브로 올리는 중 (2~4분) |
| 예약됨 | 유튜브에 예약 공개로 올라감 |
| 실패 | 이유가 표시됨. 고친 뒤 다시 예약 가능 |
| 보류 | 올리지 않기로 한 영상. 언제든 되살릴 수 있음 |

## 파일 (개발용)
- `public/index.html` 화면 (폰 우선)
- `functions/api/[[path]].js` 백엔드: 로그인 쿠키, 목록 읽기/쓰기, 영상 파일 연결, 예약 작업 실행
- 관련 워크플로: `.github/workflows/daily-short.yml` (제작), `.github/workflows/upload.yml` (예약 업로드)
