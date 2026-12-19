# 모아보드(MOA BOARD) 수업 방식 배포 체크리스트

> **진행 규칙**
> - 브라우저는 Aside(내장 브라우저)를 사용한다.
> - 완료한 항목은 `[x]`로 체크하고, 추가 작업이 생기면 체크리스트에 바로 반영한다.
> - 사용자가 직접 해야 하는 작업(로그인·승인·가입·결제 등)은 **`[사용자]`**로 표시하고, 해당 화면을 바로 열어 둔다.
> - **한 단계가 끝날 때마다 멈추고** 작업 내용과 결과를 확인한 뒤 다음 단계로 넘어간다.

---

## 0단계: 준비 점검 및 기본 결정

### 사전 준비 (완료 현황)
- [x] `moa-board` 프로젝트 로컬 폴더 준비 (`e:\Exelsior\projects\web-app\moa-board`)
- [x] Windows 필수 도구 확인 및 설치 (`git`, `gh`, `node`, `npm`, `wrangler`)
- [x] 주요 사이트 로그인 확인: GitHub (`mckim83`), Supabase (`mckim83's Org`), Microsoft Clarity, Google Search Console (`mckim83@gmail.com`)
- [x] `[사용자]` Cloudflare (`https://dash.cloudflare.com`) 로그인 완료 (`Mckim83@gmail.com's Account`)

### 0단계 기본 결정 (확정 필요)
- [ ] `[사용자]` 아래 6가지 기본 설정 확정
  1. **보드 공개 범위**: 링크를 아는 사람은 로그인 없이 카드 작성 가능 *(기본값: 간단 공개)*
  2. **이메일 인증**: 수업 중 빠른 테스트를 위해 끄기 *(기본값: 끄기)*
  3. **Supabase 새 프로젝트 이름**: 예) `moa-board` 또는 `moa5` *(무료 프로젝트 2개 제한 시 기존 프로젝트 일시정지)*
  4. **GitHub 저장소 공개 여부**: 공개(Public) / 비공개(Private) *(현재 `mckim83/moa-board` 사용 여부 포함)*
  5. **연결할 내 도메인 / 서브도메인**: 보유 도메인 여부 확인 (없으면 `workers.dev`로 먼저 배포)
  6. **선택 단계 포함 여부**: Microsoft Clarity · Google 서치콘솔 등록 *(기본값: 포함)*

---

## 1단계: Supabase 연결 (플러그인 / MCP)

- [x] 1-1. Supabase 플러그인 설치 확인 (`supabase` 플러그인 설치됨)
- [x] 1-2. `[사용자]` Supabase 플러그인 로그인 (Sign in → 조직 선택 → Authorize)
- [x] 1-3. Supabase 연결 정상 동작 확인 (`mckim83's Org`, 기존 프로젝트 0개)

---

## 2단계: Supabase 백엔드 구축 (DB · 권한 · 스토리지)

- [x] 기존 프로젝트 정리(필요 시 일시정지) 후 서울 리전(`ap-northeast-2`)에 새 Supabase 프로젝트 생성 (`moa-board`, `iwakkshesndzhnnrxwbk`)
- [x] `boards` / `cards` 테이블 구조 및 RLS(행 단위 보안) 정책 설계 확인
- [x] 테이블, RLS 정책, 인덱스, Realtime 설정 적용 및 `supabase/schema.sql` 저장
- [x] Security / Performance Advisor 점검 및 권장 최적화 적용 (보안 경고 0건, 성능 경고 0건)
- [x] Storage에 `card-images` 버킷 생성 (Public, 1MB 제한, `image/jpeg`, 비로그인 업로드 정책)

---

## 3단계: 로그인 설정 · 앱 코드 연결 · 로컬 테스트

- [x] Supabase Authentication 설정 (`Confirm email` 끄기, `Redirect URLs`에 `http://localhost:8000/**` 추가)
- [x] 변경 전 기존 파일 백업 (`_backup/before-step5/`)
- [x] `app.js` 및 HTML 4개 파일(`index.html`, `login.html`, `dashboard.html`, `board.html`)을 Supabase 연동 코드로 전환 (비밀 키 미노출·문법 점검 완료)
- [x] 로컬 서버(`http://localhost:8000`) 실행 후 테스트
  - [x] `[사용자]` `http://localhost:8000/login.html`에서 테스트 계정 직접 회원가입 (`mckim83@gmail.com`)
  - [x] 보드 생성 → 사진/글 카드 작성(`card-images` 업로드) → 실시간 연결(`실시간 연결됨`) → 보드 주인 삭제 → 콘솔 오류 0건 확인

---

## 4단계: GitHub 업로드 · Cloudflare 도메인 구매 · Workers 배포

- [x] 앱 파일 6개만 `public/` 폴더로 정리하고 배포 설정 파일(`wrangler.jsonc`, `.gitignore`) 구성
- [x] Git 커밋 및 GitHub 저장소에 푸시 (`mckim83/moa-board` `main`, 커밋 `e4df6f6`)
- [x] `[사용자]` Cloudflare 로그인 및 도메인 구매 (`exelsior-kim.com`)
- [x] Cloudflare Workers + GitHub 연동 및 첫 배포 실행 (`https://moa-board.mckim83.workers.dev/`)
  - [x] `[사용자]` GitHub-Cloudflare 연동 시 본인 확인(Confirm access)
- [x] 서브도메인 결정 및 Cloudflare Workers에 내 도메인(`https://moa.exelsior-kim.com/`) 연결 + HTTPS 확인 (`git push` 자동 빌드 `#ae0b5446` 성공 포함)

---

## 5단계: 실제 주소 연동 · 실시간/사진 검증 · 자동 배포 확인

- [x] Supabase `URL Configuration`에서 `Site URL`을 실제 배포 주소(`https://moa.exelsior-kim.com`)로 변경, `Redirect URLs`에 `https://moa.exelsior-kim.com/**` 추가 (`http://localhost:8000/**` 유지)
- [x] `[사용자]` 실제 배포 주소 로그인 화면에서 직접 로그인 및 검증 완료
- [x] 실제 배포 주소에서 공유 링크 접속 → 사진·글 카드 실시간 반영 및 주인 삭제 권한 검증 완료
- [x] `public/` 수정 후 `git push`로 Cloudflare 자동 재배포 동작 확인 (`#ae0b5446`)

---

## 6단계: 공개 전 점검 · 방문 분석 · 검색 등록 · 최종 확인

- [x] 공개 전 보안 점검 (비밀 키 노출 0건, RLS 활성화, `textContent` 안전 렌더링, `cards.image_url` 버킷 URL 제한, 회원가입 개인정보 안내 문구 `signup-note` 추가)
- [x] Microsoft Clarity 프로젝트 생성 (`zvf89tuvwz`) 및 추적 코드·안내 문구 삽입 완료
  - [x] `[사용자]` 추적 차단이 없는 일반 브라우저로 `https://moa.exelsior-kim.com` 접속 → Clarity **"1명의 사용자가 온라인 상태입니다"** 수집 확인 완료
- [ ] Google 서치콘솔 등록 (`URL 접두어` 방식, `google-site-verification` 메타 태그 추가 및 소유권 확인)
- [ ] 전체 서비스 최종 점검 (배포 주소, GitHub, Cloudflare, Supabase, Clarity, 서치콘솔)
- [ ] DB 들여다보기 (Table Editor `cards`, Storage `card-images`, 네트워크/WebSocket 흐름 확인)
