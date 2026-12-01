# LG생활건강 업무용 Claude 스킬

Claude(claude.ai, 데스크톱 앱, Claude Code)에 설치해 쓰는 업무용 스킬 모음입니다.

| 스킬 | 하는 일 | 받기 |
|---|---|---|
| [strategy-pptx-for-lghh](strategy-pptx-for-lghh/) | 브리프·표·PDF를 받아 LG생활건강 CI와 보고 문체로 전략 보고 장표(.pptx)를 만듦 | [.skill 파일 받기](https://github.com/blueknight0/lghh-claude-skills/releases/latest/download/strategy-pptx-for-lghh.skill) |

---

## strategy-pptx-for-lghh: LG 보고 형식 PPT 스킬

- 템플릿 40개: 요약(Executive Summary), BCG 매트릭스, KPI 대시보드, 막대·버블 차트, 로드맵, 간트, 조직도, 비교표 등에서 쪽마다 맞는 형식을 고름
- LG CI 적용: LG Active Red(#A50034), LG EI Headline·Text 글꼴(설치돼 있지 않으면 가까운 글꼴로 대체)
- 보고 문체: 건조한 개조식, '~임'·명사 종결, 문장 끝 마침표 생략, 비유·과장 없음
- 문체 점검: 빌드 뒤 `scripts/lint_text.py`로 장표 문구를 검사(다른 방법으로 만든 .pptx에도 사용 가능)
- 브리프에 없는 수치는 만들지 않고 `(안)`·`(가정)`·`(목표)`로 표기
- PDF 원문을 주면 [opendataloader-pdf](https://github.com/opendataloader-project/opendataloader-pdf)로 표·그림을 먼저 추출한 뒤 장표를 기획(Java가 없으면 pdfminer로 대체)

### 설치

**Claude 앱(claude.ai, 데스크톱)**

1. 위 표의 `.skill 파일 받기`로 `strategy-pptx-for-lghh.skill`을 받음
2. 설정의 기능(Capabilities) 메뉴에서 코드 실행·파일 생성이 켜져 있는지 확인
3. 같은 설정 화면의 스킬(Skills) 항목에서 받은 파일을 업로드
4. 업로드 창에서 파일이 선택되지 않으면 확장자를 `.zip`으로 바꿔 다시 올림(내용은 같은 zip 파일)

**Claude Code**

Windows(PowerShell):

```powershell
git clone https://github.com/blueknight0/lghh-claude-skills.git
New-Item -ItemType Directory -Force "$env:USERPROFILE\.claude\skills" | Out-Null
Copy-Item -Recurse -Force lghh-claude-skills\strategy-pptx-for-lghh "$env:USERPROFILE\.claude\skills\"
```

macOS·Linux:

```bash
git clone https://github.com/blueknight0/lghh-claude-skills.git
mkdir -p ~/.claude/skills
cp -R lghh-claude-skills/strategy-pptx-for-lghh ~/.claude/skills/
```

특정 프로젝트에서만 쓰려면 그 프로젝트 폴더의 `.claude/skills/`에 복사합니다.

**필요한 파이썬 패키지**(Claude Code에서 쓸 때)

```bash
pip install -r strategy-pptx-for-lghh/requirements.txt
```

`python-pptx`, `pdfminer.six`, `opendataloader-pdf`가 설치됩니다. PDF 표 추출에는 Java 11 이상이 있으면 좋고, 장표를 그림으로 미리 보는 단계에는 LibreOffice(`soffice`)와 `pdftoppm`이 필요합니다. 둘이 없으면 미리 보기 단계만 건너뜁니다.

### 쓰는 법

설치 뒤 평소처럼 요청하면 스킬이 자동으로 선택됩니다. 결과물의 형태를 구체적으로 적을수록 좋습니다.

- `첨부 엑셀 기준으로 4분기 럭셔리 브랜드 리뷰 장표 8쪽. 1쪽은 Executive Summary, 브랜드 비교는 BCG 매트릭스로`
- `첨부 PDF를 이사회 보고용 1쪽 요약으로. 수치는 원화 환산, 출처는 쪽 하단에`
- `신제품 런칭 12주 로드맵 장표 1쪽, 간트 형식`

### 알려진 제한

- 일부 템플릿에 인자로 바꿀 수 없는 영문 고정 문구가 있음(예: `phases_table_4`의 "[TIMELINE]", `gantt_timeline`의 "Week", `comparison_table`의 "Criteria")
- LG EI 글꼴이 없는 PC에서는 글꼴이 대체되어 줄바꿈 위치가 달라질 수 있음

### 출처와 라이선스

- 장표 엔진: AX Labs(이승필)의 전략 PPT 엔진, MIT 라이선스([LICENSE](LICENSE))
- 이 저장소의 스킬은 위 엔진에 LG생활건강 CI와 보고 문체 규칙, 문체 점검 도구를 더한 수정판입니다
- LG생활건강의 공식 배포물이 아닙니다
