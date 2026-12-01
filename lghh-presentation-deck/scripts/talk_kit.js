'use strict';
// 발표·교육용 장표 부품(pptxgenjs 3.12)
// - 공통: 글꼴·색, '**강조**' 표기, 이미지 배치, 머리말, 쪽 번호, 자료 줄, 차트 기본값
// - 쪽 종류: cover, agenda, section, io, cards, compare, chart, heatmap, flow, image, lines, scale, timeline, checklist, closing
// 사용: const L = require('<스킬>/scripts/talk_kit.js').make(pres, { imgDir }); L.slides.io({...});
const fs = require('fs');
const path = require('path');

const R = 'NanumSquare Neo Regular';
const B = 'NanumSquare Neo ExtraBold';
const KO = 'ko-KR';
const C = {
  red: 'A50034', ink: '1A1A1A', gray: '5C5C5C', mute: '8A8A8A', beige: 'F4EFE6', pale: 'F2F2F2', pink: 'F3DCE3',
  line: 'D9D9D9', white: 'FFFFFF', green: '5BA36B', amber: 'E0B44C', blue: '7BA3D6', dark: '3A3A3A', gold: 'C8A964', soft: 'FBF7F2',
  bar: 'C9C9C9', bar2: '8C8C8C',
};
// 좌우 여백 0.6in, 본문 폭 12.13in, 자료 줄 y 6.75in, 쪽 번호 y 7.08in
const X0 = 0.6, CW = 12.13, XR = X0 + CW, SRC_Y = 6.75;
const CF = { catAxisLabelFontFace: R, valAxisLabelFontFace: R, dataLabelFontFace: R, legendFontFace: R, titleFontFace: B, catAxisTitleFontFace: R, valAxisTitleFontFace: R };

function imageDims(file) {
  const b = fs.readFileSync(file);
  if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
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
  throw new Error('그림 크기를 읽지 못함(PNG·JPG만 지원): ' + file);
}

/** '**강조**' → 굵은 글꼴 + 강조색. base: 글자 크기·색 등 */
function rt(str, base, em) {
  const out = [];
  String(str).split('**').forEach((p, i) => {
    if (p === '') return;
    const o = Object.assign({ lang: KO, fontFace: R, color: C.ink }, base || {});
    if (i % 2 === 1) { o.fontFace = B; o.color = em === undefined ? C.red : em; }
    out.push({ text: p, options: o });
  });
  return out.length ? out : [{ text: ' ', options: Object.assign({ lang: KO, fontFace: R }, base || {}) }];
}
/** 여러 줄(글머리표 선택). opt: { bullet, space, em } */
function lines(arr, base, opt) {
  const o = opt || {};
  const runs = [];
  arr.forEach((ln, i) => {
    const rs = rt(ln, base, o.em);
    if (o.bullet) rs[0].options.bullet = { indent: o.indent || 14 };
    rs[0].options.paraSpaceAfter = o.space === undefined ? 6 : o.space;
    rs[rs.length - 1].options.breakLine = i < arr.length - 1;
    rs.forEach((r) => runs.push(r));
  });
  return runs;
}
function niceMax(v) {
  if (!(v > 0)) return 1;
  const m = Math.pow(10, Math.floor(Math.log10(v)));
  for (const k of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 10]) if (k * m >= v) return k * m;
  return 10 * m;
}
function mixColor(a, b, t) {
  const p = (h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return x.map((v, i) => Math.round(v + (y[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join('').toUpperCase();
}

function make(pres, opts) {
  const op0 = opts || {};
  const imgDir = op0.imgDir || process.cwd();
  const RECT = pres.shapes.RECTANGLE;
  const RR = pres.shapes.ROUNDED_RECTANGLE;
  const chk = (what, x, y, w, h) => {
    if (![x, y, w, h].every(Number.isFinite) || w <= 0 || h <= 0) throw new Error(`${what}: 위치·크기가 잘못됨 x=${x} y=${y} w=${w} h=${h}`);
  };
  const T = (s, text, x, y, w, h, o) => {
    chk('글상자', x, y, w, h);
    return s.addText(Array.isArray(text) ? text : rt(text, { fontSize: (o && o.fontSize) || 14, color: (o && o.color) || C.ink }),
      Object.assign({ x, y, w, h, margin: 0, valign: 'top', lang: KO, fontFace: R, isTextBox: true }, o || {}));
  };
  const box = (s, x, y, w, h, fill, o) => {
    chk('상자', x, y, w, h);
    return s.addShape((o && o.round) ? RR : RECT, Object.assign({ x, y, w, h, fill: { color: fill }, line: { type: 'none' } }, (o && o.round) ? { rectRadius: o.round } : {}));
  };
  const frame = (s, x, y, w, h) => s.addShape(RECT, { x, y, w, h, fill: { type: 'none' }, line: { color: C.line, width: 0.75 } });
  const imgPath = (f) => (path.isAbsolute(f) ? f : path.join(imgDir, f));

  /** 그림: 기본은 전체 보이기(contain). mode 'top'은 폭을 맞추고 위쪽만 보임. valign 'top', align 'left' 가능 */
  function img(s, file, x, y, w, h, o) {
    const op = o || {};
    const f = imgPath(file);
    if (!fs.existsSync(f)) throw new Error('그림 파일 없음: ' + f);
    chk('그림', x, y, w, h);
    const [iw, ih] = imageDims(f);
    const r = iw / ih;
    let pos;
    if (op.mode === 'top' && w / r > h) {
      s.addImage({ path: f, x, y, w, h: w / r, sizing: { type: 'crop', x: 0, y: 0, w, h } });
      pos = { x, y, w, h };
    } else {
      let dw = w, dh = w / r;
      if (dh > h) { dh = h; dw = h * r; }
      const dx = x + (op.align === 'left' ? 0 : (w - dw) / 2);
      const dy = y + (op.valign === 'top' ? 0 : (h - dh) / 2);
      s.addImage({ path: f, x: dx, y: dy, w: dw, h: dh });
      pos = { x: dx, y: dy, w: dw, h: dh };
    }
    if (op.frame !== false) frame(s, pos.x, pos.y, pos.w, pos.h);
    if (op.caption) T(s, rt(op.caption, { fontSize: 11, color: C.gray }), pos.x, pos.y + pos.h + 0.06, Math.max(pos.w, 2.5), 0.3);
    return pos;
  }

  let pageNo = 0;
  function slide(notes, o) {
    const s = pres.addSlide();
    s.background = { color: C.white };
    pageNo += 1;
    if (pageNo > 1 && !(o && o.noNumber)) T(s, rt(String(pageNo), { fontSize: 10, color: C.mute }), 12.4, 7.08, 0.5, 0.25, { align: 'right' });
    if (notes) s.addNotes(notes);
    return s;
  }
  /** 머리말: 작은 표지(레드) → 제목(28pt, 결론 문장) → 부제(15pt). 본문 시작 y를 돌려줌 */
  function header(s, kicker, title, sub) {
    if (kicker) T(s, rt(kicker, { fontSize: 12, color: C.red, fontFace: B }), X0, 0.36, 9, 0.28);
    T(s, rt(title, { fontSize: 28, color: C.ink, fontFace: B }, C.red), X0, 0.66, CW, 0.62, { valign: 'middle' });
    if (sub) T(s, rt(sub, { fontSize: 15, color: C.gray }), X0, 1.32, CW, 0.4);
    return sub ? 1.95 : 1.7;
  }
  const source = (s, text, y) => text && T(s, rt(text, { fontSize: 9.5, color: C.mute }), X0, y || SRC_Y, CW, 0.3);
  function chip(s, text, x, y, o) {
    const op = o || {};
    const w = op.w || (0.3 + 0.17 * String(text).length);
    box(s, x, y, w, 0.32, op.fill || C.red, { round: 0.08 });
    T(s, rt(text, { fontSize: 12, color: op.color || C.white, fontFace: B }), x, y, w, 0.32, { align: 'center', valign: 'middle' });
    return w;
  }
  const TONE = { bad: ['나쁜 예', C.dark], good: ['좋은 예', C.green], before: ['고치기 전', C.gray], after: ['고친 뒤', C.red], gray: [null, C.gray], red: [null, C.red], ink: [null, C.ink] };
  /** 판정 칩 + 설명. tone: bad|good|before|after|gray|red|ink */
  function tag(s, tone, label, note, x, y, w) {
    const [def, fill] = TONE[tone] || TONE.ink;
    const cw = chip(s, label || def || '', x, y, { fill, w: Math.max(1.0, 0.3 + 0.17 * String(label || def || '').length) });
    if (note) T(s, rt(note, { fontSize: 13, color: C.gray }), x + cw + 0.15, y, Math.max(0.5, (w || 5.9) - cw - 0.15), 0.32, { valign: 'middle' });
    return cw;
  }
  function numDot(s, n, x, y, d, fill) {
    s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill || C.red }, line: { type: 'none' } });
    T(s, rt(String(n), { fontSize: d > 0.4 ? 14 : 11, color: C.white, fontFace: B }), x, y, d, d, { align: 'center', valign: 'middle' });
  }
  const arrowR = (s, x, y, w, h, color) => s.addShape(pres.shapes.RIGHT_ARROW, { x, y, w, h, fill: { color: color || C.line }, line: { type: 'none' } });
  /** 오른쪽 베이지 설명 상자(글머리 없는 줄 목록) */
  function sideNote(s, items, x, y, w, h, o) {
    box(s, x, y, w, h, (o && o.fill) || C.beige, { round: 0.1 });
    T(s, lines(items, { fontSize: (o && o.fontSize) || 14 }, { space: 12 }), x + 0.2, y + 0.2, w - 0.35, h - 0.4);
  }

  /**
   * 차트. c: { type: bar|col|line|pie|doughnut|cluster|stack|stack100|bar3d, labels, values | series:[{name, values}],
   *   highlight: 라벨 또는 라벨 배열(빨강), unit, format, max, min, legend, labelEvery, lineEndLabels, center, colors, labelSize, catSize, axisTitle }
   */
  function chart(s, c, x, y, w, h) {
    chk('차트', x, y, w, h);
    const t = c.type || 'bar';
    const labels = c.labels;
    const series = c.series || [{ name: c.name || '값', values: c.values }];
    const one = series.length === 1;
    const hi = [].concat(c.highlight || []);
    const fmt = c.format || (c.unit ? '#,##0"' + c.unit + '"' : '#,##0');
    const all = series.flatMap((e) => e.values);
    const vmax = Math.max(...all);
    const base = Object.assign({ x, y, w, h }, CF);
    const seriesData = series.map((e) => ({ name: e.name, labels, values: e.values }));
    const multiColors = c.colors || [C.red, C.bar2, C.bar, 'E7B3C4', C.gold];
    if (t === 'bar' || t === 'col' || t === 'cluster' || t === 'stack' || t === 'stack100') {
      const dir = (t === 'col' || ((t === 'cluster' || t === 'stack') && c.dir !== 'bar')) ? 'col' : 'bar';
      const grouping = t === 'stack' ? 'stacked' : t === 'stack100' ? 'percentStacked' : 'clustered';
      const colors = c.colors || (one && (t === 'bar' || t === 'col') ? labels.map((l) => (hi.includes(l) ? C.red : C.bar)) : multiColors);
      const inside = grouping !== 'clustered';
      const headroom = dir === 'bar' ? 1.22 : 1.15;
      s.addChart(pres.charts.BAR, seriesData, Object.assign(base, {
        barDir: dir, barGrouping: grouping, catAxisOrientation: dir === 'bar' ? 'maxMin' : 'minMax', chartColors: colors,
        showValue: c.showValue !== false, dataLabelPosition: inside ? 'ctr' : 'outEnd', dataLabelFontSize: c.labelSize || 12,
        dataLabelColor: inside ? C.white : C.ink, dataLabelFormatCode: t === 'stack100' ? (c.format || '0"%"') : fmt,
        catAxisLabelFontSize: c.catSize || 12, valAxisHidden: true, valGridLine: { style: 'none' },
        showLegend: c.legend !== undefined ? c.legend : !one, legendPos: 't', legendFontSize: 12, barGapWidthPct: c.gap || 45,
      }, grouping === 'percentStacked' ? {} : { valAxisMinVal: c.min || 0, valAxisMaxVal: c.max || niceMax(vmax * headroom) }));
    } else if (t === 'line') {
      const mx = c.max || niceMax(vmax * 1.05);
      const colors = c.colors || series.map((e, i) => (hi.length ? (hi.includes(e.name) ? C.red : (i % 2 ? C.bar : '9A9A9A')) : (i === 0 ? C.red : (i % 2 ? '9A9A9A' : C.bar))));
      s.addChart(pres.charts.LINE, seriesData, Object.assign(base, {
        chartColors: colors, lineSize: 2.5, lineDataSymbol: 'none', showLegend: c.legend !== undefined ? c.legend : false,
        catAxisLabelFontSize: c.catSize || 11, catAxisLabelFrequency: c.labelEvery || 1, valAxisLabelFontSize: 11,
        valGridLine: { color: 'EEEEEE', size: 0.5 }, valAxisMinVal: c.min || 0, valAxisMaxVal: mx,
      }, c.axisTitle ? { showValAxisTitle: true, valAxisTitle: c.axisTitle, valAxisTitleFontSize: 11, valAxisTitleColor: C.gray } : {}));
      if (c.lineEndLabels !== false && !c.legend) {
        // 범례 대신 선 끝에 이름: 그림 영역(위 0.3in, 아래 0.45in 제외)에 맞춘 근사 위치, 겹치면 아래로 민다
        const ends = series.map((e, i) => ({ name: e.name, v: e.values[e.values.length - 1], color: colors[i] })).sort((a, b) => b.v - a.v);
        let last = -1;
        ends.forEach((e) => {
          let yy = y + 0.3 + (h - 0.75) * (1 - (e.v - (c.min || 0)) / (mx - (c.min || 0))) - 0.15;
          if (yy < last + 0.3) yy = last + 0.3;
          last = yy;
          T(s, rt(e.name, { fontSize: 13, fontFace: e.color === C.red ? B : R, color: e.color === C.red ? C.red : '7A7A7A' }), x + w + 0.05, yy, 1.6, 0.3);
        });
      }
    } else if (t === 'pie' || t === 'doughnut') {
      const many = labels.length > 5;
      s.addChart(t === 'pie' ? pres.charts.PIE : pres.charts.DOUGHNUT, seriesData, Object.assign(base, {
        chartColors: c.colors || [C.red, C.bar2, C.bar, C.gold, 'E7B3C4', C.blue, C.green, C.amber],
        showLegend: c.legend !== undefined ? c.legend : many, legendPos: 'r', legendFontSize: 10,
        showLabel: !many, showValue: false, showPercent: !!c.percent, dataLabelPosition: 'outEnd', dataLabelFontSize: 13, dataLabelColor: C.ink,
        firstSliceAng: 0, holeSize: t === 'doughnut' ? 55 : undefined,
      }));
      if (t === 'doughnut' && c.center) T(s, rt(c.center, { fontSize: 26, fontFace: B }), x + w / 2 - 1.0, y + h / 2 - 0.3, 2.0, 0.6, { align: 'center', valign: 'middle' });
    } else if (t === 'bar3d') {
      // 나쁜 예 전용: 입체·무지개색·범례
      const rainbow = ['E74C3C', 'F39C12', 'F1C40F', '2ECC71', '1ABC9C', '3498DB', '9B59B6', '34495E', 'E67E22', '95A5A6', 'D35400', '16A085'];
      s.addChart(pres.charts.BAR3D, labels.map((l, i) => ({ name: l, labels: [c.name || '값'], values: [series[0].values[i]] })), Object.assign(base, {
        barDir: 'col', chartColors: rainbow, showLegend: true, legendPos: 'r', legendFontSize: 10, catAxisLabelFontSize: 10, valAxisLabelFontSize: 10,
        valAxisMinVal: c.min !== undefined ? c.min : undefined,
      }));
    } else {
      throw new Error('차트 종류를 모름: ' + t);
    }
  }

  /** 히트맵 표: rows [{name, values}], cols, max(진하기 기준), unit */
  function heat(s, hm, x, y, w, h) {
    const cols = hm.cols, rows = hm.rows;
    const mx = hm.max || Math.max(...rows.flatMap((r) => r.values));
    const firstW = hm.firstW || 2.0;
    const cw = (w - firstW) / cols.length;
    const rowH = Math.min(0.95, (h - 0.5) / rows.length);
    const cell = (text, o) => ({ text: String(text), options: Object.assign({ lang: KO, valign: 'middle', fontFace: R, fontSize: 16, color: C.ink, fill: { color: C.white } }, o) });
    const head = [cell('')].concat(cols.map((c) => cell(c, { fontFace: B, fontSize: 15, align: 'center' })));
    const body = rows.map((r) => [cell(r.name, { fontFace: B })].concat(r.values.map((v) => {
      const t = v / mx;
      return cell(v + (hm.unit || ''), { fontFace: t >= 0.5 ? B : R, color: t >= 0.56 ? C.white : C.ink, align: 'center', fill: { color: mixColor('FFFFFF', C.red, t) } });
    })));
    s.addTable([head].concat(body), { x, y, w, colW: [firstW].concat(cols.map(() => cw)), rowH: [0.5].concat(rows.map(() => rowH)), border: { type: 'solid', pt: 2, color: C.white } });
  }

  /** 데이터 표(검정 머리글). t: { head, rows, colW, align, boldLast, size } */
  function table(s, t, x, y, w) {
    const n = t.head.length;
    const colW = t.colW || t.head.map(() => w / n);
    const al = t.align || t.head.map((_, j) => (j ? 'right' : 'center'));
    const size = t.size || 14;
    const hd = t.head.map((v, j) => ({ text: v, options: { fontFace: B, fontSize: size - 1.5, color: C.white, fill: { color: C.ink }, align: j ? 'center' : al[0], valign: 'middle', lang: KO } }));
    const body = t.rows.map((r, i) => r.map((v, j) => ({ text: String(v), options: { fontFace: (t.boldLast && i === t.rows.length - 1) ? B : R, fontSize: size, color: C.ink, fill: { color: i % 2 ? C.white : C.pale }, align: al[j], valign: 'middle', lang: KO } })));
    const rowH = t.rowH || 0.44;
    s.addTable([hd].concat(body), { x, y, w, colW, rowH: [t.headH || 0.62].concat(t.rows.map(() => rowH)), margin: [0, 0.12, 0, 0.12], border: { type: 'none' } });
    return y + (t.headH || 0.62) + rowH * t.rows.length;
  }
  /** 큰 숫자 묶음: items [[라벨, 값]], 베이지 상자 안에 가로로 */
  function stats(s, items, x, y, w, h) {
    box(s, x, y, w, h, C.beige, { round: 0.08 });
    const cw = w / items.length;
    items.forEach(([k, v], j) => {
      T(s, rt(k, { fontSize: 12, color: C.gray }), x + j * cw, y + 0.08, cw, 0.3, { align: 'center' });
      T(s, rt(v, { fontSize: 22, fontFace: B, color: C.red }), x + j * cw, y + 0.38, cw, Math.max(0.3, h - 0.45), { align: 'center', valign: 'middle' });
    });
  }

  // ───────────── 쪽 종류 ─────────────
  const S = {};

  /** 표지: { kicker, title, sub, date, thumbs:[그림 6장 이하] } */
  S.cover = (p) => {
    const s = slide(p.notes, { noNumber: true });
    box(s, 0, 0, 0.25, 7.5, C.red);
    const tw = p.thumbs && p.thumbs.length ? 6.2 : 11.0;
    if (p.kicker) T(s, rt(p.kicker, { fontSize: 16, color: C.red, fontFace: B }), 0.9, 1.5, tw, 0.4);
    T(s, rt(p.title, { fontSize: 44, color: C.ink, fontFace: B }), 0.9, 2.0, tw, 2.2);
    if (p.sub) T(s, rt(p.sub, { fontSize: 18, color: C.gray }), 0.9, 4.35, tw, 0.5);
    if (p.date) T(s, rt(p.date, { fontSize: 14, color: C.gray }), 0.9, 6.5, 4, 0.4);
    const th = (p.thumbs || []).slice(0, 6);
    if (th.length <= 2) th.forEach((f, i) => img(s, f, 7.6, th.length === 1 ? 1.6 : 0.9 + i * 3.0, 5.1, th.length === 1 ? 4.3 : 2.75, { mode: 'top' }));
    else th.forEach((f, i) => img(s, f, i % 2 ? 10.15 : 7.4, 0.9 + Math.floor(i / 2) * 2.1, 2.6, 1.8, { mode: 'top' }));
    return s;
  };
  /** 목차: { title, items:[[제목, 설명]], hi: 강조할 번호(1부터) } */
  S.agenda = (p) => {
    const s = slide(p.notes);
    header(s, p.kicker || '목차', p.title || `오늘 다룰 ${p.items.length}가지`, p.sub);
    const n = p.items.length;
    const his = [].concat(p.hi || []);
    if (n <= 4) {
      const rh = Math.min(1.15, (6.55 - 1.75 - (n - 1) * 0.2) / n);
      p.items.forEach(([t, d], i) => {
        const y = 1.75 + i * (rh + 0.2);
        box(s, X0, y, CW, rh, his.includes(i + 1) ? C.pink : C.beige, { round: 0.1 });
        T(s, rt(String(i + 1).padStart(2, '0'), { fontSize: 30, color: C.red, fontFace: B }), X0 + 0.35, y, 1.2, rh, { valign: 'middle' });
        T(s, rt(t, { fontSize: 22, fontFace: B }), X0 + 1.6, y, 3.6, rh, { valign: 'middle' });
        if (d) T(s, rt(d, { fontSize: 16, color: C.gray }), X0 + 5.3, y, CW - 5.6, rh, { valign: 'middle' });
      });
      return s;
    }
    const cols = n <= 6 ? 3 : 4, rows = Math.ceil(n / cols);
    const gw = (CW - (cols - 1) * 0.2) / cols, gh = Math.min(2.3, (6.55 - 1.75 - (rows - 1) * 0.25) / rows);
    p.items.forEach(([t, d], i) => {
      const x = X0 + (i % cols) * (gw + 0.2), y = 1.75 + Math.floor(i / cols) * (gh + 0.25);
      box(s, x, y, gw, gh, his.includes(i + 1) ? C.pink : C.beige, { round: 0.1 });
      T(s, rt(String(i + 1).padStart(2, '0'), { fontSize: 30, color: C.red, fontFace: B }), x + 0.25, y + 0.2, 2, 0.6);
      T(s, rt(t, { fontSize: 20, fontFace: B }), x + 0.25, y + gh * 0.42, gw - 0.4, 0.45);
      if (d) T(s, rt(d, { fontSize: 13.5, color: C.gray }), x + 0.25, y + gh * 0.42 + 0.5, gw - 0.45, Math.max(0.4, gh * 0.58 - 0.6));
    });
    return s;
  };
  /** 섹션 표지: { num, title, items } */
  S.section = (p) => {
    const s = slide(p.notes);
    box(s, 0, 0, 4.4, 7.5, C.red);
    T(s, rt(String(p.num).padStart(2, '0'), { fontSize: 96, color: C.white, fontFace: B }), 0.7, 2.3, 3.2, 1.6);
    T(s, rt(p.title, { fontSize: 36, fontFace: B }), 5.1, 2.25, 7.6, 0.8, { valign: 'middle' });
    if (p.items) T(s, lines(p.items, { fontSize: 18, color: C.gray }, { bullet: true, space: 10 }), 5.1, 3.25, 7.6, 2.8);
    return s;
  };
  /**
   * 입력 → Claude가 한 일 → 결과: { kicker, title, sub, input, inputNote, inputSize, steps, labels:[입력, 가운데, 결과],
   *   image | table | stats | result(custom fn), mode, caption, resultNote }
   */
  S.io = (p) => {
    const s = slide(p.notes);
    header(s, p.kicker, p.title, p.sub);
    const y0 = p.sub ? 2.35 : 1.95, h0 = 6.5 - y0;
    const lb = p.labels || ['입력', 'Claude가 한 일', '결과'];
    chip(s, lb[0], X0, y0 - 0.45, { w: Math.max(0.75, 0.3 + 0.17 * lb[0].length) });
    box(s, X0, y0, 3.55, h0, C.pale, { round: 0.12 });
    T(s, rt(p.input, { fontSize: p.inputSize || 15 }), X0 + 0.22, y0 + 0.22, 3.12, h0 - 0.4);
    if (p.inputNote) T(s, rt(p.inputNote, { fontSize: 11, color: C.gray }), X0, y0 + h0 + 0.08, 3.55, 0.3);
    arrowR(s, 4.25, y0 + h0 / 2 - 0.2, 0.35, 0.4, C.line);
    chip(s, lb[1], 4.7, y0 - 0.45, { w: Math.max(1.55, 0.3 + 0.17 * lb[1].length), fill: C.ink });
    const stepH = Math.min(0.88, h0 / p.steps.length);
    p.steps.forEach((st, i) => {
      const yy = y0 + 0.05 + i * stepH;
      numDot(s, i + 1, 4.7, yy + 0.02, 0.32, C.ink);
      T(s, rt(st, { fontSize: 12.5 }), 5.12, yy, 2.0, stepH - 0.05);
    });
    arrowR(s, 7.18, y0 + h0 / 2 - 0.2, 0.35, 0.4, C.red);
    chip(s, lb[2], 7.65, y0 - 0.45, { w: Math.max(0.75, 0.3 + 0.17 * lb[2].length) });
    const rx = 7.65, rw = XR - rx;
    if (p.result) p.result(s, rx, y0, rw, h0, L);
    else if (p.table) {
      const yEnd = table(s, p.table, rx, y0, rw);
      if (p.stats) stats(s, p.stats, rx, yEnd + 0.15, rw, Math.min(0.95, y0 + h0 - yEnd - 0.15));
    } else if (p.image) img(s, p.image, rx, y0, rw, h0, { mode: p.mode, caption: p.caption, valign: 'top' });
    if (p.resultNote) T(s, rt(p.resultNote, { fontSize: 11, color: C.gray }), rx, y0 + h0 + 0.08, rw, 0.3);
    return s;
  };
  /** 카드 격자: { cols, items:[{ t, big, d, tag, ex, hi }], numbered, band(아래 띠 문구), source } */
  S.cards = (p) => {
    const s = slide(p.notes);
    const top = header(s, p.kicker, p.title, p.sub);
    const n = p.items.length, cols = p.cols || Math.min(4, n), rows = Math.ceil(n / cols);
    const bottom = p.band ? 5.85 : (p.source ? 6.55 : 6.6);
    const gap = 0.2, gw = (CW - (cols - 1) * gap) / cols, gh = (bottom - top - (rows - 1) * gap) / rows;
    p.items.forEach((it, i) => {
      const x = X0 + (i % cols) * (gw + gap), y = top + Math.floor(i / cols) * (gh + gap);
      box(s, x, y, gw, gh, it.hi ? C.pink : C.beige, { round: 0.1 });
      const need = (it.big ? 0.8 : 0) + 0.48 + (it.d ? (it.tag || it.ex ? 0.5 : 0.45) : 0) + (it.tag ? 0.55 : 0) + (it.ex ? 0.4 : 0);
      let cy = y + Math.max(0.2, (gh - need) / 2);
      const ix = p.numbered ? x + 0.85 : x + 0.25, iw = gw - (ix - x) - 0.2;
      if (p.numbered) numDot(s, i + 1, x + 0.22, y + gh / 2 - 0.22, 0.44);
      if (it.big) { T(s, rt(it.big, { fontSize: 36, color: C.red, fontFace: B }), ix, cy, iw, 0.7); cy += 0.8; }
      T(s, rt(it.t, { fontSize: gh < 1.2 ? 17 : 19, fontFace: B }), ix, cy, iw, 0.42, { valign: 'middle' }); cy += 0.48;
      if (it.d) { T(s, rt(it.d, { fontSize: gh < 1.2 ? 14 : 13.5, color: gh < 1.2 ? C.ink : C.gray }), ix, cy, iw, Math.min(1.2, y + gh - cy - 0.1)); cy += it.tag || it.ex ? 0.5 : 0; }
      if (it.tag) { box(s, ix, cy, iw, 0.42, C.white, { round: 0.06 }); T(s, rt('→ ' + it.tag, { fontSize: 14, fontFace: B, color: C.red }), ix + 0.1, cy, iw - 0.1, 0.42, { valign: 'middle' }); cy += 0.55; }
      if (it.ex) T(s, rt('예: ' + it.ex, { fontSize: 12.5, color: C.gray }), ix, cy, iw, 0.4);
    });
    if (p.band) { box(s, X0, 6.0, CW, 0.85, C.pink, { round: 0.08 }); T(s, rt(p.band, { fontSize: 16 }), X0 + 0.3, 6.0, CW - 0.6, 0.85, { valign: 'middle' }); }
    else source(s, p.source);
    return s;
  };
  /** 좌우 비교: { left:{ tone, label, note, image|chart }, right:{...}, stats:[[라벨, 값]], band, source } */
  S.compare = (p) => {
    const s = slide(p.notes);
    const top = header(s, p.kicker, p.title, p.sub);
    const bottom = p.stats || p.band ? 5.85 : 6.6;
    const pw = (CW - 0.25) / 2;
    [p.left, p.right].forEach((side, i) => {
      const x = X0 + i * (pw + 0.25);
      tag(s, side.tone || (i ? 'good' : 'bad'), side.label, side.note, x, top, pw);
      const y = top + 0.45, h = bottom - y;
      if (side.image) img(s, side.image, x, y, pw, h, { valign: 'top', mode: side.mode });
      else if (side.chart) { if (side.chartTitle) T(s, rt(side.chartTitle, { fontSize: 16, fontFace: B }), x, y, pw, 0.4); chart(s, side.chart, x, y + (side.chartTitle ? 0.4 : 0), pw - (side.chart.type === 'line' ? 1.3 : 0), h - (side.chartTitle ? 0.4 : 0)); }
      else if (side.text) { box(s, x, y, pw, h, i ? C.beige : C.pale, { round: 0.1 }); T(s, lines([].concat(side.text), { fontSize: side.size || 18 }, { space: 14 }), x + 0.3, y + 0.3, pw - 0.6, h - 0.6); }
    });
    if (p.stats) p.stats.forEach(([a, b], i) => {
      const w = (CW - 0.2 * (p.stats.length - 1)) / p.stats.length, x = X0 + i * (w + 0.2);
      box(s, x, 6.0, w, 0.8, C.beige, { round: 0.08 });
      T(s, [{ text: a + '  ', options: { fontSize: 15, color: C.gray, fontFace: R, lang: KO } }, { text: b, options: { fontSize: 20, color: C.red, fontFace: B, lang: KO } }], x + 0.25, 6.0, w - 0.4, 0.8, { valign: 'middle' });
    });
    else if (p.band) { box(s, X0, 6.0, CW, 0.8, C.beige, { round: 0.08 }); T(s, rt(p.band, { fontSize: 16 }), X0 + 0.3, 6.0, CW - 0.6, 0.8, { valign: 'middle' }); }
    if (!p.stats && !p.band) source(s, p.source);
    else if (p.source) source(s, p.source, 6.9);
    return s;
  };
  /**
   * 차트 쪽: { chart, side:[설명 줄], chartTitle, chartSub, points:[[항목, 설명]], marks:[[번호, x, y]], source }
   * points가 있으면 '차트 구성 요소' 해설형(차트를 상자에 넣고 오른쪽에 번호 목록)
   */
  S.chart = (p) => {
    const s = slide(p.notes);
    const top = header(s, p.kicker, p.title, p.sub);
    const bottom = p.source ? 6.6 : 6.75;
    if (p.points) {
      box(s, X0, top - 0.1, 7.7, bottom - top + 0.35, C.soft, { round: 0.1 });
      let cy = top + 0.05;
      if (p.chartTitle) { T(s, rt(p.chartTitle, { fontSize: 18, fontFace: B }), X0 + 0.55, cy, 7.0, 0.4); cy += 0.42; }
      if (p.chartSub) { T(s, rt(p.chartSub, { fontSize: 13, color: C.gray }), X0 + 0.55, cy, 7.0, 0.3); cy += 0.32; }
      chart(s, p.chart, X0 + 0.45, cy, 7.1, bottom - cy - 0.1);
      if (p.source) T(s, rt(p.source, { fontSize: 9.5, color: C.mute }), X0 + 0.55, bottom + 0.02, 7.0, 0.3);
      const ph = (bottom - top + 0.2) / p.points.length;
      p.points.forEach(([t, d], i) => {
        const y = top - 0.05 + i * ph;
        numDot(s, i + 1, 8.65, y + 0.05, 0.36);
        T(s, rt(t, { fontSize: 16, fontFace: B }), 9.15, y, 3.6, 0.4);
        T(s, rt(d, { fontSize: 13, color: C.gray }), 9.15, y + 0.4, 3.6, Math.max(0.3, ph - 0.45));
      });
      (p.marks || []).forEach(([n, x, y]) => numDot(s, n, x, y, 0.3));
      return s;
    }
    const cw = p.side ? 8.6 : CW;
    let cy = top;
    if (p.chartTitle) { T(s, rt(p.chartTitle, { fontSize: 17, fontFace: B }), X0, cy, cw, 0.4); cy += 0.45; }
    const lineGap = p.chart.type === 'line' && p.chart.lineEndLabels !== false && !p.chart.legend ? 1.45 : 0;
    chart(s, p.chart, X0, cy, cw - lineGap, bottom - cy);
    if (p.side) sideNote(s, p.side, X0 + cw + 0.35, top, CW - cw - 0.35, bottom - top);
    (p.marks || []).forEach(([n, x, y]) => numDot(s, n, x, y, 0.3));
    source(s, p.source);
    return s;
  };
  /** 히트맵 쪽: { heat:{ cols, rows:[{name, values}], unit, max }, side, source } */
  S.heatmap = (p) => {
    const s = slide(p.notes);
    const top = header(s, p.kicker, p.title, p.sub);
    const w = p.side ? 8.6 : CW;
    heat(s, p.heat, X0, top, w, 6.5 - top);
    if (p.side) sideNote(s, p.side, X0 + w + 0.35, top, CW - w - 0.35, 6.5 - top);
    source(s, p.source, 6.6);
    return s;
  };
  /** 흐름: { steps:[{ t, d, hi }], image, mode, caption, source }. 그림이 있으면 단계는 왼쪽 세로, 없으면 가로 */
  S.flow = (p) => {
    const s = slide(p.notes);
    const top = header(s, p.kicker, p.title, p.sub);
    const n = p.steps.length;
    if (p.image) {
      const sh = (6.45 - top - (n - 1) * 0.24) / n;
      p.steps.forEach((st, i) => {
        const y = top + i * (sh + 0.24);
        box(s, X0, y, 4.3, sh, st.hi ? C.pink : C.beige, { round: 0.1 });
        T(s, rt(st.t, { fontSize: 18, fontFace: B, color: st.hi ? C.red : C.ink }), X0 + 0.25, y, 1.5, sh, { valign: 'middle' });
        if (st.d) T(s, rt(st.d, { fontSize: 13.5, color: C.gray }), X0 + 1.75, y, 2.45, sh, { valign: 'middle' });
        if (i < n - 1) T(s, rt('▼', { fontSize: 12, color: C.mute }), X0 + 2.0, y + sh, 0.4, 0.24, { align: 'center' });
      });
      img(s, p.image, 5.2, top, XR - 5.2, 6.35 - top, { mode: p.mode || 'top', caption: p.caption, valign: 'top' });
    } else {
      const bw = (CW - (n - 1) * 0.5) / n;
      p.steps.forEach((st, i) => {
        const x = X0 + i * (bw + 0.5);
        box(s, x, top + 0.3, bw, 2.6, st.hi ? C.pink : C.beige, { round: 0.1 });
        numDot(s, i + 1, x + 0.25, top + 0.55, 0.44, st.hi ? C.red : C.ink);
        T(s, rt(st.t, { fontSize: 19, fontFace: B, color: st.hi ? C.red : C.ink }), x + 0.25, top + 1.2, bw - 0.45, 0.5);
        if (st.d) T(s, rt(st.d, { fontSize: 14, color: C.gray }), x + 0.25, top + 1.8, bw - 0.45, 1.0);
        if (i < n - 1) arrowR(s, x + bw + 0.08, top + 1.4, 0.34, 0.4, C.line);
      });
      if (p.band) { box(s, X0, top + 3.15, CW, 0.9, C.beige, { round: 0.08 }); T(s, rt(p.band, { fontSize: 16 }), X0 + 0.3, top + 3.15, CW - 0.6, 0.9, { valign: 'middle' }); }
    }
    source(s, p.source, 6.8);
    return s;
  };
  /** 그림 쪽: { image, mode, caption, side, source } */
  S.image = (p) => {
    const s = slide(p.notes);
    const top = header(s, p.kicker, p.title, p.sub);
    const w = p.side ? 8.2 : CW;
    img(s, p.image, X0, top, w, 6.55 - top - (p.caption ? 0.35 : 0), { mode: p.mode, caption: p.caption, valign: 'top', frame: p.frame, align: p.side ? 'left' : undefined });
    if (p.side) sideNote(s, p.side, X0 + w + 0.3, top, CW - w - 0.3, 6.5 - top);
    source(s, p.source);
    return s;
  };
  /** 문장 목록(요청 예시, 요청 틀): { rows:[[라벨, 문장, 강조여부]], boxed } */
  S.lines = (p) => {
    const s = slide(p.notes);
    const top = header(s, p.kicker, p.title, p.sub);
    const n = p.rows.length, rh = Math.min(0.85, (6.55 - top) / n);
    if (p.boxed) box(s, X0, top, CW, rh * n + 0.2, C.pale, { round: 0.12 });
    p.rows.forEach(([a, b, h], i) => {
      const y = top + (p.boxed ? 0.1 : 0) + i * rh;
      chip(s, a, X0 + (p.boxed ? 0.3 : 0), y + (rh - 0.1) / 2 - 0.16, { w: 1.6, fill: h ? C.red : C.ink });
      const tx = X0 + (p.boxed ? 2.2 : 1.8);
      if (!p.boxed) box(s, tx, y, XR - tx, rh - 0.1, C.pale, { round: 0.08 });
      T(s, rt(b, { fontSize: p.size || 15 }), tx + 0.2, y, XR - tx - 0.35, rh - 0.1, { valign: 'middle' });
    });
    return s;
  };
  /** 단계 눈금(낮음→높음): { levels:[[이름, 설명]], scaleNote, cardsTitle, cards:[[제목, 줄1, 줄2]] } */
  S.scale = (p) => {
    const s = slide(p.notes);
    const top = header(s, p.kicker, p.title, p.sub) + 0.25;
    const n = p.levels.length, lw = (CW - (n - 1) * 0.15) / n;
    const ramp = (i) => (i === n - 1 ? C.red : mixColor('F2F2F2', 'E7B3C4', n > 2 ? i / (n - 2) : 0));
    p.levels.forEach(([t, d], i) => {
      const x = X0 + i * (lw + 0.15);
      box(s, x, top, lw, 0.7, ramp(i), { round: 0.08 });
      T(s, rt(t, { fontSize: 18, fontFace: B, color: i === n - 1 ? C.white : C.ink }), x, top, lw, 0.7, { align: 'center', valign: 'middle' });
      if (d) T(s, rt(d, { fontSize: 13.5, color: C.gray }), x, top + 0.8, lw, 0.6, { align: 'center' });
    });
    if (p.scaleNote) T(s, rt(p.scaleNote, { fontSize: 12, color: C.mute }), XR - 3, top - 0.35, 3, 0.3, { align: 'right' });
    if (p.cards) {
      const cy = top + 1.65;
      if (p.cardsTitle) T(s, rt(p.cardsTitle, { fontSize: 18, fontFace: B }), X0, cy, 6, 0.4);
      const m = p.cards.length, cw = (CW - (m - 1) * 0.2) / m;
      p.cards.forEach(([t, a, b], i) => {
        const x = X0 + i * (cw + 0.2);
        box(s, x, cy + 0.5, cw, 6.5 - cy - 0.5, C.beige, { round: 0.1 });
        T(s, rt(t, { fontSize: 17, fontFace: B }), x + 0.25, cy + 0.7, cw - 0.5, 0.45);
        if (a) T(s, rt(a, { fontSize: 15, color: C.gray }), x + 0.25, cy + 1.3, cw - 0.5, 0.5);
        if (b) T(s, rt('→ **' + b + '**', { fontSize: 15 }), x + 0.25, cy + 1.85, cw - 0.5, 0.8);
      });
    }
    return s;
  };
  /** 시간 흐름: { items:[{ date, t, image | big }], source }. 위·아래 번갈아 배치, 마지막 점은 빨강 */
  S.timeline = (p) => {
    const s = slide(p.notes);
    header(s, p.kicker, p.title, p.sub);
    const n = p.items.length, lineY = 4.22, step = CW / n;
    const tw = Math.min(2.0, step * 2 - 0.25), th = tw * 0.6;
    box(s, X0, lineY - 0.02, CW, 0.04, C.line);
    p.items.forEach((it, i) => {
      const cx = X0 + step * (i + 0.5), up = i % 2 === 0;
      const tx = Math.max(X0, Math.min(XR - tw, cx - tw / 2));
      s.addShape(pres.shapes.OVAL, { x: cx - 0.1, y: lineY - 0.1, w: 0.2, h: 0.2, fill: { color: i === n - 1 ? C.red : C.ink }, line: { type: 'none' } });
      const ty = up ? lineY - 0.95 - th : lineY + 0.95;
      if (it.image) img(s, it.image, tx, ty, tw, th, { mode: 'top' });
      else { box(s, tx, ty, tw, th, C.beige, { round: 0.08 }); T(s, rt(it.big || '', { fontSize: 24, fontFace: B, color: C.red }), tx, ty, tw, th, { align: 'center', valign: 'middle' }); }
      const ly = up ? lineY - 0.92 : lineY + 0.2;
      T(s, [{ text: it.date, options: { fontFace: B, fontSize: 12, color: C.red, lang: KO, breakLine: true } }, { text: it.t, options: { fontFace: R, fontSize: 12, color: C.ink, lang: KO } }], tx, ly, tw, 0.72, { align: 'center', valign: up ? 'bottom' : 'top' });
    });
    source(s, p.source);
    return s;
  };
  /** 시작 체크리스트: { steps:[{ t, ex, check }], qr:{ image, title, lines:[...] }, foot } */
  S.checklist = (p) => {
    const s = slide(p.notes);
    const top = header(s, p.kicker, p.title, p.sub);
    const n = p.steps.length, sh = Math.min(1.18, (6.55 - top) / n);
    const tw = p.qr ? 9.45 : CW;
    p.steps.forEach((st, i) => {
      const y = top + i * sh;
      numDot(s, i + 1, X0, y + 0.2, 0.5);
      T(s, rt(st.t, { fontSize: 17, fontFace: B }), X0 + 0.7, y, tw - 0.7, 0.42, { valign: 'middle' });
      if (st.ex) T(s, rt(st.ex, { fontSize: 13.5, color: C.gray }), X0 + 0.7, y + 0.44, st.check ? tw - 3.25 : tw - 0.7, 0.6);
      if (st.check) { box(s, X0 + tw - 2.4, y + 0.42, 2.25, 0.42, C.pale, { round: 0.06 }); T(s, rt('확인: ' + st.check, { fontSize: 11 }), X0 + tw - 2.3, y + 0.42, 2.15, 0.42, { valign: 'middle' }); }
    });
    if (p.qr) {
      const x = 9.85, w = XR - x;
      box(s, x, top, w, 4.55, C.beige, { round: 0.1 });
      img(s, p.qr.image, x + (w - 1.8) / 2, top + 0.2, 1.8, 1.8, { frame: false });
      if (p.qr.title) T(s, rt(p.qr.title, { fontSize: 15, fontFace: B }), x + 0.15, top + 2.1, w - 0.3, 0.35, { align: 'center' });
      if (p.qr.lines) T(s, rt(p.qr.lines.join('\n'), { fontSize: 11.5, color: C.gray }), x + 0.15, top + 2.5, w - 0.3, 1.8, { align: 'center' });
    }
    if (p.foot) { box(s, X0, 6.72, CW, 0.02, C.line); T(s, rt(p.foot, { fontSize: 12, color: C.gray }, C.ink), X0, 6.78, 11.5, 0.3); }
    return s;
  };
  /** 마무리: { title, sub, qr:{ image, label } } */
  S.closing = (p) => {
    const s = slide(p.notes, { noNumber: true });
    box(s, 0, 0, 13.333, 7.5, C.red);
    T(s, rt(p.title || '질문', { fontSize: 60, fontFace: B, color: C.white }), 0.9, 2.3, 8, 1.2);
    if (p.sub) T(s, rt(p.sub, { fontSize: 20, color: C.white }), 0.9, 3.6, 8.5, 0.9);
    if (p.qr) {
      box(s, 10.1, 2.2, 2.4, 2.4, C.white, { round: 0.08 });
      img(s, p.qr.image, 10.25, 2.35, 2.1, 2.1, { frame: false });
      if (p.qr.label) T(s, rt(p.qr.label, { fontSize: 14, fontFace: B, color: C.white }), 10.1, 4.75, 2.4, 0.35, { align: 'center' });
    }
    return s;
  };

  const L = { R, B, C, KO, X0, CW, XR, CF, pres, T, box, frame, img, slide, header, source, chip, tag, numDot, arrowR, sideNote, chart, heat, table, stats, rt, lines, niceMax, mixColor, slides: S };
  return L;
}

/** 저장: 차트의 한글은 테마의 동아시아 글꼴로 그려지므로 테마 글꼴을 나눔스퀘어 네오로 바꿔 저장 */
async function save(pres, out) {
  const JSZip = require('jszip');
  const buf = await pres.write({ outputType: 'nodebuffer' });
  const zip = await JSZip.loadAsync(buf);
  for (const name of Object.keys(zip.files).filter((n) => /^ppt\/theme\/theme\d+\.xml$/.test(n))) {
    let x = await zip.file(name).async('string');
    x = x.replace(/(<a:majorFont><a:latin typeface="[^"]*"\/>)<a:ea typeface="[^"]*"\/>/, `$1<a:ea typeface="${B}"/>`)
      .replace(/(<a:minorFont><a:latin typeface="[^"]*"\/>)<a:ea typeface="[^"]*"\/>/, `$1<a:ea typeface="${R}"/>`)
      .replace(/(<a:majorFont>[\s\S]*?)<a:font script="Hang" typeface="[^"]*"\/>/, `$1<a:font script="Hang" typeface="${B}"/>`)
      .replace(/(<a:minorFont>[\s\S]*?)<a:font script="Hang" typeface="[^"]*"\/>/, `$1<a:font script="Hang" typeface="${R}"/>`);
    zip.file(name, x);
  }
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
}

/** 새 발표 파일: 16:9 와이드, 나눔스퀘어 네오 테마 */
function newDeck(title) {
  const pptxgen = require('pptxgenjs');
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE';
  if (title) pres.title = title;
  pres.theme = { headFontFace: B, bodyFontFace: R, lang: KO };
  return pres;
}

module.exports = { make, save, newDeck, rt, lines, imageDims, niceMax, mixColor, R, B, C, KO };
