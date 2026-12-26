# PPT 양식 규격 (고밀도 리포트 양식)

실제 보고 PPT를 분석해 정한 값. 단위는 인치(in), 글자는 pt.

## 1. 기본

| 항목 | 값 |
|---|---|
| 캔버스 | A4 가로 11.693 × 8.268(기본). 아래 좌표는 모두 13.333 × 7.5 설계 좌표이며 `scripts/canvas.js`가 가로 0.877배, 세로 1.102배로 환산한다(이미지와 정원은 비율 유지, 글자 크기는 그대로). 16:9는 `meta.canvas: "wide"` |
| 좌우 여백 | 설계 좌표로 좌 0.45, 본문 폭 12.43(오른쪽 끝 12.88). A4 실제 값은 좌 0.39, 본문 폭 10.90 |
| 글꼴 | 나눔스퀘어 네오: 본문 `NanumSquare Neo Regular`, 굵은 글자 `NanumSquare Neo ExtraBold`(report_deck.js 기본값, `meta.font`·`meta.fontBold`로 변경) |
| 테마 색 | dk1 `1A1A1A`, lt1 `FFFFFF`, dk2 `5C5C5C`, lt2 `F4EFE6`, accent1 `A50034`, accent2 `7A7A7A`, accent3 `C8A964`, accent4 `D4A1B5`, accent5 `E0E0E0`, accent6 `F3DCE3` |

## 2. 표지

- 배경은 레드 `A50034` 전면, 이미지 없음.
- 제목: x 0.8, y 2.7, 40pt 굵게, 흰색
- 부제: y 3.8, 18pt, 흰색
- 날짜: y 6.55, 12pt, 흰색. 예: "2026년 11월 (기준일 2026.11.30)"

## 3. 본문 페이지 틀

| 요소 | 위치(x, y, w, h) | 글자·색 |
|---|---|---|
| 섹션 태그 | 0.45, 0.17, 9, 0.26 | 10pt 굵게, 레드. 예: "2. CES 2027 개요" |
| 제목 | 0.45, 0.42, 12.43, 0.5 | 22pt 굵게, 검정 |
| 리드 박스 | 0.45, 0.98, 12.43, 0.62 | 베이지 배경, 윤곽선 없음. 12.5pt, 핵심 수치는 레드 굵게 |
| 본문 시작 | y 1.75 | 블록 라벨 10.5pt 굵게, 그 아래 y +0.28에 표·차트 |
| 시사점 박스 | 0.45, 6.16, 12.43, 0.56 | 왼쪽 0.95 폭 레드 라벨(흰 굵은 글씨) + 베이지 본문 10pt, 항목이 2개 이상이면 글머리 기호 |
| 출처 | 0.45, 6.8, 12.43, 0.28 | 8pt, 회색 `5C5C5C`. "자료: …" |
| 바닥글 | 0.45, 7.1 / 쪽 번호 12.28, 7.1 | 8pt, `7A7A7A`. 보고서명, 쪽 번호 |

두 단 배치를 쓸 때는 왼쪽 6.9~8.3, 오른쪽은 x 7.6~8.95부터 시작한다. 단 사이 간격은 0.15~0.3이다.

## 4. 구성 요소

윤곽선 규칙(2026-12-01): 리드 박스, 수치 카드, 시사점 박스, 단계 박스에는 검정 윤곽선을 넣지 않고 배경색으로만 구분한다. 선은 표 테두리(`BFBFBF`)와 이미지 테두리(`E0E0E0`)만 쓰고, 연결 흐름 띠와 단계 게이트만 레드 가는 테두리를 쓴다.

- **표**
  - 머리글 행: 검정 `1A1A1A` 배경에 흰 굵은 글씨
  - 본문: 흰 배경, 테두리 `BFBFBF` 0.75pt, 첫 열 굵게
  - 글자: 9.5~10.5pt(머리글 +0.5pt)
  - 강조 셀은 연분홍 `F3DCE3`(증가·우선), 연골드 `F1E7CF`(감소·주의)
  - 남는 높이까지 행을 늘려 하단이 비지 않게 한다(deck_kit `h` 옵션).
- **수치 카드:** 베이지 배경(윤곽선 없음), 수치는 레드 굵게 16~18pt, 라벨은 9.5pt. 한 줄에 2~4개를 둔다.
- **단계 박스:** 머리는 검정 배경에 골드 `C8A964` 굵은 글씨("① 측정"), 본문은 베이지 배경 9.5pt. 작동 방식이나 연표에 쓴다.
- **차트**
  - 막대·열 차트를 쓰고, 비교 계열은 회색 `D9D9D9`, 강조 계열은 레드
  - 값 표시를 켜고 값 축은 숨기며, 격자선은 `E0E0E0`
  - 범례는 위쪽 9pt에 둔다. 차트 제목은 쓰지 않고 위에 블록 라벨을 둔다.
- **이미지:** 회색 `E0E0E0` 0.75pt 테두리, 아래 캡션 8.5pt 회색. 사진은 잘라 채우기(cover), 제품 단독 사진·로고는 전체 표시(contain).
- **차트·이미지 설명:** 위치를 정해 8.5pt 회색으로 쓴다(deck_kit `note`).

### 참고 설명(녹색 └)

용어 풀이, 범위·기준, 추정 근거처럼 본문을 보충하는 짧은 설명은 해당 문구 바로 아랫줄에 `└ 설명`으로 붙인다. 색은 녹색 `1E7A3C`, 굵게 없음, 본문보다 1.5pt 작게(8pt 이상), 한 줄 이내. 별표(`*`) 주석과 쪽 아래 각주로 빼는 방식은 쓰지 않는다(출처는 종전대로 쪽 아래 "자료: …"). 예: "배양액은 A사가 공급" 아래 "└ A사: B사의 그룹사".

## 5. 쪽 패턴

쪽 패턴 10종과 블록 배치 좌표는 `references/report_deck.md` 4절에 있다. 모양은 `references/examples/pattern_NN.png`에 있다.

- 쪽마다 블록 3~6개를 둔다. 표 하나와 수치 카드 몇 개만 있는 쪽은 만들지 않는다.
- 표 본문은 상세 분석 쪽 8~9.5pt(7.5pt 미만 금지), 리더 보고용 1쪽 요약은 10pt.
- 줄글이 길어지면 판정 칩, 단계 머리글, 번호 배지, 누적 막대처럼 한눈에 읽히는 블록으로 바꾼다.

## 6. 서체

- 기본 글꼴은 **나눔스퀘어 네오**(NanumSquare Neo, 네이버, SIL OFL 1.1, 상업적 사용·문서 포함 허용)다. 2026-12-01 사용자 결정: 맑은 고딕은 밋밋하고, 프리텐다드는 AI가 만든 자료처럼 보여 쓰지 않는다.
- 굵기마다 글꼴 이름(family)이 따로 등록돼 있다: `NanumSquare Neo Light`, `NanumSquare Neo Regular`, `NanumSquare Neo Bold`, `NanumSquare Neo ExtraBold`, `NanumSquare Neo Heavy`. 본문은 Regular, 굵은 글자(제목·강조 수치·표 머리글)는 ExtraBold를 쓴다. report_deck.js가 굵은 글자를 ExtraBold로 자동으로 바꾼다(가짜 굵게 방지, `meta.fontBold`로 변경 가능).
- 받기: 네이버 한글 글꼴 사이트(hangeul.naver.com)의 나눔스퀘어 네오 묶음 `nanum-square-neo.zip`, 그 안의 `TTF/NanumSquareNeo-{aLt,bRg,cBd,dEb,eHv}.ttf`를 설치한다. 이 저장소에는 넣지 않았다.
  - 윈도우: 파일을 오른쪽 클릭해 설치(사용자용 설치로 충분), 설치 뒤 PowerPoint를 다시 연다.
  - 맥: `~/Library/Fonts`에 복사한다.
- **받는 사람 PC에 글꼴이 없을 수 있으므로 납품 전에 글꼴을 파일에 포함한다**: `powershell -ExecutionPolicy Bypass -File scripts/embed_fonts_win.ps1 out.pptx`(PowerPoint가 쓰인 글자만 포함해 저장, 굵기당 수십 KB). 포함하지 않으면 대체 글꼴로 보여 줄바꿈이 달라진다.
- LG 브랜드 서체(LG EI Text, LG스마트체)를 써야 하는 자료는 `meta.font`와 `meta.fontBold`로 바꾼다. LG EI Text는 공개 배포처가 없어 받는 PC에 없을 수 있으니 이때도 글꼴을 포함한다.

## 7. 렌더링 점검

맥:

- LibreOffice 설치: `brew install --cask libreoffice`, `brew install poppler`
- 점검: `scripts/qa_render.py`를 쓴다. `fonts_qa.conf`로 시스템·사용자 글꼴 폴더(`~/Library/Fonts`의 나눔스퀘어 네오 포함)를 읽게 해 렌더링한다. 맑은 고딕을 지정한 덱은 Apple SD Gothic Neo로 대체해 렌더링한다.
- 실제 서체로 렌더링되는지 `pdffonts <qa_render.pdf>`로 확인한다(NanumSquareNeo 계열이 나와야 한다).
- LibreOffice는 한글을 글자 단위로 줄바꿈해 "148,392" / "명"처럼 숫자와 단위가 갈릴 수 있다. 리드 문장은 문장마다 줄을 나누거나 짧게 써서 피한다.
- 결과물은 회사 PC의 PowerPoint(Windows)에서 열리는 것을 기준으로 한다. 글꼴 포함은 윈도우 PowerPoint로 하므로(`embed_fonts_win.ps1`) 맥에서 만든 덱도 납품 전에 윈도우에서 한 번 저장한다.

윈도우:
- LibreOffice 없이 PowerPoint로 점검한다: `powershell -ExecutionPolicy Bypass -File scripts/qa_render_win.ps1 out.pptx qa_dir`.
- 쪽마다 `Slide1.PNG`…를 내보내고, 글상자를 넘친 글(`over`)과 쪽 밖으로 나간 도형(`outside`)을 `qa_dir/qa.json`에 적는다.
- 점검 전에 열려 있던 PowerPoint 창은 닫지 않는다.
