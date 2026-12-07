# 2부분 질문 소리용 한자 표(p2q.txt: 병음<TAB>한자) → part2/qhz.js   실행: python3 tools/voice/build.py
# 화면에는 안 보이고, 실전(퀴즈) 질문을 휴대폰 중국어 목소리로 읽을 때만 쓴다. 음절 수(2부분 성조 표)와 한자 수를 대조한다.
import json, os, re, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
rows = [l.rstrip('\n').split('\t') for l in open(os.path.join(HERE, 'p2q.txt'), encoding='utf-8') if l.strip()]
qs = json.loads(subprocess.check_output(['node', '-e', "global.window={};require('./part2/data.js');const P=window.P2;const m={};[...P.ex,...P.appendix].forEach(x=>m[x[0][1]]=x[0][3].length);console.log(JSON.stringify(m))"], cwd=ROOT))
M, bad = {}, []
for py, hz in rows:
    if py not in qs: bad.append('2부분에 없는 질문: ' + py); continue
    n = len(re.findall(r'[一-鿿]', hz)) - hz.count('儿')
    if n != qs[py]: bad.append('음절 수 다름 %d/%d: %s %s' % (n, qs[py], py, hz))
    M[py] = hz
for py in qs:
    if py not in M: bad.append('한자 없음: ' + py)
print('\n'.join(bad) or 'ok', len(M))
if not bad:
    open(os.path.join(ROOT, 'part2', 'qhz.js'), 'w', encoding='utf-8').write('// 2부분 질문 소리용 한자 — tools/voice/p2q.txt → build.py. 화면에는 쓰지 않는다.\nwindow.P2HZ = ' + json.dumps(M, ensure_ascii=False, separators=(',', ':')) + ';\n')
