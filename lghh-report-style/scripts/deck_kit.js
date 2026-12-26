'use strict';
/**
 * deck_kit.js — 회사 보고서 양식(고밀도 리포트 양식) pptxgenjs 헬퍼
 *
 * 캔버스: A4 가로 11.693 x 8.268 in(기본). 좌표는 13.333 x 7.5 설계 좌표로 쓰고 canvas.js가 환산한다. create(pres, { canvas: 'wide' })면 16:9.
 * 글꼴: 나눔스퀘어 네오(create(pres, { font })로 변경 가능)
 *
 * 사용법
 *   const pptxgen = require('pptxgenjs');
 *   const kit = require('<skill dir>/scripts/deck_kit.js');
 *   const pres = new pptxgen();
 *   const K = kit.create(pres, { deckTitle: '보고서 제목' });
 *   K.cover({ title, subtitle, date });
 *   const s = K.slide({ section: '1. 현황', tag: '1. 현황', title: '시장 현황' });
 *   K.lead(s, '시장은 **180조원** 규모임.');
 *   K.label(s, '표 제목', 0.45, 1.72, 6);
 *   K.table(s, { x: 0.45, y: 2.0, w: 6, colW: [1.2, 4.8], header: ['구분', '내용'], rows: [['시장', '...']] });
 *   K.implication(s, ['첫 줄', '둘째 줄']);
 *   K.source(s, '자료: ...');
 *   await pres.writeFile({ fileName: 'out.pptx' });
 *   await require('<pptx skill dir>/scripts/apply_theme.js').applyTheme('out.pptx', kit.THEME);
 *
 * 텍스트 강조 표기: **빨강 굵게**(핵심 수치), __검정 굵게__(항목명). 줄바꿈은 '\n'.
 */
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const FONT_DEFAULT = 'NanumSquare Neo Regular'; // 나눔스퀘어 네오(네이버, OFL). 굵은 글자 치환은 report_deck.js에만 있음
let FONT = FONT_DEFAULT;

const C = {
  red: 'A50034',      // 포인트(섹션 태그, 핵심 수치, 표지, 시사점 라벨)
  ink: '1A1A1A',      // 본문, 표 머리글 배경, 단계 머리
  sub: '5C5C5C',      // 보조 텍스트, 출처
  mute: '7A7A7A',     // 바닥글
  beige: 'F4EFE6',    // 리드 박스, 수치 카드, 시사점 본문 배경
  gold: 'C8A964',     // 검정 머리글 위 강조 텍스트
  pink: 'F3DCE3',     // 표 강조 셀(증가·우선)
  goldLight: 'F1E7CF',// 표 강조 셀(감소·주의)
  line: 'BFBFBF',     // 표 테두리
  grid: 'E0E0E0',     // 차트 격자, 이미지 테두리
  gray: 'D9D9D9',     // 보조 막대·비활성
  white: 'FFFFFF',
  note: '1E7A3C',     // 참고 설명 줄('└ '로 시작)
};

const S = {
  coverTitle: 40, coverSub: 18, coverDate: 12,
  tag: 10, title: 22, lead: 12.5, label: 10.5, body: 10,
  table: 9.5, tableHead: 10, stat: 18, statLabel: 9.5,
  implication: 10, source: 8, footer: 8, caption: 8.5, step: 9.5,
};

const G = {
  W: 13.333, H: 7.5, X: 0.45, CW: 12.43, R: 12.88,
  tagY: 0.17, titleY: 0.42, leadY: 0.98, leadH: 0.62,
  bodyY: 1.75, implY: 6.16, implH: 0.56, sourceY: 6.8, footerY: 7.1,
};

const THEME = {
  name: 'Company Report',
  headFontFace: FONT_DEFAULT,
  bodyFontFace: FONT_DEFAULT,
  colors: {
    dk1: C.ink, lt1: C.white, dk2: C.sub, lt2: C.beige,
    accent1: C.red, accent2: C.mute, accent3: C.gold, accent4: 'D4A1B5',
    accent5: C.grid, accent6: C.pink, hlink: C.red, folHlink: C.mute,
  },
};

/** '**빨강 굵게**', '__검정 굵게__' 표기를 run 배열로 바꾼다. 매번 새 options 객체를 만든다. */
function rich(str, base) {
  const b = base || {};
  const out = [];
  const re = /(\*\*[^*]+\*\*|__[^_]+__)/g;
  let last = 0;
  let m;
  const s = String(str == null ? '' : str);
  while ((m = re.exec(s))) {
    if (m.index > last) out.push({ text: s.slice(last, m.index), options: { ...b } });
    const tok = m[0];
    if (tok.startsWith('**')) out.push({ text: tok.slice(2, -2), options: { ...b, bold: true, color: C.red } });
    else out.push({ text: tok.slice(2, -2), options: { ...b, bold: true } });
    last = m.index + tok.length;
  }
  if (last < s.length) out.push({ text: s.slice(last), options: { ...b } });
  if (!out.length) out.push({ text: '', options: { ...b } });
  return out;
}

/** 여러 줄(문자열 배열 또는 '\n' 포함 문자열)을 문단 run 배열로. bullet 옵션 지원 */
function paragraphs(lines, base, opt) {
  const o = opt || {};
  const arr = Array.isArray(lines) ? lines : String(lines).split('\n');
  const out = [];
  arr.forEach((line, i) => {
    const isNote = /^\s*└/.test(String(line));
    const runs = isNote
      ? [{ text: String(line).trim(), options: { ...base, color: C.note, bold: false, fontSize: base && base.fontSize ? Math.max(8, base.fontSize - 1.5) : 8.5 } }]
      : rich(line, base);
    runs.forEach((r, j) => {
      const ro = { ...r.options };
      if (o.bullet && !isNote) ro.bullet = { indent: o.bulletIndent || 10 };
      if (o.paraSpaceAfter) ro.paraSpaceAfter = o.paraSpaceAfter;
      if (j === runs.length - 1 && i < arr.length - 1) ro.breakLine = true;
      out.push({ text: r.text, options: ro });
    });
  });
  return out;
}

/** PNG·JPG 파일 머리에서 [가로, 세로] 픽셀을 읽는다. 다른 형식이면 null */
function headerDims(file) {
  let b;
  try { b = fs.readFileSync(file); } catch (e) { return null; }
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i += 1; continue; }
      const m = b[i + 1];
      if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { i += 2; continue; }
      const len = b.readUInt16BE(i + 2);
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
      i += 2 + len;
    }
  }
  return null;
}

function create(pres, cfg) {
  const conf = cfg || {};
  FONT = conf.font || FONT_DEFAULT;
  THEME.headFontFace = FONT;
  THEME.bodyFontFace = FONT;
  const deckTitle = conf.deckTitle || '';
  const dims = Object.assign({}, conf.imgDims || {});
  const RECT = pres.shapes.RECTANGLE;

  const canvasInfo = require('./canvas.js').install(pres, conf.canvas); // 기본 A4 가로, { canvas: 'wide' }면 16:9
  pres.theme = { headFontFace: FONT, bodyFontFace: FONT };
  if (conf.title) pres.title = conf.title;

  pres.defineSlideMaster({
    title: 'CONTENT',
    background: { color: C.white },
    objects: [
      { placeholder: { options: { name: 'title', type: 'title', x: G.X, y: G.titleY, w: G.CW, h: 0.5,
        fontFace: FONT, fontSize: S.title, bold: true, color: C.ink, margin: 0, valign: 'middle', align: 'left' }, text: '' } },
      { text: { text: deckTitle, options: { x: G.X, y: G.footerY, w: 7, h: 0.24, fontFace: FONT,
        fontSize: S.footer, color: C.mute, margin: 0, valign: 'middle' } } },
    ],
    slideNumber: { x: 12.28, y: G.footerY, w: 0.6, h: 0.24, fontFace: FONT, fontSize: S.footer, color: C.mute, align: 'right' },
  });
  pres.defineSlideMaster({
    title: 'COVER',
    background: { color: C.red },
    objects: [
      { placeholder: { options: { name: 'title', type: 'title', x: 0.8, y: 2.7, w: 11.6, h: 1.0,
        fontFace: FONT, fontSize: S.coverTitle, bold: true, color: C.white, margin: 0, valign: 'middle', align: 'left' }, text: '' } },
    ],
  });

  const tb = (o) => Object.assign({ fontFace: FONT, margin: 0, isTextBox: true }, o);

  function cover(o) {
    const s = pres.addSlide({ masterName: 'COVER', sectionTitle: o.section || '표지' });
    s.addText(o.title, { placeholder: 'title' });
    if (o.subtitle) s.addText(o.subtitle, tb({ x: 0.8, y: 3.8, w: 11.6, h: 0.5, fontSize: S.coverSub, color: C.white, valign: 'top' }));
    if (o.date) s.addText(o.date, tb({ x: 0.8, y: 6.55, w: 8, h: 0.35, fontSize: S.coverDate, color: C.white, valign: 'middle' }));
    return s;
  }

  function slide(o) {
    const s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: o.section });
    s.addText(o.title, { placeholder: 'title' });
    if (o.tag) s.addText(o.tag, tb({ x: G.X, y: G.tagY, w: 9, h: 0.26, fontSize: S.tag, bold: true, color: C.red, valign: 'middle', objectName: 'Section tag' }));
    return s;
  }

  /** 제목 아래 베이지 리드 박스(요약 1~2문장) */
  function lead(s, text, o) {
    const op = o || {};
    const h = op.h || G.leadH;
    s.addShape(RECT, { x: G.X, y: G.leadY, w: G.CW, h, fill: { color: C.beige }, line: { type: 'none' }, objectName: 'Lead box' });
    s.addText(paragraphs(text, { fontFace: FONT, fontSize: op.fontSize || S.lead, color: C.ink }),
      tb({ x: G.X + 0.15, y: G.leadY, w: G.CW - 0.3, h, valign: 'middle', objectName: 'Lead text' }));
  }

  /** 표·차트 위 굵은 블록 라벨 */
  function label(s, text, x, y, w, o) {
    const op = o || {};
    s.addText(paragraphs(text, { fontFace: FONT, fontSize: op.fontSize || S.label, bold: true, color: op.color || C.ink }),
      tb({ x, y, w, h: op.h || 0.26, valign: 'middle', objectName: 'Block label' }));
  }

  function cellOf(v, base) {
    const o = (v !== null && typeof v === 'object' && !Array.isArray(v)) ? v : { t: v };
    const opts = { ...base };
    if (o.fill) opts.fill = { color: o.fill };
    if (o.bold !== undefined) opts.bold = o.bold;
    if (o.color) opts.color = o.color;
    if (o.align) opts.align = o.align;
    if (o.valign) opts.valign = o.valign;
    if (o.fontSize) opts.fontSize = o.fontSize;
    if (o.colspan) opts.colspan = o.colspan;
    if (o.rowspan) opts.rowspan = o.rowspan;
    const runs = paragraphs(String(o.t == null ? '' : o.t), { fontFace: FONT, fontSize: opts.fontSize, color: opts.color, bold: opts.bold });
    return { text: runs, options: opts };
  }

  /**
   * 표: 검정 머리글(흰 굵은 글씨) + 흰 본문 + 회색 테두리, 첫 열 굵게.
   * rows 셀 값: 문자열 또는 { t, fill, bold, color, align, colspan, rowspan }
   */
  function table(s, o) {
    const fs = o.fontSize || S.table;
    const head = (o.header || []).map((h) => cellOf(h, {
      fontSize: o.headFontSize || fs + 0.5, bold: true, color: C.white, fill: { color: C.ink },
      valign: 'middle', align: o.headAlign || 'left',
    }));
    const body = (o.rows || []).map((r) => r.map((c, ci) => cellOf(c, {
      fontSize: fs, color: C.ink, fill: { color: C.white }, valign: 'middle',
      bold: o.firstColBold !== false && ci === 0, align: (o.align && o.align[ci]) || 'left',
    })));
    const rows = head.length ? [head, ...body] : body;
    const opt = {
      x: o.x, y: o.y, w: o.w, colW: o.colW, fontFace: FONT, fontSize: fs,
      border: { type: 'solid', pt: 0.75, color: C.line },
      margin: o.margin || [0.03, 0.07, 0.03, 0.07], valign: 'middle', autoPage: false,
      objectName: o.name || 'Table',
    };
    if (o.rowH) {
      opt.rowH = o.rowH;
    } else if (o.h) {
      // 지정 높이(h)까지 행을 균등 배분해 하단 여백을 남기지 않는다
      const hh = o.headH || 0.34;
      const n = body.length;
      opt.rowH = head.length ? [hh, ...Array(n).fill((o.h - hh) / n)] : Array(n).fill(o.h / n);
    }
    s.addTable(rows, opt);
  }

  /** 차트·이미지 아래 짧은 설명(위치 지정) */
  function note(s, text, x, y, w, o) {
    const op = o || {};
    s.addText(paragraphs(text, { fontFace: FONT, fontSize: op.fontSize || S.caption, color: C.sub }),
      tb({ x, y, w, h: op.h || 0.24, valign: 'top', objectName: 'Note' }));
  }

  /** 수치 카드: 베이지 배경(윤곽선 없음), 빨강 굵은 수치 + 라벨 */
  function stat(s, x, y, w, h, value, text, o) {
    const op = o || {};
    const dark = !!op.dark;
    s.addShape(RECT, { x, y, w, h, fill: { color: dark ? C.red : C.beige }, line: { type: 'none' }, objectName: 'Stat card' });
    s.addText(value, tb({ x: x + 0.12, y: y + 0.05, w: w - 0.24, h: h * 0.52, fontSize: op.valueSize || S.stat, bold: true,
      color: dark ? C.white : C.red, valign: 'bottom', objectName: 'Stat value' }));
    s.addText(paragraphs(text, { fontFace: FONT, fontSize: op.labelSize || S.statLabel, color: dark ? C.white : C.ink }),
      tb({ x: x + 0.12, y: y + h * 0.56, w: w - 0.24, h: h * 0.4, valign: 'top', objectName: 'Stat label' }));
  }

  /** 하단 시사점 박스: 빨강 라벨 + 베이지 본문. 내용은 사실 정리로 쓴다(지시형 문장 금지) */
  function implication(s, lines, o) {
    const op = o || {};
    const y = op.y != null ? op.y : G.implY;
    const h = op.h || G.implH;
    const lw = op.labelW || 0.95;
    const arr = Array.isArray(lines) ? lines : [lines];
    s.addShape(RECT, { x: G.X, y, w: G.CW, h, fill: { color: C.beige }, line: { type: 'none' }, objectName: 'Implication box' });
    s.addShape(RECT, { x: G.X, y, w: lw, h, fill: { color: C.red }, line: { type: 'none' }, objectName: 'Implication label bg' });
    s.addText(op.label || '시사점', tb({ x: G.X, y, w: lw, h, fontSize: S.label, bold: true, color: C.white, align: 'center', valign: 'middle', objectName: 'Implication label' }));
    s.addText(paragraphs(arr, { fontFace: FONT, fontSize: op.fontSize || S.implication, color: C.ink }, { bullet: arr.length > 1 }),
      tb({ x: G.X + lw + 0.15, y, w: G.CW - lw - 0.3, h, valign: 'middle', objectName: 'Implication text' }));
  }

  /** 하단 출처 1~2줄 */
  function source(s, text, o) {
    const op = o || {};
    s.addText(text, tb({ x: G.X, y: op.y || G.sourceY, w: G.CW, h: op.h || 0.28, fontSize: S.source, color: C.sub, valign: 'top', objectName: 'Source' }));
  }

  function dimsOf(file) {
    const key = path.basename(file);
    if (dims[key]) return dims[key];
    const hd = headerDims(file);
    if (hd) { dims[key] = hd; return hd; }
    try {
      const out = execSync(`sips -g pixelWidth -g pixelHeight "${file}"`, { encoding: 'utf8' });
      const w = Number((out.match(/pixelWidth: (\d+)/) || [])[1]);
      const h = Number((out.match(/pixelHeight: (\d+)/) || [])[1]);
      if (w && h) { dims[key] = [w, h]; return dims[key]; }
    } catch (e) { /* fall through */ }
    throw new Error(`이미지 크기를 알 수 없음: ${file} (imgDims로 전달 필요)`);
  }

  /** 이미지: cover(잘라 채움) 또는 contain(전체 표시), 회색 테두리, 선택 캡션 */
  function image(s, file, x, y, w, h, o) {
    const op = o || {};
    const [iw, ih] = dimsOf(file);
    const r = iw / ih;
    const mode = op.mode || 'cover';
    if (op.bg) s.addShape(RECT, { x, y, w, h, fill: { color: op.bg }, line: { type: 'none' } });
    if (mode === 'cover') {
      s.addImage({ path: file, x, y, w, h: w / r, sizing: { type: 'cover', w, h }, altText: op.alt || path.basename(file) });
    } else {
      let dw = w;
      let dh = w / r;
      if (dh > h) { dh = h; dw = h * r; }
      s.addImage({ path: file, x: x + (w - dw) / 2, y: y + (h - dh) / 2, w: dw, h: dh, altText: op.alt || path.basename(file) });
    }
    if (op.border !== false) s.addShape(RECT, { x, y, w, h, fill: { type: 'none' }, line: { color: C.grid, width: 0.75 }, objectName: 'Image frame' });
    if (op.caption) {
      s.addText(paragraphs(op.caption, { fontFace: FONT, fontSize: S.caption, color: C.sub }),
        tb({ x, y: y + h + 0.04, w, h: op.captionH || 0.24, valign: 'top', objectName: 'Caption' }));
    }
  }

  /** 번호 단계 박스(가로): 검정 머리(금색 굵은 글씨) + 베이지 본문 */
  function steps(s, items, x, y, w, h, o) {
    const op = o || {};
    const gap = op.gap != null ? op.gap : 0.12;
    const n = items.length;
    const bw = (w - gap * (n - 1)) / n;
    const hh = op.headH || 0.34;
    items.forEach((it, i) => {
      const bx = x + i * (bw + gap);
      s.addShape(RECT, { x: bx, y, w: bw, h: hh, fill: { color: C.ink }, line: { type: 'none' }, objectName: 'Step head' });
      s.addText(it.head, tb({ x: bx + 0.08, y, w: bw - 0.16, h: hh, fontSize: op.headSize || S.step, bold: true, color: C.gold, valign: 'middle', objectName: 'Step head text' }));
      s.addShape(RECT, { x: bx, y: y + hh, w: bw, h: h - hh, fill: { color: op.bodyFill || C.beige }, line: { type: 'none' }, objectName: 'Step body' });
      s.addText(paragraphs(it.body, { fontFace: FONT, fontSize: op.bodySize || S.step, color: C.ink }),
        tb({ x: bx + 0.1, y: y + hh + 0.04, w: bw - 0.2, h: h - hh - 0.08, valign: 'top', objectName: 'Step body text' }));
    });
  }

  /** 차트 기본 스타일(회색·빨강), 막대·열 차트용 */
  function chart(s, type, data, o) {
    const op = o || {};
    const base = {
      x: op.x, y: op.y, w: op.w, h: op.h,
      barDir: op.barDir || 'col', barGrouping: op.barGrouping || 'clustered', barGapWidthPct: op.gap || 60,
      chartColors: op.colors || [C.gray, C.red],
      catAxisLabelFontFace: FONT, valAxisLabelFontFace: FONT, dataLabelFontFace: FONT, legendFontFace: FONT,
      catAxisLabelFontSize: op.catSize || 9, valAxisLabelFontSize: 8, catAxisLabelColor: C.ink, valAxisLabelColor: C.sub,
      valGridLine: { color: C.grid, size: 0.5 }, catGridLine: { style: 'none' },
      valAxisHidden: op.valAxisHidden !== false, valAxisLineShow: false, catAxisLineShow: true,
      showValue: op.showValue !== false, dataLabelFontSize: op.labelSize || 8, dataLabelColor: C.ink,
      dataLabelPosition: op.labelPos || 'outEnd', dataLabelFormatCode: op.format || '#,##0',
      showLegend: op.showLegend != null ? op.showLegend : data.length > 1, legendPos: op.legendPos || 't', legendFontSize: 9,
      showTitle: false,
    };
    if (op.valAxisMaxVal != null) base.valAxisMaxVal = op.valAxisMaxVal;
    if (op.valAxisMinVal != null) base.valAxisMinVal = op.valAxisMinVal;
    s.addChart(type, data, Object.assign(base, op.extra || {}));
  }

  return { pres, C, S, G, FONT, canvas: canvasInfo, rich, paragraphs, cover, slide, lead, label, table, stat, implication, source, note, image, steps, chart, RECT };
}

module.exports = { create, THEME, C, S, G, FONT, rich, paragraphs };
