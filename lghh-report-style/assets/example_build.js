'use strict';
/**
 * example_build.js — deck_kit 사용 예시(표지 + 본문 3쪽). 수치는 모두 예시 값임.
 *
 * 실행(작업 폴더에서 npm install pptxgenjs@3.12.0 뒤):
 *   NODE_PATH=<작업 폴더>/node_modules node <이 스킬 폴더>/assets/example_build.js out.pptx
 *   (Windows PowerShell: $env:NODE_PATH="<작업 폴더>\node_modules"; node <이 스킬 폴더>\assets\example_build.js out.pptx)
 * 테마 글꼴까지 맞추려면 PPTX_SKILL_DIR=<pptx 스킬 폴더>를 함께 지정한다(apply_theme.js 사용).
 */
const path = require('path');
const pptxgen = require('pptxgenjs');
const kit = require(path.join(__dirname, '..', 'scripts', 'deck_kit.js'));

const OUT = path.resolve(process.argv[2] || 'example.pptx');
const TITLE = '예시 보고서: 카테고리 현황';

async function main() {
  const pres = new pptxgen();
  const K = kit.create(pres, { deckTitle: TITLE, title: TITLE });
  const X = K.G.X;
  const CW = K.G.CW;

  pres.addSection({ title: '표지' });
  K.cover({ title: TITLE, subtitle: 'deck_kit 헬퍼 사용 예시(수치는 모두 예시 값)', date: '2026년 12월 (기준일 2026.12.01)' });

  // 1쪽: 요약 표 + 수치 카드
  pres.addSection({ title: '요약' });
  let s = K.slide({ section: '요약', tag: '요약', title: '요약: 카테고리 시장·기업 현황' });
  K.lead(s, '예시 카테고리 시장은 **1조 2,000억원** 규모이며 상위 3개사가 **58%**를 차지함(예시 값).');
  K.label(s, '주요 내용', X, 1.75, 7.6);
  K.table(s, {
    x: X, y: 2.03, w: 7.6, colW: [1.6, 6.0], h: 3.9,
    header: ['구분', '내용'],
    rows: [
      ['시장 규모', '1조 2,000억원, 전년 대비 **+6%**(예시 값)'],
      ['상위 기업', 'A사 25%, B사 19%, C사 14%(예시 값)'],
      ['성장 제품군', '기능성 세럼, 저자극 클렌저'],
      ['유통', '온라인 비중 **54%**, 3년 사이 12%p 증가(예시 값)'],
    ],
  });
  const cx = X + 7.85;
  const cw = (CW - 7.85 - 0.15) / 2;
  const ch = (3.9 - 0.15) / 2;
  K.stat(s, cx, 2.03, cw, ch, '1.2조원', '시장 규모(예시 값)');
  K.stat(s, cx + cw + 0.15, 2.03, cw, ch, '+6%', '전년 대비 증가율');
  K.stat(s, cx, 2.03 + ch + 0.15, cw, ch, '58%', '상위 3개사 점유율');
  K.stat(s, cx + cw + 0.15, 2.03 + ch + 0.15, cw, ch, '54%', '온라인 판매 비중');
  K.implication(s, ['상위 3개사 점유율은 3년 사이 4%p 늘었음(예시 값)', '온라인 비중이 오프라인을 넘었음'], { label: '주요 변화' });
  K.source(s, '자료: 예시 값(실제 데이터 아님)');

  // 2쪽: 막대 차트 + 표
  pres.addSection({ title: '1. 시장' });
  s = K.slide({ section: '1. 시장', tag: '1. 시장', title: '카테고리 시장 규모 추이 (2022~2026)' });
  K.lead(s, '시장 규모는 2022년 **9,500억원**에서 2026년 **1조 2,000억원**으로 늘었음(연평균 **6.0%**, 예시 값).');
  K.label(s, '시장 규모(억원)', X, 1.75, 7.2);
  K.chart(s, pres.charts.BAR, [
    { name: '시장 규모', labels: ['2022', '2023', '2024', '2025', '2026'], values: [9500, 10100, 10700, 11300, 12000] },
  ], { x: X, y: 2.03, w: 7.2, h: 3.95, colors: [K.C.red] });
  K.label(s, '제품군별 비중(%)', X + 7.45, 1.75, CW - 7.45);
  K.table(s, {
    x: X + 7.45, y: 2.03, w: CW - 7.45, colW: [2.0, 1.5, 1.48], h: 3.95,
    header: ['제품군', '2022', '2026'],
    align: ['left', 'right', 'right'],
    rows: [
      ['세럼', '28', { t: '35', fill: K.C.pink, bold: true }],
      ['크림', '31', '27'],
      ['클렌저', '22', '23'],
      ['기타', '19', { t: '15', fill: 'F1E7CF' }],
    ],
  });
  K.implication(s, ['세럼 비중이 28%에서 35%로 늘고 크림 비중은 31%에서 27%로 줄었음(예시 값)']);
  K.source(s, '자료: 예시 값(실제 데이터 아님)');

  // 3쪽: 단계 박스 + 제품 정보 표
  pres.addSection({ title: '2. 제품' });
  s = K.slide({ section: '2. 제품', tag: '2. 제품', title: 'A사 예시 제품: 맞춤형 세럼 기기' });
  K.lead(s, '피부 상태를 측정한 뒤 카트리지 3종을 배합해 약 **2분** 안에 세럼을 만듦(예시 값).');
  K.label(s, '작동 방식', X, 1.75, CW);
  K.steps(s, [
    { head: '① 측정', body: '광학 센서로 수분·유분 측정' },
    { head: '② 설계', body: '측정값으로 배합 비율 계산' },
    { head: '③ 배합', body: '카트리지 3종을 정량 배합' },
    { head: '④ 사용', body: '1회분을 바로 토출' },
  ], X, 2.03, CW, 0.95);
  K.label(s, '제품 정보', X, 3.2, CW);
  K.table(s, {
    x: X, y: 3.48, w: CW, colW: [2.2, CW - 2.2], h: 2.5,
    header: ['항목', '내용'],
    rows: [
      ['유형', '가정용 맞춤 세럼 기기'],
      ['핵심 기술', '광학 센싱, 배합 알고리즘, 정량 토출'],
      ['개발 단계', '시제품, 가격·출시 미공개'],
      ['근거', '회사 발표(예시)'],
    ],
  });
  K.implication(s, ['측정 결과를 배합에 바로 연결하는 기기가 늘었음(예시)'], { label: '참고' });
  K.source(s, '자료: 예시 값(실제 데이터 아님)');

  await pres.writeFile({ fileName: OUT });
  if (process.env.PPTX_SKILL_DIR) {
    await require(path.join(process.env.PPTX_SKILL_DIR, 'scripts', 'apply_theme.js')).applyTheme(OUT, kit.THEME);
  }
  console.log(OUT);
}

main().catch((e) => { console.error(e); process.exit(1); });
