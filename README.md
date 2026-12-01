# LG생활건강 업무용 Claude 스킬

Claude(claude.ai, 데스크톱 앱, Claude Code)에 설치해 쓰는 업무용 스킬 모음입니다. 세 스킬 모두 장표·보고서를 만드는 스킬이고, **누가 어떻게 읽는 자료인가**에 따라 나뉩니다.

| 스킬 | 언제 쓰나 | 받기 |
|---|---|---|
| [lghh-report-style](lghh-report-style/) | **기본.** 혼자 읽고 판단하는 보고·제출용 PPT·HTML·요약·메일 본문. 요청하지 않아도 자동으로 적용되는 문체·양식 | [.skill 파일 받기](https://github.com/blueknight0/lghh-claude-skills/releases/latest/download/lghh-report-style.skill) |
| [lghh-presentation-deck](lghh-presentation-deck/) | **발표·교육용.** 청중 앞에서 넘기며 설명하는 장표(사내 교육, 세미나, 공유회). "발표용", "교육 자료"라고 하면 쓰임 | [.skill 파일 받기](https://github.com/blueknight0/lghh-claude-skills/releases/latest/download/lghh-presentation-deck.skill) |
| [strategy-pptx-for-lghh](strategy-pptx-for-lghh/) | **요청할 때만.** "전략장표", "컨설팅 스타일"처럼 명시할 때 쓰는 프레임워크 장표 엔진(BCG 매트릭스, 이슈 트리, 하비볼 비교, 간트 등 40종) | [.skill 파일 받기](https://github.com/blueknight0/lghh-claude-skills/releases/latest/download/strategy-pptx-for-lghh.skill) |

세 스킬을 함께 설치해도 일반 보고 요청에는 lghh-report-style이, 발표·교육 자료 요청에는 lghh-presentation-deck이, 전략장표를 명시했을 때만 strategy-pptx-for-lghh가 쓰입니다. 어느 쪽이든 문구는 lghh-report-style의 문체 규칙('~임·~함' 개조식, 마침표 없음, 비유·과장 없음, 금액 원화 환산, 출처 표기)을 따릅니다.

## 어떤 스킬을 쓸까

| | 보고용(report-style) | 발표·교육용(presentation-deck) | 전략장표(strategy-pptx) |
|---|---|---|---|
| 읽는 사람 | 리더·유관 부서가 혼자 읽음 | 발표자가 청중 앞에서 넘기며 설명 | 경영진·의사결정 회의 |
| 한 쪽에 담는 것 | 근거·수치·판단을 함께(블록 3~6개) | 메시지 하나와 그림·차트 하나 | 프레임 하나에 하위 블록 3~5개 |
| 쪽 수(같은 내용) | 가장 적음 | 가장 많음(1쪽 약 1분) | 적음(4~7쪽 권장) |
| 제목 | 대상·항목("CES 2027 혁신상 현황") | 그 쪽의 메시지 한 문장 | 결론 한 문장 + 프레임 |
| 대표 쪽 | 판정 칩 사례 표, 순위 막대 + 표, 두 회사 비교 | 입력 → 결과 쪽, 좋은 예·나쁜 예 비교, 실제 데이터 차트 | BCG 매트릭스, 이슈 트리, 하비볼, 간트, KPI 대시보드 |
| 글꼴·색 | 나눔스퀘어 네오, 레드·베이지·골드 | 나눔스퀘어 네오, 레드·베이지·연분홍 | LG EI 글꼴, LG Active Red·회색·검정 |
| 생성 방식 | 쪽 내용 JSON → pptxgenjs | 쪽 내용 JSON → pptxgenjs | 템플릿 함수 → python-pptx |

---

## lghh-report-style: 회사 보고 자료 문체·양식

![쪽 패턴 예시](lghh-report-style/references/examples/pattern_01.png)

- **문체:** '~임·~함' 개조식, 비유·도치·과장 없음, 대상과 항목만 쓰는 제목(예: "회사명 제품명: 제품 유형"), 수치마다 확인 수준(공식·보도·추정) 표기
- **PPT 양식:** 사내 중국 리포트 기반의 고밀도 리포트형. 쪽마다 핵심 문장 띠 아래 표·수치 카드·판정 칩·단계 머리글 등 블록 3~6개와 시사점·자료 표기
- **생성기:** 쪽 내용을 JSON으로 쓰면 PPT가 나오는 `scripts/report_deck.js`(블록 15종, 한국어 단어 단위 줄바꿈, 파일 손상 방지 검사)
- **쪽 패턴 10종:** 요약 2종, 순위 막대 + 표, 판정 칩 사례 표, 우위 비교, 단계 경로 표, 그룹 리스트 표, 원인·단계 게이트, 흐름 + 요인 표, 두 회사 비교(`assets/patterns.json`, `references/examples/`)
- **HTML 양식:** PPT와 같은 색·구성의 보고서·대시보드 규격
- **점검:** 윈도우는 PowerPoint로 쪽별 PNG와 넘침 기록(`scripts/qa_render_win.ps1`), 맥은 LibreOffice(`scripts/qa_render.py`)

| 패턴 4 판정 칩 사례 표 | 패턴 7 그룹 리스트 표 |
|---|---|
| ![](lghh-report-style/references/examples/pattern_04.png) | ![](lghh-report-style/references/examples/pattern_07.png) |
| **패턴 6 단계 경로 표** | **패턴 10 두 회사 비교** |
| ![](lghh-report-style/references/examples/pattern_06.png) | ![](lghh-report-style/references/examples/pattern_10.png) |

---

## lghh-presentation-deck: 발표·교육용 장표

![입력 예시 쪽](lghh-presentation-deck/references/examples/p04_io_table.png)

**어떤 장표인가.** 청중 앞에서 한 쪽씩 넘기며 말하는 장표입니다. 보고용 양식은 한 쪽에 근거와 수치를 꽉 채우기 때문에, 발표 화면으로 띄우면 글자가 작고 "나열식으로 답답하다"는 반응이 나옵니다. 이 스킬은 쪽마다 메시지 하나를 큰 글자(제목 28pt, 본문 14pt 이상)로 두고, 그 메시지를 보여 주는 그림·차트·실제 화면을 붙입니다. 2026-12 사내 교육 "Claude Code로 하는 데이터 수집과 가공"(51쪽)을 만들며 굳힌 양식입니다.

**왜 필요한가.**
- **초보자에게 "이렇게 입력하면 이렇게 나온다"를 보여 줄 수 있음:** 입력 예시 쪽(맨 위 그림)은 왼쪽에 실제로 쓴 요청문, 가운데에 Claude가 한 일, 오른쪽에 결과를 같은 자리에 둡니다. 두 번째 예시부터는 청중이 읽는 법을 압니다
- **좋은 예와 나쁜 예를 짝으로:** 같은 데이터를 두 방식으로 그려 차이를 보여 줍니다(입체 막대 vs 정렬 가로 막대, 17조각 파이 vs 5조각 도넛, 고치기 전 제목 vs 고친 뒤)
- **차트는 데이터 모양에 맞춰:** 시계열·주기형·범주 비교·그룹·구성비·교차·흐름·관계 8가지 모양별로 차트를 고르는 기준과 차트 구성 요소 6가지(결론 제목, 단위, 정렬, 직접 표기, 강조색 하나, 출처)를 담았습니다(『월스트리트저널 인포그래픽 가이드』 기반)
- **발표 메모까지:** 모든 쪽에 말할 내용을 슬라이드 노트로 붙입니다

**구성.**
- 생성기 `scripts/talk_deck.js`: 쪽 내용 JSON → PPT. 쪽 종류 15가지(표지, 목차, 절 표지, 입력 예시, 문장 목록, 좌우 비교, 카드, 차트, 히트맵, 그림, 흐름, 단계 눈금, 타임라인, 체크리스트, 질문)와 자유 배치(custom)
- 차트: PowerPoint 기본 차트(가로·세로 막대, 묶은·누적·100% 막대, 선, 파이, 도넛, 나쁜 예용 입체 막대). 강조 대상만 빨강, 선 끝 이름 자동, 차트 속 한글도 나눔스퀘어 네오로 저장
- 그림 도구: HTML 목업·도식을 PNG로 캡처(`scripts/snap_html.py`), 생키 틀(`assets/src/sankey_template.html`), 렌더링 쪽을 4장씩 묶어 훑기(`scripts/contact_sheet.py`)
- 기준 문서: 쪽 JSON 규격(`references/spec.md`), 배치·색·그림 규격(`references/design.md`), 차트 고르기(`references/charts.md`)
- 예시: 24쪽 전체 spec(`assets/example_spec.json`, 값은 모두 예시)과 쪽 종류별 그림(`references/examples/`)

| 좌우 비교: 나쁜 예·좋은 예 | 차트 구성 요소 해설 |
|---|---|
| ![](lghh-presentation-deck/references/examples/p12_compare_bar.png) | ![](lghh-presentation-deck/references/examples/p10_chart_points.png) |
| **데이터 모양 8가지** | **히트맵(교차 데이터)** |
| ![](lghh-presentation-deck/references/examples/p09_cards.png) | ![](lghh-presentation-deck/references/examples/p14_heatmap.png) |
| **생키(흐름)** | **시작 체크리스트 + QR** |
| ![](lghh-presentation-deck/references/examples/p16_image_sankey.png) | ![](lghh-presentation-deck/references/examples/p23_checklist.png) |

---

## strategy-pptx-for-lghh: 전략장표 엔진(요청할 때만)

![임팩트 요약 쪽](strategy-pptx-for-lghh/references/examples/s01_impact_summary.png)

**어떤 장표인가.** 전략 컨설팅 보고서에서 쓰는 **프레임워크 장표**를 템플릿 40종으로 만드는 엔진입니다. 쪽마다 검증된 틀 하나(BCG 매트릭스, 이슈 트리, 하비볼 비교표, 간트, KPI 대시보드, 신호등 평가표 등)를 고르고 내용만 채웁니다. 디자인은 LG CI(LG Active Red `#A50034`, LG 회색, LG EI 글꼴)를 따르고, 핵심 결론 한 문장을 검정 배경에 띄우는 임팩트 쪽(위 그림)으로 시작합니다. 밀도는 LG 임원보고 기준이라 한 쪽에 하위 블록 3~5개를 담고, 같은 내용을 컨설팅 회사 장표의 절반 쪽수로 만듭니다.

**왜 이런 장표가 필요할 때가 있나.** 조사 결과를 정리하는 일과 의사결정을 받는 일은 장표가 다릅니다.
- **틀 자체가 논리일 때:** "어느 브랜드에 투자를 몰아줄까"는 BCG 매트릭스, "왜 목표에 못 미쳤나"는 이슈 트리, "자체 개발·인수·공동 개발 중 무엇을"은 하비볼 비교표가 그 질문의 답을 찾는 방식 자체입니다. 표나 글로 풀면 같은 내용이라도 비교 기준이 흐려집니다
- **읽는 사람이 틀을 이미 앎:** 경영진은 이 틀들을 많이 봐 왔기 때문에 축과 칸의 의미를 설명하지 않아도 바로 판단으로 넘어갑니다
- **경영기획·외부 컨설팅 자료와 형식을 맞춰야 할 때:** 같은 회의에 올라가는 다른 자료와 모양이 같아야 비교가 쉽습니다
- **여러 사람이 만들어도 모양이 같음:** 템플릿이 정해져 있어 담당자가 달라도 같은 종류의 쪽은 같은 모양으로 나옵니다

**언제 쓰지 않나.** 동향 조사·경쟁사 분석처럼 근거와 사례가 많은 자료는 lghh-report-style이 낫습니다(판정 칩 사례 표, 출처가 붙은 수치). 교육·발표는 lghh-presentation-deck을 씁니다. 그래서 이 스킬은 "전략장표", "컨설팅 스타일", "맥킨지 스타일"처럼 명시할 때만 쓰이도록 설정되어 있습니다.

| 하비볼 비교표(선택지 평가) | KPI 대시보드(분기 지표) |
|---|---|
| ![](strategy-pptx-for-lghh/references/examples/s03_harvey_compare.png) | ![](strategy-pptx-for-lghh/references/examples/s04_kpi_dashboard.png) |
| **이슈 트리(원인 분해)** | **간트(실행 일정)** |
| ![](strategy-pptx-for-lghh/references/examples/s05_issue_tree.png) | ![](strategy-pptx-for-lghh/references/examples/s06_gantt_timeline.png) |

**템플릿 40종(묶음별).**
- 요약·표지: 표지, 절 구분, 목차, 요약(문단형·핵심+근거형), 임팩트 요약, 큰 숫자, 인용
- 평가·비교: 신호등 평가표, 하비볼 비교표, 장단점, 두 열 비교(현재 vs 목표, 자사 vs 경쟁사)
- 매트릭스·도표: BCG 성장-점유 매트릭스, 우선순위 3×3 매트릭스, 버블 차트 2종
- 차트: 강조 막대 비교, 성장 막대(단순·구간 분할·실적+전망), 누적 막대, 묶은 막대, 선, 깔때기
- 구조: 이슈 트리, 조직도, 팀 구성(원형·기능 열), 3대 트렌드(아이콘·표·번호형), 5대 핵심 영역, 영역별 카드
- 실행: 3단계 화살표, 4단계 표, 4개 물결 타임라인, 간트, 프로세스 흐름, 활동 표, KPI 대시보드

**함께 들어 있는 것.** 문체 점검 `scripts/lint_text.py`(다른 방법으로 만든 .pptx에도 사용 가능), PDF 원문의 표·그림 추출(`scripts/pdf_extract.py`, [opendataloader-pdf](https://github.com/opendataloader-project/opendataloader-pdf), Java가 없으면 pdfminer), 템플릿별 사용 조건과 인자(`references/CATALOG.md`), 칸 종류별 문체(`references/WRITING_STYLE.md`). 위 예시 그림은 `references/examples/build_examples.py`로 다시 만들 수 있습니다(값은 모두 예시).

**알려진 제한.**
- 일부 템플릿이 인자로 바꿀 수 없는 영문 문구를 찍음: BCG 매트릭스의 축 제목 "Growth rate 20xx-20xx (%)"와 "Size = [insert description]", 간트의 "Week", 신호등 평가표의 "Category", 하비볼 비교표의 "Criteria"·"★ Recommended", 바닥글의 "Source:"·"Confidential"
- 주석·부제의 기본값이 "1. xx", "[Insert subtitle]"이라 값을 주거나 `footnote=None`으로 꺼야 함(출처는 `footnote="출처: …"`에 쓰는 것을 권장)
- 간트 막대 색 `royal`은 LG 테마에서 흰색이라 보이지 않음: `blue_light`(빨강)·`blue_dark`(검정)만 사용
- LG EI 글꼴이 없는 PC에서는 다른 글꼴로 대체되어 보임

---

## 설치

**Claude 앱(claude.ai, 데스크톱)**

1. 위 표의 `.skill 파일 받기`로 파일을 받음
2. 설정의 기능(Capabilities) 메뉴에서 코드 실행·파일 생성이 켜져 있는지 확인
3. 같은 설정 화면의 스킬(Skills) 항목에서 받은 파일을 업로드
4. 업로드 창에서 파일이 선택되지 않으면 확장자를 `.zip`으로 바꿔 다시 올림(내용은 같은 zip 파일)

**Claude Code**

Windows(PowerShell):

```powershell
git clone https://github.com/blueknight0/lghh-claude-skills.git
New-Item -ItemType Directory -Force "$env:USERPROFILE\.claude\skills" | Out-Null
Copy-Item -Recurse -Force lghh-claude-skills\lghh-report-style "$env:USERPROFILE\.claude\skills\"
Copy-Item -Recurse -Force lghh-claude-skills\lghh-presentation-deck "$env:USERPROFILE\.claude\skills\"
Copy-Item -Recurse -Force lghh-claude-skills\strategy-pptx-for-lghh "$env:USERPROFILE\.claude\skills\"
```

macOS·Linux:

```bash
git clone https://github.com/blueknight0/lghh-claude-skills.git
mkdir -p ~/.claude/skills
cp -R lghh-claude-skills/lghh-report-style lghh-claude-skills/lghh-presentation-deck lghh-claude-skills/strategy-pptx-for-lghh ~/.claude/skills/
```

특정 프로젝트에서만 쓰려면 그 프로젝트 폴더의 `.claude/skills/`에 복사합니다.

**필요한 도구(Claude Code에서 PPT를 만들 때)**

- lghh-report-style, lghh-presentation-deck: Node.js, 작업 폴더에 `npm install pptxgenjs@3.12.0`. 그림 캡처는 Edge 또는 Chrome, 렌더링 묶음 보기는 파이썬 Pillow
- strategy-pptx-for-lghh: `pip install -r strategy-pptx-for-lghh/requirements.txt`(python-pptx, pdfminer.six, opendataloader-pdf)
- 글꼴: 나눔스퀘어 네오([네이버 한글 글꼴](https://hangeul.naver.com/fonts/search?f=nanum)의 `nanum-square-neo.zip`, OFL). 설치 뒤 PowerPoint를 다시 열고, 납품 전 `scripts/embed_fonts_win.ps1 out.pptx`로 글꼴을 파일에 포함. 전략장표는 LG EI 글꼴(사내 배포)

## 쓰는 법

설치 뒤 평소처럼 요청하면 스킬이 자동으로 선택됩니다. 결과물의 형태를 구체적으로 적을수록 좋습니다.

- `첨부 자료로 중국 원료 시장 현황 보고 PPT 8쪽. 요약 1쪽, 기업별 R&D 비교, 판정이 붙은 사례 표 포함` → lghh-report-style
- `같은 내용을 리더 보고용 1쪽 요약으로. 표 본문 10pt` → lghh-report-style
- `다음 주 팀 교육 30분용 발표 자료. 초보자 대상이라 '이렇게 입력하면 이렇게 나온다' 예시를 절마다 넣고, 그림을 충분히` → lghh-presentation-deck
- `이 분석 결과로 세미나 발표 장표 20쪽. 차트는 데이터 모양에 맞게, 좋은 예·나쁜 예 비교 포함` → lghh-presentation-deck
- `전략장표 스킬로 브랜드 포트폴리오를 BCG 매트릭스로 1쪽` → strategy-pptx-for-lghh
- `전략장표로 신제품 부진 원인을 이슈 트리로, 대응 선택지는 하비볼 비교표로` → strategy-pptx-for-lghh

## 출처와 라이선스

- strategy-pptx-for-lghh의 장표 엔진: AX Labs(이승필)의 전략 PPT 엔진, MIT 라이선스([LICENSE](LICENSE)). LG생활건강 CI와 보고 문체 규칙, 문체 점검 도구를 더한 수정판입니다.
- lghh-report-style, lghh-presentation-deck, strategy-pptx-for-lghh의 예시 쪽은 모두 예시 값으로 만든 것이며 실제 데이터가 아닙니다.
- lghh-presentation-deck의 차트 고르기 기준은 도나 M. 웡, 『월스트리트저널 인포그래픽 가이드』(인사이트, 2014)의 원칙을 요약해 사내 장표에 맞춘 것입니다.
- LG생활건강의 공식 배포물이 아닙니다.
