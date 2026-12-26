'use strict';
/**
 * canvas.js — 보고 PPT 캔버스 설정(기본: A4 가로 11.693 x 8.268 in)
 *
 * 쪽 좌표는 종전과 같이 13.333 x 7.5 설계 좌표로 쓴다. install()이 프레젠테이션에 A4 가로 캔버스를 정의하고,
 * 슬라이드·마스터에 넣는 모든 요소의 위치와 크기를 캔버스 비율(가로 0.877, 세로 1.102)로 환산한다.
 * 글자 크기는 그대로 둔다(가로가 12% 좁아지므로 빌드 뒤 렌더링 점검에서 넘침을 확인한다).
 *   - 이미지: 비율을 유지한 채 환산한 상자 가운데에 놓는다(sizing cover·contain은 상자에 맞춰 다시 계산).
 *   - 정원(가로 = 세로인 타원): 비율 유지.
 *   - 표: colW는 가로, rowH는 세로 비율로 환산.
 * canvas 'wide'를 주면 환산 없이 16:9 와이드(13.333 x 7.5)를 쓴다.
 */
const BASE = { w: 13.333, h: 7.5 };
const CANVAS = {
  a4: { name: 'A4_LANDSCAPE', w: 11.693, h: 8.268 },
  wide: { name: 'LAYOUT_WIDE', w: 13.333, h: 7.5 },
};
const num = (v) => typeof v === 'number' && isFinite(v);

function install(pres, canvas) {
  const key = String(canvas || 'a4').toLowerCase();
  const cv = CANVAS[key];
  if (!cv) throw new Error(`알 수 없는 canvas: ${canvas} (a4 또는 wide)`);
  if (key === 'wide') {
    pres.layout = 'LAYOUT_WIDE';
    return { canvas: key, sx: 1, sy: 1, w: cv.w, h: cv.h };
  }
  const sx = cv.w / BASE.w;
  const sy = cv.h / BASE.h;
  const k = Math.min(sx, sy);
  pres.defineLayout({ name: cv.name, width: cv.w, height: cv.h });
  pres.layout = cv.name;

  const box = (o) => {
    if (!o || typeof o !== 'object') return o;
    const r = Object.assign({}, o);
    if (num(r.x)) r.x *= sx;
    if (num(r.y)) r.y *= sy;
    if (num(r.w)) r.w *= sx;
    if (num(r.h)) r.h *= sy;
    return r;
  };
  // 비율 유지: 환산한 상자 가운데에 k배 크기로 놓는다
  const keep = (o) => {
    const r = Object.assign({}, o);
    if (![r.x, r.y, r.w, r.h].every(num)) return box(o);
    const nw = r.w * k;
    const nh = r.h * k;
    r.x = r.x * sx + (r.w * sx - nw) / 2;
    r.y = r.y * sy + (r.h * sy - nh) / 2;
    r.w = nw;
    r.h = nh;
    return r;
  };
  const image = (o) => {
    if (!o || typeof o !== 'object') return o;
    if (o.sizing && num(o.sizing.w) && num(o.sizing.h) && num(o.w) && num(o.h)) {
      const ratio = o.w / o.h; // 원본 가로세로비
      const bw = o.sizing.w * sx;
      const bh = o.sizing.h * sy;
      const r = Object.assign({}, o);
      if (num(r.x)) r.x *= sx;
      if (num(r.y)) r.y *= sy;
      r.w = bw;
      r.h = bw / ratio;
      r.sizing = Object.assign({}, o.sizing, { w: bw, h: bh });
      return r;
    }
    return keep(o);
  };
  const table = (o) => {
    const r = box(o);
    if (Array.isArray(r.colW)) r.colW = r.colW.map((v) => v * sx);
    else if (num(r.colW)) r.colW *= sx;
    if (Array.isArray(r.rowH)) r.rowH = r.rowH.map((v) => v * sy);
    else if (num(r.rowH)) r.rowH *= sy;
    return r;
  };
  const isCircle = (type, o) => String(type).toLowerCase() === 'ellipse' && o && num(o.w) && num(o.h) && Math.abs(o.w - o.h) < 1e-6;

  function wrap(slide) {
    if (slide.__canvasWrapped) return slide;
    const aT = slide.addText.bind(slide);
    const aS = slide.addShape.bind(slide);
    const aI = slide.addImage.bind(slide);
    const aTb = slide.addTable.bind(slide);
    const aC = slide.addChart.bind(slide);
    slide.addText = (t, o) => { aT(t, o && o.placeholder ? o : box(o)); return slide; };
    slide.addShape = (type, o) => { aS(type, isCircle(type, o) ? keep(o) : box(o)); return slide; };
    slide.addImage = (o) => { aI(image(o)); return slide; };
    slide.addTable = (rows, o) => { aTb(rows, table(o)); return slide; };
    slide.addChart = (type, data, o) => { aC(type, data, box(o)); return slide; };
    slide.__canvasWrapped = true;
    return slide;
  }

  const addSlide = pres.addSlide.bind(pres);
  pres.addSlide = (...args) => wrap(addSlide(...args));

  const defineMaster = pres.defineSlideMaster.bind(pres);
  pres.defineSlideMaster = (m) => {
    const mm = Object.assign({}, m);
    mm.objects = (m.objects || []).map((ob) => {
      const key2 = Object.keys(ob)[0];
      const v = ob[key2];
      if (key2 === 'placeholder') return { placeholder: Object.assign({}, v, { options: box(v.options) }) };
      if (key2 === 'text') return { text: Object.assign({}, v, { options: box(v.options) }) };
      if (key2 === 'image') return { image: image(v) };
      return { [key2]: box(v) };
    });
    if (m.slideNumber) mm.slideNumber = box(m.slideNumber);
    return defineMaster(mm);
  };

  return { canvas: key, sx, sy, w: cv.w, h: cv.h };
}

module.exports = { install, BASE, CANVAS };
