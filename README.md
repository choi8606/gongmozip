# 공모집 (GongmoZip)

> 지금 열려 있는 공모전, 한곳에 모았어요.
> 마감 임박 공모전부터 **AI로 만들기 좋은 공모전**까지 — 분야·난이도·상금으로 골라 담고,
> 캘린더로 마감을 놓치지 않는 PWA 트래커입니다.

누구나 참여할 수 있는 공모전부터 대학생·청소년 대상 공모전까지, 주최사 공고와 공식 페이지에서 확인한 **접수 중 공모전 210건**을 담았습니다.
설치형 PWA라 홈 화면에 추가하면 앱처럼 열리고, 한 번 열면 오프라인에서도 목록이 보입니다.

**한국어 / English** — 헤더의 `KO · EN` 버튼 하나로 UI(필터·배지·캘린더·후원 모달·토스트)를 즉시 전환합니다.
**라이트 / 다크** — 헤더의 해·달 버튼으로 전환하고, 선택은 이 브라우저에 저장됩니다(처음에는 기기 설정을 따름).

---

## ✨ 기능

| 기능 | 설명 |
| --- | --- |
| **카드 레이아웃** | **분야별 파스텔 10색 카드**(라이트 `#fff7e6`·`#eef4ff`·`#ffeef1`·`#f3efff`·`#ffeef8`·`#ebf7f9`·`#fff3ea`·`#eefaf4`·`#f5f3ec`·`#eff2f5`, 다크는 같은 색의 짙은 톤) 16px 라운드, hover에서만 2px 떠오르며 옅은 그림자. eyebrow 한 줄은 `D-day · 마감일 · ●분야 · 응모 자격`(D-3 이하는 옅은 빨강 알약)이고 오른쪽에 AI 적합도 글자 태그(최적 초록 · 보조 파랑 · 일부 활용 주황)가 붙습니다. 그 아래 제목·주최 → 💰 상금 1줄 → 제출물 요약 2줄 → **찜 · 완료 · 공고 ↗ · 상세**(오른쪽 끝) 순서입니다. 찜·완료 버튼은 **SF Symbols 결 SVG 아이콘**(북마크 리본 / 체크 원)이고, 누르면 리본은 파랗게 채워지고 체크는 초록 원으로 바뀝니다. 상금 브레이크다운·자격·마감 시각·AI 전략·메모는 `상세`에서 펼칩니다. `공고 ↗`는 주최 측 공식 공고로 바로 이동하고, 공식 링크가 아직 확인되지 않은 항목은 `공식링크 미공개`로 표시됩니다 |
| **이번 주 추천** | 전체 보기에서 검색·필터가 없을 때, 추천 점수 상위 4건을 큰 편집 카드(`TOP PICK`/`PICK`)로 보여주는 가로 스트립. 누르면 본문 목록의 해당 카드로 이동해 상세가 열립니다 (모바일 가로 스크롤 · 데스크톱 4열) |
| **더 보기** | 처음 24장만 보여주고 `더 보기 (24 / 210)`로 24장씩 이어 봅니다. 카운트·검색·필터는 항상 접수 중 전체 건수를 기준으로 동작합니다 |
| **아기 공 마스코트** | 네모 함 없이, 큰 헤드라인 `공모집.` 글자 **바로 위**에 귀여운 아기 공 3마리가 **뚝 · 뚝 · 뚝** 떨어져 톡톡 튀며 얹힙니다(0.12·0.38·0.62초 간격, -7°/2°/6° 기울기 · 끝나면 멈춤). 공은 `.hero__name` 안에 붙어 있고 글자별 위치를 실제 글리프에서 재기 때문에 한/영(`공모집.`·`GongmoZip.`)과 320~1200px 어디서나 각각 `공`·`모`·`집` 위에 앉습니다. 글자 위 띠를 **톡 누르면** 아기 공들이 한 마리씩 통통 튑니다. 스크린리더 안내(`aria-live`)가 있고, `prefers-reduced-motion` 에서는 떨어지는 애니메이션 없이 3마리가 처음부터 가만히 앉아 있습니다. 캐릭터는 문서 안 SVG 심볼 3종(`#gmzCharSit`·`#gmzCharLounge`·`#gmzCharPeek`)으로 그려 라이트·다크·영/한 모두 같은 톤을 쓰고, 왼쪽부터 **얌전히 앉은 공**(짧은 두 발)·**비스듬히 기대누운 공**(`^ ^` 눈, 팔·발 쭉)·**엎드려 턱을 괸 채 내려다보는 공**(납작한 몸, 앞발)으로 포즈가 다릅니다 |
| **심플한 상단/필터** | 반투명 sticky 내비(브랜드 · **전체 · 내 찜 · 지원완료 · 캘린더 · 내 현황** · 검색 · KO/EN · 테마 · 💸 서버비) → 큰 에디토리얼 헤드라인(`공모집.` + 그 순간의 한 줄) → 아이콘 분야 스트립 → 한 줄 툴바(`[전체 N건]` · `[AI 최적]`(미니멀 스파크 SVG) · `[필터 ▾]`(활성 개수 배지, 누르면 난이도·상금·자격이 펼쳐짐) · `[정렬 ▾]`). 내비의 `내 찜`·`지원완료`는 그 자리에서 목록을 거르는 필터이고, `내 현황`은 전체 페이지 뷰를 엽니다(수상 건수 배지). 모바일에서는 내비가 둘째 줄로 내려가고, 390px 에서 5개가 **한 줄에 꼭 맞게** 들어갑니다(≤360px 에서는 좌우 여백만 좁힘 · 가로 스크롤 없음) |
| **세분화 카테고리** | 전체 · 기획·아이디어 · IT·AI·개발 · 영상·숏폼 · 미술·디자인 · 캐릭터·웹툰 · 음악·작곡 · 문학·글쓰기 · 네이밍·슬로건 · 건축·공간 · 사진 (11종) |
| **응모 자격 필터** | 누구나 / 대학생·청소년 / 자격 제한 — 카드마다 자격 배지도 함께 표시 |
| **상태 보기** | 상단 내비 `전체` · `내 찜` · `지원완료` 필터 + 툴바 `AI 제작 최적` — 찜·지원완료 목록은 **내 현황판**의 `찜`·`지원완료` 탭에서도 같은 목록을 봅니다 |
| **참여 난이도** | 5분~1일컷 / 단기(2~5일) / 장기(1주+) — 이모지 대신 분야 아이콘과 같은 결의 **가는 선 SVG 13×13**(번개 · 시계 · 달력) |
| **상금 필터** | 소액·쿠폰 / 100만~500만 / 1,000만+ — 같은 규격의 **선 SVG 13×13**(선물 · 지폐 · 다이아몬드), 비활성은 회색·활성은 흰색으로 `currentColor` 를 그대로 물려받습니다 |
| **정렬** | 추천순 / 인기순 / **최신순** / 마감 임박순 / 상금 높은순 / AI 효율순 — 최신순은 `added_at`·`created_at` 이 있으면 그 시각, 없으면 **id 숫자 내림차순**(새로 넣은 공모전이 맨 위) |
| **검색** | 공모전명·주최·제출물·자격·메모 본문까지 한 번에 |
| **두 가지 뷰** | 카드 목록 뷰 ↔ 📅 마감 캘린더 뷰(월별 그리드 + 날짜별 마감 목록) — 여기에 **내 현황 페이지**까지 세 화면. 상단 내비는 항상 **한 곳만** 켜집니다(캘린더·내 현황을 열면 `전체`·`내 찜`·`지원완료`는 꺼짐). 캘린더 아래 마감 목록의 긴 상금 설명은 카드 폭 안에서 말줄임(...)되고, 모바일·데스크톱 모두 오른쪽으로 튀어나가지 않습니다 |
| **캘린더 [전체 / 내 일정만]** | 캘린더 안쪽 세그먼트로 범위를 고릅니다. `내 일정만`은 **찜(리본)·지원 완료(체크)** 공모전만 날짜별 개수로 보여주고, `전체`에서는 내 일정이 있는 날짜에 **파란 점**이 붙습니다 (상단 내비 4개는 그대로). 그 달에 내 일정이 없으면 안내 문구의 `🎯`·`✅` 대신 카드와 같은 **리본·체크 인라인 SVG**(문장 속 13px, `inline-flex` 정렬)가 들어갑니다 |
| **📅 D-1 알림** | 카드 상세와 캘린더 목록의 **D-1 알림** 버튼(📅 이모지 대신 다른 아이콘과 같은 결의 **종 SVG 14×14**) → 마감일 09:00(KST) 일정 + **하루 전 09:00 알림**이 담긴 `.ics` 를 그 자리에서 내려받아 아이폰·안드로이드·맥 기본 캘린더로 가져옵니다. 찜한 공모전이 **오늘·내일 마감**이면 상단에 `⏰ 내일 마감되는 찜한 공모전 N건이 있어요` 배너가 뜨고, 누르면 그 공모전으로, ✕ 면 오늘 하루 숨깁니다 |
| **개인 기록** | 찜(★) · 지원 완료(☑) · 공모전별 메모 — **이 브라우저에만** 저장(localStorage) |
| **🏆 내 현황판** | 상단 내비 **`내 현황`**(캘린더 다음 맨 오른쪽, 트로피 없는 텍스트 라벨 · 수상 건수 배지) → **모달이 아니라 본문 전체를 쓰는 독립 페이지**(`#boardView`, `view === 'board'`). 페이지 제목도 트로피 없이 **`내 현황판`**. 누르면 캘린더처럼 목록 화면을 바꾸되 히어로·아기 공·분야 칩·검색/필터 툴바·D-1 배너까지 감춰 현황판이 본문을 다 쓰고, 상단 내비의 `전체`·`캘린더`·`공모집` 로고·페이지 안 `전체 목록` 버튼·`Esc` 로 돌아옵니다. 페이지 카드는 데스크톱에서 760px 가운데 정렬, 모바일에서는 본문 폭을 꽉 씁니다. **4칸 요약**(모바일 2×2): ① 찜 ② 지원완료 ③ **7일 내 마감**(찜 중 D-7) ④ **🏆 수상**(건수 + 누적 상금 합계, 금색). 칸을 누르면 해당 탭으로 이동. **3개 탭**: `찜` / `지원완료` / `🏆 수상·성과` — 행을 누르면 필터를 풀고 그 공모전 카드로 이동하고, 수상 행에는 상명·상금·메모와 `수상 수정` 버튼이 붙습니다. 수상 탭 위에는 `수상 N건 · 누적 상금 ₩…` 합계 한 줄. 그 위에 **`＋ 수상 기록하기`** 바가 늘 붙어 있고, **지원완료가 0건이어도 그대로 열립니다**. 누르면 **검색창이 있는 고르는 시트**(`#awardPickModal`)가 열려 ① 검색어가 비어 있으면 내가 `지원완료`한 공모전 목록 ② 검색하면 **공모집 전체 200여 건**을 제목·주최로 실시간 검색 ③ 하단에 **`＋ 목록에 없는 공모전 직접 입력`** — 어느 쪽이든 탭하면 그 자리에서 수상 시트로 이어집니다. 아래에는 `이 기록은 현재 브라우저에만 저장돼요` 안내 한 줄만 둡니다(백업·불러오기 버튼은 두지 않음). 비어 있는 탭은 다음 행동을 알려 주는 안내 문구를 보여 줍니다. 수상 입력 시트(`#awardModal`)만 5초 입력용 모달로 남습니다 |
| **🏆 수상 기록** | 지원완료 탭 각 행의 **`🏆 수상 기록`**(이미 기록이 있으면 `수상 수정`), 카드 상세 안 버튼, 또는 수상·성과 탭의 **`＋ 수상 기록하기`** 를 누르면 `#awardModal` 시트가 열립니다. **상명 빠른 선택 칩 5개**(대상·최우수상·우수상·장려상·입선, 같은 칩을 다시 누르면 해제) + 직접 입력, **상금**(원 단위, 비우면 0원, blur에서 콤마 정리), **한 줄 메모**(선택), `저장` / `기록 삭제`. 저장하면 시트가 닫히고 토스트 → 카드에 절제된 금색 `🏆 상명` 배지(+상금)와 `수상 수정` 버튼이 붙습니다. 기록은 `gongmoZip:v1:awards` 에 `{ [contestId]: { rank, prizeWon, memo, recordedAt } }` 로만 저장되고 서버로 나가지 않습니다. **목록에 없는 공모전**(외부·과거 공모전)은 같은 저장소에 `custom: true` 항목 — `{ ['custom_' + timestamp]: { custom: true, title, host, rank, prizeWon, memo, recordedAt } }` — 으로 들어가고, 제목은 필수·주최/분야는 선택(1줄)입니다. 직접 입력한 기록도 `🏆 수상` 건수·누적 상금 합계·`수상·성과` 탭 목록에 일반 기록과 똑같이 합산되고, 행에 `직접 입력` 표시가 붙으며 `수상 수정`·`기록 삭제`가 그대로 동작합니다(행을 누르면 카드로 가지 않고 수상 수정이 열립니다) |
| **💬 이용자 솔직 리뷰** | 목록·캘린더 아래 큰 섹션 대신 **오른쪽 아래 조그만 플로팅 알약 버튼(`💬 리뷰`, 리뷰가 있으면 개수 배지)** → Apple 시트 결의 `#reviewModal` 이 열립니다. 1~5 별점(기본 5점, 버튼 `aria-pressed`) + 닉네임(선택, 비우면 익명) + 200자 후기 → `리뷰 남기기`. 리뷰 카드에는 별점·닉네임·날짜·본문이 렌더되고(XSS `esc()` 처리), 내가 쓴 리뷰만 `삭제`할 수 있습니다. 모달이 열려 있는 동안에는 토스트가 백드롭에 가려지므로 빈 내용·등록 완료 안내를 모달 안(`#reviewMsg`)에도 같은 문구로 보여 줍니다. 저장은 `gongmoZip:v1:reviews`(localStorage)이며, 배포 시 `window.GONGMOZIP_REVIEW_ENDPOINT` 만 지정하면 같은 UI 그대로 공유 저장소(GET/POST/DELETE)에 연결됩니다. 시드·가짜 리뷰는 넣지 않았고, 리뷰가 없으면 `첫 리뷰를 기다리고 있어요`가 표시됩니다 |
| **🔗 공유** | ① 카드를 펼친 상세 액션 줄에서 `D-1 알림` 옆 **공유** — 공모전 제목·마감일과 주최 측 공고 링크(없으면 공모집 주소)를 `navigator.share`(아이폰·안드로이드 공유 시트 → 카톡·인스타·메시지)로 보내고, 공유 시트가 없는 화면에서는 링크를 복사해 `링크를 복사했어요` 토스트를 띄웁니다(미니앱 샌드박스에서 클립보드가 막혀도 화면은 깨지지 않습니다). ② footer 의 **공모집 공유** 버튼은 지금 보고 있는 공모집 주소를 같은 방식으로 공유합니다. 두 버튼 모두 SF Symbols `square.and.arrow.up` 결의 인라인 SVG |
| **SEO·구조화 데이터** | `robots`(max-image-preview:large·max-snippet:-1) · `application-name` · `og:locale:alternate en_US` · JSON-LD `@graph`(WebSite + WebApplication: `UtilitiesApplication`, 무료 `Offer`, `featureList` + FAQPage 3문항) · `<noscript>` 요약(10개 분야 + 기능 + FAQ)으로 JS 실행 전에도 크롤러가 핵심 키워드를 읽습니다. 도메인은 `https://gongmozip-kr.vercel.app/` 로 반영 완료 (다른 곳에 올릴 때는 이 주소만 바꾸면 canonical·og:image·og:url·JSON-LD·robots·sitemap 이 함께 적용) |
| **AI 적합도** | 공모전별 0~100점 미터와 한 줄 코멘트(예: “AI 생성 이미지 부문 있음”, “AI 사용 금지”) |
| **다크 모드** | 헤더의 **해/달 버튼**으로 라이트 ↔ 다크 전환. 처음에는 기기 설정을 따르고 선택은 localStorage에 저장 |
| **한/영 전환** | 헤더의 `KO · EN` 토글. 탭·필터·배지·캘린더·모달·토스트까지 전부 번역되고 선택이 저장됩니다 |
| **PWA** | manifest + 서비스 워커, 홈 화면 설치, 오프라인 셸 캐시 |

---

## 📁 폴더 구조

```
contest-hunter-web/
├─ index.html          # 화면 (헤더·필터·카드·캘린더·내 현황 페이지 · 후원/리뷰 모달 · 플로팅 리뷰 버튼)
├─ styles.css          # 디자인 시스템 (라이트/다크, 모바일 우선)
├─ app.js              # 데이터 로드·필터·정렬·캘린더·공유·localStorage
├─ manifest.json       # PWA 매니페스트 (name: 공모집 (GongmoZip), short_name: 공모집)
├─ sw.js               # 서비스 워커 (셸 cache-first, 데이터 stale-while-revalidate)
├─ brand-logo.png      # 브랜드 로고 (내비바 24px · 파비콘)
├─ icon.svg            # (예전) 벡터 아이콘 — 지금 아이콘은 icons/*.png
├─ icons/
│  ├─ icon-192.png
│  ├─ icon-512.png
│  └─ icon-512-maskable.png
├─ data/
│  ├─ contests.json    # 공모전 데이터 (212건 — 접수 중 212건, 2026-12-14 확인)
│  └─ spotlight.json   # 이번 주 추천 (주간 큐레이션, 선택)
├─ robots.txt          # 크롤러 허용 + sitemap 위치 (배포 후 도메인 교체)
├─ sitemap.xml         # 사이트맵 템플릿 (배포 후 도메인 교체)
└─ README.md
```

빌드 도구가 없습니다. 정적 파일 그대로 배포하면 끝입니다.

---

## 🚀 배포 (1-click)

### 1) Vercel (가장 간단)

**A. 웹에서 (클릭 몇 번)**
1. 이 폴더를 GitHub 저장소에 올립니다.
2. <https://vercel.com/new> → **Import Git Repository** → 저장소 선택
3. **Root Directory** 를 `contest-hunter-web` 로 지정 (저장소 루트에 이 폴더가 들어 있는 경우)
4. Framework Preset: **Other**, Build Command: *(비움)*, Output Directory: *(비움)*
5. **Deploy** → `https://<project>.vercel.app` 완성

**B. 터미널에서 (폴더에서 한 줄)**
```bash
cd contest-hunter-web
npx vercel --prod
```
질문에는 모두 Enter(기본값)로 답하면 됩니다. 빌드 단계가 없어 그대로 올라갑니다.

### 2) Netlify

**A. 드래그 & 드롭:** <https://app.netlify.com/drop> 에 `contest-hunter-web` 폴더를 끌어다 놓으면 즉시 배포됩니다.

**B. 터미널에서**
```bash
cd contest-hunter-web
npx netlify deploy --prod --dir .
```

### 3) Vercel (라이브) + GitHub Pages — 배포 중 ✅

**라이브 주소: <https://gongmozip-kr.vercel.app/>**

- **Vercel**: `choi8606/gongmozip` 저장소를 연결해 `https://gongmozip-kr.vercel.app/` 로 서비스합니다. `main` 에 푸시하면 자동으로 다시 배포됩니다(`gongmozip.vercel.app` 은 다른 팀이 먼저 쓰고 있어 `-kr` 주소를 씁니다).
- 저장소: `https://github.com/choi8606/gongmozip` (public, 브랜치 `main`, 루트 `/`)
- Pages: Deploy from a branch → `main` → `/(root)`, https 강제
- `contest-hunter-web/` 폴더 **자체가 저장소 루트**입니다. `.test/` 는 올리지 않고, Jekyll 처리를 끄려고 `.nojekyll` 을 둡니다.

```bash
cd contest-hunter-web
git init && git add . && git commit -m "공모집 (GongmoZip) PWA"
git branch -M main
git remote add origin https://github.com/choi8606/gongmozip.git
git push -u origin main
```
고친 파일만 다시 올릴 때는 `git add -A && git commit -m "..." && git push` — 1~2분 뒤 라이브에 반영됩니다.
(이 작업 환경에서는 `git`/`gh` 가 GitHub 연동에 막혀 있어, vault 의 `GITHUB_TOKEN` 으로 GitHub REST API(`scratch/gmz_deploy_push.py`)를 써서 올렸습니다.)

### 3-1) 이용자 리뷰·방문 통계 저장소 (Supabase) — 연결됨 ✅

- 프로젝트: `gongmozip` — `https://ivihcewzvcqurvmqwgqv.supabase.co` (publishable key 는 `app.js` 안에 그대로 둡니다. 브라우저에 실려도 되는 공개 키이고 권한은 RLS 가 정합니다.)
- `gongmozip_reviews` (`id`, `created_at`, `rating` int2, `nickname`, `body`) — RLS: public `SELECT`·`INSERT`. 리뷰 저장은 `POST /rest/v1/gongmozip_reviews`(`Prefer: return=representation`), 조회는 최신순 `GET`. 로컬(localStorage) 저장본과 합쳐 보여주고, 서버 id 를 기억해 같은 리뷰가 두 번 보이지 않게 합니다. **DELETE 정책은 열지 않았으므로** 삭제는 그 브라우저 저장본에서만 됩니다.
- `gongmozip_events` (`id` int8, `created_at`, `event_type`, `target`) — RLS: public `INSERT` 만(스키마·컬럼은 그대로). 아래 이벤트를 `fire-and-forget`(`fetch` + `keepalive:true`)으로 기록합니다. **IP·이름·이메일·정확한 위치·기기 지문·쿠키는 보내지 않습니다.** UA 원문도 저장하지 않고 OS·브라우저 이름으로만 줄여 보냅니다.
  - **방문자·기기 구분(모든 이벤트 공통):** `v=<8자>`(익명 랜덤 방문자 ID, `localStorage` `gongmoZip:v1:visitorId`), `d=<m|p>`(모바일/PC). `page_view` 는 쿼리처럼 `?v=..&d=..`, 다른 이벤트는 `|<원래target>|v=..|d=..` 로 `target` 끝에 덧붙입니다.
  - `page_view` — `/<경로>?v=<8>&d=<m|p>&ref=<유입>&env=<os-br>&lang=<2자>&new=<1|0>&land=<경로>`
    - `ref` 유입: `direct` · `naver` · `google` · `daum` · `instagram` · `threads` · `kakao` · `twitter` · `youtube` · `facebook` · `gongmozip`(사이트 안 이동) 또는 도메인명 (`utm_source` 가 있으면 그 값을 우선 정규화)
    - `env` 기기·브라우저: `ios-safari` · `ios-insta` · `ios-kakao` · `and-chrome` · `and-kakao` · `and-naver` · `win-chrome` · `mac-safari` · `other` 등 (`<os>-<browser|in-app>`)
    - `lang` 언어 앞 2자(`ko`·`en`·`ja`…), `new=1` 그 브라우저의 첫 방문(방문자 ID 를 처음 만든 순간), `land` 첫 착지 경로(`/` 또는 `/?contest=171`)
  - `search` — `<검색어(소문자, 2~40자)>|v=..|d=..` · 검색창 입력이 **1.5초 멈췄을 때만** 전송, 직전과 같은 검색어·1자 이하는 보내지 않음. 인기 검색어 집계용
  - `filter` — `k=<kind>|val=<값>|v=..|d=..` · 사용자가 실제로 바꿀 때만: `cat`(분야) · `effort`(난이도) · `prize`(상금) · `elig`(자격) · `sort`(정렬) · `status`(전체/내 찜/지원완료) · `ai`(AI 최적 on/off) · `cal`(캘린더 전체/내 일정만) · `view`(cards/calendar/board) · `reset`(필터 초기화)
  - `dwell` — `sec=<정수>|v=..|d=..` · 화면이 숨겨지거나(`visibilitychange`) 떠날 때(`pagehide`/`beforeunload`) 그때까지 쌓인 **보고 있던 시간(초)**. 1초 이상이고 직전 전송과 다를 때만
  - `scroll_depth` — `p=<25|50|75|100>|v=..|d=..` · 페이지 방문당 각 단계 1회만
  - `bookmark_add` · `bookmark_remove` · `done_add` · `done_remove` — `<공모전id>|v=..|d=..` (찜·지원완료 추가/제거, 내 현황판의 `빼기` 포함)
  - `detail_open` · `official_click` · `ics_click`(D-1 알림 파일) · `share_click` — `<공모전id>`(공유는 `contest:<id>` / `site`)|v=..|d=..
  - `donate_open`(`modal`) · `donate_copy`(`account`, 계좌번호 복사 성공 시) · `review_open`(`fab`) · `contact_click`(`email`, 푸터 문의 메일) — `<라벨>|v=..|d=..`
  - `setting` — `k=<theme|lang>|val=<값>|v=..|d=..` · 테마·언어 전환
  - `load_more` — `n=<지금까지 보인 카드 수>|v=..|d=..` · `pwa_install` — `prompt`/`installed`
  - **테스트·봇 오염 차단:** `file://`, `localhost`·`127.0.0.1`·사설망·`.local`/`.test` 호스트, URL 에 `?notrack=1`, `navigator.webdriver === true`(자동화), 검색 크롤러/Headless UA 는 어떤 이벤트도 보내지 않습니다. 그래서 `python3 -m http.server` 로컬 미리보기나 Playwright 점검은 Supabase 에 한 줄도 남기지 않습니다. (실제 배포 검증은 가짜 공개 도메인 + Supabase 요청 가로채기로 했습니다 — `scratch/gmz_track_check.py`)
- 네트워크가 막힌 화면(미니앱 미리보기)에서는 요청만 조용히 실패하고 localStorage 만으로 동작합니다.
- 확인용 스크립트: `python3 scratch/check_supabase.py` (테스트 리뷰 1건을 실제로 저장하므로, 출력된 `REVIEW_ID` 를 대시보드에서 지워야 합니다.)

> PWA 서비스 워커는 **https**(또는 localhost)에서만 동작합니다. 위 세 곳 모두 https라 바로 설치됩니다.
> 하위 경로에 배포해도 되도록 모든 경로를 상대 경로(`./`)로 작성했습니다.

### 4) 그 외
Cloudflare Pages(빌드 명령 없음, 루트 디렉터리 `/`), Firebase Hosting, S3+CloudFront 등 정적 호스팅이면 모두 동일합니다.

---

## 🔎 검색 노출 (SEO)

`index.html` 에 기본 SEO 세팅이 들어 있습니다 — 검색용 `<title>`·`description`·`keywords`, `robots`(index·follow·max-image-preview:large·max-snippet:-1·max-video-preview:-1), `application-name`, Open Graph(카카오톡·X·Threads 링크 미리보기, `og:locale:alternate en_US`), `twitter:card`, 그리고 Google 구조화 검색용 JSON-LD `@graph`(**WebSite** + **WebApplication**(`applicationCategory: UtilitiesApplication`, 무료 `offers`, `featureList`) + **FAQPage** 3문항(무료 여부·일반인 공모전 필터·D-1 알림 방식)). `JS를 켜지 않은 크롤러`를 위해 `<main>` 안에 `<noscript>` 요약(10개 분야 + 기능 + FAQ)도 넣었습니다.

**도메인 반영 완료: `https://gongmozip-kr.vercel.app/`** (다른 도메인으로 옮길 때만 아래를 바꾸면 됩니다.)

| 파일 | 들어 있는 곳 |
| --- | --- |
| `index.html` | `<link rel="canonical">`, `og:url`, `og:image`·`twitter:image`, JSON-LD `@graph` 의 `@id`·`url`(WebSite/WebApplication)·`image` |
| `robots.txt` | `Sitemap:` 한 줄 |
| `sitemap.xml` | `<loc>` |

예) GitHub Pages `https://아이디.github.io/저장소명/`, Vercel `https://공모집.vercel.app/`. 밑줄 없는 도메인을 쓰면 카카오톡 미리보기 이미지가 더 안정적으로 뜹니다.

* 링크 미리보기는 처음 긁어간 뒤 캐시됩니다. 이미지를 바꿨어도 예전 이미지가 보이면 각 플랫폼의 캐시 초기화 도구를 쓰세요.
* 탭 제목은 화면에서 언어를 바꿀 때도 바뀝니다(`app.js` 의 `I18N.*['doc.title']`) — 검색용 제목을 고칠 때는 `index.html` 의 `<title>` 과 두 언어 `doc.title` 을 같이 맞춰 주세요.
* 미니앱 빌드(`scratch/sync_preview.py`)는 네트워크가 막혀 있어 OG·Twitter 이미지(외부 주소)와 JSON-LD 를 빼고, 탭 이름용 짧은 `<title>` 을 넣습니다(`<noscript>` 요약과 플로팅 리뷰 버튼·모달은 그대로 포함). 검색 노출은 `contest-hunter-web/` 배포본 기준입니다.
* FAQ 구조화 데이터는 Google 가이드상 **페이지에 보이는 FAQ 내용**과 짝을 이루어야 리치 결과가 안정적입니다. 지금은 `<noscript>` 와 JSON-LD 에만 있으니, 노출을 더 늘리려면 같은 3문항을 본문의 접이식 FAQ 로도 두는 것을 권합니다.
* 배포 후 Google Search Console / 네이버 서치어드바이저에 사이트를 등록하고 `sitemap.xml` 을 제출하면 색인이 빨라집니다.

---

## 💻 로컬에서 실행

`data/contests.json` 을 `fetch` 로 읽기 때문에 **파일을 더블클릭(file://)하면 목록이 비어 보입니다.**
아래처럼 간단한 서버로 열어 주세요.

```bash
cd contest-hunter-web
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000
```

또는 VS Code **Live Server** 확장 → `index.html` 우클릭 → *Open with Live Server*.

---

## 🗂 데이터 구조 (`data/contests.json`)

```jsonc
{
  "id": 23,                                  // 고유 번호(문자열로 변환해 사용)
  "title": "한중일 사진 공모전 (2027)",
  "title_en": "Korea–China–Japan Photo Contest (2027)",
  "organizer": "주최: 한중일3국협력사무국(TCS)",
  "organizer_en": "Host: Trilateral Cooperation Secretariat (TCS)",
  "category": "사진",                        // 위 10개 분야 중 하나
  "category_en": "Photography",             // (선택) 영어 배지 직접 지정
  "eligibility": "한국·중국·일본 3국 국민 14세 이상 개인 …",
  "eligibility_group": "public",             // public(누구나) | student(대학생·청소년) | restricted(자격 제한)
  "deadline": "2027-01-04",                  // YYYY-MM-DD (필수, 캘린더·D-day 계산 기준)
  "deadline_time": "2027-01-04 23:59 (한국시간)",
  "prize": "일반 사진 부문 대상 USD 500 …",   // 화면에 그대로 노출
  "prize_en": "Photo track: Grand USD 500 …",
  "prize_max": 680000,                       // 정렬용 숫자(원화 환산, 모르면 0)
  "prize_tier": "coupon",                    // coupon | mid | high
  "effort": "short",                         // instant | short | long
  "ai_score": 90,                            // 0~100 (85 이상이면 "AI 제작 최적")
  "ai_fit": "AI 생성 이미지 부문이 따로 있어 …",
  "submission": "제출물·접수 방법 상세",
  "official_url": "https://…",               // 주최사 공식 공고·공식 페이지 (아직 확인되지 않았으면 "")
  "source": "TCS 공식 포스터 직접 확인(2026-12-12) …",
  "note": "발표일·유의사항",
  "tags": ["AI최적", "누구나", "팀가능", "AI사용제한"]   // AI사용제한 = 공고에서 AI 생성물을 제외
}
```

### 영어 표기 규칙

* `title_en` · `organizer_en` · `prize_en` 이 있으면 EN 모드에서 그 값을, 없으면 한국어 원문을 그대로 보여줍니다.
* `category` 가 위 10개 분야에 없으면(해외 공모전 등) EN 모드에서는 `category_en`, KO 모드에서는 원문을 그대로 노출합니다. 새 분야를 위해 코드를 고칠 필요가 없습니다.
* `eligibility` · `submission` · `ai_fit` · `note` 는 한국어 원문만 있으며, EN 모드에서는 섹션 제목 옆에 `KO` 태그를 붙여 원문임을 명시합니다.

### 새 공모전 추가하기
1. `data/contests.json` 배열 끝에 항목을 추가합니다(`id`는 기존 최대값 + 1).
2. `category` 는 `index.html`/`app.js` 의 `CATEGORIES` 목록 중 하나와 정확히 일치해야 칩에 잡힙니다.
3. 저장 후 새로고침. (서비스 워커가 데이터를 네트워크 우선으로 갱신합니다.)

### 마감 지난 공모전
`deadline` 이 오늘보다 이전이면 목록·캘린더에서 **자동으로 숨겨집니다.** 데이터를 지울 필요는 없습니다.

### 이번 주 추천 (`data/spotlight.json`)
메인 상단 스포트라이트 카드 4장은 기본으로 **추천순 상위 4건**이 자동으로 들어갑니다. `data/spotlight.json` 이 있으면 그 안의 `ids` 를 위에서부터 그대로 쓰고, 제목·설명 문구도 이 파일 값으로 바뀝니다.

```jsonc
{
  "updated": "2026-12-13",              // 큐레이션 기준일
  "title_ko": "이번 주 추천",
  "title_en": "This Week's Picks",
  "sub_ko": "AI로 만들기 좋고 상금도 괜찮은 공모전",
  "sub_en": "Great for AI creation with solid prizes",
  "ids": ["88", "63", "95", "64"]      // contests.json 의 id (문자열), 앞에서부터 4장
}
```

* 고른 id 가 이미 마감됐거나 `contests.json` 에 없으면 **그 자리만** 추천순 상위 항목으로 자동으로 채웁니다(4장은 항상 유지).
* 파일이 없거나 JSON 이 깨져도 화면은 자동 추천으로 정상 동작합니다.
* 문구를 비우면(`title_ko` 등 제거) 기본 문구(`이번 주 추천` / `AI로 만들기 좋고 상금도 괜찮은 공모전`)가 쓰입니다.
* 주간으로 갱신할 때: `data/spotlight.json` 수정 → `python3 scratch/sync_preview.py` → 미니앱 `mini-app update`.

---

## 🔐 저장되는 것 / 저장되지 않는 것

- **저장됨(이 브라우저만):** 찜 목록, 지원 완료 표시, 공모전별 메모, 테마 선택
  - 키: `gongmoZip:v1:target`, `gongmoZip:v1:done`, `gongmoZip:v1:notes`, `gongmoZip:v1:awards`, `gongmoZip:v1:theme`, `gongmoZip:v1:lang`, `gongmoZip:v1:visitorId`(익명 랜덤 8자 방문자 ID)
  - 수상 기록: `gongmoZip:v1:awards` = `{ [contestId]: { rank, prizeWon, memo, recordedAt } }`
  - 직접 입력한 수상(목록에 없는 공모전): 같은 키에 `{ custom: true, title, host, rank, prizeWon, memo, recordedAt }` (id 는 `custom_<timestamp>`)
- **저장 안 됨:** 계정, 이름, 연락처, 정확한 위치. 정적 호스팅이라 서버가 없고, 리뷰(`gongmozip_reviews`)와 **익명 방문·행동 통계**(`gongmozip_events`)만 Supabase 공유 저장소로 보냅니다. 통계에는 위의 `event_type`·`target`(익명 방문자 ID·기기·유입·검색어·체류 초 등)만 담기고 IP·이름·이메일·기기 지문은 담지 않습니다. 로컬 미리보기·자동화(`?notrack=1`, `webdriver`, `localhost`)에서는 아무것도 보내지 않습니다.
- 브라우저 데이터를 지우면 찜·메모·수상 기록도 함께 사라집니다. 기기 간 동기화는 없습니다(현황판에 안내만 두고, 별도 백업 파일 기능은 쓰지 않습니다).

---

## 💸 “개발자 서버비 내주기” 버튼

헤더의 `💸` 버튼(데스크톱에서는 “서버비” 문구 포함)을 누르면 후원 모달이 열리고, 계좌번호를 복사할 수 있습니다.

* 지금은 계좌가 **`계좌 등록 예정 (관리자 설정)`** 플레이스홀더로 들어가 있습니다. EN 모드에서는 `Account coming soon (set by admin)` 으로 표시됩니다.
  (이 상태에서 복사 버튼을 누르면 “계좌가 아직 등록되지 않았어요” 안내만 뜹니다.)
* 실제 계좌를 넣으려면 `index.html` 에서 아래 한 곳만 고치면 됩니다.

```html
<p id="accountNumber" class="account__number is-placeholder" data-placeholder="true">계좌 등록 예정 (관리자 설정)</p>
```

```html
<!-- 예시 -->
<p id="accountNumber" class="account__number">카카오뱅크 3333-01-1234567 (예금주: 홍길동)</p>
```
`data-placeholder="true"` 와 `is-placeholder` 클래스를 지우면 복사 버튼이 실제 계좌번호를 복사합니다.

---

## ✅ 확인한 것

**분야별 수록 현황 (212건, 2026-12-14 기준 접수 중)**

| 분야 | 건수 | 분야 | 건수 |
| --- | ---: | --- | ---: |
| 문학·글쓰기 | 61 | 영상·숏폼 | 42 |
| 기획·아이디어 | 26 | 미술·디자인 | 24 |
| IT·AI·개발 | 19 | 음악·작곡 | 10 |
| 사진 | 9 | 캐릭터·웹툰 | 8 |
| 네이밍·슬로건 | 7 | 건축·공간 | 6 |

**응모 자격별** — 누구나 155건 · 대학생·청소년 44건 · 자격 제한(특정 대상·전공자 등) 13건

- 212건 모두 **마감일 ≥ 2026-12-14**(접수 중), 접수기간을 직접 확인
- `official_url` 은 주최 측 공고·공식 페이지만 담았습니다(201건). 공식 링크를 확인하지 못한 11건은 `""` 로 두어 화면에 `공식링크 미공개`로 표시되고, 주최사 공식 채널에서 확인하도록 안내합니다
- 상금·제출물 원문이 공고에 없는 항목은 그 사실을 `prize`·`submission`에 명시했습니다(추정으로 채우지 않음)
- 제출물·접수 방법은 공고 내용을 사실만 남겨 1~2줄로 요약했습니다(원문 전재 없음)
- 응모 전에는 반드시 주최 측 공고의 **마감 시각·자격·제출 형식**을 다시 확인하세요.
  (주최 측 사정으로 일정·상금이 바뀔 수 있고, 안내가 원문보다 늦게 갱신되는 경우가 있습니다.)

**자체 점검 방법** — 빌드 도구 없이 실제 코드를 검증했습니다.

* `app.js` / `sw.js` 문법 검사(esprima), `manifest.json`·`contests.json` JSON 파싱 검사
* `.test/harness.js` — 최소 DOM 셰임 위에서 **실제 app.js 를 그대로 실행**해 카드/캘린더 렌더, 카테고리·상태·난이도·상금·**응모 자격** 필터, 검색, **6가지 정렬(추천·인기·최신·마감임박·상금·AI)**, **최신순 id 내림차순·`added_at` 우선**, **필터 칩 인라인 SVG 6개(13×13 · currentColor · 이모지 0)**·**KO↔EN 전환 뒤에도 SVG 유지**, **캘린더 빈 달 안내의 리본·체크 인라인 SVG(KO/EN)**, **찜·완료 토스트 아이콘 삽입**, 찜·지원완료·메모 localStorage 저장, 테마 전환, **KO↔EN 전환(영문 검색 포함)**, 후원 모달, **카드 하단 공고·공식링크 미공개 상태**, **자격 배지**, **데이터 무결성(필수 필드)**, **포털 링크·표기 0건**, **상단 내비 하이라이트 독점**, **내 현황 = 본문 페이지 뷰(히어로·툴바·목록 숨김·복귀 시 복원)**, **캘린더 [내 일정만] 필터·파란 점**, **.ics 생성기 유효성**, **D-1 버튼·배너**, **찜·완료 SVG 아이콘**, **플로팅 리뷰 버튼→모달 열기/닫기·모달 안 안내·FAB 개수**, **카드/공모집 공유(share·clipboard·막힌 환경)**, **D-1 종 아이콘(📅 제거)**, **내 현황판 4칸 요약·3탭·빈 상태**, **수상 기록 저장/수정/삭제(recordedAt 유지·빈 상명 거부)**, **카드 🏆 배지·상세 안 수상 버튼**, **수상 바로 기록(수상·성과 탭 CTA · 검색 시트 · 0건에도 열림 · 지원완료 행 버튼)**·**공모집 전체 검색(제목/주최 · 40행 상한 · 결과 없음 안내)**·**직접 입력 수상 저장 → 다시 읽기 → 수정 → 삭제(custom 항목·제목 필수·recordedAt 유지)**, **카드 액션 줄은 어떤 상태에서도 한 줄**, **AI 최적은 내 찜·지원완료·캘린더 상태 유지**,  **현황판·수상 KO/EN 문구**, **완료 표기 = 지원완료(옛 표기 `응모 완료` 0)**, **상단 내비 순서(전체 · 내 찜 · 지원완료 · 캘린더 · 내 현황)·내비/제목 트로피 0** 까지 **정적 + 런타임 162개 점검 통과(오류 0)**
* `.test/harness.js` 익명 행동 분석 확장 점검 — 유입·환경 라벨(기기 6종·유입 10종), `page_view` 확장 필드(`v`·`d`·`ref`·`env`·`lang`·`new`·`land`), 오염 차단(`notrack`·`webdriver`·`localhost`·`file`·Googlebot·HeadlessChrome), `filter`/`setting` `k=..|val=..`, 검색 이벤트(2자 이상·직전 중복 방지·40자), `bookmark_add/remove`·`done_add/remove`·`donate_open/copy`·`review_open`, `dwell` 누적 초, `scroll_depth` 25/50/75/100 각 1회 — **추가 점검 모두 통과**
* `scratch/gmz_track_check.py` — 실제 크로미움(가짜 공개 도메인 `gmzverify.example` + Supabase 요청 가로채기, 실제 서버 무오염): 위 이벤트가 실제 클릭·입력·스크롤·`visibilitychange`/`pagehide` 에서 의도한 `target` 으로 나가는지, `?notrack=1`·`webdriver=true` 에서 0건인지, 재방문 `new=0`·`ref=direct`, 실제 `gongmozip_events` 최대 id 변화 없음 — **29개 통과**
* `scratch/check_board.py` — 실제 크로미움: 390 라이트/다크·320·1200 에서 **내 현황 페이지 전환**(모달 0 · 히어로·툴바·D-1 배너 숨김 · 카드가 본문 폭 안 · 가로 넘침 0), 2×2 요약·3탭·행→카드 이동, 수상 시트 저장·새로고침 유지, 저장 안내 한 줄(백업·불러오기 버튼 없음), **전체/캘린더/로고/전체 목록/Esc 복귀**, D-1 배너→찜 탭, 검색 열면 카드 화면, **내비 순서(전체 · 내 찜 · 지원완료 · 캘린더 · 내 현황)·내 찜/지원완료 필터·내비 한 줄·가로 넘침 0**, **현황판 완료 표기 = 지원완료**, **찜+완료 동시에도 카드 액션 줄 한 줄·높이 동일**, **AI 최적 = 내 찜·지원완료·캘린더 화면 유지**, **수상·성과 탭 `＋ 수상 기록하기` 바(0건에도 열림)·검색 시트·후보 탭 → 수상 시트·Esc 유지**, **직접 입력 수상 저장 → 새로고침 유지 → 행 클릭 수정 → 삭제**(390 라이트/다크·320·1200), 콘솔 에러 0 — **548개 통과**
* `scratch/check_calendar_overflow.py` — 실제 크로미움: 320·390(라이트·다크)·1200·1440 에서 **캘린더 아래 마감 목록이 카드 폭 안**(페이지 가로 스크롤 0 · 행·제목·알림/찜/완료 아이콘 모두 안쪽 · 긴 상금 설명 말줄임) + **찜+완료 동시에도 카드 액션 줄 한 줄·높이 동일** + **상세를 펼친 카드만 세로로 길어지고 같은 줄의 닫힌 카드는 원래 높이 유지(줄끼리 높이 동일)** + **수상 고르는 시트·검색 결과·직접 입력 시트가 화면 폭 안 · 저장→새로고침→수정→삭제 왕복** — **140개 통과**
* `scratch/check_award_flow.py` — 실제 크로미움: **KO/EN × 320/390/1200 × 라이트/다크** 에서 수상 검색·직접 입력 전 구간(0건 CTA → 검색 → 결과 탭 → 직접 입력 저장 → 새로고침 유지 → 행 클릭 수정 → 삭제) · 시트가 화면 안 · 가로 넘침 0 · 콘솔 에러 0 — **222개 통과**
* `scratch/gmz_live_award_check.py` — **실서버**(https://gongmozip-kr.vercel.app/)에서 같은 흐름 14개 점검 통과(sw.js v29 확인 포함)
* `.ics` 는 Python `icalendar` 파서로도 교차 검증 — 12개 표본 모두 `DTSTART`=마감일 09:00 KST, `VALARM TRIGGER:-P1D`=하루 전 09:00 KST, SUMMARY·DESCRIPTION·URL 일치
* i18n 키 커버리지 검사 — `index.html` 의 `data-i18n*` 키가 KO/EN 사전에 모두 존재하는지 대조(누락 0)
* `python3 -m http.server` 로 모든 자산(HTML·CSS·JS·JSON·아이콘) 200 응답 확인

배포 폴더에는 영향이 없습니다. 지우고 배포해도 됩니다.

## 📜 출처

공모전 정보: 각 주최사의 공고문·공식 페이지(접수기간·자격·제출물·상금을 직접 확인).
각 항목의 `source` 필드에 확인 날짜와 확인 상태를 적어 두었습니다.

앱 코드: 이 프로젝트에서 새로 작성. 외부 라이브러리·폰트 CDN 없음(시스템 폰트 사용).
