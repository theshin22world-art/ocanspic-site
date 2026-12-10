/* 오캔스픽 사이트 설정 — Supabase 프로젝트와 토스페이먼츠 키를 만든 뒤 채우세요 (공개 가능한 키만 여기에) */
window.OCAN_CONFIG = {
  SUPABASE_URL: 'https://foumovwrenrydfnutlpl.supabase.co',        // https://xxxx.supabase.co
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZvdW1vdndyZW5yeWRmbnV0bHBsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODkxMTU2NTQsImV4cCI6MjEwNDY5MTY1NH0.AJ89jl_v-PITF1I9pVm7uT7XjCHLUUKz_pTuQJwAMpQ',   // Supabase → Settings → API → anon public
  /* 2026-12-02 정리: TOSS_CLIENT_KEY · PLAN 은 어느 페이지도 읽지 않아 삭제 (토스 키 · 금액은 start.html 안에 있음) */
  BASE: 'https://www.ocanspic.com',
  NAVER_LOGIN: false,      // 네이버 로그인은 출시 후 추가 예정 (true 로 바꾸면 버튼 표시)
  CLARITY_ID: 'zhiy34vsli',          // Microsoft Clarity 프로젝트 ID (clarity.microsoft.com → 설정 → 설치 코드의 ID, 예: 'abcd1234ef'). 비워 두면 Clarity 를 불러오지 않음
  /* 광고 매체 전환 픽셀 (선택). 빈 문자열이면 tracker.js 가 아무 요청도 보내지 않습니다. 콘솔에서 ID 를 받으면 값만 채우세요 */
  NAVER_WCS_ID: '',        // 네이버 공통유입/전환 스크립트 계정 ID (wcs_add["wa"] 값, 예: s_1a2b3c4d5e)
  META_PIXEL_ID: '',       // 메타(인스타그램/페이스북) 픽셀 ID (숫자)
  GOOGLE_ADS_ID: '',       // 구글 애즈 AW-XXXXXXXXX 또는 GA4 G-XXXXXXXXX 태그 ID
  GOOGLE_CONV_LABEL: '',   // 구글 애즈 구매 전환 라벨 AW-XXXXXXXXX/YYYYYYYYYYY (GOOGLE_ADS_ID 도 함께 채워야 전환이 나갑니다)
  KAKAO_CHANNEL_URL: ''    // 카카오톡 플러스친구 채널 주소 (예: https://pf.kakao.com/_xxxx · 비워 두면 admin 통합 관제실 설정값을 자동 사용)
};