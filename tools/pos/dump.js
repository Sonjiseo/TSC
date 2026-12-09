// 사이트 문장 속 뜻 말풍선 단어(병음|뜻)를 모두 꺼내 tools/pos/words.json에 저장한다. build.py가 사용한다.
// 실행: node tools/pos/dump.js
const {chromium} = require('playwright');
const path = require('path');
const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';
const CHECK = `(() => {
  const rows = [];
  if (window.P2) [...P2.patterns, ...P2.ex.flat(), ...P2.app, ...P2.appendix.flat(), ...(window.P2X ? P2X.patterns.flatMap(p => p.ex) : [])].forEach(r => rows.push({py: r[1], ko: r[0]}));
  if (typeof QS !== 'undefined') { QS.forEach(q => rows.push(q.q)); answers().forEach(a => a && rows.push(a)); QS.forEach(q => q.more.forEach(([hz, py, ko]) => rows.push({py, ko}))); }
  if (typeof ALL !== 'undefined') { ALL.forEach(x => [x.q, ...x.a, ...(x.alt || []).map(a => a.s), ...(x.my || []).map(a => a.s), ...(x.more || []), ...(x.sim || []).flatMap(m => [m.q, ...m.a])].forEach(s => rows.push(s))); Object.values(NEW).forEach(s => rows.push(s)); if (typeof NX !== 'undefined') Object.values(NX).forEach(s => rows.push(s)); if (typeof FILL !== 'undefined') FILL.forEach(f => rows.push(f.s)); }
  if (window.VOC) VOC.forEach(c => c.words.forEach(w => (w.ex || []).forEach(e => rows.push(e))));
  if (window.MW) [...MW.words.flatMap(w => w.ph), ...MW.sents].forEach(e => rows.push(e));
  if (window.GR) [...GR.book.flatMap(u => u.points), ...GR.book2.flatMap(u => u.points), ...GR.extra, ...GR.up, ...GR.conj.flatMap(g => g.points)].forEach(p => p.ex.forEach(e => rows.push(e))), GR.neg.rows.forEach(e => rows.push(e)), GR.memo.forEach(m => m.rows.forEach(e => rows.push(e)));
  const seen = {};
  rows.forEach(r => { const d = document.createElement('div'); d.innerHTML = TSC.sayHTML(r); d.querySelectorAll('.tw').forEach(t => { const i = JSON.parse(t.dataset.tw); const k = i.py + '|' + i.ko; seen[k] = (seen[k] || 0) + 1; }); });
  return seen;
})()`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); let total = 0; const all = {};
  for (const f of ['part1', 'part2', 'part3', 'part4', 'part5', 'vocab', 'grammar']) {
    await p.goto(ROOT + f + '/index.html'); await p.waitForTimeout(300);
    const m = await p.evaluate(CHECK); for (const k in m) all[k] = (all[k] || 0) + m[k];
  }
  require('fs').writeFileSync(require('path').join(__dirname, 'words.json'), JSON.stringify(all)); console.log(Object.keys(all).length); await b.close();
})();
