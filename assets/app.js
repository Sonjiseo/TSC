/* TSC 학습 페이지 — 공통 기능 */
(function(){
const T = window.TSC = {};
/* 사이트 맨 위 폴더 주소 (assets/app.js의 한 단계 위) — 검색 자료·링크에 쓴다 */
const SITE = document.currentScript && document.currentScript.src ? new URL('..', document.currentScript.src).href : '';
const esc = T.esc = s => String(s ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
T.$ = (s, r=document) => r.querySelector(s);
T.$$ = (s, r=document) => [...r.querySelectorAll(s)];

/* ---------- 저장소 (실패해도 동작) ---------- */
T.load = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } };
/* 고르게 섞기(Fisher–Yates). sort(() => Math.random() - .5)는 앞 문항이 자주 나와서 쓰지 않는다. */
T.shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
T.save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

/* ---------- 설정 ---------- */
const settings = T.settings = Object.assign({theme:'auto', py:true, hg:true, hz:true, brk:true, cover:true, pitch:true, posV:true, posA:false, posN:false, posF:false, posE:false, pat:true, mod:false, jj:false, voice:true, vrate:1}, T.load('tsc-settings', {}));
T.applySettings = () => {
  const r = document.documentElement;
  if (settings.theme === 'auto') r.removeAttribute('data-theme'); else r.dataset.theme = settings.theme;
  if (document.body) {
    document.body.classList.toggle('hide-py', !settings.py);
    document.body.classList.toggle('hide-hg', !settings.hg);
    document.body.classList.toggle('hide-hz', !settings.hz);
    document.body.classList.toggle('hide-brk', !settings.brk);
    document.body.classList.toggle('pitch', settings.pitch !== false);
    ['V', 'A', 'N', 'F', 'E'].forEach(x => document.body.classList.toggle('pos' + x, !!settings['pos' + x]));
    document.body.classList.toggle('posc', ['V', 'A', 'N', 'F', 'E'].some(x => settings['pos' + x]));
    document.body.classList.toggle('patu', settings.pat !== false);
    document.body.classList.toggle('modu', !!settings.mod);
    document.body.classList.toggle('jju', !!settings.jj);
  }
};
T.setSetting = (k, v) => { settings[k] = v; T.save('tsc-settings', settings); T.applySettings(); document.dispatchEvent(new CustomEvent('tsc:settings')); };
T.applySettings();

/* ---------- 진도 ---------- */
const PROG = {};
T.progress = part => PROG[part] || (PROG[part] = (() => {
  const key = 'tsc-progress-' + part;
  const data = T.load(key, {});
  return {
    has: id => !!data[id],
    set(id, on){ if (on) data[id] = Date.now(); else delete data[id]; T.save(key, data); },
    count: ids => ids ? ids.filter(id => data[id]).length : Object.keys(data).length,
  };
})());
/* 외웠어요(✓) / 틀렸어요(✗) — 'p1' 진도에 ✓, 'p1-x'에 ✗ 저장 */
T.markState = (part, id) => T.progress(part).has(id) ? 'done' : T.progress(part + '-x').has(id) ? 'wrong' : '';
T.setMark = (part, id, v) => { T.progress(part).set(id, v === 'done'); T.progress(part + '-x').set(id, v === 'wrong'); };

/* ---------- 성조 ---------- */
const tonePaths = T.tonePaths = ['', 'M5 12H95', 'M5 88L95 12', 'M5 30L45 90L95 55', 'M5 12L95 88'];
/* hangul: "니 지아오", parts: [["니",3],["지아오",4]] → 성조선이 겹쳐진 HTML */
/* b·d·g·j·z·zh 소리: 1·4성은 된소리(ㅃㄸㄲㅉ), 2·3성·경성은 예사소리(ㅂㄷㄱㅈ) */
const LAX_TENSE = [[0, 1], [3, 4], [7, 8], [12, 13]];
T.tenseByTone = (sound, tone) => {
  const c = sound.charCodeAt(0) - 0xAC00;
  if (c < 0 || c > 11171) return sound;
  const cho = Math.floor(c / 588), rest = c % 588;
  const pair = LAX_TENSE.find(p => p.includes(cho));
  if (!pair) return sound;
  const want = (tone === 1 || tone === 4) ? pair[1] : pair[0];
  return String.fromCharCode(0xAC00 + want * 588 + rest) + sound.slice(1);
};
/* 2성(올라가는 소리)·4성(내려가는 소리): 4성은 여러 글자 음절만 앞이 크고 뒤가 작게(한 글자는 그대로 크게). 2성은 한 글자 음절은 두 글자로 늘여(완 → 와안) 앞은 작게·뒤는 크게, 여러 글자 음절은 점점 크게 */
const V2 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20].map(v => ({2: 0, 3: 1, 6: 4, 7: 5, 9: 0, 10: 1, 11: 5, 12: 8, 14: 4, 15: 5, 16: 20, 17: 13, 19: 20})[v] ?? v);
const riseSplit = ch => { const c = ch.charCodeAt(0) - 0xAC00; if (c < 0 || c > 11171) return [ch]; const L = Math.floor(c / 588), V = Math.floor(c % 588 / 28), F = c % 28;
  return [String.fromCharCode(0xAC00 + L * 588 + V * 28), String.fromCharCode(0xAC00 + 11 * 588 + V2[V] * 28 + F)]; };
const riseHTML = (sound, fall) => { const cs = [...sound]; if (fall && cs.length === 1) return esc(sound); /* 4성 한 글자는 늘이지 않음 */
  const parts = cs.length === 1 ? riseSplit(cs[0]) : cs;
  return '<span class="rise-o">' + esc(sound) + '</span><span class="rise" aria-hidden="true">' + parts.map((c, i) => '<span class="rz' + (i === (fall ? 0 : parts.length - 1) ? ' last' : '') + '" style="--k:' + (parts.length > 1 ? (fall ? 1 - i / (parts.length - 1) : i / (parts.length - 1)) : 1) + '">' + esc(c) + '</span>').join('') + '</span>'; };
T.toneHTML = (hangul, parts) => {
  /* 띄어쓰기 사이 한 단어(음절들)는 .hw로 묶어 줄 끝에서 갈라지지 않게 한다 */
  let off = 0, open = false;
  const body = parts.map(([sound0, tone]) => {
    const start = hangul.indexOf(sound0, off);
    if (start < 0) return '';
    const gap = hangul.slice(off, start);
    off = start + sound0.length;
    const sound = T.tenseByTone(sound0, tone);
    const line = tone ? '<svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="' + tonePaths[tone] + '"/></svg>' : '';
    let pre = '';
    if (!open) { pre = esc(gap) + '<span class="hw">'; open = true; }
    else if (/\s/.test(gap)) { const lead = gap.match(/^\S*/)[0]; pre = esc(lead) + '</span>' + esc(gap.slice(lead.length)) + '<span class="hw">'; }
    else pre = esc(gap);
    return pre + '<span class="tone" data-t="' + tone + '">' + (tone === 2 || tone === 4 ? riseHTML(sound, tone === 4) : esc(sound)) + line + '</span>';
  }).join('');
  const tail = hangul.slice(off), m = tail.match(/^[^\s]*/)[0];
  return body + esc(m) + (open ? '</span>' : '') + esc(tail.slice(m.length));
};
/* 3성 연속 → 앞의 것을 2성으로 (실제 읽는 성조) */
T.sandhi = tones => {
  const out = tones.slice();
  for (let i = 0; i < out.length; i++) {
    if (out[i] !== 3) continue;
    let j = i; while (j + 1 < out.length && tones[j + 1] === 3) j++;
    for (let k = i; k < j; k++) out[k] = 2;
    i = j;
  }
  return out;
};

/* ---------- 병음 ---------- */
const MARKS = {a:'āáǎà', e:'ēéěè', i:'īíǐì', o:'ōóǒò', u:'ūúǔù', ü:'ǖǘǚǜ'};
const BASE = {}; for (const [b, m] of Object.entries(MARKS)) [...m].forEach((c, i) => BASE[c] = [b, i + 1]);
const plain = c => BASE[c] ? BASE[c][0] : c;
const toneOf = c => BASE[c] ? BASE[c][1] : 0;
const mark = (b, t) => t ? MARKS[b][t - 1] : b;
/* 축약형 풀어쓰기: iu→iou, ui→uei, un→uen (j q x y 뒤 un=ün 제외) */
T.expandSyllable = syl => {
  const chars = [...syl]; const low = chars.map(c => plain(c.toLowerCase())).join('');
  let t = 0; chars.forEach(c => { t = t || toneOf(c.toLowerCase()); });
  let m;
  if ((m = low.match(/^([bpmfdtnljqxgkhzcsrwy]h?)?iu$/))) return chars.slice(0, low.length - 2).join('') + 'i' + mark('o', t) + 'u';
  if ((m = low.match(/^([bpmfdtnlgkhzcsr]h?)?ui$/))) return chars.slice(0, low.length - 2).join('') + 'u' + mark('e', t) + 'i';
  if ((m = low.match(/^([bpmfdtnlgkhzcsr]h?)un$/)) && !/^[jqxy]/.test(low)) return chars.slice(0, low.length - 2).join('') + 'u' + mark('e', t) + 'n';
  return syl;
};
const SYL = /(?:[bpmfdtnlgkhjqxrzcsyw]|zh|ch|sh)?[aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜv]+(?:ng|n|r)?(?![aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ])/gi;
/* 단어 단위로 처리: "liùshí" → "liùshí (liòushí)" */
T.expandWord = w => {
  let changed = false;
  const out = w.replace(SYL, s => { const e = T.expandSyllable(s); if (e !== s) changed = true; return e; });
  return changed ? out : null;
};
T.pinyinWithExpanded = text => text.replace(/[A-Za-zÀ-ɏǖǘǚǜüÜ']+/g, w => {
  const e = T.expandWord(w); return e ? w + ' (' + e + ')' : w;
});
/* 숫자 성조 → 기호: "sun1 zhi4" → "sūn zhì" */
T.numToMark = text => text.replace(/([a-züv]+)([0-5])/gi, (_, s, d) => {
  s = s.replace(/v/g, 'ü'); const t = +d; if (!t || t === 5) return s;
  const low = s.toLowerCase();
  let idx = low.search(/[ae]/); if (idx < 0) idx = low.indexOf('ou');
  if (idx < 0) { const vs = [...low].map((c, i) => 'aeiouü'.includes(c) ? i : -1).filter(i => i >= 0); idx = vs[vs.length - 1]; }
  if (idx == null || idx < 0) return s;
  const ch = s[idx], b = ch.toLowerCase();
  const r = mark(b, t);
  return s.slice(0, idx) + (ch === b ? r : r.toUpperCase()) + s.slice(idx + 1);
});
/* 병음 음절별 성조 목록 */
T.tonesOf = text => (text.match(SYL) || []).map(s => { let t = 0; for (const c of s.toLowerCase()) t = t || toneOf(c); return t; });

/* ---------- 단어 목록으로 문장 만들기 ----------
   단어: [한자, 병음, 한글(음절은 | 또는 공백으로 구분), 성조들, 뜻]
   문장부호 '，。？！、' 와 끊어 읽기 '/' 를 사이에 넣는다. 3성 연속은 자동 변조. */
const PUNCT = {'，':',','。':'.','？':'?','、':',','！':'!'};
T.sentence = (items, ko) => {
  const hz = [], hzHTML = [], py = [], hgW = [], toneW = [];
  items.forEach(it => {
    if (it === '/') { hzHTML.push(' <span class="brk" aria-hidden="true">/</span> '); py.push('/'); hgW.push('/'); toneW.push(null); return; }
    if (typeof it === 'string') { hz.push(it); hzHTML.push(esc(it)); if (py.length) py[py.length-1] += PUNCT[it] || it; hgW.push(null); toneW.push(null); return; }
    const [h, p, g, t] = it;
    hz.push(h); hzHTML.push('<ruby>' + esc(h) + '<rt>' + esc(p) + '</rt></ruby>');
    py.push(p); hgW.push(g); toneW.push(t);
  });
  let seg = []; const out = [];
  const flush = () => { const s = T.sandhi(seg.flatMap(i => toneW[i])); let k = 0; seg.forEach(i => { out[i] = toneW[i].map(() => s[k++]); }); seg = []; };
  toneW.forEach((t, i) => { if (!t) { flush(); out[i] = null; } else seg.push(i); });
  flush();
  const hgParts = [], tones = [];
  hgW.forEach((g, i) => {
    if (g === null) return;
    if (g === '/') { hgParts.push('/'); return; }
    g.split(/[| ]+/).filter(Boolean).forEach((c, k) => tones.push([c, out[i] ? out[i][k] || 0 : 0]));
    hgParts.push(g.replaceAll('|', ''));
  });
  /* 문장부호 뒤 한글 줄에 쉼표 표시 */
  let hgText = ''; let pi = 0;
  items.forEach(it => {
    if (it === '/') { hgText += ' /'; pi++; return; }
    if (typeof it === 'string') { if (/[，。？！、]/.test(it)) hgText += PUNCT[it]; return; }
    hgText += (hgText ? ' ' : '') + hgParts[pi++];
  });
  const pyText = py.join(' ').replace(/(^|[.?!] )(\S)/g, (m, a, b) => a + b.toUpperCase());
  /* 병음 줄의 단어마다 뜻 정보 (눌러서 뜻 보기) */
  const wl = []; let cap = true;
  items.forEach((it, i) => {
    if (it === '/') { wl.push({t: '/'}); return; }
    if (typeof it === 'string') { if (wl.length) { wl[wl.length - 1].t += PUNCT[it] || it; if (/[。？！]/.test(it)) cap = true; } return; }
    const [h, p, g, t, k] = it;
    const chunks = (g || '').split(/[| ]+/).filter(Boolean);
    const info = {py: p, hg: (g || '').replaceAll('|', ''), parts: chunks.map((c, j) => [c, out[i] ? out[i][j] || 0 : 0]), ko: /[\u4e00-\u9fff]/.test(k || '') ? '' : (k || '')};
    wl.push({t: cap ? p.replace(/^./, c => c.toUpperCase()) : p, w: info.ko ? info : null}); cap = false;
  });
  return {hz: hz.join(''), hzHTML: hzHTML.join(''), py: pyText, hg: hgText.replace(/^ /, '').replace(/ \/ ?/g, ' / ').replace(/\s+/g, ' ').trim(), tones, ko, wl};
};
T.hgTones = w => { const t = w[3] ? T.sandhi(w[3]) : []; return w[2].split(/[| ]+/).filter(Boolean).map((c, i) => [c, t[i] || 0]); };
/* 단어 정보 {py, hg, parts:[[소리,성조]], ko} */
T.wordInfo = w => ({py: w[1], hg: w[2].replaceAll('|', ''), parts: T.hgTones(w), ko: w[4]});
T.wordChip = (info, extra = '') => '<div class="word" role="button" tabindex="0" data-w="' + esc(JSON.stringify(info)) + '"><div class="w-py">' + esc(T.pinyinWithExpanded(info.py)) + '</div><div class="w-ko"><span class="hgw">' + T.toneHTML(info.hg, info.parts) + '</span> · ' + esc(info.ko) + '</div>' + extra + '</div>';
T.wordHTML = (w, extra) => T.wordChip(T.wordInfo(w), extra);

/* ---------- 문장 렌더 ---------- */
/* row: {hz, py, hg, tones:[[소리,성조],...], ko} */
/* 끊어 읽기: 문장 속 " / " 를 표시용 span으로 */
T.brk = html => html.replaceAll(' / ', ' <span class="brk" aria-hidden="true">/ </span>').replace(/ \/\s*$/, ' <span class="brk" aria-hidden="true">/ </span>');
/* 단어 종류(품사) 색: v 동사 · a 형용사 · n 명사 · f 기능어 · o 색 없음. 표(TSC.POS, assets/pos.js)에 없으면 뜻으로 짐작 */
T.POS = T.POS || {};
T.posOf = info => { if (!info || !info.ko) return 'o'; const t = T.POS[info.py + '|' + info.ko]; if (t) return t;
  const k = info.ko.trim(); if (k.startsWith('~')) return 'f'; const c = k.replace(/^\([^)]*\)\s*/, ''); if (!c) return 'f';
  return /다$/.test(c.split(',')[0].split('/')[0].trim().replace(/\s*\([^)]*\)$/, '')) ? 'v' : 'n'; };
const twSpan = (text, info) => '<span class="tw p-' + T.posOf(info) + '" role="button" tabindex="0" data-tw="' + esc(JSON.stringify(info)) + '">' + text + '</span>';
/* ---------- 통째 표현·패턴 찾기 (2026-12-03): 화면에 그려진 병음 줄(.say .py)을 훑어 표시 ----------
   통째 표현: 단어 2~4개를 붙인 병음(성조 그대로)이 목록에 있으면 p-e (2 = 쉼표·마침표로 끊긴 한 덩어리일 때만)
   패턴: 한 문장(. ? ! 까지) 안에 틀의 단어가 순서대로 모두 있으면 .pat + data-pat(이름 = 뜻) */
const nkey = s => (s || '').toLowerCase().replace(/\s*\([^)]*\)/g, '').replace(/[\s'’,.?!…·-]/g, '');
T.EXPR = {'méiwèntí': 1, 'bùhǎoyìsi': 1, 'hǎojiǔbújiàn': 1, 'kěbúshìma': 1, 'biétíle': 1, 'shēngrìkuàilè': 1, 'bújiànbúsàn': 1, 'méihuàshuō': 1, 'méiguānxi': 1,
  'búkèqi': 1, 'zěnmebàn': 1, 'yìjǔliǎngdé': 1, 'duìbuqǐ': 1, 'xièxie': 1, 'qǐngwèn': 1, 'jiāyóu': 1, 'zàijiàn': 1, 'hǎode': 2, 'shìde': 2, 'duìle': 2, 'búshì': 2, 'zěnmeyàng': 2};
const K = (...a) => ({k: a}), KO = (re, ...a) => ({k: a, ko: re}), ADJ = (...a) => ({k: a, adj: true});
T.PATS = [
  ['yǐjīng … le', '이미 ~했다', K('yǐjīng'), K('le')],
  ['hái méi … ne', '아직 ~ 안 했다', K('hái'), ADJ('méi'), K('ne')],
  ['shì … de', '(이미 한 일의 때·곳·방법) 강조', K('shì'), KO(/강조/, 'de')],
  ['tài … le', '너무 ~하다', K('tài'), K('le')],
  ['bié … le', '~하지 마', K('bié'), K('le')],
  ['yīnwèi … suǒyǐ', '~때문에 그래서', K('yīnwèi'), K('suǒyǐ')],
  ['suīrán … dànshì', '비록 ~지만', K('suīrán'), K('dànshì', 'kěshì', 'búguò', 'què', 'háishi')],
  ['rúguǒ … jiù', '만약 ~하면 (곧)', K('rúguǒ'), K('jiù')],
  ['rúguǒ … de huà', '만약 ~라면', K('rúguǒ'), K('dehuà')],
  ['xiān … ránhòu', '먼저 ~하고 그다음에', K('xiān'), K('ránhòu', 'zài')],
  ['yìbiān … yìbiān', '~하면서 ~하다', K('yìbiān'), K('yìbiān')],
  ['yòu … yòu', '~하기도 하고 ~하기도 하다', K('yòu'), K('yòu')],
  ['búdàn … érqiě', '~뿐만 아니라 게다가', K('búdàn', 'bùjǐn'), K('érqiě', 'hái', 'yě')],
  ['gēn … yíyàng', '~와 같다', K('gēn', 'hé'), K('yíyàng')],
  ['zhèngzài … ne', '지금 ~하는 중', K('zhèngzài', 'zhèng', 'zài'), K('ne')],
  ['kuài(yào) … le', '곧 ~하게 된다', KO(/곧/, 'kuài', 'kuàiyào', 'yào', 'jiùyào'), K('le')],
  ['yī … jiù', '~하자마자, ~하기만 하면', KO(/하기만|하자마자/, 'yī', 'yí', 'yì'), K('jiù')],
  ['cóng … dào', '~부터 ~까지', K('cóng'), K('dào')],
  ['zhǐyào … jiù', '~하기만 하면', K('zhǐyào'), K('jiù')],
  ['zhǐyǒu … cái', '~해야만 비로소', K('zhǐyǒu'), K('cái')],
  ['búguǎn … dōu', '~든지 다', K('búguǎn', 'bùguǎn', 'wúlùn'), K('dōu', 'yě')],
  ['chúle … yǐwài', '~ 말고(외에)', K('chúle'), K('yǐwài', 'zhīwài')],
  ['duì … lái shuō', '~에게 있어서', K('duì'), K('lái', 'láishuō'), K('shuō')],
  ['… de shíhou', '~할 때', K('de'), ADJ('shíhou')],
].map(([n, m, ...parts]) => ({n, m, parts}));
/* 패턴 → 문법 페이지 항목 id (grammar/#id, 3부분 문장별 문법 버튼의 바로 가기) */
T.PATG = {'hái méi … ne': 'c03:7', 'shì … de': 'b14:1', 'tài … le': 'c03:6', 'bié … le': 'c03:9', 'yīnwèi … suǒyǐ': 'c02:5', 'suīrán … dànshì': 'c02:3',
  'rúguǒ … jiù': 'c02:8', 'rúguǒ … de huà': 'c02:8', 'xiān … ránhòu': 'c02:13', 'yìbiān … yìbiān': 'c02:0', 'yòu … yòu': 'c02:1', 'búdàn … érqiě': 'c02:7',
  'gēn … yíyàng': 'c07:5', 'zhèngzài … ne': 'b13:0', 'kuài(yào) … le': 'c03:8', 'yī … jiù': 'c02:14', 'cóng … dào': 'b10:1', 'zhǐyào … jiù': 'c02:9',
  'zhǐyǒu … cái': 'c02:10', 'búguǎn … dōu': 'c02:11', 'chúle … yǐwài': 'c02:6', 'duì … lái shuō': 'ux:0', '… de shíhou': 'u:6'};
const markLine = py => {
  py.dataset.mk = 1;
  const tok = [...py.querySelectorAll('.tw')].map(el => { let i = {}; try { i = JSON.parse(el.dataset.tw); } catch {}
    const nx = el.nextSibling, tx = nx && nx.nodeType === 3 ? nx.textContent : '';
    return {el, k: nkey(i.py), ko: i.ko || '', end: /^[,.?!，。？！]/.test(tx), stop: /^[.?!。？！]/.test(tx)}; });
  for (let i = 0; i < tok.length; i++) for (let n = Math.min(4, tok.length - i); n >= 2; n--) {
    const g = tok.slice(i, i + n); if (g.slice(0, -1).some(t => t.end)) continue;
    const e = T.EXPR[g.map(t => t.k).join('')]; if (!e) continue;
    if (e === 2 && !((i === 0 || tok[i - 1].end) && g[n - 1].end)) continue;
    g.forEach(t => { t.el.className = t.el.className.replace(/\bp-\w\b/, 'p-e'); }); i += n - 1; break;
  }
  let seg = []; const segs = [seg]; tok.forEach(t => { seg.push(t); if (t.stop) segs.push(seg = []); });
  segs.forEach(sg => T.PATS.forEach(p => {
    let from = 0; const hit = [];
    for (const part of p.parts) {
      let j = -1;
      for (let x = from; x < sg.length; x++) if (part.k.some(k => nkey(k) === sg[x].k) && (!part.ko || part.ko.test(sg[x].ko))) { j = x; break; }
      if (j < 0 || (part.adj && hit.length && j !== from)) return;
      hit.push(sg[j]); from = j + 1;
    }
    hit.forEach(t => { t.el.classList.add('pat'); const v = p.n + ' = ' + p.m, o = t.el.dataset.pat; if (!o || !o.split('|').includes(v)) t.el.dataset.pat = o ? o + '|' + v : v; });
  }));
};
/* ---------- 꾸밈 관계 (2026-12-03): TSC.MODS(assets/mods.js, tools/mods/build.py로 생성)[병음 줄 키] →
   m a-b>c-d 꾸미는 말 위 묶음 선 + 꾸밈받는 말을 가리키는 화살표 · d a-b<c 동사 뒤 정도(뒤에서 앞으로) · s a-b 문장 전체 꾸밈 점선 상자
   보기 설정 '꾸밈 관계 표시'(settings.mod, 기본 끔, body.modu)일 때만 보인다 ---------- */
const MOD_RE = /^([mds]) (\d+)(?:-(\d+))?(?:([<>])(\d+)(?:-(\d+))?)?$/;
const wrapRange = (toks, a, z, cls) => { const first = toks[a], last = toks[z]; if (!first || !last || first.parentNode !== last.parentNode) return null;
  const sp = document.createElement('span'); sp.className = 'mg ' + cls; first.parentNode.insertBefore(sp, first);
  let n = first; while (n) { const nx = n.nextSibling; sp.appendChild(n); if (n === last) break; n = nx; } return sp; };
const modLine = py => {
  if (!T.MODS || py.dataset.mod) return; py.dataset.mod = 1;
  const toks = [...py.querySelectorAll('.tw')]; if (!toks.length) return;
  const key = toks.map(el => { try { return nkey(JSON.parse(el.dataset.tw).py); } catch { return ''; } }).join('|');
  const spec = T.MODS[key]; if (!spec) return;
  const used = new Set(), free = (a, z) => { for (let i = a; i <= z; i++) if (used.has(i)) return false; for (let i = a; i <= z; i++) used.add(i); return true; };
  const pairs = [];
  spec.split(';').map(x => x.trim()).filter(Boolean).forEach(m => { const r = m.match(MOD_RE); if (!r) return;
    const a = +r[2], z = +(r[3] || r[2]);
    if (r[1] === 's') { if (free(a, z)) wrapRange(toks, a, z, 's'); return; }
    const ha = +r[5], hz = +(r[6] || r[5]); if (!free(a, z) || !free(ha, hz)) return;
    const mg = wrapRange(toks, a, z, 'm'), hg = wrapRange(toks, ha, hz, 'h'); if (mg && hg) pairs.push([mg, hg]);
  });
  py.classList.add('has-mod');
  const say = py.closest('.say'); if (!say) return;
  say._mods = (say._mods || []).concat(pairs); if (pairs.length) drawSoon(say);
};
const NS = 'http://www.w3.org/2000/svg';
let modRO = null;
const drawSoon = say => { if (!modRO) modRO = new ResizeObserver(es => es.forEach(e => drawMods(e.target))); modRO.observe(say); };
const drawMods = say => {
  let svg = say.querySelector(':scope > svg.marc'); if (svg) svg.remove();
  if (!document.body.classList.contains('modu') || !say._mods || !say._mods.length) return;
  const base = say.getBoundingClientRect(); if (!base.width) return;
  svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'marc'); svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('width', base.width); svg.setAttribute('height', base.height);
  const id = 'ah' + Math.random().toString(36).slice(2, 8);
  svg.innerHTML = '<defs><marker id="' + id + '" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0.5 L7.5 4 L0 7.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>';
  const P = (d, arrow) => { const e = document.createElementNS(NS, 'path'); e.setAttribute('d', d); if (arrow) e.setAttribute('marker-end', 'url(#' + id + ')'); svg.appendChild(e); };
  /* 묶음의 사각형을 줄마다 하나로 합침 (안쪽 단어마다 사각형이 따로 나오므로) */
  const rs = el => { const L = [];
    [...el.getClientRects()].filter(r => r.width > 1).forEach(r => { const x = {l: r.left - base.left, r: r.right - base.left, t: r.top - base.top - 3};
      const same = L.find(y => Math.abs(y.t - x.t) < 6); if (same) { same.l = Math.min(same.l, x.l); same.r = Math.max(same.r, x.r); same.t = Math.min(same.t, x.t); } else L.push(x); });
    return L.sort((a, b) => a.t - b.t || a.l - b.l); };
  const W = base.width - 2;
  say._mods.forEach(([mg, hg]) => {
    const mr = rs(mg), hr = rs(hg); if (!mr.length || !hr.length) return;
    mr.forEach(r => P('M' + (r.l + 2) + ' ' + (r.t + 3) + 'V' + (r.t - 1) + 'H' + (r.r - 2) + 'V' + (r.t + 3)));
    const fwd = !!(mg.compareDocumentPosition(hg) & Node.DOCUMENT_POSITION_FOLLOWING);
    const m = fwd ? mr[mr.length - 1] : mr[0], h = fwd ? hr[0] : hr[hr.length - 1];
    const mx = (m.l + m.r) / 2, hx = (h.l + h.r) / 2, y0 = m.t - 1, y1 = h.t - 1, dir = hx >= mx ? 1 : -1;
    if (Math.abs(m.t - h.t) < 6) {
      const top = Math.min(y0, y1) - Math.min(16, 9 + Math.abs(hx - mx) * .04);
      P('M' + mx + ' ' + y0 + 'C' + mx + ' ' + top + ' ' + (hx - dir * 14) + ' ' + top + ' ' + hx + ' ' + y1, true);
    } else {
      const ex = Math.min(W, Math.max(2, fwd ? m.r + 16 : m.l - 16)), sx = Math.min(W, Math.max(2, fwd ? h.l - 16 : h.r + 16));
      P('M' + mx + ' ' + y0 + 'C' + mx + ' ' + (y0 - 12) + ' ' + ex + ' ' + (y0 - 12) + ' ' + ex + ' ' + (y0 - 4));
      P('M' + sx + ' ' + (y1 - 10) + 'C' + sx + ' ' + (y1 - 14) + ' ' + (hx - (fwd ? 1 : -1) * 12) + ' ' + (y1 - 14) + ' ' + hx + ' ' + y1, true);
    }
  });
  say.appendChild(svg);
};
T.redrawMods = () => document.querySelectorAll('.say').forEach(s => s._mods && drawMods(s));
document.addEventListener('tsc:settings', T.redrawMods);
/* ---------- 직독직해 (2026-12-04 사용자 요청): 보기 설정 '직독직해 보기'(settings.jj, body.jju)를 켜면 병음 줄 대신 뜻 덩어리 줄(병음 덩어리 + 아래 한국어 뜻, 중국어 순서) ----------
   데이터 TSC.JJ(assets/jj.js, tools/jj/build.py) — 키는 MODS와 같은 방식 */
const jjLine = py => {
  if (!T.JJ || py.dataset.jj) return; py.dataset.jj = 1;
  const toks = [...py.querySelectorAll('.tw')]; if (!toks.length) return;
  const key = toks.map(el => { try { return nkey(JSON.parse(el.dataset.tw).py); } catch { return ''; } }).join('|');
  const spec = T.JJ[key]; if (!spec) return;
  const line = document.createElement('div'); line.className = 'line jj'; line.lang = 'zh-Latn-pinyin';
  spec.forEach(([a, z, g]) => { const c = document.createElement('span'); c.className = 'jjc';
    const p = document.createElement('span'); p.className = 'jjp';
    for (let i = a; i <= z; i++) { if (i > a) p.append(' '); const t = toks[i].cloneNode(true); t.classList.remove('on'); p.append(t); }
    const k = document.createElement('span'); k.className = 'jjk'; k.lang = 'ko'; k.textContent = g;
    /* 한글 발음도 덩어리마다 병음 바로 아래에 (2026-12-07 사용자 요청: 병음과 시작 위치 맞추기) — 덩어리 폭은 병음·뜻이 정하고, 넘치면 jjFit이 글자만 줄인다 */
    const ws = []; for (let i = a; i <= z; i++) { try { ws.push(JSON.parse(toks[i].dataset.tw)); } catch {} }
    if (ws.length && ws.every(w => w.hg && w.parts)) { const h = document.createElement('span'); h.className = 'jjh hg'; h.lang = 'ko';
      h.innerHTML = T.toneHTML(ws.map(w => w.hg).join(' '), ws.flatMap(w => w.parts)); c.append(p, h, k); } else c.append(p, k);
    line.append(c); });
  if (line.querySelector('.jjh')) line.classList.add('has-jjh');
  py.classList.add('has-jj'); py.after(line);
};
T.markChunks = (root = document) => root.querySelectorAll('.say .py:not([data-mk])').forEach(py => { markLine(py); modLine(py); jjLine(py); });
let mkTimer = 0;
const mkObs = new MutationObserver(() => { if (!mkTimer) mkTimer = requestAnimationFrame(() => { mkTimer = 0; segWatch(); T.markChunks(); alWatch(); }); });
const mkStart = () => { requestAnimationFrame(() => { segWatch(); alWatch(); }); T.markChunks(); mkObs.observe(document.body, {childList: true, subtree: true}); };
if (document.body) mkStart(); else document.addEventListener('DOMContentLoaded', mkStart);
/* 단어 사전 (2부분처럼 문자열 문장용): 정규화한 병음 → [정보, ...] */
T.LEX = {};
const lexKey = s => (s || '').replace(/\s*\([^)]*\)/g, '').replace(/[’]/g, "'").replace(/[,.?!:;]/g, '').trim().toLowerCase();
T.addLex = info => { if (!info || !info.py || !info.ko) return; for (const alt of info.py.split(/\s+\/\s+/)) { const k = lexKey(alt); if (!k) continue; const list = T.LEX[k] || (T.LEX[k] = []); if (!list.some(x => x.ko === info.ko)) list.push(info); } };
/* [병음, 한글(음절은 | 로), 뜻] 목록을 사전에 넣기 */
T.addLexList = list => list.forEach(([py, hg, ko]) => { const t = T.sandhi(T.tonesOf(py)), ch = hg.split(/[| ]+/).filter(Boolean); T.addLex({py, hg: hg.replaceAll('|', ''), parts: ch.map((c, i) => [c, t[i] || 0]), ko}); });
/* 뜻이 여러 개면 문장 앞뒤 단어로 하나를 고른다 (T.lexPick은 파트에서 정함). 못 고르면 첫 번째 뜻 */
T.lexPick = null;
const lexInfo = (list, key, ctx) => { if (list.length === 1) return list[0]; const hit = T.lexPick && T.lexPick(key, list, ctx); return hit || list[0]; };
/* 문자열 병음 문장에서 사전에 있는 단어(1~3 단어 묶음)를 찾아 감싸기 */
const linkPinyin = (py, expand) => {
  const toks = []; py.split(' ').forEach(w => { if (w.startsWith('(') && toks.length) toks[toks.length - 1] += ' ' + w; else toks.push(w); });
  const out = [];
  for (let i = 0; i < toks.length;) {
    if (toks[i] === '/') { out.push('<span class="brk" aria-hidden="true">/ </span>'); i++; continue; }
    let hit = 0;
    for (let n = Math.min(3, toks.length - i); n >= 1 && !hit; n--) {
      const grp = toks.slice(i, i + n); if (grp.includes('/')) continue;
      const key = lexKey(grp.join(' ')), list = T.LEX[key];
      if (list) {
        const raw = grp.join(' '), m = raw.match(/^(.*?)([,.?!]*)$/);
        const keys = toks.map(lexKey);
        out.push(twSpan(esc(expand ? T.pinyinWithExpanded(m[1]) : m[1]), lexInfo(list, key, {keys, i, n, prev: keys[i - 1], next: keys[i + n], next2: keys[i + n + 1]})) + esc(m[2])); i += n; hit = n;
      }
    }
    if (!hit) { out.push(esc(expand ? T.pinyinWithExpanded(toks[i]) : toks[i])); i++; }
  }
  return out.join(' ').replace(/ <span class="brk"/g, ' <span class="brk"');
};
/* 한 답변 안에 문장이 여러 개면 줄을 나눈다. 한국어 번역 문장 수에 맞춰 중국어도 쉼표 자리에서 나눠
   '한국어 한 문장 = 중국어 한 줄'이 되게 한다 (병음·한글·성조·단어 뜻을 같은 자리에서 자름) */
const SPLIT_MEMO = new WeakMap();
const cutRow = (row, re) => {
  const pyS = row.py.split(re).filter(Boolean);
  if (pyS.length < 2) return null;
  if (!row.hg && !row.tones) return pyS.map(py => ({py, hz: ''}));
  if (!row.hg || !row.tones) return null;
  const hgS = row.hg.split(re).filter(Boolean);
  if (hgS.length !== pyS.length) return null;
  const cnt = pyS.map(x => T.tonesOf(x.replace(/\s*\([^)]*\)/g, '').replace(/\bTSC\b/g, '')).length + (x.match(/\bTSC\b/g) || []).length);
  if (cnt.reduce((a, b) => a + b, 0) !== row.tones.length) return null;
  let wlS = null;
  if (row.wl) { const end = re.source === '\\s+' ? /./ : re.source.includes('\\/') ? /^\/$/ : re.source.includes(',') ? /[.?!,]$/ : /[.?!]$/; wlS = [[]]; row.wl.forEach((t, i) => { wlS[wlS.length - 1].push(t); if (end.test(t.t) && i < row.wl.length - 1) wlS.push([]); }); if (wlS.length !== pyS.length) return null; }
  let k = 0;
  return pyS.map((py, i) => { const o = {py, hg: hgS[i], tones: row.tones.slice(k, k + cnt[i])}; k += cnt[i]; if (wlS) o.wl = wlS[i]; return o; });
};
const joinRows = rs => { const o = {py: rs.map(r => r.py).join(' '), hz: ''}; if (rs[0].hg != null) { o.hg = rs.map(r => r.hg).join(' '); o.tones = rs.flatMap(r => r.tones); } if (rs.every(r => r.wl)) o.wl = rs.flatMap(r => r.wl); return o; };
const sylN = r => (r.py.match(/[a-zāáǎàēéěèīíǐìōóǒòūúǔùǚü]+/gi) || []).length;
/* n개 조각(chunks)을 한국어 문장 ks 수만큼 순서대로 묶기: 길이 비율 + 문장 끝 부호(?·!)가 맞게, 문장 끝(.?!)을 넘어서 묶지 않기 */
/* 줄 첫머리 jiù(그러면)는 앞의 조건(rúguǒ …)에 붙은 말이라 새 줄을 시작하지 않게 한다.
   이어 주는 말: 한국어 문장이 이 말로 시작하면 중국어 줄도 짝이 되는 말로 시작해야 함 */
const CONN = [['게다가', /^(érqiě|hái|bìngqiě)/i], ['그런데', /^(kěshì|dànshì|búguò)/i], ['하지만', /^(kěshì|dànshì|búguò)/i], ['그래서', /^(suǒyǐ)/i], ['예를 들면', /^(bǐrú)/i]];
const groupTo = (chunks, ks, hard) => {
  const n = chunks.length, m = ks.length, endP = t => (t.trim().match(/[?!]$/) || ['.'])[0];
  const zl = chunks.map(sylN), zt = zl.reduce((a, b) => a + b, 0) || 1;
  const kl = ks.map(x => x.replace(/[\s.,?!]/g, '').length), kt = kl.reduce((a, b) => a + b, 0) || 1;
  const memo = {}; const go = (i, j) => { const key = i + ',' + j; if (key in memo) return memo[key];
    if (j === m) return memo[key] = i === n ? [0, []] : [Infinity, []];
    let r = [Infinity, []], acc = 0;
    for (let e = i + 1; e <= n - (m - j - 1); e++) { acc += zl[e - 1]; if (hard && e - 1 > i && hard(chunks[e - 2])) break;
      const sub = go(e, j + 1); const c = (acc / zt - kl[j] / kt) ** 2 + (endP(chunks[e - 1].py) === endP(ks[j]) ? 0 : 0.5) + (CONN.some(([k, z]) => ks[j].startsWith(k) && !z.test(chunks[i].py)) ? 0.5 : 0) + (i > 0 && /^(nà\s+)?jiù[\s,]/i.test(chunks[i].py) ? 0.5 : 0) + sub[0]; if (c < r[0]) r = [c, [e, ...sub[1]]]; }
    return memo[key] = r; };
  const res = go(0, 0); if (res[0] === Infinity) return null;
  let a = 0; return res[1].map(e => { const g = chunks.slice(a, e); a = e; return g; });
};
T.splitRow = row => {
  if (!row || !row.py) return [row];
  if (SPLIT_MEMO.has(row)) return SPLIT_MEMO.get(row);
  const ko = row.ko || '', ks = ko.split(/(?<=[.?!])\s+/).filter(Boolean);
  const sents = cutRow(row, /(?<=[.?!])\s+/) || [row];
  let out = null;
  if (ks.length > 1 && ks.length > sents.length) {
    const clauses = cutRow(row, /(?<=[.?!,])\s+/);
    const g = clauses && clauses.length >= ks.length && groupTo(clauses, ks, c => /[.?!]$/.test(c.py));
    if (g) out = g.map((cs, i) => Object.assign(cs.length > 1 ? joinRows(cs) : cs[0], {ko: ks[i], koLine: ks[i]}));
  }
  if (!out && sents.length > 1) {
    let kl = ks;
    if (ks.length > sents.length) { /* 한국어 문장이 더 많으면 중국어 문장 수만큼 묶기 */
      const n = sents.length, m = ks.length, endP = t => (t.trim().match(/[?!]$/) || ['.'])[0];
      const zl = sents.map(sylN), zt = zl.reduce((a, b) => a + b, 0) || 1, kn = ks.map(x => x.replace(/[\s.,?!]/g, '').length), kt = kn.reduce((a, b) => a + b, 0) || 1;
      const memo = {}; const go = (i, j) => { const key = i + ',' + j; if (key in memo) return memo[key];
        if (j === n) return memo[key] = i === m ? [0, []] : [Infinity, []];
        let r = [Infinity, []], acc = 0;
        for (let e = i + 1; e <= m - (n - j - 1); e++) { acc += kn[e - 1]; const sub = go(e, j + 1); const c = (acc / kt - zl[j] / zt) ** 2 + (endP(ks[e - 1]) === endP(sents[j].py) ? 0 : 0.5) + sub[0]; if (c < r[0]) r = [c, [e, ...sub[1]]]; }
        return memo[key] = r; };
      let a = 0; kl = go(0, 0)[1].map(e => { const g = ks.slice(a, e).join(' '); a = e; return g; });
    }
    out = sents.map((r, i) => Object.assign(r, {ko, koLine: kl.length === sents.length ? kl[i] : null}));
  }
  out = out || [row];
  SPLIT_MEMO.set(row, out); return out;
};
T.koLines = row => { const sp = T.splitRow(row); if (sp.length < 2) return [row.ko || '']; if (sp.every(r => r.koLine != null)) return sp.map(r => r.koLine); return (row.ko || '').split(/(?<=[.?!])\s+/); };
/* ---------- 긴 문장: 쉼표마다 '병음 한 줄 + 한글 한 줄' 짝 (2026-12-07 사용자 결정) ----------
   휴대폰 폭에서 넘치면 병음 여러 줄 뒤에 한글 여러 줄이 따로 나와 짝을 찾기 어렵다. 그린 뒤 문장 상자 폭을 재서
   한 줄에 다 들어가면 그대로, 넘치면 큰 마디부터(쉼표 → 끊어 읽기 / → 단어 사이) 나누고 한 줄에 들어가는 만큼 다시 붙인다.
   DOM은 그대로 .line.py·.line.hg 한 줄씩(패턴·직독직해·힌트가 그대로 읽음), 그 안을 조각 .seg로 나누고 CSS(.say.segd)가 번갈아 놓는다 */
const SEGROWS = [];
const SEG_LV = [/(?<=[,，])\s+/, /(?<=\s\/)\s+/, /\s+/];
/* 단어 사이로 나누기: 단어 목록(wl)이 있으면 단어 하나(띄어 쓴 'yǒu yìsi'도 한 단어)씩, 한글은 그 단어의 칸 수만큼 */
const wordCut = r => { if (!r.wl) return cutRow(r, /\s+/); if (r.wl.length < 2) return null;
  const hw = r.hg.trim().split(/\s+/); let hi = 0, ti = 0;
  const out = r.wl.map(t => { const n = t.t.trim().split(/\s+/).length, c = t.t === '/' ? 0 : T.tonesOf(t.t.replace(/\s*\([^)]*\)/g, '').replace(/\bTSC\b/g, '')).length + (t.t.match(/\bTSC\b/g) || []).length;
    const o = {py: t.t, hz: '', hg: hw.slice(hi, hi + n).join(' '), tones: r.tones.slice(ti, ti + c), wl: [t]}; hi += n; ti += c; return o; });
  if (hi !== hw.length || ti !== r.tones.length) return null;
  /* 끊어 읽기 / 는 혼자 한 줄이 되지 않게 앞 단어에 붙인다 */
  const m = []; out.forEach(o => { if (o.py === '/' && m.length) { const q = m[m.length - 1]; q.py += ' /'; q.hg += ' /'; q.wl = [...q.wl, ...o.wl]; } else m.push(o); });
  return m.length > 1 ? m : null; };
const segTree = (r, k) => { while (k < SEG_LV.length) { const ps = k === 2 ? wordCut(r) : cutRow(r, SEG_LV[k]); if (ps) return {r, kids: ps.map(q => segTree(q, k + 1))}; k++; } return {r}; };
const segLeaves = n => n.kids ? n.kids.flatMap(segLeaves) : [n];
const segPick = (html, cls) => (html.match(new RegExp('<div class="line ' + cls + '"[^>]*>([\\s\\S]*?)</div>(?=<div|</div>$)')) || [, ''])[1];
const segHTML = (row, opt, groups) => {
  const one = r => T.sayHTML(r, Object.assign({}, opt, {one: true, noSeg: true}));
  if (groups.length < 2) return one(row);
  const h = groups.map(one);
  return '<div class="say segd"><div class="line py" lang="zh-Latn-pinyin">' + h.map((x, i) => '<span class="seg sp' + (i ? '' : ' s0') + '" style="order:' + 2 * i + '">' + segPick(x, 'py') + '</span>').join(' ') + '</div>'
    + '<div class="line hg">' + h.map((x, i) => '<span class="seg sh" style="order:' + (2 * i + 1) + '">' + segPick(x, 'hg') + '</span>').join(' ') + '</div></div>';
};
const segFit = say => {
  const cs = getComputedStyle(say), w = Math.floor(say.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) - 4;
  if (w < 40 || +say.dataset.segw === w) return; say.dataset.segw = w;
  const [row, opt] = SEGROWS[+say.dataset.seg] || []; if (!row) return;
  const tree = segTree(row, 0), leaves = segLeaves(tree); if (leaves.length < 2) return;
  /* 조각마다 폭 재기: 같은 상자 안 보이지 않는 자리에 한 줄로 그려 본다 */
  const pr = document.createElement('div'); pr.className = 'say seg-probe'; pr.setAttribute('aria-hidden', 'true');
  pr.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden;white-space:nowrap;pointer-events:none';
  const ib = x => '<span style="display:inline-block">' + x + '</span>';
  const hs = leaves.map(n => T.sayHTML(n.r, Object.assign({}, opt, {one: true, noSeg: true, noBm: true})));
  pr.innerHTML = '<div class="line py">' + hs.map(x => ib(segPick(x, 'py'))).join('') + ib('a a') + ib('aa') + '</div><div class="line hg">' + hs.map(x => ib(segPick(x, 'hg'))).join('') + ib('가 가') + ib('가가') + '</div>';
  say.parentNode.appendChild(pr); try { markLine(pr.children[0]); } catch {} /* 단어 종류 굵은 글씨 등도 같게 */
  const wp = [...pr.children[0].children].map(e => e.getBoundingClientRect().width), wh = [...pr.children[1].children].map(e => e.getBoundingClientRect().width);
  pr.remove();
  const n = leaves.length, sp = Math.max(0, wp[n] - wp[n + 1]), sh = Math.max(0, wh[n] - wh[n + 1]);
  leaves.forEach((l, i) => { l.wp = wp[i]; l.wh = wh[i]; });
  const width = nodes => { const ls = nodes.flatMap(segLeaves); return [ls.reduce((a, l) => a + l.wp, 0) + sp * (ls.length - 1), ls.reduce((a, l) => a + l.wh, 0) + sh * (ls.length - 1)]; };
  const fits = nodes => { const [a, b] = width(nodes); return a <= w && b <= w; };
  const join = ns => ns.length > 1 ? joinRows(ns.map(x => x.r)) : ns[0].r;
  const pack = node => { if (fits([node]) || !node.kids) return [node];
    const out = []; let cur = [];
    for (const k of node.kids) { const sub = pack(k);
      if (sub.length === 1) { if (cur.length && fits([...cur, k])) cur.push(k); else { if (cur.length) out.push(cur); cur = [k]; } }
      else { if (cur.length) { out.push(cur); cur = []; } out.push(...sub.map(x => Array.isArray(x) ? x : [x])); } }
    if (cur.length) out.push(cur); return out.map(x => Array.isArray(x) && x.length === 1 ? x[0] : x); };
  /* 꾸밈 관계 표시를 켜면 묶음 상자가 조각을 넘지 않게 원래대로 한 줄 */
  const groups = document.body.classList.contains('modu') ? [row] : pack(tree).map(g => Array.isArray(g) ? join(g) : g.r);
  const sig = groups.map(g => g.py).join('|');
  if (sig === (say.dataset.segsig || row.py)) return;
  say.dataset.segsig = sig;
  const t = document.createElement('div'); t.innerHTML = segHTML(row, opt, groups); const nw = t.firstElementChild;
  say.className = nw.className; say.innerHTML = nw.innerHTML; alQ.add(say); alRun();
};
/* 보기 설정(성조 크기·굵은 글씨·꾸밈 표시 등)이 바뀌면 다시 재기 */
document.addEventListener('tsc:settings', () => document.querySelectorAll('.say[data-seg]').forEach(x => { delete x.dataset.segw; segFit(x); }));
let segRO = null; const segQ = new Set(); let segTick = 0;
const segWatch = () => { if (!window.ResizeObserver) return; if (!segRO) segRO = new ResizeObserver(es => { es.forEach(e => segQ.add(e.target)); if (!segTick) segTick = requestAnimationFrame(() => { segTick = 0; const a = [...segQ]; segQ.clear(); a.forEach(s => { if (s.isConnected) segFit(s); }); }); });
  document.querySelectorAll('.say[data-seg]:not([data-sego])').forEach(s => { s.dataset.sego = 1; segRO.observe(s); }); };
/* ---------- 끊어 읽기 시작 위치 맞추기 (2026-12-07 사용자 요청) ----------
   한글 줄을 / 마다 덩어리(.hgc)로 나눠, 덩어리가 병음 줄의 같은 / 자리에서 시작하게 왼쪽 여백을 준다.
   병음 줄은 절대 움직이지 않는다. 한글 덩어리가 다음 / 자리를 넘으면 그 덩어리만 넘지 않을 만큼 글자를 줄인다.
   병음이 두 줄 이상으로 넘친 경우·병음이나 한글을 숨긴 경우·끊어 읽기 표시를 끈 경우는 원래대로 둔다 */
const alPairs = say => { if (say.classList.contains('segd')) { const ps = [...say.querySelectorAll('.seg.sp')], hs = [...say.querySelectorAll('.seg.sh')]; return ps.length === hs.length ? ps.map((x, i) => [x, hs[i]]) : []; }
  const p = say.querySelector(':scope > .line.py'), h = say.querySelector(':scope > .line.hg'); return p && h ? [[p, h]] : []; };
const alWrap = h => { const old = h.querySelectorAll(':scope > .hgc'); if (old.length) return [...old];
  const gs = [[]]; [...h.childNodes].forEach(n => { if (n.nodeType === 1 && n.classList.contains('brk')) gs.push([]); gs[gs.length - 1].push(n); });
  if (gs.length < 2 || gs.some(g => !g.length)) return null;
  return gs.map(g => { const c = document.createElement('span'); c.className = 'hgc'; h.insertBefore(c, g[0]); g.forEach(n => c.appendChild(n)); return c; }); };
const alignPair = (p, h) => {
  const cs = alWrap(h); if (!cs) return;
  cs.forEach(c => { c.style.marginLeft = ''; c.style.fontSize = ''; const k = c.querySelector(':scope > .brk'); if (k) k.style.fontSize = ''; });
  const pb = [...p.querySelectorAll('.brk')]; if (pb.length !== cs.length - 1) return;
  const pr = p.getBoundingClientRect(), hr = h.getBoundingClientRect(); if (!pr.width || !hr.width) return;
  const br = pb.map(b => b.getBoundingClientRect()); if (br.some(b => !b.width)) return;
  /* 병음이 한 줄일 때만: 글자들의 윗선이 모두 같아야 한다 */
  const rg = document.createRange(); rg.selectNodeContents(p); const tp = [...rg.getClientRects()].filter(r => r.width > 0).map(r => r.top);
  if (Math.max(...tp) - Math.min(...tp) > parseFloat(getComputedStyle(p).fontSize) * 1.1) return;
  const ps = getComputedStyle(p), hs = getComputedStyle(h);
  const px0 = hr.left, hx0 = hr.left, hw = hr.width - parseFloat(hs.paddingRight); /* 화면에 보이는 자리(절대 좌표) 그대로 맞춘다 */
  /* 맞출 자리 = 병음 / 바로 뒤(다음 말이 시작하는 곳) */
  const T0 = [0, ...br.map(b => b.right - px0)], n = cs.length;
  const cb = cs.map(c => c.querySelector(':scope > .brk'));
  const rc = cs.map(c => c.getBoundingClientRect()), off = cs.map((c, i) => i && cb[i] ? cb[i].getBoundingClientRect().right - rc[i].left : 0);
  cs.forEach((c, i) => { const tw = rc[i].width - off[i], room = (i < n - 1 ? T0[i + 1] - off[i + 1] - 3 : hw) - T0[i];
    if (tw > room && room > 0) { const k = Math.max(.5, Math.floor(room / tw * 100) / 100); c.style.fontSize = k + 'em'; if (cb[i]) cb[i].style.fontSize = (.9 / k).toFixed(3) + 'em'; } });
  /* 앞 덩어리 여백이 뒤 덩어리 자리를 바꾸므로 앞에서부터 하나씩 재며 맞춘다(재고 나서 한 번 더 확인) */
  for (let pass = 0; pass < 2; pass++) cs.forEach((c, i) => { if (!i || !cb[i]) return; const d = T0[i] - (cb[i].getBoundingClientRect().right - hx0), m = parseFloat(c.style.marginLeft) || 0;
    if (Math.abs(d) > .5) c.style.marginLeft = Math.max(0, m + d) + 'px'; });
};
/* 직독직해 덩어리 속 한글: 덩어리 폭(병음·뜻으로 정해짐)을 넘으면 넘지 않을 만큼만 글자를 줄인다 */
const jjFit = say => say.querySelectorAll('.jjh').forEach(h => { h.style.fontSize = ''; if (!h.clientWidth) return;
  const over = h.scrollWidth - h.clientWidth; if (over > .5) h.style.fontSize = (parseFloat(getComputedStyle(h).fontSize) * Math.max(.5, Math.floor(h.clientWidth / h.scrollWidth * 100) / 100)).toFixed(2) + 'px'; });
const alignSay = say => { if (!say.isConnected) return; try { alPairs(say).forEach(([p, h]) => alignPair(p, h)); jjFit(say); } catch {} };
let alRO = null; const alQ = new Set(); let alTick = 0;
const alRun = () => { if (!alTick) alTick = requestAnimationFrame(() => { alTick = 0; const a = [...alQ]; alQ.clear(); a.forEach(alignSay); }); };
const alWatch = () => { if (!window.ResizeObserver) return; if (!alRO) alRO = new ResizeObserver(es => { es.forEach(e => alQ.add(e.target)); alRun(); });
  document.querySelectorAll('.say:not([data-alo])').forEach(s => { if (!s.querySelector('.line.hg .brk, .jjh')) return; s.dataset.alo = 1; alRO.observe(s); alQ.add(s); }); alRun(); };
T.alignSay = alignSay; T.alignAll = () => { document.querySelectorAll('.say[data-alo]').forEach(s => alQ.add(s)); alRun(); };
document.addEventListener('tsc:settings', () => T.alignAll());
document.addEventListener('toggle', e => { e.target.parentNode && e.target.parentNode.querySelectorAll && e.target.parentNode.querySelectorAll('.say[data-alo]').forEach(s => alQ.add(s)); alRun(); }, true);
T.koHTML = row => T.koLines(row).map(esc).join('<br>');
T.sayHTML = (row, opt = {}) => {
  /* 문장마다 🔖 책갈피(오른쪽 위). 여러 줄 문장은 묶어서 하나 */
  if (!opt.one && !opt.noBm && row && row.py && row.ko) { const hz = opt.noVoice ? '' : T.hzOf(row);
    return '<div class="saywrap' + (hz ? ' has-sv' : '') + '">' + T.bmBtn({k: 's', py: row.py, hg: row.hg || '', tones: row.tones || null, ko: row.ko}) + (hz ? T.svBtn(hz) : '') + T.sayHTML(row, Object.assign({}, opt, {noBm: true})) + '</div>'; }
  if (!opt.one) { const sp = T.splitRow(row); if (sp.length > 1) return sp.map(r => T.sayHTML(r, Object.assign({}, opt, {one: true}))).join(''); }
  /* 긴 문장은 쉼표마다 짝 — 화면에 그린 뒤 실제 폭을 재서 segFit이 다시 그린다 */
  if (!opt.noSeg && row.hg && row.tones && / /.test(row.py.trim())) { SEGROWS.push([row, opt]); return segHTML(row, opt, [row]).replace('<div class="say', '<div data-seg="' + (SEGROWS.length - 1) + '" class="say'); }
  const lines = [];
  /* 한자는 화면에 보이지 않음. 병음 단어를 누르면 뜻이 나온다 */
  if (row.wl) {
    const parts = row.wl.map(tok => tok.t === '/' ? '<span class="brk" aria-hidden="true">/ </span>' : (tok.w ? (() => { const m = tok.t.match(/^(.*?)([,.?!，。？！、]*)$/); return twSpan(esc(T.pinyinWithExpanded(m[1])), tok.w) + esc(m[2]); })() : esc(T.pinyinWithExpanded(tok.t))));
    lines.push('<div class="line py" lang="zh-Latn-pinyin">' + parts.join(' ') + '</div>');
  } else if (row.py) lines.push('<div class="line py" lang="zh-Latn-pinyin">' + linkPinyin(row.py, !opt.noExpand) + '</div>');
  if (row.hg) lines.push('<div class="line hg">' + T.brk(row.tones ? T.toneHTML(row.hg, row.tones) : esc(row.hg)) + '</div>');
  return '<div class="say">' + lines.join('') + '</div>';
};
T.revealHTML = (inner, open) => '<div class="reveal' + (open || !settings.cover ? ' open' : '') + '">' + inner + '<button class="cover" type="button">👀 눌러서 보기</button>' + (inner.includes('class="say"') ? '<div class="hintbox" aria-live="polite"></div><div class="hintbar">' + (inner.includes('class="ko"') ? '<button class="hintbtn ko-only" type="button" aria-label="한국어 뜻만 보기">가 뜻만</button>' : '') + '<button class="hintbtn step" type="button" aria-label="힌트">💡 힌트</button></div>' : '') + '</div>';
/* 힌트 단계: 1) 문장마다 첫 두 단어 2) 모든 단어의 첫 글자 3) 전체 보기 — 스스로 떠올리게 조금씩 연다 */
const hintLines = rv => [...rv.querySelectorAll('.say .line.py')].map(l => l.textContent.replace(/\s*\([^)]*\)/g, '').replace(/\s\/\s/g, ' ').replace(/\s+/g, ' ').trim()).filter(Boolean);
const hintText = (line, lv) => { const ws = line.split(' ');
  if (lv === 1) return ws.slice(0, 2).join(' ') + (ws.length > 2 ? ' …' : '');
  return ws.map(w => { const m = w.match(/^([A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü'])(.*?)([,.?!…]*)$/); return m ? m[1] + (m[2] ? '__' : '') + m[3] : w; }).join(' '); };
/* 가 뜻만: 가린 답(실전 모범 답변 등)의 한국어 뜻만 먼저 보여 준다 — 무슨 말을 할지 떠올리기용 */
const showKo = rv => { const ks = [...rv.querySelectorAll('.ko')]; if (!ks.length) { rv.classList.add('open'); return; }
  rv.classList.add('hinted'); rv.querySelector('.hintbox').innerHTML = '<span class="small muted">한국어 뜻만</span>' + ks.map(k => '<div class="hint-ko">' + k.innerHTML + '</div>').join(''); };
const showHint = rv => { const lv = (+rv.dataset.hint || 0) + 1, lines = hintLines(rv);
  if (lv >= 3 || !lines.length) { rv.classList.add('open'); return; }
  rv.dataset.hint = lv; rv.classList.add('hinted');
  rv.querySelector('.hintbox').innerHTML = '<span class="small muted">힌트 ' + lv + '/2 · ' + (lv === 1 ? '첫 마디' : '단어 첫 글자') + '</span>' + lines.map(l => '<div class="hint-l">' + esc(hintText(l, lv)) + '</div>').join('');
  rv.querySelector('.hintbtn.step').textContent = lv === 1 ? '💡 힌트 더' : '👀 전체 보기'; };
/* 열린 답에서 글자가 없는 빈 곳을 누르면 다시 가리기 (단어·버튼·글자를 누른 경우는 그대로) */
const onText = (el, x, y) => { const r = document.createRange(); const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { if (!w.currentNode.textContent.trim()) continue; r.selectNodeContents(w.currentNode); for (const b of r.getClientRects()) if (x >= b.left - 2 && x <= b.right + 2 && y >= b.top - 2 && y <= b.bottom + 2) return true; }
  return false; };
document.addEventListener('click', e => {
  const hb = e.target.closest('.reveal .hintbtn'); if (hb) { const rv0 = hb.closest('.reveal'); if (hb.classList.contains('ko-only')) showKo(rv0); else showHint(rv0); return; }
  const c = e.target.closest('.reveal .cover');
  if (c) { c.parentElement.classList.add('open'); return; }
  const rv = e.target.closest('.reveal.open');
  /* 가리개(👀 눌러서 보기)가 없는 늘 보이는 문장은 다시 가리지 않는다(다시 열 방법이 없으므로) */
  if (!rv || !settings.cover || !rv.querySelector(':scope > .cover') || e.target.closest('.tw, button, a, svg')) return;
  if (getSelection && String(getSelection()).length) return;
  if (!onText(rv, e.clientX, e.clientY)) { rv.classList.remove('open', 'hinted'); delete rv.dataset.hint; const hb2 = rv.querySelector('.hintbtn.step'); if (hb2) hb2.textContent = '💡 힌트'; }
});


/* ---------- 타이머 ---------- */
/* el 안에 원형 카운트다운. 반환: Promise (끝나면 true, 취소되면 false) */
T.countdown = (el, seconds, label, kind = '') => {
  const R = 64, C = 2 * Math.PI * R;
  el.innerHTML = '<div class="timer ' + kind + '" role="button" tabindex="0" aria-label="눌러서 일시정지·다시 시작"><svg viewBox="0 0 150 150"><circle class="bg" cx="75" cy="75" r="' + R + '"/><circle class="fg" cx="75" cy="75" r="' + R + '" stroke-dasharray="' + C + '" stroke-dashoffset="0"/></svg><div class="t"><span>' + esc(label) + '</span><b>' + seconds + '</b><span>초</span></div><span class="tm-tap">눌러서 멈춤</span></div>';
  const fg = el.querySelector('.fg'), num = el.querySelector('b'), box = el.querySelector('.timer');
  let t0 = performance.now(), spent = 0, stop = false, paused = false, done = null, tickFn = null;
  const ms = seconds * 1000;
  const p = new Promise(res => {
    done = res;
    const tick = now => {
      if (stop) return res(false);
      if (paused) return;
      const left = Math.max(0, ms - (spent + now - t0));
      fg.style.strokeDashoffset = String(C * (1 - left / ms));
      num.textContent = Math.ceil(left / 1000);
      if (left <= 0) { if (T.curCd === p) T.curCd = null; syncPause(); return res(true); }
      requestAnimationFrame(tick);
    };
    tickFn = tick;
    if (seconds <= 0 || T.skipNow) res(true); else requestAnimationFrame(tick);
  });
  /* 일시정지·다시 시작 (실전 화면의 ⏸ 버튼이 T.curCd를 쓴다) */
  p.pause = () => { if (paused || stop) return; paused = true; spent += performance.now() - t0; box.classList.add('paused'); syncPause(); };
  p.resume = () => { if (!paused || stop) return; paused = false; t0 = performance.now(); box.classList.remove('paused'); syncPause(); requestAnimationFrame(tickFn); };
  p.isPaused = () => paused;
  p.finish = () => { if (stop) return; stop = true; if (T.curCd === p) T.curCd = null; syncPause(); done(true); };
  p.cancel = () => { stop = true; if (paused) done(false); };
  T.curCd = p; syncPause();
  return p;
};
/* 타이머(원)를 누르면 일시정지 / 다시 시작 (지금 돌아가는 타이머 T.curCd). 버튼은 따로 두지 않는다(사용자 요청) */
T.pauseBtn = () => '';
const syncPause = () => T.$$('.timer').forEach(b => { const on = !!(T.curCd && T.curCd.isPaused && T.curCd.isPaused()); const tp = b.querySelector('.tm-tap'); if (tp) tp.textContent = on ? '▶ 눌러서 다시 시작' : '눌러서 멈춤'; });
const togglePause = () => { if (!T.curCd) return; if (T.curCd.isPaused()) T.curCd.resume(); else T.curCd.pause(); };
document.addEventListener('click', e => { if (e.target.closest('.timer')) togglePause(); });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.timer')) { e.preventDefault(); togglePause(); } });
/* 실전 문항 수 고르기: − N + 와 빠른 선택 칩. 누르면 T.onCount(n) 호출(페이지가 정함) */
T.countHTML = (n, max, quick = [5, 10, 15, 20]) => { n = Math.max(1, Math.min(n, max || 1));
  return '<div class="cnt"><div class="cnt-step"><button class="btn soft" type="button" data-cnt="' + (n - 1) + '"' + (n <= 1 ? ' disabled' : '') + ' aria-label="한 문항 빼기">−</button><b>' + n + '</b><span>문항</span><button class="btn soft" type="button" data-cnt="' + (n + 1) + '"' + (n >= max ? ' disabled' : '') + ' aria-label="한 문항 더하기">+</button></div>' +
    '<div class="chips">' + quick.filter(q => q < max).concat([max]).map(q => '<button class="chip" type="button" data-cnt="' + q + '" aria-pressed="' + (q === n) + '">' + (q === max ? '전체 ' + q : q) + '</button>').join('') + '</div></div>'; };
document.addEventListener('click', e => { const b = e.target.closest('[data-cnt]'); if (!b || b.disabled || !T.onCount) return; T.onCount(+b.dataset.cnt); });

/* ⏭ 다음 문제: 타이머를 기다리지 않고 이 문제의 남은 시간(질문 읽기·준비·답변)을 모두 건너뛴다.
   페이지는 문제를 그릴 때 T.skipNow = false로 되돌린다 */
T.skipBtn = (label = '⏭ 다음 문제') => '<button class="btn soft" type="button" data-skip>' + esc(label) + '</button>';
document.addEventListener('click', e => { if (!e.target.closest('[data-skip]')) return; T.skipNow = true; if (T.onSkip) { const f = T.onSkip; T.onSkip = null; f(true); } if (T.curCd) { T.curCd.resume && T.curCd.isPaused() && T.curCd.resume(); T.curCd.finish(); } });
/* 실전 답변 상자: 처음부터 보이지만 가린 상태. 누를 때마다 가림 → 한국어 뜻만 → 정답 → 다시 가림 (사용자 요청) */
/* 실전 질문: 처음엔 병음만, 누르면 한글 발음과 한국어 뜻이 나온다(사용자 요청 2026-12-06). 한글 발음 숨김은 app.css의 details.qko 규칙. */
T.qKoHTML = ko => '<details class="qko"><summary>가 한글 발음·뜻 보기</summary><p class="small muted" style="margin:4px 0 0">' + ko + '</p></details>';
/* 실전 질문 소리(2026-12-08 사용자 요청): 휴대폰의 중국어 목소리(speechSynthesis)로 질문을 읽는다.
   소리만 먼저 → 1번 누르면 병음 → 한 번 더 누르면 한글 발음·뜻(T.qKoHTML). 중국어 목소리가 없거나 설정을 끄면 예전처럼 병음부터 보인다.
   중국어 목소리가 없을 때 그냥 읽게 두면 한국어 목소리가 한자를 한국식으로 읽어 버리므로 절대 읽지 않는다. */
T.zhVoice = () => { if (!('speechSynthesis' in window)) return null; const vs = speechSynthesis.getVoices().filter(v => /^(zh|cmn)/i.test(v.lang));
  return vs.find(v => /CN|Hans/i.test(v.lang)) || vs.find(v => !/HK|yue/i.test(v.lang)) || vs[0] || null; };
if ('speechSynthesis' in window) { speechSynthesis.getVoices(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', () => {}); }
T.voiceOn = () => settings.voice && !!T.zhVoice();
T.speakZh = (hz, rate = +settings.vrate || 1) => { const v = T.zhVoice(); if (!v || !hz) return false; speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(hz.replace(/[\/\s]/g, '')); u.voice = v; u.lang = v.lang; u.rate = rate; speechSynthesis.speak(u); return true; };
T.stopZh = () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); };
T.qVoiceHTML = (hz, sayH, koH) => {
  if (!T.voiceOn() || !hz) return sayH + T.qKoHTML(koH);
  return '<div class="qvoice" data-hz="' + esc(hz) + '"><div class="qv-btns"><button class="btn soft" type="button" data-qv="">🔊 다시 듣기</button><button class="btn soft" type="button" data-qv="slow">🐢 느리게</button></div>' +
    '<div class="qv-body" hidden>' + sayH + T.qKoHTML(koH) + '</div><button class="qv-show" type="button">👀 눌러서 병음 보기</button></div>'; };
/* 문제를 그린 뒤 부르면 바로 읽고, 다 읽을 때까지(또는 ⏭·그만하기) 기다린다. 소리가 없으면 false */
T.qVoicePlay = async (root, stop = () => false) => { const q = (root || document).querySelector('.qvoice'); if (!q || !T.speakZh(q.dataset.hz)) return false;
  const t0 = Date.now(); await new Promise(r => setTimeout(r, 300));
  while ((speechSynthesis.speaking || speechSynthesis.pending) && !T.skipNow && !stop() && Date.now() - t0 < 15000) await new Promise(r => setTimeout(r, 100));
  if (T.skipNow || stop()) T.stopZh(); else await new Promise(r => setTimeout(r, 400)); return true; };
document.addEventListener('click', e => {
  const b = e.target.closest('[data-qv]'); if (b) { const r = +settings.vrate || 1; T.speakZh(b.closest('.qvoice').dataset.hz, b.dataset.qv === 'slow' ? Math.max(.5, r * .7) : r); return; }
  const vr = e.target.closest('[data-vrate]'); if (vr) { settings.vrate = +vr.dataset.vrate; T.save('tsc-settings', settings);
    document.querySelectorAll('[data-vrate]').forEach(c => c.setAttribute('aria-pressed', String(+c.dataset.vrate === settings.vrate)));
    if (!T.speakZh('你好！我们开始吧。')) { const n = vr.closest('.vrate'); n && (n.querySelector('.vr-no').hidden = false); } return; }
  const s = e.target.closest('.qv-show'); if (s) { const q = s.closest('.qvoice'); q.querySelector('.qv-body').hidden = false; s.remove(); }
});
/* 문장 🔊 듣기(2026-12-14 사용자 요청 '학습에서도 질문·답변 재생'): T.sayHTML이 문장 묶음(.saywrap) 오른쪽 🔖 아래에 붙인다.
   소리용 한자 = 문장의 hz(1·3·4·5부분·문법·단어장), 2부분은 질문만 P2HZ. 누르면 읽고, 읽는 중에 다시 누르면 멈춤. 속도는 보기 설정의 듣기 속도(settings.vrate). */
T.hzOf = row => row.hz || (window.P2HZ && P2HZ[row.py]) || '';
T.svBtn = hz => 'speechSynthesis' in window ? '<span class="sv" role="button" tabindex="0" aria-label="소리 듣기" data-sv="' + esc(hz) + '">🔊</span>' : '';
let svOn = null;
const svPlay = b => { const was = svOn; if (svOn) { svOn.classList.remove('on'); svOn = null; } T.stopZh(); if (was === b) return;
  const v = T.zhVoice(); if (!v) { T.toast('이 휴대폰에서 중국어 목소리를 찾지 못했어요. 설정 → 텍스트 음성 변환에서 중국어 음성 데이터를 받아 주세요.'); return; }
  const u = new SpeechSynthesisUtterance(b.dataset.sv.replace(/[\/\s]/g, '')); u.voice = v; u.lang = v.lang; u.rate = +settings.vrate || 1;
  u.onend = u.onerror = () => { b.classList.remove('on'); if (svOn === b) svOn = null; }; b.classList.add('on'); svOn = b; speechSynthesis.speak(u); };
document.addEventListener('click', e => { const b = e.target.closest('.sv[data-sv]'); if (!b) return; e.preventDefault(); e.stopPropagation(); svPlay(b); }, true);
document.addEventListener('keydown', e => { const b = e.target.closest && e.target.closest('.sv[data-sv]'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); svPlay(b); } });
/* 실전 질문 듣기 속도 (2026-12-08 사용자 요청): 실전 시작 화면에서 고르고, 누르면 그 속도로 한 번 들려줌. settings.vrate */
T.VRATES = [[0.6, '아주 느리게'], [0.8, '느리게'], [1, '보통'], [1.2, '빠르게']];
T.rateHTML = () => settings.voice ? '<div class="vrate"><p class="small muted" style="margin:12px 0 4px">🔊 질문 듣기 속도 (누르면 들려줘요)</p><div class="row" style="gap:6px;flex-wrap:wrap">' +
  T.VRATES.map(([r, l]) => '<button class="chip" type="button" data-vrate="' + r + '" aria-pressed="' + (r === (+settings.vrate || 1)) + '">' + l + ' <span class="n">' + r + '배</span></button>').join('') +
  '</div><p class="small muted vr-no" hidden style="margin:4px 0 0">이 기기에서 중국어 목소리를 찾지 못했어요. 소리 없이 병음으로 풀어요.</p></div>' : '';
/* 실전 문제 고르기: 표시 상태(✓ 맞춘 것 · ✗ 틀린 것 · ○ 안 푼 것) 복수 선택 (2026-12-08 사용자 요청) */
T.ST = [['done', '✓ 맞춘 것'], ['wrong', '✗ 틀린 것'], ['none', '○ 안 푼 것']];
T.stOf = (part, id) => T.markState(part, id) || 'none';
T.stHTML = (sel, counts) => '<div class="msel st3">' + T.ST.map(([k, l]) => '<button type="button" class="msel-b" data-st="' + k + '" aria-pressed="' + sel.includes(k) + '"><span class="msel-c" aria-hidden="true">' + (sel.includes(k) ? '✓' : '') + '</span>' + l + ' <span class="muted" style="margin-left:auto">' + counts[k] + '</span></button>').join('') + '</div>';
T.stToggle = (sel, k) => sel.includes(k) ? sel.filter(x => x !== k) : [...sel, k];
T.examAnswerHTML = (inner, label = '모범 답변', keys, after) => { const hasKo = inner.includes('class="ko"'), ks = keys || [];
  return '<div class="exam-ans"><p class="small muted exam-ans-h' + (ks.length ? ' akrow' : '') + '"><span>👀 ' + esc(label) + ' · 누를 때마다 ' + (hasKo ? '뜻 → 정답 → 가리기' : '정답 → 가리기') + '</span>' + ks.map(k => T.akey(k)).join('') + '</p>' +
    '<div class="reveal cyc" data-cyc="0"' + (hasKo ? ' data-ko="1"' : '') + ' role="button" tabindex="0">' + inner + '<div class="hintbox" aria-live="polite"></div><button class="cover" type="button">👀 눌러서 ' + (hasKo ? '한국어 뜻 보기' : '정답 보기') + '</button></div>' + (after ? '<div class="exam-tip">' + after + '</div>' : '') + '</div>'; };
const cycStep = rv => { const st = +rv.dataset.cyc || 0, next = st === 0 ? (rv.dataset.ko ? 1 : 2) : st === 1 ? 2 : 0;
  rv.dataset.cyc = next; rv.classList.remove('open', 'hinted');
  if (next === 1) showKo(rv); else if (next === 2) rv.classList.add('open');
  const c = rv.querySelector(':scope > .cover'); if (c) c.textContent = next === 1 ? '👀 눌러서 정답 보기' : '👀 눌러서 ' + (rv.dataset.ko ? '한국어 뜻 보기' : '정답 보기');
  T.onCyc && T.onCyc(rv, next); };
document.addEventListener('click', e => { const rv = e.target.closest('.reveal.cyc'); if (!rv) return;
  if (rv.classList.contains('open') && e.target.closest('.tw, .bm, a')) return;
  e.stopPropagation(); e.preventDefault(); cycStep(rv); }, true);
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.reveal.cyc')) { e.preventDefault(); cycStep(e.target); } });
/* 타이머 없이 풀 때: ⏭ 다음 문제를 누를 때까지 기다린다 */
T.waitNext = () => new Promise(r => { T.onSkip = r; });

/* ---------- 팁 상자: 문장마다 한 줄, 'A = 뜻'은 A를 굵게, 교재 표기 메모는 맨 아래 작게 ---------- */
const TIP_PY = /([A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü'][A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü'…]*(?:\s+(?:[a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü'…]+|\+|…))*)/g;
const tipPy = t => esc(t).replace(TIP_PY, m => /[a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]{2,}|^[A-Z]$/.test(m) && !/^(TIP|TSC|HSK|A|B|C)$/.test(m) ? '<b class="tp">' + m + '</b>' : m);
T.tipHTML = (text, opt = {}) => {
  if (!text) return '';
  /* 마침표 뒤에서 나누고, ?·!는 한국어 문장 끝이거나 이미 'A = 뜻'이 나온 뒤에만 나눈다('= 뜻'·'→' 앞에서는 안 나눔) */
  const cut = [], src = String(text); let st = 0;
  src.replace(/([.!?。])\s+(?=\S)/g, (m, ch, i) => { const seg = src.slice(st, i + 1), nx = src.slice(i + m.length);
    if (/^[=→—]/.test(nx)) return m;
    if (ch === '.' || ch === '。' || /[가-힣][’']?[?!]$/.test(seg) || / = /.test(seg)) { cut.push(seg); st = i + m.length; } return m; });
  cut.push(src.slice(st));
  let items = cut.map(x => x.trim()).filter(Boolean);
  if (opt.sep) items = items.flatMap(x => x.split(opt.sep)).map(x => x.trim()).filter(Boolean);
  const isFix = x => /^교재(:|는|에는)/.test(x), fix = items.filter(isFix), main = items.filter(x => !isFix(x));
  const bm = x => opt.noBm ? '' : T.bmBtn({k: 't', h: (opt.icon || '💡') + ' ' + (opt.label || 'TIP'), x});
  const row = x => { const m = x.match(/^(.{1,60}?)\s=\s(.+)$/);
    const pre = m && m[1].includes(': ') ? m[1].slice(0, m[1].lastIndexOf(': ') + 1) + ' ' : '', key = m ? m[1].slice(pre ? pre.length - 1 : 0) : '';
    return '<li>' + (m ? (pre ? tipPy(pre) : '') + '<span class="tk">' + tipPy(key.trim()) + '</span><span class="te">=</span><span class="tv">' + tipPy(m[2].replace(/^‘(.*)’\.?$/, '$1').replace(/^‘(.*?)’(.*)$/, '$1$2')) + '</span>' : tipPy(x)) + bm(x) + '</li>'; };
  return '<div class="tip2' + (opt.cls ? ' ' + opt.cls : '') + '"><div class="tip2-h">' + (opt.head != null ? opt.head : (opt.icon || '💡') + ' ' + esc(opt.label || 'TIP')) + '</div><ul>' + main.map(row).join('') + '</ul>' +
    (fix.length ? '<p class="tip2-fix">✏️ ' + fix.map(esc).join(' ') + '</p>' : '') + '</div>';
};

/* ---------- 토스트 ---------- */
T.toast = msg => {
  let t = T.$('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
  t.textContent = msg; t.classList.add('show'); clearTimeout(T._tt); T._tt = setTimeout(() => t.classList.remove('show'), 1800);
};

/* ---------- 답변 키(모범 답변 커스터마이징용, 2026-12-17) ---------- */
T.akey = key => '<button type="button" class="akey" data-akey="' + key + '" title="눌러서 복사" aria-label="답변 키 ' + key + ' 복사">#' + key + '</button>';
const copyText = t => { if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t);
  const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.append(a); a.select();
  try { document.execCommand('copy'); } finally { a.remove(); } return Promise.resolve(); };
document.addEventListener('click', e => { const b = e.target.closest('[data-akey]'); if (!b) return; e.preventDefault(); e.stopPropagation();
  copyText('#' + b.dataset.akey).then(() => T.toast('복사했어요: #' + b.dataset.akey), () => T.toast('복사가 안 돼요: #' + b.dataset.akey)); }, true);

/* ---------- 아이콘 ---------- */
const I = T.icon = {
  search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
  home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg>',
  gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>',
  play:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13"/></svg>',
  x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  info:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
  check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>',
};
T.speakBtn = () => '';
T.markBtns = (part, id) => { const st = T.markState(part, id);
  return '<span class="marks" data-part="' + esc(part) + '" data-mid="' + esc(id) + '">' +
    '<button class="mark ok" type="button" data-mark="done" aria-pressed="' + (st === 'done') + '" aria-label="외웠어요" title="외웠어요">' + I.check + '</button>' +
    '<button class="mark no" type="button" data-mark="wrong" aria-pressed="' + (st === 'wrong') + '" aria-label="틀렸어요" title="틀렸어요">' + I.x + '</button></span>'; };
/* 넘기는 카드·퀴즈용 큰 아이콘 버튼 */
T.judgeBtns = () => '<div class="row" style="justify-content:center;gap:14px"><button class="judge no" type="button" id="no" aria-label="틀렸어요" title="틀렸어요">' + I.x + '</button><button class="judge ok" type="button" id="yes" aria-label="외웠어요" title="외웠어요">' + I.check + '</button></div>';
T.onMark = null;
/* ✗ 틀린 것만 보기 버튼 */
T.wrongToggle = (on, n) => '<button class="chip" type="button" data-wrongonly aria-pressed="' + !!on + '">✗ 틀린 것만<span class="n">' + n + '</span></button>';
T.emptyWrong = '<div class="card empty">틀렸다고 표시한 것이 없어요 🎉<br><span class="small">카드의 ✗ 버튼을 누르면 여기에 모여요.</span></div>';
document.addEventListener('click', e => {
  const b = e.target.closest('[data-mark]'); if (!b) return;
  e.stopPropagation();
  const wrap = b.closest('.marks'), part = wrap.dataset.part, id = wrap.dataset.mid;
  const v = T.markState(part, id) === b.dataset.mark ? '' : b.dataset.mark;
  T.setMark(part, id, v);
  const host = wrap.closest('.vrow, .card, .word-wrap');
  if (host) { host.classList.toggle('done', v === 'done'); host.classList.toggle('wrong', v === 'wrong'); }
  wrap.outerHTML = T.markBtns(part, id);
  T.onMark && T.onMark(part, id, v);
}, true);

/* ---------- 사이트 검색: 한국어 뜻 또는 병음(성조 없이도)으로 단어·문법·문장 찾기 (자료 assets/search.js는 처음 열 때 불러온다) ---------- */
const pyNorm = s => String(s || '').replace(/\s*\([^)]*\)/g, '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/ü|v/g, 'u').replace(/[^a-z]/g, '');
const koNorm = s => String(s || '').replace(/\s+/g, '');
let searchIdx = null;
const loadSearch = () => new Promise(res => {
  if (searchIdx) return res(searchIdx);
  if (window.TSC_SEARCH) { searchIdx = window.TSC_SEARCH.map(r => ({k: r[0], py: r[1], ko: r[2], src: r[3], href: r[4], loc: r[5] || '', np: pyNorm(r[1]), nk: koNorm(r[2]), nt: koNorm(r[1]), ng: r[0] === 'g' ? pyNorm(r[1] + ' ' + r[2]) : ''})); return res(searchIdx); }
  const sc = document.createElement('script'); sc.src = SITE + 'assets/search.js'; sc.onload = () => { window.TSC_SEARCH = window.TSC_SEARCH || []; loadSearch().then(res); }; sc.onerror = () => res([]); document.head.append(sc);
});
const KIND = {w: '단어', g: '문법', s: '문장'};
const RECENT_KEY = 'tsc-search-recent';
const searchRun = q => {
  const hasKo = /[가-힣]/.test(q), nq = hasKo ? koNorm(q) : pyNorm(q);
  if (!nq || (!hasKo && nq.length < 2)) return null;
  const hits = {w: [], g: [], s: []};
  searchIdx.forEach(r => {
    let score = -1;
    if (hasKo) { if (r.nk === nq) score = 0; else if (r.nk.startsWith(nq)) score = 1; else if (r.nk.includes(nq) || (r.k === 'g' && r.nt.includes(nq))) score = 2; }
    else { if (r.np === nq) score = 0; else if (r.np.startsWith(nq)) score = 1; else if (r.np.includes(nq) || (r.ng && r.ng.includes(nq))) score = 2; }
    if (score >= 0) hits[r.k].push([score, r.np.length, r]);
  });
  Object.values(hits).forEach(a => a.sort((x, y) => x[0] - y[0] || x[1] - y[1]));
  hits.q = q; hits.hasKo = hasKo; hits.nq = nq;
  return hits;
};
/* 찾은 말 칠하기: 한국어는 글자 그대로(띄어쓰기 무시), 병음은 성조 없이 맞는 단어들 */
const markKo = (txt, nq) => { if (!nq) return esc(txt);
  const map = []; let flat = ''; [...txt].forEach((ch, i) => { if (!/\s/.test(ch)) { map.push(i); flat += ch; } });
  const at = flat.indexOf(nq); if (at < 0) return esc(txt);
  const s0 = map[at], s1 = map[at + nq.length - 1] + 1, chars = [...txt];
  return esc(chars.slice(0, s0).join('')) + '<mark>' + esc(chars.slice(s0, s1).join('')) + '</mark>' + esc(chars.slice(s1).join('')); };
const markPy = (txt, nq) => { const ws = txt.split(' '), ns = ws.map(pyNorm);
  for (let i = 0; i < ws.length; i++) { let acc = ''; for (let j = i; j < ws.length; j++) { acc += ns[j]; const at = acc.indexOf(nq); if (at >= 0) { if (at >= ns[i].length && ns[i]) break;
    return esc(ws.slice(0, i).join(' ')) + (i ? ' ' : '') + '<mark>' + esc(ws.slice(i, j + 1).join(' ')) + '</mark>' + (j + 1 < ws.length ? ' ' : '') + esc(ws.slice(j + 1).join(' ')); } } }
  return esc(txt); };
const findHref = r => SITE + r.href + (r.loc ? '#find=' + encodeURIComponent(r.loc) + '&k=' + r.k + '&py=' + encodeURIComponent(r.py) : '');
const searchItem = (r, h) => { const py = r.k === 'g' ? r.py : r.py.replace(/ \/ /g, ' ');
  return '<a class="sr-i" href="' + esc(findHref(r)) + '"><div class="sr-py">' + (h && !h.hasKo ? markPy(py, h.nq) : esc(py)) + '</div><div class="sr-ko">' + (h && h.hasKo ? markKo(r.ko, h.nq) : esc(r.ko)) + '</div>' +
    '<div class="sr-src"><span>📍 ' + esc(r.src) + '</span><span class="sr-go">' + (r.loc ? '그 자리로 ›' : '열기 ›') + '</span></div></a>'; };
const recentAll = () => T.load(RECENT_KEY, []);
const recentAdd = q => { q = q.trim(); if (q.length < 2) return; T.save(RECENT_KEY, [q, ...recentAll().filter(x => x !== q)].slice(0, 8)); };
const searchIntro = () => { const rc = recentAll();
  return (rc.length ? '<div class="sr-h">최근 검색 <button class="sr-clear" type="button" data-rclear>지우기</button></div><div class="chips sr-recent">' + rc.map(q => '<button class="chip" type="button" data-rq="' + esc(q) + '">' + esc(q) + '</button>').join('') + '</div>' : '') +
    '<p class="small muted">한국어 뜻(예: 병원, ~해 본 적)이나 병음(성조 없이: shuo de, meiyou)으로 찾아요. 결과를 누르면 그 페이지의 <b>그 문장·단어 자리</b>로 바로 가요.</p>'; };
const openSearch = () => {
  let sh = document.getElementById('searchsheet');
  if (!sh) {
    sh = document.createElement('div'); sh.id = 'searchsheet'; sh.className = 'sheet search-sheet'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-label', '검색');
    sh.innerHTML = '<div class="panel"><div class="row" style="gap:8px"><div class="sq-wrap"><input type="search" id="sq" class="sq" placeholder="한국어 뜻 또는 병음 (예: 하지만, danshi)" autocomplete="off" enterkeyhint="search"><button class="sq-x" type="button" data-sqx aria-label="검색어 지우기" hidden>✕</button></div><button class="btn ghost" type="button" data-close>닫기</button></div><div id="skind" class="chips sr-kind" hidden></div><div id="sres" class="sres"></div></div>';
    document.body.append(sh);
    const inp = sh.querySelector('#sq'), box = sh.querySelector('#sres'), kbox = sh.querySelector('#skind');
    sh._kind = 'all';
    const draw = () => {
      const hits = sh._hits, q = inp.value.trim(); sh.querySelector('[data-sqx]').hidden = !q;
      if (!q) { kbox.hidden = true; box.innerHTML = searchIntro(); return; }
      if (!hits) { kbox.hidden = true; box.innerHTML = '<p class="small muted">조금 더 입력해 주세요.</p>'; return; }
      const n = ['w', 'g', 's'].reduce((a, k) => a + hits[k].length, 0);
      kbox.hidden = !n;
      kbox.innerHTML = [['all', '전체', n], ...['w', 'g', 's'].map(k => [k, KIND[k], hits[k].length])].filter(x => x[2] || x[0] === 'all').map(([k, l, c]) => '<button class="chip" type="button" data-kind="' + k + '" aria-pressed="' + (sh._kind === k) + '">' + l + '<span class="n">' + c + '</span></button>').join('');
      const ks = sh._kind === 'all' ? ['w', 'g', 's'] : [sh._kind], lim = sh._kind === 'all' ? 30 : 60;
      box.innerHTML = !n ? '<p class="small muted">찾은 것이 없어요. 병음은 성조 없이(예: xihuan), 뜻은 짧게(예: 좋아하다) 넣어 보세요.</p>' :
        ks.filter(k => hits[k].length).map(k => '<div class="sr-h">' + KIND[k] + ' <span class="muted">' + hits[k].length + '</span></div>' + hits[k].slice(0, lim).map(x => searchItem(x[2], hits)).join('') + (hits[k].length > lim ? '<button class="btn soft" type="button" data-more="' + k + '" data-from="' + lim + '" style="width:100%;margin-top:6px">' + KIND[k] + ' 더 보기 (' + (hits[k].length - lim) + ')</button>' : '')).join('');
    };
    sh._draw = draw;
    const run = async () => { const q = inp.value.trim(); try { sessionStorage.setItem('tsc-search-q', q); } catch (e) {}
      if (!q) { sh._hits = null; draw(); return; }
      await loadSearch(); sh._hits = searchRun(q); sh._kind = 'all'; draw(); };
    sh.addEventListener('click', e => {
      if (e.target === sh || e.target.closest('[data-close]')) { sh.classList.remove('open'); return; }
      const more = e.target.closest('[data-more]'); if (more) { const k = more.dataset.more; more.outerHTML = (sh._hits[k] || []).slice(+more.dataset.from).map(x => searchItem(x[2], sh._hits)).join(''); return; }
      const kd = e.target.closest('[data-kind]'); if (kd) { sh._kind = kd.dataset.kind; draw(); return; }
      const rq = e.target.closest('[data-rq]'); if (rq) { inp.value = rq.dataset.rq; run(); return; }
      if (e.target.closest('[data-rclear]')) { T.save(RECENT_KEY, []); draw(); return; }
      if (e.target.closest('[data-sqx]')) { inp.value = ''; run(); inp.focus(); return; }
      const a = e.target.closest('a.sr-i'); if (a) { recentAdd(inp.value); sh.classList.remove('open');
        /* 같은 페이지면 새로 불러오지 않고 그 자리로 */
        const u = new URL(a.href, location.href); if (u.pathname === location.pathname && u.hash.startsWith('#find=')) { e.preventDefault(); if (location.hash === u.hash) T.findRun(); else location.hash = u.hash; } }
    });
    let t = 0;
    inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(run, 150); });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); recentAdd(inp.value); const a = box.querySelector('a.sr-i'); if (a) a.click(); } });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') sh.classList.remove('open'); });
    let last = ''; try { last = sessionStorage.getItem('tsc-search-q') || ''; } catch (e) {}
    inp.value = last; if (last) run(); else draw();
  }
  sh.classList.add('open'); loadSearch();
  setTimeout(() => { const i = sh.querySelector('#sq'); i.focus(); i.select(); }, 50);
};

/* ---------- 검색 결과 바로 가기 (2026-12-11): 주소 #find=<자리>&k=<w|g|s>&py=<병음>
   페이지가 T.onFind(자리)로 그 탭·단원을 열면, 여기서 같은 병음의 문장·단어를 찾아 펼치고 스크롤 + 잠깐 표시 ---------- */
T.onFind = null;
const findParse = () => { const m = location.hash.match(/^#find=([^&]*)&k=(\w)&py=(.*)$/); if (!m) return null;
  try { return {loc: decodeURIComponent(m[1]), k: m[2], py: decodeURIComponent(m[3])}; } catch (e) { return null; } };
const findTarget = (f, el) => {
  const view = document.getElementById('view') || document.body, roots = el ? [el, view] : [view];
  const want = pyNorm(f.py);
  for (const root of roots) {
    if (f.k === 'w') {
      if (root === el && !root.matches('#view')) return el;
      const c = [...root.querySelectorAll('[data-w]')].find(x => { try { return pyNorm(JSON.parse(x.dataset.w).py) === want; } catch (e) { return false; } });
      if (c) return c.closest('.vrow, .word, .card') || c;
    } else if (f.k === 'g') {
      if (root === el && !root.matches('#view')) return el;
      const c = [...root.querySelectorAll('.card')].find(x => { const l = x.querySelector('.card-head .label'); return l && l.textContent.trim() === f.py.trim(); });
      if (c) return c;
    } else {
      /* 여러 문장 답변은 .saywrap 하나에 .say 여러 개 → 묶어서 비교. 같으면 그것, 아니면 찾는 문장을 품은 것, 아니면 찾는 문장에 가장 길게 들어가는 것 */
      const units = [...new Set([...root.querySelectorAll('.say')].filter(x => x.querySelector('.line.py')).map(x => x.closest('.saywrap') || x))]
        .map(u => [u, pyNorm([...(u.matches('.say') ? [u] : u.querySelectorAll('.say'))].flatMap(x => [...x.querySelectorAll('.line.py')]).map(l => l.textContent).join(' '))]);
      let c = units.find(([, n]) => n === want) || units.filter(([, n]) => n && n.includes(want)).sort((x, y) => x[1].length - y[1].length)[0]
        || units.filter(([, n]) => n.length > 6 && want.includes(n)).sort((x, y) => y[1].length - x[1].length)[0];
      if (c) return c[0];
    }
  }
  return el || null;
};
const showTarget = t => {
  for (let a = t; a && a !== document.body; a = a.parentElement) {
    if (a.tagName === 'DETAILS') a.open = true;
    if (a.hidden) { a.hidden = false; const row = a.closest('.vrow'), xb = row && row.querySelector('[data-ex]'); if (xb) xb.setAttribute('aria-expanded', 'true'); }
    if (a.classList.contains('reveal') && !a.classList.contains('cyc')) a.classList.add('open');
    if (a.classList.contains('card') && a.classList.contains('folded')) { const h = a.querySelector(':scope > .card-head'); h && h.click(); }
  }
  requestAnimationFrame(() => { scrollTo({top: Math.max(0, t.getBoundingClientRect().top + scrollY - T.topOff() - 16)});
    t.classList.remove('find-hit'); void t.offsetWidth; t.classList.add('find-hit'); setTimeout(() => t.classList.remove('find-hit'), 2600); });
};
T.findRun = () => {
  const f = findParse(); if (!f) return false;
  history.replaceState(history.state, '', location.pathname + location.search);
  const sh = document.getElementById('searchsheet'); if (sh) sh.classList.remove('open');
  if (!T.onFind) return false;
  let el = null; try { el = T.onFind(f.loc, f) || null; } catch (e) { console.error(e); }
  setTimeout(() => { const t = findTarget(f, el); T._findLast = t; if (t) showTarget(t); else T.toast && T.toast('그 자리를 찾지 못했어요. 이 페이지에서 찾아 보세요.'); }, 120);
  return true;
};
addEventListener('hashchange', () => { if (location.hash.startsWith('#find=')) T.findRun(); });
document.addEventListener('DOMContentLoaded', () => setTimeout(() => T.findRun(), 30));

/* ---------- 🔖 책갈피(내 모음): 단어(w)·패턴(p)·문장(s)을 표시해 첫 화면 '내 모음'에서 모아 본다. 저장 tsc-bm ---------- */
const BM_KEY = 'tsc-bm';
T.bmAll = () => T.load(BM_KEY, {});
const bmId = it => it.k === 's' ? 's:' + it.py : it.k === 'w' ? 'w:' + it.py + '|' + it.ko : it.k === 'q' ? 'q:' + it.qid
  : it.k === 't' ? 't:' + it.h + '|' + (it.x || '') + '|' + (it.w || []).map(a => a[0]).join(',') : 'p:' + it.t + '|' + (it.f || '');
/* 문항 통째 담기(2026-12-09 사용자 요청): 질문·답변·더 길게·팁을 함께. 문장은 말풍선용 wl까지 */
T.bmRow = r => r ? {py: r.py, hg: r.hg || '', tones: r.tones || null, ko: r.ko, wl: r.wl || undefined} : null;
T.qBm = o => T.bmBtn({k: 'q', qid: o.qid, t: o.t, u: o.u || '', q: T.bmRow(o.q), a: (o.a || []).map(T.bmRow), more: (o.more || []).map(T.bmRow), my: (o.my || []).map(T.bmRow), lab: o.lab || null, tips: (o.tips || []).filter(t => t && t[1]), star: o.star ? 1 : 0});
const BM_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4.5L6 21z"/></svg>';
T.bmBtn = it => { const id = bmId(it), on = !!T.bmAll()[id];
  return '<span class="bm" role="button" tabindex="0" aria-label="내 모음에 담기" aria-pressed="' + on + '" data-bmid="' + esc(id) + '" data-bm="' + esc(JSON.stringify(it)) + '">' + BM_SVG + '</span>'; };
const bmWhere = () => { const tt = document.querySelector('.topbar .title'), tab = document.querySelector('#tabs [aria-selected="true"]');
  const title = tt ? tt.lastChild.textContent.trim() : document.title;
  return title + (tab ? ' · ' + tab.lastChild.textContent.trim() : ''); };
const bmHref = () => { const here = location.href.split(/[?#]/)[0]; return SITE && here.startsWith(SITE) ? here.slice(SITE.length).replace(/index\.html$/, '') : ''; };
document.addEventListener('click', e => {
  const b = e.target.closest('.bm[data-bmid]'); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  const all = T.bmAll(), id = b.dataset.bmid;
  if (all[id]) delete all[id];
  else { const it = JSON.parse(b.dataset.bm);
    if (it.k === 't' && !it.c) { const c = b.closest('.card'), l = c && c.querySelector('.card-head .label'); if (l && l.textContent.trim()) it.c = l.textContent.trim(); }
    all[id] = Object.assign(it, {src: it.src || bmWhere(), href: it.href ?? bmHref(), at: Date.now()}); }
  T.save(BM_KEY, all);
  T.$$('.bm[data-bmid]').forEach(x => { if (x.dataset.bmid === id) x.setAttribute('aria-pressed', String(!!all[id])); });
  T.toast && T.toast(all[id] ? '🔖 내 모음에 담았어요' : '내 모음에서 뺐어요');
  T.onBm && T.onBm();
}, true);
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.bm[data-bmid]')) { e.preventDefault(); e.target.click(); } });

/* ---------- 예문 속 핵심어(공식에 나온 병음 단어)를 색으로: 문법·표현·패턴 카드 ---------- */
const KEY_SUFFIX = ['guo', 'le', 'men'];
const KEY_STOP = ['wǒ', 'nǐ', 'tā', 'wǒmen', 'nǐmen', 'tāmen'];
T.keysOf = (f, stop) => [...new Set(((f || '').match(/[a-zāáǎàēéěèīíǐìōóǒòūúǔùǚü']{2,}/gi) || []).map(x => x.toLowerCase()))].filter(k => !(stop && KEY_STOP.includes(k)));
T.markKeys = root => (root || document).querySelectorAll('[data-keys]').forEach(c => {
  const keys = (c.dataset.keys || '').split(' ').filter(Boolean); if (!keys.length) return;
  c.querySelectorAll('.say .py .tw').forEach(t => {
    const w = t.textContent.toLowerCase().replace(/\s*\([^)]*\)/g, '').replace(/[,.?!]/g, '').trim();
    if (keys.includes(w) || w.split(' ').some(x => keys.includes(x)) || keys.some(k => KEY_SUFFIX.includes(k) && w.length > k.length && w.endsWith(k))) t.classList.add('gkey');
  });
});

/* ---------- 상단 바 + 설정 시트 ---------- */
T.topbar = ({title, sub, home = '../', reset}) => {
  const bar = document.createElement('header');
  bar.className = 'topbar';
  bar.innerHTML = '<div class="wrap">' + (home ? '<a class="icon-btn" href="' + home + '" aria-label="처음 화면">' + I.home + '</a>' : '') +
    '<div class="title">' + (sub ? '<small>' + esc(sub) + '</small>' : '') + esc(title) + '</div>' +
    '<button class="icon-btn" type="button" id="open-search" aria-label="검색">' + I.search + '</button><button class="icon-btn" type="button" id="open-settings" aria-label="보기 설정">' + I.gear + '</button></div>';
  document.body.prepend(bar);
  const sheet = document.createElement('div');
  sheet.className = 'sheet set-sheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', '보기 설정');
  const tg = (k, label, hint) => '<label class="toggle"><span>' + label + (hint ? '<br><span class="small muted">' + hint + '</span>' : '') + '</span><input type="checkbox" data-set="' + k + '"' + (settings[k] ? ' checked' : '') + '></label>';
  const sec = t => '<div class="set-h">' + t + '</div>';
  const pos = [['posV', 'v', '동사', 'qù · chī'], ['posA', 'a', '형용사', 'hǎo · máng'], ['posN', 'n', '명사', 'gōngsī · shū'], ['posF', 'f', '기능어', 'le · de · hěn'], ['posE', 'e', '통째 표현 (인사·맞장구)', 'méi wèntí · bù hǎoyìsi']];
  sheet.innerHTML = '<div class="panel"><div class="set-top"><h3>보기 설정</h3><button class="btn ghost" type="button" data-close>닫기</button></div>' +
    sec('공부 방식') + tg('cover', '답을 가리고 시작', '먼저 말해 본 뒤 눌러서 확인해요.') +
    (T.VOICE ? tg('voice', '실전 질문 소리로 듣기', '휴대폰의 중국어 목소리로 질문을 읽어요. 소리 → 눌러서 병음 → 한 번 더 누르면 뜻. 중국어 목소리가 없으면 소리 없이 병음부터 보여요.') : '') +
    ('speechSynthesis' in window ? '<div class="vrate set-rate"><div class="small" style="margin:8px 0 4px">🔊 듣기 속도 <span class="muted">문장 옆 🔊·실전 질문 소리</span></div><div class="row" style="gap:6px;flex-wrap:wrap">' +
      T.VRATES.map(([r, l]) => '<button class="chip" type="button" data-vrate="' + r + '" aria-pressed="' + (r === (+settings.vrate || 1)) + '">' + l + '</button>').join('') +
      '</div><p class="small muted vr-no" hidden style="margin:4px 0 0">이 기기에서 중국어 목소리를 찾지 못했어요.</p></div>' : '') +
    sec('보이는 글자') + tg('py', '병음 보기') + tg('hg', '한글 발음 보기', '위의 선이 성조: ─1성 ／2성 ⌄3성 ＼4성') +
    tg('pitch', '성조 높낮이 표시', '한글 크기·높이로 성조 표시 (4성 크게·3성 작게)') + tg('brk', '끊어 읽기 표시', '/ 에서 잠깐 쉬어 읽어요.') +
    sec('병음 단어 색 <span class="muted">종류마다 켜고 끄기</span>') +
    '<div class="pos-grid">' + pos.map(([k, c, l, ex]) => '<label class="pos-chip p-' + c + '"><input type="checkbox" data-set="' + k + '"' + (settings[k] ? ' checked' : '') + '><span><b>' + l + '</b><small>' + ex + '</small></span></label>').join('') + '</div>' +
    '<p class="set-note">기능어 = 문법 역할을 하는 짧은 말·부사·접속사. 대명사·숫자·세는 말은 색이 없어요.</p>' +
    tg('pat', '패턴 형광펜', '배운 틀(yǐjīng … le, yīnwèi … suǒyǐ 등)이 나오면 노란 형광펜. 누르면 뜻이 나와요.') +
    (T.JJ ? tg('jj', '직독직해 보기', '병음을 뜻 덩어리로 나누고 아래에 한국어 뜻을 중국어 순서대로 보여 줘요. (꾸밈 화살표는 이때 안 보여요)') : '') +
    (T.MODS ? tg('mod', '꾸밈 관계 표시', '꾸미는 말 위에 선 + 꾸밈받는 말을 가리키는 화살표. 점선 상자는 문장 전체를 꾸미는 말(때·조건·들은 말).') : '') +
    (reset ? sec('체크 표시 초기화') + '<p class="set-note" style="margin-top:0">✓ 외웠어요 · ✗ 틀렸어요 표시를 모두 지워요. 지운 뒤에는 되돌릴 수 없어요.</p><div class="row set-reset" style="gap:6px;flex-wrap:wrap">' +
      reset.map(([k, l]) => '<button class="btn ghost" style="border:1px solid var(--line-strong)" type="button" data-reset="' + esc(k) + '" data-label="' + esc(l) + '">↺ ' + esc(l) + ' <small class="muted" data-rc="' + esc(k) + '"></small></button>').join('') + '</div>' : '') +
    sec('화면 테마') + '<div class="seg set-seg" data-theme-seg>' + [['auto','자동'],['light','밝게'],['dark','어둡게']].map(([v, l]) => '<button type="button" data-v="' + v + '" aria-pressed="' + (settings.theme === v) + '">' + l + '</button>').join('') + '</div>' +
    '</div>';
  document.body.append(sheet);
  /* 체크 표시 개수: 시트를 열 때마다 새로 셈 (2026-12-15 사용자 요청 '체크 표시 초기화') */
  const rcount = () => T.$$('[data-rc]', sheet).forEach(e => { const k = e.dataset.rc; e.textContent = '✓' + T.progress(k).count() + ' ✗' + T.progress(k + '-x').count(); });
  const open = () => { rcount(); sheet.classList.add('open'); }, close = () => sheet.classList.remove('open');
  T.$('#open-settings').onclick = open;
  T.$('#open-search').onclick = openSearch;
  sheet.addEventListener('click', e => {
    if (e.target === sheet || e.target.closest('[data-close]')) close();
    const tb = e.target.closest('[data-theme-seg] button');
    const rb = e.target.closest('[data-reset]');
    if (rb) { const k = rb.dataset.reset;
      if (!confirm(rb.dataset.label + '의 ✓·✗ 표시를 모두 지울까요?\n지운 뒤에는 되돌릴 수 없어요.')) return;
      [k, k + '-x'].forEach(x => { try { localStorage.removeItem('tsc-progress-' + x); } catch (er) {} delete PROG[x]; });
      location.reload(); return; }
    if (tb) { T.setSetting('theme', tb.dataset.v); T.$$('[data-theme-seg] button', sheet).forEach(b => b.setAttribute('aria-pressed', b === tb)); }
  });
  sheet.addEventListener('change', e => { const k = e.target.dataset.set; if (k) T.setSetting(k, e.target.checked); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  T.applySettings();
};

/* ---------- 탭 ---------- */
T.tabs = (el, items, current, onPick) => {
  el.setAttribute('role', 'tablist');
  el.innerHTML = items.map(([id, label, icon], i) => '<button type="button" role="tab" data-id="' + id + '" aria-selected="' + (id === current) + '"><span class="ti" aria-hidden="true">' + (icon || '') + '</span>' + esc(label) + '</button>').join('');
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; T.$$('button', el).forEach(x => x.setAttribute('aria-selected', x === b)); onPick(b.dataset.id); };
};
document.addEventListener('click', e => { const h = e.target.closest('.hero p'); if (h) h.parentElement.classList.toggle('open'); });
/* ---------- 이전·다음 단원 떠 있는 버튼 ---------- */
/* 페이지에서 T.chapnav = {탭id: '단원 버튼 속성'}을 정하면, 그 탭에서 단원 버튼(.chips)을 읽어 화면 아래에 ‹ 이전 · 다음 › 버튼을 띄운다 */
T.chapnav = null;
const chipLabel = b => { const c = b.cloneNode(true); c.querySelector('.n') && c.querySelector('.n').remove(); return c.textContent.trim(); };
let navTick = 0;
const updateChapnav = () => {
  navTick = 0;
  const tab = document.querySelector('#tabs [aria-selected="true"]'), attr = T.chapnav && tab && T.chapnav[tab.dataset.id];
  let el = document.getElementById('chapnav');
  const chips = attr ? [...document.querySelectorAll('#view .chips [' + attr + ']')].filter(b => !['all'].includes(b.getAttribute(attr))) : [];
  const onlyWrong = document.querySelector('#view [data-wrongonly][aria-pressed="true"]');
  if (chips.length < 2 || onlyWrong) { if (el) el.remove(); document.body.classList.remove('has-chapnav'); return; }
  const cur = chips.findIndex(b => b.getAttribute('aria-pressed') === 'true');
  const prev = cur > 0 ? chips[cur - 1] : null, next = cur < chips.length - 1 ? chips[cur + 1] : null;
  const key = attr + '|' + cur + '|' + chips.length;
  if (el && el.dataset.key === key) return;
  if (!el) { el = document.createElement('nav'); el.id = 'chapnav'; el.className = 'chapnav'; el.setAttribute('aria-label', '이전·다음 단원'); document.body.appendChild(el); }
  el.dataset.key = key; document.body.classList.add('has-chapnav');
  const btn = (b, dir) => b ? '<button type="button" data-dir="' + dir + '"><span class="cn-a">' + (dir === 'prev' ? '‹' : '') + '</span><span class="cn-t"><small>' + (dir === 'prev' ? '이전' : '다음') + '</small>' + esc(chipLabel(b)) + '</span><span class="cn-a">' + (dir === 'next' ? '›' : '') + '</span></button>' : '<span></span>';
  el.innerHTML = btn(prev, 'prev') + '<button type="button" class="cn-toc" data-toc aria-label="목차"><span aria-hidden="true">☰</span><small>목차</small></button>' + btn(next, 'next');
  el.onclick = e => { if (e.target.closest('[data-toc]')) { openToc(attr); return; } const d = e.target.closest('[data-dir]'); if (!d) return;
    /* 화면이 다시 그려졌을 수 있으니 지금 있는 단원 버튼을 다시 찾는다 */
    const now = [...document.querySelectorAll('#view .chips [' + attr + ']')].filter(b => b.getAttribute(attr) !== 'all');
    const c = now.findIndex(b => b.getAttribute('aria-pressed') === 'true');
    const target = now[d.dataset.dir === 'prev' ? c - 1 : (c < 0 ? 0 : c + 1)];
    if (target) { target.click(); scrollTo({top: 0}); } };
};
/* 상자 모두 접기·펼치기: 목차 제목 줄에 들어가는 작은 버튼 두 개(시트·PC 목차 공용) */
const FOLDBTNS = '<span class="ts-fold"><button type="button" data-foldall="1" title="상자 모두 접기" aria-label="상자 모두 접기"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4l5 5 5-5M7 20l5-5 5 5"/></svg>접기</button><button type="button" data-foldall="0" title="상자 모두 펼치기" aria-label="상자 모두 펼치기"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9l5-5 5 5M7 15l5 5 5-5"/></svg>펼치기</button></span>';
/* 목차 시트: 단원 목록(단원 버튼) + 지금 화면 안의 항목(카드 제목·소제목)으로 바로 이동 */
const openToc = attr => {
  let sh = document.getElementById('tocsheet');
  if (!sh) { sh = document.createElement('div'); sh.id = 'tocsheet'; sh.className = 'sheet'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-label', '목차'); document.body.append(sh);
    sh.addEventListener('click', e => {
      if (e.target === sh || e.target.closest('[data-close]')) { sh.classList.remove('open'); return; }
      const fa = e.target.closest('[data-foldall]'); if (fa) { T.foldAll(fa.dataset.foldall === '1'); sh.classList.remove('open'); return; }
      const u = e.target.closest('[data-goto-unit]'), it = e.target.closest('[data-goto-item]');
      if (u) { const b = [...document.querySelectorAll('#view .chips [' + sh.dataset.attr + ']')].find(x => x.getAttribute(sh.dataset.attr) === u.dataset.gotoUnit); sh.classList.remove('open'); if (b) { b.click(); scrollTo({top: 0}); } }
      if (it) { const t = tocItems()[+it.dataset.gotoItem]; sh.classList.remove('open'); if (t) { const top = t.el.getBoundingClientRect().top + scrollY - T.topOff(); navHold = Date.now() + 700; scrollTo({top}); } }
    }); }
  sh.dataset.attr = attr;
  const chips = [...document.querySelectorAll('#view .chips [' + attr + ']')].filter(b => b.getAttribute(attr) !== 'all');
  const items = tocItems();
  sh.innerHTML = '<div class="panel toc-panel"><div class="row" style="gap:4px"><h3 style="margin:0">목차</h3><span class="spacer"></span>' + (document.querySelector('#view .card.foldable') ? FOLDBTNS : '') + '<button class="btn ghost" type="button" data-close>닫기</button></div>' +
    (items.length > 1 ? '<div class="toc-h">이 화면 안</div><div class="toc-list">' + items.map((t, i) => '<button type="button" class="toc-i" data-goto-item="' + i + '">' + (t.n ? '<span class="toc-n">' + esc(t.n) + '</span>' : '') + '<span>' + esc(t.text) + '</span></button>').join('') + '</div>' : '') +
    '<div class="toc-h">단원</div><div class="toc-list">' + chips.map(b => '<button type="button" class="toc-i' + (b.getAttribute('aria-pressed') === 'true' ? ' cur' : '') + '" data-goto-unit="' + esc(b.getAttribute(attr)) + '"><span>' + esc(chipLabel(b)) + '</span></button>').join('') + '</div></div>';
  sh.classList.add('open');
  const cur = sh.querySelector('.toc-i.cur'); if (cur && !items.length) cur.scrollIntoView({block: 'center'});
};
const tocItems = () => [...document.querySelectorAll('#view h2, #view article .card-head')].map(el => {
  if (el.tagName === 'H2') return {el, text: el.textContent.trim(), n: ''};
  const lab = el.querySelector('.label'), num = el.querySelector('.badge');
  return {el, text: lab ? lab.textContent.trim() : '', n: num ? num.textContent.trim() : ''};
}).filter(t => t.text);
/* 아래로 읽어 내려갈 때는 숨기고, 위로 올리거나 맨 끝·맨 위에서는 보이기 (카드 버튼을 가리지 않게) */
let lastY = 0, navHold = 0;
addEventListener('scroll', () => { const el = document.getElementById('chapnav'); if (!el) return; if (Date.now() < navHold) { lastY = scrollY; el.classList.remove('hide'); return; } const y = scrollY, end = innerHeight + y >= document.documentElement.scrollHeight - 80;
  el.classList.toggle('hide', y > lastY + 4 && y > 120 && !end); if (y < lastY - 4 || end || y < 120) el.classList.remove('hide'); lastY = y; }, {passive: true});
/* ---------- 넓은 화면(PC): 목차를 왼쪽 빈 곳에 늘 보이기 (2026-12-03 사용자 요청) ---------- */
/* 휴대폰 목차 시트와 같은 내용(모두 접기·이 화면 안·단원). 지금 보고 있는 항목은 스크롤에 따라 표시 */
const wideMQ = matchMedia('(min-width:1180px)');
/* PC에서 목차가 열려 있으면 위 막대는 목차 맨 위로 들어가고(2026-12-08 사용자 요청) 화면 위는 비어 있다 → 이동할 때 띄우는 간격 */
const sideBar = () => wideMQ.matches && document.body.classList.contains('has-tocside') && !document.body.classList.contains('toc-closed');
T.topOff = () => sideBar() ? 12 : 58;
/* 목차 안 위 막대 높이 → 목차 내용이 그 아래에서 시작 */
const tbWatch = new ResizeObserver(() => { const b = document.querySelector('.topbar'); if (b) document.body.style.setProperty('--tbh', (sideBar() ? b.offsetHeight : 47) + 'px'); });
const tbObserve = () => { const b = document.querySelector('.topbar'); if (b && !b.dataset.tbw) { b.dataset.tbw = '1'; tbWatch.observe(b); } };
let sideTick = 0, sideSig = '', spyTick = 0;
const updateSide = () => {
  sideTick = 0;
  let el = document.getElementById('tocside');
  const tab = document.querySelector('#tabs [aria-selected="true"]'), attr = (T.chapnav && tab && T.chapnav[tab.dataset.id]) || '';
  const chips = attr ? [...document.querySelectorAll('#view .chips [' + attr + ']')].filter(b => b.getAttribute(attr) !== 'all') : [];
  const items = wideMQ.matches ? tocItems() : [];
  /* 탭이 있는 페이지는 목차가 없는 탭에서도 자리를 지켜 화면이 옆으로 흔들리지 않게 한다 */
  if (!wideMQ.matches || (items.length < 2 && chips.length < 2 && !tab)) { if (el) el.remove(); document.body.classList.remove('has-tocside'); sideSig = ''; return; }
  const fold = !!document.querySelector('#view .card.foldable');
  const sig = attr + '|' + items.map(t => t.n + t.text).join('|') + '|' + chips.map(b => b.getAttribute(attr) + b.getAttribute('aria-pressed')).join(',') + '|' + fold;
  if (el && sig === sideSig) return;
  sideSig = sig;
  if (!el) { el = document.createElement('aside'); el.id = 'tocside'; el.className = 'tocside'; el.setAttribute('aria-label', '목차'); document.body.append(el);
    el.addEventListener('click', e => {
      const fa = e.target.closest('[data-foldall]'); if (fa) { T.foldAll(fa.dataset.foldall === '1'); return; }
      if (e.target.closest('[data-sidetoggle]')) { setSideClosed(true); return; }
      const u = e.target.closest('[data-goto-unit]'), it = e.target.closest('[data-goto-item]');
      if (u) { const a = el.dataset.attr, b = [...document.querySelectorAll('#view .chips [' + a + ']')].find(x => x.getAttribute(a) === u.dataset.gotoUnit); if (b) { b.click(); scrollTo({top: 0}); } }
      if (it) { const t = tocItems()[+it.dataset.gotoItem]; if (t) { if (t.el.closest('.card.folded') && t.el.matches('.card-head')) t.el.click(); scrollTo({top: t.el.getBoundingClientRect().top + scrollY - T.topOff()}); } }
    }); }
  el.dataset.attr = attr;
  /* 머리 한 줄: 목차 · [접기][펼치기](상자 모두) · « 목차 숨기기 */
  el.innerHTML = '<div class="ts-top"><span class="ts-title">목차</span>' +
    (fold ? FOLDBTNS : '') +
    '<button type="button" class="ts-close" data-sidetoggle aria-label="목차 숨기기" title="목차 숨기기"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 17l-5-5 5-5M18 17l-5-5 5-5"/></svg></button></div>' +
    (items.length < 2 && chips.length < 2 ? '<p class="ts-empty">이 화면은 목차 없이 한 장으로 봐요.</p>' : '') +
    (items.length > 1 ? '<div class="toc-h">이 화면 안</div><div class="toc-list" id="tocside-items">' + items.map((t, i) => '<button type="button" class="toc-i" data-goto-item="' + i + '">' + (t.n ? '<span class="toc-n">' + esc(t.n) + '</span>' : '') + '<span>' + esc(t.text) + '</span></button>').join('') + '</div>' : '') +
    (chips.length > 1 ? '<div class="toc-h">단원</div><div class="toc-list">' + chips.map(b => '<button type="button" class="toc-i' + (b.getAttribute('aria-pressed') === 'true' ? ' cur' : '') + '" data-goto-unit="' + esc(b.getAttribute(attr)) + '"><span>' + esc(chipLabel(b)) + '</span></button>').join('') + '</div>' : '');
  document.body.classList.add('has-tocside');
  document.body.classList.toggle('toc-closed', T.load('tsc-tocside', 'open') === 'closed');
  tbObserve();
  if (!document.getElementById('tocside-open')) { const ob = document.createElement('button'); ob.type = 'button'; ob.id = 'tocside-open'; ob.className = 'tocside-open'; ob.setAttribute('aria-label', '목차 보이기'); ob.title = '목차 보이기';
    ob.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg><span>목차</span>'; ob.addEventListener('click', () => setSideClosed(false)); document.body.append(ob); }
  spy();
};
/* PC 목차 접기·펼치기 (상태는 tsc-tocside에 저장, 누를 때만 움직임 효과) */
const setSideClosed = (closed) => {
  const b = document.body; b.classList.add('toc-anim'); b.classList.toggle('toc-closed', closed); T.save('tsc-tocside', closed ? 'closed' : 'open');
  setTimeout(() => b.classList.remove('toc-anim'), 260);
  const f = closed ? document.getElementById('tocside-open') : document.querySelector('#tocside .ts-close'); if (f) f.focus({preventScroll: true});
};
/* 지금 화면 맨 위에 있는 항목을 목차에서 표시 */
const spy = () => {
  spyTick = 0;
  const box = document.getElementById('tocside-items'); if (!box) return;
  const items = tocItems(); let cur = -1;
  items.forEach((t, i) => { if (t.el.getBoundingClientRect().top < T.topOff() + 50) cur = i; });
  box.querySelectorAll('.toc-i').forEach((b, i) => b.classList.toggle('here', i === cur));
  const h = box.querySelector('.here'), side = document.getElementById('tocside');
  if (h && side) { const r = h.getBoundingClientRect(), sr = side.getBoundingClientRect(); if (r.top < sr.top + 40 || r.bottom > sr.bottom - 20) side.scrollTop += r.top - sr.top - sr.height / 3; }
};
addEventListener('scroll', () => { if (!spyTick && document.getElementById('tocside')) spyTick = requestAnimationFrame(spy); }, {passive: true});
wideMQ.addEventListener('change', () => { sideSig = ''; updateSide(); });
new MutationObserver(() => { if (!sideTick) sideTick = requestAnimationFrame(updateSide); }).observe(document.documentElement, {childList: true, subtree: true, attributes: true, attributeFilter: ['aria-selected', 'aria-pressed']});
new MutationObserver(() => { if (!navTick) navTick = requestAnimationFrame(updateChapnav); }).observe(document.documentElement, {childList: true, subtree: true, attributes: true, attributeFilter: ['aria-selected', 'aria-pressed']});
/* ---------- 분류 버튼이 많으면 한 줄 선택 버튼으로 접기 ---------- */
/* .chips 안 버튼이 6개 이상이면 '현재 선택 ▾' 버튼 하나로 보이고, 누르면 두 줄 격자로 전체가 펼쳐진다 */
const compactChips = el => {
  el.dataset.cc = '1';
  const items = [...el.children].filter(b => b.matches('button.chip'));
  if (items.length < 6) return;
  const label = items.filter(b => b.getAttribute('aria-pressed') === 'true').map(b => { const c = b.cloneNode(true); c.querySelector('.n') && c.querySelector('.n').remove(); return c.textContent.trim(); }).join(' · ') || '선택하기';
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'chip-pick'; btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<span class="cp-l">' + esc(label) + '</span><span class="cp-n">' + items.length + '개 중 고르기 ▾</span>';
  el.classList.add('cgrid'); el.hidden = true; el.before(btn);
  btn.onclick = () => { el.hidden = !el.hidden; btn.setAttribute('aria-expanded', String(!el.hidden)); btn.querySelector('.cp-n').textContent = items.length + '개 중 고르기 ' + (el.hidden ? '▾' : '▴'); };
};
new MutationObserver(() => document.querySelectorAll('.chips:not([data-cc])').forEach(compactChips)).observe(document.documentElement, {childList: true, subtree: true});


/* ---------- ↩ 돌아가기 (2026-12-04 사용자 요청): 다른 페이지·항목으로 갔다가 보던 자리(문항·스크롤·열어 둔 상자)로 정확히 돌아오기 ----------
   다른 페이지로: 링크를 누를 때 자리를 sessionStorage 'tsc-back'에 저장 → 간 페이지에 '↩ 돌아가기' 버튼 → 돌아오면(버튼·휴대폰 뒤로 가기 모두) 그 자리로.
   같은 페이지 안(문법 '자세히 ›' 등): 페이지가 T.pushSpot(이동 함수)을 부르면 history에 자리를 쌓고, 뒤로 가기 때 T.onPopSpot(state)로 화면을 되돌린다. */
const BACK_KEY = 'tsc-back', SITE_ROOT = (() => { try { return new URL('..', document.currentScript.src).pathname; } catch { return '/'; } })();
const ssGet = () => { try { return JSON.parse(sessionStorage.getItem(BACK_KEY) || 'null'); } catch { return null; } };
const ssSet = v => { try { v ? sessionStorage.setItem(BACK_KEY, JSON.stringify(v)) : sessionStorage.removeItem(BACK_KEY); } catch {} };
const pageKey = u => { const x = new URL(u, location.href); return x.pathname.replace(/index\.html$/, '') + x.search; };
const ANCH = '[data-q],[data-id],[data-mapid],[data-unit-id]';
T.spotSave = () => {
  const view = document.getElementById('view') || document.body, top = 60;
  let anchor = null, off = 0;
  const cards = [...view.querySelectorAll(ANCH + ',.card')];
  const el = cards.find(c => c.getBoundingClientRect().bottom > top + 10);
  if (el) { off = el.getBoundingClientRect().top;
    const a = [...el.attributes].find(x => ['data-q', 'data-id', 'data-mapid', 'data-unit-id'].includes(x.name));
    anchor = a ? '[' + a.name + '="' + CSS.escape(a.value) + '"]' : {card: [...view.querySelectorAll('.card')].indexOf(el)}; }
  const open = [...view.querySelectorAll('details')].map((d, i) => d.open ? i : -1).filter(i => i >= 0);
  return {y: scrollY, anchor, off, open};
};
T.spotRestore = sp => { if (!sp) return;
  const view = document.getElementById('view') || document.body;
  const det = [...view.querySelectorAll('details')]; (sp.open || []).forEach(i => { if (det[i] && !det[i].open) det[i].open = true; });
  const find = () => !sp.anchor ? null : typeof sp.anchor === 'string' ? view.querySelector(sp.anchor) : view.querySelectorAll('.card')[sp.anchor.card];
  const apply = () => { const el = find(); scrollTo(0, el ? el.getBoundingClientRect().top + scrollY - sp.off : sp.y); };
  apply(); [80, 250, 600, 1200].forEach(t => setTimeout(apply, t));
};
let backBtn = null;
const showBack = (label, fn) => {
  if (!backBtn) { backBtn = document.createElement('button'); backBtn.type = 'button'; backBtn.className = 'backbtn';
    const sb = document.getElementById('open-search'); if (sb) sb.before(backBtn); else { backBtn.classList.add('float'); document.body.append(backBtn); }
    backBtn.addEventListener('click', () => backBtn._fn && backBtn._fn()); }
  backBtn.innerHTML = '<span aria-hidden="true">↩</span> ' + esc(label); backBtn.setAttribute('aria-label', label === '돌아가기' ? '보던 곳으로 돌아가기' : label + '(으)로 돌아가기'); backBtn._fn = fn; backBtn.hidden = false;
};
const hideBack = () => { if (backBtn) backBtn.hidden = true; };
const pageTitle = () => { const t = document.querySelector('.topbar .title'); return t ? t.lastChild.textContent.trim().split('·')[0].trim() : '이전 화면'; };
/* 다른 페이지로 가는 링크: 지금 자리 저장 */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a || a.target === '_blank' || e.defaultPrevented) return;
  const u = new URL(a.getAttribute('href'), location.href);
  if (u.origin !== location.origin || pageKey(u.href) === pageKey(location.href)) return;
  if (a.closest('.backbtn, .topbar, .tabbar') || pageKey(location.href) === SITE_ROOT) return;
  ssSet({href: location.href.split('#')[0] + location.hash, key: pageKey(location.href), title: pageTitle(), spot: T.spotSave()});
}, true);
const backCheck = persisted => {
  const rec = ssGet(); if (!rec) return;
  if (rec.key === pageKey(location.href)) { ssSet(null); hideBack(); if (!persisted) { try { history.scrollRestoration = 'manual'; } catch {} setTimeout(() => T.spotRestore(rec.spot), 60); } return; }
  showBack(rec.title, () => { const ref = document.referrer && pageKey(document.referrer) === rec.key; if (ref && history.length > 1) history.back(); else location.href = rec.href; });
};
addEventListener('pageshow', e => backCheck(e.persisted));
/* 같은 페이지 안 이동 */
T.pushSpot = (hash, go) => {
  history.replaceState(Object.assign({}, history.state, {spot: T.spotSave(), view: T.viewState ? T.viewState() : null}), '', location.href);
  history.pushState({spotPush: 1}, '', hash); go();
  showBack('돌아가기', () => history.back());
};
addEventListener('popstate', e => {
  const s = e.state;
  if (s && s.spot) { T.popping = true; if (T.onPopSpot) T.onPopSpot(s.view); T.spotRestore(s.spot); setTimeout(() => { T.popping = false; }, 50); }
  if (s && s.spotPush) showBack('돌아가기', () => history.back());
  else if (ssGet()) backCheck(true); else hideBack();
});

/* ---------- 상자(카드) 접기: 제목 줄(.card-head)이 있는 카드는 제목을 눌러 접고 펼친다. 접힘 상태는 이 브라우저에 저장(tsc-fold) ---------- */
const FOLD_KEY = 'tsc-fold';
const foldKey = c => { const h = c.querySelector(':scope > .card-head'), lab = h.querySelector('.label'), bad = h.querySelector('.badge');
  const tab = document.querySelector('#tabs [aria-selected="true"]');
  return location.pathname.replace(/index\.html$/, '').split('/').filter(Boolean).slice(-1)[0] + '|' + (tab ? tab.dataset.id : '') + '|' + (c.dataset.id || c.dataset.q || '') + '|' + (bad ? bad.textContent.trim() : '') + '|' + (lab ? lab.textContent.trim() : ''); };
const foldSet = (c, on) => { c.classList.toggle('folded', on); const b = c.querySelector(':scope > .card-head .fold-btn'); if (b) { b.setAttribute('aria-expanded', !on); b.setAttribute('aria-label', on ? '펼치기' : '접기'); } };
const decorateFold = () => {
  const saved = T.load(FOLD_KEY, {});
  document.querySelectorAll('#view .card:not([data-fold])').forEach(c => {
    const h = c.querySelector(':scope > .card-head'); c.dataset.fold = '1'; if (!h) return;
    c.classList.add('foldable'); c.dataset.fk = foldKey(c);
    h.insertAdjacentHTML('beforeend', '<button type="button" class="fold-btn" aria-expanded="true" aria-label="접기"><span aria-hidden="true">▾</span></button>');
    foldSet(c, !!saved[c.dataset.fk]);
  });
};
document.addEventListener('click', e => {
  const h = e.target.closest('#view .card.foldable > .card-head'); if (!h) return;
  if (!e.target.closest('.fold-btn') && e.target.closest('button, a, input, label, .tw, .marks')) return;
  const c = h.parentElement, on = !c.classList.contains('folded'), saved = T.load(FOLD_KEY, {});
  if (on) saved[c.dataset.fk] = 1; else delete saved[c.dataset.fk];
  T.save(FOLD_KEY, saved); foldSet(c, on);
});
T.foldAll = on => { const saved = T.load(FOLD_KEY, {}); document.querySelectorAll('#view .card.foldable').forEach(c => { if (on) saved[c.dataset.fk] = 1; else delete saved[c.dataset.fk]; foldSet(c, on); }); T.save(FOLD_KEY, saved); };
let foldTick = 0;
new MutationObserver(() => { if (!foldTick) foldTick = requestAnimationFrame(() => { foldTick = 0; decorateFold(); }); }).observe(document.documentElement, {childList: true, subtree: true});
})();
/* 📝 메모(스티키 노트) — 답을 쳐 보고 맞춰 보는 용도. 저장하지 않는다(새로 고치면 사라짐). */
(function(){
  const T = window.TSC;
  const mk = () => {
    if (document.getElementById('notebtn')) return;
    const b = document.createElement('button');
    b.id = 'notebtn'; b.className = 'notebtn'; b.type = 'button'; b.setAttribute('aria-label', '메모 열기'); b.title = '메모';
    b.textContent = '📝';
    const n = document.createElement('section');
    n.id = 'notepad'; n.className = 'notepad'; n.hidden = true; n.setAttribute('aria-label', '메모');
    n.innerHTML = '<div class="np-head"><span class="np-t">📝 메모 <small>저장 안 됨</small></span><button type="button" class="np-clear">지우기</button><button type="button" class="np-x" aria-label="메모 닫기">✕</button></div>'
      + '<textarea class="np-ta" rows="5" placeholder="답을 쳐 보고 맞춰 보세요" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea>';
    document.body.append(b, n);
    const ta = n.querySelector('.np-ta');
    const open = on => { n.hidden = !on; b.classList.toggle('on', on); b.setAttribute('aria-label', on ? '메모 닫기' : '메모 열기'); if (on) ta.focus({preventScroll: true}); };
    b.addEventListener('click', () => open(n.hidden));
    n.querySelector('.np-x').addEventListener('click', () => open(false));
    n.querySelector('.np-clear').addEventListener('click', () => { ta.value = ''; ta.focus({preventScroll: true}); });
    /* 제목 줄을 끌어 옮기기 */
    const head = n.querySelector('.np-head');
    head.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      const r = n.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
      head.setPointerCapture(e.pointerId);
      const mv = ev => {
        const x = Math.min(Math.max(4, ev.clientX - dx), innerWidth - r.width - 4), y = Math.min(Math.max(4, ev.clientY - dy), innerHeight - 60);
        Object.assign(n.style, {left: x + 'px', top: y + 'px', right: 'auto', bottom: 'auto'});
      };
      const up = () => { head.removeEventListener('pointermove', mv); head.removeEventListener('pointerup', up); head.removeEventListener('pointercancel', up); };
      head.addEventListener('pointermove', mv); head.addEventListener('pointerup', up); head.addEventListener('pointercancel', up);
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mk); else mk();
})();
