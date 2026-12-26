'use strict';
/**
 * report_deck.js — 고밀도 보고서 PPT 생성기
 *
 * 고밀도 보고서 생성기를 일반화한 것. 쪽 내용은 JSON으로 적고, 블록(표·수치 카드·차트·카드·단계 등)을 좌표로 쌓는다.
 *
 * 실행: NODE_PATH=<작업 폴더>/node_modules node report_deck.js <spec.json | 쪽 JSON 폴더> <out.pptx>
 *   - spec.json: { "meta": {...}, "slides": [ ... ] }
 *   - 폴더: 안의 *.json을 이름순으로 이어 붙인다. meta는 폴더의 meta.json(없으면 기본값)
 *   - PPTX_SKILL_DIR(또는 PPTX_SKILL)에 pptx 스킬 폴더를 주면 apply_theme.js로 테마 이름·글꼴도 맞춘다(선택)
 *   - 기본 글꼴은 나눔스퀘어 네오. 받는 PC에 글꼴이 없을 수 있으면 scripts/embed_fonts_win.ps1로 글꼴을 파일에 포함한다
 * 모듈: const { build } = require('report_deck.js'); await build(spec, 'out.pptx', { baseDir })
 *
 * 블록 종류와 키는 references/report_deck.md에 있다.
 * 문구 표기: **굵게 강조색**, ^^추정(붉은색)^^, 줄 앞 '└ '는 녹색 참고 설명. 표 칸 앞 표지 {hi} {lo} {t1} {t2} {t3} {b} {ok} {mx} {ng} {ig} {na} {k1}~{k4}
 */
const fs = require('fs');
const path = require('path');
const pptxgen = require('pptxgenjs');

const KO = 'ko-KR';
// 기본 글꼴: 나눔스퀘어 네오(네이버, OFL). 굵기마다 family가 따로 등록돼 있어 굵은 글자는 Bold family로 바꿔 쓴다
const DEFAULT_FONT = 'NanumSquare Neo Regular';
const BOLD_PAIR = { 'NanumSquare Neo Regular': 'NanumSquare Neo ExtraBold', 'NanumSquare Neo Light': 'NanumSquare Neo Bold' };
const P = {
  red: 'A50034', ink: '1A1A1A', sub: '5C5C5C', mute: '7A7A7A', beige: 'F4EFE6', gold: 'C8A964',
  pink: 'F3DCE3', goldLight: 'F1E7CF', line: 'BFBFBF', grid: 'E0E0E0', gray: 'D9D9D9', white: 'FFFFFF',
  est: 'C00000', note: '1E7A3C', meFill: 'FFF4D6', meCell: 'FFFBEF',
};
const THEME = {
  name: 'LGHH Report', headFontFace: 'NanumSquare Neo ExtraBold', bodyFontFace: 'NanumSquare Neo Regular',
  colors: { dk1: P.ink, lt1: P.white, dk2: P.sub, lt2: P.beige, accent1: P.red, accent2: P.mute, accent3: P.gold,
    accent4: 'D4A1B5', accent5: P.grid, accent6: P.pink, hlink: P.red, folHlink: P.mute },
};
// 표 칸 표지: 배경·글자색·굵기
const MARK = {
  hi: { fill: P.pink, bold: true }, lo: { fill: P.goldLight, bold: true },
  t1: { fill: P.red, bold: true, color: P.white }, t2: { fill: P.grid, bold: true }, t3: { color: P.mute }, b: { bold: true },
  ok: { fill: 'DFF0DF', bold: true }, mx: { fill: 'FDF0CF', bold: true }, ng: { fill: '3A3A3A', bold: true, color: P.white },
  ig: { fill: 'EAF1FA', bold: true }, na: { fill: 'F2F2F2', color: P.mute },
  k1: { fill: P.red, bold: true, color: P.white }, k2: { fill: P.ink, bold: true, color: P.white },
  k3: { fill: P.gold, bold: true, color: P.ink }, k4: { fill: P.sub, bold: true, color: P.white },
};
const PAL = { r: P.red, k: P.ink, g: P.mute, y: P.gold, p: 'D4A1B5', l: P.line, d: P.sub, s: P.gray, pk: P.pink };
const col = (c) => PAL[c] || c;
const ALIGN = { l: 'left', c: 'center', r: 'right' };

/** 참고 설명 줄('└ '로 시작): 녹색, 굵게 없음, 본문보다 1.5pt 작게(8pt 이상) */
const isNote = (ln) => /^\s*└/.test(String(ln));
function noteRun(ln, base) {
  const fs = base && base.fontSize ? Math.max(8, base.fontSize - 1.5) : 8.5;
  return [{ text: String(ln).trim(), options: Object.assign({ lang: KO }, base || {}, { color: P.note, bold: false, fontSize: fs }) }];
}
/** '**강조**', '^^추정^^' 표기를 글자 조각 배열로. em=null이면 강조 구간을 굵게만 한다. '\n└ 설명' 줄은 녹색 참고 설명으로 바꾼다 */
function rt(str, base, em) {
  const whole = String(str == null ? '' : str);
  if (/(^|\n)\s*└/.test(whole)) {
    const res = [];
    const ls = whole.split('\n');
    ls.forEach((ln, i) => {
      const rs = isNote(ln) ? noteRun(ln, base) : rt(ln, base, em);
      if (i < ls.length - 1) rs[rs.length - 1].options.breakLine = true;
      rs.forEach((r) => res.push(r));
    });
    return res;
  }
  const out = [];
  String(str == null ? '' : str).split('**').forEach((p, i) => {
    if (p === '') return;
    p.split('^^').forEach((q, j) => {
      if (q === '') return;
      const o = Object.assign({ lang: KO }, base || {});
      if (i % 2 === 1) { o.bold = true; if (em !== null) o.color = em || P.red; }
      if (j % 2 === 1) o.color = P.est;
      out.push({ text: q, options: o });
    });
  });
  return out.length ? out : [{ text: ' ', options: Object.assign({ lang: KO }, base || {}) }];
}
/** 여러 줄을 문단으로. bullet이면 글머리 기호 */
function paras(arr, base, o) {
  const opt = o || {};
  const list = Array.isArray(arr) ? arr : String(arr).split('\n');
  const runs = [];
  list.forEach((ln, i) => {
    const rs = rt(ln, base, opt.em);
    if (opt.bullet && !isNote(ln)) rs[0].options.bullet = { indent: opt.indent || 10 };
    if (opt.space !== undefined) rs[0].options.paraSpaceAfter = opt.space;
    rs[rs.length - 1].options.breakLine = i < list.length - 1;
    rs.forEach((r) => runs.push(r));
  });
  return runs;
}

/** 굵은 글자를 굵은 글꼴(별도 family)로 바꾼다. 굵은 굵기가 따로 등록된 글꼴(나눔스퀘어 네오 등)에서 가짜 굵게를 피한다 */
function boldFace(o, bold) {
  if (bold && o && o.bold) { o.fontFace = bold; o.bold = false; }
  return o;
}

/** 크기 검사(음수·NaN이면 파일이 깨지므로 미리 막는다), 한국어 줄바꿈(lang) 주입, 굵은 글꼴 치환 */
function guard(s, bold) {
  ['addShape', 'addText', 'addImage', 'addTable', 'addChart'].forEach((fn) => {
    const orig = s[fn].bind(s);
    s[fn] = function (p, q, r) {
      const o = fn === 'addImage' ? p : (fn === 'addChart' ? r : q);
      if (o && ['x', 'y', 'w', 'h'].some((k) => o[k] !== undefined && typeof o[k] === 'number' && !(o[k] >= 0))) {
        throw new Error(`${fn}: 잘못된 크기 ${JSON.stringify({ x: o.x, y: o.y, w: o.w, h: o.h, name: o.objectName })}`);
      }
      if (fn === 'addText') {
        if (Array.isArray(p)) p.forEach((x) => { x.options = boldFace(Object.assign({ lang: KO }, x.options || {}), bold); });
        return orig(p, boldFace(Object.assign({ lang: KO }, q || {}), bold));
      }
      if (fn === 'addTable') {
        p.forEach((row) => row.forEach((c) => {
          c.options = boldFace(Object.assign({ lang: KO }, c.options || {}), bold);
          if (Array.isArray(c.text)) c.text.forEach((x) => { x.options = boldFace(Object.assign({ lang: KO }, x.options || {}), bold); });
        }));
        return orig(p, Object.assign({ lang: KO }, q || {}));
      }
      return orig(p, q, r);
    };
  });
  return s;
}

/** PNG·JPG 머리에서 [가로, 세로] 픽셀 */
function imageDims(file) {
  const b = fs.readFileSync(file);
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i += 1; continue; }
      const m = b[i + 1];
      if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { i += 2; continue; }
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  throw new Error(`이미지 크기를 읽지 못함(PNG·JPG만 지원): ${file}`);
}

function build(spec, outFile, opts) {
  const o = opts || {};
  const meta = Object.assign({ title: '', subject: '', foot: null, font: DEFAULT_FONT, fontBold: undefined, footer: true, pageNo: true, imgDir: null, canvas: 'a4' }, spec.meta || {});
  const base = o.baseDir || process.cwd();
  const imgPath = (f) => (path.isAbsolute(f) ? f : path.join(meta.imgDir ? path.resolve(base, meta.imgDir) : base, f));
  const FONT = meta.font;
  // 굵은 글꼴: meta.fontBold, 없으면 알려진 글꼴의 짝(나눔스퀘어 네오 Regular → ExtraBold), 그 밖은 가짜 굵게
  const BOLD = meta.fontBold !== undefined ? meta.fontBold : (BOLD_PAIR[FONT] || null);
  THEME.headFontFace = BOLD || FONT; THEME.bodyFontFace = FONT;

  const pres = new pptxgen();
  require('./canvas.js').install(pres, meta.canvas); // 기본 A4 가로, meta.canvas 'wide'면 16:9
  pres.theme = { headFontFace: FONT, bodyFontFace: FONT };
  pres.title = meta.title; pres.subject = meta.subject;
  const RECT = pres.shapes.RECTANGLE;
  const box = (s, x, y, w, h, fill, name, line) => s.addShape(RECT, { x, y, w, h, fill: fill ? { color: fill } : { type: 'none' },
    line: line ? { color: line[0], width: line[1] } : { type: 'none' }, objectName: name || 'Box' });
  const T = (s, text, x, y, w, h, op) => s.addText(text, Object.assign({ x, y, w, h, margin: 0, isTextBox: true, valign: 'middle', color: P.ink, fontFace: FONT }, op || {}));

  pres.defineSlideMaster({ title: 'TITLE', background: { color: P.red }, objects: [
    { placeholder: { options: boldFace({ name: 'title', type: 'title', x: 0.8, y: 2.5, w: 11.7, h: 1.2, fontFace: FONT, fontSize: 40, bold: true, color: P.white, align: 'left', valign: 'middle', margin: 0 }, BOLD), text: '' } },
    { placeholder: { options: { name: 'body', type: 'body', x: 0.8, y: 3.8, w: 11.7, h: 0.7, fontFace: FONT, fontSize: 18, color: P.white, align: 'left', valign: 'top', margin: 0 }, text: '' } }] });
  const master = { title: 'CONTENT', background: { color: P.white }, margin: [0.5, 0.5, 0.6, 0.5], objects: [
    { rect: { x: 0.45, y: 0.98, w: 12.43, h: 0.62, fill: { color: P.beige }, line: { type: 'none' } } },
    { placeholder: { options: boldFace({ name: 'title', type: 'title', x: 0.45, y: 0.42, w: 12.43, h: 0.5, fontFace: FONT, fontSize: 22, bold: true, color: P.ink, align: 'left', valign: 'middle', margin: 0 }, BOLD), text: '' } },
    { placeholder: { options: { name: 'body', type: 'body', x: 0.6, y: 0.98, w: 12.13, h: 0.62, fontFace: FONT, fontSize: 12.5, color: P.ink, align: 'left', valign: 'middle', margin: 0 }, text: '' } }] };
  if (meta.footer) master.objects.push({ text: { text: meta.foot || meta.title, options: { x: 0.45, y: 7.1, w: 6, h: 0.24, fontFace: FONT, fontSize: 8.5, color: P.mute, margin: 0 } } });
  if (meta.pageNo) master.slideNumber = { x: 12.28, y: 7.1, w: 0.6, h: 0.24, fontFace: FONT, fontSize: 8.5, color: P.mute, align: 'right' };
  pres.defineSlideMaster(master);

  const label = (s, text, x, y, w) => T(s, rt(text, { fontSize: 10.5, bold: true }, null), x, y, w, 0.26, { objectName: 'Block label' });
  const withLabel = (s, b) => { if (b.label) label(s, b.label, b.x, b.y - 0.28, b.w); };

  function cell(raw, i, b, fsz) {
    const obj = raw !== null && typeof raw === 'object' && !Array.isArray(raw) ? raw : { t: raw };
    let t = Array.isArray(obj.t) ? obj.t.join('\n') : String(obj.t == null ? '' : obj.t);
    let st = {};
    Object.keys(MARK).forEach((k) => { const tag = `{${k}}`; if (t.startsWith(tag)) { st = MARK[k]; t = t.slice(tag.length); } });
    const bold = st.bold !== undefined ? st.bold : (b.bold || [0]).includes(i);
    const color = st.color || P.ink;
    const fill = obj.fill ? col(obj.fill) : st.fill;
    const lines = t.split('\n');
    const runs = paras(lines, { fontSize: obj.fs || fsz, bold, color }, { bullet: obj.bullet || (b.bullets && lines.length > 1), space: 0, indent: 8 });
    const op = { align: ALIGN[obj.al || (b.al || [])[i] || 'l'], valign: 'middle' };
    if (fill) op.fill = { color: fill };
    if (obj.rowspan) op.rowspan = obj.rowspan;
    if (obj.colspan) op.colspan = obj.colspan;
    return { text: runs, options: op };
  }

  const BLOCKS = {
    /** 수치 카드 한 줄: items [{v, l}] */
    stats(s, b) {
      const n = b.items.length, gap = b.gap === undefined ? 0.2 : b.gap, w = (b.w - gap * (n - 1)) / n;
      withLabel(s, b);
      b.items.forEach((it, i) => {
        const x = b.x + i * (w + gap);
        box(s, x, b.y, w, b.h, it.dark ? P.red : P.beige, `Stat card ${i + 1}`);
        T(s, rt(it.v, { fontSize: b.vfs || 18, bold: true, color: it.dark ? P.white : P.red }, null), x + 0.15, b.y + 0.06, w - 0.3, b.h * 0.46, { objectName: `Stat value ${i + 1}` });
        T(s, rt(it.l, { fontSize: b.lfs || 9.5, color: it.dark ? P.white : P.ink }), x + 0.15, b.y + b.h * 0.52, w - 0.3, b.h * 0.46, { valign: 'top', objectName: `Stat label ${i + 1}` });
      });
    },
    /** 표: head(문자열 또는 [주, 부]), rows(문자열 또는 {t, fill, al, rowspan, colspan, fs, bullet}) */
    table(s, b) {
      const fsz = b.fs || 9.5, hf = col(b.headFill || 'k');
      const head = (b.head || []).map((h, i) => {
        const hh = Array.isArray(h) ? h : [h];
        const runs = [{ text: hh[0], options: { bold: true, color: P.white, fontSize: b.hfs || fsz, breakLine: hh.length > 1 } }];
        if (hh[1]) runs.push({ text: hh[1], options: { color: b.headFill === 'k' || !b.headFill ? P.gold : P.white, fontSize: Math.max(7, (b.hfs || fsz) - 1.5) } });
        return { text: runs, options: { fill: { color: hf }, align: ALIGN[(b.hal || b.al || [])[i] || 'l'], valign: 'middle' } };
      });
      // 위 행의 rowspan이 차지한 열을 건너뛰어 열 번호(정렬·굵기 기준)를 맞춘다
      const busy = [];
      const rows = b.rows.map((r) => {
        let ci = 0;
        const out = r.map((c) => {
          while (busy[ci] > 0) ci += 1;
          const span = (c && c.colspan) || 1, rs = (c && c.rowspan) || 1;
          const o = cell(c, ci, b, fsz);
          for (let k = 0; k < span; k += 1) busy[ci + k] = rs;
          ci += span;
          return o;
        });
        for (let k = 0; k < busy.length; k += 1) if (busy[k] > 0) busy[k] -= 1;
        return out;
      });
      const all = head.length ? [head].concat(rows) : rows;
      const op = { x: b.x, y: b.y, w: b.w, colW: b.colW, fontFace: FONT, fontSize: fsz, color: P.ink, border: { type: 'solid', pt: 0.5, color: P.line },
        valign: 'middle', margin: b.margin || [0.03, 0.06, 0.03, 0.06], autoPage: false, objectName: b.name || 'Table' };
      if (b.rowH) op.rowH = b.rowH;
      else if (b.h) { const hh = head.length ? (b.headH || 0.32) : 0; const n = rows.length; op.rowH = (head.length ? [hh] : []).concat(Array(n).fill((b.h - hh) / n)); }
      withLabel(s, b);
      s.addTable(all, op);
      if (b.meRow !== undefined && op.rowH) {
        const hrow = head.length ? 1 : 0;
        const y = b.y + op.rowH.slice(0, b.meRow + hrow).reduce((a, c) => a + c, 0);
        box(s, b.x, y, b.w, op.rowH[b.meRow + hrow], null, 'Row highlight', [P.red, 1.5]);
      }
    },
    /** 차트: kind bar(가로)·col(세로)·stack·line·doughnut, cats, series [{name, vals}], pts(막대별 색) */
    chart(s, b) {
      const data = b.series.map((se) => ({ name: se.name, labels: b.cats, values: se.vals }));
      const TYPES = { bar: pres.charts.BAR, col: pres.charts.BAR, stack: pres.charts.BAR, line: pres.charts.LINE, doughnut: pres.charts.DOUGHNUT };
      let colors = b.colors ? b.colors.map(col) : (b.series.length === 1 && b.kind !== 'doughnut' ? [P.red] : [P.gray, P.red, P.gold, P.ink, 'D4A1B5', P.mute]);
      if (b.pts) colors = b.pts.map(col);
      const op = { x: b.x, y: b.y, w: b.w, h: b.h, chartColors: colors, showTitle: false,
        showValue: b.showValue !== false, dataLabelFontSize: b.dlFs || 8.5, dataLabelFontFace: FONT, dataLabelColor: P.ink, dataLabelFormatCode: b.fmt || 'General',
        catAxisLabelFontSize: b.catFs || 8.5, catAxisLabelFontFace: FONT, catAxisLabelColor: P.ink, valAxisLabelFontSize: 8, valAxisLabelFontFace: FONT, valAxisLabelColor: P.mute,
        valAxisHidden: !b.valAxis && b.kind !== 'line', valGridLine: { style: 'none' }, catGridLine: { style: 'none' },
        showLegend: b.legend !== undefined ? b.legend : (b.series.length > 1 || b.kind === 'doughnut'), legendPos: b.legendPos || 't', legendFontSize: b.legendFs || 9, legendFontFace: FONT, legendColor: P.ink,
        objectName: b.name || 'Chart' };
      if (b.kind === 'bar') Object.assign(op, { barDir: 'bar', catAxisOrientation: 'maxMin', dataLabelPosition: 'outEnd' });
      if (b.kind === 'col') Object.assign(op, { barDir: 'col', dataLabelPosition: 'outEnd' });
      if (b.kind === 'stack') Object.assign(op, { barDir: b.horizontal ? 'bar' : 'col', barGrouping: 'stacked', dataLabelPosition: 'ctr', dataLabelColor: P.white, catAxisOrientation: b.horizontal ? 'maxMin' : 'minMax' });
      if (b.kind === 'line') Object.assign(op, { lineSize: 2.25, lineDataSymbolSize: 7, dataLabelPosition: 't', valGridLine: { color: P.grid, size: 0.5 } });
      if (b.kind === 'doughnut') Object.assign(op, { holeSize: 55, showPercent: false, dataLabelColor: P.white, legendPos: b.legendPos || 'r' });
      if (b.valAxis) op.valGridLine = { color: P.grid, size: 0.5 };
      ['valMax:valAxisMaxVal', 'valMin:valAxisMinVal', 'gap:barGapWidthPct', 'overlap:barOverlapPct'].forEach((m) => { const [k, v] = m.split(':'); if (b[k] !== undefined) op[v] = b[k]; });
      if (b.lc) op.dataLabelColor = col(b.lc);
      if (b.catLow) op.catAxisLabelPos = 'low'; // 음수 막대가 있을 때 항목 이름을 축 왼쪽 끝에 둠
      if (b.op) Object.assign(op, b.op); // pptxgenjs 차트 옵션을 그대로 덧붙임
      withLabel(s, b);
      s.addChart(TYPES[b.kind], data, op);
      if (b.note) T(s, rt(b.note, { fontSize: b.noteFs || 8, color: P.mute }), b.x, b.y + b.h + 0.02, b.w, b.noteH || 0.3, { valign: 'top', objectName: 'Chart note' });
    },
    /** 100% 가로 누적 막대 한 줄: items [{l, v, c}], 범례는 아래 */
    sbar(s, b) {
      withLabel(s, b);
      const total = b.items.reduce((a, it) => a + it.v, 0), bh = b.barH || 0.32;
      let x = b.x;
      b.items.forEach((it, i) => {
        const w = b.w * it.v / total, fill = col(it.c || ['r', 'd', 'g', 's', 'y', 'p'][i % 6]);
        box(s, x, b.y, w, bh, fill, `Share ${i + 1}`);
        const dark = [P.red, P.ink, P.sub, P.mute].includes(fill);
        if (w > 0.35) T(s, [{ text: `${it.v}${b.unit || ''}`, options: { fontSize: 8.5, bold: true, color: dark ? P.white : P.ink } }], x, b.y, w, bh, { align: 'center', objectName: `Share value ${i + 1}` });
        x += w;
      });
      const ly = b.y + bh + 0.08, lw = b.w / Math.max(b.items.length, 1);
      b.items.forEach((it, i) => {
        const lx = b.x + i * lw;
        box(s, lx, ly + 0.05, 0.14, 0.14, col(it.c || ['r', 'd', 'g', 's', 'y', 'p'][i % 6]), `Legend key ${i + 1}`);
        T(s, rt(it.l, { fontSize: 8.5 }), lx + 0.2, ly, lw - 0.22, 0.24, { objectName: `Legend ${i + 1}` });
      });
    },
    bullets(s, b) {
      withLabel(s, b);
      T(s, paras(b.items, { fontSize: b.fs || 10.5, color: P.ink }, { bullet: true, space: b.space === undefined ? 3 : b.space, indent: 12 }), b.x, b.y, b.w, b.h, { valign: 'top', objectName: b.name || 'Bullets' });
    },
    text(s, b) {
      withLabel(s, b);
      T(s, paras(b.text, { fontSize: b.fs || 11, color: b.gray ? P.mute : P.ink, bold: !!b.boldAll }), b.x, b.y, b.w, b.h, { valign: b.valign || 'top', objectName: b.name || 'Text' });
    },
    /** 시사점 상자: title(라벨), items. 라벨 예: 시사점, 주요 변화, 참고 사항, 인사이트, 요약, Key Action Plan, 구분 기준('읽는 법'은 쓰지 않음) */
    imp(s, b) {
      const lw = b.lw || 0.95;
      box(s, b.x, b.y, b.w, b.h, P.beige, 'Implication box');
      box(s, b.x, b.y, lw, b.h, P.red, 'Implication label bg');
      T(s, paras(b.title || '시사점', { fontSize: b.tfs || 10.5, bold: true, color: P.white }), b.x, b.y, lw, b.h, { align: 'center', objectName: 'Implication label' });
      T(s, paras(b.items, { fontSize: b.fs || 10.5, color: P.ink }, { bullet: b.items.length > 1, space: 2, indent: 12 }), b.x + lw + 0.15, b.y + 0.04, b.w - lw - 0.3, b.h - 0.08, { objectName: 'Implication text' });
    },
    /** 머리 색 카드 n단: cols [{title, sub, dark, lines}], lines 원소가 [소제목, 문장]이면 소제목+문단 */
    cards(s, b) {
      const n = b.cols.length, gap = b.gap === undefined ? 0.25 : b.gap, w = (b.w - gap * (n - 1)) / n, hh = b.headH || 0.62;
      withLabel(s, b);
      b.cols.forEach((c, i) => {
        const x = b.x + i * (w + gap), hf = c.dark ? P.ink : P.red;
        box(s, x, b.y, w, b.h, P.beige, `Card ${i + 1}`);
        box(s, x, b.y, w, hh, hf, `Card header ${i + 1}`);
        const hr = [{ text: c.title, options: { bold: true, fontSize: b.tfs || 12, color: P.white, breakLine: !!c.sub } }];
        if (c.sub) hr.push({ text: c.sub, options: { fontSize: 9.5, color: P.white } });
        T(s, hr, x + 0.15, b.y, w - 0.3, hh, { objectName: `Card title ${i + 1}` });
        const runs = [];
        c.lines.forEach((ln, j) => {
          const last = j === c.lines.length - 1;
          if (Array.isArray(ln)) {
            runs.push({ text: ln[0], options: { bold: true, fontSize: b.kfs || 10, color: P.red, breakLine: true } });
            const rs = rt(ln[1], { fontSize: b.fs || 10.5, color: P.ink }); rs[0].options.paraSpaceAfter = b.space === undefined ? 7 : b.space;
            rs[rs.length - 1].options.breakLine = !last; rs.forEach((r) => runs.push(r));
          } else {
            const rs = rt(ln, { fontSize: b.fs || 10.5, color: P.ink }); rs[0].options.bullet = { indent: 12 };
            rs[0].options.paraSpaceAfter = b.space === undefined ? 5 : b.space; rs[rs.length - 1].options.breakLine = !last; rs.forEach((r) => runs.push(r));
          }
        });
        T(s, runs, x + 0.15, b.y + hh + 0.1, w - 0.3, b.h - hh - 0.18, { valign: 'top', objectName: `Card body ${i + 1}` });
      });
    },
    /** 번호 원 + 제목 + 설명 단계 상자(화살표 연결): steps [{title, desc, out}], loop(되돌림 문구) */
    flow(s, b) {
      withLabel(s, b);
      const n = b.steps.length, gap = b.gap || 0.3, w = (b.w - gap * (n - 1)) / n;
      b.steps.forEach((st, i) => {
        const x = b.x + i * (w + gap);
        box(s, x, b.y, w, b.h, P.beige, `Step ${i + 1}`);
        s.addShape(pres.shapes.OVAL, { x: x + 0.12, y: b.y + 0.12, w: 0.36, h: 0.36, fill: { color: P.red }, line: { type: 'none' }, objectName: `Step number bg ${i + 1}` });
        T(s, [{ text: String(i + 1), options: { fontSize: 11, bold: true, color: P.white } }], x + 0.12, b.y + 0.12, 0.36, 0.36, { align: 'center', objectName: `Step number ${i + 1}` });
        T(s, rt(st.title, { fontSize: b.tfs || 13, bold: true }, null), x + 0.56, b.y + 0.1, w - 0.66, 0.4, { objectName: `Step title ${i + 1}` });
        const runs = rt(st.desc, { fontSize: b.dfs || 10.5 });
        if (st.out) { runs[0].options.paraSpaceAfter = 6; runs[runs.length - 1].options.breakLine = true; runs.push({ text: `${b.outLabel || '산출물'}: ${st.out}`, options: { fontSize: b.ofs || 10, color: P.mute } }); }
        T(s, runs, x + 0.12, b.y + 0.58, w - 0.24, b.h - 0.66, { valign: 'top', objectName: `Step body ${i + 1}` });
        if (i < n - 1) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + w + 0.04, y: b.y + b.h / 2 - 0.13, w: gap - 0.08, h: 0.26, fill: { color: P.mute }, line: { type: 'none' }, objectName: `Arrow ${i + 1}` });
      });
      if (b.loop) {
        const yb = b.y + b.h, x1 = b.x + w / 2, x2 = b.x + b.w - w / 2, d = 0.26;
        s.addShape(pres.shapes.LINE, { x: x2, y: yb, w: 0, h: d, line: { color: P.mute, width: 1.25 }, objectName: 'Loop line 1' });
        s.addShape(pres.shapes.LINE, { x: x1, y: yb + d, w: x2 - x1, h: 0, line: { color: P.mute, width: 1.25 }, objectName: 'Loop line 2' });
        s.addShape(pres.shapes.LINE, { x: x1, y: yb, w: 0, h: d, line: { color: P.mute, width: 1.25, beginArrowType: 'triangle' }, objectName: 'Loop line 3' });
        T(s, rt(b.loop, { fontSize: 10, color: P.mute }), x1 + 0.1, yb + d + 0.03, x2 - x1 - 0.2, 0.26, { align: 'center', objectName: 'Loop label' });
      }
    },
    /** 오각형 단계 머리글: head [주, 부](왼쪽 칸, 선택), lw, items [[번호, 단계명, 설명]]. hi 번째(기본 마지막)는 빨강 */
    stages(s, b) {
      const lw = b.head ? (b.lw || 1.02) : 0, n = b.items.length, sw = (b.w - lw) / n, hi = b.hi === undefined ? n - 1 : b.hi;
      if (b.head) {
        box(s, b.x, b.y, lw, b.h, P.ink, 'Stage head');
        T(s, [{ text: b.head[0], options: { bold: true, fontSize: b.hfs || 9.5, color: P.white, breakLine: !!b.head[1] } }].concat(b.head[1] ? [{ text: b.head[1], options: { fontSize: 7.5, color: P.grid } }] : []),
          b.x, b.y, lw, b.h, { align: 'center', objectName: 'Stage head text' });
      }
      b.items.forEach((st, i) => {
        const x = b.x + lw + i * sw, on = i === hi;
        s.addShape(pres.shapes.PENTAGON, { x: x + 0.02, y: b.y, w: sw - 0.02, h: b.h, fill: { color: on ? P.red : P.ink }, line: { color: P.white, width: 0.75 }, objectName: `Stage ${i + 1}` });
        const runs = [{ text: `${st[0]} `, options: { bold: true, fontSize: b.fs || 10.5, color: on ? P.white : P.gold } }, { text: st[1], options: { bold: true, fontSize: b.fs || 10.5, color: P.white, breakLine: !!st[2] } }];
        if (st[2]) runs.push({ text: st[2], options: { fontSize: b.dfs || 8, color: 'E6E6E6' } });
        T(s, runs, x + 0.14, b.y, sw - 0.42, b.h, { objectName: `Stage text ${i + 1}` });
      });
    },
    /** 단계 게이트: label [주, 부](빨강 칸), items [{h, b: [줄]}], 첫 상자는 연분홍, 상자 사이 ▶ */
    gate(s, b) {
      withLabel(s, b);
      const lw = b.lw || 1.35, aw = 0.22, n = b.items.length, bw = (b.w - lw - 0.1 - (n - 1) * aw) / n;
      box(s, b.x, b.y, lw, b.h, P.red, 'Gate label box');
      T(s, [{ text: b.title[0], options: { bold: true, fontSize: b.fs || 10, color: P.white, breakLine: !!b.title[1] } }].concat(b.title[1] ? [{ text: b.title[1], options: { fontSize: 8.5, color: P.white } }] : []),
        b.x, b.y, lw, b.h, { align: 'center', margin: 0.05, objectName: 'Gate label' });
      b.items.forEach((g, i) => {
        const x = b.x + lw + 0.1 + i * (bw + aw);
        box(s, x, b.y, bw, b.h, i === 0 ? P.pink : P.white, `Gate box ${i + 1}`, [P.red, 0.75]);
        const runs = rt(g.h, { fontSize: b.fs || 10, bold: true }, null);
        runs[runs.length - 1].options.breakLine = true; runs[runs.length - 1].options.paraSpaceAfter = 2;
        T(s, runs.concat(paras(g.b, { fontSize: b.fs || 10 }, { bullet: g.b.length > 1, space: 0, indent: 9 })), x + 0.08, b.y, bw - 0.16, b.h, { objectName: `Gate text ${i + 1}` });
        if (i < n - 1) T(s, [{ text: '▶', options: { fontSize: 12, color: P.red } }], x + bw, b.y, aw, b.h, { align: 'center', objectName: `Gate arrow ${i + 1}` });
      });
    },
    /** 연결 흐름·달성 지표 띠: 흰 바탕 + 빨강 가는 테두리, lines [줄] */
    band(s, b) {
      withLabel(s, b);
      box(s, b.x, b.y, b.w, b.h, P.white, 'Flow band', [P.red, 0.75]);
      T(s, paras(b.lines, { fontSize: b.fs || 10 }, { space: 2 }), b.x + 0.15, b.y, b.w - 0.3, b.h, { objectName: 'Flow band text' });
    },
    /** 번호 배지 상자 n칸: items [{t, d}], 빨강 네모 번호 + 굵은 제목 + 설명, 베이지 바탕 */
    badges(s, b) {
      withLabel(s, b);
      const n = b.items.length, gap = b.gap === undefined ? 0.15 : b.gap, w = (b.w - gap * (n - 1)) / n, bd = 0.3;
      b.items.forEach((it, i) => {
        const x = b.x + i * (w + gap);
        box(s, x, b.y, w, b.h, P.beige, `Badge box ${i + 1}`);
        box(s, x + 0.1, b.y + 0.1, bd, bd, P.red, `Badge ${i + 1}`);
        T(s, [{ text: String(i + 1), options: { fontSize: 11, bold: true, color: P.white } }], x + 0.1, b.y + 0.1, bd, bd, { align: 'center', objectName: `Badge no ${i + 1}` });
        T(s, rt(it.t, { fontSize: b.tfs || 10.5, bold: true }, null), x + 0.5, b.y + 0.08, w - 0.6, 0.34, { objectName: `Badge title ${i + 1}` });
        T(s, paras(it.d, { fontSize: b.fs || 9.5 }, { bullet: Array.isArray(it.d) && it.d.length > 1, space: 1, indent: 9 }), x + 0.12, b.y + 0.48, w - 0.24, b.h - 0.54, { valign: 'top', objectName: `Badge text ${i + 1}` });
      });
    },
    /** 이미지: path, mode contain(전체 표시, 기본)·cover, caption */
    image(s, b) {
      withLabel(s, b);
      const file = imgPath(b.path), [iw, ih] = imageDims(file), r = iw / ih;
      if ((b.mode || 'contain') === 'cover') s.addImage({ path: file, x: b.x, y: b.y, w: b.w, h: b.w / r, sizing: { type: 'cover', w: b.w, h: b.h }, altText: b.alt || path.basename(file), objectName: b.name || 'Image' });
      else { let w = b.w, h = b.w / r; if (h > b.h) { h = b.h; w = h * r; } s.addImage({ path: file, x: b.x + (b.al === 'l' ? 0 : (b.w - w) / 2), y: b.y + (b.h - h) / 2, w, h, altText: b.alt || path.basename(file), objectName: b.name || 'Image' }); }
      if (b.frame) box(s, b.x, b.y, b.w, b.h, null, 'Image frame', [P.grid, 0.75]);
      if (b.caption) T(s, rt(b.caption, { fontSize: 8, color: P.mute }), b.x, b.y + b.h + 0.03, b.w, 0.22, { valign: 'top', objectName: 'Caption' });
    },
    /** 이미지 카드 열(협업 후보 카드 등): cols [{title, sub, fill, cards: [{img, name, sub, tag, lines: [[소제목, 문장]]}]}] */
    pcards(s, b) {
      const n = b.cols.length, gap = b.gap === undefined ? 0.14 : b.gap, w = (b.w - gap * (n - 1)) / n, hh = b.headH || 0.5, cgap = 0.1, fsz = b.fs || 8;
      const iw = b.imgW || 1.28, ih = iw * 9 / 16;
      withLabel(s, b);
      b.cols.forEach((c, i) => {
        const x = b.x + i * (w + gap), fill = col(c.fill || 'r'), txt = c.txt ? col(c.txt) : ([P.gold, P.beige, P.pink].includes(fill) ? P.ink : P.white);
        box(s, x, b.y, w, hh, fill, `Card column ${i + 1}`);
        T(s, [{ text: c.title, options: { bold: true, fontSize: 12.5, color: txt, breakLine: !!c.sub } }].concat(c.sub ? [{ text: c.sub, options: { fontSize: 8.5, color: txt } }] : []), x + 0.1, b.y, w - 0.2, hh, { objectName: `Card column title ${i + 1}` });
        const nc = c.cards.length, ch = (b.h - hh - cgap * nc) / nc;
        c.cards.forEach((cd, j) => {
          const cy = b.y + hh + cgap + j * (ch + cgap);
          box(s, x, cy, w, ch, P.beige, `Image card ${i + 1}-${j + 1}`);
          if (cd.img) s.addImage({ path: imgPath(cd.img), x: x + 0.08, y: cy + 0.08, w: iw, h: ih, altText: cd.alt || cd.name, objectName: `Card image ${i + 1}-${j + 1}` });
          const tx = x + 0.08 + (cd.img ? iw + 0.1 : 0), tw = w - (tx - x) - 0.05;
          T(s, [{ text: cd.name, options: { bold: true, fontSize: 9.5, breakLine: true } }, { text: cd.sub || ' ', options: { fontSize: 7.5, color: P.mute, breakLine: true } }, { text: cd.tag || ' ', options: { fontSize: 8, bold: true, color: P.red } }],
            tx, cy + 0.06, tw, ih + 0.04, { objectName: `Card name ${i + 1}-${j + 1}` });
          const runs = [];
          (cd.lines || []).forEach((ln, k) => {
            runs.push({ text: `${ln[0]}  `, options: { bold: true, fontSize: fsz, color: P.red, paraSpaceAfter: 2 } });
            const rs = rt(ln[1], { fontSize: fsz }); rs[rs.length - 1].options.breakLine = k < cd.lines.length - 1; rs.forEach((r) => runs.push(r));
          });
          if (runs.length) T(s, runs, x + 0.08, cy + 0.08 + ih + 0.06, w - 0.16, ch - (0.08 + ih + 0.06) - 0.04, { valign: 'top', objectName: `Card text ${i + 1}-${j + 1}` });
        });
      });
    },
  };

  let curSec = null;
  (spec.slides || []).forEach((sl, idx) => {
    if (sl.section && sl.section !== curSec) { pres.addSection({ title: sl.section }); curSec = sl.section; }
    if (sl.layout === 'title') {
      const s0 = guard(pres.addSlide({ masterName: 'TITLE', sectionTitle: curSec || undefined }), BOLD);
      s0.addText(sl.title, { placeholder: 'title' });
      if (sl.sub) s0.addText(sl.sub, { placeholder: 'body' });
      if (sl.date) T(s0, sl.date, 0.8, 6.3, 8, 0.4, { fontSize: 14, color: P.white, objectName: 'Date' });
      return;
    }
    const s = guard(pres.addSlide({ masterName: 'CONTENT', sectionTitle: curSec || undefined }), BOLD);
    const tag = sl.tag !== undefined ? sl.tag : sl.section;
    if (tag) T(s, tag, 0.45, 0.19, 9, 0.24, { fontSize: 10, bold: true, color: P.red, objectName: 'Section tag' });
    s.addText(sl.title, { placeholder: 'title' });
    if (sl.head) s.addText(paras(sl.head, { fontSize: 12.5 }), { placeholder: 'body' });
    (sl.blocks || []).forEach((b, bi) => {
      if (!BLOCKS[b.t]) throw new Error(`${idx + 1}쪽 ${bi + 1}번째 블록: 알 수 없는 종류 '${b.t}'`);
      BLOCKS[b.t](s, b);
    });
    if (sl.source) {
      const src = Array.isArray(sl.source) ? sl.source : [sl.source];
      T(s, paras(src, { fontSize: sl.srcFs || 7.5, color: P.mute }), 0.45, src.length > 1 ? 6.76 : 6.8, 12.43, src.length > 1 ? 0.34 : 0.26, { valign: 'top', objectName: 'Source' });
    }
    if (sl.notes) s.addNotes(sl.notes);
  });

  return pres.writeFile({ fileName: outFile }).then(async () => {
    const skill = process.env.PPTX_SKILL_DIR || process.env.PPTX_SKILL;
    const at = skill && path.join(skill, 'scripts', 'apply_theme.js');
    if (at && fs.existsSync(at)) await require(at).applyTheme(outFile, THEME);
    return outFile;
  });
}

function loadSpec(arg) {
  const p = path.resolve(arg);
  if (fs.statSync(p).isDirectory()) {
    const files = fs.readdirSync(p).filter((f) => f.endsWith('.json') && f !== 'meta.json').sort();
    const meta = fs.existsSync(path.join(p, 'meta.json')) ? JSON.parse(fs.readFileSync(path.join(p, 'meta.json'), 'utf8')) : {};
    let slides = [];
    files.forEach((f) => { slides = slides.concat(JSON.parse(fs.readFileSync(path.join(p, f), 'utf8'))); });
    return { spec: { meta, slides }, baseDir: p };
  }
  const j = JSON.parse(fs.readFileSync(p, 'utf8'));
  return { spec: Array.isArray(j) ? { slides: j } : j, baseDir: path.dirname(p) };
}

if (require.main === module) {
  const [, , input, out] = process.argv;
  if (!input) { console.error('usage: node report_deck.js <spec.json | 쪽 JSON 폴더> <out.pptx>'); process.exit(2); }
  const { spec, baseDir } = loadSpec(input);
  build(spec, path.resolve(out || 'deck.pptx'), { baseDir })
    .then((f) => console.log(`written ${f} slides ${spec.slides.length}`))
    .catch((e) => { console.error(e.message || e); process.exit(1); });
}

module.exports = { build, loadSpec, rt, paras, THEME, P };
