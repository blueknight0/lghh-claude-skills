# LG생활건강 업무용 Claude 스킬

Claude(claude.ai, 데스크톱 앱, Claude Code)에 설치해 쓰는 업무용 스킬 모음입니다.

| 스킬 | 언제 쓰나 | 받기 |
|---|---|---|
| [lghh-report-style](lghh-report-style/) | **기본.** 회사 보고용 PPT·HTML·요약·메일 본문을 만들 때 자동으로 적용되는 문체·양식 | [.skill 파일 받기](https://github.com/blueknight0/lghh-claude-skills/releases/latest/download/lghh-report-style.skill) |
| [strategy-pptx-for-lghh](strategy-pptx-for-lghh/) | **요청할 때만.** "전략장표", "컨설팅 스타일", "맥킨지 스타일"처럼 이 방식을 명시할 때 쓰는 템플릿 40개 전략 장표 엔진 | [.skill 파일 받기](https://github.com/blueknight0/lghh-claude-skills/releases/latest/download/strategy-pptx-for-lghh.skill) |

두 스킬을 함께 설치해도 일반 보고 요청에는 lghh-report-style이 쓰이고, 전략 장표를 명시했을 때만 strategy-pptx-for-lghh가 쓰입니다. 그때도 문구는 lghh-report-style의 문체 규칙을 따릅니다.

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

## strategy-pptx-for-lghh: 전략 장표 엔진(요청할 때만)

- 템플릿 40개: 요약(Executive Summary), BCG 매트릭스, 이슈 트리, 하비볼 비교표, KPI 대시보드, 로드맵, 간트, 조직도 등에서 쪽마다 맞는 형식을 고름
- LG CI(LG Active Red #A50034, LG EI 글꼴), 문체 점검 `scripts/lint_text.py`(다른 방법으로 만든 .pptx에도 사용 가능)
- PDF 원문은 [opendataloader-pdf](https://github.com/opendataloader-project/opendataloader-pdf)로 표·그림을 먼저 추출(Java가 없으면 pdfminer)
- 알려진 제한: 일부 템플릿에 인자로 바꿀 수 없는 영문 고정 문구가 있음(`phases_table_4`의 "[TIMELINE]", `gantt_timeline`의 "Week" 등)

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
Copy-Item -Recurse -Force lghh-claude-skills\strategy-pptx-for-lghh "$env:USERPROFILE\.claude\skills\"
```

macOS·Linux:

```bash
git clone https://github.com/blueknight0/lghh-claude-skills.git
mkdir -p ~/.claude/skills
cp -R lghh-claude-skills/lghh-report-style lghh-claude-skills/strategy-pptx-for-lghh ~/.claude/skills/
```

특정 프로젝트에서만 쓰려면 그 프로젝트 폴더의 `.claude/skills/`에 복사합니다.

**필요한 도구(Claude Code에서 PPT를 만들 때)**

- lghh-report-style: Node.js, 작업 폴더에 `npm install pptxgenjs@3.12.0`. 검증에는 파이썬 `defusedxml`·`lxml`
- strategy-pptx-for-lghh: `pip install -r strategy-pptx-for-lghh/requirements.txt`(python-pptx, pdfminer.six, opendataloader-pdf)
- 글꼴: 나눔스퀘어 네오([네이버 한글 글꼴](https://hangeul.naver.com/fonts/search?f=nanum)의 `nanum-square-neo.zip`, OFL). 설치 뒤 PowerPoint를 다시 열고, 납품 전 `scripts/embed_fonts_win.ps1 out.pptx`로 글꼴을 파일에 포함

## 쓰는 법

설치 뒤 평소처럼 요청하면 스킬이 자동으로 선택됩니다. 결과물의 형태를 구체적으로 적을수록 좋습니다.

- `첨부 자료로 중국 원료 시장 현황 보고 PPT 8쪽. 요약 1쪽, 기업별 R&D 비교, 판정이 붙은 사례 표 포함` → lghh-report-style
- `같은 내용을 리더 보고용 1쪽 요약으로. 표 본문 10pt` → lghh-report-style
- `전략장표 스킬로 브랜드 포트폴리오를 BCG 매트릭스로 1쪽` → strategy-pptx-for-lghh

## 출처와 라이선스

- strategy-pptx-for-lghh의 장표 엔진: AX Labs(이승필)의 전략 PPT 엔진, MIT 라이선스([LICENSE](LICENSE)). LG생활건강 CI와 보고 문체 규칙, 문체 점검 도구를 더한 수정판입니다.
- lghh-report-style의 예시 쪽은 모두 예시 값으로 만든 것이며 실제 데이터가 아닙니다.
- LG생활건강의 공식 배포물이 아닙니다.
