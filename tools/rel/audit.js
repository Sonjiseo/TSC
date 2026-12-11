// 단어 카드 짝(비슷한 말·반대말·관련 말)이 모두 사이트 안에 있는 단어인지 검사한다.
// 사이트 단어 = 문장 속 뜻 말풍선 단어(tools/pos/words.json, 먼저 node tools/pos/dump.js) + 단어장 단어 + 문법 공식에만 나오는 위치 말.
// 실행: node tools/rel/audit.js  → "사이트에 없는 짝 0개"여야 한다. 나오면 words.js의 REL_OFF에 넣거나 짝을 지운다.
const {chromium} = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const EXTRA = ['shàngbian', 'xiàbian', 'qiánbian', 'hòubian', 'zuǒbian', 'yòubian', 'lǐbian', 'wàibian', 'huìcān']; // 문법 1권 09과 공식(위·아래·앞·뒤) + 사용자 요청 짝(huìcān)
const nk = s => (s || '').toLowerCase().replace(/\s*\([^)]*\)/g, '').replace(/[\s'’…·.,?!-]/g, '');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + ROOT + '/vocab/index.html'); await p.waitForTimeout(500);
  const {voc, rel} = await p.evaluate(() => ({voc: VOC.flatMap(c => c.words.map(w => w.py)), rel: TSC.REL}));
  await b.close();
  const site = new Set([...Object.keys(JSON.parse(fs.readFileSync(ROOT + '/tools/pos/words.json', 'utf8'))).map(k => nk(k.split('|')[0])), ...voc.map(nk), ...EXTRA]);
  const miss = [];
  for (const [k, list] of Object.entries(rel)) for (const e of list) for (const t of ['syn', 'ant', 'rel']) for (const w of e[t] || [])
    if (!site.has(nk(w[0]))) miss.push(k + ' → ' + w[0] + ' (' + t + ')');
  const n = Object.values(rel).reduce((a, l) => a + l.reduce((c, e) => c + ['syn', 'ant', 'rel'].reduce((d, t) => d + (e[t] || []).length, 0), 0), 0);
  console.log('짝 단어 ' + Object.keys(rel).length + '개 · 짝 ' + n + '개');
  console.log('사이트에 없는 짝 ' + miss.length + '개' + (miss.length ? '\n' + miss.join('\n') : ''));
})();
