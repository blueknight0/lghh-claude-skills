# HTML 보고서 양식

PPT 양식을 웹 페이지로 옮긴 규격이다. 로컬 HTML 보고서, 메일 본문 HTML, claude.ai 아티팩트에 쓴다. 아티팩트는 `artifact-design` 스킬의 필수 요소(제목, 다크 모드 토큰, 외부 스크립트 규칙)를 함께 지킨다.

## 1. 토큰

```css
:root {
  --red: #A50034;      /* 섹션 태그, 핵심 수치, 시사점 라벨 */
  --ink: #1A1A1A;      /* 본문, 표 머리글 배경 */
  --sub: #5C5C5C;      /* 보조 텍스트, 출처 */
  --mute: #7A7A7A;     /* 바닥글 */
  --beige: #F4EFE6;    /* 리드 박스, 수치 카드, 시사점 본문 */
  --gold: #C8A964;     /* 검정 머리 위 강조 글씨 */
  --pink: #F3DCE3;     /* 강조 셀(증가·우선) */
  --gold-light: #F1E7CF; /* 강조 셀(감소·주의) */
  --line: #BFBFBF;     /* 표 테두리 */
  --grid: #E0E0E0;     /* 차트 격자, 이미지 테두리 */
  --bg: #FFFFFF;
  font-family: 'NanumSquare Neo Regular', 'NanumSquare Neo', 'NanumSquareNeo', 'Apple SD Gothic Neo', sans-serif; /* 굵은 글자는 'NanumSquare Neo ExtraBold' 또는 font-weight 800 */
}
```

아티팩트에서 다크 모드가 필요하면 배경은 `#161618`, 본문은 `#ECECF0`, 베이지 박스는 `#2A2622`로 바꾼다. 레드는 `#E0517A`처럼 밝힌 값을 쓴다. 다크 모드에서도 구조와 비율은 그대로 둔다.

## 2. 구조

```html
<section class="page">
  <div class="tag">2. CES 2027 개요</div>
  <h2 class="title">CES 2027 혁신상 현황</h2>
  <p class="lead">출품 약 <b class="num">4,000건</b>(+10%) ... 차지함(국내 집계).</p>
  <div class="label">부문별 수상 수(2026 최종 vs 2027 1차)</div>
  <table class="tbl">...</table>
  <div class="impl"><span>시사점</span><ul><li>...</li></ul></div>
  <p class="source">자료: ...</p>
</section>
```

| 요소 | 스타일 |
|---|---|
| `.tag` | 13px 굵게, 레드 |
| `.title` | 26~28px 굵게, 검정, 밑줄·장식 없음 |
| `.lead` | 베이지 배경, 테두리 없음, 안쪽 여백 12px 16px, 16px. 핵심 수치(`.num`)는 레드 굵게 |
| `.label` | 14px 굵게 |
| `.tbl` | `th`는 검정 배경·흰 굵은 글씨, `td`는 1px `--line` 테두리, 첫 열 굵게, 13~14px |
| 수치 카드 | 베이지 배경(테두리 없음), 수치는 레드 굵게 22px, 라벨 12px |
| `.impl` | 왼쪽 레드 라벨(흰 굵은 글씨) + 베이지 본문, 테두리 없음 |
| `.source` | 11px 회색 |

## 3. 규칙

- 한 섹션에 메시지 하나. 섹션 제목은 PPT 제목 규칙('대상·항목')을 따른다.
- 본문 최대 폭은 1200px 안팎이다. 표는 가로 스크롤 없이 화면 폭에 맞춘다(모바일은 표만 가로 스크롤 허용).
- 애니메이션, 그라데이션, 장식용 아이콘·이모지, 큰 히어로 이미지는 쓰지 않는다. 이미지는 제품 사진처럼 근거가 되는 것만 쓰고, 1px `--grid` 테두리와 캡션을 단다.
- 차트는 막대 중심으로 그린다. 비교 계열은 `#D9D9D9`, 강조 계열은 레드를 쓰고 값을 표시한다.
- 인쇄(A4 가로)에서 섹션이 쪽 중간에서 잘리지 않게 `break-inside: avoid`를 준다.
- 문체는 `tone.md` 규칙을 그대로 따른다.
