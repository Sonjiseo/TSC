# 4부분 데이터(data.py) → part4/data.js   실행: python3 tools/part4/build.py
# 뜻을 안 적은 단어는 3부분 단어 표(node tools/checks/dump.js)의 뜻·키를 그대로 쓴다(같은 단어 = 같은 뜻).
import json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'vocab')); sys.path.insert(0, HERE)
from py2hg import hangul_word
import data

dump = json.loads(subprocess.check_output(['node', os.path.join(ROOT, 'tools', 'checks', 'dump.js')], cwd=ROOT))
EXIST = {}   # (hz, py) -> [(key, row)]  — 3부분 W(+WX)
for k, hz, py, hg, tones, ko in dump['part3']:
    t, key = k.split('.', 1)
    if t in ('W', 'WX'): EXIST.setdefault((hz, py), []).append((key, [hz, py, hg, tones, ko]))

PUNCT = set('，。？！、')
DEFAULT = {('好', 'hǎo'): '좋다', ('的', 'de'): '~의', ('做', 'zuò'): '하다', ('还', 'hái'): '또, 게다가', ('过', 'guò'): '(시간·날을) 보내다',
           ('到', 'dào'): '도착하다', ('一', 'yì'): '1, 하나', ('看', 'kàn'): '보다', ('家', 'jiā'): '집', ('就', 'jiù'): '(그러면) 바로'}
W, BYKEY, BYSPEC = {}, {}, {}   # key -> row,  (hz, py, ko) -> key
errors = []
def plain(s):
    m = {'āáǎà': 'a', 'ēéěè': 'e', 'īíǐì': 'i', 'ōóǒò': 'o', 'ūúǔù': 'u', 'ǖǘǚǜü': 'v'}
    for a, b in m.items():
        for c in a: s = s.replace(c, b)
    return re.sub(r'[^a-z]', '', s.lower())
def hg_of(py):
    groups = [hangul_word(w) for w in py.split(' ')]
    return ' '.join(g[0] for g in groups), [t for g in groups for t in g[1]]
def word_key(hz, py, ko):
    ex = EXIST.get((hz, py), [])
    if ko is None:
        ko = DEFAULT.get((hz, py)) or BYSPEC.get((hz, py))
        if ko is None:
            if not ex: errors.append('뜻 없음: %s %s' % (hz, py)); return '?'
            ko = ex[0][1][4]
    BYSPEC.setdefault((hz, py), ko)
    if (hz, py, ko) in BYKEY: return BYKEY[(hz, py, ko)]
    for key, row in ex:   # 3부분과 같은 단어·뜻이면 같은 키·같은 한글
        if row[4] == ko and key not in W: W[key] = row; BYKEY[(hz, py, ko)] = key; return key
    base = 'w_' + plain(py); key = base; n = 2
    while key in W: key = base + str(n); n += 1
    hg, tones = hg_of(py)
    W[key] = [hz, py, hg, tones, ko]; BYKEY[(hz, py, ko)] = key
    return key
def sent(ko, spec):
    keys, toks = [], []
    for tok in spec.split(' '):
        if tok not in PUNCT and tok != '/' and ':' not in tok and toks: toks[-1] += ' ' + tok
        else: toks.append(tok)
    for tok in toks:
        if tok in PUNCT or tok == '/': keys.append(tok); continue
        parts = tok.split(':', 2)
        keys.append(word_key(parts[0], parts[1].replace('_', ' '), parts[2] if len(parts) > 2 else None))
    return [ko, keys]

units = []
for uid, name, items in data.UNITS:
    units.append({'id': uid, 'name': name, 'items': [{'id': it['id'], 'title': it['title'], 'q': sent(*it['q']), 'a': [sent(*a) for a in it['a']], 'note': it['note'], **({'star': 1} if it.get('star') else {}), **({'more': [sent(*m) for m in it['more']]} if it.get('more') else {}), **({'sim': [{'q': sent(*m['q']), 'a': [sent(*a) for a in m['a']]} for m in it['sim']]} if it.get('sim') else {})} for it in items]})
ids = {it['id'] for u in units for it in u['items']}
nx = {k: sent(*v) for k, v in data.NX.items()}
pats = []
for p in data.PATTERNS:
    for i in p.get('ex', []):
        if i not in ids: errors.append('패턴 예문 문항 없음: ' + i)
    for i in p.get('nx', []):
        if i not in nx: errors.append('패턴 새 예문 없음: ' + i)
    pats.append({k: p[k] for k in ('t', 'f', 'd', 'ex', 'nx', 'tag') if k in p})
good = [{'g': g, 'items': [{'s': sent(ko, sp), 'o': o_} for ko, sp, o_ in its]} for g, its in data.GOOD]
fill = []
for f in data.FILL:
    spec = f['s'].split(' '); star = []
    for i, t in enumerate(spec):
        if t.startswith('*'): spec[i] = t[1:]; star.append(i)
    # 뜻에 공백이 있으면 토큰이 이어 붙으므로 '*' 위치를 토큰 번호로 다시 센다
    toks, sflag = [], []
    for i, tok in enumerate(spec):
        if tok not in PUNCT and tok != '/' and ':' not in tok and toks: toks[-1] += ' ' + tok
        else: toks.append(tok); sflag.append(i in star)
    ko, keys = sent(f['ko'], ' '.join(toks))
    groups = []
    for i, on in enumerate(sflag):
        if on:
            if groups and groups[-1][1] == i - 1: groups[-1][1] = i
            else: groups.append([i, i])
    if len(groups) != len(f['b']): errors.append('빈칸 수와 뜻 수가 다름: ' + f['id'])
    if re.search(r'[一-鿿]', f['note'] + f['ko'] + ''.join(f['b'])): errors.append('빈출 팁에 한자: ' + f['id'])
    fill.append({'id': f['id'], 'p': f['p'], 'ko': ko, 'keys': keys, 'bl': groups, 'b': f['b'], 'note': f['note']})
txt = json.dumps([u for u in units] + [pats], ensure_ascii=False)
for p in data.PATTERNS:
    if re.search(r'[一-鿿]', p['t'] + p['f'] + p['d']): errors.append('패턴 설명에 한자: ' + p['t'])
for u in data.UNITS:
    for it in u[2]:
        if re.search(r'[一-鿿]', it['note'] + it['title']): errors.append('팁에 한자: ' + it['id'])
if errors: print('\n'.join(sorted(set(errors)))); sys.exit(1)
with open(os.path.join(ROOT, 'part4', 'data.js'), 'w') as f:
    f.write('// 4부분 데이터 — tools/part4/data.py를 고친 뒤 python3 tools/part4/build.py로 만든다. 직접 고치지 않는다.\n')
    f.write('window.P4 = ' + json.dumps({'W': W, 'units': units, 'nx': nx, 'patterns': pats, 'fill': fill, 'good': good}, ensure_ascii=False, separators=(',', ':')) + ';\n')
new = [r for k, r in W.items() if k.startswith('w_')]
print('단어', len(W), '(새 단어', len(new), ') 문항', sum(len(u['items']) for u in units), '패턴', len(pats), '빈출', len(fill))
for r in new: print('  새:', r[0], r[1], r[2], r[3], r[4])
