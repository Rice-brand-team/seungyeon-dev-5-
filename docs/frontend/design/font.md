---
doc_id: bapjallal-webfont-reference
doc_role: webfont-cdn-and-fontface-reference
version: "1.0.0"
lang: ko
cache_policy: static-prefix-first
source_of_truth: docs/frontend/design/bapjallal.md
---
<!-- AI Prompt Cache Prefix: 이 블록과 아래 문서 원문은 정적 웹폰트 프리픽스입니다. 상단을 수정하지 말고 파트별 임시 지시는 프롬프트 뒤에 추가하세요. -->

# font.md — 밥잘알 웹폰트 선언 모음

## 1. Cafe24Surround (메인 로고 전용)

```css
@font-face {
  font-family: 'Cafe24Surround';
  src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2105_2@1.0/Cafe24Ssurround.woff') format('woff');
  font-weight: normal;
  font-style: normal;
  font-display: swap;
}
```

## 2. SweetVariable (기본 UI · 제목 · 본문)

```css
@font-face {
  font-family: 'SweetVariable';
  src: url('https://cdn.jsdelivr.net/gh/Project-Noonnu/2611030107@font-variable-1150/variable-1150/SUITE-Variable.woff2') format('woff2');
  font-weight: 300 900;
  font-style: normal;
  font-display: swap;
}
```

## 3. Material Symbols Rounded (아이콘 폰트)

```html
<link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,400..600,0..1,0&display=swap"
/>
```

## 4. SchoolSafeMicrocosm (학교안심 소우주)

```css
@font-face {
    font-family: 'SchoolSafeMicrocosm';
    src: url('https://cdn.jsdelivr.net/gh/Project-Noonnu/2611271113@hakgyoansimsowoojuttf-thin/hakgyoansimsowoojuttf-thin/HakgyoansimSowooju-Thin.woff2') format('woff2');
    font-weight: 100;
    font-display: swap;
}

@font-face {
    font-family: 'SchoolSafeMicrocosm';
    src: url('https://cdn.jsdelivr.net/gh/Project-Noonnu/2611271113@hakgyoansimsowoojuttf-thin/hakgyoansimsowoojuttf-thin/HakgyoansimSowooju-ExtraLight.woff2') format('woff2');
    font-weight: 200;
    font-display: swap;
}

@font-face {
    font-family: 'SchoolSafeMicrocosm';
    src: url('https://cdn.jsdelivr.net/gh/Project-Noonnu/2611271113@hakgyoansimsowoojuttf-thin/hakgyoansimsowoojuttf-thin/HakgyoansimSowooju-Light.woff2') format('woff2');
    font-weight: 300;
    font-display: swap;
}

@font-face {
    font-family: 'SchoolSafeMicrocosm';
    src: url('https://cdn.jsdelivr.net/gh/Project-Noonnu/2611271113@hakgyoansimsowoojuttf-thin/hakgyoansimsowoojuttf-thin/HakgyoansimSowooju-Regular.woff2') format('woff2');
    font-weight: 400;
    font-display: swap;
}

@font-face {
    font-family: 'SchoolSafeMicrocosm';
    src: url('https://cdn.jsdelivr.net/gh/Project-Noonnu/2611271113@hakgyoansimsowoojuttf-thin/hakgyoansimsowoojuttf-thin/HakgyoansimSowooju-Medium.woff2') format('woff2');
    font-weight: 500;
    font-display: swap;
}

@font-face {
    font-family: 'SchoolSafeMicrocosm';
    src: url('https://cdn.jsdelivr.net/gh/Project-Noonnu/2611271113@hakgyoansimsowoojuttf-thin/hakgyoansimsowoojuttf-thin/HakgyoansimSowooju-SemiBold.woff2') format('woff2');
    font-weight: 600;
    font-display: swap;
}

@font-face {
    font-family: 'SchoolSafeMicrocosm';
    src: url('https://cdn.jsdelivr.net/gh/Project-Noonnu/2611271113@hakgyoansimsowoojuttf-thin/hakgyoansimsowoojuttf-thin/HakgyoansimSowooju-Bold.woff2') format('woff2');
    font-weight: 700;
    font-display: swap;
}

@font-face {
    font-family: 'SchoolSafeMicrocosm';
    src: url('https://cdn.jsdelivr.net/gh/Project-Noonnu/2611271113@hakgyoansimsowoojuttf-thin/hakgyoansimsowoojuttf-thin/HakgyoansimSowooju-ExtraBold.woff2') format('woff2');
    font-weight: 800;
    font-display: swap;
}

@font-face {
    font-family: 'SchoolSafeMicrocosm';
    src: url('https://cdn.jsdelivr.net/gh/Project-Noonnu/2611271113@hakgyoansimsowoojuttf-thin/hakgyoansimsowoojuttf-thin/HakgyoansimSowooju-Black.woff2') format('woff2');
    font-weight: 900;
    font-display: swap;
}
```
