"""한자음 ↔ 병음 대응 페이지 자료: assets/words.js의 KR 목록 → kr/data.js
- 한국어 소리와 병음 음절 수가 같은 말만 글자 짝으로 쓴다(외래어·뜻이 안 맞는 말은 SKIP).
- python3 tools/kr/build.py
"""
import re, json, sys, os, collections
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'vocab'))
from py2hg import hangul_word, syllables, plain, tone

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
src = open(os.path.join(ROOT, 'assets/words.js'), encoding='utf-8').read()
block = src[src.index('const KR = ['):src.index('];', src.index('const KR = ['))]
# 외래어·글자 짝이 안 맞는 말 (지불 = 支拂이라 付 fù와 다름, 위해 = wèile의 le는 '해'가 아님, 전자책의 책은 shū가 아님)
SKIP = {'diànzǐ yóujiàn', 'kāfēi', 'kělè', 'shāfā', 'hànbǎobāo', 'hànbǎo', 'qiǎokèlì', 'yújiā', 'zhīfù', 'wèile', 'diànzǐshū', 'xìnyòngkǎ'}
cat, rows = '', []
for line in block.split('\n'):
    m = re.match(r'\s*//\s*(.+)', line)
    if m: cat = m.group(1).strip(); continue
    for r in re.findall(r"\[('(?:[^'\\]|\\.)*'(?:,\s*'(?:[^'\\]|\\.)*')*)\]", line):
        parts = [p.replace("\\'", "'") for p in re.findall(r"'((?:[^'\\]|\\.)*)'", r)]
        rows.append([cat] + parts)

# 단어 뜻(중국어 단어의 한국어 뜻): 사이트 단어 표에서 가장 많이 쓰인 뜻
wj = json.load(open(os.path.join(ROOT, 'tools/pos/words.json'), encoding='utf-8'))
FB = {'jìngzhēnglì': '경쟁력', 'bǎozhàng': '보장하다'}
nk = lambda py: re.sub(r"[\s\-']", '', re.sub(r'\s*\([^)]*\)', '', py).lower())
best = {}
for k, n in wj.items():
    py, ko = k.split('|', 1)
    key = nk(py)
    if key not in best or n > best[key][1]: best[key] = (ko, n)

def hgsyl(k):
    k = re.sub(r'\(.*?\)', '', k)
    return [c for c in k if '가' <= c <= '힣']
JONG = 'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'
CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
def jong(c): j = (ord(c) - 0xAC00) % 28; return '' if j == 0 else JONG[j - 1]
def cho(c): return CHO[(ord(c) - 0xAC00) // 588]
def ini(s):
    s = plain(s)
    m = re.match(r'(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?', s); return m.group(1) or ''
def fin(s):
    s = plain(s).rstrip('r') if plain(s).endswith('r') and len(plain(s)) > 2 and plain(s) != 'er' else plain(s)
    return 'ng' if s.endswith('ng') else 'n' if s.endswith('n') else ''

words, pairs, bad = [], [], []
for r in rows:
    c, py, kr = r[0], r[1], r[2]
    note = r[3] if len(r) > 3 else ''
    key = nk(py)
    hg, tn = hangul_word(py)
    ko = best.get(key, (FB.get(py, ''), 0))[0]
    if not ko: bad.append(py)
    sy = syllables(py.replace('-', ' '))
    ks = hgsyl(kr)
    ok = len(sy) == len(ks)
    w = dict(c=c, py=py, hg=hg, t=tn, ko=ko, kr=kr, note=note)
    if ok and py not in SKIP:
        w['m'] = [[s, k] for s, k in zip(sy, ks)]
        for i, (s, k) in enumerate(zip(sy, ks)): pairs.append((s, k, py, i))
    words.append(w)

# 받침 대응 표: 한국어 받침 → 병음 끝소리
B = collections.OrderedDict((k, collections.Counter()) for k in ['ㅇ', 'ㄴ', 'ㅁ', 'ㄱ', 'ㄹ', 'ㅂ', ''])
BX = {k: collections.defaultdict(list) for k in B}
for s, k, py, i in pairs:
    j = jong(k)
    if j not in B: continue
    f = fin(s); B[j][f] += 1
    if py not in [x[0] for x in BX[j][f]]: BX[j][f].append([py, i])
# 첫소리 대응: 병음 첫소리 → 한국어 첫소리
I = collections.defaultdict(collections.Counter); IX = collections.defaultdict(lambda: collections.defaultdict(list))
for s, k, py, i in pairs:
    a, b = ini(s), cho(k); I[a][b] += 1
    if py not in [x[0] for x in IX[a][b]]: IX[a][b].append([py, i])
# 소리 짝 묶음: (병음 음절 성조 빼고, 한국어 글자) → 단어들
G = collections.defaultdict(list)
for s, k, py, i in pairs:
    g = (plain(s), k)
    if py not in [x[0] for x in G[g]]: G[g].append([py, i])

# 한국어 소리 하나 ↔ 병음 여러 개 / 병음 하나 ↔ 한국어 여러 개
MK = collections.defaultdict(lambda: collections.defaultdict(list)); MP = collections.defaultdict(lambda: collections.defaultdict(list))
for s, k, py, i in pairs:
    MK[k][plain(s)].append([py, i]); MP[plain(s)][k].append([py, i])
def multi(M, n):
    out = [[a, [[b, v[:3]] for b, v in sorted(d.items(), key=lambda x: -len(x[1]))]] for a, d in M.items() if len(d) >= n]
    return sorted(out, key=lambda x: (-len(x[1]), -sum(len(v) for _, v in x[1])))
OUT = dict(
    words=[{k: v for k, v in w.items() if v != ''} for w in words],
    fin=[[j, [[f, n, BX[j][f]] for f, n in cn.most_common()]] for j, cn in B.items()],
    ini={a: [[b, n, IX[a][b]] for b, n in I[a].most_common()] for a in I},
    groups=[[a, k, v] for (a, k), v in sorted(G.items(), key=lambda x: -len(x[1])) if len(v) >= 3],
    mk=multi(MK, 3), mp=multi(MP, 3))
if __name__ == '__main__':
    os.makedirs(os.path.join(ROOT, 'kr'), exist_ok=True)
    open(os.path.join(ROOT, 'kr/data.js'), 'w', encoding='utf-8').write('/* tools/kr/build.py로 만든 파일 — 직접 고치지 마세요 */\nwindow.KRD = ' + json.dumps(OUT, ensure_ascii=False, separators=(',', ':')) + ';\n')
    assert not re.search(r'[\u4e00-\u9fff]', json.dumps(OUT, ensure_ascii=False)), '한자'

    print('words', len(words), 'pairs', len(pairs), 'no meaning:', bad)
    print('groups', len(OUT['groups']), 'mk', [x[0] for x in OUT['mk']], 'mp', [x[0] for x in OUT['mp']])
