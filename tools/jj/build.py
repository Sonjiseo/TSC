"""직독직해 데이터 만들기 (2026-12-04) — python3 tools/jj/build.py
tools/jj/<page>.txt 의 줄:  병음 덩어리 | 병음 덩어리 | … = 뜻 | 뜻 | …   ('#'로 시작하면 메모)
덩어리 병음은 tools/jj/<page>.src.txt(dump.js)의 병음 줄 단어와 순서·철자가 같아야 한다(성조 포함).
→ assets/jj.js: TSC.JJ = {키: [[시작 단어 번호, 끝 번호, 뜻], …]} (키 = 단어 nkey를 '|'로, mods.js와 같은 방식)"""
import json, re, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
PAGES = ['part3', 'part4', 'part5']
def nkey(s): return re.sub(r"[\s'’,.?!…·-]", '', re.sub(r'\s*\([^)]*\)', '', (s or '').lower()))
out, bad, total = {}, 0, 0
for page in PAGES:
    src = {}
    for ln in open(os.path.join(HERE, page + '.src.txt'), encoding='utf-8'):
        py = ln.rstrip('\n').split('\t')[0]
        if not py: continue
    # 단어 경계를 알려면 원문 단어 목록이 필요: dump가 단어를 ' '로 이었지만 단어 안에도 공백이 있으므로 key를 따로 받는다
    keys = [l.rstrip('\n').split('\t') for l in open(os.path.join(HERE, page + '.keys.txt'), encoding='utf-8') if l.strip()]
    bycat = {''.join(k.split('|')): k.split('|') for k, *_ in keys}
    path = os.path.join(HERE, page + '.txt')
    if not os.path.exists(path): continue
    for no, ln in enumerate(open(path, encoding='utf-8'), 1):
        ln = ln.strip()
        if not ln or ln.startswith('#'): continue
        if ' = ' not in ln: print(f'{page}:{no} "=" 없음: {ln}'); bad += 1; continue
        L, R = ln.split(' = ', 1)
        cs = [c.strip() for c in L.split('|')]; gs = [g.strip() for g in R.split('|')]
        if len(cs) != len(gs): print(f'{page}:{no} 덩어리 {len(cs)}개 ≠ 뜻 {len(gs)}개: {ln}'); bad += 1; continue
        whole = ''.join(nkey(c) for c in cs)
        toks = bycat.get(whole)
        if not toks: print(f'{page}:{no} 원문 줄 못 찾음: {L}'); bad += 1; continue
        spec, i, ok = [], 0, True
        for c, g in zip(cs, gs):
            want, start, acc = nkey(c), i, ''
            while i < len(toks) and len(acc) < len(want): acc += toks[i]; i += 1
            if acc != want: print(f'{page}:{no} 단어 경계가 안 맞음: "{c}"'); ok = False; break
            spec.append([start, i - 1, g])
        if not ok: bad += 1; continue
        if re.search(r'[\u4e00-\u9fff]', R): print(f'{page}:{no} 뜻에 한자'); bad += 1; continue
        out['|'.join(toks)] = spec; total += 1
    print(page, 'lines', total, 'of', len(keys))
js = '// 직독직해 덩어리·뜻 (tools/jj/build.py로 생성 — 직접 고치지 않는다)\nTSC.JJ = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(os.path.join(ROOT, 'assets', 'jj.js'), 'w', encoding='utf-8').write(js)
print('jj', len(out), 'bad', bad)
sys.exit(1 if bad else 0)
