# portfolio

박재호 · 인사 · 총무 · 경영지원 — 포트폴리오와 개인 워크스페이스를 합친 웹 애플리케이션입니다.  
사이트: https://ekdnls123.github.io/portfolio/

빌드 도구나 프레임워크 없이 HTML · CSS · JavaScript 로만 만들었고, GitHub Pages 로 배포됩니다 (`main` 에 올리면 1~2분 뒤 반영).

## 페이지

| 파일 | 메뉴 | 내용 |
| --- | --- | --- |
| `index.html` | 홈 | 대시보드: 프로필 요약, 오늘 일정, 오늘 할 일, 최근 메모, 월간 캘린더, 경력·역량·자격증 요약 |
| `about.html` | 프로필 | 자기소개, 핵심 직무 역량, 실무 강점, 경력 요약, 자격증·교육, 기본 이력(학력), 연락하기 |
| `career.html` | 경력 | 경력 타임라인(담당 업무·주요 성과), 직무 영역 필터, 교육·프로젝트, 인쇄/PDF |
| `memo.html` | 메모 | 노트: 작성·자동 저장·삭제·검색·카테고리·고정·정렬·캘린더 날짜 연결 |
| `tasks.html` | 할 일 | 날짜별 할 일(예전 '하루 메모'): 사진 첨부, 이번 주 보기, 못 한 일 옮기기, 검색, 백업 |
| `calendar.html` | 캘린더 | 월·연 보기, 일정 추가·수정·삭제, 날짜별 일정·할 일·메모, 지출 기록·그래프, 백업 |
| `settings.html` | 설정 | 라이트/다크/시스템 테마, 움직임 줄이기, 기본값, 단축키, 전체 백업·복원 |
| `calendar-spend.html` | – | 예전 주소 → `calendar.html?view=exp` 로 이동 |

예전 `memo.html?date=…`, `memo.html?view=week` 주소는 자동으로 `tasks.html` 로 이동합니다.

## 폴더 구조

```
assets/
  css/app.css        디자인 시스템(색상 변수·컴포넌트·레이아웃·애니메이션)
  css/pages.css      홈·프로필·경력·설정
  css/memo.css · tasks.css · calendar.css
  js/theme.js        화면이 그려지기 전에 테마 적용(깜빡임 방지)
  js/app.js          공통: 사이드바·헤더·모바일 내비, 저장소, 토스트·모달·확인창, 명령 팔레트, 단축키
  js/profile.js      포트폴리오 콘텐츠(이력서 기준) — 경력·자격증 수정은 이 파일만
  js/schedule.js     기본 일정·할 일(누가 열어도 보이는 내용) — 일정 추가는 이 파일
  js/holidays.js     공휴일
  js/pages/*.js      페이지별 기능
```

## 단축키

| 키 | 동작 |
| --- | --- |
| Ctrl/⌘ + K | 명령 팔레트 (페이지 이동, 메모·일정 검색, 명령) |
| Ctrl/⌘ + M | 새 메모 |
| Ctrl/⌘ + / | 단축키 안내 |
| Ctrl/⌘ + D | 다크 모드 전환 |
| Esc | 창·팝업 닫기 |

입력창에 글을 쓰는 중에는 Ctrl/⌘+K 와 Esc 만 동작합니다.

## 데이터 저장

모든 내용은 **사용하는 기기의 브라우저(localStorage)** 에만 저장되고 서버로 보내지 않습니다. 다른 기기로 옮기려면 설정 → 전체 백업을 쓰세요.

| 저장 키 | 내용 |
| --- | --- |
| `notes:v1` | 메모 |
| `memo:YYYY-MM-DD` | 그날 할 일 (예전 하루 메모와 같은 형식) |
| `ncal-events`, `ncal-hidden` | 일정, 숨긴 분류 |
| `ncal-spend-expenses` | 지출 |
| `ncal-theme` | 테마 (`light` / `dark` / `system`) |
| `app-settings` | 설정 |
