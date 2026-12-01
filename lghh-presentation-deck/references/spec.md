# 쪽 내용 JSON 규격 (talk_deck.js)

```json
{ "meta": { "title": "파일 제목", "imgDir": "img" },
  "slides": [ { "type": "cover", ... }, { "type": "io", ... } ] }
```

- `imgDir`는 spec 파일 위치 기준. 그림 키(`image`, `thumbs`, `qr.image`)는 이 폴더 기준 상대 경로나 절대 경로
- 폴더를 주면 `meta.json`과 나머지 `*.json`(이름 순)을 이어 붙인다. 각 파일은 쪽 배열이거나 `{ "slides": [...] }`
- 모든 쪽 공통 키: `notes`(발표 메모), 머리말이 있는 쪽은 `kicker`(위쪽 작은 빨강 글씨, 예: "2. 시각화 · 시계열"), `title`(메시지 한 문장), `sub`(부제, 선택)
- 글 안의 `**굵게**`는 굵은 빨강, `\n`은 줄바꿈
- 위치 단위는 인치. 화면은 13.333 × 7.5, 좌우 여백 0.6, 본문 폭 12.13

## 쪽 종류별 키

**cover** `kicker, title, sub, date, thumbs[]`
- thumbs 1~2장은 오른쪽에 크게 세로로, 3~6장은 2열 격자. 위쪽만 보이게 잘림

**agenda** `title, items[[제목, 설명]], hi[번호]`
- 4개 이하면 가로 띠 목록, 5~8개면 카드. `hi`는 1부터 세는 번호(연분홍)

**section** `num, title, items[]`

**io** `kicker, title, sub, input, inputNote, inputSize, steps[], labels[3]` + 결과 하나
- 결과: `table` | `image`(+`mode`, `caption`) | 직접 그리기(custom 모듈에서 `L.slides.io({ ..., result: (s, x, y, w, h, L) => {...} })`)
- `table`: `{ head[], rows[][], colW[], align[], boldLast, size, rowH, headH }`. 머리글 칸에 `\n`으로 단위 줄
- `stats`: `[[라벨, 값]]` 표 아래 큰 숫자 상자(표가 있을 때만)
- `resultNote`: 결과 아래 자료 줄. `inputNote`: 입력 아래 날짜·출처("2026-11-06 실제 지시", "예시 요청")
- `labels`: 세 칩 문구 바꾸기(기본 `["입력", "Claude가 한 일", "결과"]`)
- 입력 칸은 3.55in 폭. 요청문이 길면 `inputSize: 14`
- 단계는 4~5개, 한 단계 20자 안팎

**lines** `rows[[라벨, 문장, 강조]], boxed, size`
- `boxed: true`면 회색 큰 상자 안에 줄(요청 틀), 아니면 줄마다 회색 띠(요청 문장 예시)

**compare** `left{}, right{}, stats[[라벨, 값]] | band, source`
- 각 쪽: `tone`(bad·good·before·after·gray·red·ink), `label`(칩 문구, tone 기본 문구 대신), `note`(칩 옆 설명)
- 내용은 하나: `text[]`(줄 목록, `size`), `image`(+`mode`), `chart`(+`chartTitle`)
- `stats`: 아래 수치 상자 줄("문단 수 74 → 135"). `band`: 아래 베이지 띠 한 문장

**cards** `cols, items[{ t, d, big, tag, ex, hi }], numbered, band, source`
- `big`: 큰 빨강 숫자, `tag`: 흰 띠의 "→ 결론", `ex`: "예: …", `hi`: 연분홍
- `numbered: true`면 왼쪽에 번호 원(정리 쪽). `band`: 아래 연분홍 띠
- 내용은 카드 안 세로 가운데. 카드 8개(4 × 2)까지 무리 없음

**chart** `chart{}, side[], chartTitle, source, marks[[번호, x, y]]`
- 해설형: `points[[항목, 설명]]`, `chartTitle`, `chartSub` → 왼쪽 상자 안 차트 + 오른쪽 번호 목록
- `side`: 오른쪽 베이지 상자의 설명 줄
- `marks`: 차트 위 번호 원(위치는 렌더링을 보고 맞춤)

**heatmap** `heat{ cols[], rows[{ name, values[] }], unit, max, firstW }, side[], source`
- `max`가 가장 진한 색의 기준(기본은 최댓값). 값이 max의 절반 이상이면 굵게, 56% 이상이면 흰 글씨

**image** `image, mode, caption, frame, side[], source`
- `side`가 있으면 그림 8.2in 폭 + 오른쪽 설명. `frame: false`면 테두리 없음(생키·도식)

**flow** `steps[{ t, d, hi }], image, mode, caption, band, source`
- 그림이 있으면 왼쪽 세로 단계(▼) + 오른쪽 그림, 없으면 가로 단계(→) + 아래 `band`

**scale** `levels[[이름, 설명]], scaleNote, cardsTitle, cards[[제목, 줄1, 결론]]`
- 왼쪽 연회색 → 오른쪽 빨강. `scaleNote` 예: "느림·비쌈 →"

**timeline** `items[{ date, t, image | big }], source`
- 위·아래 번갈아 놓임, 마지막 점이 빨강. 9개까지(썸네일 폭 2.0in)

**checklist** `steps[{ t, ex, check }], qr{ image, title, lines[] }, foot`
- `check`는 오른쪽 회색 칩 "확인: …". `foot`은 아래 유의 문구 한 줄

**closing** `title, sub, qr{ image, label }`

**custom** `module` + 아무 키
- `module.exports = (L, pres, p) => { const s = L.slide(p.notes); L.header(s, p.kicker, p.title, p.sub); ... }`
- 모듈 경로는 spec 기준 상대 경로

## 차트 키 (chart, compare.chart)

```json
{ "type": "bar", "labels": ["A사", "B사", "우리 회사"], "values": [4200, 2300, 1600], "highlight": "우리 회사", "unit": "억원" }
```

| type | 모양 | 주로 쓰는 키 |
|---|---|---|
| bar | 가로 막대(위에서 아래로 큰 값) | `highlight`(빨강 막대), `format`, `max` |
| col | 세로 막대 | 위와 같음 |
| cluster | 묶은 막대(기본 세로, `dir: "bar"`면 가로) | `series[{name, values}]` |
| stack / stack100 | 누적 / 100% 누적 | `series`, `dir`. stack100은 값 라벨이 막대 안 흰 글씨 |
| line | 선 | `series`, `highlight`(계열 이름), `labelEvery`(가로축 라벨 간격), `max`, `axisTitle`, `lineEndLabels`(기본 켬) |
| pie / doughnut | 파이 / 도넛 | `colors`, `center`(도넛 가운데 글), `percent`. 6조각 이상이면 범례 |
| bar3d | 입체 무지개 막대 | 나쁜 예 전용. `min`으로 축을 0이 아닌 값에서 시작 |

공통: `values` 또는 `series`, `unit`(값 라벨 뒤 단위), `format`(엑셀 서식, 예 `"0.0"`, `'#,##0"원"'`), `legend`(true·false), `colors`, `labelSize`, `catSize`, `showValue`, `gap`.

- 값 라벨이 막대 끝에 붙으므로 축 최댓값은 자동으로 여유를 둔다(가로 막대 1.22배). 라벨이 막대와 겹치면 `max`를 키운다
- 세로 막대에 "386초"처럼 단위를 붙이면 라벨이 두 줄로 갈릴 수 있다. 단위는 제목으로 옮긴다("걸린 시간(초)")
- 첫 계열·강조 대상만 빨강, 나머지는 회색(`C9C9C9`, `8C8C8C`)

## 부품 함수 (custom 모듈에서)

`const L = require('<스킬>/scripts/talk_kit.js').make(pres, { imgDir })`

| 함수 | 하는 일 |
|---|---|
| `slide(notes)` | 새 쪽(흰 배경, 쪽 번호, 메모) |
| `header(s, kicker, title, sub)` | 머리말. 본문 시작 y(부제 있으면 1.95, 없으면 1.7) 반환 |
| `T(s, text 또는 runs, x, y, w, h, opts)` | 글상자(한국어 줄바꿈, 여백 0) |
| `rt(str, base, em)` / `lines(arr, base, {bullet, space})` | '**강조**' 글 조각 / 여러 줄 |
| `box(s, x, y, w, h, fill, {round})` | 상자(윤곽선 없음) |
| `img(s, file, x, y, w, h, {mode, valign, align, caption, frame})` | 그림. 기본은 비율 유지 전체 보이기, `mode: 'top'`은 폭 맞추고 위쪽만 |
| `chip(s, text, x, y, {w, fill, color})` | 둥근 칩 |
| `tag(s, tone, label, note, x, y, w)` | 판정 칩 + 설명 |
| `numDot(s, n, x, y, d, fill)` | 번호 원 |
| `arrowR(s, x, y, w, h, color)` | 오른쪽 화살표 |
| `sideNote(s, items, x, y, w, h)` | 베이지 설명 상자 |
| `chart(s, spec, x, y, w, h)` / `heat(...)` / `table(...)` / `stats(...)` | 차트 / 히트맵 표 / 데이터 표 / 큰 숫자 줄 |
| `source(s, text, y)` | 자료 줄(9.5pt 회색, 기본 y 6.75) |
| `slides.<type>(p)` | 위 쪽 종류를 코드에서 호출 |

`save(pres, out)`(테마 글꼴 교체 후 저장), `newDeck(title)`(16:9 와이드, 나눔스퀘어 네오 테마)도 내보낸다.
