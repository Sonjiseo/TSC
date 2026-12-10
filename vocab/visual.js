/* 주제별 단어장 맨 위 '🖼 한눈에 보기' (2026-12-10 사용자 요청: 그림·시각 자료로 주제 요약).
   VOC_VIS[주제 id] = (W, P) => html
   W(병음, 그림, 짧은 뜻) = 단어장 단어 칩(누르면 단어 상세), P(병음, 뜻) = 단어장에 없는 말(누를 수 없음).
   한자는 쓰지 않는다. 색은 app.css 토큰 + 이모지만. */
(function () {
  const sec = (t, body, note) => '<div class="vz-sec"><h4>' + t + '</h4>' + body + (note ? '<p class="vz-note">' + note + '</p>' : '') + '</div>';
  const grid = items => '<div class="vzg">' + items.join('') + '</div>';
  const row = (items, cls) => '<div class="vz-row' + (cls ? ' ' + cls : '') + '">' + items.join('<span class="vz-ar">→</span>') + '</div>';
  const line = (items, on) => '<div class="vz-line">' + items.map((x, i) => '<div class="vz-cell' + (i === on ? ' on' : '') + '">' + x + '</div>').join('') + '</div>';
  const pair = (a, b) => '<div class="vz-pair">' + a + '<span class="vz-vs">↔</span>' + b + '</div>';

  window.VOC_VIS = {
    dir: (W, P) =>
      sec('🧭 동서남북',
        '<div class="vz-cross">' +
          '<div></div><div>' + W('běi', '⬆️') + '</div><div></div>' +
          '<div>' + W('xī', '⬅️') + '</div><div class="vz-mid">🧭</div><div>' + W('dōng', '➡️') + '</div>' +
          '<div></div><div>' + W('nán', '⬇️') + '</div><div></div>' +
        '</div>', '말할 때는 dōng → nán → xī → běi 순서(동남서북)로 자주 말해요.') +
      sec('📦 위·아래·왼쪽·오른쪽·안·밖',
        '<div class="vz-box">' +
          '<div class="vz-wai">' + W('wài', '', '밖') + '</div>' +
          '<div class="vz-cross">' +
            '<div></div><div>' + W('shàng', '⬆️') + '</div><div></div>' +
            '<div>' + W('zuǒ', '⬅️') + '</div><div class="vz-in">' + W('lǐ', '📦', '안') + '</div><div>' + W('yòu', '➡️') + '</div>' +
            '<div></div><div>' + W('xià', '⬇️') + '</div><div></div>' +
          '</div>' +
        '</div>', '위치 말 뒤에 bian(또는 miàn)을 붙이면 ‘~쪽’: shàngbian 위쪽, lǐbian 안쪽, zuǒbian 왼쪽. 물건 뒤에 바로 붙일 때는 짧게 shang·li(경성): zhuōzi shang 책상 위.') +
      sec('🧍 앞·뒤·옆·맞은편·사이',
        '<div class="vz-pos">' +
          '<div class="vz-pi"><div class="vz-em">🧍<span class="vz-arr">→</span>🌳</div>' + W('qián', '', '앞') + '</div>' +
          '<div class="vz-pi"><div class="vz-em">🌳<span class="vz-arr">←</span>🧍</div>' + W('hòu', '', '뒤') + '</div>' +
          '<div class="vz-pi"><div class="vz-em">🧍🧍</div>' + W('pángbiān', '', '옆') + '</div>' +
          '<div class="vz-pi"><div class="vz-em">🧍 🛣️ 🏪</div>' + W('duìmiàn', '', '맞은편') + '</div>' +
          '<div class="vz-pi"><div class="vz-em">🏠 🧍 🏠</div>' + W('zhōngjiān', '', '사이') + '</div>' +
        '</div>') +
      sec('🚶 길 안내',
        grid([W('wǎng qián zǒu', '⬆️', '앞으로 가다'), W('wǎng yòu guǎi', '↪️', '오른쪽으로 돌다'), P('wǎng zuǒ guǎi', '왼쪽으로 돌다', '↩️')]),
        'wǎng + 방향 + 동사 = ~쪽으로 ~하다.'),

    people: (W, P) =>
      sec('👪 가족 나무',
        '<div class="vz-tree">' +
          '<div class="vz-gen">' + W('yéye', '👴', '할아버지') + W('nǎinai', '👵', '할머니') + '</div>' +
          '<div class="vz-down">│</div>' +
          '<div class="vz-gen">' + W('bàba', '👨', '아빠') + W('māma', '👩', '엄마') + '</div>' +
          '<div class="vz-down">│</div>' +
          '<div class="vz-gen vz-me">' +
            '<div class="vz-sub"><span class="vz-tag">나보다 위</span>' + W('gēge', '👦', '형·오빠') + W('jiějie', '👧', '누나·언니') + '</div>' +
            '<div class="vz-meb">🙋<b>wǒ</b><small>나</small></div>' +
            '<div class="vz-sub"><span class="vz-tag">나보다 아래</span>' + W('dìdi', '👦', '남동생') + W('mèimei', '👧', '여동생') + '</div>' +
          '</div>' +
        '</div>', '아빠 쪽 할아버지·할머니가 yéye·nǎinai예요.') +
      sec('💑 결혼하면',
        '<div class="vz-tree">' +
          '<div class="vz-gen">' + W('àirén', '💑', '배우자') + '<span class="vz-eq">=</span>' + W('zhàngfu', '🤵', '남편') + '<span class="vz-eq">/</span>' + W('qīzi', '👰', '아내') + '</div>' +
          '<div class="vz-down">│</div>' +
          '<div class="vz-gen">' + W('háizi', '🧒', '아이') + '<span class="vz-eq">=</span>' + W('érzi', '👦', '아들') + '<span class="vz-eq">/</span>' + W('nǚ\'ér', '👧', '딸') + '</div>' +
        '</div>', 'àirén은 ‘애인’이 아니라 배우자예요.') +
      sec('🧑‍🤝‍🧑 그 밖의 사람',
        grid([W('jiārén', '🏠', '가족'), W('péngyou', '🤝', '친구'), W('tóngshì', '💼', '동료'), W('nánde', '🙎‍♂️', '남자'), W('nǚde', '🙎‍♀️', '여자')])),

    date: (W, P) =>
      sec('📅 날 — 어제·오늘·내일',
        line([W('qiántiān', '', '그저께'), W('zuótiān', '', '어제'), W('jīntiān', '📍', '오늘'), W('míngtiān', '', '내일'), W('hòutiān', '', '모레')], 2)) +
      sec('🗓️ 해 — 작년·올해·내년',
        line([W('qiánnián', '', '재작년'), W('qùnián', '', '작년'), W('jīnnián', '📍', '올해'), W('míngnián', '', '내년'), W('hòunián', '', '내후년')], 2),
        '날과 해는 앞 글자가 거의 같아요: qián(전전) · zuó/qù(지난) · jīn(지금) · míng(다음) · hòu(다다음). 작년만 qùnián이에요.') +
      sec('🔁 주·달 — 지난·이번·다음',
        line([W('shàng ge xīngqī', '', '지난주'), W('zhège xīngqī', '📍', '이번 주'), W('xià ge xīngqī', '', '다음 주')], 1) +
        line([W('shàng ge yuè', '', '지난달'), W('zhège yuè', '📍', '이번 달'), W('xià ge yuè', '', '다음 달')], 1),
        'shàng(위) = 지난, zhège = 이번, xià(아래) = 다음.') +
      sec('📆 요일 — xīngqī + 숫자',
        '<div class="vz-week">' +
          W('xīngqīyī', '', '월') + P('xīngqī\'èr', '화') + P('xīngqīsān', '수') + P('xīngqīsì', '목') + P('xīngqīwǔ', '금') + P('xīngqīliù', '토') + W('xīngqītiān', '', '일') +
        '</div>', '월요일부터 xīngqī 뒤에 yī·èr·sān…을 붙이고, 일요일만 tiān(또는 rì)이에요. 주말 = ' + 'zhōumò.') +
      sec('🗒️ 날짜 읽기',
        '<div class="vz-ex"><b>2026 nián 12 yuè 10 hào</b> = 2026년 12월 10일</div>',
        '년 nián → 월 yuè → 일 hào 순서(한국어와 같아요). 말할 때는 hào, 글에서는 rì.'),

    time: (W, P) =>
      sec('🌞 하루',
        line([W('zǎoshang', '🌅', '아침'), W('shàngwǔ', '☀️', '오전'), W('zhōngwǔ', '🕛', '정오'), W('xiàwǔ', '🌤️', '오후'), W('wǎnshang', '🌙', '저녁·밤')], -1),
        '때 말은 동사 앞에: Wǒ zǎoshang qī diǎn qǐchuáng. (저는 아침 7시에 일어나요)') +
      sec('🕘 15분·30분·45분',
        '<div class="vz-clock">' +
          '<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" class="vz-face"/>' +
            '<path d="M60 60 L60 6 A54 54 0 0 1 114 60 Z" class="vz-q1"/>' +
            '<line x1="60" y1="60" x2="60" y2="22" class="vz-hand"/><line x1="60" y1="60" x2="88" y2="60" class="vz-hand"/><circle cx="60" cy="60" r="3" class="vz-dot"/>' +
            '<text x="60" y="18" class="vz-num">12</text><text x="104" y="64" class="vz-num">3</text><text x="60" y="110" class="vz-num">6</text><text x="16" y="64" class="vz-num">9</text>' +
          '</svg>' +
          '<div class="vz-clist">' + W('yí kè', '¼', '15분') + W('bàn', '½', '30분') + W('sān kè', '¾', '45분') + '</div>' +
        '</div>',
        '8:15 = bā diǎn yí kè · 8:30 = bā diǎn bàn · 8:45 = bā diǎn sān kè. 시각은 diǎn(시) · fēn(분), 걸린 시간은 xiǎoshí(시간) · fēnzhōng(분).') +
      sec('⏱️ 시각과 시간',
        pair(W('diǎn', '🕗', '시'), W('xiǎoshí', '⏳', '시간 (동안)')) + pair(W('fēn', '🕗', '분'), W('fēnzhōng', '⏳', '분 (동안)')) +
        pair(W('zǎo', '🐓', '이르다'), W('wǎn', '🌙', '늦다')) + pair(W('kuài', '🐇', '빠르다'), W('màn', '🐢', '느리다')) +
        pair(W('yǐqián', '⬅️', '이전'), W('yǐhòu', '➡️', '이후'))),

    weather: (W, P) =>
      sec('🍃 사계절',
        '<div class="vz-season">' +
          '<div>' + W('chūntiān', '🌸', '봄') + W('nuǎnhuo', '', '따뜻하다') + '</div>' +
          '<div>' + W('xiàtiān', '☀️', '여름') + W('yánrè', '', '무덥다') + '</div>' +
          '<div>' + W('qiūtiān', '🍁', '가을') + W('liángkuai', '', '시원하다') + '</div>' +
          '<div>' + W('dōngtiān', '⛄', '겨울') + W('hánlěng', '', '춥다') + '</div>' +
        '</div>', 'jìjié = 계절. 말할 때는 짧게 rè(덥다)·lěng(춥다)도 많이 써요.') +
      sec('🌦️ 날씨',
        grid([W('qíngtiān', '☀️', '맑은 날'), W('yīntiān', '☁️', '흐린 날'), W('xià yǔ', '🌧️', '비가 오다'), W('xià xuě', '❄️', '눈이 오다'), W('guā fēng', '💨', '바람이 불다')]),
        '비·눈은 ‘내리다’ = xià, 바람은 ‘불다’ = guā.') +
      sec('🌡️ 일기예보',
        grid([W('tiānqì yùbào', '📺', '일기예보'), W('qìwēn', '🌡️', '기온'), W('wēndù', '🌡️', '온도')]),
        '영상 25도 = língshàng èrshíwǔ dù'),

    num: (W, P) =>
      sec('🔢 1~10',
        '<div class="vz-nums">' + [['yī', '1'], ['èr', '2'], ['sān', '3'], ['sì', '4'], ['wǔ', '5'], ['liù', '6'], ['qī', '7'], ['bā', '8'], ['jiǔ', '9'], ['shí', '10']].map(([p, n]) => W(p, '<em>' + n + '</em>', '')).join('') + '</div>') +
      sec('🧱 큰 숫자 만들기',
        '<div class="vz-build">' +
          '<div>' + W('shí', '', '10') + ' + ' + W('yī', '', '1') + ' = ' + W('shíyī', '', '11') + '</div>' +
          '<div>' + W('èr', '', '2') + ' × ' + W('shí', '', '10') + ' = ' + W('èrshí', '', '20') + '</div>' +
          '<div>' + W('jiǔ', '', '9') + ' × ' + W('shí', '', '10') + ' = ' + W('jiǔshí', '', '90') + '</div>' +
        '</div>' +
        line([W('yìbǎi', '', '100'), W('yìqiān', '', '1,000'), W('yíwàn', '', '10,000')], -1),
        '한국어처럼 쌓아요: 25 = èrshíwǔ(2·10·5). 백·천·만 앞에는 꼭 yī를 붙여요(yìbǎi, 한국어는 그냥 ‘백’).') +
      sec('⚠️ 헷갈리는 1·2·0',
        grid([W('yāo', '☎️', '번호 속 1'), W('liǎng', '✌️', '두 개'), W('líng', '0️⃣', '0')]),
        '전화번호·방 번호의 1은 yāo, 개수 2(두 개)는 liǎng ge, 순서·숫자 2는 èr.'),

    price: (W, P) =>
      sec('💴 돈 단위 — 글말 vs 입말',
        '<div class="vz-money">' +
          '<div class="vz-mh"></div><div class="vz-mh">글말 (가격표)</div><div class="vz-mh">입말 (말할 때)</div>' +
          '<div class="vz-mv">1</div><div>' + W('yuán', '', '위안') + '</div><div>' + W('kuài', '💬', '위안') + '</div>' +
          '<div class="vz-mv">0.1</div><div>' + W('jiǎo', '', '0.1위안') + '</div><div>' + W('máo', '💬', '0.1위안') + '</div>' +
          '<div class="vz-mv">0.01</div><div>' + W('fēn', '', '0.01위안') + '</div><div>' + W('fēn', '💬', '0.01위안') + '</div>' +
        '</div>',
        '1 kuài = 10 máo = 100 fēn. 3.50위안 = sān kuài wǔ (máo) — 마지막 단위는 말하지 않아도 돼요.') +
      sec('🧾 값 묻기', grid([W('yígòng duōshao qián', '🛒', '전부 얼마예요?')])),

    unit: (W, P) =>
      sec('⚖️ 무게',
        row([W('gōngjīn', '', '킬로그램'), W('jīn', '', '근'), W('kè', '', '그램')]),
        '1 gōngjīn = 2 jīn = 1000 kè. 중국 시장에서는 jīn(500g)으로 많이 팔아요.') +
      sec('📏 길이',
        row([W('qiānmǐ', '', '킬로미터'), W('mǐ', '', '미터'), W('límǐ', '', '센티미터')]),
        '1 qiānmǐ = 1000 mǐ, 1 mǐ = 100 límǐ. 키 1미터 80 = yì mǐ bā.') +
      sec('↕️ 높다·길다',
        pair(W('gāo', '🦒', '높다·크다'), W('dī', '🐜', '낮다')) + grid([W('cháng', '📏', '길다'), W('dù', '🌡️', '도')])) +
      sec('🏢 층·번호',
        grid([W('lóu', '🏢', '층·건물'), W('céng', '🏬', '층'), W('lù', '🚌', '~번 버스'), W('diànhuà hàomǎ', '☎️', '전화번호'), W('shǒujī hàomǎ', '📱', '휴대폰 번호'), W('fángjiān hàomǎ', '🚪', '방 번호')]),
        '3층 = sān lóu (또는 sān céng), 5번 버스 = wǔ lù.'),

    basic: (W, P) =>
      sec('↔️ 반대말 짝',
        pair(W('dà', '🐘', '크다'), W('xiǎo', '🐭', '작다')) +
        pair(W('duō', '🍎🍎🍎', '많다'), W('shǎo', '🍎', '적다')) +
        pair(W('yuǎn', '🏔️', '멀다'), W('jìn', '🏠', '가깝다')) +
        pair(W('lěng', '🥶', '춥다'), W('rè', '🥵', '덥다')) +
        pair(W('pàng', '🐷', '뚱뚱하다'), W('shòu', '🦒', '마르다'))) +
      sec('❓ 묻는 말 — 누가·어디·언제·무엇·어떻게·왜',
        grid([W('shéi', '🧑', '누구'), W('nǎr', '📍', '어디'), W('shénme shíhou', '🕒', '언제'), W('zěnme', '🛠️', '어떻게'), W('wèi shénme', '🤔', '왜'), W('zěnmeyàng', '👍', '어때'), W('duōshao', '🔢', '얼마'), W('jǐ', '✋', '몇')]),
        'jǐ는 10보다 작을 것 같을 때(jǐ ge), 큰 수·값은 duōshao.') +
      sec('🔗 말 잇기',
        row([W('xiān', '1️⃣', '먼저'), W('ránhòu', '2️⃣', '그다음에'), W('zài', '3️⃣', '다시')]) +
        pair(W('yīnwèi', '💡', '왜냐하면'), W('dànshì', '↩️', '하지만'))),

    work: (W, P) =>
      sec('🏢 회사의 하루',
        row([W('shàngbān', '🌅', '출근'), W('gōngzuò', '💻', '일'), W('xiàbān', '🌆', '퇴근')]) +
        grid([W('jiābān', '🌙', '야근'), W('chūchāi', '✈️', '출장'), W('huí jiā', '🏠', '집에 가다')])) +
      sec('🚇 타는 법 — zuò / qí',
        '<div class="vz-ride"><div class="vz-rk">' + W('zuò', '🪑', '타다') + '<small>앉아서 타는 것</small></div>' +
          grid([W('dìtiě', '🚇', '지하철'), W('gōnggòng qìchē', '🚌', '버스'), W('chūzūchē', '🚕', '택시')]) + '</div>' +
        '<div class="vz-ride"><div class="vz-rk">' + W('qí', '🦵', '타다') + '<small>다리를 벌리고 타는 것</small></div>' +
          grid([W('zìxíngchē', '🚲', '자전거')]) + '</div>' +
        '<div class="vz-ride"><div class="vz-rk">' + W('zǒu', '🚶', '걷다') + '</div>' + grid([W('dǔchē', '🚗🚗🚗', '차가 막히다')]) + '</div>'),

    school: (W, P) =>
      sec('🎒 학교 계단',
        '<div class="vz-stairs">' + [['xiǎoxué', '🧒'], ['chūzhōng', '🧑'], ['gāozhōng', '🧑‍🎓'], ['dàxué', '🎓']].map(([p, e], i) => '<div style="--i:' + i + '">' + W(p, e) + '</div>').join('') + '</div>',
        'xiǎoxué 초등 → chūzhōng 중 → gāozhōng 고 → dàxué 대학교.') +
      sec('📚 한 학기',
        row([W('kāixué', '🏫', '개학'), W('shàngkè', '📖', '수업'), W('kǎoshì', '📝', '시험'), W('fàngjià', '🏖️', '방학'), W('bìyè', '🎓', '졸업')]) +
        pair(W('shǔjià', '☀️', '여름방학'), W('hánjià', '❄️', '겨울방학')) +
        pair(W('shàngkè', '🔔', '수업 시작'), W('xiàkè', '🔔', '수업 끝')) +
        pair(W('yùxí', '⏪', '예습'), W('fùxí', '🔁', '복습')),
        'fàngxué는 그날 수업이 끝나는 것, 방학은 fàngjià예요.'),

    health: (W, P) =>
      sec('🧍 몸',
        '<div class="vz-body">' +
          '<div class="vz-bl">' + W('tóu', '🧠', '머리') + W('yǎnjing', '👁️', '눈') + W('sǎngzi', '🗣️', '목구멍') + '</div>' +
          '<div class="vz-bf">🧍</div>' +
          '<div class="vz-bl">' + W('yá', '🦷', '이') + W('dùzi', '🫃', '배') + W('tuǐ', '🦵', '다리') + '</div>' +
        '</div>') +
      sec('🤒 아플 때',
        grid([W('tóuténg', '🤕', '머리가 아프다'), W('fāshāo', '🤒', '열이 나다'), W('gǎnmào', '🤧', '감기'), W('liú bítì', '💧', '콧물'), W('lā dùzi', '🚽', '배탈'), W('shuāidǎo', '🤸', '넘어지다')]),
        '몸이 안 좋다 = bù shūfu. 부위 + téng = ~이 아프다(tóu téng, dùzi téng).') +
      sec('🏥 병원에서',
        row([W('kàn yīshēng', '👨‍⚕️', '진료'), W('jiǎnchá', '🩺', '검사'), W('chī yào', '💊', '약 먹기')]) +
        grid([W('zhùyuàn', '🛏️', '입원'), W('zuò shǒushù', '🏥', '수술'), W('hùshi', '👩‍⚕️', '간호사'), W('bìngrén', '🤒', '환자')])),

    sport: (W, P) =>
      sec('🏀 공 운동 — 손으로 치면 dǎ, 발로 차면 tī',
        '<div class="vz-ride"><div class="vz-rk"><span class="vz-p"><b>dǎ</b><small>치다·하다</small></span></div>' +
          grid([W('lánqiú', '🏀', '농구'), W('bàngqiú', '⚾', '야구'), W('wǎngqiú', '🎾', '테니스'), W('yǔmáoqiú', '🏸', '배드민턴'), W('pīngpāngqiú', '🏓', '탁구'), W('gāo\'ěrfūqiú', '⛳', '골프'), W('táiqiú', '🎱', '당구')]) + '</div>' +
        '<div class="vz-ride"><div class="vz-rk"><span class="vz-p"><b>tī</b><small>차다</small></span></div>' + grid([W('zúqiú', '⚽', '축구')]) + '</div>',
        'dǎ lánqiú 농구를 하다 · tī zúqiú 축구를 하다.') +
      sec('🏃 그 밖의 운동', grid([W('yóuyǒng', '🏊', '수영'), W('pǎobù', '🏃', '달리기'), W('sànbù', '🚶', '산책'), W('huáxuě', '⛷️', '스키')])),

    rest: (W, P) =>
      sec('👅 맛',
        grid([W('suān', '🍋', '시다'), W('tián', '🍰', '달다'), W('kǔ', '☕', '쓰다'), W('là', '🌶️', '맵다'), W('xián', '🧂', '짜다'), W('yóunì', '🍟', '느끼하다'), W('hǎochī', '😋', '맛있다')])) +
      sec('🍽️ 식당에서 순서',
        row([W('càidān', '📋', '메뉴'), W('lái', '🙋', '주세요'), W('shàng cài', '🍲', '요리가 나오다'), W('cháng', '🥢', '맛보다'), W('qǐngkè', '💳', '한턱내다')]) +
        grid([W('dǎbāo', '🥡', '포장'), W('wàimài', '🛵', '배달'), W('kāi fāpiào', '🧾', '영수증')]),
        '주문할 때 lái = ‘주세요’: Lái yí ge … (…하나 주세요).'),

    shop: (W, P) =>
      sec('🎨 색깔 — 색 + sè',
        grid([W('hóngsè', '🔴', '빨강'), W('chéngsè', '🟠', '주황'), W('huángsè', '🟡', '노랑'), W('lǜsè', '🟢', '초록'), W('lánsè', '🔵', '파랑'), W('zǐsè', '🟣', '보라'), W('fěnsè', '🌸', '분홍'), W('báisè', '⚪', '흰색'), W('hēisè', '⚫', '검정')]),
        '색깔 = yánsè. 색 이름 끝은 모두 sè예요.') +
      sec('🏷️ 값·상태 반대말',
        pair(W('guì', '💰', '비싸다'), W('piányi', '🪙', '싸다')) + pair(W('xīn', '✨', '새롭다'), W('jiù', '🧺', '낡다'))) +
      sec('🛍️ 쇼핑 순서',
        row([W('guàngjiē', '🚶', '구경'), W('shì yīfu', '👗', '입어 보기'), W('xuǎn', '👆', '고르기'), W('jiézhàng', '💳', '계산')]) +
        grid([W('xiànjīn', '💵', '현금'), W('xìnyòngkǎ', '💳', '신용카드'), W('shuākǎ', '📟', '카드 결제'), W('dǎzhé', '🏷️', '할인'), W('tuì qián', '↩️', '환불')]),
        '계산하다 = jiézhàng 또는 mǎidān.'),

    food: (W, P) =>
      sec('🍎 과일', grid([W('píngguǒ', '🍎'), W('xiāngjiāo', '🍌'), W('júzi', '🍊', '귤'), W('chéngzi', '🍊', '오렌지'), W('xīguā', '🍉'), W('lí', '🍐'), W('pútao', '🍇'), W('cǎoméi', '🍓'), W('bōluó', '🍍')])) +
      sec('🥤 마실 것', grid([W('chá', '🍵'), W('kāfēi', '☕'), W('kělè', '🥤'), W('guǒzhīr', '🧃'), W('niúnǎi', '🥛'), W('píjiǔ', '🍺')])) +
      sec('🍜 먹을 것', grid([W('mǐfàn', '🍚'), W('miàntiáo', '🍜'), W('jiǎozi', '🥟'), W('bāozi', '🥟', '만두(찐빵)'), W('hànbǎobāo', '🍔'), W('zhájī', '🍗'), W('bǐsà', '🍕'), W('yìdàlìmiàn', '🍝'), W('yángròuchuàn', '🍢'), W('bīngqílín', '🍦'), W('bǐnggān', '🍪'), W('dàngāo', '🎂')])),

    place: (W, P) =>
      sec('🏙️ 동네 장소', grid([W('yínháng', '🏦'), W('yóujú', '🏤'), W('yīyuàn', '🏥'), W('yàodiàn', '💊'), W('xuéxiào', '🏫'), W('túshūguǎn', '📚'), W('shūdiàn', '📖'), W('gōngyuán', '🌳'), W('dàxíng chāoshì', '🛒'), W('shāngdiàn', '🏪'), W('kāfēitīng', '☕'), W('diànyǐngyuàn', '🎬'), W('jǐngchájú', '👮'), W('dòngwùyuán', '🦁')])) +
      sec('🚉 멀리 갈 때', grid([W('jīchǎng', '✈️'), W('huǒchēzhàn', '🚆')])) +
      sec('🛋️ 방 안', grid([W('chuáng', '🛏️'), W('shāfā', '🛋️'), W('chuānghu', '🪟'), W('qiáng', '🧱')])),

    things: (W, P) =>
      sec('🎒 내 물건', grid([W('shǒujī', '📱'), W('diànnǎo', '💻'), W('diànshì', '📺'), W('yǔsǎn', '☂️'), W('shūbāo', '🎒'), W('qiánbāo', '👛'), W('bēizi', '🥤'), W('zhuōzi', '🪵'), W('yǐzi', '🪑')])) +
      sec('👕 입고 신는 것', grid([W('yīfu', '👕'), W('kùzi', '👖'), W('qúnzi', '👗'), W('xié', '👟')]), '옷·신발은 입다·신다 둘 다 chuān.'),

    house: (W, P) =>
      sec('🧹 집안일', grid([W('zuò fàn', '🍳'), W('xǐ wǎn', '🍽️'), W('xǐ yīfu', '👕'), W('dǎsǎo fángjiān', '🧹'), W('dào lājī', '🗑️'), W('cā bōli', '🪟'), W('xǐ chē', '🚗'), W('kān háizi', '👶')]), '‘씻다’는 xǐ: xǐ wǎn 설거지, xǐ yīfu 빨래, xǐ chē 세차.'),

    hobby: (W, P) =>
      sec('🎵 취미', grid([W('chàng gē', '🎤'), W('tiàowǔ', '💃'), W('tīng yīnyuè', '🎧'), W('tán gāngqín', '🎹'), W('huà huàr', '🎨'), W('kàn shū', '📖'), W('kàn diànyǐng', '🎬'), W('kàn diànshì', '📺'), W('kàn yǎnchànghuì', '🎫'), W('wánr yóuxì', '🎮'), W('shàngwǎng', '🌐'), W('pāizhào', '📷'), W('lǚxíng', '🧳'), W('páshān', '⛰️'), W('xiūxi', '🛌')]),
        '‘보다’는 모두 kàn: kàn shū 책, kàn diànyǐng 영화, kàn diànshì TV.'),
  };
})();
