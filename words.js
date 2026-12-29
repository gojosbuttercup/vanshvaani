// Understands short spoken answers in Hindi and English without any AI:
// numbers, years, yes or no, living or dead, and who a person is.
// Knows Hindi typed in English letters, and the everyday Bhojpuri and Maithili words for these.
// Whole stories, and long answers, need the AI reader.
(function (g) {
  'use strict';
  const VV = (g.VV = g.VV || {});

  // One spelling for matching: no nukta, chandrabindu and anusvara alike, Hindi digits as 0-9.
  // Every Hindi word in a pattern below is written in this spelling.
  const digits = (s) => s.replace(/[\u0966-\u096F]/g, (d) => String(d.charCodeAt(0) - 0x0966));
  const norm = (s) => digits(String(s == null ? '' : s).normalize('NFC').replace(/\u093C/g, '').replace(/\u0901/g, '\u0902')).toLowerCase();
  const PUNCT = /[।,.!?;:"“”'‘’()\-–—/]/g;
  const tokens = (s) => norm(s).replace(PUNCT, ' ').split(/\s+/).filter(Boolean);

  // Hindi typed in English letters: "sabse choti behen", "wo guzar gaye". Each common word becomes
  // its Hindi spelling, so one set of patterns below serves both.
  const ROMAN = new Map();
  for (const row of `सबसे sabse sabsey|छोटी choti chhoti chhotee chotti|छोटा chota chhota|छोटे chote chhote|बडी badi|बडा bada|बडे bade|मझली majhli|मझला majhla|
    बहन behen behan bahan behn bahen bhen bahin|भाई bhai bhaai|भैया bhaiya bhaiyya bhaia|दीदी didi|बेटी beti|बेटियां betiyan betiya betiyaan|बेटा beta|बेटे bete|लडका ladka larka|लडकी ladki larki|
    बच्चा bachcha baccha bacha|बच्चे bachche bacche bache|बच्ची bachchi bacchi|पत्नी patni|पति pati|घरवाली gharwali|बीवी biwi bivi|मां maa|माताजी mataji|अम्मा amma|पिताजी pitaji|पिता pita|बाबूजी babuji|
    दादा dada|दादाजी dadaji|दादी dadi|नाना nana|नानी nani|चाचा chacha|चाची chachi|बुआ bua|नाम naam nam|है hai h|हैं hain|हूं hoon hun hu|था tha|थी thi|हां haan haa han hn haanji|जी ji jee|
    नहीं nahi nahin nhi nahee naheen nahii|कोई koi koyi|कुछ kuch kuchh|और aur|वो wo woh vo voh|ये ye yeh|उसका uska|उसकी uski|उसके uske|उनका unka|उनकी unki|उनके unke|उसको usko|उनको unko|इसका iska|इसकी iski|
    मेरा mera|मेरी meri|हमारा hamara humara|हमारी hamari humari|हमारे hamare humare|हम hum|हमको humko hamko|हमें humein hume hamen|मुझे mujhe mujhko|का ka|की ki|के ke|को ko|भी bhi|शादी shadi shaadi shadee|शादीशुदा shadishuda|
    हो ho|गई gayi gai gyi|गए gaye gye gae|गया gaya gya|हुई hui|हुआ hua|हुए hue huye|गुजर guzar gujar guzr|मर mar|चल chal|बसे basey|रहे rahe rhe|रही rahi rhi|रहा raha rha|देहांत dehant dehaant|स्वर्गवास swargwas swargvas|
    स्वर्गीय swargiya swargiy|निधन nidhan|इंतकाल intekal inteqal intaqal intkal intakal inteqaal intekaal|मौत maut|वफात wafat vafat wafaat|मरहूम marhoom marhum|खत्म khatam khatm|मृत्यु mrityu|जीवित jivit jeevit|जिंदा zinda jinda|ठीक theek thik thk teek|सही sahi|गलत galat ghalat|गलती galti|सब sab|सभी sabhi|दोनों dono donon|बाकी baki baaki|
    साल saal|पहले pehle pahle phle|पिछले pichle pichhle|सन san sann|हजार hazar hazaar hajar hajaar|पता pata pta|मालूम maloom malum|याद yaad yad|हिस्सा hissa hisa|हिस्से hisse|कितना kitna|कितनी kitni|कितने kitne|
    मिलेगा milega|मिलेगी milegi|मिलेंगे milenge|किसको kisko|किसका kiska|किसे kise|जमीन zameen jameen zamin jamin|बंटवारा batwara bantwara|वसीयत wasiyat vasiyat wasiat vasiat|झगडा jhagda jhagra|मुकदमा mukadma mukdama mukadama|
    लिखना likhna|लिखने likhne|लिखो likho|लिखिए likhiye likhie|लिख likh|मत mat|जरूरत zaroorat jarurat zarurat jaroorat zarurt|हटा hata|हटाओ hatao|छोड chhod|छोडिए chhodiye chodiye|छोडो chhodo chodo|जोड jod|जोडो jodo|जोडिए jodiye|डालो daalo dalo|डालिए daaliye daliye|डाल daal|रखो rakho|रखा rakha|रखिए rakhiye|
    दूसरी dusri doosri|दूसरा dusra doosra|पहली pehli pahli|तीसरी tisri teesri|फिर phir fir|बाद baad|लेकिन lekin|मगर magar|सिर्फ sirf|केवल kewal keval|अभी abhi|अब ab|क्या kya|कौन kaun kon|कैसे kaise|कब kab|
    कागज kagaz kagaj kaagaz|बचपन bachpan|अच्छा accha acha achha|अरे are arre arey|तो toh|मतलब matlab|लिखा likha|लिखे likhe|लिखी likhi|बनाए banaye|बनाई banayi banai|बनवाई banwayi banwai|बोलिए boliye|बोलो bolo|बोला bola|बताइए bataiye|बताओ batao|बता bata|कहा kaha|दोबारा dobara dubara|से se|
    एक ek|चार chaar|पांच paanch panch|छह chhe che chhah|सात saat|आठ aath|नौ nau|दस das|ग्यारह gyarah|बारह barah|तेरह terah|चौदह chaudah|पंद्रह pandrah|सोलह solah|सत्रह satrah|अठारह atharah|उन्नीस unnis|बीस bees|तीस tees|चालीस chalis|पचास pachas|
    गोद godh|पुरुष purush|महिला mahila|औरत aurat|मर्द mard|आदमी aadmi admi|बिल्कुल bilkul|बहुत bahut bohot|बहू bahu|यही yahi yehi|इतने itne|इतना itna|वही wahi|अपना apna|अपनी apni|अपने apne|घर ghar|लोग log|वाली wali|वाला wala|वाले wale|किस kis|कहां kahan|खाता khata|परदादा pardada|परदादी pardadi|बच्चा bachha|बताता btata batata|बताना btana|वालिद walid valid|जमाबंदी jamabandi|रसीद rasid raseed|खतियान khatiyan khatian|शादी marrige marrage mariage|पडा pada para|चले chale|निकाह nikah|छठी chhathi chhatti|आधा aadha adha|आधी aadhi|बराबर barabar|किसकी kiski|किसके kiske|केतना ketna|हमरा hamra|सबको sabko|कट्ठा kattha|देना dena|पड़ेगा padega|बटेगा batega bantega|बटेगी bategi bantegi|पाएगा payega paega|भाग bhaag|लिए liye|लिया liya|एकदम ekdum ekdam|सबका sabka|परिवार parivar pariwar|सब sb|बताया bataya|बढिए badhiye|अकेली akeli|कम kam|ज्यादा zyada jyada zyaada jyaada|ऊपर upar uper|नाबालिग nabalig naabalig|बालिग balig baalig|पढता padhta parhta|पढती padhti parhti|उम्र umar umr umra|शायद shayad|कल kal|जो jo|लेते lete|इतनी itni|गुजरे guzre gujre|गुजरी guzri gujri|गुजरा guzra gujra|बताएंगे batayenge bataenge|बताऊंगा bataunga bataoonga|पागल pagal|शर्म sharam sharm|ससुराल sasural|मायके maike mayke|चली chali|यहां yahan yaha|रहता rehta rahta|रहती rehti rahti|रहते rehte rahte|मिनट minat|रुकिए rukiye ruko|बेऔलाद beaulad`.split('|')) { const [hi, ...en] = row.trim().split(/\s+/); for (const e of en) ROMAN.set(e, hi); }
  // English words too, so these count as Hindi only beside other Hindi ones: "do bete" is two sons, "I do" is not.
  const EITHER = new Map(Object.entries({ ha: 'हां', do: 'दो', teen: 'तीन', char: 'चार', me: 'में', mein: 'में', main: 'मैं', mai: 'मैं', to: 'तो', hi: 'ही', mere: 'मेरे', par: 'पर', pe: 'पर', bas: 'बस', base: 'बसे', god: 'गोद', na: 'ना', so: 'सो', the: 'थे', ma: 'मां', sal: 'साल', case: 'केस', sau: 'सौ', k: 'के', or: 'और', pr: 'पर', bs: 'बस', bad: 'बाद' }));
  // Bhojpuri, Maithili and Magahi grammar in Hindi words, so that every rule below holds for them too. Only words that mean one thing.
  const DIALECT = new Map(); for (const row of `और: आर आओर आउर अउर अउरी आउरो|नहीं: नै नहि नञि नइ नञ नाहि नाहीं नइँ|कोई: केहू केहु कियो केओ कोनो कवनो कउनो कौनो कउनहु|कुछ: किछु कुछु कुच्छो|भाई: भाइ|अब: आब|अभी: एखन अबहीं अखनी अखन अबहिन|था: छल छलै छलय रहै|थे: छलाह छलथि छलनि छलखिन छला रहन रहलन रहनि रहथि रहथिन|थीं: छलीह|है: छै छइ छनि छन्हि अछि बाटे छैक|हैं: छथि छथिन हवन हवें हउवें हईं बाड़न बाड़ें बाटन|हूं: छी हईं|गया: गेल गइल|गए: गेलाह गेला गेलनि गेलथि गइलन गइलें गइलाह|गई: गेलीह गेली गइली गइलीं|हुआ: भेल भइल भेलै|हुए: भेलाह भेला भेलनि भेलथि भइलें भइलन|हुई: भेलीह भइली|किए: केलनि केलथि कइलन कइलें कइले केलखिन|लिए: लेलनि लेलथि लिहलन लिहलें लेलखिन|दिए: देलनि देलथि दिहलन दिहलें|से: सँ सं सौं|में: मे|बेटा: बेटवा|इतने: एतबे एतने एतने ओतने|उनके: हुनके हुनकर हुनक उनकर|उनको: हुनका|उसके: ओकर ओकरा|जिसका: जकर जेकर जिनकर|इसके: एकर|तब: तखन|बाद: बादे|फिर: फेर फेरो|पहले: पहिने पहिले|पड़ा: पड़लै पड़लनि पड़ल पड़ले|रखा: राखल रखलनि रखलन|बड़ा: पैघ|घरवाला: घरवला घरबला|जीवित: जीबै जीबैत जिबै जियैत जीयत|जैसे: जेना जइसे|वैसे: तहिना ओइसे ओइसहीं|मां: माय|भी: सेहो|स्वर्ग: सरग सुरग|पति: शौहर खसम|ने: ने`.split('|')) { const [hi, w] = row.split(': '); for (const x of w.split(' ')) DIALECT.set(norm(x).trim(), norm(hi).trim()); }
  function split(s) {
    const t = tokens(s).map((w) => DIALECT.get(w) || w);
    if (t.length === 1 && /^(do|teen|char)$/.test(t[0])) return [EITHER.get(t[0])];
    return t.some((w) => ROMAN.has(w)) ? t.map((w) => ROMAN.get(w) || EITHER.get(w) || w) : t;
  }
  const line = (s) => ' ' + split(s).join(' ') + ' ';
  const english = (t) => /[a-z]/.test(t || '');

  // ---- numbers -------------------------------------------------------------
  const TENS = {
    0: 'शून्य zero', 1: 'एक one एगो एकटा एके एको एकौ एक्को', 2: 'दो two दू दुइ दूगो दुइए दूइए', 3: 'तीन three तीने तिनगो', 4: 'चार four चारि चारे', 5: 'पांच five',
    6: 'छह छः छे छ छव six chhe chhah', 7: 'सात seven saat', 8: 'आठ eight aath', 9: 'नौ nine nau नव', 10: 'दस ten das', 11: 'ग्यारह एगारह इगारह eleven gyarah',
    12: 'बारह twelve barah', 13: 'तेरह thirteen', 14: 'चौदह fourteen', 15: 'पंद्रह पन्द्रह fifteen', 16: 'सोलह sixteen', 17: 'सत्रह सतरह seventeen',
    18: 'अठारह अट्ठारह अठ्ठारह eighteen', 19: 'उन्नीस nineteen उनइस उन्नैस', 20: 'बीस twenty', 21: 'इक्कीस', 22: 'बाईस बाइस', 23: 'तेईस तेइस', 24: 'चौबीस',
    25: 'पच्चीस पचीस', 26: 'छब्बीस', 27: 'सत्ताईस सत्ताइस', 28: 'अट्ठाईस अट्ठाइस अठ्ठाईस', 29: 'उनतीस उन्तीस', 30: 'तीस thirty', 31: 'इकतीस इकत्तीस',
    32: 'बत्तीस', 33: 'तैंतीस', 34: 'चौंतीस', 35: 'पैंतीस', 36: 'छत्तीस', 37: 'सैंतीस', 38: 'अड़तीस', 39: 'उनतालीस', 40: 'चालीस forty',
    41: 'इकतालीस', 42: 'बयालीस', 43: 'तैंतालीस', 44: 'चौवालीस चवालीस', 45: 'पैंतालीस', 46: 'छियालीस', 47: 'सैंतालीस', 48: 'अड़तालीस',
    49: 'उनचास', 50: 'पचास fifty', 51: 'इक्यावन', 52: 'बावन', 53: 'तिरपन', 54: 'चौवन', 55: 'पचपन', 56: 'छप्पन', 57: 'सत्तावन',
    58: 'अट्ठावन', 59: 'उनसठ', 60: 'साठ sixty', 61: 'इकसठ', 62: 'बासठ', 63: 'तिरसठ', 64: 'चौंसठ', 65: 'पैंसठ पैसठ', 66: 'छियासठ',
    67: 'सड़सठ', 68: 'अड़सठ', 69: 'उनहत्तर', 70: 'सत्तर seventy', 71: 'इकहत्तर', 72: 'बहत्तर', 73: 'तिहत्तर', 74: 'चौहत्तर', 75: 'पचहत्तर पिचहत्तर',
    76: 'छिहत्तर', 77: 'सतहत्तर', 78: 'अठहत्तर', 79: 'उन्यासी उनासी', 80: 'अस्सी eighty', 81: 'इक्यासी', 82: 'बयासी', 83: 'तिरासी',
    84: 'चौरासी', 85: 'पचासी पिचासी', 86: 'छियासी', 87: 'सत्तासी सतासी', 88: 'अट्ठासी अठासी', 89: 'नवासी', 90: 'नब्बे ninety', 91: 'इक्यानवे इक्यानबे',
    92: 'बानवे बानबे', 93: 'तिरानवे तिरानबे', 94: 'चौरानवे चौरानबे', 95: 'पचानवे पंचानवे पचानबे पंचानबे', 96: 'छियानवे छियानबे', 97: 'सत्तानवे सत्तानबे', 98: 'अट्ठानवे अठानवे अट्ठानबे अठानबे',
    99: 'निन्यानवे निन्यानबे',
  };
  const NUM = new Map();
  for (const [n, w] of Object.entries(TENS)) for (const x of w.split(' ')) NUM.set(norm(x), +n);
  const SAU = new Set(['सौ', 'hundred', 'sau']), HAZAR = new Set(['हजार', 'thousand', 'hazar', 'hazaar']);
  const YEARS = /^(साल|बरस|बरिस|बरख|बरखक|वर्ष|years?|yrs?)$/, COUNTER = /^(गो|ठो|टा|गोट|जन|जने|लोग)$/; // "तीन गो बेटा", "तीन टा बच्चा"
  const small = (t) => (/^\d+$/.test(t || '') ? +t : NUM.has(t) ? NUM.get(t) : /..(टा|गो|गोट|गोटे|ठो)$/.test(t || '') && NUM.has(t.replace(/(टा|गो|गोटे|गोट|ठो)$/, '')) ? NUM.get(t.replace(/(टा|गो|गोटे|गोट|ठो)$/, '')) : /^(पांच|छह|सात|आठ|नौ|दस)े$/.test(t || '') ? NUM.get(t.slice(0, -1)) : null); // तीनटा, दूगो, पाँचे
  const tens = (n) => n >= 20 && n < 100 && n % 10 === 0;

  // Every number said, in order: "दो हज़ार नौ" is 2009, "उन्नीस सौ पचासी" is 1985, "तीन बेटे दो बेटियाँ" is 3 and 2.
  function numbers(text) {
    const t = split(text), out = [];
    let i = 0;
    const below = (max) => { const v = small(t[i + 1]); return v != null && v < max ? v : null; };
    const take = () => { // the next number; in English "eighty five" is one number
      let v = small(t[++i]);
      if (english(t[i]) && tens(v) && english(t[i + 1]) && below(10) > 0) v += small(t[++i]);
      return v;
    };
    for (; i < t.length; i++) {
      const at = i;
      let n;
      if (t[i] === 'दो' && /^(लिख|कर|रख|बता|बोल|जोड|छोड|हटा|रहने|होने|जाने|दे|डाल)$/.test(t[i - 1] || '')) continue; // "लिख दो" is "write it down", not two
      if (HAZAR.has(t[i])) { n = 1; i--; } else if (small(t[i]) == null) continue; else { i--; n = take(); }
      const word = t[i];
      if (HAZAR.has(t[i + 1])) {
        i++; n *= 1000;
        if (t[i + 1] === 'and') i++;
        if (below(1000) != null) { let m = take(); if (SAU.has(t[i + 1])) { i++; m *= 100; if (below(100) != null) m += take(); } n += m; }
      } else if (SAU.has(t[i + 1])) {
        i++; n *= 100;
        if (t[i + 1] === 'and') i++;
        if (below(100) != null) n += take();
      } else if (english(word) ? (n === 19 || n === 20) && below(100) >= 10 : n === 19 && below(100) >= 40) {
        n = n * 100 + take(); // "nineteen eighty five", "twenty sixteen"
      }
      const j = COUNTER.test(t[i + 1]) ? i + 1 : i;
      out.push({ n, at, end: i, prev: t[at - 1] || '', next: t[j + 1] || '', after: t[j + 2] || '' });
    }
    return out;
  }

  function year(text, now = new Date().getFullYear()) {
    text = String(text || '').replace(/(पिछले|इस|इसी|last|this|pichle|is)\s+(साल|बरस|वर्ष|year|saal)\s+(नहीं|नही|ना|not|nahi|nhi)(?=\s|$)/gi, ' '); // "पिछले साल नहीं, बहुत पहले"
    const fixed = /^(.*\S)\s+(?:अरे|उल्टा|उलटा|गलत|ग़लत|नहीं|नही|sorry|no|i mean|actually|matlab|मतलब)[^\d]*((?:18|19|20)\d\d)\D*$/i.exec(text); if (fixed && /(?:18|19|20)\d\d/.test(fixed[1])) text = fixed[2]; // "1989 अरे उल्टा बोल दिए 1998"
    const s = line(text), nums = numbers(text), rough = / (या|शायद|लगभग|करीब|आसपास|अंदाज|about|around|maybe|or|roughly) /.test(s);
    const direct = nums.find((x) => x.n >= 1850 && x.n <= now);
    if (direct) return { year: direct.n, about: rough };
    if (/ (पिछले|पिछला|पछिला|गए|गये) (साल|वर्ष|बरस|बरिस|बरख) | last year /.test(s) && !/ (गुजर|मर|चले|चल|हो|बीत|निकल|रह|बस) (गए|गये) (साल|वर्ष|बरस|बरिस|बरख) | (उसके|उनके|इसके|उससे|उनसे|से|के) (पिछले|पिछला|पछिला) /.test(s)) return { year: now - 1, about: false };
    if (/ (इस|इसी) (साल|वर्ष|बरस) | this year /.test(s)) return { year: now, about: false };
    let k = nums.findIndex((x) => x.n > 0 && x.n < 120 && YEARS.test(x.next));
    if (k >= 0 && / (साल|बरस|बरिस|बरख|वर्ष|years?|yrs?) (से |ही |तो |त |करीब |पूरे )*(पहले|पहिले|पहिने|पूर्व|हो गए|हो गये|हो गया|हो गइल|हो गेल|भेल|भइल|हुए|हुआ|बीत गए|बीत गया|ago|back) /.test(s)) {
      if (nums[k].n === 1 && k && nums[k - 1].end === nums[k].at - 1) k--; // "दस एक साल पहले" is about ten
      return Object.assign({ year: now - nums[k].n, about: true }, / ((?!आज |अब |अभी )\S+ (से|के|सं)|उनसे|उससे|इनसे|इससे|हमसे|मुझसे|उनके|उसके) (\S+ ){1,3}(साल|बरस|बरिस|वर्ष|बरख) (पहले|पहिले|पहिने|पूर्व) | (पहले|पहिले|पहिने|पूर्व) (?!आज |अब |अभी )(\S+ ){1,3}(से|के) $/.test(s) ? { than: true } : {}); // "बाबूजी से दो साल पहले" may not count from today
    }
    const two = nums.find((x) => x.n > 0 && x.n < 100 && (/^(सन|सन्|in)$/.test(x.prev) || /^(में|मे)$/.test(x.next))); // "सन् सत्तासी में"
    return two ? { year: two.n > now % 100 ? 1900 + two.n : 2000 + two.n, about: rough } : null;
  }

  // ---- yes, no, living, dead -----------------------------------------------
  // Whole words only. "मोहन रह रहा है" holds "न रह", मृत्युंजय is a name, and गुजरात is where many sons work: none of them has died.
  const DEAD = / (नहीं|नही|न|ना) (बचा|बची|बचे|बच पाए|बच पाया|बच पाई) | (नहीं|नही|न) (रह(?! रह)|रहे|रही|रहा|रहीं) | (जीवित|जिंदा|जिन्दा|जीयत|जियत) (नहीं|नही|ना|नइखे|नइखन|नै) | मृतक? | दिवंगत| मरे हुए | सिधार| स्वर्ग (में|मे|चल|लोक)| heaven | इस दुनिया में (नहीं|नही)| (अब|आब) (नै अछि|नहि अछि|नै छै|नहि छै|नइखी|नइखे|नइखन|नै छथि|नहि छथि|ना बाडी|ना बाडे)| गुजर(?!ात| कर| बसर| हो| चल)| देहांत| देहान्त| निधन| स्वर्गवास| स्वर्गीय| चल बस| मृत्यु(?!ं)| मर (ग|चु)| मरि ग| मरल| मरला| मुअल| मुइल| इंतकाल| इन्तकाल| इंतेकाल| इन्तेकाल| फौत| एक्सपायर| expire | वफात| मरहूम| को प्यार(?:ा|े|ी) हो| दुनिया (?:से |को )?(?:छोड|चल ब|चले ग|चली ग|विदा|रुख)| सिधार(?:े|) (?:ग|चु|हो)| सिधारे | दिवंगत| (?:वैकुंठ|बैकुंठ|गोलोक|स्वर्ग)वासी| जन्नत नसीब| मौत| खत्म हो| खतम हो| सिधार| को मरे | शांत हो| died | dead | expired | passed (?!.{0,16}(matric|class|exam|school|college|inter|degree|test|board|standard|th |b\.?a |m\.?a |bsc|bcom))| late | no more | deceased | left us | left this world | not alive | not living | no longer living | no longer alive | not with us | अब (नहीं|नही) (हैं|थे) | called (her|him|them) (back|home)| with god | gone to god | heavenly abode /;
  const DEAD_ALL = new RegExp(DEAD.source, 'g');
  const ALIVE = /जीवित|जिंदा|जिन्दा|जीयत|जियत|जिबैत| alive | living /;
  const NO = / (नहीं|नही|नाहीं|नाहि|नहि|नै|नइखे|नइखी|नइखीं|नइखें|नइखन|no|nope|nahi|nahin|nai|not|never|none|nobody|neither|nor|didn t|doesn t|don t|isn t|wasn t|aren t|weren t|hasn t|haven t|didnt|doesnt|isnt|wasnt) |^ (ना|न|मत) | (न|ना) (था|थी|थे|है|हैं|हुआ|हुई|हुए|गए|गई|गया|किए|किया|लिए|लिया|दिए|दिया|बा|बाडे|बाडी) /;
  const YES = / (हां|हं|हा|जी|हंजी|बा|बाडे|बाडी|अछि|छथि|हवे|बिल्कुल|बिलकुल|सही|ठीक|yes|yeah|yep|affirmative|haan|han|ji|right|correct|sure|थी|था|थे|है|हैं) /;

  function yesNo(text) { const s = line(text); return NO.test(s) ? false : YES.test(s) ? true : null; }
  // For "is X living?" both "नहीं" and "नहीं रहे" mean dead.
  function living(text) {
    const s = line(text);
    return DEAD.test(s) || NO.test(s) ? 'dead' : ALIVE.test(s) || YES.test(s) ? 'alive' : null;
  }
  // "Is everything right?" In "कोई गलती नहीं" the "नहीं" is good news.
  function allRight(text) {
    const s = line(text);
    if (/(गलती|गलत|कमी|दिक्कत) (कुछ |कोई |भी )*(नहीं|नही|नाहीं|नइखे|नै|नहि) |(नहीं|नही) (कोई|कुछ) (गलती|दिक्कत|कमी) | (no|not|nothing|without) (\S+ )?(mistakes?|problems?|errors?|issues?) | (nothing|not) (\S+ )?wrong /.test(s)) return true; // "no, wrong" is a no
    if (/गलत|गलती|गडबड|कमी|दिक्कत|mistake|wrong|incorrect|problem|error/.test(s)) return false;
    if (/ (ठीक|ठीके|सही|सहिये|right|correct|proper) (से |सही |नाम |साल |गिनती |करके |name |year )*(कर|करो|करिए|कीजिए|करें|लिखो|लिखिए|लिखें|बोलो|बोलिए|सुनो|सुनिए|बताओ|बताइए|पूछो) | (write|say|make|put|listen|fix) (\S+ )*(right|correct|properly) | correct (it|this|that|name|the) /.test(s)) return false; // "सही नाम लिखो", "correct it"
    if (/ (क्या|कौन|किसका|किसकी|किसके|किसने|कब|कहां|कैसे|कैसन|क्यों|काहे|थोडे|थोडी|what|who|whose|why|when|where|how) /.test(s) && !/ (और क्या|हां|हं|yes) /.test(s)) return false; // "ये कौन है", "ये क्या लिख दिया है"
    if (/ (सब|सारे|सभी|सारा) (नाम )?(सही|ठीक|सहिये|ठीके) (?!नहीं|नही|नइखे|नै)| (all|everything|names) (names )?(are |is |r )?(fine|good|ok|okay|right|correct|perfect) /.test(s) && !/ (not|all but|except) /.test(s)) return true;
    if (/^ (ok|okay|ओके|यस|राइट|करेक्ट) /.test(s) && !NO.test(s)) return true;
    return yesNo(text);
  }
  // "Was there another?" In "हाँ थी, मीना, वो नहीं रही" the "नहीं" belongs to her death, so it is a yes.
  // A plain no together with a death is unclear, and unclear must never drop a person.
  function another(text) {
    const s = line(text), t = s.replace(DEAD_ALL, ' '), died = t !== s;
    return NO.test(t) ? (died ? null : false) : YES.test(t) || died ? true : null;
  }

  // ---- people --------------------------------------------------------------
  const FEMALE = 'लइकी|धिया|बेटी|बेटियां|बेटियों|बहन|बहिन|बहनें|लडकी|लडकियां|पुत्री|बिटिया|दीदी|बुआ|फुआ|पत्नी|घरवाली|मेहरारू|कनियां|बहू|मां|अम्मा|अम्मी|माता|माताजी|दादी|नानी|चाची|ताई|काकी|मौसी|मामी|सास|मम्मी|मम्मा|परदादी|ग्रैंडमदर|महिला|औरत|स्त्री|वाइफ|मदर|सिस्टर|डॉटर|daughters?|sisters?|girls?|wife|mother|grandmother|aunt|mom|mummy|female|woman|beti|behan';
  const MALE = 'लइका|बेटा|बेटे|बेटों|बेटवा|भाई|भाय|भइया|लडका|लडके|पुत्र|भैया|पति|घरवाला|मरद|पिता|पिताजी|बाबूजी|बाबुजी|दादा|दादाजी|नाना|नानाजी|चाचा|चाचाजी|काका|ताऊ|ताऊजी|मामा|मौसा|फूफा|ससुर|ससुरजी|अब्बा|पापा|पापाजी|आदमी|पुरुष|पुरूष|मर्द|हसबैंड|हस्बैंड|पतिदेव|मिस्टर|डैडी|डैड|परदादा|ग्रैंडफादर|फादर|ब्रदर|mister|hubby|daddy|sons?|brothers?|boys?|husband|father|grandfather|uncle|dad|papa|male|man|beta|bhai';
  const F = new RegExp(` (${FEMALE}) `), M = new RegExp(` (${MALE}) `);
  // In "पिताजी की बहन" only the sister counts, and in "बेटी है, बेटा नहीं" only the daughter.
  const OWNER_OF = new RegExp(` (?:\\S+ (?:जी|साहब)|\\S+) (?:का|की|के|s)(?= (?:${FEMALE}|${MALE}) )`, 'g'), NOT_THAT = new RegExp(` (${FEMALE}|${MALE}) (नहीं|नही|ना)(?= )`, 'g');
  function sex(text) {
    const s = line(text).replace(OWNER_OF, '').replace(NOT_THAT, ''), f = s.search(F), m = s.search(M);
    return f < 0 && m < 0 ? null : m < 0 ? 'f' : f < 0 ? 'm' : f < m ? 'f' : 'm';
  }

  // Some second names say it by themselves: "सीता देवी", "नूर जहाँ बेगम", "अनिल कुमार". Only as the last word: देवी लाल is a man.
  function sexOfName(name) {
    const w = split(name || ''), z = w.length > 1 ? w[w.length - 1] : '';
    return /^(देवी|कुमारी|खातून|बेगम|बीबी|बानो|परवीन|devi|kumari|khatun|khatoon|begum|bibi|bano|parveen|parvin)$/.test(z) ? 'f' : /^(कुमार|kumar)$/.test(z) && !/(ा|ी|a|i|ee)$/.test(w[0]) ? 'm' : null; // मीरा कुमार may be a woman: asked
  }

  const STOP = new Set(split(`बाबा आजा आजी ईया इया भाभी भौजी भउजी समधी समधिन समधन पड़ोसी पड़ोसन भतीजा भतीजी भांजा भांजी grandpa grandma granny nephew niece neighbour neighbor मौत ख़त्म खतम स्वर्ग सिधार सिधारे सिधारी सिधारा परलोक दुनिया इस बसे बसी बसा बसीं चले चली चला चलीं मरे मरी मरा छोड़कर छोड़के गईल गईले गईली भईल आया छूट छूटा छूटी छूटल छुट जोडना जोडने जोडनी पिताजी पिता बाबूजी बाबुजी बाउजी अब्बा अम्मा अम्मी मां माताजी माता दादा दादाजी दादी दादीजी नाना नानाजी नानी चाचा चाचाजी चाची ताऊ ताऊजी ताया ताई काका काकी
    बुआ फुआ फूफा फूफाजी मामा मामी मौसी मौसा ससुर ससुरजी सास जेठ जेठानी देवर देवरानी ननद साला साली पापा पापाजी
    अरे हां हा जी हंजी अच्छा तो बस मतलब देखिए सुनिए वो वह ऊ उ ये यह उसका उसकी उसके उनका उनकी उनके इसका इसकी इनका इनकी जिसका जिसकी जिनका नाम है हैं था थी थे एक और
    सबसे छोटी छोटा छोटे बड़ी बड़ा बड़े बीच बीचवाली मझली मझला मंझली मंझला बहन बहनें भाई बेटी बेटा बेटे बेटियां लड़की लड़का लड़के लड़कियां पुत्र पुत्री पत्नी पति घरवाली घरवाला बहू दामाद औरत आदमी बच्चा बच्चे बच्ची
    मेरी मेरा मेरे हमारी हमारा हमारे हम मैं अपना अपनी अपने का की के ने को से में मे पर भी ही फिर बाद साथ वाला वाली वाले
    शादी शादीशुदा विवाह हो गई गयी गया गए गये हुई हुआ हुए चुकी चुके चुका नहीं नही ना न रहे रही रहा रहीं गुजर गुज़र देहांत देहान्त निधन स्वर्गवास स्वर्गीय स्व मर मृत्यु जीवित ज़िंदा अब अभी कोई
    पहला पहली पहले दूसरी दूसरा दूसरे तीसरी तीसरा तीसरे चौथी चौथा चौथे पांचवी पांचवीं पांचवां पांचवें छठी छठा छठे सातवां सातवीं अगला अगली आखिरी साल बरस सन सन् बता बताया भूल भूले भैया लिखिए लिखो लिख लीजिए दीजिए
    बंटवारा बटवारा बंटवारे मौखिक लापता गुम गायब पागल अकेले अकेला अकेली धन्यवाद शुक्रिया नमस्ते नमस्कार प्रणाम नेटवर्क आवाज शर्म शरम अस्पताल विकलांग गूंगा बहरा सौतेला सौतेली निःसंतान निसंतान रसीद जमाबंदी केवाला वसीयत शादियां गडबड गड़बड़ शायद उसमें जिसमें इतनी इतना लेते लेती लेता बोलना मना मायके ससुराल चली चले चला बताएगा बताएगी बताएंगे बताऊंगा बनाया बनाई बनाए लिखी लिखे लिखा पहिलकी दुसरकी बिसर गइनी बाप pranam namaste thank thanks thankyou good morning evening missing separated need mad stepson stepdaughter marriages registered registerd made daugther network for with by into onto under him himself herself themselves
    उदास बेचारा बेचारी डॉक्टर मुखिया सरपंच पूछे पूछते पूछा किससे किसके किसकी किसका किसको किसने पूरा पूरी मालकिन जिनकी जिसने लाज लगता लगती लगत लें लो लोग लोगों उनको कहते कहता कहती चढा चढी चढाया लगाइए बुलाने पंडित महीनों रोईं रोई रोए सुख राखी गुडिया खरीद मालिकिन रैयत असामी बताएं बताऊं कैसे वाले देनी जाना भइनी नेना दुनू दूनो पर्दादा लगे वाला वाली प्लस plus
    सौरी सौरीए सौरी में जीबै बियाहल बियाहलि वला वली तीनू चारू दुनू days day weeks week months month hours correctly read said told such जैसे वैसे तैसे
    बौआ बउआ बबुआ कका कक्का बबा नाना लिखू लिखीं लिखाईं दर्ज चढल चढ़ल चलै चलैत जानत यौ यै हौ रौ कहि कहल देलहुं लेलहुं केलहुं हमहीं हमहूं हमही सासुर नैहर नइहर गाम सौंसे पर्चा पट्टा स्त्री कनियां कनिया घरनी मौगी हमरा तोहरा छोडि छोड़ि छठिहार छठी पडल पड़ल राखै राखल बिना हाथ सिलाई कढाई कढ़ाई naming lived newborn born kept given only finished full aunts uncles brothers sisters sons daughters afterwards btata btana walid kat ta madam affirmative happened things neither nor
    लिखल लिखलका भेबे भेबो हमनी तोहनी केलनि लेलनि देलनि भेलनि करेली कइले कइली लेले लेली खाली गोटे नीके नीक सँग एही एहि ओही ओहि बहिनोइ बहनोई वालिद वालिदा वल्द रहै रहथि छलनि छलथि छलै छलीह छलाह छलखिन छनि छन्हि छैक अछि आब नहि पैघ छोट दोसर दोसरा दोसरका तेसर तेसरका चारिम पहिल पहिला पहिलका ककरो केकरो किनको हुनकर हुनका हुनक ओकर पिताक माइक बाबूक एकेटा एकेगो दुइए दुइएटा तकर ताहि जे जाहि जेकर कटती कटता गुजरने मरने निकाह परिवार बढिए badhiye bataya sabka itna parivar uncle papa chachu dadi
    कुंवारा कुंवारे कुंवारी अविवाहित तलाक तलाकशुदा विधवा विधुर भाग भागी bachelor divorced widow widower spinster ज़मीन काग़ज़ खाता खतियान श्री श्रीमती कहते बोलते बुलाते पुकारते क्या कौन जो कि सब सभी सारे दोनों तीनों चारों लोग परिवार बचपन जवानी बीमारी बीमार एक्सीडेंट दुर्घटना काम नौकरी खेती घर गांव शहर बाहर
    दिया दी दे लिया ली कर करता करती करते रह रहता रहती रहते होता होती होते बहुत थोड़ा कम ज़्यादा पता मालूम याद ऐसा ऐसे वैसे मने माने यानी इधर उधर यहां वहां
    हमार हमरा हमरे ओकर ओकरा उनकर नांव बा बाड़े बाड़ी बानी रहल रहले रहली गइल गइले गइली भइल हवे हवें अछि छथि छथिन छनि छलाह गेल गेलाह गेली भेल नइखे नइखन नाहीं नहि नै हं छोट बड़ मेहरारू मरद कनियां बहिन भाय भइया बेटवा बिटिया लइका लइकी
    father mother grandfather grandmother uncle aunt dad papa mum mummy mom oh yes yeah no the a an is was were are his her their its it's name named names called call my our one and then also
    eldest youngest elder younger older oldest middle another other just only first second third fourth fifth sixth next last sister sisters brother brothers daughter daughters son sons girl girls boy boys child children kid kids wife husband
    married living alive died dead late passed away has have had he she they it who whose in of to with on land record mr mrs shri smt said there
    i me us we you your him them this that these those s t don didn doesn isn wasn not never none nobody nothing do does did be been being but by from at as so very much many more most how what when where which why
    will would can could should may might shall must get got give given gave take taken share shares part portion actually see well think know called please sir madam yes ok okay sure right correct wrong real own
    expired gone longer still now before after ago long back year years old big small little left lost only also too all both every any some someone else other others than if because since until about around
    write written add include put leave out remove skip forgot forget remember let wait sorry again repeat say tell told married unmarried baby infant birth childhood young age adult minor people person family
    छोटकी छोटका बड़की बड़का मझिला मझिली सगी सगा माई मइया हमर हुनकर हुनक ओहि एगो एकटा छलीह छलि छल रहनि रहथि बहुत यही वही घर किस कहां मिनट इतने इतना
    हूं हु खुद am myself हेलो हैलो नमस्ते नमस्कार प्रणाम सलाम hello hi hey namaste test testing टेस्ट टेस्टिंग हसबैंड हस्बैंड वाइफ फादर मदर ब्रदर सिस्टर डॉटर unknown
    पतिदेव मिस्टर mister hubby डैडी डैड daddy मम्मी मम्मा परदादा परदादी ग्रैंडफादर ग्रैंडमदर बच्चों इनके इसके इनको किसके किसकी हमहीं हमीं पूर्वज पूर्वजों पुरखे पुरखों धन्यवाद शुक्रिया thanks
    इंतकाल इन्तकाल इंतेकाल इन्तेकाल फौत एक्सपायर expire बीवी उसको उनको हमको हमें मुझे सो थे मैंने हमने उसने उन्होंने उसने ज़रा जरा रुकिए रुको थोड़ा देर पानी चाय मने अपन कुछ सिर्फ़ केवल बाक़ी लेकिन मगर हिस्सा हिस्से मिलेगा ज़रूरत लिखना लिखने मत हटा हटाओ छोड़ छोड़िए छोड़ो जोड़ बोलिए बोलो बोला बताइए बताओ कहा दोबारा अरे कैसे कब कितना कितनी कितने किसको किसका`));
  // These belong to the name when the next word says so: माता प्रसाद, छोटे लाल.
  const JOINS = { माता: /^(प्रसाद|दीन|बदल|शरण|दयाल|भीख)/, छोटे: /^(लाल|lal)/, बडे: /^(लाल|lal)/, कुल: /^भूषण/, kul: /^bhushan/ };

  const SURNAME = /^(devi|kumari|kumar|singh|sinh|sinha|prasad|yadav|lal|ram|khatun|begum|bibi|bai|sah|shah|sao|mahto|mahato|jha|mishra|sharma|verma|gupta|thakur|das|paswan|manjhi|rai|roy|tiwari|pandey|pandit|dubey|chaudhary|choudhary|ansari|khan|ali)$/;
  // Which words can be part of a name.
  function nameWords(raw, key) {
    const ok = (i) => !/\d/.test(raw[i]) && !/^(गाम|गांव|टोला|मोहल्ला|जिला|जिले|थाना|थाने|प्रखंड|village)$/.test(split(raw.join(' '))[i + 1] || '') && !(/^(bina|बिना)$/i.test(raw[i]) && key[i + 1] === 'नाम') && !/^(वाली|वाला|वाले)$/.test(key[i + 1] || '') && ((JOINS[key[i]] && JOINS[key[i]].test(key[i + 1] || '')) || (i > 0 && /^(बाबू|babu)$/i.test(raw[i]) && /^(राम|लाल|श्याम|राज|हरि|शिव|ram|lal|shyam|raj|hari|shiv)$/i.test(raw[i - 1])) || (i > 0 && /^das$/i.test(raw[i]) && !YEARS.test(key[i + 1] || '') && ok(i - 1)) || (!STOP.has(key[i]) && small(key[i]) == null && !SAU.has(key[i]) && !HAZAR.has(key[i])));
    const at = raw.map((_, i) => i).filter(ok);
    return at.some((i) => /^[A-Z]/.test(raw[i])) ? at.filter((i) => !/^[a-z]/.test(raw[i]) || SURNAME.test(raw[i])) : at; // in English, names have capitals: "my sister Rekha only"
  }
  function name(text) {
    const raw = String(text || '').normalize('NFC').replace(PUNCT, ' ').split(/\s+/).filter(Boolean), key = split(text), at = nameWords(raw, key);
    // Words that stand together are one name. If several do, the one beside "नाम" or "name" is meant, else the first.
    const runs = [];
    for (const i of at) { const r = runs[runs.length - 1]; if (r && r[r.length - 1] === i - 1 && !(r.length > 1 && VV.words.surname && VV.words.surname(raw[i - 1]) && !VV.words.surname(raw[i]) && !/^[A-Z]/.test(raw[i]))) r.push(i); else runs.push([i]); }
    for (let i = runs.length; i--;) if (/^(में|मे)$/.test(key[runs[i][runs[i].length - 1] + 1] || '') || /^(in|at|from|near)$/.test(key[runs[i][0] - 1] || '')) runs.splice(i, 1); // "दिल्ली में", "from Patna": a place
    const m = key.findIndex((k) => /^(नाम|नांव|name|named|called)$/.test(k)), run = (m >= 0 && (runs.find((r) => r[0] > m && r[0] - m <= 2) || runs.find((r) => r[r.length - 1] === m - 1))) || runs[0];
    let best = run; const said = (r) => r.map((i) => raw[i]).join(' '), good = (r) => !!r && !!VV.words.isName && VV.words.isName(said(r));
    if (best && !good(best)) { const twice = new Set(best.map((i) => key[i])).size < best.length, tail = twice ? null : [1, 2].map((k) => best.slice(k)).find((r, k) => r.length && good(r) && best.slice(0, k + 1).every((i) => !VV.words.isName(raw[i]))), other = twice ? [] : runs.filter(good); if (tail) best = tail; else if (other.length === 1) best = other[0]; } // "अरे उनका पूरा नाम लिखिए बिशुनदेव महतो"
    return best ? best.slice(0, 4).map((i) => raw[i].charAt(0).toUpperCase() + raw[i].slice(1)).join(' ') : null;
  }
  function age(text) {
    const t = split(text), since = (v) => /^(for|since|from|last|past|पिछले)$/.test(v.prev || '') || (v.after === 'से' && !/^(ऊपर|उपर|ज्यादा|ज्यादे|अधिक|बेसी|बडा|बडी|बडे|कम|छोटा|छोटी|छोटे|नीचे)$/.test(t[v.end + 3] || '')); // "दस साल से लापता है" is not an age
    const x = numbers(text).find((v) => v.n < 120 && ((YEARS.test(v.next) && !since(v) && !/^(पहले|पहिले|पहिने|पूर्व|हो|हुए|हुआ|भइल|भेल|बीत|बाद|ago|back|later|after)$/.test(v.after)) || (/^(का|की|के)$/.test(v.next) && /^(है|हैं|हो|होगी|होगा|थी|था)$/.test(v.after))));
    const w = x && (YEARS.test(x.next) ? x.after : x.next);
    return x ? { age: x.n, sex: w === 'का' ? 'm' : w === 'की' ? 'f' : null } : null;
  }
  // "मैं कमला देवी मेरे पति गुज़र गए": he has died, not she. Such a death is left out here; who is living is asked later.
  const THEIRS = new RegExp(` (मेरा|मेरी|मेरे|हमार|हमारा|हमारी|हमारे|उसका|उसकी|उसके|उनका|उनकी|उनके|इनका|इनकी|इनके|ओकर|उनकर|का|की|के|my|our|his|her|their|s) (${FEMALE}|${MALE}|मरद|बच्चा|बच्चे|child|baby)( (जी|भी|तो|ही|अब|पहले|बहुत|पिछले|साल|में|has|have|had|is|was|also|already|\\d+))*(${DEAD.source})`, 'g');
  // "गीता के पति का देहांत हो गया", "Geeta husband died", "सुरेश पिता स्वर्गीय रामलाल", "सुरेश है बाकी सब मर गए", "सुरेश का देहांत नहीं हुआ": the person named has not died.
  const NOT_DEAD = / (देहांत|देहान्त|निधन|मृत्यु|मौत|स्वर्गवास|इंतकाल|इन्तकाल|expire|एक्सपायर) (तो |भी |ही |अभी |अब )*(नहीं|नही|ना|नइखे|नै) (हु|हो|भइल|भेल)\S*| (गुजरे|मरे|मरल|मुअल|मरा) (तो |भी |ही )*(नहीं|नही|नइखन|नइखे)(?= )| (नहीं|नही) (गुजरे|मरे|मरा)(?= )| (not|never|hasn t|isn t|didn t) (yet |been )?(dead|died|die|expired?|passed)(?= )/g;
  const OTHERS_DEAD = new RegExp(`(?: (?:जिसका|जिसकी|जिसके|जिनका|जिनकी|जिनके|whose|उसका|उसकी|उसके|उनका|उनकी|उनके|का|की|के|my|his|her|their|s))? (?:पति|पत्नी|घरवाला|घरवाली|मरद|मेहरारू|पिता|पिताजी|मां|सास|ससुर|बेटा|बेटे|बेटी|लडका|लडकी|बच्चा|husband|wife|father|mother|son|daughter|child)(?: (?:जी|का|की|के|को|से|भी|तो|ही|अब|पहले|बहुत|पिछले|\\S+ साल|साल|\\S+ महीने|में|एक्सीडेंट|दुर्घटना|बीमारी|बीमार|कैंसर|होकर|has|have|had|is|was|also|already|\\d+))*(?:${DEAD.source})`, 'g');
  const PAPERS = / (पिता|पिताजी|पति|पुत्र|पुत्री|पत्नी|वल्द|father|husband|son of|daughter of|wife of) (जी |the )?(स्वर्गीय|स्व|late)(?= )| (स्वर्गीय|स्व|late) (\S+ ){1,3}(का|की|के|s) (बेटा|बेटे|बेटी|पुत्र|son|daughter)(?= )/g, THE_REST = new RegExp(` (?:बाकी|सब|सभी|rest|others?|all)(?: (?:लोग|भाई|बहन|बच्चे|सब|तो|भी|अब|are|have|has|were|others))*(?:${DEAD.source})`, 'g');
  // The same without "मेरे": "मैं सुरेश पिताजी गुज़र गए", "गीता पति नहीं रहे", "सुरेश यादव पिता स्वर्गीय रामेश्वर यादव". Nor has the speaker died: "मैं कमला देवी, वो नहीं रहे".
  const KINS = new RegExp(` (पति|पत्नी|बीवी|घरवाला|घरवाली|मेहरारू|मरद|मालिक|पिता|पिताजी|बाबूजी|बाबुजी|बाउजी|पापा|अब्बा|मां|अम्मा|अम्मी|माई|माता|माताजी|मम्मी|सास|ससुर|दामाद|बहू|husband|wife|father|mother|dad|papa|mom|mummy)( (जी|भी|तो|ही|अब|पहले|बहुत|पिछले|साल|में|का|की|के|को|has|have|had|is|was|also|already|\\d+))*(${DEAD.source})| (पुत्र|पुत्री|son of|daughter of|wife of|s o|d o|w o) (स्वर्गीय|late)(?= )`, 'g'), ME = / (मैं(?! (?:का|की|के) )|हूं|i am|i m|myself) /; // "mai ka naam" is माई, not मैं
  // "अरे हाँ, सबसे छोटी बहन, रेखा, वो नहीं रही" gives रेखा, daughter, dead
  function person(text) {
    const s = [NOT_DEAD, PAPERS, THEIRS, KINS, OTHERS_DEAD, THE_REST].reduce((x, r) => x.replace(r, ' '), line(text)), a = age(text);
    return { name: name(text), sex: sexOfName(name(text) || '') || sex(text) || (a && a.sex) || null, status: DEAD.test(s) && !ME.test(s) ? 'dead' : ALIVE.test(s) ? 'alive' : null, age: a ? a.age : null };
  }
  // One answer can name several people: "राकेश, पूजा और विकास". A part that starts with वो or उसकी
  // is about the person before it, so "मीना, वो बचपन में नहीं रही" is one person, not two.
  const PART = /[,।;.]|(?:^|\s)(?:और|फिर|and|then|aur|phir|fir)(?=\s)/i, ABOUT = /^ (वो|वह|ऊ|उ|ओ|उसका|उसकी|उसके|उनका|उनकी|उनके|ओकर|ओकरा|जो|he|she|they|who|his|her) /;
  const parts = (text) => String(text || '').normalize('NFC').split(PART).filter((x) => x && x.trim());
  function people(text) {
    const out = [], me = new Set(), fill = (p, x, sexToo) => { p.status = p.status || (me.has(p) && x.status === 'dead' ? null : x.status) || null; if (p.age == null) p.age = x.age == null ? null : x.age; if (sexToo) p.sex = p.sex || x.sex || null; };
    let ahead = {};
    for (const part of parts(text)) {
      const x = person(part), about = ABOUT.test(line(part));
      if (x.name && !(about && out.length)) { if (ME.test(line(part))) me.add(x); fill(x, ahead, true); out.push(x); ahead = {}; }
      else if (out.length) fill(out[out.length - 1], x, !about);
      else { fill(x, ahead, true); ahead = x; }
    }
    // "दो बेटियाँ, मीना और टीना": both are daughters. "बेटा राकेश, फिर पूजा" says nothing about Pooja.
    const s = line(text), many = (re, w) => new RegExp(` (${w}) `).test(s) || numbers(text).some((n) => n.n > 1 && re.test(` ${n.next} `));
    const all = !M.test(s) && many(F, 'बेटियां|बेटियों|बहनें|लडकियां|daughters|sisters|girls') ? 'f' : !F.test(s) && many(M, 'sons|brothers|boys') ? 'm' : null;
    return out.map((p) => Object.assign(p, { sex: p.sex || all }));
  }
  // A long answer brings in towns and jobs that look like names. Those go to the AI reader when there is one.
  const plain = (text) => split(text).length <= 9 && !/ (में|मे|से|in|from|at) /.test(line(text)) && people(text).every((p) => p.name.split(' ').length <= 3)
    && !parts(text).some((x) => ABOUT.test(line(x)) && name(x) && people(text).every((p) => p.name !== name(x)));

  // "तीन बेटे और दो बेटियाँ" is five with two daughters; "पाँच" is five, daughters not known.
  function count(text) {
    const t = split(text), all = numbers(text).filter((x) => x.n < 30), s = line(text);
    const isF = (w) => /^(बुआ|फुआ|बेटी|बेटियां|बेटियों|लडकी|लडकियां|लइकी|धिया|बिटिया|पुत्री|पुत्रियां|बहन|बहिन|बहनें|daughters?|girls?|sisters?)$/.test(w || '');
    const isM = (w) => /^(बेटा|बेटे|बेटों|बेटवा|लडका|लडके|लइका|पुत्र|भाई|भाय|भइया|sons?|boys?|brothers?)$/.test(w || '');
    for (const x of all) if (x.next === 'ही' && (isF(x.after) || isM(x.after))) x.next = x.after; // "तीन ही बेटियाँ"
    const kind = (x) => ((isF(x.next) && isM(x.after)) || (isM(x.next) && isF(x.after)) ? '' : isF(x.next) ? 'f' : isM(x.next) ? 'm' : ''), dead = (x, i) => DEAD.test(' ' + t.slice(x.end + 1, all[i + 1] ? all[i + 1].at : t.length).join(' ') + ' ');
    const nums = all.filter((x, i) => !(x.n === 1 && (x.next === 'भी' || x.prev === 'even' || /^(एको|एकौ|एक्को)$/.test(t[x.at]))) // "एक भी नहीं", "not even one"
      && !(dead(x, i) && all.slice(0, i).some((y) => y.n >= x.n && (!kind(x) || !kind(y) || kind(y) === kind(x))))); // "दो बेटे एक बेटी, एक बेटा नहीं रहा": he is one of the two
    if (!nums.length) return NO.test(s) || / (ना|न) $|बेऔलाद|निःसंतान|निसंतान/.test(s) ? { n: 0, daughters: 0 } : null;
    let m = null, f = null;
    const z = nums[nums.length - 1], ahead = nums.length > 1 && nums.every((x) => isM(x.prev) || isF(x.prev)) && !isM(z.next) && !isF(z.next); // "बेटे तीन बेटी एक"
    for (const x of nums) { const w = ahead ? x.prev : x.next; if (!ahead && ((isM(w) && isF(x.after)) || /^(पुता|पूता)$/.test(x.after))) continue; if (isF(w)) f = (f || 0) + x.n; else if (isM(w)) m = (m || 0) + x.n; }
    const z0 = nums[nums.length - 1], before0 = nums.slice(0, -1).reduce((a, x) => a + x.n, 0);
    if ((nums.length > 2 && z0.n === before0) || (nums.length === 2 && z0.n > nums[0].n && /^(s|so|makes|तो|यानी|मतलब|मिलाकर|total|कुल)$/.test(z0.prev || ''))) return { n: z0.n, daughters: null }; // "पहली से 2, दूसरी से 3, तो 5 हुए"
    const sum = nums.length > 1 && nums.find((x) => /^(कुल|टोटल|total|मिलाकर|मिलाके|altogether)$/.test(x.prev || '') && nums.every((y) => y.n <= x.n));
    if (sum) return { n: sum.n, daughters: f != null && (m == null || m + f === sum.n) ? f : null }; // "पहली से दो, दूसरी से तीन, कुल पाँच"
    const total = nums.length > 1 && (m == null) !== (f == null) && nums.find((x) => x.n >= (m || f) && !isM(x.next) && !isF(x.next) && (/^(कुल|टोटल|total)$/.test(x.prev) || /^(बच्चे|बच्चा|संतान|children|kids)$/.test(x.next)));
    if (total) return { n: total.n, daughters: f }; // "दो बेटियाँ हैं, कुल पाँच बच्चे"
    if (m != null && f != null) return { n: m + f, daughters: f };
    if (f != null && nums.length === 1) return { n: f, daughters: f };
    if (f != null && m == null && nums.length === 2 && nums[0].n >= f) return { n: nums[0].n, daughters: f }; // "कुल तीन, उसमें दो बेटी"
    return { n: nums[0].n, daughters: null };
  }

  // Was this name in what was said? Allows for word endings and small spelling differences.
  function distance(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  function heard(nm, text) {
    const said = split(text);
    return split(nm).some((w) => said.some((t) => t.startsWith(w) || distance(w, t.slice(0, w.length + 1)) <= Math.floor(w.length / 3)));
  }
  const same = (a, b) => !!a && !!b && split(a).join(' ') === split(b).join(' ');

  // Nine or more digits together look like a bank, Aadhaar or phone number, whatever signs or spaces stand between them, or "और" and "फिर". Those are never kept. A list of years is.
  const ID = /\d(?:[^\d\p{L}\p{M}]{0,6}\d){8,}|\d{4}(?:\s+(?:और|फिर|aur|phir|fir|and|then)\s+\d{4}){2,}/gu, isYear = (x) => x.length === 4 && +x >= 1850 && +x <= 2100;
  const isId = (m) => { const g = m.split(/\D+/); return !g.every(isYear) && (g.join('').length > 11 || g.some((x) => x.length > 2 && !isYear(x))); };
  function hideIds(text) {
    const s = String(text || ''), t = digits(s).replace(ID, (m) => (isId(m) ? '••••' : m));
    return t === digits(s) ? { text: s, hidden: false } : { text: t, hidden: true };
  }

  // ---- a Hindi name in Latin letters, for the English view only ------------
  const C = { क: 'k', ख: 'kh', ग: 'g', घ: 'gh', ङ: 'n', च: 'ch', छ: 'chh', ज: 'j', झ: 'jh', ञ: 'n', ट: 't', ठ: 'th', ड: 'd', ढ: 'dh', ण: 'n', त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n', प: 'p', फ: 'ph', ब: 'b', भ: 'bh', म: 'm', य: 'y', र: 'r', ल: 'l', व: 'v', श: 'sh', ष: 'sh', स: 's', ह: 'h' };
  const SIGN = { '\u093E': 'a', '\u093F': 'i', '\u0940': 'i', '\u0941': 'u', '\u0942': 'u', '\u0943': 'ri', '\u0947': 'e', '\u0948': 'ai', '\u0949': 'o', '\u094B': 'o', '\u094C': 'au' };
  const VOWEL = { अ: 'a', आ: 'a', इ: 'i', ई: 'i', उ: 'u', ऊ: 'u', ऋ: 'ri', ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au' };
  function latin(nm) {
    if (!/[\u0900-\u097F]/.test(nm || '')) return nm || '';
    return norm(nm).split(/\s+/).map((w) => {
      const u = []; // consonant and vowel pairs; '' is no vowel, 'A' is the unwritten one
      for (const ch of w) {
        const last = u[u.length - 1];
        if (C[ch]) u.push([C[ch], 'A']);
        else if (VOWEL[ch]) u.push(['', VOWEL[ch]]);
        else if (SIGN[ch] && last) last[1] = SIGN[ch];
        else if (ch === '\u094D' && last) last[1] = '';
        else if (ch === '\u0902') u.push(['N', '']);
      }
      const z = u.length - 1;
      if (z > 0 && u[z][1] === 'A' && (u[z - 1][1] !== '' || !/^[rnylvm]$/.test(u[z][0]))) u[z][1] = '';
      const from = /[वम]ती$/.test(w) ? z - 2 : z - 1; // कलावती keeps its middle vowel
      for (let i = from; i > 0; i--) if (u[i][1] === 'A' && u[i - 1][1] !== '' && u[i + 1][0] && u[i + 1][1] !== '') u[i][1] = '';
      const s = u.map(([c, v], i) => (c === 'v' && i && u[i - 1][1] === '' ? 'w' : c) + (v === 'A' ? 'a' : v)).join('').replace(/N(?=[pbm])/g, 'm').replace(/N/g, 'n');
      return s.charAt(0).toUpperCase() + s.slice(1);
    }).join(' ');
  }

  const HI = ['शून्य', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ', 'दस', 'ग्यारह', 'बारह'];
  const EN = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  const HITH = ['', 'पहले', 'दूसरे', 'तीसरे', 'चौथे', 'पाँचवें', 'छठे', 'सातवें', 'आठवें', 'नौवें', 'दसवें', 'ग्यारहवें', 'बारहवें'];
  const ENTH = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
  const num = (n, l) => (l === 'en' ? EN : HI)[n] || String(n);
  const nth = (n, l, she) => { const x = l === 'en' ? ENTH[n] || n + 'th' : HITH[n] || n + 'वें'; return she && l !== 'en' ? x.replace(/े$/, 'ी').replace(/ें$/, 'ीं') : x; }; // तीसरे, or तीसरी for a sister

  VV.words = { distance, ALIVE, YES, STOP, norm, split, line, numbers, year, yesNo, living, allRight, another, sex, sexOfName, nameWords, small, name, age, person, people, plain, count, heard, same, hideIds, latin, num, nth, DEAD, NOT_DEAD, NO };
})(typeof globalThis !== 'undefined' ? globalThis : this);
