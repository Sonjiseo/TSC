/* 문법 예문 속 단어 뜻 고르기 규칙 (문법 페이지·문장 만들기 페이지 공용). 못 고르면 단어장 공용 규칙 vocab/lexpick.js */
(() => {
const T = TSC;
const NUM = /^(yī|yí|yì|liǎng|èr|sān|sì|wǔ|liù|qī|bā|jiǔ|shí|líng|jǐ|[a-zāáǎàēéěèīíǐìōóǒòūúǔù]*(shí|bǎi|qiān)[a-zāáǎàēéěèīíǐìōóǒòūúǔù]*)$/;
T.lexPick = (key, list, c) => {
  const by = s => list.find(x => x.ko.includes(s));
  const after = c.keys.slice(c.i + 1);
  const RES = /^(liǎo|wán|xiàlai|xiàqu|dào|jí|lái|qù|jiàn|dǒng|qǐlai|hǎo|zhù)$/;
  const endLike = !c.next || ['ma', 'méiyǒu', 'ne', 'ba'].includes(c.next);
  switch (key) {
    case 'bu': if (c.prev && c.prev === c.next) return by('질문'); if (RES.test(c.next || '')) return by('할 수 없다'); break;
    case 'jiàn': if (['lǐwù', 'yīfu', 'máoyī', 'shì'].includes(c.next)) return list.find(x => x.ko.startsWith('양사'));
      if (['de', 'bu', 'tīng', 'kàn'].includes(c.prev)) return by('보이다'); break;
    case 'dài': if (['háizi', 'tā', 'nǐ', 'wǒ'].includes(c.next)) return by('데리'); if (['yǔsǎn', 'sǎn', 'zuòyè', 'hùzhào'].includes(c.next)) return by('챙기'); break;
    case 'qián': if (c.prev === 'kuài') return by('돈'); break;
    case 'huà': if (['jù', 'de'].includes(c.prev)) return by('말'); break;
    case 'tiān': if (c.i === 0) return by('하늘'); break;
    case 'shàng': if (['bu', 'de'].includes(c.next) || c.next === 'kè') return by('오르다'); break;
    case 'duō': if (c.next === 'le' && c.i > 0 && !['hěn', 'tài'].includes(c.prev)) return by('훨씬'); if (c.prev === 'de') return by('훨씬');
      if (/^(èrshí|sānshí|shí|yìbǎi)$/.test(c.prev || '')) return by('남짓'); break;
    case 'de': if (RES.test(c.next || '')) return by('할 수 있다');
      if (endLike) {
        if (/^(wǒ|nǐ|tā|wǒmen|nǐmen|tāmen)$/.test(c.prev || '')) return by('의 것');
        if ((c.keys.indexOf('huì') > -1 && c.keys.indexOf('huì') < c.i) || c.prev === 'wèntí') return by('확신') || by('한 것');
        if (/^(bìyè|mǎi|lái|qù|chūshēng)$/.test(c.prev || '')) return by('강조');
        const si = c.keys.indexOf('shì'); if (si > -1 && si < c.i && !/(sè|^là|^tián|^dà|^xiǎo|^xīn|^jiù|^guì|^piányi)$/.test(c.prev || '')) return by('강조');
        return by('한 것'); }
      if (c.next === 'shì' && /^(lái|qù|mǎi)$/.test(c.prev || '') && c.keys.slice(0, c.i).includes('shì')) return by('강조');
      if (['hěn', 'bù', 'bú', 'bú tài', 'bù tài', 'fēicháng', 'tài', 'tǐng', 'méiyǒu', 'bùdéliǎo', 'duō', 'lìhai', 'zhēn', 'tèbié', 'zuì', 'yuèláiyuè', 'bǐjiào'].includes(c.next === '/' ? c.next2 : c.next) && !/^(wǒ|nǐ|tā|wǒmen|nǐmen|tāmen|jīntiān|zuótiān|míngtiān|jīnnián|qùnián)$/.test(c.prev || '')) return by('정도');
      if (['shuō', 'wèn', 'xiě', 'zǒu', 'kàn'].includes(c.next)) return by('하게'); return by('~의');
    case 'kuài': if (after.includes('le') && !NUM.test(c.prev || '') && !['hěn', 'tài'].includes(c.prev)) return by('곧');
      if (['xiàlai', 'pǎo', 'qù', 'lái', 'huí'].includes(c.next)) return by('빨리'); break;
    case 'jiù': if (c.keys.some(k => /^(rúguǒ|yàoshi|zhǐyào|dehuà)$/.test(k)) && c.keys.indexOf('jiù') === c.i) return by('그러면'); break;
    case 'liàng': if (c.prev === 'tiān' || c.next === 'le') return by('밝다'); break;
    case 'jìn': if (['hěn', 'tài', 'bǐjiào', 'fēicháng', 'bù', 'bú', 'tǐng'].includes(c.prev) || !c.next || c.next === '/') return by('가깝다'); return by('들어가다');
    case 'dào': if (['bu', 'de'].includes(c.prev)) return by('해 내다'); break;
    case 'nà': if (c.i === 0 && /^(wǒmen|wǒ|nǐ|zánmen|jiù|nǐmen)$/.test(c.next || '')) return by('그럼'); return list.find(x => !x.ko.includes('그럼')) || null;
    case 'jiào': if (c.prev === 'zài') return by('짖다'); break;
    case 'shí': { const nx = c.next === '/' ? c.next2 : c.next;
      if (/^(fēnzhōng|fēn|kuài|suì|ge|mǐ|nián|hào|yuè|tiān|diǎn|rén|duō|wàn|bēi|běn|jīn|gōngjīn|límǐ|gōnglǐ|cì|biàn|dù|èr|yī|sān|sì|wǔ|liù|qī|bā|jiǔ)$/.test(nx || '') || !c.prev || NUM.test(c.prev)) return by('10');
      return by('때'); }
    case 'hào': if (c.keys.includes('fángjiān')) return by('호') || by('번호'); break;
    case 'le': { const near = c.keys.slice(Math.max(0, c.i - 3), c.i);
      if (near.includes('tài')) return by('너무');
      if (near.some(k => ['kuài', 'kuàiyào', 'jiùyào'].includes(k))) return by('변화');
      if (!endLike) return by('완료'); }
      if (c.keys.some(k => ['bié'].includes(k)) || (c.keys.includes('bú') && c.keys.includes('yào'))) return by('그만');
      if (c.keys.some(k => ['kuài', 'kuàiyào', 'jiùyào'].includes(k)) || c.keys[0] === 'yào' || (['lěng', 'rè', 'kāichē', 'xiàbān'].includes(c.prev)) || (c.prev === 'qù' && c.keys.some(k => ['bú', 'bù'].includes(k)))) return by('변화');
      return by('했다, ~하게');
  }
  return window.VOC_LEXPICK(key, list, c);
};
})();
