// 사이트 검색용 자료 만들기 → assets/search.js
// 실행: node tools/search/build.js   (데이터를 고친 뒤 다시 실행. 각 페이지를 브라우저로 열어 단어·문법·문장을 모은다)
// 항목: [종류, 병음, 한국어, 출처, 주소]  종류 w=단어 g=문법 s=문장. 한자는 넣지 않는다(화면에 한자 숨김).
const {chromium} = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const PAGES = {
  part1: `(() => { const o = [];
    Object.values(W).forEach(w => o.push(['w', w[1], w[4], '1부분 단어']));
    QS.forEach(q => { o.push(['s', q.q.py, q.q.ko, '1부분 질문']); q.more.forEach(([hz, py, ko]) => o.push(['s', py, ko, '1부분 다른 답'])); });
    answers().forEach(a => a && o.push(['s', a.py, a.ko, '1부분 내 답변']));
    return o; })()`,
  part2: `(() => { const o = [];
    P2.v.forEach(([name, rows]) => rows.forEach(r => o.push(['w', r[1], r[0], '2부분 단어 · ' + name])));
    [...P2.patterns, ...P2.ex.flat(), ...P2.app].forEach(r => o.push(['s', r[1], r[0], '2부분 예제·패턴']));
    P2.appendix.flat().forEach(r => o.push(['s', r[1], r[0], '2부분 부록']));
    if (window.P2X) P2X.patterns.forEach(p => p.ex.forEach(r => o.push(['s', r[1], r[0], '2부분 추가 패턴'])));
    return o; })()`,
  part3: `(() => { const o = [];
    Object.values(W).forEach(w => o.push(['w', w[1], w[4], '3부분 단어']));
    const uname = {}; UNITS.forEach(u => (u.items || []).forEach(it => uname[it.id] = u.name));
    ALL.forEach(x => { const src = '3부분 · ' + (uname[x.id] || '') + ' · ' + x.title;
      [x.q, ...x.a, ...(x.alt || []).map(a => a.s)].forEach(s => s && o.push(['s', s.py, s.ko, src])); (x.my || []).forEach(a => o.push(['s', a.s.py, a.s.ko, src + ' · 내 답변'])); });
    PATTERNS.forEach(pt => { o.push(['g', pt.t, pt.f + ' — ' + pt.d, '3부분 패턴']); pt.ex.forEach(s => o.push(['s', s.py, s.ko, '3부분 패턴 · ' + pt.t])); });
    return o; })()`,
  part4: `(() => { const o = [];
    Object.values(W).forEach(w => o.push(['w', w[1], w[4], '4부분 단어']));
    UNITS.forEach(u => u.items.forEach(x => [x.q, ...x.a, ...(x.more || [])].forEach(s => o.push(['s', s.py, s.ko, '4부분 · ' + u.name + ' · ' + x.title]))));
    FILL.forEach(f => o.push(['s', f.s.py, f.s.ko, '4부분 빈출 답변 · ' + f.p + '쪽']));
    PATTERNS.forEach(pt => { o.push(['g', pt.t, pt.f + ' — ' + pt.d, '4부분 만능 문장']); pt.ex.forEach(s => o.push(['s', s.py, s.ko, '4부분 만능 문장 · ' + pt.t])); });
    return o; })()`,
  part5: `(() => { const o = [];
    Object.values(W).forEach(w => o.push(['w', w[1], w[4], '5부분 단어']));
    UNITS.forEach(u => u.items.forEach(x => [x.q, ...x.a, ...(x.sim || []).flatMap(m => [m.q, ...m.a])].forEach(s => o.push(['s', s.py, s.ko, '5부분 · ' + u.name + ' · ' + x.title]))));
    PATTERNS.forEach(pt => { o.push(['g', pt.t, pt.f + ' — ' + pt.d, '5부분 만능 문장']); pt.ex.forEach(s => o.push(['s', s.py, s.ko, '5부분 만능 문장 · ' + pt.t])); });
    return o; })()`,
  vocab: `(() => { const o = [];
    VOC.forEach(c => c.words.forEach(w => { o.push(['w', w.py, w.ko + (w.star ? ' ★' : ''), '단어장 · ' + c.name]); (w.ex || []).forEach(e => o.push(['s', e.py, e.ko, '단어장 예문 · ' + w.py])); }));
    MW.words.forEach(w => { o.push(['w', w.py, '양사: ' + w.ko, '단어장 · 양사']); w.ph.forEach(e => o.push(['s', e.py, e.ko, '양사 · ' + w.py])); });
    MW.sents.forEach(e => o.push(['s', e.py, e.ko, '양사 실전 문장']));
    return o; })()`,
  grammar: `(() => { const o = [];
    const pt = (p, src) => { o.push(['g', p.t, [p.key, p.f, p.term].filter(Boolean).join(' · '), src]); p.ex.forEach(e => o.push(['s', e.py, e.ko, src + ' · ' + p.t])); };
    GR.book.forEach(u => u.points.forEach(p => pt(p, '문법 기초 ' + u.lesson)));
    GR.book2.forEach(u => u.points.forEach(p => pt(p, '문법 심화 ' + u.lesson)));
    GR.extra.forEach(p => pt(p, '추가 문법')); GR.up.forEach(p => pt(p, '표현'));
    GR.conj.forEach(g => g.points.forEach(p => pt(p, '접속사 · ' + g.name)));
    GR.neg.rows.forEach(e => o.push(['s', e.py, e.ko, 'bù vs méi · ' + e.t]));
    GR.memo.forEach(m => m.rows.forEach(e => o.push(['s', e.py, e.ko, '통암기 · ' + m.part])));
    return o; })()`,
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  const out = [], seen = new Set();
  for (const [page, code] of Object.entries(PAGES)) {
    await p.goto('file://' + path.join(ROOT, page, 'index.html')); await p.waitForTimeout(400);
    const rows = await p.evaluate(code);
    let n = 0;
    rows.forEach(([k, py, ko, src]) => {
      if (!py || !ko) return;
      const key = k + '|' + py + '|' + ko; if (seen.has(key)) return; seen.add(key);
      out.push([k, py, ko, src, page + '/']); n++;
    });
    console.log(page, n);
  }
  await b.close();
  if (out.some(r => /[一-鿿]/.test(r[1] + r[2] + r[3]))) console.log('경고: 한자가 들어간 항목', out.filter(r => /[一-鿿]/.test(r[1] + r[2] + r[3])).slice(0, 5));
  fs.writeFileSync(path.join(ROOT, 'assets', 'search.js'), '// 사이트 검색 자료. tools/search/build.js로 만든다(직접 고치지 않기).\nwindow.TSC_SEARCH=' + JSON.stringify(out) + ';\n');
  console.log('total', out.length, 'bytes', fs.statSync(path.join(ROOT, 'assets', 'search.js')).size);
})();
