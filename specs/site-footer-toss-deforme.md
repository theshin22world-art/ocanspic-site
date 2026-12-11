# [명세] 오캔스픽 홈페이지 하단 푸터 토스페이먼츠형 데포르메 (PC · 모바일 공통)

## 1. 목적 및 대상 파일
- **대상 파일**:
  1. `C:\Users\user\Desktop\New opic\ocanspic-site-repo\index.html`
  2. `C:\Users\user\Desktop\New opic\ocanspic-site-repo\textbook.html`
  (완료 후 미러 저장소 `C:\Users\user\Desktop\opic\ocanspic-site-repo\` 에도 동일 동기화)
- **해결 과제**:
  - 기존 `footer.foot`은 본문 링크 `15px`, 사업자 정보 `14px`(`line-height: 1.95`)에 모바일에서 모든 `span`이 `display: block` 한 줄씩 쪼개져 글씨가 지나치게 크고 세로로 길고 조잡해 보임.
  - 오캔스픽이 현재 보유한 실제 요소만 사용하여 토스페이먼츠 공식 푸터의 정돈된 섹션 위계 · 소형 고정 `px` 타이포그래피 · 파이프(`|`) 구분 미세 사업자 표기 · 기본약관 접기/펼치기 · 무채색 원형 채널 아이콘 구조로 PC와 모바일 모두 깔끔하게 개편한다.

## 2. 절대 헌법 준수 사항
1. **명시적 `px` 하드락**: 푸터 내부 모든 글자 크기와 여백에 `rem`, `em`, `vw`, `cqw`, `clamp()` 사용 금지. 아래 지정된 명시적 `px` 값만 사용.
2. **4대 금지 기호 봉인**: 이모지, 엠대시(줄표), 텍스트 화살표(반드시 순수 SVG chevron 사용), 꺾쇠 문자 일절 사용 금지.
3. **cleanUrls 준수**: 내부 링크에 `.html` 확장자를 절대 붙이지 않는다 (`terms`, `privacy`, `textbook`, `delete-account`).
4. **기존 보유 요소만 사용**: 존재하지 않는 허위 전화번호·SNS(인스타그램/네이버 블로그 등 미보유 링크)·운영시간을 임의로 지어내지 않고, 현재 홈페이지에 실제로 존재하는 연락처·약관·서비스·카카오 채널(`data-pf-link`, `https://pf.kakao.com/_FJPxeX`)·`vibivi.co.kr`·`Engroom`만 배치한다.

## 3. 구조 및 레이아웃 명세 (`<footer class="foot" id="siteFoot">`)

### 3-1. 상단 그룹 영역 (`.ft-groups`)
- **PC (`>= 760px`)**: `display: flex; gap: 80px; align-items: flex-start;`
- **모바일 (`<= 759px`)**: `display: flex; flex-direction: column; gap: 24px;`
- **그룹 1 : `고객센터`**
  - 제목 `h3.ft-h`: `고객센터` (`13.5px` PC / `13px` 모바일, `font-weight: 700`, `color: #333D4B`, `margin: 0 0 10px`)
  - 목록 `ul.ft-ul` (`13px` PC / `12.5px` 모바일, `color: #6B7684`, `line-height: 1.55`, 항목 간 `gap: 7px`):
    - `전화: 010-7107-0246` (`<a href="tel:010-7107-0246">전화: 010-7107-0246</a>`)
    - `이메일: wichonl@vibivi.co.kr` (`<a href="mailto:wichonl@vibivi.co.kr">이메일: wichonl@vibivi.co.kr</a>`)
    - `<a data-pf-link href="https://pf.kakao.com/_FJPxeX" target="_blank" rel="noopener">1:1 카카오톡 채널 상담</a>`
    - `<a href="mailto:wichonl@vibivi.co.kr">이메일 문의하기</a>`
- **그룹 2 : `서비스`**
  - 제목 `h3.ft-h`: `서비스`
  - 목록 `ul.ft-ul`:
    - `index.html`에서는 `<a href="textbook">오캔오픽 2주스퍼트 교재구성</a>`, `textbook.html`에서는 `<a href="/">오캔스픽 홈</a>`
    - `index.html`에서는 `<a href="#launch">앱 · PC 프로그램 다운로드</a>`, `textbook.html`에서는 `<a href="/#launch">앱 · PC 프로그램 다운로드</a>`
    - `<a href="https://www.vibivi.co.kr/engroom" target="_blank" rel="noopener">영어 일기 앱 Engroom</a>`
    - `<a href="https://www.vibivi.co.kr/" target="_blank" rel="noopener">ViBiVi Science Lab</a>`

### 3-2. 저작권 및 미세 사업자 정보 영역 (`.ft-corp`)
- 상단 여백: PC `margin-top: 34px; padding-top: 28px; border-top: 1px solid #F2F4F6;` / 모바일 `margin-top: 28px;` (토스페이먼츠 모바일 레퍼런스처럼 모바일은 과한 가로선 없이 여백으로 정갈하게 분리)
- **저작권 타이틀 (`p.ft-copy`)**:
  - 문구: `Copyright © 2026 ViBiVi Science Lab. All Rights Reserved`
  - 스타일: `14px` PC / `13.5px` 모바일, `font-weight: 700`, `color: #333D4B`, `line-height: 1.45`, `margin: 0 0 10px`
- **사업자 정보 (`div.ft-biz`)**:
  - 스타일: `12px` PC / `11.5px` 모바일, `font-weight: 400`, `color: #8B95A1`, `line-height: 1.7`, `letter-spacing: -0.1px`, `word-break: keep-all`
  - 구분자 `<i class="ft-sep" aria-hidden="true">|</i>` (`font-style: normal; color: #D1D6DB; margin: 0 6px`)
  - 줄 구성 (모바일·PC 모두 자연스럽게 인라인 파이프로 흐르며, 옛날처럼 항목마다 강제 줄바꿈하지 않음):
    - 1줄(`p`): `사업자등록번호 : 321-47-00921` `|` `대표 : 전유진`
    - 2줄(`p`): `상호 : 바이비바이 사이언스랩 (ViBiVi Science Lab)` `|` `통신판매업신고번호 : 제2023-서울강남-03393호`
    - 3줄(`p`): `대표 이메일 : <a href="mailto:wichonl@vibivi.co.kr">wichonl@vibivi.co.kr</a>` `|` `대표 전화 : 010-7107-0246`
    - 4줄(`p`): `서울특별시 강남구 논현로75길 15, 5층 501호 (역삼동, 역삼동 수양빌딩)`

### 3-3. 기본약관 토글 영역 (`.ft-terms`)
- 상단 여백: `margin-top: 22px`
- 토글 헤더 버튼 (`button.ft-terms-btn`, 기본 `aria-expanded="true"` 펼침 상태):
  - 좌측 미니멀 SVG chevron (`12px x 12px`, `viewBox="0 0 12 12"`, `path d="M2.5 4.5 6 8l3.5-3.5"`, `stroke="#8B95A1"`, `stroke-width="1.6"`, 접힐 때 `transform: rotate(-90deg)` 전환) + 텍스트 `오캔스픽 기본약관` (`13px` PC / `12.5px` 모바일, `font-weight: 700`, `color: #333D4B`)
  - 클릭 시 하단 `.ft-terms-links`의 `hidden` 속성과 `aria-expanded` 토글
- 약관 링크 목록 (`.ft-terms-links`):
  - `margin-top: 10px; display: flex; flex-wrap: wrap; gap: 8px 20px; font-size: 12px` (모바일 `11.5px`), `color: #8B95A1`
  - `<a href="/terms">서비스 이용약관</a>` (`index.html`은 `href="terms"`, `textbook.html`은 `href="/terms"`)
  - `<a href="/privacy" class="em">개인정보 처리방침</a>` (`color: #4E5968; font-weight: 600` 강조)
  - `<a href="/delete-account">계정 및 데이터 삭제 안내</a>`

### 3-4. 하단 무채색 원형 채널 아이콘 (`.ft-channels`)
- 상단 여백: `margin-top: 20px; display: flex; align-items: center; gap: 10px`
- 버튼 규격: `width: 34px; height: 34px; border-radius: 50%; background: #B0B8C1; color: #FFFFFF; display: inline-flex; align-items: center; justify-content: center; transition: background-color .18s ease` (`hover` 시 `background: #8B95A1`), 테두리 `0`
  1. **카카오톡 채널** (`a[data-pf-link]`, `href="https://pf.kakao.com/_FJPxeX"`, `target="_blank"`, `rel="noopener"`, `aria-label="카카오톡 채널"`): 말풍선 안 `TALK` 벡터 아이콘 (토스페이먼츠 좌측 첫 원형 아이콘과 동일 결)
  2. **공식 이메일** (`a`, `href="mailto:wichonl@vibivi.co.kr"`, `aria-label="대표 이메일 문의"`): 미니멀 메일 봉투 SVG 아이콘
  3. **공식 웹사이트** (`a`, `href="https://www.vibivi.co.kr/"`, `target="_blank"`, `rel="noopener"`, `aria-label="ViBiVi Science Lab 공식 웹사이트"`): 미니멀 글로브 SVG 아이콘

### 3-5. 하단 플로팅 바(`#ocBar`) 간섭 차단 (`index.html`)
- `index.html` 1001~1003줄의 `#ocBar` `IntersectionObserver` 감시 대상에 `['f','siteFoot']`를 추가하고 `var on=!hide.p&&!hide.b&&!hide.f;`로 갱신하여, 모바일·PC에서 푸터(`#siteFoot`)가 화면에 들어오면 하단 고정 타이머 바가 자동으로 내려가 푸터를 가리지 않게 한다.
- `textbook.html`에서도 카카오 채널 URL 동기화 소형 스크립트(`window.OCAN_CONFIG.KAKAO_CHANNEL_URL` -> `[data-pf-link]`)를 연결한다.
