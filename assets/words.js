/* TSC 학습 페이지 — 단어 상세(예문·유의어·반의어·관련 단어)
   REL: 병음(괄호 풀어쓰기 제외) → [{m: 뜻에 들어가는 말(여러 뜻일 때 구분), syn, ant, rel, note}]
   각 단어: [병음, 한글(음절은 | 로 구분), 뜻]  — 성조선은 병음에서 자동으로 그림
   3급 수준에서 확실한 짝만 넣는다. 새 단어를 넣을 때도 정확성 확인 규칙을 따른다. */
(function(){
const T = window.TSC, esc = T.esc;
const REL = {
  'yùndòngxié': [{rel:[['píxié','피|시에','구두']]}],
  'píxié': [{rel:[['yùndòngxié','윈|동|시에','운동화']]}],
  'fāpàng': [{ant:[['jiǎn féi','지엔 페이','살을 빼다']]}],
  'kuài': [{m:'빠르', ant:[['màn','만','느리다']]}, {m:'위안', syn:[['yuán','위엔','위안 (공식 단위)']], rel:[['máo','마오','0.1위안'],['fēn','펀','0.01위안']]}],
  'màn': [{ant:[['kuài','콰이','빠르다']]}],
  'lǚyóu': [{syn:[['lǚxíng','뤼|싱','여행하다']], note:'lǚyóu는 관광·놀러 가는 여행, lǚxíng은 여행 전반(이동 포함). 3급 답변에서는 서로 바꿔 써도 돼요.'}],
  'lǚxíng': [{syn:[['lǚyóu','뤼|요우','여행하다 (관광)']], note:'lǚyóu는 관광·놀러 가는 여행, lǚxíng은 여행 전반(이동 포함). 3급 답변에서는 서로 바꿔 써도 돼요.'}],
  'zǎo': [{ant:[['wǎn','완','늦다']]}],
  'wǎn': [{m:'늦', ant:[['zǎo','자오','이르다']]}],
  'zǎoshang': [{ant:[['wǎnshang','완|샹','저녁, 밤']]}],
  'wǎnshang': [{ant:[['zǎoshang','자오|샹','아침']]}],
  'shàngwǔ': [{ant:[['xiàwǔ','시아|우','오후']], rel:[['zhōngwǔ','종|우','한낮, 정오 무렵']]}],
  'xiàwǔ': [{ant:[['shàngwǔ','샹|우','오전']], rel:[['zhōngwǔ','종|우','한낮, 정오 무렵']]}],
  'zhōngwǔ': [{rel:[['shàngwǔ','샹|우','오전'],['xiàwǔ','시아|우','오후']]}],
  'kāimén': [{ant:[['guānmén','관|먼','문을 닫다']]}],
  'guānmén': [{ant:[['kāimén','카이|먼','문을 열다']]}],
  'kāishǐ': [{ant:[['jiéshù','지에|슈','끝나다']]}],
  'yǐqián': [{syn:[['zhīqián','즐|치엔','~하기 전']], ant:[['yǐhòu','이|허우','이후']]}],
  'yǐhòu': [{syn:[['zhīhòu','즐|허우','~한 후']], ant:[['yǐqián','이|치엔','이전']]}],
  'zhīqián': [{syn:[['yǐqián','이|치엔','이전']], ant:[['zhīhòu','즐|허우','~한 후']]}],
  'zuótiān': [{ant:[['míngtiān','밍|티엔','내일']], rel:[['jīntiān','진|티엔','오늘']]}],
  'jīntiān': [{rel:[['zuótiān','주오|티엔','어제'],['míngtiān','밍|티엔','내일']]}],
  'míngtiān': [{ant:[['zuótiān','주오|티엔','어제']], rel:[['jīntiān','진|티엔','오늘'],['hòutiān','허우|티엔','모레']]}],
  'qiántiān': [{ant:[['hòutiān','허우|티엔','모레']]}],
  'hòutiān': [{ant:[['qiántiān','치엔|티엔','그저께']]}],
  'qùnián': [{ant:[['míngnián','밍|니엔','내년']], rel:[['jīnnián','진|니엔','올해']]}],
  'jīnnián': [{rel:[['qùnián','취|니엔','작년'],['míngnián','밍|니엔','내년']]}],
  'míngnián': [{ant:[['qùnián','취|니엔','작년']], rel:[['jīnnián','진|니엔','올해']]}],
  'shàng ge xīngqī': [{ant:[['xià ge xīngqī','시아 거 싱|치','다음 주']], rel:[['zhè ge xīngqī','즈어 거 싱|치','이번 주']]}],
  'xià ge xīngqī': [{ant:[['shàng ge xīngqī','샹 거 싱|치','지난주']], rel:[['zhè ge xīngqī','즈어 거 싱|치','이번 주']]}],
  'shàng ge yuè': [{ant:[['xià ge yuè','시아 거 위에','다음 달']], rel:[['zhè ge yuè','즈어 거 위에','이번 달']]}],
  'xià ge yuè': [{ant:[['shàng ge yuè','샹 거 위에','지난달']], rel:[['zhè ge yuè','즈어 거 위에','이번 달']]}],
  'chūntiān': [{ant:[['qiūtiān','치오우|티엔','가을']], rel:[['xiàtiān','시아|티엔','여름'],['dōngtiān','동|티엔','겨울']]}],
  'qiūtiān': [{ant:[['chūntiān','추언|티엔','봄']], rel:[['xiàtiān','시아|티엔','여름'],['dōngtiān','동|티엔','겨울']]}],
  'xiàtiān': [{ant:[['dōngtiān','동|티엔','겨울']], rel:[['chūntiān','추언|티엔','봄'],['qiūtiān','치오우|티엔','가을']]}],
  'dōngtiān': [{ant:[['xiàtiān','시아|티엔','여름']], rel:[['chūntiān','추언|티엔','봄'],['qiūtiān','치오우|티엔','가을']]}],
  'nuǎnhuo': [{ant:[['liángkuai','리앙|콰이','시원하다']], rel:[['rè','르어','덥다'],['lěng','르엉','춥다']]}],
  'liángkuai': [{ant:[['nuǎnhuo','놘|후오','따뜻하다']], rel:[['rè','르어','덥다'],['lěng','르엉','춥다']]}],
  'yánrè': [{syn:[['rè','르어','덥다']], ant:[['hánlěng','한|르엉','매우 춥다']]}],
  'hánlěng': [{syn:[['lěng','르엉','춥다']], ant:[['yánrè','옌|르어','무덥다']]}],
  'qíngtiān': [{ant:[['yīntiān','인|티엔','흐린 날']]}],
  'yīntiān': [{ant:[['qíngtiān','칭|티엔','맑은 날']]}],
  'xià yǔ': [{rel:[['xià xuě','시아 쉬에','눈이 오다'],['guā fēng','과 프엉','바람이 불다']]}],
  'xiàyǔ': [{rel:[['xià xuě','시아 쉬에','눈이 오다'],['guā fēng','과 프엉','바람이 불다']]}],
  'tiānqì': [{rel:[['tiānqì yùbào','티엔|치 위|바오','일기예보'],['qìwēn','치|원','기온']]}],
  'gāo': [{ant:[['dī','디','낮다'],['ǎi','아이','(키가) 작다']]}],
  'dī': [{ant:[['gāo','가오','높다']]}],
  'cháng': [{m:'길', ant:[['duǎn','돤','짧다']]}],
  'dōng': [{ant:[['xī','시','서쪽']]}],
  'xī': [{ant:[['dōng','동','동쪽']]}],
  'nán': [{m:'어렵', ant:[['róngyì','롱|이','쉽다']]}, {m:'남쪽', ant:[['běi','베이','북쪽']]}],
  'běi': [{ant:[['nán','난','남쪽']]}],
  'běibian': [{ant:[['nánbian','난|비엔','남쪽']]}],
  'nánbian': [{ant:[['běibian','베이|비엔','북쪽']]}],
  'qián': [{m:'앞', syn:[['qiánbian','치엔|비엔','앞쪽']], ant:[['hòu','허우','뒤']]}],
  'hòu': [{m:'뒤', syn:[['hòubian','허우|비엔','뒤쪽']], ant:[['qián','치엔','앞']]}],
  'qiánbian': [{syn:[['qián','치엔','앞']], ant:[['hòubian','허우|비엔','뒤쪽']]}],
  'zuǒ': [{syn:[['zuǒbian','주오|비엔','왼쪽']], ant:[['yòu','요우','오른쪽']]}],
  'yòu': [{m:'오른', syn:[['yòubian','요우|비엔','오른쪽']], ant:[['zuǒ','주오','왼쪽']]}],
  'zuǒbian': [{syn:[['zuǒ','주오','왼쪽']], ant:[['yòubian','요우|비엔','오른쪽']]}],
  'shàng': [{m:'위', syn:[['shàngbian','샹|비엔','위쪽']], ant:[['xià','시아','아래']]}],
  'shang': [{m:'위', ant:[['xià','시아','아래']]}],
  'xià': [{m:'아래', syn:[['xiàbian','시아|비엔','아래쪽']], ant:[['shàng','샹','위'],['shang','샹','위']]}],
  'lǐ': [{m:'안', syn:[['lǐbian','리|비엔','안쪽']], ant:[['wài','와이','밖']]}],
  'wài': [{syn:[['wàibian','와이|비엔','바깥쪽']], ant:[['lǐ','리','안']]}],
  'lǐbian': [{syn:[['lǐ','리','안']], ant:[['wàibian','와이|비엔','바깥쪽']]}],
  'wàibian': [{syn:[['wài','와이','밖']], ant:[['lǐbian','리|비엔','안쪽']]}],
  'pángbiān': [{rel:[['duìmiàn','두에이|미엔','맞은편'],['zhōngjiān','종|지엔','가운데'],['fùjìn','푸|진','근처']]}],
  'dà': [{ant:[['xiǎo','시아오','작다']]}],
  'xiǎo': [{ant:[['dà','다','크다']]}],
  'duō': [{m:'많', ant:[['shǎo','샤오','적다']]}],
  'zhòng': [{ant:[['qīng','칭','가볍다']]}],
  'yuǎn': [{ant:[['jìn','진','가깝다']]}],
  'kū': [{ant:[['xiào','시아오','웃다']]}],
  'xiào': [{m:'웃', ant:[['kū','쿠','울다']]}],
  'yōudiǎn': [{syn:[['hǎochu','하오|추','좋은 점']], ant:[['quēdiǎn','취에|디엔','단점']], note:'yōudiǎn·quēdiǎn = 그 물건·사람 자체의 장점·단점(A de yōudiǎn shì …). hǎochu·huàichu = 하면 생기는 이로움·해로움(duì shēntǐ yǒu hǎochu).'}],
  'quēdiǎn': [{syn:[['huàichu','화이|추','나쁜 점']], ant:[['yōudiǎn','요우|디엔','장점']], note:'yōudiǎn·quēdiǎn = 그 물건·사람 자체의 장점·단점(A de yōudiǎn shì …). hǎochu·huàichu = 하면 생기는 이로움·해로움(duì shēntǐ yǒu hǎochu).'}],
  'hǎochu': [{syn:[['yōudiǎn','요우|디엔','장점']], ant:[['huàichu','화이|추','나쁜 점']], note:'yōudiǎn·quēdiǎn = 그 물건·사람 자체의 장점·단점(A de yōudiǎn shì …). hǎochu·huàichu = 하면 생기는 이로움·해로움(duì shēntǐ yǒu hǎochu).'}],
  'huàichu': [{syn:[['quēdiǎn','취에|디엔','단점']], ant:[['hǎochu','하오|추','좋은 점']], note:'yōudiǎn·quēdiǎn = 그 물건·사람 자체의 장점·단점(A de yōudiǎn shì …). hǎochu·huàichu = 하면 생기는 이로움·해로움(duì shēntǐ yǒu hǎochu).'}],
  'shìhé': [{syn:[['héshì','흐어|슬','맞다, 알맞다']], note:'shìhé = 동사라서 뒤에 대상이 와요: Zhè jiàn yīfu hěn shìhé nǐ. (이 옷은 너한테 잘 맞아) · héshì = 형용사라서 뒤에 대상이 안 와요: Zhè jiàn yīfu hěn héshì. / bù héshì (안 맞다). héshì nǐ ✗ → duì nǐ hěn héshì 또는 shìhé nǐ.'}],
  'héshì': [{syn:[['shìhé','슬|흐어','적합하다, 어울리다']], note:'shìhé = 동사라서 뒤에 대상이 와요: Zhè jiàn yīfu hěn shìhé nǐ. (이 옷은 너한테 잘 맞아) · héshì = 형용사라서 뒤에 대상이 안 와요: Zhè jiàn yīfu hěn héshì. / bù héshì (안 맞다). héshì nǐ ✗ → duì nǐ hěn héshì 또는 shìhé nǐ.'}],
  'mǎi': [{ant:[['mài','마이','팔다']]}],
  'mài': [{ant:[['mǎi','마이','사다']]}],
  'guì': [{ant:[['piányi','피엔|이','싸다']]}],
  'piányi': [{ant:[['guì','구에이','비싸다']], rel:[['dǎzhé','다|즈어','할인하다']]}],
  'nánde': [{syn:[['nánrén','난|런','남자']], ant:[['nǚde','뉘|더','여자']]}],
  'nǚde': [{syn:[['nǚrén','뉘|런','여자']], ant:[['nánde','난|더','남자']]}],
  'nánrén': [{syn:[['nánde','난|더','남자']], ant:[['nǚrén','뉘|런','여자']]}],
  'nǚrén': [{syn:[['nǚde','뉘|더','여자']], ant:[['nánrén','난|런','남자']]}],
  'nǚháizi': [{ant:[['nánháizi','난|하이|즈','남자아이']]}],
  'nánháizi': [{ant:[['nǚháizi','뉘|하이|즈','여자아이']]}],
  'lǎoshī': [{rel:[['xuésheng','쉬에|성','학생']]}],
  'xuésheng': [{rel:[['lǎoshī','라오|슬','선생님']]}],
  'xiàchē': [{ant:[['shàngchē','샹|츠어','차에 타다']]}],
  'gàn': [{syn:[['zuò','주오','하다']]}],
  'zhèngzài': [{syn:[['zài','자이','~하는 중이다']]}],
  'fàndiàn': [{syn:[['cāntīng','찬|팅','식당'],['fànguǎnr','판|괄','식당'],['jiǔdiàn','지오우|디엔','호텔']], note:'fàndiàn은 ‘호텔’이라는 뜻으로도 써요.'}],
  'cāntīng': [{syn:[['fàndiàn','판|디엔','식당'],['fànguǎnr','판|괄','식당']]}],
  'rì': [{syn:[['hào','하오','일 (날짜, 입말)']]}],
  'hào': [{m:'일', syn:[['rì','를','일 (날짜, 글말)']]}],
  'xīngqī': [{syn:[['zhōu','저우','주']]}],
  'xīngqītiān': [{syn:[['xīngqīrì','싱|치|를','일요일']]}],
  'yuán': [{syn:[['kuài','콰이','위안 (입말)']]}],
  'máo': [{syn:[['jiǎo','지아오','0.1위안 (공식 단위)']]}],
  'jiǎo': [{syn:[['máo','마오','0.1위안 (입말)']]}],
  'xiǎoshí': [{syn:[['zhōngtóu','종|터우','시간 (입말)']]}],
  'gōnggòngqìchē': [{syn:[['gōngjiāochē','공|지아오|츠어','버스']]}],
  'gōnggòng qìchē': [{syn:[['gōngjiāochē','공|지아오|츠어','버스']]}],
  'bàoqiàn': [{syn:[['duìbuqǐ','두에이|부|치','미안해']]}],
  'duìbuqǐ': [{syn:[['bàoqiàn','바오|치엔','미안하다'],['bù hǎoyìsi','부 하오|이|쓰','미안해']]}],
  'fēicháng': [{syn:[['hěn','헌','매우']]}],
  'hěn': [{syn:[['fēicháng','페이|창','매우, 아주']]}],
  'hǎo de': [{syn:[['xíng','싱','좋아, 돼'],['kěyǐ','크어|이','돼, 괜찮아']]}],
  'bāng': [{syn:[['bāngzhù','방|주','돕다']]}],
  'kànjiàn': [{syn:[['kàndào','칸|다오','보다 (눈에 띄다)']]}],
  'jiàn': [{m:'만나', syn:[['jiànmiàn','지엔|미엔','만나다']]}],
  'yǒu': [{ant:[['méiyǒu','메이|요우','없다']]}],
  'méiyǒu': [{ant:[['yǒu','요우','있다']]}],
  'néng': [{ant:[['bù néng','부 느엉','~할 수 없다']]}],
  'bùnéng': [{ant:[['néng','느엉','~할 수 있다']]}],
  'máng': [{ant:[['xián','시엔','한가하다']]}],
  'àirén': [{rel:[['zhàngfu','장|푸','남편'],['qīzi','치|즈','아내']]}],
  'bàba': [{syn:[['fùqīn','푸|친','아버지']], rel:[['māma','마|마','엄마']]}],
  'māma': [{syn:[['mǔqīn','무|친','어머니']], rel:[['bàba','바|바','아빠']]}],
  'gēge': [{rel:[['jiějie','지에|지에','누나, 언니'],['dìdi','디|디','남동생'],['mèimei','메이|메이','여동생']]}],
  'jiějie': [{rel:[['gēge','그어|거','형, 오빠'],['dìdi','디|디','남동생'],['mèimei','메이|메이','여동생']]}],
  'dìdi': [{rel:[['gēge','그어|거','형, 오빠'],['jiějie','지에|지에','누나, 언니'],['mèimei','메이|메이','여동생']]}],
  'mèimei': [{rel:[['gēge','그어|거','형, 오빠'],['jiějie','지에|지에','누나, 언니'],['dìdi','디|디','남동생']]}],
  'érzi': [{rel:[["nǚ'ér",'뉘|얼','딸']]}],
  "nǚ'ér": [{rel:[['érzi','얼|즈','아들']]}],
  'yéye': [{rel:[['nǎinai','나이|나이','할머니']]}],
  'nǎinai': [{rel:[['yéye','예|예','할아버지']]}],
  'gōngzuò': [{rel:[['gōngsī','공|쓰','회사'],['shàngbān','샹|반','출근하다']]}],
  'xuéxiào': [{rel:[['shàngxué','샹|쉬에','학교에 다니다'],['xuésheng','쉬에|성','학생']]}],
  'shēngrì': [{rel:[['chūshēng','추|스엉','태어나다'],['lǐwù','리|우','선물']]}],
  'míngzi': [{rel:[['jiào','지아오','(이름을) ~라고 부르다']]}],
  'xiàxuě': [{rel:[['xiàyǔ','시아|위','비가 오다'],['guā fēng','과 프엉','바람이 불다']]}],
  'yùndòng': [{syn:[['duànliàn','돤|리엔','(몸을) 단련하다, 운동하다']]}],
  'duànliàn': [{syn:[['yùndòng','윈|동','운동하다']]}],
  'kěyǐ': [{syn:[['xíng','싱','돼, 좋아'],['hǎo de','하오 더','좋아요']]}],
  'bù hǎoyìsi': [{syn:[['duìbuqǐ','두에이|부|치','미안해']]}],
  'qù': [{ant:[['lái','라이','오다']]}],
  'huílái': [{rel:[['huí jiā','후에이 지아','집에 돌아가다']]}],
  'zhīdào': [{note:'회화에서는 뒤 음절을 가볍게 zhīdao로도 읽어요.'}],
  'zhǔyi': [{note:'회화에서는 zhúyi로도 읽어요.'}],
  'jiéshù': [{ant:[['kāishǐ','카이|슬','시작하다']]}],
  'zhīhòu': [{syn:[['yǐhòu','이|허우','이후']], ant:[['zhīqián','즐|치엔','~하기 전']]}],
  'rè': [{syn:[['yánrè','옌|르어','무덥다']], ant:[['lěng','르엉','춥다']]}],
  'lěng': [{syn:[['hánlěng','한|르엉','춥다, 몹시 차다']], ant:[['rè','르어','덥다']]}],
  'ǎi': [{ant:[['gāo','가오','키가 크다']]}],
  'duǎn': [{ant:[['cháng','창','길다']]}],
  'hòubian': [{syn:[['hòu','허우','뒤']], ant:[['qiánbian','치엔|비엔','앞쪽']]}],
  'yòubian': [{syn:[['yòu','요우','오른쪽']], ant:[['zuǒbian','주오|비엔','왼쪽']]}],
  'shàngbian': [{syn:[['shàng','샹','위']], ant:[['xiàbian','시아|비엔','아래쪽']]}],
  'xiàbian': [{syn:[['xià','시아','아래']], ant:[['shàngbian','샹|비엔','위쪽']]}],
  'shǎo': [{ant:[['duō','두오','많다']]}],
  'qīng': [{ant:[['zhòng','종','무겁다']]}],
  'jìn': [{m:'들어', ant:[['chū','추','나가다, 나오다']]}, {m:'가깝', ant:[['yuǎn','위엔','멀다']]}],
  'shàngchē': [{ant:[['xiàchē','시아|츠어','차에서 내리다']]}],
  'zhōu': [{syn:[['xīngqī','싱|치','주, 요일']]}],
  'xīngqīrì': [{syn:[['xīngqītiān','싱|치|티엔','일요일']]}],
  'zhōngtóu': [{syn:[['xiǎoshí','시아오|슬','시간']]}],
  'gōngjiāochē': [{syn:[['gōnggòng qìchē','공|공 치|츠어','버스'],['gōnggòngqìchē','공|공|치|츠어','버스']]}],
  'xíng': [{syn:[['hǎo de','하오 더','좋아요'],['kěyǐ','크어|이','돼, 좋아']]}],
  'bāngzhù': [{syn:[['bāng','방','돕다']]}],
  'kàndào': [{syn:[['kànjiàn','칸|지엔','보다, 보이다']]}],
  'jiànmiàn': [{syn:[['jiàn','지엔','만나다']]}],
  'bù néng': [{ant:[['néng','느엉','~할 수 있다']]}],
  'xián': [{ant:[['máng','망','바쁘다']]}],
  'fùqīn': [{syn:[['bàba','바|바','아빠']]}],
  'mǔqīn': [{syn:[['māma','마|마','엄마']]}],
  'lái': [{m:'오', ant:[['qù','취','가다']]}],
  'zuò': [{m:'하다', syn:[['gàn','간','하다']]}],
  'hǎo': [{m:'좋', ant:[['huài','화이','나쁘다']]}],
  'huài': [{m:'나쁘', ant:[['hǎo','하오','좋다']]}],
  'pàng': [{ant:[['shòu','서우','마르다']]}],
  'shòu': [{m:'마르', ant:[['pàng','팡','뚱뚱하다']]}],
  'gānjìng': [{ant:[['zāng','장','더럽다']]}],
  'zāng': [{ant:[['gānjìng','간|징','깨끗하다']]}],
  'róngyì': [{m:'쉽', ant:[['nán','난','어렵다']]}],
  'xīn': [{m:'새', ant:[['jiù','지오우','낡다, 오래되다']]}],
  'jiù': [{m:'낡', ant:[['xīn','신','새롭다']]}],
  'gāoxìng': [{syn:[['kāixīn','카이|신','즐겁다'],['kuàilè','콰이|르어','즐겁다']], ant:[['nánguò','난|구오','슬프다, 괴롭다']]}],
  'kāixīn': [{syn:[['gāoxìng','가오|싱','기쁘다'],['kuàilè','콰이|르어','즐겁다']], ant:[['nánguò','난|구오','슬프다, 괴롭다']]}],
  'kuàilè': [{syn:[['gāoxìng','가오|싱','기쁘다'],['kāixīn','카이|신','즐겁다']]}],
  'nánguò': [{ant:[['gāoxìng','가오|싱','기쁘다'],['kāixīn','카이|신','즐겁다']]}],
  'hǎochī': [{ant:[['nánchī','난|츨','맛없다']]}],
  'nánchī': [{ant:[['hǎochī','하오|츨','맛있다']]}],
  'hǎokàn': [{ant:[['nánkàn','난|칸','보기 싫다, 못생기다']]}],
  'nánkàn': [{ant:[['hǎokàn','하오|칸','보기 좋다, 예쁘다']]}],
  'duì': [{m:'맞', ant:[['cuò','추오','틀리다']]}],
  'cuò': [{ant:[['duì','두에이','맞다']]}],
  'yǒu yìsi': [{syn:[['hǎowánr','하오|왈','재미있다']], ant:[['méi yìsi','메이 이|쓰','재미없다']]}],
  'méi yìsi': [{ant:[['yǒu yìsi','요우 이|쓰','재미있다']]}],
  'hǎowánr': [{syn:[['yǒu yìsi','요우 이|쓰','재미있다']]}],
  'fāngbiàn': [{ant:[['máfan','마|판','번거롭다']]}],
  'máfan': [{ant:[['fāngbiàn','팡|비엔','편리하다']]}],
  'ānquán': [{ant:[['wēixiǎn','웨이|시엔','위험하다']]}],
  'wēixiǎn': [{ant:[['ānquán','안|취엔','안전하다']]}],
  'hēi': [{m:'검', ant:[['bái','바이','희다, 하얗다']]}],
  'bái': [{ant:[['hēi','헤이','검다']]}],
  'kāi': [{m:'열', ant:[['guān','관','닫다, 끄다']]}],
  'guān': [{ant:[['kāi','카이','열다']]}],
  'chū': [{m:'나', ant:[['jìn','진','들어가다']]}],
  'shàngbān': [{ant:[['xiàbān','시아|반','퇴근하다']]}],
  'xiàbān': [{ant:[['shàngbān','샹|반','출근하다']]}],
  'shàngkè': [{ant:[['xiàkè','시아|크어','수업이 끝나다']]}],
  'xiàkè': [{ant:[['shàngkè','샹|크어','수업하다']]}],
  'jiè': [{ant:[['huán','환','돌려주다']]}],
  'huán': [{ant:[['jiè','지에','빌리다']]}],
  'qǐchuáng': [{ant:[['shuìjiào','슈에이|지아오','자다']]}],
  'shuìjiào': [{ant:[['qǐchuáng','치|촹','일어나다']]}],
  'xǐhuan': [{syn:[['ài','아이','사랑하다, 아주 좋아하다']], ant:[['tǎoyàn','타오|옌','싫어하다']]}],
  'tǎoyàn': [{ant:[['xǐhuan','시|환','좋아하다']]}],
  'ài': [{syn:[['xǐhuan','시|환','좋아하다']]}],
  'tóngyì': [{ant:[['fǎnduì','판|두에이','반대하다']]}],
  'fǎnduì': [{ant:[['tóngyì','통|이','동의하다']]}],
  'wèn': [{ant:[['huídá','후에이|다','대답하다']]}],
  'huídá': [{ant:[['wèn','원','묻다']]}],
  'jiāo': [{m:'가르', ant:[['xué','쉬에','배우다']]}],
  'xué': [{ant:[['jiāo','지아오','가르치다']]}],
  'chūfā': [{ant:[['dàodá','다오|다','도착하다']]}],
  'dàodá': [{ant:[['chūfā','추|파','출발하다']]}],
  'jìde': [{ant:[['wàng','왕','잊다']]}],
  'wàng': [{m:'잊', ant:[['jìde','지|더','기억하다']]}],
  'zhàngfu': [{ant:[['qīzi','치|즈','아내']]}],
  'qīzi': [{ant:[['zhàngfu','장|푸','남편']]}],
  'yīshēng': [{rel:[['bìngrén','빙|런','환자'],['hùshi','후|슬','간호사']]}],
  'bìngrén': [{rel:[['yīshēng','이|스엉','의사']]}],
  'hùshi': [{rel:[['yīshēng','이|스엉','의사']]}],
  'fúwùyuán': [{rel:[['gùkè','구|크어','손님, 고객']]}],
  'gùkè': [{rel:[['fúwùyuán','푸|우|위엔','종업원']]}],
  'huí jiā': [{ant:[['chūmén','추|먼','집을 나서다']]}],
  'chūmén': [{ant:[['huí jiā','후에이 지아','집에 가다']]}],
  'wàixiàng': [{ant:[['nèixiàng','네이|시앙','내성적이다']]}],
  'nèixiàng': [{ant:[['wàixiàng','와이|시앙','외향적이다']]}],
  'juéde': [{syn:[['rènwéi','런|웨이','~라고 생각하다']]}],
  'rènwéi': [{syn:[['juéde','쥐에|더','~라고 생각하다, 느끼다']]}],
  'chángcháng': [{syn:[['jīngcháng','징|창','자주']]}],
  'jīngcháng': [{syn:[['chángcháng','창|창','자주']]}],
  'fùjìn': [{rel:[['pángbiān','팡|비엔','옆']]}],
  'fànguǎnr': [{syn:[['cāntīng','찬|팅','식당'],['fàndiàn','판|디엔','식당, 호텔']]}],
  'jiǔdiàn': [{syn:[['fàndiàn','판|디엔','식당, 호텔']], note:'fàndiàn은 ‘식당’과 ‘호텔’ 두 뜻으로 써요. 호텔만 말할 때는 jiǔdiàn.'}],
  'tuìhuò': [{rel:[['tuìkuǎn','투에이|콴','환불하다'],['huàn','환','바꾸다, 교환하다']], note:'쇼핑 답변: Rúguǒ bù héshì, jiù tuìhuò. (안 맞으면 반품해요) · huàn yí jiàn = 다른 것으로 한 벌 바꾸다 · tuìkuǎn = 돈을 돌려받다(환불).'}],
  'tuìkuǎn': [{rel:[['tuìhuò','투에이|후오','반품하다'],['huàn','환','바꾸다, 교환하다']], note:'쇼핑 답변: Rúguǒ bù héshì, jiù tuìhuò. (안 맞으면 반품해요) · huàn yí jiàn = 다른 것으로 한 벌 바꾸다 · tuìkuǎn = 돈을 돌려받다(환불).'}],
  'huàn': [{m:'바꾸', rel:[['tuìhuò','투에이|후오','반품하다'],['tuìkuǎn','투에이|콴','환불하다']], note:'쇼핑 답변: Rúguǒ bù héshì, jiù tuìhuò. (안 맞으면 반품해요) · huàn yí jiàn = 다른 것으로 한 벌 바꾸다 · tuìkuǎn = 돈을 돌려받다(환불).'}],
  'dǎzhé': [{rel:[['piányi','피엔|이','싸다']]}],
  'xiànjīn': [{rel:[['xìnyòngkǎ','신|용|카','신용카드']]}],
  'xìnyòngkǎ': [{rel:[['xiànjīn','시엔|진','현금'],['shuā kǎ','솨 카','카드로 결제하다']]}],
  'shuā kǎ': [{rel:[['xìnyòngkǎ','신|용|카','신용카드']]}],
  'jiézhàng': [{syn:[['mǎidān','마이|단','계산하다 (식당에서)'],['fù qián','푸 치엔','돈을 내다']]}],
  'mǎidān': [{syn:[['jiézhàng','지에|장','계산하다']]}],
  'fù qián': [{syn:[['jiézhàng','지에|장','계산하다']]}],
  'nóngcūn': [{ant:[['chéngshì','츠엉|슬','도시']]}],
  'chéngshì': [{ant:[['nóngcūn','농|추언','시골, 농촌']]}],
  'duǎnqī kǎ': [{ant:[['chángqī kǎ','창|치 카','장기 회원권']]}],
  'chángqī kǎ': [{ant:[['duǎnqī kǎ','돤|치 카','단기 회원권']]}],
  'yícìxìng': [{ant:[['fēnqī','펀|치','기간을 나누다 (할부)']], note:'yícìxìng zhīfù = 일시불로 내다 ↔ fēnqī fùkuǎn = 할부로 내다'}],
  'fēnqī': [{ant:[['yícìxìng','이|츠|싱','한 번에 (일시불)']], note:'yícìxìng zhīfù = 일시불로 내다 ↔ fēnqī fùkuǎn = 할부로 내다'}],
  'tèchǎn': [{rel:[['jìniànpǐn','지|니엔|핀','기념품']]}],
  'jìniànpǐn': [{rel:[['tèchǎn','트어|찬','특산품']]}],
};
/* 사이트 단어 짝 점검(2026-12-09 사용자 요청 '사이트 안에 있는 비슷한 말만'):
   REL_OFF = 사이트 어디에도 안 나오는 짝 단어 → 단어 카드에서 뺀다(검사: node tools/rel/audit.js)
   REL_ADD = 사이트에 나오는 단어끼리 새로 찾은 짝(같은 단어가 REL에 있으면 그 칸에 더함, m = 뜻 조건) */
const REL_OFF = new Set('zhīhòu ǎi qīng shàngchē xīngqīrì zhōngtóu gōngjiāochē fùqīn mǔqīn nánguò nánchī nánkàn wēixiǎn bái guān huán tǎoyàn ài fǎnduì dàodá jìde gùkè nèixiàng tuìkuǎn huàn'.split(' '));
const REL_ADD = {
  "jūzhù": {"syn": [["zhù", "주", "살다"]], "note": "jūzhù(거주하다)는 글말이에요. 질문에 jūzhù가 나와도 말할 때는 zhù zài …(~에 살아요)로 답해요."},
  "zhù": {"m": "살", "syn": [["jūzhù", "쥐|주", "거주하다"]], "note": "회화에서는 zhù를 써요. jūzhù(거주하다)는 시험 질문·글에 나오는 공식적인 말이에요."},
  "jùcān": {"syn": [["huìcān", "후에이|찬", "회식하다"]], "note": "huìcān도 ‘회식(하다)’이에요. 회사 회식은 jùcān을 더 많이 써요."},
  "měi": {"m": "아름", "syn": [["měilì", "메이|리", "아름답다"]]},
  "měilì": {"syn": [["měi", "메이", "아름답다"]]},
  "shūfu": {"syn": [["shūshì", "슈|슬", "편안하다"]], "note": "shūshì는 장소·환경이 편안할 때 자주 써요(gānjìng shūshì)."},
  "shūshì": {"syn": [["shūfu", "슈|푸", "편안하다"]], "note": "shūshì는 장소·환경이 편안할 때 자주 써요(gānjìng shūshì)."},
  "jīngyàn": {"syn": [["jīnglì", "징|리", "경험, 겪은 일"]], "note": "jīngyàn은 해 보고 얻은 노하우, jīnglì는 직접 겪은 일."},
  "jīnglì": {"syn": [["jīngyàn", "징|옌", "경험"]], "note": "jīngyàn은 해 보고 얻은 노하우, jīnglì는 직접 겪은 일."},
  "fāngfǎ": {"syn": [["bànfǎ", "반|파", "방법"]], "note": "méi bànfǎ = 어쩔 수 없다(통째 표현)는 bànfǎ만 써요."},
  "bànfǎ": {"syn": [["fāngfǎ", "팡|파", "방법"]], "note": "méi bànfǎ = 어쩔 수 없다(통째 표현)는 bànfǎ만 써요."},
  "xuǎn": {"syn": [["xuǎnzé", "쉬엔|즈어", "고르다, 선택"]]},
  "xuǎnzé": {"syn": [["xuǎn", "쉬엔", "고르다"]]},
  "shōu": {"syn": [["shōudào", "서우|다오", "받다"]]},
  "shōudào": {"syn": [["shōu", "서우", "받다"]]},
  "gòuwù": {"syn": [["mǎi dōngxi", "마이 동|시", "물건을 사다, 쇼핑하다"]]},
  "mǎi dōngxi": {"syn": [["gòuwù", "거우|우", "쇼핑하다"]]},
  "huòzhě": {"syn": [["háishi", "하이|슬", "아니면, 또는"]], "note": "질문(~이에요, 아니면 ~이에요?)에는 háishi, 보통 문장에는 huòzhě."},
  "háishi": {"syn": [["huòzhě", "후오|즈어", "혹은, 또는"]], "note": "질문(~이에요, 아니면 ~이에요?)에는 háishi, 보통 문장에는 huòzhě."},
  "kěshì": {"syn": [["dànshì", "단|슬", "그러나"], ["búguò", "부|구오", "그런데, 하지만"]]},
  "dànshì": {"syn": [["kěshì", "크어|슬", "하지만"], ["búguò", "부|구오", "그런데, 하지만"]]},
  "búguò": {"syn": [["kěshì", "크어|슬", "하지만"], ["dànshì", "단|슬", "그러나"]]},
  "yīnggāi": {"syn": [["děi", "데이", "~해야 한다"]], "note": "děi는 입말, yīnggāi는 ‘~하는 게 맞다’ 느낌."},
  "děi": {"syn": [["yīnggāi", "잉|가이", "~해야 한다"]], "note": "děi는 입말, yīnggāi는 ‘~하는 게 맞다’ 느낌."},
  "kěnéng": {"syn": [["dàgài", "다|가이", "아마, 대략"], ["kǒngpà", "콩|파", "아마 ~일 것 같다 (걱정)"]], "note": "kǒngpà는 걱정되는 일을 짐작할 때."},
  "dàgài": {"syn": [["kěnéng", "크어|느엉", "아마"]]},
  "kǒngpà": {"syn": [["kěnéng", "크어|느엉", "아마"]], "note": "kǒngpà는 걱정되는 일을 짐작할 때."},
  "gāngcái": {"syn": [["gāng", "강", "막"]], "note": "gāngcái는 ‘방금 전’(때 말), gāng은 ‘막 ~했다’(동사 앞)."},
  "gāng": {"syn": [["gāngcái", "강|차이", "방금"]], "note": "gāngcái는 ‘방금 전’(때 말), gāng은 ‘막 ~했다’(동사 앞)."},
  "yǒushíhou": {"syn": [["ǒu'ěr", "어우|얼", "가끔"]]},
  "ǒu'ěr": {"syn": [["yǒushíhou", "요우|슬|허우", "가끔, 때로는"]]},
  "yīngyǔ": {"syn": [["yīngwén", "잉|원", "영어"]]},
  "yīngwén": {"syn": [["yīngyǔ", "잉|위", "영어"]]},
  "hànyǔ": {"syn": [["zhōngwén", "종|원", "중국어"]]},
  "zhōngwén": {"syn": [["hànyǔ", "한|위", "중국어"]]},
  "wàiguó": {"syn": [["guówài", "구오|와이", "외국"]]},
  "guówài": {"syn": [["wàiguó", "와이|구오", "외국"]]},
  "xié": {"syn": [["xiézi", "시에|즈", "신발"]]},
  "xiézi": {"syn": [["xié", "시에", "신발"]]},
  "shēngqì": {"syn": [["fāhuǒ", "파|후오", "화를 내다"]]},
  "fāhuǒ": {"syn": [["shēngqì", "스엉|치", "화내다"]]},
  "kāixīn": {"ant": [["shāngxīn", "샹|신", "속상하다"]]},
  "shāngxīn": {"ant": [["kāixīn", "카이|신", "즐겁다"], ["gāoxìng", "가오|싱", "기쁘다"]]},
  "gāoxìng": {"ant": [["shāngxīn", "샹|신", "속상하다"]]},
  "hǎochu": {"ant": [["huàichu", "화이|추", "나쁜 점, 단점"]]},
  "huàichu": {"ant": [["hǎochu", "하오|추", "좋은 점, 장점"]]},
  "shàngxué": {"ant": [["fàngxué", "팡|쉬에", "학교가 끝나다"]]},
  "fàngxué": {"ant": [["shàngxué", "샹|쉬에", "학교에 다니다"]]},
  "shǔjià": {"rel": [["hánjià", "한|지아", "겨울방학"]]},
  "hánjià": {"rel": [["shǔjià", "슈|지아", "여름방학"]]},
  "kāixué": {"ant": [["fàngjià", "팡|지아", "방학하다"]]},
  "fàngjià": {"ant": [["kāixué", "카이|쉬에", "개학하다"]]},
  "dǎkāi": {"ant": [["guānshang", "관|샹", "닫다"]]},
  "guānshang": {"ant": [["dǎkāi", "다|카이", "열다"]]},
  "chuān": {"ant": [["tuō", "투오", "벗다"]]},
  "tuō": {"ant": [["chuān", "촨", "입다"]]},
  "shàngcì": {"ant": [["xià cì", "시아 츠", "다음번"]]},
  "xià cì": {"ant": [["shàngcì", "샹|츠", "지난번"]]},
  "qiánnián": {"ant": [["hòunián", "허우|니엔", "내후년"]]},
  "hòunián": {"ant": [["qiánnián", "치엔|니엔", "재작년"]]},
  "zhège": {"rel": [["nàge", "나|거", "그, 저"]]},
  "nàge": {"rel": [["zhège", "즈어|거", "이, 이것"]]},
  "zhèr": {"rel": [["nàr", "날", "거기, 저기"]]},
  "nàr": {"rel": [["zhèr", "절", "여기"]]},
  "zhèxiē": {"rel": [["nàxiē", "나|시에", "그것들, 저것들"]]},
  "nàxiē": {"rel": [["zhèxiē", "즈어|시에", "이것들"]]},
  "nǐ": {"syn": [["nín", "닌", "당신 (높임말)"]], "note": "nín은 윗사람·손님에게 쓰는 높임말."},
  "nín": {"syn": [["nǐ", "니", "너, 당신"]], "note": "nín은 윗사람·손님에게 쓰는 높임말."},
  "wǒmen": {"syn": [["zánmen", "잔|먼", "우리 (듣는 사람 포함)"]], "note": "zánmen은 듣는 사람까지 꼭 넣은 ‘우리’."},
  "zánmen": {"syn": [["wǒmen", "워|먼", "우리"]], "note": "zánmen은 듣는 사람까지 꼭 넣은 ‘우리’."},
  "fúwùyuán": {"rel": [["kèrén", "크어|런", "손님"]], "syn": [["shòuhuòyuán", "서우|후오|위엔", "판매원"]], "note": "shòuhuòyuán은 물건 파는 가게의 점원."},
  "kèrén": {"rel": [["fúwùyuán", "푸|우|위엔", "종업원"]]},
  "shòuhuòyuán": {"syn": [["fúwùyuán", "푸|우|위엔", "종업원"]], "note": "shòuhuòyuán은 물건 파는 가게의 점원."},
  "fùxí": {"rel": [["yùxí", "위|시", "예습하다"]]},
  "yùxí": {"rel": [["fùxí", "푸|시", "복습하다"]]},
  "kāihuì": {"rel": [["huìyì", "후에이|이", "회의"]]},
  "huìyì": {"rel": [["kāihuì", "카이|후에이", "회의하다"]]},
  "yìdiǎnr": {"syn": [["yìxiē", "이|시에", "조금, 약간"]]},
  "yìxiē": {"syn": [["yìdiǎnr", "이|디엘", "조금"]]},
  "shǒuxiān": {"syn": [["xiān", "시엔", "먼저"]], "ant": [["zuìhòu", "주에이|허우", "마지막에"]]},
  "xiān": {"syn": [["shǒuxiān", "서우|시엔", "먼저"]]},
  "zuìhòu": {"ant": [["shǒuxiān", "서우|시엔", "먼저"]]},
  "búdàn": {"syn": [["bùjǐn", "부|진", "~뿐만 아니라"]]},
  "bùjǐn": {"syn": [["búdàn", "부|단", "~뿐만 아니라"]]},
  "wúlùn": {"syn": [["bùguǎn", "부|관", "~든지 (상관없이)"]]},
  "bùguǎn": {"syn": [["wúlùn", "우|루언", "~든지 (상관없이)"]]},
  "fǒuzé": {"syn": [["yàoburán", "야오|부|란", "그렇지 않으면"]]},
  "yàoburán": {"syn": [["fǒuzé", "퍼우|즈어", "그렇지 않으면"]]},
  "ànzhào": {"syn": [["àn", "안", "~대로"]]},
  "àn": {"syn": [["ànzhào", "안|자오", "~대로"]]},
  "xīngqītiān": {"syn": [["zhōurì", "저우|를", "일요일"]]},
  "zhōurì": {"syn": [["xīngqītiān", "싱|치|티엔", "일요일"]]},
  "gōnglǐ": {"syn": [["qiānmǐ", "치엔|미", "킬로미터"]]},
  "qiānmǐ": {"syn": [["gōnglǐ", "공|리", "킬로미터"]]},
  "gōngjīn": {"rel": [["jīn", "진", "근 (500그램)"]], "note": "yì gōngjīn = liǎng jīn."},
  "jīn": {"m": "근", "rel": [["gōngjīn", "공|진", "킬로그램"]], "note": "yì gōngjīn = liǎng jīn."},
  "kuǎnshì": {"syn": [["yàngshì", "양|슬", "디자인, 스타일"]]},
  "yàngshì": {"syn": [["kuǎnshì", "콴|슬", "디자인"]]},
  "fàn": {"syn": [["mǐfàn", "미|판", "밥"]]},
  "mǐfàn": {"syn": [["fàn", "판", "밥"]]},
  "hànbǎo": {"syn": [["hànbǎobāo", "한|바오|바오", "햄버거"]]},
  "hànbǎobāo": {"syn": [["hànbǎo", "한|바오", "햄버거"]]},
  "kuàicān": {"syn": [["kuàicān shípǐn", "콰이|찬 슬|핀", "패스트푸드"]]},
  "kuàicān shípǐn": {"syn": [["kuàicān", "콰이|찬", "패스트푸드"]]},
  "zuò fàn": {"syn": [["zuò cài", "주오 차이", "요리하다"]]},
  "zuò cài": {"syn": [["zuò fàn", "주오 판", "밥을 짓다, 요리하다"]]},
  "jiāwù": {"rel": [["dǎsǎo", "다|싸오", "청소하다"], ["xǐ wǎn", "시 완", "설거지하다"], ["xǐ yīfu", "시 이|푸", "빨래하다"]]},
  "dǎsǎo": {"rel": [["jiāwù", "지아|우", "집안일"]]},
  "xǐ wǎn": {"rel": [["jiāwù", "지아|우", "집안일"]]},
  "xǐ yīfu": {"rel": [["jiāwù", "지아|우", "집안일"]]},
  "hǎitān": {"syn": [["hǎibiān", "하이|비엔", "바닷가"]]},
  "hǎibiān": {"syn": [["hǎitān", "하이|탄", "해변"]]},
  "fēngjǐng": {"syn": [["jǐngsè", "징|쓰어", "경치"]]},
  "jǐngsè": {"syn": [["fēngjǐng", "프엉|징", "풍경"]]},
  "wēndù": {"rel": [["qìwēn", "치|원", "기온"]]},
  "qìwēn": {"rel": [["wēndù", "원|두", "온도"]]},
  "mǎnyì": {"ant": [["shīwàng", "슬|왕", "실망하다"]]},
  "shīwàng": {"ant": [["mǎnyì", "만|이", "만족하다"]]},
  "wàng": {"ant": [["jìzhù", "지|주", "기억해 두다"]]},
  "jìzhù": {"ant": [["wàng", "왕", "잊다"]]},
  "jìhuà": {"syn": [["dǎsuan", "다|쏸", "~할 계획이다"]], "note": "jìhuà는 명사(계획), dǎsuan은 동사 앞에 써요(dǎsuan qù)."},
  "dǎsuan": {"syn": [["jìhuà", "지|화", "계획"]], "note": "jìhuà는 명사(계획), dǎsuan은 동사 앞에 써요(dǎsuan qù)."},
  "liáo tiānr": {"syn": [["tán", "탄", "이야기하다"], ["jiāotán", "지아오|탄", "이야기를 나누다"]]},
  "tán": {"syn": [["liáo tiānr", "리아오 티엘", "이야기하다"]]},
  "jiāotán": {"syn": [["liáo tiānr", "리아오 티엘", "이야기하다"]]},
  "zuòzhe": {"rel": [["zhànzhe", "잔|저", "서 있다"], ["tǎngzhe", "탕|저", "누워 있다"]]},
  "zhànzhe": {"rel": [["zuòzhe", "주오|저", "앉아 있다"], ["tǎngzhe", "탕|저", "누워 있다"]]},
  "tǎngzhe": {"rel": [["zuòzhe", "주오|저", "앉아 있다"], ["zhànzhe", "잔|저", "서 있다"]]},
  "rènzhēn": {"ant": [["mǎhu", "마|후", "덜렁대다"]]},
  "mǎhu": {"ant": [["rènzhēn", "런|전", "성실하다"]]},
  "wàixiàng": {"rel": [["kāilǎng", "카이|랑", "밝다, 명랑하다"]]},
  "kāilǎng": {"rel": [["wàixiàng", "와이|시앙", "외향적이다"]]},
  "jǐnzhāng": {"ant": [["fàngsōng", "팡|쏭", "긴장을 풀다"]]},
  "fàngsōng": {"ant": [["jǐnzhāng", "진|장", "긴장하다"]]},
  "dānxīn": {"ant": [["fàngxīn", "팡|신", "안심하다"]]},
  "fàngxīn": {"ant": [["dānxīn", "단|신", "걱정하다"]]},
  "zēngjiā": {"syn": [["zēngzhǎng", "즈엉|장", "늘리다"]]},
  "zēngzhǎng": {"syn": [["zēngjiā", "즈엉|지아", "늘리다"]]},
  "yóunì": {"syn": [["nì", "니", "느끼하다"]]},
  "nì": {"syn": [["yóunì", "요우|니", "느끼하다"]]},
  "hǎochī": {"rel": [["hǎohē", "하오|흐어", "맛있다 (마실 것)"]], "note": "먹는 것은 hǎochī, 마시는 것은 hǎohē."},
  "hǎohē": {"rel": [["hǎochī", "하오|츨", "맛있다"]], "note": "먹는 것은 hǎochī, 마시는 것은 hǎohē."},
  "zǎofàn": {"rel": [["wǔfàn", "우|판", "점심"], ["wǎnfàn", "완|판", "저녁"]]},
  "wǔfàn": {"rel": [["zǎofàn", "자오|판", "아침밥"], ["wǎnfàn", "완|판", "저녁"]]},
  "wǎnfàn": {"rel": [["zǎofàn", "자오|판", "아침밥"], ["wǔfàn", "우|판", "점심"]]},
  "fùmǔ": {"rel": [["bàba", "바|바", "아빠"], ["māma", "마|마", "엄마"]]},
  "bàba": {"rel": [["fùmǔ", "푸|무", "부모"]]},
  "māma": {"rel": [["fùmǔ", "푸|무", "부모"]]},
  "chéngzuò": {"syn": [["zuò", "주오", "(차를) 타다"]], "note": "chéngzuò는 3급보다 어려운 말 — 말할 때는 zuò."},
  "zuò": {"m": "타", "syn": [["chéngzuò", "츠엉|주오", "타다"]], "note": "chéngzuò는 3급보다 어려운 말 — 말할 때는 zuò."},
  "dǒng": {"syn": [["liǎojiě", "리아오|지에", "알다, 이해하다"]]},
  "liǎojiě": {"syn": [["dǒng", "동", "이해하다, 알다"]]},
  "kànfǎ": {"syn": [["xiǎngfǎ", "시앙|파", "생각"]]},
  "xiǎngfǎ": {"syn": [["kànfǎ", "칸|파", "생각, 견해"]]},
  "yǔsǎn": {"syn": [["sǎn", "싼", "우산"]]},
  "sǎn": {"syn": [["yǔsǎn", "위|싼", "우산"]]},
  "zhèngzhuāng": {"ant": [["xiūxiánfú", "시오우|시엔|푸", "캐주얼 옷"]]},
  "xiūxiánfú": {"ant": [["zhèngzhuāng", "즈엉|좡", "정장"]]},
  "kùzi": {"rel": [["qúnzi", "췬|즈", "치마"]]},
  "qúnzi": {"rel": [["kùzi", "쿠|즈", "바지"]]},
  "yǐzi": {"rel": [["zhuōzi", "주오|즈", "책상"]]},
  "zhuōzi": {"rel": [["yǐzi", "이|즈", "의자"]]},
  "túshūguǎn": {"rel": [["shūdiàn", "슈|디엔", "서점"]], "note": "책을 빌리면 túshūguǎn, 사면 shūdiàn."},
  "shūdiàn": {"rel": [["túshūguǎn", "투|슈|관", "도서관"]], "note": "책을 빌리면 túshūguǎn, 사면 shūdiàn."},
  "yùndòngchǎng": {"syn": [["cāochǎng", "차오|창", "운동장"]]},
  "cāochǎng": {"syn": [["yùndòngchǎng", "윈|동|창", "운동장"]]},
  "yǎnchànghuì": {"rel": [["yīnyuèhuì", "인|위에|후에이", "음악회"]]},
  "yīnyuèhuì": {"rel": [["yǎnchànghuì", "옌|창|후에이", "콘서트"]]},
  "jiǎozi": {"rel": [["bāozi", "바오|즈", "(소가 든) 찐빵 만두"]]},
  "bāozi": {"rel": [["jiǎozi", "지아오|즈", "물만두"]]},
  "tuìhuò": {"rel": [["tuì qián", "투에이 치엔", "환불하다"]]},
  "tuì qián": {"rel": [["tuìhuò", "투에이|후오", "반품하다"]]},
  "yóujiàn": {"syn": [["diànzǐ yóujiàn", "디엔|즈 요우|지엔", "이메일"]]},
  "diànzǐ yóujiàn": {"syn": [["yóujiàn", "요우|지엔", "메일"]]},
  "chēzhàn": {"syn": [["zhàn", "잔", "정류장, 역"]]},
  "zhàn": {"m": "정류", "syn": [["chēzhàn", "츠어|잔", "정류장, 역"]]},
  "shìchuān": {"syn": [["shìshi", "슬|슬", "한번 해 보다, 입어 보다"]]},
  "shìshi": {"syn": [["shìchuān", "슬|촨", "입어 보다"]]},
  "màiguāng": {"syn": [["màiwán", "마이|완", "다 팔리다"]]},
  "màiwán": {"syn": [["màiguāng", "마이|광", "다 팔리다"]]},
  "shuì": {"ant": [["qǐchuáng", "치|촹", "일어나다"]]},
  "qǐchuáng": {"ant": [["shuì", "슈에이", "자다"]]},
  "wúliáo": {"ant": [["yǒu yìsi", "요우 이|쓰", "재미있다"]]},
  "yǒu yìsi": {"ant": [["wúliáo", "우|리아오", "심심하다"]]},
  "pāi": {"m": "찍", "syn": [["zhàoxiàng", "자오|시앙", "사진을 찍다"], ["pāizhào", "파이|자오", "사진을 찍다"]], "note": "pāi(찍다)는 뒤에 찍는 것을 붙여요: pāi zhàopiàn(사진을 찍다), shì … pāi de(~에서 찍은 거예요). zhàoxiàng·pāizhào는 ‘사진을 찍다’가 통째로 들어 있어 뒤에 다른 말을 안 붙여요. 뜻은 같아요."},
  "zhàoxiàng": {"syn": [["pāizhào", "파이|자오", "사진을 찍다"], ["pāi", "파이", "(사진을) 찍다"]], "note": "pāi(찍다)는 뒤에 찍는 것을 붙여요: pāi zhàopiàn(사진을 찍다), shì … pāi de(~에서 찍은 거예요). zhàoxiàng·pāizhào는 ‘사진을 찍다’가 통째로 들어 있어 뒤에 다른 말을 안 붙여요. 뜻은 같아요."},
  "pāizhào": {"syn": [["zhàoxiàng", "자오|시앙", "사진을 찍다"], ["pāi", "파이", "(사진을) 찍다"]], "note": "pāi(찍다)는 뒤에 찍는 것을 붙여요: pāi zhàopiàn(사진을 찍다), shì … pāi de(~에서 찍은 거예요). zhàoxiàng·pāizhào는 ‘사진을 찍다’가 통째로 들어 있어 뒤에 다른 말을 안 붙여요. 뜻은 같아요."},
};
for (const [k, e] of Object.entries(REL_ADD)) {
  const list = REL[k] || (REL[k] = []);
  const hit = e.m ? list.find(x => x.m === e.m) : list[0];
  if (!hit) { list.push(e); continue; }
  for (const t of ['syn', 'ant', 'rel']) for (const w of e[t] || []) { const a = hit[t] || (hit[t] = []); if (!a.some(x => x[0] === w[0])) a.push(w); }
  if (e.note && !hit.note) hit.note = e.note;
}
for (const k of Object.keys(REL)) {
  if (REL_OFF.has(k)) { delete REL[k]; continue; }
  for (const e of REL[k]) for (const t of ['syn', 'ant', 'rel']) if (e[t]) { e[t] = e[t].filter(w => !REL_OFF.has(w[0])); if (!e[t].length) delete e[t]; }
  REL[k] = REL[k].filter(e => e.syn || e.ant || e.rel || e.note);
  if (!REL[k].length) delete REL[k];
}
T.REL = REL; /* 검사 도구(tools/rel/audit.js)용 */

T.REL = REL;
const norm = py => (py || '').replace(/\s*\([^)]*\)/g, '').replace(/[’]/g, "'").trim().toLowerCase();
T.relOf = info => {
  const keys = norm(info.py).split(/\s+\/\s+/);
  for (const k of keys) {
    const list = REL[k]; if (!list) continue;
    const hit = list.find(e => !e.m || (info.ko || '').includes(e.m));
    if (hit) return hit;
  }
  return null;
};
/* 문장에서 단어 찾기: 병음 단어 순서가 그대로 들어 있는 문장 */
const toks = py => norm(py).replace(/[,.?!，。？！]/g, ' ').replace(/\s\/\s/g, ' ').split(/\s+/).filter(Boolean);
T.findExamples = (py, list, max = 4) => {
  const outs = [];
  for (const alt of norm(py).split(/\s+\/\s+/)) {
    const w = toks(alt); if (!w.length) continue;
    for (const s of list) {
      if (outs.includes(s) || !s.py) continue;
      const t = toks(s.py);
      for (let i = 0; i + w.length <= t.length; i++) if (w.every((x, j) => t[i + j] === x)) { outs.push(s); break; }
      if (outs.length >= max) return outs;
    }
  }
  return outs;
};
T.exampleSource = () => [];
const relItem = ([py, hg, ko]) => {
  const tones = T.sandhi(T.tonesOf(py)), chunks = hg.split(/[| ]+/).filter(Boolean);
  const info = {py, hg: hg.replaceAll('|', ''), parts: chunks.map((c, i) => [c, tones[i] || 0]), ko};
  return T.wordChip(info);
};
let sheet = null;
T.openWord = info => {
  if (!sheet) {
    sheet = document.createElement('div'); sheet.className = 'sheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', '단어 자세히');
    document.body.append(sheet);
    sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('[data-close]')) sheet.classList.remove('open'); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') sheet.classList.remove('open'); });
  }
  const r = T.relOf(info) || {};
  const ex = T.findExamples(info.py, T.exampleSource());
  const sec = (title, items) => items && items.length ? '<h3>' + title + '</h3><div class="words">' + items.map(relItem).join('') + '</div>' : '';
  sheet.innerHTML = '<div class="panel" style="max-height:85vh;overflow:auto"><div class="row"><span class="badge">단어</span><span class="spacer"></span>' + T.bmBtn({k: 'w', py: info.py, hg: info.hg || '', parts: info.parts || [], ko: info.ko}) + '<button class="btn ghost" type="button" data-close>닫기</button></div>' +
    '<div class="say" style="margin-top:8px"><div class="line py" style="font-size:26px">' + esc(T.pinyinWithExpanded(info.py)) + '</div><div class="line hg" style="font-size:19px">' + T.toneHTML(info.hg, info.parts) + '</div></div>' +
    '<p class="ko" style="margin:6px 0 0">' + esc(info.ko) + '</p>' +
    '<div class="wd-extra">' + T.wordExtraHTML(info) + T.scalesOf(info).map(g => scaleHTML(g, info)).join('') + (T.setOf(info) ? setHTML(T.setOf(info)) : '') + '</div>' +
    sec('유의어 (비슷한 말)', r.syn) + sec('반의어 (반대말)', r.ant) + sec('함께 알면 좋은 말', r.rel) +
    (r.note ? '<div class="tip"><b>TIP</b><span>' + esc(r.note) + '</span></div>' : '') +
    '<h3>예문</h3>' + (ex.length ? ex.map(s => '<div style="margin-top:8px"><p class="small" style="margin:0;font-weight:650">' + esc(s.ko || '') + '</p><div class="reveal open" style="margin-top:4px">' + T.sayHTML(s) + '</div></div>').join('') : '<p class="small muted">이 파트에는 아직 이 단어가 들어간 문장이 없어요.</p>') +
    '</div>';
  sheet.classList.add('open');
  sheet.querySelectorAll('.word[data-w]').forEach(el => el.removeAttribute('role'));
};
document.addEventListener('click', e => {
  if (e.target.closest('[data-mark]')) return;
  const el = e.target.closest('[data-w]');
  if (!el || (sheet && sheet.contains(el))) return;
  try { T.openWord(JSON.parse(el.dataset.w)); } catch {}
});
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-w], [data-tw]')) { e.preventDefault(); e.target.click(); }
  if (e.key === 'Escape') closeTip();
});
/* 바꿔 쓸 수 있는 말 (말풍선 아래, 2026-12-03): scale = 약한 → 강한 순서, 아니면 느낌이 다른 말 목록.
   keys: 이 묶음을 보여 줄 단어(병음), ko: 그 단어 뜻에 이 말이 있을 때만 */
const SCALES = [
  {t: '정도 · 약한 → 강한 (대략)', scale: true, keys: ['yǒudiǎnr', 'bǐjiào', 'hěn', 'zhēn', 'tèbié', 'fēicháng', 'tài', 'jí'], ko: /조금|비교적|매우|정말|특히|아주|너무|극히/,
    w: [['yǒudiǎnr', '조금 (마음에 안 들 때)'], ['bǐjiào', '비교적'], ['hěn', '매우 (가장 기본)'], ['zhēn', '정말 (감탄)'], ['tèbié', '특히, 아주'], ['fēicháng', '대단히, 아주'], ['tài … le', '너무 ~하다'], ['… jí le', '극히, 엄청']],
    note: 'yǒudiǎnr은 불만, tài … le는 지나침·감탄에 써요.'},
  {t: '얼마나 자주 · 가끔 → 늘', scale: true, keys: ['yǒushíhou', 'chángcháng', 'cháng', 'jīngcháng', 'zǒngshì'], ko: /가끔|자주|늘/,
    w: [['yǒushíhou', '가끔'], ['chángcháng', '자주'], ['jīngcháng', '자주 (말·글 모두)'], ['zǒngshì', '늘, 언제나']]},
  {t: '좋다 · 약한 → 강한', scale: true, keys: ['búcuò', 'hǎo', 'bàng'], ko: /좋다|괜찮다|훌륭/,
    w: [['hái kěyǐ', '그럭저럭 괜찮다'], ['búcuò', '괜찮다, 좋다'], ['hǎo', '좋다'], ['bàng', '훌륭하다, 최고다']]},
  {t: '하지만 · 느낌 차이', keys: ['dànshì', 'kěshì', 'búguò', 'què'], ko: /그러나|하지만|그런데|오히려/,
    w: [['dànshì', '그러나 (기본)'], ['kěshì', '하지만 (말할 때 많이)'], ['búguò', '그런데 (부드럽게)'], ['què', '오히려 (주어 뒤에)']]},
  {t: '하고 싶다 · 약한 → 강한', scale: true, keys: ['xiǎng', 'yào', 'dǎsuan'], ko: /싶다|하려고|원하다|계획/,
    w: [['xiǎng', '~하고 싶다 (바람)'], ['dǎsuan', '~할 계획이다'], ['yào', '~하려고 하다 (뜻이 강함)']]},
  {t: '해야 한다 · 약한 → 강한', scale: true, keys: ['yīnggāi', 'děi', 'yào'], ko: /해야/,
    w: [['yīnggāi', '~하는 게 맞다, 마땅히'], ['děi', '~해야 해 (말할 때)'], ['yào', '~해야 한다']]},
  {t: '할 수 있다 · 뜻이 달라요', keys: ['huì', 'néng', 'kěyǐ'], ko: /할 수|할 줄|해도/,
    w: [['huì', '배워서 할 줄 안다'], ['néng', '능력·조건이 돼서 할 수 있다'], ['kěyǐ', '해도 된다 (허락)']],
    note: '바꿔 쓰면 뜻이 달라질 수 있어요. 예: Wǒ huì yóuyǒng (수영할 줄 알아요).'},
  {t: '아마 · 느낌 차이', keys: ['kěnéng', 'dàgài', 'kǒngpà'], ko: /아마/,
    w: [['kěnéng', '아마 (그럴 수도)'], ['dàgài', '아마, 대략'], ['kǒngpà', '아마 ~일 것 같다 (걱정)']]},
  {t: '또는 · 쓰는 곳이 달라요', keys: ['huòzhě', 'háishi'], ko: /또는|아니면|혹은/,
    w: [['huòzhě', '또는 (말하는 문장)'], ['háishi', '아니면 (묻는 문장)']], note: '질문에는 háishi, 보통 문장에는 huòzhě를 써요.'},
  {t: '왜 · 느낌 차이', keys: ['wèishénme', 'zěnme'], ko: /^왜$/,
    w: [['wèi shénme', '왜 (이유를 차분하게)'], ['zěnme', '왜 (놀람·의아함, méi·bù 앞에 자주)']],
    note: 'zěnme가 ‘어떻게’일 때(zěnme qù 어떻게 가?)는 바꿀 수 없어요.'},
  {t: '곧 · 느낌 차이', keys: ['mǎshàng', 'kuàiyào', 'kuài', 'zhèngyào'], ko: /곧|막/,
    w: [['mǎshàng', '곧, 바로 (지금 당장)'], ['kuài(yào) … le', '곧 ~하게 된다'], ['zhèngyào', '막 ~하려 하다']]},
  /* 같은 뜻으로 바꿔 쓸 수 있는 말 (2026-12-06 사용자 요청: 사이트에 나온 표현 중 서로 바꿔 써도 되는 것) */
  {t: '~할 때 · 같은 뜻', keys: ['shí', 'shíhou'], ko: /때/,
    w: [['shí', '~할 때 (짧게, 앞에 de 없이: guòjié shí)'], ['shíhou', '~할 때 (앞에 de: gōngzuò de shíhou)']],
    note: '뜻은 같아요. 말할 때는 … de shíhou가 더 자연스러워요. guòjié de shí(✗)처럼 섞지 않기.'},
  {t: '게다가 · 같은 뜻', keys: ['érqiě', 'hái'], ko: /게다가/,
    w: [['érqiě', '게다가 (쉼표 뒤 맨 앞)'], ['hái', '게다가, 또 (동사 앞)']],
    note: 'búdàn A, érqiě B = búdàn A, hái B 둘 다 써요. 예: búdàn duì shēntǐ hǎo, érqiě / hái kěyǐ huǎnjiě yālì.'},
  {t: '~와 (함께) · 같은 뜻', keys: ['hé', 'gēn'], ko: /~와/,
    w: [['hé', '~와 (A hé B처럼 명사 잇기에도)'], ['gēn', '~와 (말할 때 많이)']],
    note: 'hé / gēn + 사람 + yìqǐ … 는 둘 다 돼요. 명사 둘을 이을 때(yángguāng hé hǎitān)는 hé를 써요.'},
  {t: '~라고 생각하다 · 같은 뜻', keys: ['juéde', 'rènwéi'], ko: /생각|여기|느끼/,
    w: [['juéde', '~라고 느끼다, 생각하다 (가볍게)'], ['rènwéi', '~라고 여기다 (의견을 분명히)']],
    note: 'Wǒ juéde … / Wǒ rènwéi … 둘 다 의견 질문의 첫마디로 써요.'},
  {t: '돕다 · 같은 뜻', keys: ['bāng', 'bāngzhù'], ko: /돕|도와/,
    w: [['bāng', '돕다 (bāng wǒ + 동작)'], ['bāngzhù', '돕다, 도와주다 (bāngzhù + 사람)']],
    note: '뒤에 할 일이 오면 bāng이 자연스러워요: bāng wǒ zhǎozhao. 사람만 올 때는 둘 다 돼요: bāngzhù biérén.'},
  {t: '운동하다 · 같은 뜻', keys: ['yùndòng', 'duànliàn'], ko: /운동|단련/,
    w: [['yùndòng', '운동하다, 운동'], ['duànliàn shēntǐ', '몸을 단련하다 = 운동하다']]},
  {t: '시간이 있다 · 같은 뜻', keys: ['yǒu kòng'], ko: /시간/,
    w: [['yǒu kòng', '시간(틈)이 있다'], ['yǒu shíjiān', '시간이 있다']]},
  {t: '즐겁다·기쁘다 · 같은 뜻', keys: ['kāixīn', 'gāoxìng'], ko: /즐겁|기쁘/,
    w: [['kāixīn', '즐겁다'], ['gāoxìng', '기쁘다']], note: 'fēicháng kāixīn = fēicháng gāoxìng. 둘 다 써도 돼요.'},
  {t: '예쁘다 · 비슷한 말', keys: ['hǎokàn', 'piàoliang', 'měi'], ko: /예쁘|아름|보기 좋/,
    w: [['hǎokàn', '보기 좋다, 예쁘다'], ['piàoliang', '예쁘다 (사람·물건)'], ['měi', '아름답다 (경치에 많이)']]},
  {t: '미안해 · 가벼운 → 정중한', scale: true, keys: ['bù hǎoyìsi', 'duìbuqǐ', 'bàoqiàn'], ko: /미안|죄송/,
    w: [['bù hǎoyìsi', '미안해 (가볍게)'], ['duìbuqǐ', '미안해 (기본)'], ['bàoqiàn', '죄송해 (정중하게, fēicháng bàoqiàn)']]},
  {t: '사귀다 · 같은 뜻', keys: ['jiāo', 'jiéjiāo'], ko: /사귀/,
    w: [['jiāo', '(친구를) 사귀다 (말할 때)'], ['jiéjiāo', '사귀다 (조금 글말)']]},
  {t: '평소·보통 · 비슷한 말', keys: ['píngshí', 'yìbān'], ko: /평소|보통/,
    w: [['píngshí', '평소에'], ['yìbān', '보통, 일반적으로']], note: 'Wǒ píngshí … / Wǒ yìbān … 둘 다 습관을 말할 때 써요.'},
  {t: '쇼핑하다 · 같은 뜻', keys: ['gòuwù', 'mǎi'], ko: /쇼핑|사다/,
    w: [['mǎi dōngxi', '물건을 사다 (말할 때 가장 흔함)'], ['gòuwù', '쇼핑하다 (조금 딱딱함)']],
    note: 'qù mǎi dōngxi = qù gòuwù. mǎi 뒤에는 물건 이름이 올 수 있지만(mǎi yīfu) gòuwù 뒤에는 못 와요(✗ gòuwù yīfu). wǎngshàng gòuwù(인터넷 쇼핑)는 굳은 표현이라 그대로 써요.'},
  {t: '~ 중에 · 같은 뜻', keys: ['dāngzhōng', 'zhōng'], ko: /중에/,
    w: [['A zhōng', 'A 중에 (짧게, 말할 때 많이)'], ['A dāngzhōng', 'A 중에 (조금 또박또박)']],
    note: 'yì tiān dāngzhōng = yì tiān zhōng(하루 중에), shēnghuó zhōng = shēnghuó dāngzhōng(생활 중에). 앞에 zài를 붙여도 돼요: zài gōngzuò zhōng.'},
  {t: '~할 계획이다 · 같은 뜻', keys: ['dǎsuan', 'jìhuà'], ko: /계획/,
    w: [['dǎsuan + 할 일', '~할 계획이다 (짧고 쉬움, 추천)'], ['yǒu + 할 일 + de jìhuà', '~할 계획이 있다']],
    note: 'Wǒ dǎsuan bānjiā = Wǒ yǒu bānjiā de jìhuà(이사할 계획이 있어요). jìhuà는 할 일이 de 앞에 와요. 질문 Nǐ yǒu shénme jìhuà?에도 Wǒ dǎsuan …으로 답하면 돼요.'},
  {t: '만약 ~면 · 같은 뜻', keys: ['rúguǒ'], ko: /만약/,
    w: [['rúguǒ A', '만약 A면'], ['A de huà', 'A면'], ['rúguǒ A de huà', '만약 A면 (둘 다)']], note: '세 가지 다 같은 뜻이에요. 뒤에 jiù를 붙여도 돼요: rúguǒ … jiù ….'},
];
const sk = s => (s || '').toLowerCase().replace(/\s*\([^)]*\)/g, '').replace(/[\s'’…·.,?!-]/g, '');
T.scalesOf = info => SCALES.filter(g => g.keys.some(k => sk(k) === sk(info.py)) && (!g.ko || g.ko.test(info.ko || '')));
T.scaleOf = info => T.scalesOf(info)[0];
/* 말풍선 안 항목 담기(2026-12-09 사용자 요청): h 제목, x 글, w [[병음, 뜻]], n 메모, sc 화살표 */
const tbm = (h, o) => T.bmBtn ? T.bmBtn(Object.assign({k: 't', h}, o)) : '';
const scaleHTML = (g, info) => '<div class="tw-sc"><div class="tw-sh">🔁 바꿔 쓸 수 있는 말 · ' + esc(g.t) + tbm('🔁 바꿔 쓸 수 있는 말 · ' + g.t, {w: g.w.map(a => [a[0], a[1]]), n: g.note || '', sc: g.scale ? 1 : 0}) + '</div><div class="tw-sl">' +
  g.w.map(([py, ko]) => { const base = sk(py.replace(/^…\s*/, '').split(/[\s(]/)[0]), me = sk(info.py), cur = base === me || sk(py) === me || (base === 'kuài' && me.startsWith('kuài'));
    return '<span class="tw-si' + (cur ? ' cur' : '') + '"><b>' + esc(py) + '</b><small>' + esc(ko) + '</small></span>'; }).join(g.scale ? '<span class="tw-sa">›</span>' : '') +
  '</div>' + (g.note ? '<div class="tw-sn">' + esc(g.note) + '</div>' : '') + '</div>';
/* ---------- 같은 묶음 (2026-12-04 사용자 요청): 맛·위치·방향·색깔·날씨·교통·운동·아플 때 ----------
   w: [병음, 뜻, 이 뜻일 때만(정규식), 같은 것으로 볼 다른 병음들] */
const SETS = [
  {t: '맛', w: [['suān', '시다', /시다|신|시큼/], ['tián', '달다', /달/], ['kǔ', '쓰다', /쓰다|쓴/], ['là', '맵다', /맵|매운/], ['xián', '짜다', /짜/]],
    note: '맛은 형용사라 hěn과 함께 써요: Zhè ge cài hěn là. (이 요리는 매워요.)'},
  {t: '위치', w: [['shàngbian', '위', 0, [['shàng', /위/]]], ['xiàbian', '아래', 0, [['xià', /아래/]]], ['qiánbian', '앞', 0, [['qián', /앞/]]], ['hòubian', '뒤', 0, [['hòu', /뒤/]]],
    ['zuǒbian', '왼쪽', 0, [['zuǒ', /왼/]]], ['yòubian', '오른쪽', 0, [['yòu', /오른/]]], ['lǐbian', '안', 0, [['li', /안/], ['lǐ', /안/]]], ['wàibian', '밖', 0, [['wài', /밖/]]],
    ['pángbiān', '옆'], ['zhōngjiān', '가운데'], ['duìmiàn', '맞은편']],
    note: '명사 + 위치: zhuōzi shang (책상 위), fángjiān li (방 안). 2부분 그림 설명에 자주 써요.'},
  {t: '동서남북', w: [['dōngbian', '동쪽'], ['xībian', '서쪽'], ['nánbian', '남쪽'], ['běibian', '북쪽']]},
  {t: '색깔', w: [['hóngsè', '빨간색'], ['huángsè', '노란색'], ['lánsè', '파란색'], ['lǜsè', '초록색'], ['báisè', '흰색'], ['hēisè', '검은색', 0, [['hēi', /검/]]], ['yánsè', '색깔']],
    note: '물건 앞에서는 de: hóngsè de yīfu (빨간색 옷). 2부분 그림 설명에 자주 나와요.'},
  {t: '날씨', w: [['qíngtiān', '맑은 날'], ['yīntiān', '흐린 날'], ['xià yǔ', '비가 오다'], ['xià xuě', '눈이 오다'], ['guā fēng', '바람이 불다']]},
  {t: '교통수단', w: [['gōnggòng qìchē', '버스'], ['dìtiě', '지하철'], ['chūzūchē', '택시'], ['huǒchē', '기차'], ['fēijī', '비행기'], ['zìxíngchē', '자전거'], ['bānchē', '통근 버스']],
    note: '타다: 버스·지하철·택시·기차·비행기는 zuò, 자전거는 qí (zuò dìtiě, qí zìxíngchē).'},
  {t: '운동', w: [['pǎobù', '달리기하다'], ['yóuyǒng', '수영하다'], ['páshān', '등산하다'], ['dǎ lánqiú', '농구하다', 0, [['lánqiú']]], ['tī zúqiú', '축구하다', 0, [['zúqiú']]],
    ['dǎ wǎngqiú', '테니스 치다', 0, [['wǎngqiú']]], ['dǎ pīngpāngqiú', '탁구 치다', 0, [['pīngpāngqiú']]]],
    note: '손으로 하는 공놀이는 dǎ, 발로 하는 축구는 tī.'},
  {t: '아플 때', w: [['gǎnmào', '감기에 걸리다'], ['fāshāo', '열이 나다'], ['tóuténg', '머리가 아프다'], ['liú bítì', '콧물이 나다'], ['késou', '기침하다']]},
];
T.setOf = info => { const me = sk(info.py), ko = info.ko || '';
  for (const g of SETS) for (const [py, , re, al] of g.w) {
    if (sk(py) === me && (!re || re.test(ko))) return {g, cur: py};
    for (const [a, are] of al || []) if (sk(a) === me && (!are || are.test(ko))) return {g, cur: py};
  }
  return null; };
const setHTML = m => '<div class="tw-sc"><div class="tw-sh">🧺 같은 묶음 · ' + esc(m.g.t) + tbm('🧺 같은 묶음 · ' + m.g.t, {w: m.g.w.map(a => [a[0], a[1]]), n: m.g.note || ''}) + '</div><div class="tw-sl">' +
  m.g.w.map(([py, ko]) => '<span class="tw-si' + (py === m.cur ? ' cur' : '') + '"><b>' + esc(py) + '</b><small>' + esc(ko) + '</small></span>').join('') +
  '</div>' + (m.g.note ? '<div class="tw-sn">' + esc(m.g.note) + '</div>' : '') + '</div>';
/* ---------- 품사 표시 + 성조·소리가 비슷한 말 (2026-12-03) ---------- */
const POSHELP = {'동사': '동작·행동을 나타내요', '형용사': '모양·상태를 나타내요 (hěn과 자주 함께)', '명사': '사람·물건·때·곳의 이름', '부사': '동사·형용사 앞에서 꾸며 줘요',
  '접속사': '말과 말, 문장과 문장을 이어 줘요', '전치사': '명사 앞에 붙어 곳·대상·비교 등을 나타내요', '조동사': '동사 앞에서 할 수 있다·싶다·해야 한다를 더해요',
  '조사': '단어나 문장 끝에 붙어 문법 뜻을 더해요', '보어': '동사·형용사 뒤에서 결과·정도를 보충해요', '대명사': '사람·사물·곳을 가리키거나 물어요',
  '수사': '숫자', '양사': '세는 말 (숫자 + 양사 + 명사)', '방위사': '명사 뒤에서 위치·때를 나타내요', '표현': '통째로 외우는 말', '수량 표현': '숫자 + 세는 말 덩어리'};
const POSBASE = {v: '동사', a: '형용사', n: '명사', f: '기능어', e: '표현'};
T.posLabel = info => (T.POS2 && T.POS2[info.py + '|' + info.ko]) || POSBASE[T.posOf ? T.posOf(info) : ''] || '';
const posHTML = info => { const l = T.posLabel(info); if (!l) return '';
  const h = POSHELP[l] || POSHELP[l.split(/[ ·(]/)[0]] || '';
  return '<div class="tw-pos"><b>여기서는 ' + esc(l) + '</b>' + (h ? '<span> · ' + esc(h) + '</span>' : '') + '</div>'; };
/* 성조·소리가 비슷한 말: [병음, 뜻, 이 뜻일 때만(정규식)]. same: 소리가 같은 말, keep: 성조가 바뀌어도 같은 말 */
const TONES = [
  {w: [['mǎi', '사다'], ['mài', '팔다']]},
  {w: [['yǒu', '있다'], ['yòu', '또', /또|하기도/], ['yòu', '오른쪽', /오른/], ['yóu', '헤엄치다 (yóuyǒng 수영)']]},
  {w: [['shuì', '자다'], ['shuǐ', '물']]},
  {w: [['hǎo', '좋다', /좋|잘|다 ~하다/], ['hào', '좋아하다 (àihào 취미)', /좋아/], ['hào', '날짜의 일·번호 (다른 글자)', /일|번호|호/]]},
  {w: [['wǎn', '늦다·저녁', /늦|저녁/], ['wǎn', '그릇 (같은 소리, 다른 글자)', /그릇/], ['wàn', '만 (10,000)']]},
  {w: [['běi', '북쪽 (běibian)'], ['bēi', '잔·컵']]},
  {w: [['mā', '엄마 (māma)'], ['mǎ', '말 (동물)'], ['mà', '꾸짖다'], ['ma', '~니? (묻는 말 끝)']]},
  {w: [['jìn', '가깝다', /가깝/], ['jìn', '들어가다 (같은 소리, 다른 글자)', /들어/], ['jīn', '근(500g)·오늘의 jīn (jīntiān)']]},
  {w: [['xiǎng', '생각하다·~하고 싶다'], ['xiàng', '닮다, ~처럼']]},
  {w: [['shí', '10·때'], ['shì', '이다·일·해 보다'], ['shǐ', '~하게 하다'], ['shī', '선생님의 shī (lǎoshī)']]},
  {w: [['sì', '4'], ['sǐ', '죽다']]},
  {w: [['tiān', '날·하늘'], ['tián', '달다']]},
  {w: [['zhòng', '무겁다', /무겁/], ['zhōng', '가운데 (zhōngjiān·Zhōngguó)']]},
  {t: '같은 글자, 읽는 소리가 달라요', w: [['dōu', '모두'], ['dū', '수도의 dū (shǒudū)']]},
  {t: '같은 글자, 읽는 소리가 달라요', w: [['hái', '아직·더·또'], ['huán', '돌려주다']]},
  {t: '같은 글자, 읽는 소리가 달라요', w: [['de', '동사 뒤 정도·결과', /정도|결과/], ['děi', '~해야 한다'], ['dé', '얻다']]},
  {t: '같은 글자, 읽는 소리가 달라요', w: [['le', '완료·변화 등 (가볍게 읽는 le)'], ['liǎo', '할 수 있다 (de liǎo / bu liǎo)']]},
  {t: '같은 글자, 읽는 소리가 달라요', w: [['cháng', '길다', /길/], ['zhǎng', '자라다·생기다']]},
  {w: [['jiāo', '가르치다', /가르치/], ['jiāo', '(친구를) 사귀다 (같은 소리, 다른 글자)', /사귀/], ['jiào', '부르다·(동물이) 짖다']]},
  {w: [['qián', '돈·앞'], ['qiān', '천 (1,000)·연필의 qiān (qiānbǐ)']]},
  {w: [['bǎi', '백 (100)'], ['bái', '희다 (báisè 흰색)']]},
  {w: [['dà', '크다'], ['dǎ', '치다·(전화를) 걸다']]},
  {w: [['xiě', '쓰다'], ['xiè', '고맙다의 xiè (xièxie)']]},
  {w: [['hē', '마시다'], ['hé', '~와, 그리고']]},
  {w: [['jī', '닭'], ['jǐ', '몇']]},
  {w: [['māo', '고양이'], ['máo', '0.1위안·털']]},
  {w: [['nǎ', '어느'], ['nà', '그, 저·그러면', /그|저/]]},
  {w: [['nǎr', '어디'], ['nàr', '거기, 저기']]},
  {w: [['jiā', '집 (가게를 세는 말로도)'], ['jià', '방학의 jià (fàngjià)·가격의 jià (jiàgé)']]},
  {w: [['tiáo', '줄·벌 (세는 말)'], ['tiào', '뛰다 (tiàowǔ 춤추다)']]},
  {w: [['èr', '2'], ['ér', '아이·그리고 (nǚ\'ér, érqiě)']]},
  {w: [['lí', '~에서 (거리)'], ['lǐ', '안 (lǐbian)'], ['li', '~안 (명사 뒤, 가볍게)']]},
  {t: '소리가 같은 말 (문장으로 구별해요)', same: true, w: [['zuò', '하다·만들다', /하다|만들|요리/], ['zuò', '앉다·(차를) 타다', /앉|타다/]]},
  {t: '소리가 같은 말 (문장으로 구별해요)', same: true, w: [['kuài', '빠르다·곧', /빠르|빨리|곧/], ['kuài', '위안·조각 (세는 말)', /위안|조각/]]},
  {t: '소리가 같은 말 (문장으로 구별해요)', same: true, w: [['jiǔ', '9', /9|아홉/], ['jiǔ', '술', /술/], ['jiǔ', '오래 (hǎo jiǔ bú jiàn)']]},
  {t: '성조가 바뀌어도 같은 말', keep: true, w: [['yī', '1 — 혼자 읽거나 숫자 끝'], ['yí', '1 — 4성 앞 (yí ge)'], ['yì', '1 — 1·2·3성 앞 (yì tiān)']], cond: /1|하나/,
    note: '같은 1이에요. 뒤에 오는 소리에 따라 성조만 바뀌어요.'},
  {t: '성조가 바뀌어도 같은 말', keep: true, w: [['bù', '~하지 않다 (기본)'], ['bú', '~하지 않다 — 4성 앞 (bú shì)']], cond: /않/,
    note: '같은 bù예요. 4성 앞에서만 bú로 읽어요.'},
];
const tk = s => (s || '').toLowerCase().replace(/\s*\([^)]*\)/g, '').replace(/[\s'’.,?!]/g, '');
T.toneOf = info => { const me = tk(info.py), ko = info.ko || '';
  for (const g of TONES) { if (g.cond && !g.cond.test(ko)) continue;
    const i = g.w.findIndex(([py, , re]) => tk(py) === me && (!re || re.test(ko)));
    if (i >= 0) return {g, i}; } return null; };
const toneHTML = info => { const r = T.toneOf(info); if (!r) return '';
  const {g, i} = r, t = g.t || '성조가 다르면 다른 말';
  return '<div class="tw-sc"><div class="tw-sh">🎵 ' + esc(t) + tbm('🎵 ' + t, {w: g.w.map(a => [a[0], a[1]]), n: g.note || ''}) + '</div><div class="tw-sl">' +
    g.w.map(([py, ko], j) => '<span class="tw-si' + (j === i ? ' cur' : '') + '"><b>' + esc(py) + '</b><small>' + esc(ko) + '</small></span>').join('') +
    '</div>' + (g.note ? '<div class="tw-sn">' + esc(g.note) + '</div>' : '') + '</div>'; };
/* 꼭 알아야 할 문법 팁 (2026-12-03, 꼭 필요한 것만): [병음들, 뜻 조건, 팁, 문법 페이지 항목 id] — 병음은 성조 그대로 */
const GTIPS = [
  [['le'], /변화|됐다|되다/, '문장 끝 le = 새로 그렇게 됐다: Tiān hēi le. (날이 어두워졌어요)', 'c03:5'],
  [['le'], /완료|했다/, '동사 뒤 le = 끝난 일. 안 했을 때는 le를 빼고 méi + 동사: Wǒ méi qù.', 'c03:0'],
  [['guo'], null, '동사 뒤 guo = ~한 적 있다(경험). 안 해 봤으면 méi + 동사 + guo: Wǒ méi qùguo.', 'b12:0'],
  [['de'], /의|것|하게|정도|결과/, 'de는 세 가지로 써요: 명사 앞 꾸밈(wǒ de shū) · 동사 앞 꾸밈(~하게) · 동사 뒤 정도(pǎo de kuài). 소리는 모두 de.', 'b06:2'],
  [['bù', 'bú'], /않/, 'bù = 지금·습관·하려는 마음의 부정(안 해요). 지난 일은 méi: Zuótiān wǒ méi qù. yǒu의 부정은 méiyǒu (bù yǒu ✗).', 'b07:3'],
  [['méi'], null, 'méi = 지난 일·경험의 부정(안 했어요), yǒu의 부정(méiyǒu). 습관·하려는 마음의 부정은 bù.', 'b07:3'],
  [['hěn'], /매우/, '형용사 앞에 습관처럼 붙여요: Tā hěn gāo. hěn 없이 Tā gāo.라고 하면 비교하는 느낌이 나요.', 'b03:1'],
  [['ma'], null, '보통 문장 끝에 ma → 예/아니요 질문. shénme·nǎr 같은 묻는 말이 있으면 ma를 붙이지 않아요.', 'b03:3'],
  [['èr', 'liǎng'], null, '숫자를 셀 때·번호·날짜는 èr(èr hào), 개수와 시각은 liǎng(liǎng ge rén, liǎng diǎn). 12처럼 두 자리는 shí\'èr.', 'b07:0'],
  [['zài'], /~에/, 'zài + 곳 + 동사 = ~에서 ~하다: Wǒ zài gōngsī gōngzuò. zài + 동사 = ~하는 중.', 'b08:1'],
  [['zài'], /다시|또/, 'zài = 앞으로 다시(Míngtiān zài lái). 이미 또 했으면 yòu(Tā yòu lái le).', 'c01:3'],
  [['jiù'], /^바로/, 'jiù = 생각보다 일찍·빨리(Bā diǎn jiù lái le) ↔ cái = 생각보다 늦게(Shí diǎn cái lái).', 'c01:5'],
  [['yǒudiǎnr', 'yìdiǎnr'], null, 'yǒudiǎnr + 형용사 = 좀 ~하다(불만): yǒudiǎnr guì. 형용사 + yìdiǎnr = 좀 더 ~(비교·부탁): piányi yìdiǎnr.', 'b12:1'],
  [['bǐ'], null, 'A bǐ B + 형용사. hěn·fēicháng은 못 써요(Tā bǐ wǒ hěn gāo ✗) → gāo yìdiǎnr · gāo duō le.', 'c07:0'],
  [['yě'], /도/, 'yě는 주어 뒤, 동사 앞: Wǒ yě qù. (Yě wǒ qù ✗) dōu와 함께면 yě dōu.', 'b04:2'],
  [['yǒu'], /있다/, '곳 + yǒu + 물건(무엇이 있는지): Zhuōzi shang yǒu yì běn shū. 물건 + zài + 곳(어디에 있는지): Shū zài zhuōzi shang.', 'b09:1'],
  [['chuān qilai', 'kàn qilai', 'kàn qǐlai'], null, '동사 + qilai = ~해 보니, ~하기에(해 본 느낌). 공식: 동사 + qilai + 형용사 — chuān qilai hěn shūfu (입어 보니 편해요), kàn qilai hěn lèi (보기에 피곤해 보여요), chī qilai hěn hǎochī (먹어 보니 맛있어요). 동사 뒤 qilai는 가볍게(경성) 읽어요. 혼자 쓴 qǐlái는 ‘일어나다’.', null],
  [['wǎngshàng', 'shàngwǎng'], null, 'wǎngshàng = 인터넷(에서), 장소 말: zài wǎngshàng mǎi (인터넷에서 사요). 동사 ‘인터넷을 하다’는 순서를 바꿔 shàngwǎng: Wǒ měitiān shàngwǎng. (매일 인터넷을 해요)', null],
  [['yòng', 'búyòng', 'bú yòng', 'méi yòng'], null, 'yòng = 쓰다: yòng xìnyòngkǎ (신용카드를 써요). búyòng + 동사 = ~할 필요 없다: búyòng dài xiànjīn (현금을 가지고 다닐 필요 없어요). búyòng + 명사는 ‘안 써요’(습관): Wǒ búyòng xiànjīn. méi yòng은 두 가지 — 혼자 쓰면 ‘쓸모없다’: méi yòng de dōngxi (쓸모없는 물건), 뒤에 명사가 오면 ‘안 썼다’(지난 일): Zuótiān wǒ méi yòng xìnyòngkǎ. bù는 4성 yòng 앞이라 bú로 읽어요.', null],
  [['jǐ'], null, 'jǐ = 10보다 작을 것 같을 때, 세는 말과 함께(jǐ ge). 큰 수·값은 duōshao.', 'b07:4'],
];
const gk = s => (s || '').toLowerCase().replace(/\s*\([^)]*\)/g, '').replace(/[\s.,?!]/g, '');
T.gtipRow = info => { const me = gk(info.py), ko = info.ko || ''; return GTIPS.find(([ps, re]) => ps.some(p => gk(p) === me) && (!re || re.test(ko))) || null; };
T.gtipOf = info => { const t = T.gtipRow(info); return t ? t[2] : ''; };
const gtipHTML = info => { const t = T.gtipOf(info); return t ? '<div class="tw-gt">' + tbm('💡 문법 팁 · ' + info.py, {x: t}) + '<b>💡 문법 팁</b> ' + esc(t) + '</div>' : ''; };
/* 🇰🇷 한국어와 소리가 비슷한 말 (2026-12-10 사용자 요청: 억지로 말고 소리·뜻이 모두 비슷한 것만).
   [병음(사이트 표기 그대로), 한국어 말, 주의(뜻이 다를 때만)] — 한자어 + 외래어 몇 개. */
const KR = [
  // 사람·나라·이름
  ['shēngrì', '생일'], ['chūshēng', '출생'], ['jìshùbù', '기술부'], ['Sānxīng', '삼성'], ['fùmǔ', '부모'], ['qīnqi', '친척'], ['xiōngdì jiěmèi', '형제자매'], ['liànrén', '연인'],
  ['xuésheng', '학생'], ['zhíyuán', '직원'], ['ǒuxiàng', '우상'], ['xìnggé', '성격'], ['rénpǐn', '인품'], ['cōngming', '총명(하다)'],
  ['Zhōngguó', '중국'], ['Hánguó', '한국'], ['Hánguórén', '한국인'], ['Měiguó', '미국'], ['Měiguórén', '미국인'], ['wàiguó', '외국'], ['wàiguórén', '외국인'], ['guówài', '국외'], ['guójiā', '국가'],
  ['Běijīng', '북경'], ['Shànghǎi', '상해'], ['Xī\'ān', '서안'], ['Dōngnányà', '동남아'], ['Gùgōng', '고궁'], ['Tiān\'ānmén', '천안문'], ['Wànlǐ Chángchéng', '만리장성'], ['míngshèng gǔjì', '명승고적'],
  ['Shèngdàn Jié', '성탄절'], ['Chūnjié', '춘절'], ['Yīngyǔ', '영어'], ['Yīngwén', '영문'], ['Zhōngwén', '중문'], ['Hànzì', '한자'],
  // 장소·물건
  ['gōngyuán', '공원'], ['chúfáng', '주방'], ['yīyuàn', '의원'], ['dòngwùyuán', '동물원'], ['dòngwù', '동물'], ['shīzi', '사자'], ['túshūguǎn', '도서관'], ['shūdiàn', '서점'], ['shāngdiàn', '상점'], ['fàndiàn', '반점', '‘○○반점’ 같은 중국집 이름에 쓰는 말이에요'],
  ['jiàoshì', '교실'], ['yùndòngchǎng', '운동장'], ['yínháng', '은행'], ['shìchǎng', '시장'], ['shítáng', '식당', '중국어 shítáng은 회사·학교의 구내식당이에요'], ['bǔxíbān', '보습반', '‘보습 학원’의 보습이에요'], ['hǎibiān', '해변'], ['nóngcūn', '농촌'], ['fùjìn', '부근'], ['zhōuwéi', '주위'], ['shēnbiān', '신변'], ['dàochù', '도처'],
  ['yǎnjìng', '안경'], ['cídiǎn', '사전'], ['dìtú', '지도'], ['yǔsǎn', '우산'], ['qiānbǐ', '연필'], ['xiāngzi', '상자'], ['huāpíng', '화병'], ['huācǎo', '화초'], ['yīfu', '의복'], ['yùndòngfú', '운동복'], ['fúzhuāng', '복장'],
  ['diànhuà', '전화'], ['xìnyòngkǎ', '신용카드'], ['xiànjīn', '현금'], ['shāngpǐn', '상품'], ['shípǐn', '식품'], ['yòngpǐn', '용품'], ['jìniànpǐn', '기념품'], ['tèchǎn', '특산(품)'], ['zázhì', '잡지'], ['xiǎoshuō', '소설'], ['diànzǐshū', '전자책 (전자)'], ['diànzǐ yóujiàn', '전자 우편'],
  ['yǐnliào', '음료'], ['guǒzhī', '과즙'], ['jiǎozi', '교자 (만두)'], ['kāfēi', '커피'], ['kělè', '콜라'], ['shāfā', '소파'], ['hànbǎobāo', '햄버거'], ['hànbǎo', '햄버거'], ['qiǎokèlì', '초콜릿'], ['yújiā', '요가'],
  ['báisè', '백색'], ['hēisè', '흑색'], ['huángsè', '황색'], ['lǜsè', '녹색'],
  // 때·날씨·자연
  ['xiànzài', '현재'], ['shíjiān', '시간'], ['zhōumò', '주말'], ['jīnnián', '금년'], ['zuìjìn', '최근'], ['zuìhòu', '최후'], ['yǐqián', '이전'], ['tóngshí', '동시'], ['shídài', '시대'], ['jìjié', '계절'], ['rèdài', '열대'],
  ['yùbào', '예보'], ['qìwēn', '기온'], ['língshàng', '영상'], ['shuǐwēn', '수온'], ['kōngqì', '공기'], ['fēngjǐng', '풍경'], ['huánjìng', '환경'], ['zhōngjiān', '중간'], ['píngshí', '평시'], ['yìbān', '일반'], ['dàgài', '대개'],
  // 몸·건강
  ['shēntǐ', '신체'], ['jiànkāng', '건강'], ['hūxī', '호흡'], ['tóuténg', '두통'], ['xiāohuà', '소화'], ['shǒushù', '수술'], ['zhòngbìng', '중병'], ['yíngyǎng', '영양'], ['rèliàng', '열량'], ['wèishēng', '위생'], ['huólì', '활력'], ['xiūxi', '휴식'], ['qǐchuáng', '기상', '아침에 일어나는 ‘기상’이에요'],
  // 학교·회사·일
  ['zhǔnbèi', '준비'], ['huìyì', '회의'], ['kāihuì', '개회'], ['zīliào', '자료'], ['wèntí', '문제'], ['fānyì', '번역'], ['bàogào', '보고(서)'], ['kāifā', '개발'], ['bùmén', '부문'], ['jìhuà', '계획'], ['ānpái', '안배'], ['juédìng', '결정'],
  ['dàiyù', '대우'], ['shōurù', '수입'], ['jīhuì', '기회'], ['xiàolǜ', '효율'], ['jīngyàn', '경험'], ['jīnglì', '경력'], ['jìngzhēnglì', '경쟁력'], ['nénglì', '능력'], ['chéngjì', '성적'], ['chénggōng', '성공'], ['nǔlì', '노력'], ['chéngjiùgǎn', '성취감'],
  ['dàxué', '대학'], ['liúxué', '유학'], ['fùxí', '복습'], ['shēngdiào', '성조'], ['tǐyù', '체육'], ['zhǎnlǎn', '전람(회)'], ['yīnyuè', '음악'], ['yīnyuèhuì', '음악회'], ['dúshū', '독서'], ['wénhuà', '문화'], ['lìshǐ', '역사'], ['tǎolùn', '토론'], ['huàtí', '화제'],
  // 생활·교통·쇼핑
  ['shēnghuó', '생활'], ['xíguàn', '습관'], ['huódòng', '활동'], ['lǚxíng', '여행'], ['xiūjià', '휴가'], ['sànbù', '산보'], ['yóuyǒng', '유영'], ['jūzhù', '거주'], ['jiéhūn', '결혼'], ['àihào', '애호'],
  ['jiāotōng', '교통'], ['jiāotōngfèi', '교통비'], ['gōnggòng jiāotōng', '공공 교통'], ['shìgù', '사고'], ['xiàchē', '하차'], ['tíngchē', '정차'], ['chūfā', '출발'], ['sùdù', '속도'], ['lùshang', '노상'],
  ['jiàgé', '가격'], ['dàxíng', '대형'], ['dàxíng chāoshì', '대형 (마트)'], ['gòumǎi', '구매'], ['zhīfù', '지불'], ['shǐyòng', '사용'], ['wàiguān', '외관'], ['yàngshì', '양식'], ['quēdiǎn', '결점'], ['duǎnqī kǎ', '단기 카드'], ['chángqī kǎ', '장기 카드'], ['fùdān', '부담'], ['làngfèi', '낭비'], ['jīngjì', '경제'], ['bǎozhàng', '보장'],
  // 마음·생각·성질 (하다 말)
  ['róngyì', '용이(하다)'], ['ānquán', '안전(하다)'], ['jiǎndān', '간단(하다)'], ['tèbié', '특별(하다)'], ['zhòngyào', '중요(하다)'], ['dāngrán', '당연(하다)'], ['xīnxiān', '신선(하다)'], ['fēngfù', '풍부(하다)'], ['zìyóu', '자유(롭다)'], ['xìngfú', '행복(하다)'], ['gūdú', '고독(하다)'], ['shènzhòng', '신중(하다)'], ['yángé', '엄격(하다)'], ['lěngjìng lěngjìng', '냉정'], ['jǐnzhāng', '긴장(하다)'], ['chōngdòng', '충동'], ['shīwàng', '실망(하다)'], ['shāngxīn', '상심(하다)'], ['shíyòng', '실용(적이다)'], ['shìhé', '적합(하다)'], ['fādá', '발달(하다)'], ['tūrán', '돌연'], ['wàixiàng', '외향(적이다)'], ['rèqíng', '열정(적이다)'], ['chōngmǎn', '충만(하다)'], ['zìxìn', '자신(감)'], ['xīnqíng', '심정'], ['gǎnqíng', '감정'], ['guānxīn', '관심'], ['guānxi', '관계'], ['yìnxiàng', '인상'], ['yì jǔ liǎng dé', '일거양득'],
  // 움직임 (하다 말)
  ['kāishǐ', '개시(하다)'], ['cānjiā', '참가(하다)'], ['tuījiàn', '추천(하다)'], ['jiǎnchá', '검사(하다)'], ['duànliàn', '단련(하다)'], ['yùndòng', '운동(하다)'], ['bǎohù', '보호(하다)'], ['fāshēng', '발생(하다)'], ['zhùyì', '주의(하다)'], ['zhùyìlì', '주의력'], ['jízhōng', '집중(하다)'],
  ['jiějué', '해결(하다)'], ['zhuǎndá', '전달(하다)'], ['tóngyì', '동의(하다)'], ['kǎolǜ', '고려(하다)'], ['xuǎnzé', '선택(하다)'], ['shìyìng', '적응(하다)'], ['quèrèn', '확인(하다)'], ['fāxiàn', '발견(하다)'], ['jìnrù', '진입(하다)'], ['wūrǎn', '오염(시키다)'], ['qìngzhù', '경축(하다)'], ['zēngjiā', '증가(하다)'], ['tígāo', '제고(하다)'], ['tōngguò', '통과(하다)'], ['huídá', '회답(하다)'], ['rènshi', '인식(하다)'], ['pīpíngle', '비평(하다)'], ['chénglì', '성립(하다)'], ['yǐngxiǎng', '영향'],
  // 그 밖
  ['bǐjiào', '비교(적)'], ['yālì', '압력'], ['yǒu bìyào', '필요가 있다'], ['wèile', '위해(위하여)'], ['yǐwài', '이외'], ['yuánlái', '원래'], ['yuányīn', '원인'], ['kěnéng', '가능'], ['zìjǐ', '자기'], ['fāngfǎ', '방법'], ['fāngmiàn', '방면'], ['tèyǒu', '특유'], ['zhǔyào', '주요'], ['lèixíng', '유형'], ['gōngjù', '공구'], ['guīdìng', '규정'], ['dìngqī', '정기(적)'], ['qíngkuàng', '정황'], ['jìniàn', '기념'], ['xiāoxi', '소식'], ['zuìxīn', '최신'], ['dìfāng', '지방'], ['dì-yī', '제일(제1)'], ['dì-èr', '제이(제2)'], ['suíshí', '수시(로)'], ['guójìhuà', '국제화'], ['máodùn', '모순'],
  // ⚠ 소리는 비슷한데 뜻이 다른 말
  ['qìchē', '기차', '⚠ 뜻이 달라요: qìchē = 자동차예요. 한국어 ‘기차’는 huǒchē'],
  ['zhìliàng', '질량', '⚠ 뜻이 달라요: zhìliàng = 품질이에요(한국어 ‘질량’은 무게라는 뜻)'],
  ['àirén', '애인', '⚠ 뜻이 달라요: àirén = 배우자(남편·아내)예요. 연인은 liànrén'],
  ['jiǔdiàn', '주점', '⚠ 뜻이 달라요: jiǔdiàn = 호텔이에요. 술집은 jiǔbā'],
  ['fàngxué', '방학', '⚠ 뜻이 달라요: fàngxué = (그날) 학교가 끝나다예요. 방학은 fàngjià'],
  ['wúliáo', '무료(하다)', '⚠ ‘공짜’ 무료가 아니라 ‘무료하다(심심하다)’의 무료예요. 공짜는 miǎnfèi'],
  ['xīnwén', '신문', '⚠ 조금 달라요: xīnwén = 뉴스예요. 종이 신문은 bàozhǐ'],
];
const krk = s => (s || '').toLowerCase().replace(/\s*\([^)]*\)/g, '').replace(/[\s.,?!]/g, '');
const KRM = {}; KR.forEach(r => { KRM[krk(r[0])] = r; });
T.krOf = info => KRM[krk(info.py)] || null;
const krHTML = info => { const r = T.krOf(info); if (!r) return '';
  const warn = r[2] && r[2][0] === '⚠', t = '🇰🇷 한국어 ‘' + r[1] + '’와 소리가 비슷해요' + (r[2] ? ' — ' + r[2].replace(/^⚠\s*/, '') : '');
  return '<div class="tw-kr' + (warn ? ' warn' : '') + '">' + tbm('🇰🇷 ' + info.py, {x: t}) + '🇰🇷 한국어 <b>' + esc(r[1]) + '</b>와 소리가 비슷해요' + (r[2] ? '<br><span class="small">' + esc(r[2]) + '</span>' : '') + '</div>'; };

T.wordExtraHTML = info => posHTML(info) + krHTML(info) + gtipHTML(info) + toneHTML(info);
/* 문장 속 단어 → 뜻 말풍선 */
let tip = null, tipFor = null;
const closeTip = () => { if (tip) tip.remove(); tip = null; if (tipFor) tipFor.classList.remove('on'); tipFor = null; };
document.addEventListener('click', e => {
  const el = e.target.closest('[data-tw]');
  if (tip && tip.contains(e.target)) {
    if (e.target.closest('[data-more]')) { const info = JSON.parse(tip.dataset.info); closeTip(); T.openWord(info); }
    return;
  }
  if (!el) { closeTip(); return; }
  if (el.closest('.reveal:not(.open)')) return;
  if (tipFor === el) { closeTip(); return; }
  closeTip();
  let info; try { info = JSON.parse(el.dataset.tw); } catch { return; }
  tipFor = el; el.classList.add('on');
  tip = document.createElement('div'); tip.className = 'tw-tip'; tip.setAttribute('role', 'tooltip'); tip.dataset.info = el.dataset.tw;
  const r = T.relOf(info);
  const pairs = r && (r.syn || r.ant || r.rel);
  tip.innerHTML = '<div class="tw-top"><div class="w-py">' + esc(T.pinyinWithExpanded(info.py)) + '</div>' + T.bmBtn({k: 'w', py: info.py, hg: info.hg || '', parts: info.parts || [], ko: info.ko}) + '</div>' + (info.hg ? '<div class="hgw">' + T.toneHTML(info.hg, info.parts || []) + '</div>' : '') + '<div class="tw-ko">' + esc(info.ko) + '</div>' +
    posHTML(info) + krHTML(info) + gtipHTML(info) +
    (r && r.note ? '<div class="small muted tw-nt" style="margin-top:4px">' + tbm('💡 ' + info.py, {x: r.note}) + '💡 ' + esc(r.note) + '</div>' : '') +
    (el.dataset.pat ? el.dataset.pat.split('|').map(x => '<div class="tw-pat">' + tbm('📐 패턴', {x}) + '📐 패턴 ' + esc(x) + '</div>').join('') : '') +
    T.scalesOf(info).map(g => scaleHTML(g, info)).join('') +
    (T.setOf(info) ? setHTML(T.setOf(info)) : '') +
    toneHTML(info) +
    '<button type="button" class="tw-more" data-more>' + (pairs ? '예문 · 비슷한 말 · 반대말' : '예문 보기') + ' ›</button>';
  document.body.append(tip);
  const b = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
  let left = Math.min(Math.max(8, b.left + b.width / 2 - w / 2), innerWidth - w - 8);
  let top = b.bottom + 8; if (top + h > innerHeight - 8) top = b.top - h - 8;
  tip.style.left = left + 'px'; tip.style.top = top + 'px';
});
addEventListener('scroll', closeTip, {passive: true});
})();
