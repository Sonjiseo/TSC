/* 꾸밈 관계 후보 찾기 (2026-12-03) — node tools/mods/cands.js part3
   페이지의 모든 문장을 그려 병음 줄(.say .py)마다 후보를 만든다 → tools/mods/<page>.cand.txt
   한 줄 형식:  키 \t 표시 \t 단어(번호:병음)
   표시: m a-b>c-d (꾸미는 말 a~b → 꾸밈받는 말 c~d) · d a-b<c-d (동사 뒤 정도: a~b가 앞의 c~d를 꾸밈) · s a-b (문장 전체 꾸밈 상자)
   후보는 자동이라 틀릴 수 있다 → 사람이 검토해 tools/mods/<page>.txt 로 확정하고 build.py로 assets/mods.js를 만든다. */
const {chromium} = require('playwright');
const fs = require('fs'), path = require('path');
const page = process.argv[2] || 'part3';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + path.resolve(__dirname, '../../' + page + '/index.html')); await p.waitForTimeout(600);
  const rows = await p.evaluate(() => {
    const nkey = s => (s || '').toLowerCase().replace(/\s*\([^)]*\)/g, '').replace(/[\s'’,.?!…·-]/g, '');
    const TIME = /^(míngtiān|zuótiān|jīntiān|qiántiān|hòutiān|xiàwǔ|shàngwǔ|zhōngwǔ|zǎoshang|wǎnshang|měi tiān|měitiān|zuìjìn|píngshí|zhōumò|xià cì|shàng cì|qùnián|jīnnián|míngnián|xiànzài|gāngcái|xīngqī\S*|dì yī tiān|xià ge xīngqī|shàng ge xīngqī|měi nián|měi ge yuè|wǎnshang)$/i;
    const NUMT = /^(yī|èr|sān|sì|wǔ|liù|qī|bā|jiǔ|shí|liǎng|shí'èr|shíyī)$|diǎn|fēn|bàn$/i;
    const PREP = /^(zài|gēn|hé|gěi|duì|cóng|lí|wèi|xiàng|wǎng|tì|yòng|bǐ)$/;
    const VN = /^(gōngzuò|shàngbān|xiàbān|xuéxí|jiànmiàn|chī fàn|shàng xià bān|kāihuì|dǎ diànhuà|zuò cài|kàn diànyǐng|liánxì|lǚxíng|lǚyóu)$/;
    const PRON = /^(wǒ|nǐ|tā|wǒmen|nǐmen|tāmen|nín)$/;
    const MANNER = /^(tūrán|xīn|mǎshàng|hùxiāng|yìzhí|zǐxì|hǎohāor)$/;
    const src = TSC.exampleSource().filter(Boolean), seen = new Set(), out = [];
    const box = document.createElement('div'); document.body.append(box);
    src.forEach(s => { let h; try { h = TSC.sayHTML(s, {noBm: 1}); } catch (e) { return; } box.innerHTML = h;
      box.querySelectorAll('.say .py').forEach(py => {
        const els = [...py.querySelectorAll('.tw')]; if (!els.length) return;
        const t = els.map(el => { let i = {}; try { i = JSON.parse(el.dataset.tw); } catch {}
          const nx = el.nextSibling, tx = nx && nx.nodeType === 3 ? nx.textContent : '';
          return {py: i.py, k: nkey(i.py), ko: i.ko || '', pos: TSC.posOf(i), punc: /^[,.?!，。？！]/.test(tx.trim()), stop: /^[.?!。？！]/.test(tx.trim())}; });
        const key = t.map(x => x.k).join('|'); if (seen.has(key)) return; seen.add(key);
        const C = [], R = (a, b) => a === b ? '' + a : a + '-' + b;
        const clauseStart = i => { let j = i; while (j > 0 && !t[j - 1].punc) j--; return j; };
        t.forEach((x, i) => {
          /* ① 명사 꾸밈: de(~의) 앞 두 단어 이상 → 뒤 명사 */
          if (x.k === 'de' && /~의/.test(x.ko) && !x.punc && t[i + 1] && t[i + 1].pos === 'n' && t[i + 1].k !== 'shíhou') {
            let a = i - 1; while (a > 0 && !t[a - 1].punc && !['shì', 'yǒu', 'xǐhuan', 'xīnshǎng', 'hūxī', 'liǎojiě', 'tígāo'].includes(t[a - 1].k) && t[a - 1].pos !== 'v' && !PREP.test(t[a - 1].k)) a--;
            if (PREP.test(t[a].k)) a++;
            let z = i + 1; while (t[z + 1] && t[z + 1].pos === 'n' && !t[z].punc) z++;
            if (a >= 0 && i - a >= 2) C.push('m ' + R(a, i) + '>' + R(i + 1, z));
          }
          /* ④ 동사 뒤 정도: 동사 + de(정도) + … */
          if (x.k === 'de' && /정도/.test(x.ko)) { let z = i + 1; while (t[z + 1] && !t[z].punc) z++; while (z > i + 1 && /^(ma|ne|ba|a|le)$/.test(t[z].k)) z--; C.push('d ' + R(i, z) + '<' + (i - 1)); }
          /* ② 동작 꾸밈: 전치사구 → 뒤 첫 동사 / 모양 부사 → 뒤 동사 */
          if (PREP.test(x.k) && !(i && t[i - 1].pos === 'v' && !t[i - 1].punc && /^(zài|gěi|dào)$/.test(x.k)) && !(x.k === 'zài' && t[i + 1] && (t[i + 1].pos === 'v' || PREP.test(t[i + 1].k))) && !/~하는 중/.test(x.ko.split(',')[0])) {
            const isV = y => y && (y.pos === 'v' || y.pos === 'a' || VN.test(y.py));
            let v = i + 1; while (t[v] && !isV(t[v]) && !t[v - 1].punc) v++;
            let mz = v - 1; while (mz > i && /^(hěn|fēicháng|bù|bú|tài|zuì|yě|dōu|hái|jiù)$/.test(t[mz].k)) mz--;
            if (isV(t[v]) && v > i + 1 && !t.slice(i, v).some(y => y.punc)) C.push('m ' + R(i, mz) + '>' + v);
          }
          if (MANNER.test(x.k) && t[i + 1] && (t[i + 1].pos === 'v' || t[i + 1].pos === 'a') && !x.punc) C.push('m ' + i + '>' + (i + 1));
          /* ③ 문장 꾸밈: 때 말 묶음 · … de shíhou · rúguǒ … , · tīngshuō */
          if (!(t[i + 1] && /^(de|shì)$/.test(t[i + 1].k)) && (TIME.test(x.py.toLowerCase()) || (NUMT.test(x.k) && t[i + 1] && /diǎn/.test(t[i + 1].k))) && !(i && (TIME.test(t[i - 1].py.toLowerCase()) || NUMT.test(t[i - 1].k)) && !t[i - 1].punc)) {
            let z = i; while (t[z + 1] && !t[z].punc && (TIME.test(t[z + 1].py.toLowerCase()) || NUMT.test(t[z + 1].k))) z++;
            C.push('s ' + R(i, z));
          }
          if (x.k === 'shíhou' && i >= 2 && t[i - 1].k === 'de') { let a = clauseStart(i); if (PRON.test(t[a].k) && a < i - 2) a++; C.push('s ' + R(a, i)); }
          if (x.k === 'yǐhòu' && i >= 1 && x.punc) C.push('s ' + R(clauseStart(i), i));
          if (x.k === 'rúguǒ') { let z = i; while (t[z + 1] && !t[z].punc) z++; C.push('s ' + R(i, z)); }
          if (x.k === 'tīngshuō') C.push('s ' + i);
        });
        const rng = c => { const m = c.match(/^(\w) (\d+)(?:-(\d+))?/); return {t: m[1], a: +m[2], z: +(m[3] || m[2]), c}; };
        const L = [...new Set(C)].map(rng), keep = L.filter(x => !L.some(y => y !== x && (y.t === 'm' || y.t === 's') && y.a <= x.a && x.z <= y.z && (y.z - y.a) > (x.z - x.a) && !(x.t === 'm' && y.t === 's')));
        C.length = 0; keep.forEach(x => C.push(x.c));
        out.push(key + '\t' + C.join('; ') + '\t' + t.map((x, i) => i + ':' + x.py + (x.punc ? ',' : '')).join(' '));
      });
    });
    return out;
  });
  fs.writeFileSync(path.resolve(__dirname, page + '.cand.txt'), rows.join('\n') + '\n');
  console.log(page, 'lines', rows.length, 'with marks', rows.filter(r => r.split('\t')[1]).length);
  await b.close();
})();
