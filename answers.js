// Understands a spoken answer without AI, and knows when it doesn't.
// It is sure only when it recognises every word. Anything else goes to the AI reader, or is asked again:
// "2022, no no, 2023" or "Rekha's husband died, she is fine" must never be taken down wrongly.
(function (g) {
  'use strict';
  const VV = (g.VV = g.VV || {});
  const W = VV.words;
  const set = (s) => new Set(W.norm(s).split(/\s+/).filter(Boolean));

  // ---- things people say instead of answering ------------------------------
  // Text reaches these through words.js: no nukta, no punctuation, Hindi typed in English letters already in Devanagari.
  const AGAIN = / (फिर से|फेर से|फेरो से|दोबारा|दुबारा|एक बार और|एक बेर|फेनु|फेर) (बोल|बता|कह|पूछ|सुना|दोहरा|पूछू)| क्या (कहा|बोला|बोले|पूछा|पूछे|पूछ रहे)| (सुनाई|समझ) (नहीं|नही|में नहीं|ना)| नहीं सुना| दोहरा| repeat | say (it |that |the question )?(once )?(again|more) | once more | come again | pardon | what did (you|u) (say|ask) | what was the question | (didn t|did not|couldn t|can t|not) (hear|catch|get|understand|follow|hearing) (you|it|that|the question|properly) /;
  // "हाँ जी, बोलिए" is somebody listening, not a yes.
  const GO_ON = /^ (हां |हं |जी |हंजी |अरे |ठीक है |yes |yeah |ok |okay |sir |हेलो |हैलो |hello )*(बोलिए|बोलो|बोलीं|बोलू|बोला|बताइए|बताओ|बतावीं|कहिए|कहीं|कहू|पूछिए|पूछो|पूछीं|पूछू|सुनाइए|सुनाओ|(हम |मैं |i am |i m )?(सुन|सुनत) (रहे|रहा|रही|बानी|छी)( हैं| हूं| है)?|go ahead|go on|tell me|please tell|(i am |i m )?listening|speak|please speak|ask|hello|हेलो|हैलो)( जी| बेटा| बाबू| भैया| भइया| please| sir| ना| न)* $/;
  // Who gets how much, however it is put. Any talk of shares counts, because this is never answered here.
  const SHARES = /हिस्स|बखरा|हिस्सेदार|(कितना|कितनी|कितने|क्या|केतना|कतेक) (जमीन |खेत |कट्ठा |बीघा |धुर |एकड |पैसा |रुपया )?(मिल|भेट|आएग|बनेग|बनता|पडेग)|(किसको|किसे|हमको|हमें|मुझे|मुझको|उसको|उनको|हमरा|हमरा के|बहन को|बेटी को) (क्या|कितना|कितनी|केतना|भी मिल|कुछ मिल|मिल)|हक (कितना|कितनी|बनता|मिल)|[^ल] हक (है|होगा)|(मेरा|हमारा|उसका|किसका|बहन का) (कितना|क्या|भी) (हक|बनता|होगा)|(आधा|बराबर) (आधा )?(मिल|बंट|होगा)|(जमीन|खेत) (भी |तो )?(मिल|देना पड|देनी पड|देंगे)|(बंटवारा|बटवारा) (कैसे|कितना|कब|होगा|करेंगे|किस)|कैसे (बंट|बांट)| shares? | how much | (my|our|her|his|their|equal) (portion|percentage|part of the land) | who (gets|will get|inherits|will inherit) | (will|do|does|can|should) (i|we|she|he|they|my sister|the sisters) (also |even )?(get|inherit|receive) | what (will|do|would) (i|we|she|he|they) (get|inherit|receive) | (divided?|division|split) (between|among|equally|of) /;
  const SHARES2 = / (अधिकार|आधा|आधी|चौथाई|तिहाई) | (सबको|सबका|क्या) बराबर (?!हैं)| बराबर (बट|बंट|मिल)| (बंटवारा|बटवारा) (?!वाला|वाली|पत्र|नहीं|नही|हो|हुआ|हुवा|हुई|कर|किय|भइल|भेल|के |से |पहले|था |में )| (जमीन|खेत) (अब |का )?(मालिक )?(किसका|किसकी|किसके|किसको|कौन)| (मालिक|वारिस) (अब )?कौन | (किसका|मेरा|मेरे|उसका|बहन का) कितना | (कितना|कितने|कितनी|केतना|कै) (कट्ठ|कठ्ठ|बीघ|डिसमिल|धुर|एकड)| कितना पा| (मेरा|हमारा) (भाग|अंश) | (बहन|बेटी|बहनों|बेटियों) को (कुछ |भी )?(देना|देनी) | (बटेग|बंटेग)| (rights|entitled|inherit\S*|heirs?|percent\S*|divided?|equally) | (is it|is this|parts?) equal | equal (for|parts?|share) | (have|has|any|a) right (to|on|in|over) | have a right | (half|quarter) (?!brother|sister)| (who|what) (will |is going to )?(owns?|belongs) | how (many|much) (kattha|katha|bigha|acres?|decimal) | (my|which|what) part /;
  const LEAVE = / नाम (मत|नहीं|नही|न|ना|जिन|जनि) (लिख|जोड|डाल|रख|दे)| नाम (हटा|काट|छोड|रहने)| (लिखने|जोडने|डालने|नाम|लिखवाने) (की|के) (कोई |क्या |कवनो )?जरूरत| (मत|जिन|जनि) (लिख|जोड|डाल)| (नहीं|नही|ना) (लिखवा|लिखना|लिखिए|लिखो|जोडना|जोडिए)| (don t|dont|do not|no need to|needn t|need not|not|never|shouldn t|should not) (you )?(have to |need to )?(write|add|include|put|list|mention|count) | leave (her|him|them|it|\S+) (name )?(out|off) | without (her|his|their) name | (remove|delete|cut|drop|skip) (her|his|their|\S+ s) name | keep (her|him|them|\S+) (out|off) | (लिखना|लिखवाना|लिखाना|जोडना|डालना|गिनना) (तो |ही |भी )?(नहीं|नही|मत)(?! (आत|जान))| (नहीं|नही|ना) लिखते | (उसको|उनको|उसे|उन्हें|बहन को|बेटी को|दीदी को|बुआ को) (छोड|हटा|निकाल|मत गिन|शामिल मत)| (remove|exclude|delete|leave out) (her|him|them|his|my|the|this) /;
  const DONT_KNOW = / (पता|मालूम|याद|ध्यान|इयाद|मोन|खियाल) (तो |ही |कुछ |भी )?(नहीं|नही|नइखे|नै|नहि|ना)| (नहीं|नही|नइखे|नै|नहि|ना) (पता|मालूम|याद|इयाद|मोन|बुझल)| भूल ग| भुला ग| बिसरि ग| क्या पता| का पता| कौन जाने| छोडिए| छोड दो| छोड दीजिए| छोडो| रहने दीजिए| आगे बढ| अगला सवाल| (don t|dont|do not|didn t|can t|cannot|can not|couldn t) (really |exactly )?(know|remember|recall|say) | not (sure|known) | no (idea|clue) | (i )?forg(e|o)t | forgotten | who knows | skip | next question | unknown /;
  const LEFT_ALIVE = new Set(['बची', 'बचा', 'बचे', 'बचल', 'रह', 'गई', 'गया', 'गए', 'left', 'remaining', 'सिर्फ', 'केवल', 'खाली', 'बस', 'only', 'just', 'is', 'now', 'अब']);
  const RELATIVE = / (पति|पत्नी|घरवाली|मेहरारू|मरद|बेटा|बेटे|बेटी|बेटियां|बच्चे|बच्चा|भाई|बहन|सास|ससुर|दामाद|बहू|जीजा|देवर|ननद|नाती|पोता|husband|wife|son|sons|daughter|daughters|child|children|kids|brother|sister|mother|father|in law|uncle|aunt|cousin) /; // "Rekha's husband died" is not about Rekha
  const NOT_CHILD = / (बाबा|आजा|आजी|ईया|इया|भाभी|भौजी|भउजी|समधी|समधिन|समधन|पडोसी|पडोसन|भतीजा|भतीजी|भांजा|भांजी|grandpa|grandma|granny|nephew|niece|neighbour|neighbor|पिताजी|पिता|बाबूजी|बाबुजी|बाउजी|पापा|पापाजी|अब्बा|मां|माता|माताजी|अम्मा|अम्मी|माई|मइया|मम्मी|दादा|दादाजी|दादी|दादीजी|नाना|नानाजी|नानी|चाची|काकी|ताई|फूफा|फूफाजी|मामा|मामी|मौसी|मौसा|ससुर|ससुरजी|सास|जेठानी|देवरानी|साला|साली|जीजा|दामाद|बहू|पत्नी|घरवाली|मेहरारू|बीवी|पति|घरवाला|मरद|father|mother|dad|papa|mom|mummy|grandfather|grandmother|wife|husband|in law)(?! (का|की|के) (एक |एगो |एकटा |और |भी )*(बेटा|बेटी|बच्चा|बच्ची|लडका|लडकी|लइका|लइकी) )(?= )/; // चाचा and बुआ stay out: to a grandchild they are the owner's own children
  const UNCLE = / (चाचा|चाचाजी|काका|ताऊ|ताऊजी|ताया|बुआ|फुआ|जेठ|देवर|ननद|uncle|aunt) /; // the owner's own child, or the speaker's uncle: ask
  const SEXES = set('पुरुष पुरूष मर्द मरद आदमी मरदाना महिला औरत स्त्री जनाना जनानी मेहरारू लडका लडकी बेटा बेटी भाई बहन बहिन पिता पिताजी बाबूजी बाबुजी पापा दादा दादाजी परदादा मां अम्मा माता माताजी माई दादी परदादी नाना नानी पति पत्नी चाचा चाची ससुर सास male female man woman gents ladies lady gent boy girl father mother husband wife son daughter brother sister grandfather grandmother uncle aunt he she his her');
  const BARE = set('हां हं हा जी हंजी यस अरे तो ही भी है हैं हैगा बा छै अछि था थी थे थीं रहे रहल रहली हुआ हुई हुए भइल बिल्कुल बिलकुल एकदम पक्का जरूर बेटा बाबू भैया भाई साहब सर मैडम एक एगो yes yeah yep ya sure of course definitely absolutely sir madam there is was were it he she had has did ji haan');
  const ABOUT = { will: / (वसीयत|वसियत|विल|कागज|लिखा|लिखी|लिखे|लिख|लिखवाई|लिखवाए|लिखाए|लिखाई|बनाई|बनाए|बनवाई|बनवाए|छोडी|छोडे|करके|will|paper|wrote|written|left|made) /, dispute: /झगड|झगर|मुकदम|मुकद्दम|विवाद|केस|कोर्ट|कचहरी|लफड|झंझट|तकरार|अनबन|dispute|quarrel|fight| case | court | problem /, marriages: /शादी|शादि|बियाह|बिआह|ब्याह|विवाह|गोद|दूसर|दुसर| दो | दू |marri|adopt| second | twice | two / };
  const CHAT = / (सुन|सुनि|सुनत|रुकिए|रुको|रुक|जरा|पानी|चाय|मिनट|listening|wait|minute|hold|water) /;
  const ENDS = / (देवी|कुमारी|खातून|बेगम|बीबी|बानो|परवीन|devi|kumari|khatun|khatoon|begum|bibi|bano|parveen)(?= )/g; // a woman's second name: two of them are two women
  // "भैया, बेटी है", "रीना है भैया": the listener is being spoken to
  const CALL = '(?:भैया|भइया|भईया|दीदी|(?:भाई|बहन)\\s*(?:साहब|साहेब|जी)|bhaiya|didi|bhai\\s*(?:sahab|ji))', HEAD = new RegExp('^\\s*(?:(?:अरे|हाँ|हां|जी|सुनिए|देखिए|नहीं|are|haan|ji)[\\s,]+)*' + CALL + '[\\s,]+(?=\\S)', 'i'), TAIL = new RegExp('((?:^|\\s)(?:है|हैं|था|थी|थे|थीं|बा|hai|hain|tha|thi))[\\s,]+(?:' + CALL + '|भाई|bhai)\\s*[।.]?\\s*$', 'i');
  const uncall = (x) => String(x).replace(HEAD, (m) => m.replace(new RegExp(CALL + '[\\s,]+$', 'i'), '')).replace(TAIL, '$1');
  const MATE = / (पत्नी|घरवाली|मेहरारू|बीवी|पति|घरवाला|शादी|wife|husband|married) /, KIDS = / (बच्चे|बच्चा|संतान|बेटा|बेटे|बेटी|बेटियां|children|child|kids?|sons?|daughters?) /, TOGETHER = / (पत्नी|घरवाली|बीवी|पति|शादी|wife|husband) (और |या |or |and )?(बच्चे|बच्चा|संतान|children|child|kids?) /, UNWED = / शादी (\S+ )?(नहीं|नही|न|ना|नै|नइखे) | (never|not) (got |been |was )?married /;
  const ONLY = / (यही|यहे|इहे|इतनी|इतने|एतने|एके) | (एक|दो|तीन|चार|पांच|छह|दोनों) ही | (बस|सिर्फ|केवल|खाली|only|just) /, MORE = / (और|अउर|आउर|आओर|दूसरी|another|more|else) /;
  const FIXED = / नहीं नहीं | नही नही | ना ना | नै नै | अरे नहीं| माफ| सॉरी| sorry | no no | wait | i mean | i meant | rather | मतलब /; // changing their mind halfway

  // ---- words that change nothing -------------------------------------------
  const PLAIN = set(`ओके यस राइट करेक्ट thats थीं हां हं हा जी हंजी अरे तो त ना न नहीं नही नाहीं नाहि नहि नै नइखे नइखन कोई कवनो कउनो केओ कोनो कुछ किछु ऐसा ऐसी ऐसे अइसन एहन बात कभी कबो कहियो भी ही है हैं हैगा बा बाडे बाडी बाडें बानी अछि छथि छै छनि था थी थे
    रहल रहे रहली रहनि रहथि हो हुई हुआ हुए भइल भेल सब सभी सबे सभ सारे दोनों दुनू दूनो दुनो ठीक ठीके सही सहिये बिल्कुल बिलकुल एकदम पक्का अभी अब लोग यही यहे ये इहे एतने इतने इतनी बस और अउर आउर आओर सिर्फ केवल खाली गो ठो टा बाबू बेटा भैया साहब सर मैडम मैम यार भई ह हऽ हवे हवें हइ हई बाटे बाडन होगी होगा होंगे अपने हमारे यहां
    yes yeah yep ya no nope not nothing never none nobody any anything anyone like that this these those there it is are was were they she he both all of them only just ok okay fine sir beta so far as such at the a and r u ur yaar yar bro dude man madam didn doesn don isn wasn t s didnt also really absolutely totally definitely sure course ofcourse obviously problem issue issues`);
  const TOPIC = {
    dispute: set('झगडा झगड़ा मुकदमा विवाद केस कोर्ट कचहरी लफडा झंझट जमीन खेत पर को लेकर चल रहा चलत चलि हमारे घर में मे परिवार के बीच किसी से का dispute quarrel fight case court problem issue land family between us on over going pending in our'),
    will: set('वसीयत वसियत विल कागज लिखी लिखा लिखे लिख के कर करके किए किये की छोडी छोडे बनाई बनाए बनवाई बनवाए की का बाबूजी पिताजी दादाजी उन्होंने ने गए गये हमारे will paper wrote written write left leave made make he father did my our papa ever'),
    marriages: set('शादी बियाह बिआह ब्याह बियाहे विवाह गोद लिया लिए ली बच्चा दूसरी दूसरा एक की का उनकी उन्होंने बाबूजी पिताजी ने को marriage married marry wife adopted adopt adoption child one once twice second his he father my did papa time'),
    check: set('गलती गलत नाम कमी दिक्कत correct right names name mistake wrong mistakes everything everyone r got you perfect'),
    adult: set('उम्र बालिग बडी बडे बडा गई गए गइल चुकी चुके साल से ऊपर ज्यादा शादीशुदा older grown up adult above more than eighteen major plus something around about like lol ofc s उसकी उसका उनकी उनका हो'),
    alive: set('जीवित जिंदा जिन्दा जीयत जियत जिबैत जानी जने जन लोग सलामत कुशल मजे में alive living well healthy good here with us still'),
    daughters: set('बेटी बेटियां बेटियों लडकी लडकियां बहन बहिन बिटिया दो दू तीन एक थी इनके इसके अलावा सिवाय और दूसरी daughter daughters girl girls sister sisters two three one other another more else we have had childhood baby small died बचपन में छोटी छोटे में पैदा होते गुजर गई मर गुजरी इन दोनों'),
    child: set('भाई बहन बहिन भाय बेटा बेटे बेटी बच्चे बच्चा हम हैं कुल उसमें जिसमें में से total including brothers sisters brother sister children we are have in total else other others more'),
    family: set('पत्नी पति बच्चे बच्चा बेटा बेटी बेटे बेटियां शादी शादीशुदा घरवाली मेहरारू wife husband children child son daughter sons daughters married unmarried kids family had has have'),
    nextgen: set('जोडना जोडिए जोड दीजिए बच्चों के नाम लिख लिखिए add them please names children do'),
    over: set('बच्चे भाई बहन children right correct'),
  };
  const NAMING = set(`जगह instead known रखा रखे रखी पडा पैदा जन्म आ फेर पहिला पहिली पहिलका संझला संझली मंझिला मंझिली ज्येष्ठ कनिष्ठ जेठ दोनों तीनों चारों दोनो तीनो चारो दुनो दुनु एक्के गो ठो दीदी भैया उससे उनसे इनसे ओकरा लइका लइकी बेटियों लडके लडकियां बेटों पुत्रियां संतान twins both थीं हूं हुईं गईं कुल टोटल बस bas kul total unknown पत्नियां wives छूट छुट वाली वाला मम्मी मम्मा mummy mum mama daddy papa ह हऽ हवे हई बाटे आउर नइखी पिताजी पिता बाबूजी बाबुजी बाउजी अब्बा अम्मा अम्मी मां माताजी माता माई मइया दादा दादाजी दादी दादीजी नाना नानाजी नानी चाचा चाचाजी चाची ताऊ ताया ताई काका काकी बुआ फुआ फूफा मामा मामी मौसी मौसा ससुर सास जेठ देवर ननद पापा
    अरे हां हं हा जी हंजी तो त वो वह ऊ उ ये यह उसका उसकी उसके उनका उनकी उनके ओकर ओकरा उनकर हुनकर इसका इसकी इनका इनकी जिसका जिनका नाम नांव है हैं बा अछि छथि छनि था थी थे रहल रहे रहली रहनि एक और एगो एकटा दूसरा दूसरी दूसरे तीसरा तीसरी
    सबसे छोटी छोटा छोटे बडी बडा बडे छोटकी छोटका बडकी बडका बीच बीचवाली मझली मझला मंझली मंझला मझिली मझिला सगी सगा अपनी अपना बहन बहिन बहनें भाई भाय भइया बेटी बेटा बेटे बेटियां बेटवा लडकी लडका पुत्र पुत्री पत्नी पति घरवाली घरवाला मेहरारू मरद बहू
    मेरी मेरा मेरे हमारी हमारा हमारे हमार हमर हम मैं का की के को पर भी ही फिर बाद शादीशुदा पांचवां पांचवीं पांचवी पांचवें चौथा चौथी पहला पहली स्व स्वर्गीय श्री श्रीमती गुजर गए गई गया गइली गइलें गये देहांत इंतकाल इन्तकाल एक्सपायर expire हो निधन स्वर्गवास अब नहीं नही रहे रही रहा रहीं
    father mother mom dad oh yes yeah the a an is was were are my our his her their it s name named called and then also youngest eldest elder younger older oldest middle another other one more real own late sister sisters brother brothers daughter daughters son sons girl boy wife husband
    married died dead expired passed away no longer living alive she he they who fifth fourth sixth first second third old years year age aged साल बरस`);

  const FORGET = set('ask me later check will tell let be रहने दीजिए दो बाद में पूछकर पूछ बताएंगे बताऊंगा बताऊंगी पता मालूम याद इयाद मोन ध्यान खियाल भूल भुला बिसरि गए गया गई गइल गेल छोडिए छोडो आगे बढिए अगला सवाल don t dont know do remember recall sure idea clue i forgot forget forgotten can cannot skip next question who knows really exactly मुझे हमें हमको मैं हम मेरे को ठीक से सँ साल नाम उनका उनकी उसका उसकी कब कितने कितना किस क्या year name exact his her');
  // None of these can be a name.
  for (const w of [...PLAIN, ...NAMING, ...FORGET, ...TOPIC.dispute, ...TOPIC.marriages, ...TOPIC.check, ...TOPIC.adult, ...set('आउर नइखी मुदा जे सँ से तऽ ई ओ हमहूं कि मगर उमेर उमिर कम करीब लगभग शायद अंदाज hi •••• आधार aadhaar aadhar adhaar adhar नंबर नम्बर number bank बैंक account कार्ड card पराया पराई')]) W.STOP.add(w);

  const LEFT = / (और|अउर|आउर|आओर|बाकी|बचा|बचे|बची|छूट|छूटा|छूटे|छूटी|रह गया|रह गए|रह गई|more|another|left|remaining|missing|missed) /, NO_ELSE = / (और|अउर|आउर|आओर) (कोई |केहू |कियो |कुछ )?(नहीं|नही|ना|नइखे|नै|न) | (no|nobody|no one|nothing|not) (any )?(more|else) /g;
  const TITLE = /^(मोहम्मद|मुहम्मद|मो|अब्दुल|शेख|सैयद|सय्यद|mohammad|mohammed|mohd|md|abdul|sheikh|shaikh|syed)$/, call = (n) => { const w = W.split(n || ''); return W.latin(w.length > 1 && TITLE.test(w[0]) ? w[1] : w[0]).toLowerCase(); }; // गीता देवी is called गीता, मोहम्मद सलीम is called सलीम
  const NO_MORE = /^ ((no|sorry|ok|and|that s|there|they|he|she|we|i|are|is|was|were|had|have) )*no more( (children|child|kids?|sons?|daughters?|brothers?|sisters?|boys?|girls?|names?|others?|only|just|than|\d+|one|two|three|four|five|six|seven|eight|nine|ten|this|these|that|are|is|were|was|there|left|sir|madam))* $/; // nobody else, not "she is no more"
  const known = (t) => W.numbers(t).length > 0;
  const only = (text, ...sets) => W.split(text).every((t) => sets.some((s) => s && s.has(t)) || known(t));
  const mentions = (nm, s) => W.split(nm).some((w) => s.some((t) => t === w || (t.startsWith(w) && t.length - w.length < 3)));
  const YES1 = / (हां|हं|yes|yeah|yep) /; // said in so many words, not just "है"
  // "No… yes" is a change of mind. "हाँ, कोई झगड़ा नहीं" is simply a no.
  const flips = (s) => { const n = s.search(W.NO), y = s.search(YES1); return n >= 0 && y > n; };

  const turns = (s) => { const n = s.search(W.NO), b = s.slice(Math.max(n, 0)).search(/ (पर|लेकिन|मगर|मुदा|बाकिर|but|though|however) /); return b >= 0; };
  const mixed = (text, topic) => {
    const part = String(text).normalize('NFC').split(/[,।;.]|\s(?:और|and|aur)\s/).filter((x) => x.trim()), no = part.filter((x) => W.NO.test(W.line(x)));
    return no.length > 0 && part.some((x) => !W.NO.test(W.line(x)) && !/ (एक ही|एके|बस|सिर्फ|केवल|यही|only|just|once|सही|ठीक|fine|right|correct|living|alive|जिंदा|जीवित) /.test(W.line(x)) && W.split(x).some((w) => topic && topic.has(w) && !PLAIN.has(w)));
  };
  // Someone else on the tree is named: "महेश का चार है", "गीता तो पैंतीस की है".
  const someoneElse = (c, ids, t) => VV.live(c).some((p) => !ids.includes(p.id) && ((p.name && mentions(p.name.split(' ')[0], t)) || (p.latin && mentions(p.latin.split(' ')[0], t))));

  // An elder may be a step behind, or ahead: a woman's name for the father, "पत्नी का नाम जानकी देवी" when the father is asked for, a man's name for a daughter.
  function wrongOne(q, p, all, s, text) {
    const father = q.ask === 'father', mate = q.kind === 'spouse' && p ? { m: 'f', f: 'm' }[p.sex] : null, want = father ? 'm' : mate || (q.kind === 'daughters' || q.ask === 'daughterName' ? 'f' : null);
    if (want && all.some((x) => (x.sex ? q.kind !== 'daughters' && x.sex !== want : { m: 'f', f: 'm' }[W.sexGuess(x.name)] === want))) return true;
    if (father && (/ (पत्नी|बीवी|घरवाली|मेहरारू|बेटा|बेटी|भाई|बहन|बहिन|मां|अम्मा|wife|son|daughter|brother|sister|mother) /.test(s) || W.numbers(all.reduce((z, x) => z.replace(x.name, ' '), text)).some((x) => x.n > 1))) return true;
    return q.kind === 'spouse' && / (पिता|पिताजी|बाप|ससुर|बेटी|बहन|बहिन|father|daughter|sister|son) /.test(s);
  }
  // Names are safe when every other word is a kin word or the like, and each name stands together in one piece.
  function cleanNames(text, ps) {
    if (!ps.length || ps.loose || ps.some((p) => p.name.split(' ').length > 3) || FIXED.test(W.line(text))) return false;
    const names = new Set(ps.flatMap((p) => W.split(p.name))), t = W.split(text), said = ' ' + String(text).normalize('NFC').replace(/[।,.!?;:"“”'‘’()\-–—/]/g, ' ').split(/\s+/).join(' ').toLowerCase() + ' ';
    if (!t.every((w) => names.has(w) || NAMING.has(w) || known(w))) return false;
    if (!ps.every((p) => said.includes(' ' + p.name.toLowerCase() + ' '))) return false;
    const capital = ps.every((p) => /^[A-Z]/.test(p.name) && String(text).includes(p.name)), nm = ps[0].name.toLowerCase();
    const marked = ps.length === 1 && new RegExp(` (नाम|नांव|नाँव|naam|nam|name|named|called)( था| थी| है| is| was| hai| tha| thi)?[ ]${nm.replace(/[.*+?^${}()|[\]\\]/g, '')} | ${nm.replace(/[.*+?^${}()|[\]\\]/g, '')} (नाम|नांव|नाँव|naam|nam|name) `).test(said); // "नाम रेखा है", "रेखा नाम है"
    return capital || marked ? t.length <= 12 : t.length <= 6 + (ps.length > 1 ? 2 : 1) * ps.length && names.size <= 2 * ps.length;
  }

  // Returns {val, sure}, or one of {skip} {again} {shares} {leave} {known}, or null when it can't tell.
  function parse(c, q, text) {
    if (/^(name|child|spouse|choice)$/.test(q.kind)) text = uncall(text);
    const s = W.line(text), t = W.split(text), p = VV.get(c, q.about), v = (val, ok) => (val == null ? null : { val, sure: !!ok });
    if (!t.length) return null;
    if (AGAIN.test(s) || GO_ON.test(s)) return { again: true };
    const unnamed = /नाम (ही |भी |तो |कुछ |कोई )*(नहीं|नही|ना|न|नइखे) (रख|पडा|हुआ|दिया|था)|नाम (ही |भी |तो )*(रखा|पडा|रखाया) (ही |भी |तो )*(नहीं|नही|ना|न) |नाम (रखने|रखाने|पडने) (से |के )?पहले |नामकरण (भी |तो |ही )*(नहीं|नही|से पहले)|बिना नाम | (no name|never named|not named|unnamed|not given a name|did not have a name|didn t have a name) /.test(s), leave = LEAVE.test(s) && !unnamed;
    if (unnamed && p && (q.kind === 'name' || q.ask === 'daughterName')) return { skip: true, sure: true, unnamed: true }; // never named: on the tree without a name
    if ((SHARES.test(s) || (SHARES2.test(s) && !(q.ask === 'dispute' || q.ask === 'will'))) && !(leave && !/ (कितना|कितनी|कितने|क्या|how|what|who) /.test(s))) return { shares: true };
    const topic = TOPIC[q.ask] || TOPIC[/^(family|married)/.test(q.ask) ? 'family' : q.kind === 'daughters' ? 'daughters' : q.kind === 'child' ? 'child' : q.kind === 'check' ? 'check' : ''], framed = only(text, PLAIN, topic) && !flips(s) && !turns(s) && !mixed(text, topic);
    if (leave && q.kind !== 'child' && q.kind !== 'daughters') return { leave: true, sure: t.length <= 8 };
    if (q.ask === 'clash') { // "which year is wrong?" An answer that says which one is right could be heard either way, so it is asked again
      if (DONT_KNOW.test(s)) return v('unsure', true);
      const e = c.events.find((x) => x.id === q.event), n = W.numbers(text).map((x) => x.n), paper = /कागज|दस्तावेज| paper | deed | document /.test(s) || !!(e && n.includes(e.year)), died = /देहांत|मौत|मृत्यु|गुजर| death | died /.test(s) || n.includes(p.died);
      const bad = / (गलत|गलती|wrong) /.test(s), told = n.length > 0 && t.some((w) => /^(कागज|दस्तावेज|देहांत|मौत|मृत्यु|गुजर\S*|मरे|लिखा|paper|deed|document|death|died)$/.test(w));
      return paper === died || / (ठीक|सही|right|correct|fine) /.test(s) || W.NO.test(s) || (!bad && (told || t.length > 4)) ? null : v(paper ? 'paper' : 'died', t.length <= 8);
    }
    if ((q.kind === 'child' || q.kind === 'daughters') && NO_MORE.test(s) && !/ (he|she|it|they|who) (is|are|was|were|s) no more /.test(s)) return v(q.kind === 'child' ? { none: true } : { yes: false }, true);
    if (q.kind === 'spouse' && / (कुंवारा|कुंवारे|कुंवारी|कुंआरा|कुंआरे|अविवाहित|ब्रह्मचारी|bachelor|unmarried|single|spinster) /.test(s)) return v({ none: true }, t.length <= 6);
    if (q.kind === 'year') { const r = aYear(text, s, t, v); if (r && r.sure && someoneElse(c, [q.about], t)) r.sure = false; return r; }

    const clean = leave ? text.replace(/(का |की )?नाम.*$|(उसका|उसकी|उनका).*$|\b(but|don'?t|do not|no need).*$/i, '') : text;
    const several = q.kind === 'daughters' || (q.kind === 'child' && q.ask !== 'daughterName'), cl = p && c.claims[p.id]; // these questions can bring many names at once
    let all = several ? W.children(clean, q.kind === 'child' && cl ? cl.n - VV.counted(c, p.id).length : null, p.name) : /^(name|child|spouse)$/.test(q.kind) ? W.people(q.kind === 'spouse' ? clean.replace(/(^|\s)(दूसरी|दूसरा|second)(?=\s)/gi, ', $2') : clean) : []; // "पहली लक्ष्मी दूसरी पार्वती" is two people
    if (q.kind === 'spouse' && p && all.length === 1) {
      const many = W.numbers(text).some((x) => x.n > 1 && x.n < 5 && !/^(साल|बरस|महीने|दिन|years?|months?|days?)$/.test(x.next));
      if (many || (s.match(ENDS) || []).length > 1 || new RegExp(ENDS.source + ' \\S').test(W.line(all[0].name))) {
        const two = W.children(clean.replace(/(^|\s)(पत्नी|पत्नियाँ|पत्नियां|घरवाली|मेहरारू|बीवी|wife|wives)(?=\s|$)/gi, ' '), many ? 2 : null, p.name);
        if (two.length > 1) all = two.map((x) => Object.assign(x, { sex: null })); else if (many) all.loose = true;
      }
    }
    if (leave && !all.length) all = several ? W.children(text, null, p.name) : /^(name|child|spouse)$/.test(q.kind) ? W.people(text) : all; // "उसका नाम मत लिखिए, मीना"
    // "नाम भूल गए थे, रेखा" is an answer after all, so a name beside a "don't know" is checked, not skipped.
    if (q.kind === 'daughters' && !all.length && DONT_KNOW.test(s) && / (एक और|और थी|एक थी|एक बेटी|थी|one more|another|there was|was one) /.test(s)) return v({ yes: true, people: [] }, only(text, PLAIN, topic, FORGET));
    if (!leave && !all.length && YES1.test(s) && DONT_KNOW.test(s) && (q.kind === 'daughters' || q.kind === 'yesno') && (/ (नाम|नांव|name) /.test(s) || !only(s.slice(0, s.search(DONT_KNOW)), PLAIN, FORGET))) return v(q.kind === 'daughters' ? { yes: true, people: [] } : true, false); // "yes, I forgot her name" is asked about; "yeah, I don't know" is a don't know
    if (!leave && DONT_KNOW.test(s)) return !all.length || all[0].name.split(' ').length > 3 ? { skip: true, sure: only(text, PLAIN, FORGET, topic) && !W.numbers(text).length } : v(q.kind === 'child' ? { people: all } : q.kind === 'daughters' ? { yes: true, people: all } : all[0], false);
    const kin = p ? [...VV.kids(c, p.id), ...VV.spouses(c, p.id)] : [], is = (k, x) => W.same(k.name, x.name) || W.same(k.latin, x.name) || (k.latin && W.same(k.latin, W.latin(x.name))) || (p && k.name && k.parents.includes(p.id) && (W.split(k.name).length === 1 || W.split(x.name).length === 1) && call(k.name) === call(x.name));
    const ps = all.filter((x) => !kin.some((k) => is(k, x))), elsewhere = ps.some((x) => VV.live(c).some((k) => !kin.includes(k) && is(k, x))), named = cleanNames(clean, all) && !elsewhere && all.every((x) => W.isName(x.name)) && !wrongOne(q, p, all, s, text), y = W.yesNo(text);

    switch (q.kind) {
      case 'name': return all.length ? v(all[0], named && all.length === 1 && !(p && p.age != null && W.numbers(text).some((x) => x.n > 1 && x.n !== p.age))) : null;
      case 'spouse': if (q.ask === 'otherWife' && !all.length && / (गोद|adopted|adoption|adopt) /.test(s)) return v({ none: true }, true);
        if (!all.length && NO_MORE.test(s)) return null; // "no more": no more children, or she is no more?
        const more = p ? all.filter((x) => !VV.spouses(c, p.id).some((k) => VV.sameWho(k, x))) : all;
        if (all.length && !more.length) return named || !ps.length ? { known: all[0].name } : null; // the same wife again is not a second one
        if (!all.length && q.ask !== 'otherWife' && !/ (शादी|विवाह|बियाह|बिआह|ब्याह|married|marry) /.test(s)) {
          if (W.DEAD.test(s) || / अब (नहीं|नही) | (नहीं|नही) (है |हैं )?अब /.test(s)) return / (बच्चा|बच्चे|बेटा|बेटे|बेटी|बेटियां|भाई|बहन|लइका|लइकी|पैदा|जन्म|child|children|kids?|sons?|daughters?) /.test(s) ? null : v({ name: null, status: 'dead' }, W.DEAD.test(s) && t.length <= 8 && !W.numbers(text).length); // "पति नहीं रहे": there was a husband, and he has died
          if (y === false && VV.kids(c, p.id).length) return null; // the father or mother of children: a bare "no" is asked again, not taken as "never married"
        }
        return more.length ? v(more.length > 1 ? { people: more } : more[0], named && more.length === 1) : y === false ? v({ none: true }, UNWED.test(s) && only(text, PLAIN, TOPIC.family)) : null;
      case 'count': { const r = aCount(text, s, t, v); if (r && r.sure && someoneElse(c, [q.about], t)) r.sure = false; return r; }
      case 'child': {
        const gone = W.DEAD.test(s), many = W.numbers(text);
        if (!all.length && !leave && (gone || unnamed)) { // somebody without a name, not a new total. "वो गुज़र गया" is about the child just named, so that is not a new one
          if (NOT_CHILD.test(s)) return null; // "अम्मा तो गुज़र गईं"
          if (!unnamed && !(many.length === 1 && many[0].n <= q.left) && !/ (बच्चा|बच्ची|बच्चे|बेटा|बेटी|भाई|बहन|बहिन|लडका|लडकी|child|baby|son|daughter|brother|sister|दूसर\S*|तीसर\S*|चौथ\S*|पांचव\S*|second|third|fourth|fifth) /.test(s)) return null;
          return v({ people: Array.from({ length: many.length === 1 ? Math.max(1, Math.min(many[0].n, q.left)) : 1 }, () => ({ name: null, sex: W.sex(text), status: gone ? 'dead' : null, unnamed, adult: /बचपन|पैदा|जन्म|जनम|childhood| baby | birth | infant /.test(s) ? false : null })) }, !UNCLE.test(s) || /बचपन|childhood/.test(s));
        }
        if (ps.length) return Object.assign(v({ people: ps, loose: all.loose }, named), leave ? { leave: true } : {});
        if (all.length) return leave ? { leave: true } : named ? { known: all[0].name } : null;
        if (leave) return { leave: true };
        if (q.ask === 'daughterName') return y === false ? v({ none: true }, only(text, PLAIN, TOPIC.daughters)) : null;
        const was = (c.claims[p.id] || {}).n, got = VV.counted(c, p.id).length, ns = W.numbers(text).map((x) => x.n), n = ns.length > 1 && y === false ? ns.filter((x) => x !== was) : ns; // "चार नहीं, तीन"
        if (n.length === 1 && n[0] > 0 && n[0] <= 25) {
          const left = LEFT.test(s.replace(NO_ELSE, ' ')), total = left ? got + n[0] : n[0]; // "एक और था": one more, not one in all
          if (left && total === was) return { more: true };
          if (total !== was) return total < got ? null : v({ n: total }, !left && framed && ns.length === 1 && (ONLY.test(s) || / (कुल|टोटल|total|altogether) /.test(s)));
        }
        return y === false || (ONLY.test(s) && !MORE.test(s)) ? v({ none: true }, framed) : null; // "बस इतने ही हैं"
      }
      case 'daughters': {
        const done = q.ask !== 'daughters0' && ONLY.test(s) && !MORE.test(s), more = done ? false : W.another(clean); // "एक ही थी", "बस यही दो थीं"
        if (ps.length) return Object.assign(v({ yes: true, people: ps, loose: all.loose }, named && more !== false), leave ? { leave: true } : {});
        if (leave) return { leave: true };
        if (all.length) return v({ yes: false }, only(text, PLAIN, TOPIC.daughters, new Set(all.flatMap((x) => W.split(x.name)))));
        if (done) return v({ yes: false }, !YES1.test(s) && only(text, PLAIN, TOPIC.daughters));
        const girl = YES1.test(s) || / (एक|एगो|एकटा|दो|दू|तीन|और|अउर|आउर|बेटी|बेटियां|लइकी|लडकी|बहन|बहिन|दीदी|बिटिया|थी|थीं|रहली|one|two|three|another|more|daughters?|sisters?|girls?) /.test(s), boy = / (भाई|बेटा|बेटे|लइका|लडका|लडके|sons?|brothers?|boys?) /.test(s) || W.numbers(text).some((x) => x.n > 25) || / (ठीक|ठीके|सही|fine|right|correct) /.test(s);
        if (more && !girl) return W.DEAD.test(s) ? v({ yes: true, people: [] }, false) : null; // "सब ठीक है" is not another daughter
        return more == null ? null : v({ yes: more, people: more ? [] : undefined }, !(more && boy) && (framed || (more && only(text, PLAIN, TOPIC.daughters, NAMING))));
      }
      case 'choice': {
        const plainly = s.replace(/ (भाई|भइया|भैया|bhai)(?= )/g, ''); // the listener
        if (q.ask === 'sex' || q.ask === 'ownerSex') return v(W.sex(plainly) || (/ (भाई|bhai) (है|हैं|था|थे|हमारा|मेरा|hai|tha) /.test(s) ? W.sex(text) : null), t.length <= 6 && !FIXED.test(s) && only(text, PLAIN, NAMING, SEXES, new Set(p ? [p.name, p.latin, W.latin(p.name || '')].flatMap((n) => W.split(n || '')) : []))); // "बेटा बताएगा" is not about him
        const words = q.options.map((o) => new Set([...W.split(o.hi), ...W.split(o.en)])), own = (nm) => W.split(nm).filter((w) => !W.STOP.has(w) && words.filter((x) => x.has(w)).length < 2).join(' '); // "देवी" is in both names, so it decides nothing
        const hit = q.options.filter((o) => mentions(own(o.hi), t) || mentions(own(o.en), t)), nth = / (पहली|पहिली|पहिलकी|बडकी|पहले|first) /.test(s) ? 0 : / (दूसरी|दुसरी|दुसरकी|छोटकी|दूसरे|second) /.test(s) ? 1 : -1;
        if (!hit.length && (q.ask === 'mother' || q.ask === 'fatherOf') && q.options[nth]) return v(q.options[nth].v, false); // "पहली पत्नी से": her name is said back
        return hit.length === 1 ? v(hit[0].v, t.length <= 6 && (hit[0].v === 'none' || !W.NO.test(s))) : !hit.length && y === false && q.options.some((o) => o.v === 'none') ? v('none', t.length <= 6) : null;
      }
      case 'group': {
        const calm = String(text).replace(/(कोई |कुछ )?(दिक्कत|परेशानी) (की बात )?नहीं( है)?|नहीं (कोई|कुछ) (दिक्कत|परेशानी)|\bno (problem|issues?|worries)\b( at all)?/gi, ' ').replace(/^[\s,।.]+/, ''); // "no problem, both are fine"
        const r = calm.trim() ? (q.of === 'alive' ? living : adults)(c, q, calm, W.line(calm), W.split(calm), v) : null;
        if (r && someoneElse(c, q.ids, t)) return r.val && r.val.not && !whoIsNamed(c, q, t).length ? null : Object.assign(r, { sure: false }); // the news may be about the other person
        return r;
      }
      case 'check': return aCheck(c, q, text, s, t, v, framed);
      default: {
        if (ABOUT[q.ask] && !ABOUT[q.ask].test(s)) { // a yes here stops the draft and sends people to the officer, so it has to be a plain one
          if (W.DEAD.test(s)) return null; // "तीन थे, एक नहीं रहा" is about somebody, not a no
          if (y !== false && q.ask === 'dispute' && / (ठीक|ठीके|बढिया|शांति|शांत|मिलजुल|fine|good|well|peaceful|peace) /.test(s)) return v(false, false); // "सब ठीक है": no quarrel
          if (y === true) return v(true, only(text, BARE) && !FIXED.test(s) && (YES1.test(s) || t.length <= 2));
        }
        if (q.ask === 'marriages') {
          if (/ (एक ही|एके|सिर्फ एक|केवल एक|बस एक|only one|only once|just one|once) /.test(s) && !/ (गोद|adopted|adopt) /.test(s)) return v(false, framed);
          if (y !== false && / (दो|दूसरी|दुबारा|दोबारा|गोद|two|twice|second|adopted) /.test(s)) return v(true, framed);
        }
        if (topic === TOPIC.family && y == null && (W.sex(text) || W.numbers(text).length)) return W.numbers(text).some((x) => x.n > 25) ? null : v(true, framed);
        if (topic === TOPIC.family && y === false && MATE.test(s) && KIDS.test(s) && !TOGETHER.test(s) && !UNWED.test(s) && t.filter((w) => /^(नहीं|नही|नाहीं|नै|नइखे|न|ना|no|not|never)$/.test(w)).length === 1) return v(true, true); // one of the two is a yes
        const said = /^ (हां|हं|yes|yeah|yep) /.test(s) && !W.NO.test(s) && !FIXED.test(s) && !CHAT.test(s) && t.length <= 8 && (!ABOUT[q.ask] || ABOUT[q.ask].test(s)); // a will or a quarrel sends people to the officer, so a yes with other words in it has to be about that
        return v(y, said || (framed && (y === false || YES1.test(s) || t.length <= 5)));
      }
    }
  }

  function aYear(text, s, t, v) {
    const val = W.year(text, VV.thisYear), forget = DONT_KNOW.test(s);
    if (!val) return forget ? { skip: true, sure: only(text, PLAIN, FORGET) && !W.numbers(text).length } : null;
    const nums = W.numbers(text), years = new Set(nums.filter((x) => x.n >= 1850 && x.n <= VV.thisYear).map((x) => x.n));
    const other = / (अगले|अगला|उसके बाद|बाद में|से पहले|पहिने|next year|year after|year before|before that|after that) /.test(s) || (years.size > 1 && !/ (या|or) /.test(s)) || (!years.size && nums.filter((x) => x.n > 1).length > 1 && !/ (या|or) /.test(s) && nums[1].at - nums[0].end > 1);
    return v(forget || val.than ? { year: val.year, about: true } : val, !other && !val.than && !FIXED.test(s) && t.length <= 14);
  }

  function aCount(text, s, t, v) {
    const val = W.count(text), nums = W.numbers(text), kid = /^(बेटा|बेटे|बेटी|बेटियां|बच्चे|बच्चा|लडका|लडके|लडकी|लडकियां|लइका|लइकी|धिया|संतान|sons?|daughters?|children|kids?|boys?|girls?)$/;
    if (!val || val.n > 25) return DONT_KNOW.test(s) ? { skip: true, sure: only(text, PLAIN, FORGET) } : null;
    if (DONT_KNOW.test(s) || FIXED.test(s) || flips(s) || (W.DEAD.test(s) && nums.length > 1)) return v(val, false); // are the dead among them? Say the total back
    if (!nums.length) return v(val, only(text, PLAIN, TOPIC.family, TOPIC.child));
    if (/ (साल|बरस|बरिस|years?|minute|मिनट|महीना|months?) /.test(s)) return v(val, false);
    if (nums.length === 3 && val.daughters != null && val.n === nums[0].n && nums[0].n === nums[1].n + nums[2].n) return v({ n: nums[0].n, daughters: val.daughters }, t.length <= 14); // "four, two sons and two daughters"
    const loose = nums.filter((x) => !kid.test(x.next) && !(/^(ही|तो|only|भी|छोटे|छोटी|small|little)$/.test(x.next) && kid.test(x.after))); // a number that does not say what it counts
    return v(val, loose.length === 0 ? t.length <= 12 : (nums.length === 1 || (nums.length === 2 && loose.length === 1 && loose[0] === nums[0] && val.n === nums[0].n && val.daughters != null)) && only(text, PLAIN, TOPIC.child, TOPIC.family));
  }

  // "हाँ, सब हैं", "रेखा नहीं रही", "सब हैं, पर रेखा नहीं"
  // Speech has no commas. In "फूलमती और दिनेश नहीं रहे" the news is about both; in "सीता गुजर गई मोहन और रेखा हैं" the next name starts a new sentence.
  const NEWS = (l) => W.DEAD.test(l) || W.NO.test(l) || W.ALIVE.test(l) || / (है|हैं|बा|बाडे|बाडी|बाडन|छथि|अछि|ठीक|ठीके|fine|well|there|okay) /.test(l), NEXT = /^(और|आ|पर|लेकिन|मगर|मुदा|बाकिर|बाकी|सब|सभी|सबे|दोनों|and|but|rest|others?|all|both)$/;
  function sentences(c, text) {
    const names = new Set(VV.live(c).flatMap((p) => [p.name, p.latin, W.latin(p.name || '')].flatMap((n) => W.split(n || '')))), out = [];
    for (const w of W.split(text)) { const now = out[out.length - 1]; if (!now || /^(बाकी|rest|others?)$/.test(w) || ((names.has(w) || NEXT.test(w)) && NEWS(' ' + now.join(' ') + ' '))) out.push([w]); else now.push(w); }
    return out.map((x) => x.join(' '));
  }
  // A word that two of them share, a surname or देवी, names nobody by itself: "अनिल सिंह नहीं रहे" is not about सुनील सिंह.
  function whoIsNamed(c, q, t) {
    const ways = q.ids.map((id) => { const p = VV.get(c, id); return [p.name, p.latin, W.latin(p.name || '')].filter(Boolean).map((n) => W.split(n)); });
    const exact = new Set(ways.flat(2)), said = (w) => t.some((x) => x === w || (!exact.has(x) && x.startsWith(w) && x.length - w.length < 3)), shared = (w, i) => ways.some((z, j) => j !== i && z.flat().includes(w));
    return q.ids.filter((_, i) => ways[i].some((n) => n.some((w) => said(w) && !shared(w, i)) || (n.length && n.every(said))));
  }
  const names = (c, q) => new Set(q.ids.flatMap((id) => { const p = VV.get(c, id); return [...W.split(p.name || ''), ...W.split(p.latin || ''), ...W.split(W.latin(p.name || ''))]; }));
  const EVERYONE = / (दोनों|दुनू|दूनो|दुनो|सब|सभी|both|all) (लोग |जन |अब |ही |का |के |of them |are |have |were )*(गुजर|नहीं रह|नही रह|देहांत|निधन|स्वर्गवास|मर |चल बस|died|dead|expired|passed|no more)/, SOME = / (बाकी|सिर्फ|केवल|बस|अलावा|सिवा|others?|rest|except|but|only) /;
  const HOME = / (यहां|यहीं|इहां|एहिजा|घर|घरे|गांव|बाहर|here|home|live|lives|stay|stays|रहता|रहती|रहते|रहेला|रहेली|रह रहा|रह रही|रह रहे) /, WITH = / (साथ|पास|बीच|with) /; // "मीना यहाँ नहीं रहती": living, somewhere else. "अब साथ नहीं हैं" can mean either, so it is asked
  // "सुरेश की माँ नहीं रहीं" is about his mother, "मीना के पति गुज़र गए" about nobody on this list. Neither is about the person named.
  const OF = / (का|की|के|उसका|उसकी|उसके|उनका|उनकी|उनके|इनका|इनकी|इनके|ओकर|ओकरा|उनकर|his|her|their|s) (पति|पत्नी|बीवी|घरवाली|घरवाला|मेहरारू|मरद|मां|अम्मा|अम्मी|माई|माता|माताजी|मम्मी|पिता|पिताजी|बाबूजी|पापा|बेटा|बेटे|बेटी|बच्चा|बच्चे|भाई|भइया|बहन|बहिन|सास|ससुर|दामाद|बहू|देवर|ननद|नाती|पोता|husband|wife|mother|mom|father|dad|son|sons|daughter|daughters|child|children|kids|brother|sister|in law|uncle|aunt) /;
  function whose(c, q, id, l) { // which of the people asked about that relative is
    const of = / (मां|अम्मा|अम्मी|माई|माता|माताजी|मम्मी|mother|mom|पिता|पिताजी|बाबूजी|पापा|father|dad) /.test(l) ? VV.get(c, id).parents : / (पति|पत्नी|बीवी|घरवाली|घरवाला|मेहरारू|मरद|husband|wife) /.test(l) ? VV.spouses(c, id).map((x) => x.id) : / (बेटा|बेटे|बेटी|बच्चा|बच्चे|son|sons|daughter|daughters|child|children|kids) /.test(l) ? VV.kids(c, id).map((x) => x.id) : null;
    return of && of.filter((x) => q.ids.includes(x));
  }
  function living(c, q, text, s, t, v) {
    const gone = new Set(), fine = new Set(), one = q.ids.length === 1, several = new Set(W.numbers(text).filter((x) => x.n >= 1850 && x.n <= VV.thisYear).map((x) => x.n)).size > 1, said = W.year(text, VV.thisYear), when = several || (said && said.than) ? null : said;
    const known = names(c, q);
    let last = [], apart = false, bad = false, each = false, sure = !FIXED.test(s) && !DONT_KNOW.test(s) && !several;
    for (const seg of sentences(c, text)) {
      const u = W.split(seg), l = W.line(seg);
      if (!u.length) continue;
      const here = whoIsNamed(c, q, u), about = here.length ? here : last, dead = W.DEAD.test(l), no = W.NO.test(l), left = !dead && / चल गइल/.test(l);
      if (here.length) last = here;
      // Bhojpuri "चल गइल" is passed away, or gone to Delhi: with a place or a reason beside it, gone somewhere
      const away = !dead && ((no && HOME.test(l)) || (left && u.some((w) => !known.has(w) && !W.STOP.has(w) && w !== 'चल' && !/^गइल/.test(w))));
      if (away || left || (no && !dead && WITH.test(l))) sure = false;
      if (away) { apart = true; about.forEach((id) => fine.add(id)); continue; }
      if ((dead || no || left) && here.length && OF.test(l)) {
        const them = here.length === 1 ? whose(c, q, here[0], l) : null; sure = false;
        if (them && them.length === 1) { bad = true; gone.add(them[0]); fine.add(here[0]); } else if (them && !them.length) { apart = true; fine.add(here[0]); } else bad = each = true;
        continue;
      }
      if ((dead || no) && RELATIVE.test(l)) sure = false;
      if (dead || no || left) { bad = true; about.forEach((id) => gone.add(id)); if ((!dead && u.length > 4) || (here.length > 1 && / (ठीक|there|well|fine|living|alive|जीवित) /.test(l))) sure = false; } // good and bad news in one breath
      else if (here.length && (W.ALIVE.test(l) || W.YES.test(l) || / (ठीक|there|well|fine|here) /.test(l))) here.forEach((id) => fine.add(id));
    }
    if (each) return v({ no: true }, false);
    if (apart && !bad) return v({ all: true }, false); // "सब हैं पर मीना यहाँ नहीं रहती"
    if (one && bad && !gone.size && !W.DEAD.test(s) && !W.NO.test(s)) return v({ not: q.ids, when }, false); // "चल गइली"
    const named = whoIsNamed(c, q, t), rest = q.ids.filter((id) => !named.includes(id));
    if (named.length && rest.length && !bad && / (सिर्फ|केवल|बस|खाली|only|just) /.test(s) && !/ (सब|सभी|all|everyone|everybody) /.test(s) && only(text, PLAIN, TOPIC.alive, known, LEFT_ALIVE)) return v({ not: rest, when: null }, false); // "बस मीना ही है": the others have died
    if (named.length === 2 && gone.size && / (दोनों|दुनू|दूनो|दुनो|both) /.test(s) && !/ (सब|सभी|all) /.test(s)) return v({ not: named, when: null }, false); // "मोहन सोहन दोनों नहीं रहे"
    if (named.length && !one && W.DEAD.test(s) && EVERYONE.test(s)) return v({ no: true }, false); // "सब गुज़र गए, बस गीता है"
    if (named.some((id) => !gone.has(id) && !fine.has(id)) || [...gone].some((id) => fine.has(id))) { if (gone.size && !one) return v({ no: true }, false); sure = false; }
    if (gone.size) return v({ not: [...gone], when: gone.size === 1 && when ? when : null }, sure && gone.size < 2); // more than one death is always said back
    if (!named.length && !one && W.DEAD.test(s)) return EVERYONE.test(s) && !SOME.test(s) && t.length <= 7 ? v({ not: q.ids, when: null }, sure && !RELATIVE.test(s)) : v({ no: true }, false);
    if (W.DEAD.test(s) || W.NO.test(s)) return one ? v({ not: q.ids, when }, sure && (W.DEAD.test(s) ? !RELATIVE.test(s) : only(text, PLAIN, TOPIC.alive))) : v({ no: true }, sure && only(text, PLAIN, TOPIC.alive));
    const good = YES1.test(s) || W.ALIVE.test(s) || / (ठीक|ठीके|well|fine|healthy) /.test(s) || (/ (सब|सभी|सबे|सभ|सारे|दोनों|दुनू|दूनो|all|both) /.test(s) && / (है|हैं|बा|बाडी|छथि|are) /.test(s)) || (t.length <= 3 && W.YES.test(s));
    if (named.length && named.length < q.ids.length) sure = false;
    return good ? v({ all: true }, sure && only(text, PLAIN, TOPIC.alive, names(c, q))) : null;
  }
  // Still a child, in so many words. "छोटा" alone may be the younger brother, so it has to be all that is said, or come after "अभी".
  const MINOR = /नाबालिग| (minor|underage|under age) /, YOUNG = / (अभी|अबहिन|अभिन|एखन|still|just|only) (तो |भी |बहुत |एकदम |a |very |too )*(छोट\S*|बच्च\S*|नन्ह\S*|लइका|small|little|young|kids?|child|children|baby|babies) |^ (नहीं |नही |ना |वो |वह |ये |यह |ऊ |सब |दोनों |तो |बहुत |no |not |he is |she is |they are |he s |she s |they re |very |too )*(छोटा|छोटी|छोटे|बच्चा|बच्ची|बच्चे|small|little|young|a child|a kid|kids|children|a baby)( है| हैं| बा| बाडे| बाडी| छथि| अछि| अभी| still| yet)* $| (एक|दो|कुछ|one|two|some) (तो |is |are |of them is |of them are )?(छोटा है|छोटी है|छोटे हैं|small|minor|नाबालिग)| (स्कूल|कक्षा|क्लास|school|class) /;
  function adults(c, q, text, s, t, v) {
    const one = q.ids.length === 1, a = W.age(text), nums = W.numbers(text), named = whoIsNamed(c, q, t), min = VV.pack.adultAge, n = a ? a.age : nums.length === 1 ? nums[0].n : null;
    const under = (age, ok) => (one || named.length ? v({ not: one ? q.ids : named, age, only: !one && !/ (बाकी|सब|सभी|सारे|दूसरे|rest|others?|all|only|except) /.test(s) }, ok) : v({ no: true }, false)); // only: nothing was said about the others
    const less = / (से (कम|छोटा|छोटी|छोटे|नीचे)|less|under|below|younger) /.test(s), more = / (से (ऊपर|उपर|ज्यादा|ज्यादे|अधिक|बेसी|बडा|बडी|बडे)|above|over|more|older|plus) /.test(s);
    if (nums.length === 1 && less && n <= min) return W.NO.test(s) ? null : under(null, one && t.length <= 8 && !FIXED.test(s)); // "अठारह से कम"
    if (nums.length === 1 && more && n === min && !named.length) return W.NO.test(s) ? (one ? under(null, false) : v({ no: true }, false)) : v({ all: true }, !FIXED.test(s) && (one || only(text, PLAIN, TOPIC.adult))); // the question's own words
    if (MINOR.test(s) || YOUNG.test(s)) return MINOR.test(s) && W.NO.test(s) ? v({ all: true }, false) : under(a && n < min ? n : null, one && !FIXED.test(s) && ((MINOR.test(s) && t.length <= 6) || (a && n < min && t.length <= 8)));
    if (RELATIVE.test(s)) return v({ all: true }, false); // an age or a "no" may belong to the husband or a child
    if (a && one && nums.every((x) => x.n >= min) && !FIXED.test(s) && !/ (अगले|अगला|next|पहले) /.test(s)) return v({ all: true }, true); // "चालीस पैंतालीस की होगी"
    if (a && nums.length === 1) {
      if (n >= min) return one ? v({ all: true }, !/ (अगले|next) /.test(s)) : null;
      return under(n, !FIXED.test(s) && (one || named.length === 1));
    }
    const y = W.yesNo(text), framed = !nums.some((x) => x.n < min) && only(text, PLAIN, TOPIC.adult, names(c, q)) && !flips(s) && !FIXED.test(s);
    if (y === false && / (कोई|कवनो|और|अउर|nobody|none|anyone|else|more) /.test(s)) return null; // "और कोई नहीं" is about something else
    if (y === false) return one ? v({ not: q.ids }, framed && t.length <= 3) : v({ no: true }, framed && t.length <= 3);
    return y ? v({ all: true }, framed && (YES1.test(s) || t.length <= 5) && (!named.length || named.length === q.ids.length)) : null;
  }
  // "महेश नहीं, मुकेश" corrects a name; "सब ठीक है" confirms them all.
  function aCheck(c, q, text, s, t, v, framed) {
    const at = t.findIndex((x) => /^(नहीं|नही|नाहीं|नै|नहि|ना|not|no)$/.test(x)), there = VV.live(c).filter((p) => p.name && t.some((x) => x === W.split(p.name)[0] || x === W.split(p.latin || '-')[0] || x === W.split(W.latin(p.name))[0]));
    const fresh = W.people(text.replace(/नहीं|नही|नाहीं|नै|नहि|ग़लत|गलत|(^|\s)(nahi|nahin|nhi|not|no|wrong|galat)(?=\s|,|$)/gi, ',').split(/([\s,]+)/).map((w) => (there.some((p) => W.same(w, p.name.split(' ')[0]) || W.same(w, (p.latin || '').split(' ')[0]) || W.same(w, W.latin(p.name).split(' ')[0])) ? ',' : w)).join('')).filter((x) => !VV.live(c).some((p) => W.same(p.name, x.name) || W.same(p.latin, x.name)));
    if (fresh.length && !there.length && / (छूट|छूटा|छूटी|छूटल|छुट|रह गया|रह गई|रह गए|एक और|और (था|थी|थे|है|हैं)|भी (था|थी|थे|है|हैं)|जोडना|जोडिए|जोड|नहीं (आया|आई|लिखा|लिखी|लिया)|one more|another|also|missing|missed|left out|forgot|forgotten|add) /.test(s)) return v({ add: fresh }, false); // "एक भाई और था दिनेश": left out, not a wrong name
    if (there.length === 1 && fresh.length === 1 && (at >= 0 || / (गलत|wrong) /.test(s))) return v({ rename: [{ id: there[0].id, name: fresh[0].name }] }, t.length <= 7 && fresh[0].name.split(' ').length <= 2);
    if (q.ask === 'fixName' && fresh.length === 1 && there.length < 2) { // "say the right one": take it for the name it sounds most like, and ask
      const said = W.people(text)[0], to = there[0] && said && / /.test(said.name) && W.split(said.name)[0] === W.split(there[0].name)[0] ? said.name : fresh[0].name; // "लक्ष्मी देवी" for लक्ष्मी
      const far = (p) => W.distance(W.latin(p.name).toLowerCase(), W.latin(to).toLowerCase()), near = there[0] || VV.live(c).filter((p) => p.name).sort((a, b) => far(a) - far(b))[0];
      if (near) return v({ rename: [{ id: near.id, name: to }] }, false);
    }
    if (there.length || fresh.length) return v(false, false);
    const y = W.allRight(text);
    return v(y, y ? framed : !framed && t.length > 2 && !/गलत|wrong|mistake/.test(s) ? false : !/ (right|correct|fine|good|perfect|सही|ठीक) /.test(s) || / (not|नहीं|नही) (right|correct|सही|ठीक) |(सही|ठीक) (नहीं|नही) /.test(s)); // a wrong "no" only leads to "which name?"
  }

  // What was understood, said back as a question. Used when the reader is unsure and there is no AI to ask.
  function echo(c, q, val) {
    const E = VV.pack.echo, two = (k, f) => VV.both(E[k], f || {}), who = (ids) => (l) => ({ list: VV.list(c, ids.map((id) => VV.get(c, id)).filter(Boolean), l) });
    const gone = new Set((val && val.people ? val.people : val && val.name ? [val] : []).filter((x) => x.name && x.status === 'dead').map((x) => x.name)), late = (n, l) => (gone.has(n) ? (l === 'en' ? 'the late ' : 'स्वर्गीय ') : '') + (l === 'en' ? W.latin(n) : n); // if a death is going to be written down, it is said back too
    const names = (val && val.people ? val.people : val && val.name ? [val] : []).map((x) => x.name).filter(Boolean);
    if (names.length === 1 && val.loose && / /.test(names[0])) return two('oneName', (l) => ({ name: l === 'en' ? W.latin(names[0]) : names[0] }));
    if (q.kind === 'spouse' && names.length > 1) return two('wives', (l) => ({ list: names.map((n) => (l === 'en' ? W.latin(n) : n)).join(l === 'en' ? ' and ' : ' और ') }));
    const role = names.length === 1 ? { father: 'fatherIs', wife: 'wifeIs', husband: 'husbandIs' }[q.ask] : null; // whose name it is, in case the elder was still answering the question before
    if (role) return two(role, (l) => ({ of: VV.who(c, VV.get(c, q.about), l), list: late(names[0], l) }));
    if (names.length === 1 && (q.kind === 'daughters' || q.ask === 'daughterName') && !(val.people || [val])[0].sex) return two('daughterIs', (l) => ({ list: late(names[0], l) }));
    if (names.length) return two(names.length > 1 ? 'names2' : 'names', (l) => ({ list: names.map((n) => late(n, l)).join(', ') }));
    if (val && val.add) return two('add', (l) => ({ name: VV.who(c, VV.get(c, c.owner), l), list: val.add.map((x) => (l === 'en' ? W.latin(x.name) : x.name)).join(', ') }));
    if (val && val.rename) return two('rename', (l) => ({ from: VV.label(c, VV.get(c, val.rename[0].id), l), to: l === 'en' ? W.latin(val.rename[0].name) : val.rename[0].name }));
    switch (q.kind) {
      case 'year': return two(val.about ? 'yearAbout' : 'year', { year: val.year });
      case 'count': return two(!val.n ? 'count0' : val.n === 1 ? (val.daughters ? 'oneGirl' : 'count1') : !val.daughters ? 'count' : val.daughters >= val.n ? 'allGirls' : val.daughters === 1 ? 'countGirls1' : 'countGirls', (l) => ({ n: W.num(val.n, l), d: W.num(val.daughters, l) }));
      case 'child': return val.people ? two(val.people.some((x) => x.status === 'dead') ? 'nameless' : 'nameless2') : val.none ? two('nobody') : val.n ? two('total', (l) => ({ n: W.num(val.n, l) })) : null;
      case 'spouse': return val.status === 'dead' ? two('died', (l) => ({ list: VV.who(c, VV.get(c, q.about), l) + (l === 'en' ? { wife: "'s wife", husband: "'s husband" }[q.ask] || "'s husband or wife" : { wife: ' की पत्नी', husband: ' के पति' }[q.ask] || ' के पति या पत्नी') })) : two(q.ask === 'otherWife' ? 'nobody' : 'unmarried');
      case 'daughters': return two(val.yes ? 'oneMore' : 'noMore');
      case 'group': return val.no ? null : q.of === 'alive' ? (val.all ? two('living', who(q.ids)) : two('died', who(val.not))) : val.all ? two('grown', who(q.ids)) : two('young', who(val.not));
      case 'choice': { const o = q.options.find((x) => x.v === val); return o ? two(q.ask === 'clash' && val !== 'unsure' ? 'wrong' : 'choice', (l) => ({ answer: o[l] })) : null; }
      default: return typeof val === 'boolean' ? two(val ? 'yes' : 'no') : null;
    }
  }

  Object.assign(VV, { parse, echo });
})(typeof globalThis !== 'undefined' ? globalThis : this);
