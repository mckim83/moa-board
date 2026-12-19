# 모아보드(MOA BOARD) SEO · NEO · GEO 검색 최적화 전략

대상 도메인: **https://moa.exelsior-kim.com/**

---

## 1. 핵심 원칙: 무엇을 노출하고, 무엇을 숨길까?

모아보드는 **랜딩 페이지(소개)**와 **실제 참여 보드(사용자 데이터)**가 함께 있는 웹앱입니다.
검색 노출과 개인정보 보호를 동시에 지키기 위해 페이지를 명확히 분리합니다.

| 페이지 | 검색 노출 정책 | 이유 |
|---|---|---|
| `/` (`index.html`) | ✅ **`index, follow`** (적극 노출) | 서비스 소개, 키워드, AI 인용 대상 |
| `/login.html`, `/dashboard.html` | 🚫 **`noindex, nofollow`** | 로그인·관리 화면은 검색 결과에 불필요 |
| `/board.html?id=...` | 🚫 **`noindex, nofollow`** | 수업·회의 참여자의 이름·소감·사진이 검색엔진에 무분별하게 노출되는 것을 방지 |

---

## 2. 영역별 최적화 전략

### ① SEO (Google 중심 검색엔진 최적화)
- **메타 태그 정비**: 명확한 `<title>`, `<meta name="description">`, `<link rel="canonical" href="https://moa.exelsior-kim.com/">`
- **크롤링 & 인덱싱 인프라**:
  - `public/robots.txt`: 검색봇 접근 규칙 및 `Sitemap` 위치 명시
  - `public/sitemap.xml`: 대표 URL(`https://moa.exelsior-kim.com/`)과 최종 수정일(`lastmod`) 제공
- **소셜 공유 최적화 (Open Graph / Twitter Card)**: 카카오톡·슬랙·X 공유 시 제목·설명·사이트명이 깔끔하게 표시
- **성능 & HTTPS**: Cloudflare Workers 엣지 배포 + 자동 HTTPS + 경량 정적 HTML/CSS/JS로 Core Web Vitals 우수
- **등록 절차**: Google Search Console에 `URL 접두어`(`https://moa.exelsior-kim.com/`) 등록 → `google-site-verification` 메타 태그 검증 → `sitemap.xml` 제출

### ② NEO (Naver Engine Optimization — 네이버 검색 최적화)
- **네이버 크롤러(`Yeti`) 명시적 허용**: `robots.txt`에 `User-agent: Yeti` 규칙을 명시해 수집 누락 방지
- **한국어 중심 키워드 & OG 태그**: 네이버 웹문서/사이트 검색은 `<title>`, `<meta name="description">`, `og:title`, `og:description`, 본문 `<h1>`/`<h2>` 일치도를 중시함
  - 핵심 타겟 키워드: `모아보드`, `실시간 카드 보드`, `수업 의견 모으기`, `링크 공유 보드`, `비로그인 참여 보드`
- **등록 절차**: [네이버 서치어드바이저](https://searchadvisor.naver.com/) → 웹마스터 도구에 `https://moa.exelsior-kim.com` 등록 → `naver-site-verification` 메타 태그 검증 → `sitemap.xml` 제출 및 웹페이지 수집 요청

### ③ GEO (Generative Engine Optimization — AI 검색 최적화)
ChatGPT Search, Perplexity, Google AI Overview, Gemini 등 생성형 AI 검색엔진이 모아보드를 정확히 이해하고 추천·인용하도록 설계합니다.
- **구조화 데이터 (JSON-LD `WebApplication`)**: 서비스명, 설명, 무료 여부(`price: 0`), 카테고리, 지원 언어(`ko`), URL을 기계가 바로 읽을 수 있는 Schema.org JSON-LD로 삽입
- **`public/llms.txt` 제공**: LLM·AI 크롤러가 사이트의 목적, 주요 기능, 사용 방법, 개인정보 처리 원칙을 한 번에 파악할 수 있는 표준 마크다운 요약 파일 배치
- **명확한 정의형 문장**: 랜딩 페이지 상단과 `llms.txt`에 "모아보드는 링크 하나로 가입 없이 실시간 카드를 붙이는 웹앱"이라는 명확한 사실 기반 설명 제공

---

## 3. 실행 체크리스트

- [x] `public/robots.txt` 생성 (Googlebot / Naver `Yeti` 허용, `board.html`·`login.html`·`dashboard.html` 차단, `Sitemap` 명시)
- [x] `public/sitemap.xml` 생성 (`https://moa.exelsior-kim.com/`)
- [x] `public/llms.txt` 생성 (AI 검색엔진용 GEO 요약 문서)
- [x] `public/index.html`에 `canonical`, Open Graph, Twitter Card, Schema.org `WebApplication` JSON-LD 추가
- [x] `public/login.html`, `public/dashboard.html`, `public/board.html`에 `noindex, nofollow` 추가
- [ ] Google Search Console 소유권 확인 (`google-site-verification`) 및 `sitemap.xml` 제출
- [ ] (선택) 네이버 서치어드바이저 소유권 확인 (`naver-site-verification`) 및 `sitemap.xml` 제출
