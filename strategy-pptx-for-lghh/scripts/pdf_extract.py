"""
pdf_extract.py  -  PDF extractor for strategy-pptx-for-hybe
=============================================================
Primary:  opendataloader-pdf (JVM-based, preserves heading hierarchy,
          table structure, chart number labels)
Fallback: pdfminer.six (pure-Python, works everywhere, lower fidelity)

The fallback kicks in automatically when:
  - Java is not installed, OR
  - opendataloader-pdf is not installed

Usage:
    from pdf_extract import extract_pdf
    result = extract_pdf("/path/to/report.pdf")

    print(result["markdown"])     # full text as Markdown
    print(result["sections"])     # [{heading, level, content}]
    print(result["tables"])       # Markdown pipe-tables (ODL only)
    print(result["numbers"])      # all numeric values, deduped+sorted
    print(result["engine"])       # "opendataloader-pdf" | "pdfminer"
    print(result["engine_note"])  # human-readable reason for choice
"""
from __future__ import annotations
import os
import re
import shutil
import subprocess
import tempfile
import time


# ---------------------------------------------------------------------------
# Environment probes (run once at import, cheap)
# ---------------------------------------------------------------------------

def _java_available() -> bool:
    try:
        subprocess.run(["java", "-version"], capture_output=True, timeout=5)
        return True
    except (FileNotFoundError, subprocess.TimeoutExpired):
        return False


def _odl_available() -> bool:
    try:
        import opendataloader_pdf  # noqa: F401
        return True
    except ImportError:
        return False


_JAVA_OK = _java_available()
_ODL_OK  = _odl_available()


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

def extract_pdf(
    pdf_path: str,
    output_dir: str | None = None,
    cleanup: bool = False,
    force_engine: str | None = None,
) -> dict:
    """
    Extract structured content from pdf_path.

    Returns dict with keys:
      markdown, sections, tables, numbers, images,
      engine, engine_note, json_path, md_path, output_dir
    """
    pdf_path = os.path.abspath(pdf_path)
    if not os.path.exists(pdf_path):
        raise FileNotFoundError(f"PDF not found: {pdf_path}")

    use_odl = _decide_engine(force_engine)
    if use_odl:
        return _extract_odl(pdf_path, output_dir, cleanup)
    else:
        return _extract_pdfminer(pdf_path)


def _decide_engine(force_engine: str | None) -> bool:
    if force_engine == "pdfminer":
        return False
    if force_engine == "odl":
        if not _ODL_OK:
            raise RuntimeError("opendataloader-pdf not installed.")
        if not _JAVA_OK:
            raise RuntimeError("Java not found on PATH. Install Java 8+ from https://adoptium.net")
        return True
    return _ODL_OK and _JAVA_OK


# ---------------------------------------------------------------------------
# Engine A: opendataloader-pdf (high fidelity)
# ---------------------------------------------------------------------------

def _extract_odl(pdf_path: str, output_dir: str | None, cleanup: bool) -> dict:
    import opendataloader_pdf

    if output_dir is None:
        output_dir = tempfile.mkdtemp(prefix="odl_hybe_")
    else:
        os.makedirs(output_dir, exist_ok=True)

    opendataloader_pdf.convert(
        input_path=[pdf_path],
        output_dir=output_dir,
        format="markdown,json",
        quiet=True,
    )

    base      = os.path.splitext(os.path.basename(pdf_path))[0]
    md_path   = os.path.join(output_dir, base + ".md")
    json_path = os.path.join(output_dir, base + ".json")

    if not os.path.exists(md_path):
        raise RuntimeError(f"ODL did not produce {md_path}. Check Java installation.")

    with open(md_path, encoding="utf-8") as f:
        markdown = f.read()

    result = {
        "markdown"    : markdown,
        "sections"    : _parse_sections(markdown),
        "tables"      : _parse_tables(markdown),
        "numbers"     : _parse_numbers(markdown),
        "images"      : _parse_images(markdown),
        "engine"      : "opendataloader-pdf",
        "engine_note" : "Full fidelity: heading hierarchy, tables, chart numbers preserved.",
        "json_path"   : json_path if os.path.exists(json_path) else None,
        "md_path"     : md_path,
        "output_dir"  : output_dir,
    }

    if cleanup:
        shutil.rmtree(output_dir, ignore_errors=True)
        result.update({"output_dir": None, "md_path": None, "json_path": None})

    return result


# ---------------------------------------------------------------------------
# Engine B: pdfminer.six (fallback)
# ---------------------------------------------------------------------------

def _extract_pdfminer(pdf_path: str) -> dict:
    try:
        from pdfminer.high_level import extract_text as _extract_text
    except ImportError:
        raise ImportError(
            "Neither opendataloader-pdf+Java nor pdfminer.six is available.\n"
            "Run: pip install pdfminer.six"
        )

    if not _JAVA_OK and _ODL_OK:
        note = "Fallback: Java not found. Install Java 8+ from https://adoptium.net for better extraction."
    elif not _ODL_OK:
        note = "Fallback: opendataloader-pdf not installed. Run: pip install opendataloader-pdf"
    else:
        note = "Fallback mode (pdfminer)."

    markdown = _extract_text(pdf_path)

    return {
        "markdown"    : markdown,
        "sections"    : _parse_sections(markdown),
        "tables"      : [],
        "numbers"     : _parse_numbers(markdown),
        "images"      : [],
        "engine"      : "pdfminer",
        "engine_note" : note,
        "json_path"   : None,
        "md_path"     : None,
        "output_dir"  : None,
    }


# ---------------------------------------------------------------------------
# Parsing helpers
# ---------------------------------------------------------------------------

def _parse_sections(markdown: str) -> list:
    lines    = markdown.splitlines()
    sections = []
    current  = None

    for line in lines:
        m = re.match(r"^(#{1,6})\s+(.*)", line)
        if m:
            if current is not None:
                current["content"] = current["content"].strip()
                sections.append(current)
            current = {"heading": m.group(2).strip(), "level": len(m.group(1)), "content": ""}
        elif current is not None:
            current["content"] += line + "\n"

    if current is not None:
        current["content"] = current["content"].strip()
        sections.append(current)

    return sections


def _parse_tables(markdown: str) -> list:
    tables = []
    buf    = []

    for line in markdown.splitlines():
        s = line.strip()
        if s.startswith("|") and s.endswith("|"):
            buf.append(line)
        else:
            if len(buf) >= 2:
                tables.append("\n".join(buf))
            buf = []

    if len(buf) >= 2:
        tables.append("\n".join(buf))

    return tables


def _parse_numbers(markdown: str) -> list:
    raw  = re.findall(r"\b\d+(?:[,\.]\d+)*\b", markdown)
    nums = set()
    for tok in raw:
        try:
            nums.add(float(tok.replace(",", "")))
        except ValueError:
            pass
    return sorted(nums)


def _parse_images(markdown: str) -> list:
    return re.findall(r"!\[.*?\]\(.*?\)", markdown)


# ---------------------------------------------------------------------------
# Diagnostic
# ---------------------------------------------------------------------------

def check_environment() -> None:
    print("=== pdf_extract environment check ===")
    print(f"  Java available     : {'YES' if _JAVA_OK else 'NO  <- install from https://adoptium.net'}")
    print(f"  opendataloader-pdf : {'YES' if _ODL_OK else 'NO  <- pip install opendataloader-pdf'}")
    engine = "opendataloader-pdf (full fidelity)" if (_JAVA_OK and _ODL_OK) else "pdfminer (fallback)"
    print(f"  Active engine      : {engine}")
    print()


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    import sys

    check_environment()

    if len(sys.argv) < 2:
        print("Usage: python pdf_extract.py <path_to_pdf> [output_dir]")
        sys.exit(1)

    out_dir = sys.argv[2] if len(sys.argv) > 2 else None
    t0  = time.time()
    res = extract_pdf(sys.argv[1], output_dir=out_dir)
    elapsed = time.time() - t0

    print(f"=== Extraction complete ({elapsed:.1f}s) | engine: {res['engine']} ===")
    if res["engine_note"]:
        print(f"    {res['engine_note']}")
    print(f"Sections : {len(res['sections'])}")
    print(f"Tables   : {len(res['tables'])}")
    print(f"Numbers  : {len(res['numbers'])} unique values")
    print("\n--- Sections ---")
    for s in res["sections"]:
        print(f"  {'#' * s['level']} {s['heading']}")
    print("\n--- Numbers (first 20) ---")
    print(res["numbers"][:20])
