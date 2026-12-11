# 병음 단어 종류(품사) 색칠용 표 만들기 → assets/pos.js
# 종류: v 동사 · a 형용사 · n 명사 · f 기능어(조사·부사·접속사·전치사·조동사 등) · e 통째 표현(인사·맞장구) · o 색 없음(대명사·숫자·양사)
# 실행: node tools/pos/dump.js  →  python3 tools/pos/build.py
# 화면(app.js)은 뜻 글자로 먼저 짐작하고(guess: '~'로 시작 → f, 첫 뜻이 '다'로 끝남 → v, 나머지 → n),
# 짐작과 다른 단어만 이 표(TSC.POS)에 넣는다. 새 단어가 생기면 dump → build를 다시 돌린다.
import json, re, os
R = os.path.dirname(os.path.abspath(__file__))
W = json.load(open(os.path.join(R, 'words.json')))

def guess(ko):
    k = ko.strip()
    if k.startswith('~'): return 'f'
    c = re.sub(r'^\([^)]*\)\s*', '', k)
    if not c: return 'f'
    first = re.sub(r'\s*\([^)]*\)$', '', c.split(',')[0].split('/')[0].strip())
    return 'v' if first.endswith('다') else 'n'

S = lambda s: set(x.strip() for x in s.split(';') if x.strip())
# 통째 표현: 인사·맞장구 (e, 사용자 결정 2026-12-03)
EXPR = S('bù hǎoyìsi; duìbuqǐ; xièxie; hǎo de; shì de; jiāyóu; qǐngwèn; duì le; bié tí le; kě bú shì ma; hǎo jiǔ bú jiàn; shēngrì kuàilè; bú jiàn bú sàn; méi huà shuō; méi wèntí; zěnme bàn; méi guānxi; bú kèqi; zàijiàn; zěnmeyàng; bú shì; yì jǔ liǎng dé')
# 그 밖의 덩어리 (색 없음)
PHRASE = S('bù hǎoyìsi; duìbuqǐ; xièxie; hǎo de; shì de; jiāyóu; hāhā; qǐngwèn; duì le; bié tí le; kě bú shì ma; hǎo jiǔ bú jiàn; shēngrì kuàilè; bú jiàn bú sàn; bú shì; nán bu nán; yígòng duōshao qián; duōshao qián; zěnme bàn; méi huà shuō; méi wèntí; yì jǔ liǎng dé; zài jiā; yǒu yì tiān; zěnmeyàng')
# 대명사·의문사·지시어·수량 (색 없음)
PRON = S('nà; wǒ; wǒmen; nǐ; nǐmen; tā; tāmen; nín; zánmen; dàjiā; zìjǐ; biérén; shéi; shénme; nǎ; nǎge; nǎr; nàge; nàli; nàlǐ; nàr; nàxiē; zhè; zhège; zhèlǐ; zhèr; zhèxiē; zhème; zhèyàng; shénmeyàng; zěnme; duōshao; jǐ; wèi shénme; shénme shíhou; duō cháng shíjiān; duō gāo; duō zhòng; nǎ nián; nǎ zhǒng; qítā; měi; diǎnr; yìdiǎnr; yìxiē; zhège yuè; zhè cì')
NUMRE = re.compile(r'^(\d|영$|영,|하나|둘|셋|넷|다섯|여섯|일곱|여덟|아홉|열$|열,|반[,·]|30분|45분|15분|일주일|한 달|하루|한 번|두 번|한 개|한 치수|처음, 첫|1등|첫날|첫째|둘째|번호)')
NUMPY = S('yāo; liǎng cì; dì yī cì; dì yī míng; dì yī tiān; dì-yī; dì-èr; bàn ge xiǎoshí; sān kè; yí kè')
# 양사 (색 없음) — 이 병음이면서 아래 명사 뜻이 아니면
MEAS = S('ge; běn; bēi; jiàn; liàng; tái; bù; zhāng; zhī; duǒ; cì; kuài; máo; fēn; jīn; gōngjīn; gōnglǐ; mǐ; límǐ; qiānmǐ; kè; suì; píng; shuāng; wǎn; yè; céng; lóu; dù; diǎn; hào; rì; nián; yuè; lù; fù; jù; bǎ; kǒu; tiáo; zuò; dǐng; fèn; fú; chuàn; chǎng; dùn; tīng; suǒ; wèi; kē; mén; biàn; jiā; zhǒng; kuǎn')
MEAS_NOUN = S('수업, 과목; 길; 길·노선; 집; 집, 가족; 건물; 그릇; 문; 땅, 바닥')
# 부사·접속사·조사 등 (기능어) — 짐작이 '명사'인 것
ADV = S('zǎozǎo; jǐnliàng; háiyǒu; dàochù; qīnyǎn; suíshēn; yǒushíhou; hǎohǎo; zhǔdòng; dìngqī; bǐjiào; búguò; chángcháng; cái; dàgài; dànshì; dōu; dòngbudòng; fēicháng; fǒuzé; gèng; gāngcái; gāng; hái; hěn; huòzhě; háishi; hùxiāng; hǎohāor; jiùshì; jiù; jí; jīngcháng; jǐnguǎn; kànlái; kěnéng; kěshì; lìngwài; mǎshàng; què; qíshí; ránhòu; rúguǒ; suīrán; suǒyǐ; tài; tèbié shì; tóngshí; tūrán; xiān; yuánlái; yuè lái yuè; yuèláiyuè; yàoburán; yìbān; yìqǐ; yìzhí; yídìng; yígòng; yǐjīng; yīnwèi; yòu; yǒudiǎnr; zhēn; zhēnshi; zhèngzài; zhèng; zhǔyào; zuì; zuì (zuèi); zuìhòu; zǒngshì; zǒngzhī; érqiě; bǐrú; bǐrú shuō; děng; li; shang; ma; a; le; de; bu')
# 뜻에 따라 기능어인 것 (병음 → 뜻에 들어 있는 말)
ADV_BY = {'cháng': '자주', 'duō': ('훨씬', '(duō', '많이', '얼마나'), 'kuài': ('곧', '빨리'), 'nà': ('그러면', '그럼'), 'tèbié': '특히',
          'xīn': '새로', 'zài': ('다시', '또'), 'zǎo': '일찍', 'méi': '안', 'shì': '(shì', 'zǒng de': '결론', 'dào': '~까지',
          'yào': '곧'}
# 짐작이 '동사'지만 기능어인 것
VF = S('bú tài; kuài yào; kuàiyào; yīnggāi; zhèngzài; zhèngyào; zài yě bù; kǒngpà; yíxià; jiù; le')
VF_PAREN = ('동사', '형용사', 'tài', 'sǐ le', '문장 끝', '변화', '결과')
# 동사 (짐작이 기능어·명사인 것)
VERB = S('huàdào; jiègěi; juéde; kàn qilai; pàidào; rènwéi; sòng gěi; sòngdào; sònggěi; tíngzài; tīngshuō; wàngzài; zuòzài; yǐwéi; shì; dǎsuan; chīle; huàzhe; kànzhe; qízhe; tīngzhe; tǎngzhe; xiàle; dào le; mángzhe; qǐlai; lái; liǎo')
VERB_EXC = {'shì': '~이다', 'dǎsuan': '~할'}  # 이 뜻일 때만
NOUN = S('xióngmāo; tóngshì')
# 형용사: 병음 → (뜻에 들어 있어야 하는 말 또는 None)
ADJ = {x: None for x in S('wúliáo; yángé; ānjìng; shènzhòng; méi yòng; bàng; bù shūfu; bùdéliǎo; búcuò; chàbuduō; duǎn; dàfang; dà; dāngrán; fāngbiàn; guì; guì (guèi); gānjìng; gāoxìng; gāo; hǎochī; hǎohē; hǎokàn; hǎowánr; héshì; huásuàn; jiànkāng; jiǎndān; jǐnzhāng; kāixīn; kě\'ài; kěxī; kèqi; liángkuai; liúlì; là; lèi; lìhai; lěng; màn; máfan; máng; měilì; méi yìsi; nuǎnhuo; nán; nì; piàoliang; piányi; qínglǎng; qīngchu; rèqíng; rè; róngyì; shuài; shímáo; shíyòng; shòu; shāngxīn; shūfu; shūshì; shǎo; xiǎo; xīnxiān; yuǎn; yánzhòng; yíyàng; yǒu yìsi; zhòngyào; zhōudào; zāng; è; rènzhēn; zuìxīn; shìhé; ānquán; chōngdòng; wèishēng; zìyóu; gūdú; fādá; tèyǒu; kuàilè; bīng; wàixiàng; kāilǎng; cōngming; xìngfú; cuò')}
ADJ.update({'cháng': '길다', 'duō': '많다', 'kuài': '빠르다', 'hǎo': '좋다', 'huài': '나쁘다', 'jìn': '가깝다', 'měi': '아름답다',
            'tèbié': '특별하다', 'wǎn': '늦다', 'xīn': ('새롭다', '새로운'), 'zǎo': '이르다', 'zhòng': '무겁다', 'liàng': '밝다', 'hēi': '어둡다'})
ADJ.pop('bīng')
ADJ['jiànkāng'] = '건강하다'

def has(ko, w):
    return any(x in ko for x in (w if isinstance(w, tuple) else (w,)))

def classify(py, ko):
    g = guess(ko)
    if py in EXPR: return 'e'
    if py in PHRASE: return 'o'
    if py in ADJ and (ADJ[py] is None or has(ko, ADJ[py])) and not ko.startswith('(동사'): return 'a'
    if py in VERB and (py not in VERB_EXC or VERB_EXC[py] in ko): return 'v'
    if py in NOUN: return 'n'
    if py in ADV_BY and has(ko, ADV_BY[py]): return 'f'
    if g == 'v':
        if py in VF or (ko.startswith('(') and any(w in ko.split(')')[0] for w in VF_PAREN)): return 'f'
        if py == 'yào' and '곧' in ko: return 'f'
        return 'v'
    if g == 'f':
        if py in ('diǎn', 'lù'): return 'o'
        if py == 'duō': return 'o'
        return 'f'
    # g == 'n'
    if py in PRON: return 'o'
    if py in NUMPY or NUMRE.search(ko): return 'o'
    if ko.startswith('양사') or '세는 말' in ko: return 'o'
    if py in MEAS and ko not in MEAS_NOUN: return 'o'
    if py in ADV: return 'f'
    if ko.startswith('('): return 'f'
    return 'n'

# ---- 세부 품사 (말풍선 '여기서는 ○○' 표시용) ----
BASE = {'v': '동사', 'a': '형용사', 'n': '명사', 'e': '표현', 'f': '부사', 'o': '대명사'}
D_PART = S('a; ba; de; le; guo; ne; ma; děng; shénmede; dehuà; de huà')
D_PREP = S('bèi; bǎ; bǐ; cóng; duì; gēn; gěi; lí; wèi; wèile; yú; chúle')
D_AUX = S('děi; huì; kěyǐ; néng; bù néng; yīnggāi')
D_CONJ = S('búguò; dànshì; fǒuzé; huòzhě; háishi; kěshì; lìngwài; ránhòu; rúguǒ; suīrán; suǒyǐ; yīnwèi; yàoburán; érqiě; bùjǐn; búdàn; bùguǎn; wúlùn; zhǐyào; zhǐyǒu; tóngshí; zǒngzhī; jiùshì; bǐrú; bǐrú shuō')
D_LOC = S('li; shang; yǐhòu; zhīqián; yǐwài; dāngzhōng')
D_QTY = S('diǎnr; yìdiǎnr; yìxiē')

def detail(py, ko, c):
    if c in 'van': return BASE[c]
    if c == 'e': return '표현'
    if c == 'o':
        if py == 'hāhā': return '감탄사'
        if py in PHRASE: return '전치사 + 명사' if py == 'zài jiā' else '표현'
        if py in ('fēn', 'máo'): return '양사'
        if py in D_QTY: return '수량 표현'
        if py in PRON:
            if ' ' in py: return '표현 (묻는 말)' if re.search(r'shénme|duō|nǎ', py) else '표현'
            return '대명사'
        if py in NUMPY or NUMRE.search(ko):
            if re.search(r'월$|년$', ko): return '명사'
            if ' ' in re.sub(r'\s*\(.*\)', '', py) or py.startswith('dì'): return '수량 표현'
            return '수사'
        if py == 'duō': return '수사 뒤 (남짓)'
        if py == 'yuè': return '명사'
        return '양사'
    # c == 'f'
    if py == 'hé': return '접속사·전치사'
    if py in ('bu', 'de') and '결과' in ko: return '조사 (가능 보어)'
    if py == 'de' and '정도' in ko: return '조사 (정도 보어)'
    if '(동사 뒤' in ko or '(결과)' in ko or '(형용사 뒤)' in ko or '해 내다' in ko or py in ('jí',) or (py == 'duō' and '훨씬' in ko):
        return '보어'
    if py in D_PART: return '조사'
    if py == 'dào': return '전치사'
    if py == 'zài' and '~에' in ko: return '전치사·부사' if '중' in ko else '전치사'
    if py in D_PREP: return '전치사'
    if py in ('xiǎng', 'yào') and ('하고 싶다' in ko or '하려고' in ko or '해야' in ko): return '조동사'
    if py in D_AUX: return '조동사'
    if py == 'nà': return '접속사'
    if py in D_CONJ: return '접속사'
    if py in D_LOC: return '방위사'
    if py == 'shí': return '명사 (때)'
    if py in ('ràng', 'shǐ'): return '동사 (시키다)'
    if py in ('qǐng', 'bùrú'): return '동사'
    if py == 'méiyǒu': return '동사 (비교)'
    if py == 'shì': return '동사 (강조)'
    if py == 'gāngcái': return '명사 (때)'
    if py == 'zuìhòu': return '명사'
    if py == 'kànlái': return '말머리 표현'
    if py == 'yíxià': return '수량 표현 (동사 뒤)'
    if py in ('kuài', 'zǎo', 'yìbān') and not re.search(r'곧', ko): return '형용사 (부사처럼)'
    if py == 'nán bu nán': return '표현 (묻는 말)'
    if py == 'zǒng de': return '표현'
    return '부사'

out, cnt = {}, {}
det = {}
for key in sorted(W):
    py, ko = key.split('|', 1)
    c = classify(py, ko); cnt[c] = cnt.get(c, 0) + 1
    if c != guess(ko): out[key] = c
    d = detail(py, ko, c)
    if d != BASE.get(c) or c in 'of': det[key] = d
open(os.path.join(R, '..', '..', 'assets', 'pos.js'), 'w').write(
    '/* 병음 단어 종류 표 (tools/pos/build.py가 만듦 — 직접 고치지 말 것). POS: 뜻으로 짐작한 것과 다른 단어만, POS2: 세부 품사(기본 동사·형용사·명사·부사와 다를 때) */\n'
    'TSC.POS = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
    'TSC.POS2 = ' + json.dumps(det, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('words', len(W), 'table', len(out), cnt)
if os.environ.get('DET'):
    g = {}
    for key in sorted(W):
        py, ko = key.split('|', 1); g.setdefault(detail(py, ko, classify(py, ko)), []).append(py + '=' + ko)
    for k, v in g.items():
        if k in ('동사', '명사', '형용사'): print('==', k, len(v)); continue
        print('==', k, len(v)); print('; '.join(v))
if os.environ.get('LIST'):
    for c in 'vafneo':
        print('==', c); print('; '.join(k.replace('|', '=') for k in sorted(W) if classify(*k.split('|', 1)) == c))
