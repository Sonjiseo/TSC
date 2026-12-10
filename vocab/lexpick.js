/* 예문 속 단어의 뜻이 여러 개일 때 문맥으로 고르는 규칙 (단어장·문법 페이지 공용). */
/* 숫자 낱말(èrshíwǔ·sānbǎi·yìqiān …). 2026-12-10: 예전 규칙은 shíhou까지 숫자로 봐서 'gēn jǐ ge'의 gēn을 양사로 골랐음 */
const NUMD = '(yī|yí|yì|èr|liǎng|sān|sì|wǔ|liù|qī|bā|jiǔ)';
const ADJ = /(sè|^là|^tián|^suān|^xián|^dà|^xiǎo|^xīn|^jiù|^guì|^piányi|^hǎo|^hǎochī)$/; /* 형용사 + de 로 끝나면 '~한 것' */
const NUMW = new RegExp('^(' + NUMD + '?shí' + NUMD + '?|' + NUMD + '(bǎi|qiān)(' + NUMD + '?shí)?' + NUMD + '?)$');
window.VOC_LEXPICK = (key, list0, c) => {
  let list = list0;
  const by = s => list.find(x => x.ko.includes(s));
  const has = k => c.keys.includes(k);
  /* 양사: 숫자·zhè·nà·nǎ·jǐ·měi 뒤면 양사 뜻, 아니면 다른 뜻 */
  const mws = list.filter(x => x.ko.startsWith('양사'));
  if (mws.length) {
    if (/^(yī|yí|yì|liǎng|èr|sān|sì|wǔ|liù|qī|bā|jiǔ|shí|jǐ|zhè|nà|nǎ|měi|zhège|nàge)$/.test(c.prev || '') || NUMW.test(c.prev || '')) {
      if (key === 'zhī') return /^(qiānbǐ|yuánzhūbǐ)/.test(c.next || '') ? mws.find(x => x.ko.includes('자루')) : mws.find(x => x.ko.includes('마리'));
      if (key === 'jiā') return mws[0];
      return mws[0];
    }
    const rest = list.filter(x => !x.ko.startsWith('양사'));
    if (rest.length === 1) return rest[0];
    if (!rest.length) return mws[0];
    list = rest;
  }
  switch (key) {
    case 'jiàn': return c.next === 'yīfu' ? by('벌') : by('만나');
    case 'jiā': if (['guo', 'bān', 'yèbān'].includes(c.next) && !['zhè', 'nà'].includes(c.prev)) return by('더 하다') || by('집');
      return ['zhè', 'nà'].includes(c.prev) ? by('세는') : by('집');
    case 'kuài': if (['qù', 'lái', 'huí'].includes(c.next)) return by('빨리');
      return (c.next === 'máo' || /^(yí|liǎng|sān|sì|wǔ|liù|qī|bā|jiǔ|shí|sānshí|shíwǔ|èrshí)/.test(c.prev || '')) ? by('위안') : by('빠르');
    case 'fēn': return has('diǎn') ? by('분') : by('0.01');
    case 'zuò': if ((c.keys.some(k => /^(cài|kǎoròu|dàngāo|jiǎozi|zǎofàn|wǔfàn|wǎnfàn|miàntiáo)$/.test(k)) || (c.next === 'de' && c.keys.includes('shì') && c.i === c.keys.length - 2)) && !c.keys.includes('dìtiě')) return by('만들다') || by('하다');
      return (c.keys.slice(c.i + 1, c.i + 6).some(k => /^(dìtiě|chē|gōnggòng|chūzūchē|fēijī)/.test(k)) || (c.next === 'shénme' && c.next2 === 'qù')) ? by('타다') : by('하다');
    case 'zhù': return c.i === 0 ? by('기원') : by('살다');
    case 'nán': return by('어렵');
    case 'dài': if (/^(màozi|yǎnjìng|shǒubiǎo|kǒuzhào|xiàngliàn|shǒushi)$/.test(c.next || '')) return by('쓰다');
      if (/^(tā|háizi|nǐ|wǒ|tāmen|péngyou|māma|bàba)$/.test(c.next || '')) return by('데리') || by('챙기');
      return by('지니') || by('챙기') || by('쓰다');
    case 'lí': return c.next ? by('거리') : by('배');
    case 'zài': return (['shuō', 'lái', 'yě', 'jiàn'].includes(c.next) || ['ránhòu', 'xiān'].includes(c.prev)) ? by('다시') : by('~에서');
    case 'shì': return (c.prev === 'jiàn' || (c.prev === 'de' && /^(zhòngyào|jí|xiǎo|dà|biéde)$/.test(c.keys[c.i - 2] || '')) || c.prev === 'méi' || c.prev === 'yǒu') ? by('일') : by('이다');
    case 'lù': return c.prev === 'tiáo' ? by('길') : by('노선');
    case 'kè': return /^(yī|yí|yì|liǎng|èr|sān|sì|wǔ|liù|qī|bā|jiǔ|shí|jǐ|[a-zǎāáàěēéèǐīíìǒōóòǔūúù]*(shí|bǎi|qiān))$/.test(c.prev || '') && !['diǎn'].includes(c.keys[c.i - 2]) ? by('그램') : by('수업');
    case 'hào': return c.next === 'fángjiān' ? by('호') : by('날짜');
    case 'duō': if (['cháng', 'gāo', 'zhòng', 'dà', 'yuǎn', 'jiǔ'].includes(c.next)) return by('얼마나');
      return ['chuān', 'chī', 'hē'].includes(c.next) ? by('더') : by('많다');
    case 'lái': return (c.prev === 'wǒ' && c.keys[c.i - 2] === 'gěi') || (c.prev === 'zài' && c.keys.includes('gěi')) ? (by('주세요') || by('오다')) : by('오다');
    case 'dǎ': return c.next === 'diànhuà' || c.keys.slice(c.i + 1, c.i + 3).includes('diànhuà') ? by('전화') : (by('공') || by('전화'));
    case 'huà': if (['fú', 'zhāng'].includes(c.prev) || c.keys.includes('guà') || c.keys.includes('guàzhe')) return by('그림'); if (c.next === 'huàr') return by('그리다') || by('그림'); return by('말');
    case 'huā': return (['zài', 'le', 'qián', 'guāng', 'wán'].includes(c.next) || c.keys.includes('qián')) && c.prev !== 'duǒ' ? by('쓰다') : by('꽃');
    case 'shí': { const nx = c.next === '/' ? c.next2 : c.next;
      if (/^(fēnzhōng|fēn|kuài|suì|ge|mǐ|nián|hào|yuè|tiān|diǎn|rén|duō|wàn|bēi|běn|jīn|gōngjīn|límǐ|gōnglǐ|cì|biàn|dù|èr|yī|sān|sì|wǔ|liù|qī|bā|jiǔ)$/.test(nx || '') || !c.prev || NUMW.test(c.prev) || /^(yī|yí|yì|liǎng|èr|sān|sì|wǔ|liù|qī|bā|jiǔ|jǐ)$/.test(c.prev)) return by('10');
      return by('때') || by('10'); }
    case 'de': { const P = /^(wǒ|nǐ|tā|wǒmen|nǐmen|tāmen)$/; const nx = c.next === '/' ? c.next2 : c.next;
      if (!c.next || ['ma', 'ne', 'ba'].includes(c.next)) {
        if (P.test(c.prev || '')) return by('의 것');
        const si = c.keys.indexOf('shì'); if (si > -1 && si < c.i && !ADJ.test(c.prev || '')) return by('강조') || by('~의');
        if (/^(bìyè|mǎi|lái|qù|zuò|chūshēng)$/.test(c.prev || '')) return by('강조') || by('~의');
        if ((c.keys.indexOf('huì') > -1 && c.keys.indexOf('huì') < c.i) || c.prev === 'wèntí') return by('확신') || by('한 것');
        return by('한 것') || by('~의'); }
      if (/^(hěn|bù|bú|fēicháng|tài|tǐng|zuì|yuèláiyuè|bǐjiào|zhēn|tèbié)$/.test(nx || '') && !P.test(c.prev || '') && !/^(jīntiān|zuótiān|míngtiān)$/.test(c.prev || '')) return by('정도') || by('~의');
      return by('~의'); }
    case 'qián': /* 앞(前)은 wǎng·xiàng·yǐ·zhī 뒤나 bian·miàn 앞일 때만, 그 밖에는 돈(钱) */
      return (['wǎng', 'xiàng', 'yǐ', 'zhī', 'cóng', 'mén'].includes(c.prev) || /^(bian|biān|miàn)$/.test(c.next || '')) ? by('앞') : by('돈');
    case 'xiǎng': if (['zhème', 'nàme', 'zěnme'].includes(c.prev) || c.next === 'chū' || (c.keys.slice(c.i + 1, c.i + 5).includes('huì') && !/^(qù|mǎi|chī|hē|xué|kàn|zuò|gēn|gěi)$/.test(c.next || ''))) return by('생각') || by('싶다');
      return ['jiārén', 'jiā', 'nǐ', 'māma', 'bàba'].includes(c.next) ? by('그리워') : by('싶다');
    case 'shàng': if (/^(dàxué|xué|bān|kè|xiǎoxué|zhōngxué|gāozhōng|bǔxíbān)$/.test(c.next || '')) return by('다니') || by('가다'); return by('위') || null;
    case 'jiù': return (['hěn', 'tài', 'bǐjiào', 'fēicháng', 'yǒudiǎnr', 'zhème', 'tǐng', 'bù', 'bú'].includes(c.prev) || (c.next === 'de' && c.next2 !== undefined && !/^(shíhou)$/.test(c.next2))) ? by('낡') : (by('바로') || by('곧'));
    case 'yòu': return (['wǎng', 'xiàng', 'zài', 'zuǒ'].includes(c.prev) || /^(bian|biān|miàn|guǎi)$/.test(c.next || '')) ? by('오른') : by('또');
    default: return null;
  }
};
