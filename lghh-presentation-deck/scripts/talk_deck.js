#!/usr/bin/env node
'use strict';
// 발표용 장표 생성기: 쪽 내용 JSON → .pptx
//   NODE_PATH=<작업 폴더>/node_modules node talk_deck.js <spec.json | 쪽 JSON 폴더> out.pptx
// spec: { "meta": { "title": "...", "imgDir": "img" }, "slides": [ { "type": "cover", ... }, ... ] }
// 폴더면 meta.json과 나머지 *.json(파일 이름 순, 각 파일은 쪽 배열 또는 { slides })을 이어 붙임
// 자유 배치 쪽: { "type": "custom", "module": "my_slide.js", ... } → module.exports = (L, pres, p) => { ... }
const fs = require('fs');
const path = require('path');
const kit = require('./talk_kit');

function loadSpec(src) {
  const st = fs.statSync(src);
  if (st.isFile()) {
    const j = JSON.parse(fs.readFileSync(src, 'utf8'));
    return { meta: Array.isArray(j) ? {} : (j.meta || {}), slides: Array.isArray(j) ? j : j.slides, dir: path.dirname(path.resolve(src)) };
  }
  const files = fs.readdirSync(src).filter((f) => f.endsWith('.json')).sort();
  const meta = files.includes('meta.json') ? JSON.parse(fs.readFileSync(path.join(src, 'meta.json'), 'utf8')) : {};
  const slides = [];
  files.filter((f) => f !== 'meta.json').forEach((f) => {
    const j = JSON.parse(fs.readFileSync(path.join(src, f), 'utf8'));
    (Array.isArray(j) ? j : j.slides).forEach((p) => slides.push(Object.assign({ _file: f }, p)));
  });
  return { meta, slides, dir: path.resolve(src) };
}

async function main() {
  const [src, out] = process.argv.slice(2);
  if (!src || !out) { console.error('사용: node talk_deck.js <spec.json | 폴더> out.pptx'); process.exit(2); }
  const spec = loadSpec(src);
  const imgDir = path.resolve(spec.dir, spec.meta.imgDir || '.');
  const pres = kit.newDeck(spec.meta.title);
  const L = kit.make(pres, { imgDir });
  spec.slides.forEach((p, i) => {
    const where = `쪽 ${i + 1}(${p.type}${p._file ? ', ' + p._file : ''})`;
    try {
      if (p.type === 'custom') {
        const mod = require(path.resolve(spec.dir, p.module));
        mod(L, pres, p);
      } else {
        const fn = L.slides[p.type];
        if (!fn) throw new Error('쪽 종류를 모름: ' + p.type + ' (가능: ' + Object.keys(L.slides).join(', ') + ', custom)');
        fn(p);
      }
    } catch (e) {
      e.message = where + ': ' + e.message;
      throw e;
    }
  });
  await kit.save(pres, out);
  console.log(`저장: ${out} (${pres.slides.length}쪽)`);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
