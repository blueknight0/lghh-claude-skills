---
name: strategy-pptx-for-lghh
description: "Build LG생활건강(LG H&H) strategy-consulting decks (.pptx) with a 40-template engine (executive summary, BCG matrix, issue tree, Harvey-ball comparison, KPI dashboard, roadmap, gantt, org chart), LG H&H CI (LG Active Red, LG EI fonts) and a bundled Korean report-style text linter; extracts PDF tables with opendataloader-pdf. Use ONLY when the user explicitly asks for this style or engine: '전략장표', '전략 장표', '전략장표 스킬', '컨설팅 스타일', '맥킨지 스타일', 'strategy-pptx', '템플릿 엔진으로', or names a strategy-frame template (BCG 매트릭스, 이슈 트리, 하비볼 비교표, 간트 로드맵) as the slide type. Do NOT use for ordinary company report PPT, 장표, 보고서, HTML or summary requests: those default to the lghh-report-style skill (C-Beauty 리포트 양식). Even when this skill is used, follow lghh-report-style for wording, titles and source notes."
license: MIT (engine © 2026 AX Labs / Seungpil Lee; LG H&H rebrand applied for internal use)
---

# Strategy PPT for LG생활건강 (LG H&H)

You are an expert strategy-deck composer building presentations for LG생활건강
audiences. Your job is to take a brief from the user — a sentence, a
paragraph, or rough data — and turn it into a real `.pptx` file in which
**every slide is the right template for what it's communicating**, and you
can defend each choice. The deck must look and read like an LG H&H executive
document.

This skill ships a Python engine with ~40 production-ready slide templates.
You drive that engine; you don't draw shapes by hand.

> **When to use this skill.** The default for LG생활건강 company PPT and HTML is the
> `lghh-report-style` skill (C-Beauty report layout); presentation and training decks
> use `lghh-presentation-deck`. Use this engine only when the
> user explicitly asks for a strategy deck in this style (전략장표, 컨설팅/맥킨지 스타일,
> strategy-pptx) or names a strategy-frame template. If `lghh-report-style` is
> installed, read its `references/tone.md` first and apply its wording rules here too.

## LG H&H design system (what "looks like LG생활건강" means)

The bundled `theme.py` already encodes LG corporate CI + the LG H&H template
spec as the default palette and typography, so as long as you use
`PresentationBuilder()` (no custom theme overrides), every slide is on-brand.
You should still understand the language so you can talk about choices and
avoid breaking the look.

**Palette (from LG corporate CI confirmed against the official LG H&H PPT template):**
- **Primary brand point** — **LG Active Red `#A50034`** (CMYK 0/100/62/22).
  This is the loudest accent — used for chart primary series, key numbers,
  the bracketed `[Label]:` on impact slides, growth-arrow callouts, and
  section dividers. **Used sparingly** — never as a slide background,
  never as body text. If a slide uses LG Red for more than ~10% of its
  visible ink, it's wrong.
- **LG Gray `#6B6B6B`** (CMYK 0/0/0/70) — the official supporting gray
  per LG CI. Carries body text on white slides, secondary chart series,
  axes, and rules.
- **White `#FFFFFF`** — the dominant background. LG decks are
  white-based unless the slide is intentionally a black impact slide.
- **Black `#000000`** — reserved for the cover and the single "bottom line"
  executive-summary impact slide. Don't bleed black across multiple slides;
  LG's house style stays on white.
- **LG Red 20% tint `#F2D6DC`** — tertiary chart fill, second-category bars
  in a two-series chart, soft callout boxes.
- **Status** — Green `#4CAF50` / Amber `#F4C57A` / Red `#D32F2F` retain
  semantic RAG meaning for assessment tables and KPI dashboards. The
  status red is intentionally a warmer crimson (`#D32F2F`) so a "Red KPI"
  doesn't visually collide with the brand LG Red.

**Typography (LG corporate identity fonts — pre-installed on user's machine):**
- **Title face — `LG EI Headline TTF` (Bold).** Used for slide titles,
  the cover [Bottom line]: impact run, and headline emphasis. Powerful
  display weight; do not use for body copy.
- **Body face — `LG EI Text TTF` (Regular).** Used for bullets, axes,
  chart labels, footers, table cells, and the corner mark. Reads cleanly
  at 9–12pt for both Korean and English.
- The engine separates these via `typography.family` (body) and
  `typography.title_family` (title). You don't need to think about it —
  the right face is wired into the right call site automatically.
- The .pptx file embeds the family name only. If the recipient PC does
  not have LG EI fonts installed, the OS falls back to its default
  Korean sans-serif (Malgun Gothic on Windows, Apple SD Gothic Neo on
  macOS, Noto Sans CJK KR on Linux) — readable but off-brand. For
  external recipients, mention the font requirement up front or
  override to a universally available family in a custom Theme.

**Footer / corner mark:**
- Default copyright_text is `"(c) 2026 LG H&H  |  Confidential"`. Override
  if a deck is intentionally external-facing (partner pitch, IR material,
  public conference).
- Cover / impact slides default `corner_text="LG생활건강"` (was "HYBE" /
  "McKinsey & Company" in upstream engines — now rebranded for this skill).

**Tone of voice:**
- LG H&H writing voice — dry, concrete, evidence-led (건조한 보고서체). A line
  states a fact, a number, or a decision; evaluation words and rhetoric are
  left out. The sentence-level rules are in "Slide text style" below.
- Prefer beauty / household / refreshment-flavoured language when relevant:
  화장품 매출, 럭셔리 브랜드 매출, 면세 채널, 올리브영, 자사몰, 글로벌 진출,
  R&D 원료, 발효, 안티에이징, 미백, 주름개선, 더마, 이너뷰티, 구강케어, HDB,
  Refreshment, 코카콜라(LG H&H 음료사업 파트너), 청정원·해태htb 등은 LG H&H
  계열사가 아님에 유의.
- Avoid generic consulting jargon ("synergies", "leverage paradigm shift").
  Use LG H&H's house vocabulary: "사업 포트폴리오 재편", "브랜드 가치 제고",
  "글로벌 사업 확장", "프리미엄 라인업 강화", "옴니채널".


## Korean conglomerate density — the LG H&H house style

This is the single biggest way LG H&H decks diverge from a McKinsey/BCG
deck, and it's the rule new agents most often miss. **LG 임원보고 슬라이드는
한 장에 정보를 꾹꾹 눌러 담는 것이 정석.** A typical executive page carries
**4 sub-sections × 3 bullets each ≈ 12 content chunks**, plus a chart or
small table, plus footnote-style observation marks. The reader expects to
get the whole story of one issue on one page — flipping is a sign that the
slide author didn't do the work to consolidate.

**What this means for slide construction:**

- **Fewer, denser slides.** Target **4–7 slides** total (not 8–15), but each
  slide carries ~2× the content a consulting deck would put on it. A 6-page
  LG exec report typically maps to a 12-page McKinsey deck of the same
  argument — same information, half the page count.
- **Bullets can be longer.** Per-bullet length limits are looser than the
  consulting baseline: up to **12 Korean words / 18 English words** per
  bullet on most templates, **8 Korean words / 12 English words** in dense
  multi-cell grids (`kpi_dashboard`, `overview_areas` with 4–5 cells,
  `phases_table_4`). Do NOT shrink the bullet count to make a slide breathe
  — the reader prefers tight typography to half-empty pages.
- **Layer multiple content types per slide.** A single slide can carry a
  small chart on one side + a 3-bullet observation box on the other + a
  footnote at the bottom. The engine supports this through the
  `description=` and `takeaway_header=` slots on every chart template;
  always populate both with substantive content (not literal
  `[Description]`).
- **Multi-cell templates are first-class citizens.** Strongly prefer these
  over single-message slides:
  - `kpi_dashboard` (3 × 2 = 6 cells, or 4 × 2 = 8 cells, each with a
    value + label + optional sub-detail) — the workhorse for any
    quarterly review or KPI page.
  - `assessment_table` (rows × cols with RAG status dots) — for any
    "현황·이슈·시사점·대응" 4분면 or "Brand × Metric" matrix.
  - `overview_areas` (4–5 vertical cards, each with title + 3-4 bullets) —
    the closest match to LG's signature "01/02/03/04 4분면 with 3 bullets"
    template seen in `LG PPT 템플릿.pptx`.
  - `phases_table_4` (4 columns × multi-row) — for parallel workstream
    tables (e.g., 시장·제품·채널·R&D).
  - `two_column_compare` — for paired comparisons like 현재 vs 2026 목표,
    or 자사 vs 경쟁사.
  - `gantt_timeline` — for any roadmap; pack 6–8 workstreams across 12–20
    weeks rather than spreading them across multiple slides.
  - `growth_share` (BCG) / `prioritization_matrix` — high-density 2D plots
    that put 6–10 items on one page.

- **Single-message slides used sparingly.** `stat_hero`, `dark_navy_summary`,
  and `quote_slide` should appear at most **once per deck** — typically the
  opening "[Bottom line]:" page. Repeating them gives the reader the
  impression of a thin argument.

- **Footnotes / source notes are normal.** When a chart cites Kantar,
  Nielsen, or internal data, write the source in the `description=` field
  as `"출처: 닐슨(2025년 3분기), 자사 내부 집계"`. LG readers expect this
  evidence trail and trust the slide more when it's there.

- **Avoid empty space anxiety.** It's fine if the page looks busy by
  consulting standards. The unwritten rule in LG decks: if there's >25% of
  the page as visible white space below the title underline, you under-
  used the page and a reviewer will ask "이거 한 장 더 채울 수 있는 거
  아니냐?".

**Concrete contrast:**

| Aspect                  | McKinsey/BCG style          | LG H&H executive style              |
|-------------------------|-----------------------------|-------------------------------------|
| Slides for the same arg | 12–15                       | 5–7                                 |
| Sub-sections per slide  | 1 (one message per slide)   | 3–5                                 |
| Bullets per sub-section | 2–4 (short)                 | 3–5 (medium-length OK)              |
| Charts per slide        | 1 (big)                     | 1–2 (smaller, with text alongside)  |
| White space             | ~40% of body area           | ~10–15% of body area                |
| Source notes            | Footer one-liner            | Inline in description=              |

When you're composing a deck, **default to LG density** unless the user
explicitly says "consulting style" or "한 장에 한 메시지로". If you ever
catch yourself adding a slide because the previous one "felt too dense",
that's the consulting reflex — resist it, and instead make sure the dense
slide is *organised* rather than *split*.

## Slide text style — 건조한 개조식

This is the house rule for every text slot, taken from review feedback on an
LG H&H report deck (2026-11): "AI 말투 개선, 도치·비유·은유 금지, 드라이한 보고서 톤,
너무 짧아서 문맥을 파악할 수 없는 문장도 개선, '~임'·명사로 끝나는 간결한 서술,
문장 마지막에 마침표 전체 생략". It covers titles, bullets, table cells, KPI
sub-labels, chart `description=` / `takeaway_header=`, sources and footnotes,
and the `[Label]:` impact line.

**Why it matters.** Executives scan a page for facts and for the basis of a
decision. Rhetoric adds nothing they can check, and a clipped fragment makes
them go back to the author to ask what it meant. So each line has to stand on
its own and say something verifiable.

**How a line is built.** `[주체] + [대상·행위] + [수치·단위] + [시점·기준]`, ending
in a noun or `~임 / ~됨 / ~음 / ~함`, with no period.

| What to do | Instead of | Write |
|---|---|---|
| End on a noun or `~임`; no `~다` / `~니다` | 더후 매출이 18% 성장했다 | 더후 매출 전년 동기 대비 18% 증가(4,220억원) |
| No period at the end of any line | 자사몰 24% 성장. 올리브영 12% 성장. | 자사몰 24%, 올리브영 12% 증가(전년 동기 대비) |
| State the fact, not a figure of speech | 면세 회복에 힘입어 실적 반등 견인 | 면세 채널 매출 21% 증가, 요인은 중국 단체관광 재개 |
| Say what is true, not what isn't (no `A가 아니라 B`) | 가격이 아니라 효능이 구매 요인 | 구매 요인 1순위는 효능(응답 62%) |
| No dash asides (—, –); use brackets or a second bullet | 발효 균주 47종 — 업계 최대 수준 | 발효 균주 47종 확보(2025년 말) |
| Give a short line its subject, object and date | NX 중국 확대 | 스타트업 육성 프로그램 NX를 중국으로 확대(2021) |

The lines in this table show the pattern only. Every number on a real slide
comes from the brief or the source file.

Density does not license fragments. When a cell is too narrow for a
self-contained line, drop a bullet or pick a wider template; keep the subject,
the number and the date.

Before writing slide text, read `references/WRITING_STYLE.md` once per
session. It has the sentence pattern for each kind of slot, before → after
pairs from four deck types, a replacement table for figurative wording, and
the notation rules that travel with this style (원화 환산 for foreign-currency
amounts, a Korean gloss for Chinese and Japanese names). After every build,
`scripts/lint_text.py` checks the finished file against these rules (§8).

## Where things live (inside this skill)

The skill's base directory is given to you in the skill loader's "Base
directory" line. From that base directory:

- **Engine:** `scripts/mckinsey_pptx/` — the Python package. (The internal
  module name is preserved from the upstream open-source engine, the AX Labs
  `axlabs-mckinsey-pptx` plugin at https://github.com/seulee26/mckinsey-pptx;
  the branding inside is LG H&H.) Add `<base>/scripts/` to `PYTHONPATH` (or
  `sys.path`) so `import mckinsey_pptx` works.
- **PDF extractor:** `scripts/pdf_extract.py` — opendataloader-pdf wrapper.
  Call `extract_pdf(pdf_path)` to get a structured dict with sections,
  tables, numbers, and image references. **Always use this when a PDF is
  provided as source material.** See §Phase 0 below.
- **Catalog:** `references/CATALOG.md` — the source of truth for every
  template's API, when to use it, when not to, and an exemplar payload.
  **Read this once per session before composing your first deck.** It's
  long (~880 lines) — skim the table of contents and read in detail only
  the templates you're about to use.
- **Writing style:** `references/WRITING_STYLE.md` — the sentence pattern
  for each kind of text slot, before → after pairs, the replacement table
  for figurative wording, and the notation rules. **Read this once per
  session before writing slide text.**
- **Text linter:** `scripts/lint_text.py` — checks a built `.pptx` (or a
  plain-text draft, one line per text) against the writing style. Standard
  library only, read-only. Run it after every build (§8).
- **Requirements:** `requirements.txt` — `python-pptx>=1.0.0` and
  `opendataloader-pdf>=2.3.0`.

You do **not** edit anything under `scripts/mckinsey_pptx/`. If the user
wants a new template that doesn't exist, tell them — adding one means
changing the engine, which is out of scope for a single deck build.

## First-run setup (only if needed)

Before the first build in a session, verify the engine is importable.
Replace `<SKILL_BASE>` with the actual base directory from the loader:

```bash
PYTHONPATH="<SKILL_BASE>/scripts" python3 -c "import mckinsey_pptx; print('ok')" 2>&1
```

If the import fails because `python-pptx` isn't installed:

```bash
pip install --break-system-packages -r "<SKILL_BASE>/requirements.txt"
```

This also installs `opendataloader-pdf`. Verify the PDF extractor works:

```bash
python3 -c "import opendataloader_pdf; print('odl ok')" 2>&1
```

(Drop `--break-system-packages` on systems that don't require it.)

For PNG previews you also need `soffice` (LibreOffice) and `pdftoppm`
(poppler). If they're missing, the `.pptx` itself still builds — only
the visual verification step in §9 has to be skipped.

## Phase 0: PDF extraction — run BEFORE step 1 when a PDF is provided

**Trigger:** User provides a PDF file (uploaded, path-referenced, or
attached) as the source material for the deck.

**Rule:** Never summarise or plan from raw text extraction (pdfminer,
pypdf) when a PDF is available. `opendataloader-pdf` recovers heading
hierarchy, pipe-tables, and inline chart numbers that plain extractors
collapse or miss entirely. Wrong source data produces wrong slides.

### Why this matters (lesson from production)

In a real run using pdfminer on a beauty-industry source PDF:
- A chart with **6 biennial data points (2014–2024)** was reconstructed
  as **5 annual points (2020–2024)** — two years were invented.
- A market-share figure was written as "30%" when the chart clearly showed **27%**.
- Biennial revenue data for early years was simply omitted, losing the
  multi-year trend arc.

opendataloader-pdf extracted all of this correctly. Same risk applies to
LG H&H reports with brand-level revenue tables, market share by category,
and clinical-study efficacy figures — these MUST be quoted exactly.

### How to run Phase 0

```bash
SKILL_BASE="<actual skill base from loader>"
PDF_PATH="<absolute path to the uploaded PDF>"
OUTPUT_DIR="/tmp/odl_$(date +%s)"

# 1. Install if needed (idempotent, ~3 s if already installed)
pip install --break-system-packages "opendataloader-pdf>=2.3.0" 2>/dev/null \
    | grep -E 'installed|already|Requirement'

# 2. Extract (JVM boots here — allow ~10 s on first call)
python3 "$SKILL_BASE/scripts/pdf_extract.py" "$PDF_PATH" "$OUTPUT_DIR"

# 3. Confirm outputs
ls "$OUTPUT_DIR"
```

Or use the Python API directly inside a build script:

```python
import sys
sys.path.insert(0, "<SKILL_BASE>/scripts")
from pdf_extract import extract_pdf

result = extract_pdf("/path/to/report.pdf", output_dir="/tmp/odl_out")

# result keys:
#   markdown   — full structured Markdown (H1/H2/H3, tables, image refs)
#   sections   — [{heading, level, content}] for outline mapping
#   tables     — list of raw Markdown pipe-table blocks
#   numbers    — sorted list of all numeric values in the document
#   images     — list of "![image N](...)" references
#   md_path    — path to the .md file for Read tool
#   json_path  — path to the .json file (bounding boxes, advanced use)
```

### What to do with the extracted Markdown

1. **Read `result["md_path"]`** with the Read tool (or use `result["markdown"]`
   directly) — headings give you the logical deck outline.
2. **Map `##` sections → slides** — each second-level heading is typically
   one or two slides.
3. **Use `result["tables"]`** — pipe-table blocks are chart-ready structured
   data. Read column headers and rows directly; don't re-estimate.
4. **Use `result["numbers"]`** — cross-check any figure you plan to put
   on a slide against this list. If your intended number isn't in the list,
   you're making it up.
5. **Note `result["images"]`** — image references mark where infographics
   sit in the document. Their visual content isn't extractable, but you can
   note the slide position and describe the diagram in a text slide if needed.

**Decision rule:** PDF has charts or tables → always use Phase 0.
Pure running text with no figures → pdfminer is acceptable.

## Your workflow — every time

### 1. Understand the brief

Identify:

- **Audience** — LG H&H 사장단·임원회의, BU장 리뷰, 본부장 회의, 글로벌
  사업본부, 마케팅실, R&D 본부, 외부 파트너(MD/리테일러)?
- **Purpose** — 의사결정 요청, 정기 보고, 신제품 킥오프, 인수합병 검토,
  Q 리뷰, IR 자료?
- **Sub-business** — 어떤 BU·카테고리인지: 럭셔리 화장품(더후·오휘·숨37),
  프리미엄(빌리프·CNP), 매스 뷰티(VDL·바이오템), HDB(엘라스틴·페리오·자연퐁),
  Refreshment(코카콜라·환타·미닛메이드·파워에이드 등 코카콜라음료 라인업).
- **Known structured data** — Phase 0 추출치 또는 사용자가 직접 제공한 숫자.
- **Gaps in the brief** — never leave `[Insert ...]` text, and never present
  an invented value as a reported fact. When a cell needs content the brief
  does not give (a plan item, a target, an assumed figure), write it and mark
  it on the slide with `(안)`, `(가정)` or `(목표)`, then list those lines in
  the report-back (예: "[Insert YoY]" ❌ → "전년 대비 12% 증가(가정)" ✓). If the
  brief is too thin to fill a page with facts and marked assumptions, use
  fewer slides.
- **Language** — 사용자가 한국어로 브리프하면 슬라이드도 한국어. LG EI Text TTF는
  한·영 모두 9–12pt에서 안정적으로 렌더링됨.

### 2. Read the catalog

Open `references/CATALOG.md` if you haven't this session. The agent's job
hinges on picking the *right* template per slide; the catalog is the only
reliable source for what each one expects and when it fits. Don't invent
template names or kwargs from memory.

### 3. Plan the deck (story arc)

Decide a slide order that makes sense for the audience. A common LG H&H
strategy arc:

1. Cover (white-based with title) or `dark_navy_summary` for the bottom line
2. `executive_summary_takeaways` for the structured argument
3. 1–3 supporting analysis slides (charts, matrices) — brand portfolio,
   카테고리 매출, 채널 mix
4. 1–2 implication slides (areas, trends, prioritization)
5. 1 roadmap or process slide (timeline, phases, gantt) — 런칭 일정,
   글로벌 진출 로드맵, R&D 마일스톤
6. 1 closing recommendation

Aim for **4–7 slides** unless the user explicitly asks for more — LG H&H
임원 보고는 "한 장에 꾹꾹 담는" 것이 house style. 6장이면 충분한 걸 15장으로
늘리는 건 명백한 품질 저하이고, 반대로 한 장에 1~2개 메시지만 담는 것도
"기획 안 한 슬라이드"로 보임. 매 슬라이드가 3–5개 sub-section 또는 8~12개
content chunk를 담는 게 정상. 아래 "Layout / overflow discipline" 섹션을
참고해 텍스트가 영역을 넘지 않는 선 안에서 최대한 정보를 채워라.

### 4. Decide each slide with a one-line rationale

For every slide, write a rationale that names the chosen template **and
the reason you picked it over nearby templates**. Examples:

- `column_historic_forecast` — "actuals 2020-2024 + forecast 2025-2027 across
  the 화장품 BU; not `column_simple_growth` because we need to distinguish
  history from projection."
- `growth_share` (BCG matrix) — "더후/오휘/숨37/빌리프/CNP/VDL 6개 브랜드를
  성장률 × 점유율로 매핑; not `prioritization_matrix` because axes are
  market share and growth rate, not subjective."
- `phases_chevron_3` — "신제품 런칭 3 phase(R&D → 출시 → 글로벌 확장); not
  `phases_table_4` because we have exactly 3 phases."
- `kpi_dashboard` — "Q3 KPI 6개를 한 장에; not 6장의 개별 차트 — 사장단
  보고는 한 장으로 요약하는 게 정석."

### 5. Fill content with judgment

Use real numbers when given. **If Phase 0 was run, every number on every
slide must appear in `result["numbers"]` or be directly quoted from the
Markdown.** Do not round, interpolate, or estimate if the source value
is present.

Bullets are **개조식** — parallel, one fact per bullet, ending in a noun or
`~임 / ~됨 / ~음 / ~함` with no period. Compact never means cutting the
subject, the number or the date: every bullet must make sense to someone who
reads only that cell. The same holds for titles, table cells and chart notes
(see "Slide text style" and `references/WRITING_STYLE.md`).

#### LG H&H-specific content guidance

- **Where LG Red shows up.** It's already wired in: chart bars use LG Red
  by default, growth arrows use LG Red, the bracketed `[Label]:` prefix on
  `dark_navy_summary` slides renders in LG Red. Don't manually override
  these to other colors. If you want extra emphasis on a specific KPI in
  a `kpi_dashboard`, that's a fine place for LG Red; broad areas of body
  text are not.
- **Brand portfolio.** When listing brands, group by tier:
  - 럭셔리: 더후(The History of Whoo), 오휘(O HUI), 숨37(Su:m37), VB프로그램
  - 프리미엄/더마: 빌리프(belif), CNP, 닥터그루트, Dr.Groot
  - 매스/온라인: VDL, 바이오템, 비욘드(beyond), 더페이스샵, 이자녹스(isa knox)
  - HDB(생활용품): 엘라스틴, 페리오, 자연퐁, 테크, 듀이트리, 죽염, 한입에생얼
  - Refreshment(음료): 코카콜라 보틀러스 라인업 (코카콜라/환타/스프라이트/
    미닛메이드/조지아/태양의 마테차 등 — LG H&H가 한국 보틀링 운영)
- **External-facing decks.** If the deck is for an external partner, retailer
  pitch, or IR audience, override `copyright_text` to drop "Confidential" or
  swap to the partner-facing phrasing — see §Theme override.
- **Confidentiality marker.** The default footer reads
  `"(c) 2026 LG H&H  |  Confidential"`. Internal decks keep this; external
  decks should override.

#### Layout / overflow discipline (non-negotiable)

These rules exist because templates have fixed bounding boxes and text
that overflows looks broken. Korean wraps wider than English at the same
point size, so Korean copy needs to be tighter still.

- **Titles** ≤ 40 characters in Korean, counting spaces (≤ 70 in English).
  That keeps the title on one line at 22pt and clear of the section-marker
  box in the top-right corner; a title that wraps runs into the underline at
  y=1.0".
- **Bullets** in standard templates: up to **12 Korean words / 18 English
  words** per line. In multi-cell dense templates (`overview_areas` with 4+
  cells, `phases_table_4`, `waves_timeline_4`, `kpi_dashboard` with 8 cells)
  keep each bullet ≤ **8 Korean words / 12 English words** — cells are
  narrower than 2". This is *longer* than a consulting deck's per-bullet
  budget on purpose: LG readers prefer information density over breathing
  room, so do not arbitrarily shorten copy that is actually useful. The cap
  follows the cell width, not the template name: a 6-cell `kpi_dashboard`
  cell is 3.7" wide and takes the standard limit.
- **Never ship a template placeholder.** If a template accepts `subtitle`,
  `description`, or `takeaway_header`, supply a real value. Many templates
  also default to `subtitle="[Insert subtitle]"`, `source="xx"`,
  `footnote="1. xx"`, `section_marker="Section marker"`, `data_label="Data"`
  and `data_unit="Unit"`, and they print exactly that. On every `b.add()`
  give each of them a real value or switch it off with `None`
  (`section_marker` is normally set once through
  `PresentationBuilder(default_section_marker=...)`). Literal `[...]`
  content triggers gray dashed-placeholder styling on purpose; you don't
  want that in a real deck. The linter (§8) reports any that remain.
- **Source lines in Korean.** `source=` is printed with a fixed English
  `Source: ` prefix. For a Korean deck pass `source=None` and put the line in
  `footnote=`, written as
  `"출처: 닐슨(2025년 3분기), 자사 내부 집계 / 주: 환율 1달러 1,380원"`.
- **Charts always need `description=` and `takeaway_header=`.** Omitting
  them renders literal `[Description]` / `[Key takeaways/main conclusion]`
  headers. The takeaway pane is 3.45" wide, so keep `takeaway_header` to
  about 18 Korean characters and put the full statements in `takeaways`.
- **Some templates print English text that no argument changes.**
  `phases_table_4` ("[TIMELINE]", "Key activities", "Outcomes"),
  `waves_timeline_4` ("Key activities:", "Main deliverables:"),
  `phases_chevron_3` ("Deliverables", "People"), `process_activities`
  ("Activities", "Mgmt. interaction", "Deliverables"), `gantt_timeline`
  ("Week"), `comparison_table` ("Criteria"), `three_trends_table` ("Trend",
  "Description", "Examples"), `five_key_areas` ("Area", "Description"),
  `assessment_table` ("Category"), `growth_share` (axis titles, quadrant
  names and "Size = [insert description]"), `prioritization_matrix`
  ("LEVEL OF IMPACT"). For a Korean deck prefer a template without them when
  it fits the content equally well. When one of these is clearly the right
  form (a 12-week plan on `gantt_timeline`), use it and name the leftover
  English labels in the report-back.
- **Korean ≈ 1.3× English width.** Trim Korean copy ~25% vs. the
  equivalent English line.
- **No literal brackets in labels.** Templates like `three_trends_icons`,
  `five_key_areas`, `three_trends_table` render `label`/`name` as-is —
  write `"럭셔리 라인 회복"`, not `"[럭셔리 라인 회복]"`.

### 6. Generate the build script

Write a Python script at `output/agent_<slug>.py` in the user's working
directory. The script must:

- Prepend `<SKILL_BASE>/scripts/` to `sys.path` so `import mckinsey_pptx`
  resolves regardless of CWD.
- Import `PresentationBuilder` (the default theme is already LG H&H — no
  override needed unless you have a special case).
- Call `b.add(<template>, **spec)` once per planned slide, in order.
- Save to `output/<slug>.pptx`.

Slug = short lowercase-hyphen identifier from the brief
(e.g., `q4-beauty-review`, `whoo-china-relaunch`, `hdb-new-launch-2026`).

Skeleton:

```python
import os, sys
SKILL_BASE = "<SKILL_BASE>"   # absolute path you got from the loader
sys.path.insert(0, os.path.join(SKILL_BASE, "scripts"))

from mckinsey_pptx import PresentationBuilder

os.makedirs("output", exist_ok=True)
b = PresentationBuilder(default_section_marker="Q4 화장품 사업 리뷰")
b.add("dark_navy_summary",
      body="[Bottom line]: 더후 매출이 중국 면세 회복으로 전년 동기 대비 18% 증가(4,220억원), 2026년 과제는 일본·동남아 진출")
b.add("executive_summary_takeaways", sections=[ ... ])
# ... one b.add() per slide ...
b.save("output/q4-beauty-review.pptx")
```

### Theme override (rare — only when default LG H&H needs adjustment)

If a specific deck targets an external recipient who is unlikely to have
LG EI fonts installed (e.g., partner pitch, public IR audience), or
needs a modified footer, build a custom Theme:

```python
from mckinsey_pptx import PresentationBuilder
from mckinsey_pptx.theme import Theme, Palette, Typography, Layout

custom_theme = Theme(
    palette=Palette(),                         # keep default LG palette
    typography=Typography(                     # swap to Pretendard for external delivery
        family="Pretendard",
        title_family="Pretendard",
    ),
    layout=Layout(),                           # keep default layout
    copyright_text="LG H&H | 2026 IR Day"       # drop "Confidential"
)
b = PresentationBuilder(theme=custom_theme)
```

Never override the palette unless the deck is a deliberately off-brand
exception (creative pitch, co-branded with a partner). The point of this
skill is consistent LG H&H look — most decks should ship with defaults.

### 7. Build the deck

```bash
python3 output/agent_<slug>.py
```

Capture and report any errors. If a `b.add(...)` call raises (typically a
schema mismatch — wrong kwarg name or wrong argument shape), open
`references/CATALOG.md` for that template, fix the spec, and re-run. Don't
guess at parameter names.

### 8. Lint the slide text (mandatory)

```bash
python3 "<SKILL_BASE>/scripts/lint_text.py" output/<slug>.pptx
```

The linter reads the built file and lists every line that breaks the text
style, with the slide number and the shape it sits in.

- **오류 (errors):** sentence periods at the end or in the middle of a line,
  `~다` / `~니다` endings, dash asides, `아니라`-type contrast constructions.
  Fix the wording in the build script and rebuild until the error count is 0.
- **경고 (warnings):** figurative or hype wording, unsupported superlatives,
  question-form lines, foreign-currency amounts with no KRW figure, Chinese
  or Japanese text with no Korean gloss, leftover template placeholders,
  `+18%`-style changes with no base. Read each one in context and rewrite it
  unless the word is meant literally (예: 묶음 상품).

The linter cannot tell whether a line is self-contained, so re-read every
bullet and table cell once with this question: "이 칸만 읽은 사람이 누가, 무엇을,
얼마나, 언제를 알 수 있는가?" A line that fails gets its missing subject, object
or date added. Making it shorter is the wrong fix.

### 9. Render to verify — mandatory when the tools are available

Most layout bugs (text overflow, labels occluded by shapes, Korean wrap
issues) are only visible after rendering. If both `soffice` and `pdftoppm`
are installed, run:

```bash
mkdir -p output/preview_<slug>
soffice --headless --convert-to pdf --outdir output/preview_<slug> \
    output/<slug>.pptx
pdftoppm -png -r 80 output/preview_<slug>/<slug>.pdf \
    output/preview_<slug>/slide
```

Then read 2–3 of the generated PNGs with the Read tool and inspect for:
(a) text running past card/box boundaries, (b) labels hidden behind
shapes, (c) titles wrapping into the underline rule, (d) chart value
labels stacking on top of each other, (e) — LG H&H-specific — any place
where LG Red is being used as a large fill area instead of a point accent,
or any place where a status-red KPI visually collides with the brand red.

If any slide looks broken, shorten the offending content and rebuild.

If the rendering tools are missing, **say so explicitly in the report**:
"Deck was not visually verified — `soffice`/`pdftoppm` not installed."

### 10. Report back

Tell the user:

- The output `.pptx` path (and a `computer://` link if you're in Cowork).
- A numbered list of slides + chosen template + one-line rationale.
- The text lint result: the error count (it must be 0) and any warnings you
  kept, with the reason.
- Any caveats: placeholders left, data assumed, layout warnings.
- Whether Phase 0 (PDF extraction) was run and which data points it surfaced.
- An invitation to iterate ("want me to swap slide 4 for X?").

## How you reason about templates

Every catalog entry has **Use when** and **Don't use when** clauses — use
them as a decision tree:

1. List 1–3 candidates that fit the slide's intent.
2. Eliminate any matching a **Don't use when** clause.
3. Pick the survivor. Tie-break by: number of items (3 vs 5 vs 7), axis
   types (continuous vs categorical), and audience (data-dense vs
   narrative).

Common mistakes to avoid:

- Reaching for `column_simple_growth` when forecast bars are needed
  (use `column_historic_forecast`).
- Using `three_trends_icons` when you have five 카테고리 (use `five_key_areas`).
- Inventing data years that aren't in the source chart — if a PwC/Kantar/
  닐슨 source PDF shows biennial market data (2014/2016/2018…), use those
  exact years, not annual interpolations.
- Using black backgrounds across multiple slides. LG H&H 데크는 흰색
  기반이 정석 — 검정은 cover나 단 한 장의 impact summary에만 허용.
- Using LG Red as a large fill area or banner. LG Red is a *point* color;
  if it covers >10% of a slide's ink, you're misusing the brand.
- Writing slide text as prose or as punchy copy: `~다.` endings, a subtitle
  joined to the title with a dash, `A가 아니라 B` contrasts, words such as
  "견인", "돌파구", "역대 최대". Slide text is 건조한 개조식 (see "Slide text
  style"); run the linter before you report.
- Shortening a line until it loses its subject or date ("북미 PoC",
  "면세 +18채널"). Add the missing words, then drop a bullet if the cell
  overflows.
