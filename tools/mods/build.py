"""꾸밈 관계 표 만들기 (2026-12-03)
node tools/mods/cands.js <page> 로 만든 후보(<page>.cand.txt)에 사람이 검토한 고침(FIX)을 덮어
assets/mods.js (TSC.MODS = {병음 줄 키: '표시'}) 를 만든다.
표시: m a-b>c-d (꾸미는 말 → 꾸밈받는 말, 화살표) · d a-b<c (동사 뒤 정도, 뒤에서 앞으로) · s a-b (문장 전체 꾸밈, 점선 상자)
번호는 그 병음 줄 안 단어(.tw) 순서(0부터). 키 = 단어 병음을 소문자·성조 그대로·띄어쓰기 없이 '|'로 이은 것.
python3 tools/mods/build.py
"""
import os, json, re

HERE = os.path.dirname(os.path.abspath(__file__))
PAGES = ['part3']

# 검토 고침: 키 → 표시 ('' = 표시 없음). 2026-12-03 3부분 전체 검토
FIX = {
    # 때 말은 문장 꾸밈, nǐ de는 짧은 꾸밈이라 화살표 없음
    'zuótiān|nǐ|de|shēngrì|zěnme|guò|de': 's 0',
    # bǐ 비교 묶음 대신 안쪽 '식당에서 만든 → 요리'만
    'bǐ|fànguǎnr|zuò|de|cài|hái|hǎochī': 'm 1-3>4',
    # '오는 길에' = 뒤 문장 전체의 때·곳
    'lái|de|lùshang|fāshēng|le|jiāotōng|shìgù|wǒ|shì|zǒulù|lái|de': 's 0-2',
    # '오늘이 출근 첫날' — 문장 꾸밈 아님
    'jīntiān|dìyītiān|shàngbān|xīnqíng|zěnmeyàng': '',
    # '첫날 출근해서' = 뒤 문장의 때
    'dìyītiān|shàngbān|wǒ|hěn|jǐnzhāng|kěshì|tóngshìmen|dōu|hěn|rèqíng': 's 0-1',
    # '이번 주말' 전체가 때
    'zhège|zhōumò|xiàxuě': 's 0-1',
}

out = {}
for pg in PAGES:
    used = set()
    for line in open(os.path.join(HERE, pg + '.cand.txt'), encoding='utf-8'):
        line = line.rstrip('\n')
        if not line:
            continue
        key, marks, toks = line.split('\t')
        if key in FIX:
            marks = FIX[key]; used.add(key)
        n = len(toks.split(' '))
        for m in filter(None, [x.strip() for x in marks.split(';')]):
            nums = [int(x) for x in re.findall(r'\d+', m)]
            assert re.fullmatch(r'[mds] \d+(-\d+)?([<>]\d+(-\d+)?)?', m), (key, m)
            assert all(x < n for x in nums), ('범위 밖', key, m)
        if marks:
            out[key] = marks
    miss = set(FIX) - used
    assert not miss, ('FIX 키가 후보에 없음', miss)

js = '/* 꾸밈 관계 표 — tools/mods/build.py로 생성 (직접 고치지 말 것) */\nTSC.MODS = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(os.path.join(HERE, '../../assets/mods.js'), 'w', encoding='utf-8').write(js)
print('mods', len(out), 'bytes', len(js.encode()))
