"""LG H&H (LG생활건강) design tokens for the Strategy PPT engine.

Brand reference (from LG corporate CI + LG H&H PPT template):
    Primary     : LG Red #A50034 (Active Red, point color)
    Supporting  : LG Gray #6B6B6B
    Background  : White #FFFFFF (decks are white-based)
    Dark slides : Black #000000 for impact / cover variants
    Font        : LG EI Headline TTF (Bold) for titles / impact text
                  LG EI Text TTF (Regular) for body / charts / footer
                  These are LG corporate identity fonts and ship with
                  Korean + Latin glyph coverage. On a recipient PC
                  without them installed, the OS falls back to the
                  default sans-serif (Malgun Gothic on Windows, Apple
                  SD Gothic Neo on macOS).

The Palette dataclass keeps the original semantic slot names
(dark_navy / bright_blue / etc.) so every existing slide template still
resolves without code changes. Only the values are remapped to LG CI.

LG Red mapping rationale:
    bright_blue (loudest chart accent) -> #A50034   LG Active Red
    mid_blue    (quiet supporting)      -> #6B6B6B   LG Gray
    light_blue  (tertiary fill)         -> #F2D6DC   LG Red 20% tint
    royal_blue  (readable on accent)    -> #FFFFFF   white on red
    lemon       (HYBE-only accent slot) -> #A50034   same as point
    lemon_50    (light HYBE fill)       -> #FCE7EB
    lemon_ink   (text on accent fill)   -> #FFFFFF

This means existing slide code that references `pal.lemon` for the
bracketed `[Label]:` highlight on impact slides will now render in
LG Red — no template rewrite needed.
"""
from dataclasses import dataclass, field
from pptx.util import Pt, Inches, Emu
from pptx.dml.color import RGBColor


def rgb(hex_str):
    h = hex_str.lstrip("#")
    return RGBColor(int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


@dataclass(frozen=True)
class Palette:
    # Dark backgrounds — pure black for full-bleed cover/impact slides.
    # LG's printed reports stay on white; black is reserved for the
    # single executive-summary "bottom line" slide and the optional cover.
    dark_navy: RGBColor = field(default_factory=lambda: rgb("000000"))
    deep_navy: RGBColor = field(default_factory=lambda: rgb("000000"))

    # Chart accents remapped to LG H&H accent ramp.
    bright_blue: RGBColor = field(default_factory=lambda: rgb("A50034"))
    mid_blue: RGBColor = field(default_factory=lambda: rgb("6B6B6B"))
    light_blue: RGBColor = field(default_factory=lambda: rgb("F2D6DC"))
    royal_blue: RGBColor = field(default_factory=lambda: rgb("FFFFFF"))

    # Anchors
    black: RGBColor = field(default_factory=lambda: rgb("000000"))
    white: RGBColor = field(default_factory=lambda: rgb("FFFFFF"))
    text_dark: RGBColor = field(default_factory=lambda: rgb("000000"))

    # Neutral ramp — LG official gray (#6B6B6B) anchors this scale.
    rule_gray: RGBColor = field(default_factory=lambda: rgb("6B6B6B"))
    light_gray: RGBColor = field(default_factory=lambda: rgb("E5E5E5"))
    soft_gray: RGBColor = field(default_factory=lambda: rgb("F5F5F5"))
    grid_gray: RGBColor = field(default_factory=lambda: rgb("D6D6D6"))
    footer_gray: RGBColor = field(default_factory=lambda: rgb("767676"))
    placeholder_gray: RGBColor = field(default_factory=lambda: rgb("BEBEBE"))

    # Status / RAG — functional semantic colors. status_red is shifted
    # to a warmer crimson so it visually separates from brand LG Red.
    status_green: RGBColor = field(default_factory=lambda: rgb("4CAF50"))
    status_amber: RGBColor = field(default_factory=lambda: rgb("F4C57A"))
    status_red: RGBColor = field(default_factory=lambda: rgb("D32F2F"))

    # Engine-internal slots that the HYBE build used for lemon accents.
    lemon: RGBColor = field(default_factory=lambda: rgb("A50034"))
    lemon_50: RGBColor = field(default_factory=lambda: rgb("FCE7EB"))
    lemon_ink: RGBColor = field(default_factory=lambda: rgb("FFFFFF"))

    # LG H&H semantic aliases — preferred names in new template code.
    lg_red: RGBColor = field(default_factory=lambda: rgb("A50034"))
    lg_gray: RGBColor = field(default_factory=lambda: rgb("6B6B6B"))
    lg_red_tint: RGBColor = field(default_factory=lambda: rgb("FCE7EB"))


@dataclass(frozen=True)
class Typography:
    # LG corporate identity fonts.
    # `family`       — used for body, bullets, axes, footer, table cells.
    # `title_family` — used for slide titles and the cover/impact
    #                  `[Bottom line]:` runs. Engine call sites that
    #                  render titles should reach for title_family;
    #                  everything else uses family.
    # python-pptx stores a single family name per run; the recipient OS
    # picks the closest installed face. If LG EI fonts aren't installed,
    # Malgun Gothic / Apple SD Gothic Neo carry acceptably.
    family: str = "LG EI Text TTF"
    title_family: str = "LG EI Headline TTF"
    # Sizes tuned for LG H&H Korean executive reports (dense layout).
    # Korean conglomerate decks pack 4-6 sub-sections per slide; body
    # size is pulled down from a typical 12pt consulting deck to 11pt
    # so a cell holds 3-5 bullets without overflow. The internal
    # template catalog still respects these sizes through theme.typography.
    title_size: int = 22         # was 24 — a touch tighter so denser pages don't feel top-heavy
    section_title_size: int = 13 # was 14
    body_size: int = 11          # was 12 — most material change for density
    small_size: int = 9          # was 10 — for sub-labels, axes, footnote-like marks
    footer_size: int = 8         # was 9
    chart_label_size: int = 9    # was 10
    chart_axis_size: int = 9     # was 10


@dataclass(frozen=True)
class Layout:
    slide_width_in: float = 13.333
    slide_height_in: float = 7.5
    # Tighter margins than a McKinsey deck — Korean exec reports use
    # the full slide width to fit 4-quadrant grids.
    margin_left_in: float = 0.35   # was 0.45
    margin_right_in: float = 0.35  # was 0.45
    margin_top_in: float = 0.3     # was 0.35
    margin_bottom_in: float = 0.25 # was 0.3
    title_top_in: float = 0.35     # was 0.45 — title pulled tighter to top
    title_height_in: float = 0.6   # was 0.7
    title_underline_top_in: float = 1.0  # was 1.15 — body starts higher
    body_top_in: float = 1.20      # was 1.40 — more vertical room for content
    footer_top_in: float = 7.15
    section_marker_w_in: float = 1.4
    section_marker_h_in: float = 0.3


@dataclass(frozen=True)
class Theme:
    palette: Palette = field(default_factory=Palette)
    typography: Typography = field(default_factory=Typography)
    layout: Layout = field(default_factory=Layout)
    copyright_text: str = "(c) 2026 LG H&H  |  Confidential"


DEFAULT_THEME = Theme()
