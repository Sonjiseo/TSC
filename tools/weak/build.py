import json, re, subprocess, sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'vocab'))
from py2hg import hangul_word
sys.path.insert(0, os.path.dirname(__file__))
from data import GROUPS
ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
S = json.loads(subprocess.check_output(['node', '-e', "global.window={};require('./assets/search.js');console.log(JSON.stringify(window.TSC_SEARCH))"], cwd=ROOT))
sents = [s for s in S if s[0] == 's']
norm = lambda t: ' ' + re.sub(r'\s+', ' ', re.sub(r"[/,.?!，。？！、:;'\"]", ' ', t.lower())).strip() + ' '
ORDER = ['part3/', 'part4/', 'part5/', 'part1/', 'part2/']
def find(key):
  k = norm(key)
  hits = [s for s in sents if k in norm(s[1])]
  hits.sort(key=lambda s: (ORDER.index(s[4]) if s[4] in ORDER else 9, len(s[1])))
  return hits[0] if hits else None
HZ = re.compile(r'[一-鿿]')
out, nex, ids = [], 0, set()
for gid, gt, gn, items in GROUPS:
  g = {'id': gid, 't': gt, 'n': gn, 'items': []}
  sec = ''
  for it in items:
    if isinstance(it, str): sec = it.lstrip('#'); continue  # 묶음 안 소제목
    py, ko, note, ex = it
    assert not HZ.search(py + ko + note), py
    words = [w for w in re.split(r'[\s,]+', re.sub(r'[()…]', ' ', py)) if w and re.search(r'[a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]', w) and not re.search(r'[가-힣+]', w)]
    hg, tones = [], []
    for w in words:
      h, t = hangul_word(w); hg.append(h); tones += t
    iid = gid + ':' + re.sub(r'[^a-z0-9]', '', py.lower().replace(' ', '0').translate(str.maketrans('āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü', 'aaaaeeeeiiiioooouuuuvvvvv')))
    if iid in ids: iid += '_2'  # 성조만 다른 말(huí/huì)
    assert iid not in ids, iid; ids.add(iid)
    e = find(ex or py) if ex != '' else None
    if ex != '' and not e: print('예문 없음:', py, '/', ex)
    if e: nex += 1
    g['items'].append({'id': iid, 'py': py, 'hg': ' '.join(hg), 'tones': tones, 'ko': ko, 'note': note, 'ex': e and [e[1], e[2], e[3], e[4], e[5]], **({'sec': sec} if sec else {})})
  out.append(g)
with open(os.path.join(ROOT, 'weak', 'data.js'), 'w') as f:
  f.write('// 내 약점 노트. tools/weak/data.py → build.py로 만든다(직접 고치지 않기).\nwindow.WEAK=' + json.dumps(out, ensure_ascii=False) + ';\n')
print('items', sum(len(g['items']) for g in out), 'examples', nex)
