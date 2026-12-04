/* 직독직해 원문 뽑기 (2026-12-04) — node tools/jj/dump.js part3
   페이지의 모든 문장 병음 줄(.say .py)을 한 줄씩 → tools/jj/<page>.src.txt
   형식: 병음 단어(띄어 씀, 문장부호 없음) \t 단어 뜻들 \t 한국어 문장 전체
   사람이 이걸 보고 tools/jj/<page>.txt 에 '병음 덩어리 | … = 뜻 | …' 로 쓴다 → build.py → assets/jj.js */
const {chromium} = require('playwright');
const fs = require('fs'), path = require('path');
const page = process.argv[2] || 'part3';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + path.resolve(__dirname, '../../' + page + '/index.html')); await p.waitForTimeout(800);
  const rows = await p.evaluate(() => {
    const nkey = s => (s || '').toLowerCase().replace(/\s*\([^)]*\)/g, '').replace(/[\s'’,.?!…·-]/g, '');
    const src = TSC.exampleSource().filter(Boolean), seen = new Set(), out = [];
    const box = document.createElement('div'); document.body.append(box);
    src.forEach(s => { let h; try { h = TSC.sayHTML(s, {noBm: 1}); } catch (e) { return; } box.innerHTML = h;
      box.querySelectorAll('.say .py').forEach(py => {
        const els = [...py.querySelectorAll('.tw')]; if (!els.length) return;
        const t = els.map(el => { let i = {}; try { i = JSON.parse(el.dataset.tw); } catch {} return i; });
        const key = t.map(x => nkey(x.py)).join('|'); if (seen.has(key)) return; seen.add(key);
        out.push([t.map(x => x.py.replace(/\s*\([^)]*\)/g, '')).join(' '), t.map(x => x.ko).join(' · '), (s.ko || '').replace(/\s+/g, ' '), key].join('\t'));
      }); });
    return out; });
  fs.writeFileSync(path.join(__dirname, page + '.src.txt'), rows.map(r => r.split('\t').slice(0, 3).join('\t')).join('\n') + '\n');
  fs.writeFileSync(path.join(__dirname, page + '.keys.txt'), rows.map(r => r.split('\t')[3]).join('\n') + '\n');
  console.log(page, 'lines', rows.length);
  await b.close();
})();
