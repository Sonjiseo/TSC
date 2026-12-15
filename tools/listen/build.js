// 🚌 듣기 모드 자료 만들기 → listen/data.js
// 실행: node tools/listen/build.js   (1·3·4·5부분 문항 데이터를 고친 뒤 다시 실행)
// 각 부분 페이지를 브라우저로 열어 질문·모범 답변(한자=소리용, 병음, 한국어)을 모은다. 2부분은 답에 한자 자료가 없어 뺀다.
const {chromium} = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const S = `const s = r => r && r.hz ? {hz: r.hz.replace(/\\s*\\/\\s*/g, ''), py: r.py, ko: r.ko} : null;`;
const PAGES = {
  part1: `(() => { ${S} const a = answers();
    return [{u: '자기소개', items: QS.map((q, i) => ({id: q.id, t: q.topic, q: s(q.q), a: [s(a[i])].filter(Boolean)}))}]; })()`,
  part3: `(() => { ${S} return UNITS.map(u => ({u: u.name, items: u.items.map(x => ({id: x.id, t: x.title, q: s(x.q),
    a: [...x.a.map((r, i) => Object.assign(s(r) || {}, x.lab && x.lab[i] ? {lab: x.lab[i]} : {})), ...(x.my || []).map(m => Object.assign(s(m.s), {lab: '🙋 내 답변'}))].filter(r => r.hz)}))})); })()`,
  part4: `(() => { ${S} return UNITS.map(u => ({u: u.name, items: u.items.map(x => ({id: x.id, t: x.title, q: s(x.q),
    a: [...x.a.map(s), ...(x.more || []).map(r => Object.assign(s(r), {lab: '➕ 더 길게'}))].filter(Boolean)}))})); })()`,
  part5: `(() => { ${S} return UNITS.map(u => ({u: u.name, items: u.items.map(x => ({id: x.id, t: x.title, q: s(x.q), a: x.a.map(s).filter(Boolean)}))})); })()`,
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), out = {};
  for (const [page, code] of Object.entries(PAGES)) {
    await p.goto('file://' + path.join(ROOT, page, 'index.html')); await p.waitForTimeout(400);
    const units = await p.evaluate(code);
    units.forEach(u => u.items = u.items.filter(x => x.q && x.a.length));
    out[page] = units.filter(u => u.items.length);
    console.log(page, out[page].length, 'units', out[page].reduce((n, u) => n + u.items.length, 0), 'items');
  }
  await b.close();
  const txt = JSON.stringify(out);
  if (/[一-鿿]/.test(JSON.stringify(out, (k, v) => k === 'hz' ? '' : v))) console.log('경고: hz 밖에 한자');
  fs.writeFileSync(path.join(ROOT, 'listen', 'data.js'), '// 듣기 모드 자료. tools/listen/build.js로 만든다(직접 고치지 않기). hz는 소리용(화면에 안 씀).\nwindow.LST=' + txt + ';\n');
  console.log('bytes', fs.statSync(path.join(ROOT, 'listen', 'data.js')).size);
})();
