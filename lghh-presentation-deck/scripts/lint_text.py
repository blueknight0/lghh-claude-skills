#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""장표(.pptx) 문구의 문체 점검 도구.

references/tone.md(lghh-report-style)·WRITING_STYLE.md(strategy-pptx-for-lghh)의 규칙에 어긋나는 문구를 찾아 슬라이드 번호, 위치,
해당 문구, 고치는 방향을 출력한다. 파일은 고치지 않는다. 표준 라이브러리만 쓴다.

    python lint_text.py deck.pptx                # 목록 출력
    python lint_text.py deck.pptx --json         # JSON 출력
    python lint_text.py deck.pptx --errors-only  # 오류만 출력
    python lint_text.py deck.pptx --notes        # 발표자 노트도 점검
    python lint_text.py draft.txt                # 한 줄에 문구 하나씩 적은 글 파일 점검

오류(고쳐야 함): 문장 끝 마침표, '~다'·'~니다' 종결, 줄표 부연, '아니라' 대조 구문
경고(문맥 확인): 비유·과장 표현, 근거 없는 최상급, 의문문, 외화 금액의 원화 환산 누락,
                중국어·일본어 원문의 한국어 병기 누락, 템플릿 자리표시자 잔존, 기준 없는 증감 표기

종료 코드: 0 = 오류 없음(경고는 있을 수 있음), 1 = 오류 있음, 2 = 파일을 읽지 못함
"""
from __future__ import annotations

import argparse
import json
import posixpath
import re
import sys
import zipfile
import xml.etree.ElementTree as ET

A = "{http://schemas.openxmlformats.org/drawingml/2006/main}"
P = "{http://schemas.openxmlformats.org/presentationml/2006/main}"
C = "{http://schemas.openxmlformats.org/drawingml/2006/chart}"
R = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"
PKG_REL = "{http://schemas.openxmlformats.org/package/2006/relationships}"

ERR, WARN = "오류", "경고"


# ───────────────────────── 글자 꺼내기 ─────────────────────────

def _parse(z: zipfile.ZipFile, name: str) -> ET.Element:
    data = z.read(name)
    if b"<!DOCTYPE" in data or b"<!ENTITY" in data:
        raise ValueError(f"{name}: DTD 선언이 있는 XML은 읽지 않음")
    return ET.fromstring(data)


def _rels(z: zipfile.ZipFile, names: set, part: str) -> dict:
    folder, fname = posixpath.split(part)
    rel_part = posixpath.join(folder, "_rels", fname + ".rels")
    out = {}
    if rel_part not in names:
        return out
    for rel in _parse(z, rel_part).findall(PKG_REL + "Relationship"):
        if rel.get("TargetMode") == "External":
            continue
        target = rel.get("Target", "")
        if target.startswith("/"):
            target = target.lstrip("/")
        else:
            target = posixpath.normpath(posixpath.join(folder, target))
        out[rel.get("Id")] = (rel.get("Type", ""), target)
    return out


def _slide_parts(z: zipfile.ZipFile, names: set) -> list:
    """발표 순서대로 슬라이드 파트 이름을 돌려준다."""
    try:
        pres = _parse(z, "ppt/presentation.xml")
        rels = _rels(z, names, "ppt/presentation.xml")
        order = []
        id_list = pres.find(P + "sldIdLst")
        for sid in (id_list if id_list is not None else []):
            rid = sid.get(R + "id")
            if rid in rels and rels[rid][1] in names:
                order.append(rels[rid][1])
        if order:
            return order
    except Exception:
        pass
    found = [n for n in names if re.fullmatch(r"ppt/slides/slide\d+\.xml", n)]
    return sorted(found, key=lambda n: int(re.search(r"(\d+)\.xml$", n).group(1)))


def _para_text(p: ET.Element) -> str:
    out = []
    for ch in p:
        if ch.tag == A + "r":
            t = ch.find(A + "t")
            if t is not None and t.text:
                out.append(t.text)
        elif ch.tag == A + "br":
            out.append("\n")
        elif ch.tag == A + "fld":
            kind = (ch.get("type") or "").lower()
            if kind.startswith("slidenum") or kind.startswith("datetime"):
                continue
            t = ch.find(A + "t")
            if t is not None and t.text:
                out.append(t.text)
    return "".join(out)


_SHAPES = {P + "sp", P + "pic", P + "graphicFrame", P + "grpSp", P + "cxnSp"}
_SKIP_PLACEHOLDERS = {"sldNum", "dt", "ftr", "hdr"}


def _shape_info(el: ET.Element):
    for nv in el:
        if nv.tag.startswith(P + "nv"):
            c = nv.find(P + "cNvPr")
            ph = nv.find(P + "nvPr/" + P + "ph")
            return (c.get("name") if c is not None else None,
                    ph.get("type") if ph is not None else None)
    return None, None


def _walk(el: ET.Element, where: str, out: list) -> None:
    if el.tag in _SHAPES:
        name, ph = _shape_info(el)
        if ph in _SKIP_PLACEHOLDERS:
            return
        if name:
            where = name
    if el.tag == A + "tbl":
        for ri, tr in enumerate(el.findall(A + "tr"), 1):
            for ci, tc in enumerate(tr.findall(A + "tc"), 1):
                for p in tc.iter(A + "p"):
                    text = _para_text(p)
                    if text.strip():
                        out.append((f"{where} 표 {ri}행 {ci}열", text))
        return
    if el.tag == A + "p":
        text = _para_text(el)
        if text.strip():
            out.append((where, text))
        return
    for ch in el:
        _walk(ch, where, out)


def _chart_texts(root: ET.Element) -> list:
    out, seen = [], set()
    for p in root.iter(A + "p"):
        text = _para_text(p)
        if text.strip() and ("차트 글자", text) not in seen:
            seen.add(("차트 글자", text))
            out.append(("차트 글자", text))
    for tag in (C + "cat", C + "tx"):
        for el in root.iter(tag):
            for v in el.iter(C + "v"):
                if v.text and v.text.strip() and ("차트 항목·계열 이름", v.text) not in seen:
                    seen.add(("차트 항목·계열 이름", v.text))
                    out.append(("차트 항목·계열 이름", v.text))
    return out


def read_pptx(path: str, notes: bool = False) -> list:
    """[(슬라이드 번호, 위치, 문단 글자)] 목록을 돌려준다."""
    items = []
    with zipfile.ZipFile(path) as z:
        names = set(z.namelist())
        for no, part in enumerate(_slide_parts(z, names), 1):
            found = []
            _walk(_parse(z, part), "슬라이드", found)
            for rid, (kind, target) in _rels(z, names, part).items():
                if target not in names:
                    continue
                if kind.endswith("/chart"):
                    found += _chart_texts(_parse(z, target))
                elif notes and kind.endswith("/notesSlide"):
                    note_found = []
                    _walk(_parse(z, target), "노트", note_found)
                    found += [("노트", t) for _, t in note_found]
            items += [(no, where, text) for where, text in found]
    return items


def read_text(path: str) -> list:
    with open(path, encoding="utf-8-sig") as f:
        return [(0, f"{i}행", line.rstrip("\n")) for i, line in enumerate(f, 1) if line.strip()]


# ───────────────────────── 점검 규칙 ─────────────────────────

_CLOSERS = "\"'”’)]〉》」』*"
_ABBR_WORDS = {"inc", "ltd", "co", "corp", "etc", "vs", "no", "dr", "jr", "sr", "st", "mr", "ms",
               "mrs", "prof", "approx", "est", "avg", "al", "pp", "fig", "vol", "ver"}
_ABBR_END = re.compile(r"(?:(?<![A-Za-z])(?:%s)\.|(?:[A-Za-z]\.){2,})$" % "|".join(sorted(_ABBR_WORDS)), re.I)
_MID_KO = re.compile(r"[가-힣\)\]%”’\"']\.(?=\s+\S)")
_MID_EN = re.compile(r"(?<![A-Za-z])([A-Za-z]{2,})\.(?=\s+[A-Z가-힣])")


def _check_period(line: str) -> list:
    hits = []
    core = line.rstrip()
    while core and core[-1] in _CLOSERS:
        core = core[:-1].rstrip()
    if core.endswith(".") and not core.endswith(".."):
        body = core[:-1].rstrip()
        if body and not re.fullmatch(r"\d{1,3}", body) and not _ABBR_END.search(core):
            hits.append(("마침표", ERR, "문장 끝 마침표를 뺀다", core[-14:]))
    for m in _MID_KO.finditer(line):
        hits.append(("마침표", ERR, "한 문구에 문장이 둘 이상이면 글머리 문단을 나누거나 쉼표로 잇고 마침표를 뺀다",
                     line[max(0, m.start() - 10):m.end() + 6]))
    for m in _MID_EN.finditer(line):
        if m.group(1).lower() not in _ABBR_WORDS:
            hits.append(("마침표", ERR, "한 문구에 문장이 둘 이상이면 글머리 문단을 나누거나 쉼표로 잇고 마침표를 뺀다",
                         line[max(0, m.start() - 10):m.end() + 6]))
    return hits


_HANGUL_RUN = re.compile(r"[가-힣]+")
_AFTER_SENTENCE = re.compile(r"$|[\s.,;:!?()\[\]\"'”’…*]")
# '다'로 끝나지만 서술어가 아닌 낱말
_NOUN_DA = ("어젠다", "아젠다", "프로파간다", "베란다", "우간다", "르완다", "혼다", "판다", "사이다",
            "아이다", "미란다", "아만다", "완다", "푸루이다")
_CJK_CHAR = re.compile(r"[一-鿿ぁ-ゖァ-ー]")
_PLAIN_DA = ("같다", "많다", "높다", "낮다", "적다", "작다", "없다", "않다", "싶다", "좋다", "쉽다", "어렵다",
             "크다", "길다", "짧다", "넓다", "좁다", "다르다", "빠르다", "느리다", "늘다", "줄다", "받다", "얻다",
             "맞다", "깊다", "멀다", "가깝다", "새롭다", "되다")


def _jong(ch: str) -> int:
    code = ord(ch) - 0xAC00
    return code % 28 if 0 <= code < 11172 else -1


def _check_da(line: str) -> list:
    hits = []
    for m in _HANGUL_RUN.finditer(line):
        tok = m.group(0)
        if len(tok) < 2 or not tok.endswith("다") or tok.endswith(_NOUN_DA):
            continue
        if not _AFTER_SENTENCE.match(line, m.end()):
            continue
        # 华熙生物(화시바이오)처럼 원문 뒤 괄호에 적은 발음 표기는 서술어로 보지 않는다
        if (m.start() >= 2 and line[m.start() - 1] == "(" and _CJK_CHAR.match(line[m.start() - 2])
                and line[m.end():m.end() + 1] == ")"):
            continue
        jong = _jong(tok[-2])
        polite = tok.endswith("니다") and len(tok) >= 3 and _jong(tok[-3]) == 17   # ~습니다, ~입니다
        plain = (jong in (20, 4)                                                  # ~했다, ~있다 / ~한다, ~된다
                 or (len(tok) >= 3 and tok.endswith(("이다", "하다")))
                 or tok.endswith(_PLAIN_DA))
        if polite or plain:
            hits.append(("~다 종결", ERR, "명사 또는 '~임·~됨·~음·~함'으로 끝낸다", tok))
    return hits


# 줄표(—)는 글자 사이에 있으면 부연으로 본다. 짧은 줄표(–)는 띄어 쓴 경우만 부연으로 보고,
# '원료–처방–공정'처럼 붙여 쓴 연결 표기와 '2020–2024' 같은 범위 표기는 걸지 않는다.
_DASH = re.compile(r"(?<=[가-힣A-Za-z\)\]%”’\"'])(?:\s*[—―]\s*|\s+–\s*|\s*–\s+)(?=\S)")
_SPACED_HYPHEN = re.compile(r"(?<=[가-힣\)\]%])\s+-\s+(?=[가-힣A-Za-z(\[“‘\"'])")


def _check_dash(line: str) -> list:
    hits = []
    for m in _DASH.finditer(line):
        hits.append(("줄표 부연", ERR, "줄표로 덧붙이지 말고 괄호를 쓰거나 문구를 나눈다",
                     line[max(0, m.start() - 10):m.end() + 10]))
    for m in _SPACED_HYPHEN.finditer(line):
        hits.append(("줄표 부연", WARN, "붙임표로 덧붙인 설명이면 괄호를 쓰거나 문구를 나눈다",
                     line[max(0, m.start() - 10):m.end() + 10]))
    return hits


_CONTRAST = re.compile(r"아니라|아니고")
_CONTRAST_ADN = re.compile(r"[이가은는도] 아닌(?=[\s,]|$)|아니며")


def _check_contrast(line: str) -> list:
    hits = []
    for m in _CONTRAST.finditer(line):
        hits.append(("대조 구문", ERR, "'A가 아니라 B' 꼴을 풀어 B를 긍정문으로 쓴다",
                     line[max(0, m.start() - 12):m.end() + 8]))
    for m in _CONTRAST_ADN.finditer(line):
        hits.append(("대조 구문", WARN, "대조를 위한 부정이면 긍정 표현으로 바꾼다(예: '비계열 기업')",
                     line[max(0, m.start() - 12):m.end() + 8]))
    return hits


# (정규식, 고치는 방향). 글자 그대로의 뜻으로 쓴 경우에는 그대로 둔다.
_FIGURATIVE = [
    (r"넘어가|넘어간|넘어갔|넘어오", "이전·이동 등 사실 표현으로 쓴다"),
    (r"넘기|넘긴|넘겼|넘겨", "이관·양도·매각 등 사실 표현으로 쓴다"),
    (r"묶어|묶는|묶은|묶인|묶였|묶고", "결합·통합·공동 조달 등 사실 표현으로 쓴다"),
    (r"가른|가르는|갈랐|갈린|갈리", "차이 요인·구분 기준으로 쓴다"),
    (r"(?:전략|계획|판|구조|틀|일정|포트폴리오|예산)[을를은는]?\s?(?:다시\s?)?(?:짜|짰|짠)", "수립·설계·재편 등 사실 표현으로 쓴다"),
    (r"지킨|지키는|지켜|지켰", "유지·자체 보유·준수 등 사실 표현으로 쓴다"),
    (r"키운|키우는|키웠|키우고|키워(?!드)", "확대·육성·축적 등 사실 표현으로 쓴다"),
    (r"역전", "순위·수치의 변화로 쓴다"),
    (r"힘입어", "'~의 영향으로', '~으로'로 쓴다"),
    (r"견인", "'~로 증가', '증가분의 OO% 차지'처럼 수치로 쓴다"),
    (r"발목을? ?잡|날개를 달|날개 돋", "제약 요인 또는 증가 폭을 수치로 쓴다"),
    (r"승부수|게임 ?체인저|골든 ?타임|청신호|적신호|빨간불|직격탄|돌파구|쌍끌이|박차|신호탄|마중물|디딤돌"
     r"|걸림돌|교두보|텃밭|블루오션|레드오션|쓰나미|지각 ?변동|양날의 검|두 마리 토끼|퀀텀 ?점프|급물살|물꼬"
     r"|포문|독주|질주|성장 ?엔진|효자|성적표|진검승부|각축|아성|철옹성|불모지|황금알|러브콜|훈풍|역풍|순풍"
     r"|먹구름|(?<![가-힣])판을 |새 판", "관용적 비유를 빼고 사실·수치로 쓴다"),
    (r"마치 ", "직유를 빼고 사실로 쓴다"),
]
_HYPE = [
    (r"획기적|압도적|놀라운|눈부신|폭발적|파격적|독보적|유례없|전례 ?없|초격차|역대급|명실상부|단연"
     r"|(?:역대|사상) ?(?:최대|최고|최저)",
     "평가 수식어를 빼고 수치·순위·비교 기준을 쓴다"),
    (r"진정한|그 이상|[을를] 넘어(?![가간갔오온왔])|패러다임|새로운 장을|시대를 여",
     "수사 표현을 빼고 변화의 내용을 쓴다"),
    (r"(?:국내|세계|업계|글로벌|아시아) ?(?:최초|유일|최고|최대)|유일한|유일하게|처음으로|최초로",
     "근거(조사 기관, 기준 시점, 범위)를 같은 문구에 적거나 확인된 사실만 쓴다"),
]


def _check_wording(line: str) -> list:
    hits = []
    for pattern, hint in _FIGURATIVE:
        for m in re.finditer(pattern, line):
            hits.append(("비유 표현", WARN, hint, line[max(0, m.start() - 10):m.end() + 8]))
    for pattern, hint in _HYPE:
        for m in re.finditer(pattern, line):
            hits.append(("과장·단정 표현", WARN, hint, line[max(0, m.start() - 10):m.end() + 8]))
    if line.rstrip().endswith(("?", "？")):
        hits.append(("의문문", WARN, "의문문 대신 결론이나 확인 항목을 명사형으로 쓴다(예: '~ 여부')", line.strip()[-16:]))
    return hits


_FOREIGN_MONEY = re.compile(
    r"[$€¥£]\s?\d|\d[\d,.]*\s*(?:조|억|만|천|백)*\s*(?:달러|유로|위안|파운드|엔)(?![가-힣])"
    r"|(?<![A-Za-z])(?:USD|EUR|CNY|RMB|JPY|GBP)(?![A-Za-z])")
_WON = re.compile(r"\d[\d,.]*\s*(?:조|억|만|천|백)*\s*원")


# 템플릿 기본값이 그대로 찍힌 문구(예: [Insert subtitle], 1. xx, Section marker, [Data], %)
_PLACEHOLDER = re.compile(
    r"^\[[A-Za-z][^\]]*\](?:, ?\[?[A-Za-z%][^\]]*\]?)?$|\[[Ii]nsert [^\]]*\]|^(?:Source: )?xx$|^1\. xx$"
    r"|^Section marker$|^Key takeaways/main conclusion$|^Description$|20xx")


def _check_placeholder(line: str) -> list:
    if _PLACEHOLDER.search(line):
        return [("자리표시자", WARN, "템플릿 기본 문구가 남아 있음. b.add()에서 실제 값을 주거나 None으로 끈다"
                 "(템플릿이 고정으로 넣는 표식이면 다른 템플릿을 검토)", line[:40])]
    return []


# 기준 없이 부호만 붙인 증감(+18%, +1.4pt)
_SIGNED_CHANGE = re.compile(r"(?<![\w.])[+＋]\s?\d[\d.,]*\s?(?:%p|%|bp|pt)")
_CHANGE_BASE = re.compile(r"대비|전년|전월|전분기|목표|기준|YoY|QoQ|MoM|vs", re.I)


def _check_change(line: str) -> list:
    m = _SIGNED_CHANGE.search(line)
    if m and not _CHANGE_BASE.search(line):
        return [("증감 기준", WARN, "부호만 쓰지 말고 비교 기준을 함께 적는다(예: 전년 동기 대비 18% 증가)",
                 line[max(0, m.start() - 10):m.end() + 6])]
    return []


def _check_money(line: str) -> list:
    m = _FOREIGN_MONEY.search(line)
    if m and not _WON.search(line):
        return [("원화 환산", WARN, "원화 환산액을 앞에 쓰고 원 통화는 괄호로 남긴다(환율은 출처 줄에 표기)",
                 line[max(0, m.start() - 10):m.end() + 10])]
    return []


_CJK = re.compile(r"[一-鿿ぁ-ゖァ-ヺ][一-鿿ぁ-ゖァ-ー]*")
_GLOSS_AFTER = re.compile(r"\s?[A-Za-z0-9·\-]*\s?\((?=[^)]*[가-힣])")
_GLOSS_BEFORE = re.compile(r"[가-힣][^()]{0,30}\(\s*$")


def _check_gloss(slide_lines: list) -> list:
    """슬라이드 단위: 중국어·일본어 원문마다 한국어 뜻이나 발음이 한 번 이상 병기됐는지 본다."""
    text = "\n".join(slide_lines)
    state = {}
    for m in _CJK.finditer(text):
        word = m.group(0)
        if len(word) < 2:      # 中·日·美처럼 한 글자로 쓰는 약칭은 원문 표기로 보지 않는다
            continue
        glossed = bool(_GLOSS_AFTER.match(text, m.end())) or bool(_GLOSS_BEFORE.search(text[max(0, m.start() - 40):m.start()]))
        state[word] = state.get(word, False) or glossed
    return [("외국어 병기", WARN, "한국어 뜻이나 발음을 괄호로 병기한다(예: 华熙生物(화시바이오))", w)
            for w, ok in state.items() if not ok]


def lint_items(items: list) -> list:
    """items: [(슬라이드 번호, 위치, 문단 글자)] → 걸린 항목 목록"""
    findings = []
    by_slide = {}
    for no, where, text in items:
        for line in text.split("\n"):
            line = line.strip()
            if not line:
                continue
            by_slide.setdefault(no, []).append(line)
            hits = (_check_period(line) + _check_da(line) + _check_dash(line)
                    + _check_contrast(line) + _check_wording(line) + _check_money(line)
                    + _check_placeholder(line) + _check_change(line))
            for rule, level, hint, frag in hits:
                findings.append({"slide": no, "where": where, "rule": rule, "level": level,
                                 "match": frag.strip(), "hint": hint, "text": line})
    for no, lines in by_slide.items():
        for rule, level, hint, frag in _check_gloss(lines):
            findings.append({"slide": no, "where": "슬라이드 전체", "rule": rule, "level": level,
                             "match": frag, "hint": hint, "text": frag})
    findings.sort(key=lambda f: (f["slide"], f["level"] != ERR))
    return findings


def lint_file(path: str, notes: bool = False) -> dict:
    items = read_pptx(path, notes=notes) if path.lower().endswith((".pptx", ".potx")) else read_text(path)
    findings = lint_items(items)
    counts = {}
    for f in findings:
        key = (f["level"], f["rule"])
        counts[key] = counts.get(key, 0) + 1
    return {
        "file": path,
        "slides": len({no for no, _, _ in items}),
        "paragraphs": len(items),
        "errors": sum(1 for f in findings if f["level"] == ERR),
        "warnings": sum(1 for f in findings if f["level"] == WARN),
        "counts": {f"{level} {rule}": n for (level, rule), n in sorted(counts.items())},
        "findings": findings,
    }


def _print_report(result: dict, errors_only: bool) -> None:
    current = None
    for f in result["findings"]:
        if errors_only and f["level"] != ERR:
            continue
        if f["slide"] != current:
            current = f["slide"]
            print(f"\n■ 슬라이드 {current}" if current else "\n■ 본문")
        print(f"  [{f['level']}] {f['rule']} | {f['where']} | {f['hint']}")
        shown = f["text"] if len(f["text"]) <= 110 else f["text"][:107] + "..."
        print(f"        {shown}")
        if f["match"] and f["match"] != f["text"]:
            print(f"        걸린 부분: {f['match']}")
    detail = ", ".join(f"{k} {v}건" for k, v in result["counts"].items()) or "걸린 항목 없음"
    print(f"\n요약: {result['file']} | 슬라이드 {result['slides']}장, 문단 {result['paragraphs']}개 | "
          f"오류 {result['errors']}건, 경고 {result['warnings']}건 ({detail})")
    if result["errors"]:
        print("오류는 빌드 스크립트의 문구를 고쳐 다시 빌드한 뒤 0건이 될 때까지 반복한다")


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="장표(.pptx) 문구의 문체 점검")
    ap.add_argument("paths", nargs="+", help=".pptx 파일 또는 한 줄에 문구 하나씩 적은 글 파일")
    ap.add_argument("--json", action="store_true", help="JSON으로 출력")
    ap.add_argument("--errors-only", action="store_true", help="오류만 출력")
    ap.add_argument("--notes", action="store_true", help="발표자 노트도 점검")
    args = ap.parse_args(argv)
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")
        except Exception:
            pass
    results, failed = [], False
    for path in args.paths:
        try:
            results.append(lint_file(path, notes=args.notes))
        except Exception as exc:   # 읽지 못한 파일은 알리고 다음 파일로 넘어간다
            failed = True
            print(f"읽지 못함: {path} ({type(exc).__name__}: {exc})", file=sys.stderr)
    if args.json:
        print(json.dumps(results if len(results) != 1 else results[0], ensure_ascii=False, indent=2))
    else:
        for result in results:
            _print_report(result, args.errors_only)
    if failed:
        return 2
    return 1 if any(r["errors"] for r in results) else 0


if __name__ == "__main__":
    sys.exit(main())
