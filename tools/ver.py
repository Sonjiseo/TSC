# 캐시 때문에 예전 공통 파일(app.js 등)과 새 페이지가 섞이는 것을 막는다(2026-12-17).
# 모든 html의 사이트 안 .js/.css 주소 끝에 ?v=시각 을 붙이거나 바꾼다. 올리기 전에 실행.
import re, glob, time, os
os.chdir(os.path.join(os.path.dirname(__file__), '..'))
v = time.strftime('%Y%m%d%H%M')
pat = re.compile(r'((?:src|href)=")(?!https?:|//)([^"?#]+\.(?:js|css))(?:\?v=\d+)?"')
n = 0
for f in glob.glob('**/*.html', recursive=True):
    if f.startswith(('tools/', 'node_modules/')): continue
    s = open(f, encoding='utf-8').read()
    t, k = pat.subn(lambda m: m.group(1) + m.group(2) + '?v=' + v + '"', s)
    if t != s: open(f, 'w', encoding='utf-8').write(t); n += k
print('ver', v, 'refs', n)
