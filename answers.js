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
  const SHARES = /हिस्स|बखरा|हिस्सेदार|(कितना|कितनी|कितने|क्या|केतना|कतेक) (जमीन |खेत |कट्ठा |बीघा |धुर |एकड |पैसा |रुपया )?(मिल|भेट|आएग|बनेग|बनता|पडेग)|(किसको|किसे|हमको|हमें|मुझे|मुझको|उसको|उनको|हमरा|हमरा के|बहन को|बेटी को) (क्या(?! (पता|मालूम|मालुम|जान|याद|कर|कह|बोल|लिख|हो|हु))|कितना|कितनी|केतना|भी मिल|कुछ मिल|मिल(?!ाक))|हक (कितना|कितनी|बनता|मिल)|(मेरा|मेरे|मेरी|हमारा|हमरा|हमार|अपना|बराबर|पूरा|भी|का|के|को|पर|कोई|कुछ|क्या) हक (है|होगा)|(मेरा|हमारा|उसका|किसका|बहन का) (कितना|क्या|भी) (हक|बनता|होगा)|(आधा|बराबर) (आधा )?(मिल|बंट|होगा)|(जमीन|खेत) (भी |तो )?(मिल|देना पड|देनी पड|देंगे)|(बंटवारा|बटवारा) (कैसे|कितना|कब|होगा|करेंगे|किस)|कैसे (बंट|बांट)| shares? | how much | (my|our|her|his|their|equal) (portion|percentage|part of the land) | who (gets|will get|inherits|will inherit) | (will|do|does|can|should) (i|we|she|he|they|my sister|the sisters) (also |even )?(get|inherit|receive) | what (will|do|would) (i|we|she|he|they) (get|inherit|receive) | (divided?|division|split) (between|among|equally|of) /;
  const SHARES2 = / (अधिकार|आधा|आधी|चौथाई|तिहाई) | (सबको|सबका|क्या) बराबर (?!हैं)| बराबर (बट|बंट|मिल)| (बंटवारा|बटवारा) (?!वाला|वाली|पत्र|नहीं|नही|हो|हुआ|हुवा|हुई|कर|किय|भइल|भेल|के |से |पहले|था |में )| (जमीन|खेत) (अब |का )?(मालिक )?(किसका|किसकी|किसके|किसको|कौन)| (मालिक|वारिस) (अब )?कौन | (किसका|मेरा|मेरे|उसका|बहन का) कितना | (कितना|कितने|कितनी|केतना|कै) (कट्ठ|कठ्ठ|बीघ|डिसमिल|धुर|एकड)| कितना पा| (मेरा|हमारा) (भाग|अंश) | (बहन|बेटी|बहनों|बेटियों) को (कुछ |भी )?(देना|देनी) | (बटेग|बंटेग)| (rights|entitled|inherit\S*|heirs?|percent\S*|divided?|equally) | (is it|is this|parts?) equal | equal (for|parts?|share) | (have|has|any|a) right (to|on|in|over) | have a right | (half|quarter) (?!brother|sister)| (who|what) (will |is going to )?(owns?|belongs) | how (many|much) (kattha|katha|bigha|acres?|decimal) | (my|which|what) part | (is|be|half|fourth|land) mine | goes to (me|us|him|her|my) | (be|is|we|to|get) split | can (i|we|he|she|my \S+) claim | (have|has) the right (to|on|in|over) | (का|की|के|को) (हक|haq|hak) | को (भी |कुछ |ज्यादा |कम |एक समान )*मिले(ग|ंग)| (अंश|भाग) कितना | कितनी जमीन (होगी|hogi) /;
  const LEAVE = / नाम (मत|नहीं|नही|न|ना|जिन|जनि) (लिख|जोड|डाल|रख|दे)| नाम (हटा|काट|छोड|रहने)| (लिखने|जोडने|डालने|नाम|लिखवाने) (की|के) (कोई |क्या |कवनो )?जरूरत| (मत|जिन|जनि) (लिख|जोड|डाल)| (नहीं|नही|ना) (लिखवा|लिखना|लिखिए|लिखो|जोडना|जोडिए)| (don t|dont|do not|no need to|needn t|need not|not|never|shouldn t|should not) (you )?(have to |need to )?(write|add|include|put|list|mention|count) | leave (her|him|them|it|\S+) (name )?(out|off) | without (her|his|their) name | (remove|delete|cut|drop|skip) (her|his|their|\S+ s) name | keep (her|him|them|\S+) (out|off) | (लिखना|लिखवाना|लिखाना|जोडना|डालना|गिनना) (तो |ही |भी )?(नहीं|नही|मत)(?! (आत|जान))| (नहीं|नही|ना) लिखते | (उसको|उनको|उसे|उन्हें|बहन को|बेटी को|दीदी को|बुआ को) (छोड|हटा|निकाल|मत गिन|शामिल मत)| (remove|exclude|delete|leave out) (her|him|them|his|my|the|this) /;
  const DONT_KNOW = / (पता|मालूम|याद|ध्यान|इयाद|मोन|खियाल) (में |तो |ही |कुछ |भी )?(नहीं|नही|नइखे|नै|नहि|ना)| अज्ञात | नामालूम | ज्ञात (नहीं|नही) | god knows | (नहीं|नही|नइखे|नै|नहि|ना) (पता|मालूम|याद|इयाद|मोन|बुझल)| भूल ग| भुला ग| बिसरि ग| क्या पता| का पता| कौन जाने| छोडिए| छोड दो| छोड दीजिए| छोडो| रहने दीजिए| आगे बढ| अगला सवाल| (don t|dont|do not|didn t|can t|cannot|can not|couldn t) (really |exactly )?(know|remember|recall|say) | not (sure|known) | no (idea|clue) | (i )?forg(e|o)t | forgotten | who knows | skip | next question | unknown | (नहीं|नही|नइखे|नै|नहि|ना|न) (जानता|जानती|जानते|जानत|जानीं|जनता|janta|janti|jante|jaanta|jaante) | (जानता|जानती|जानते) (नहीं|नही|ना) | (मुझे|मुझको|हमें|हमको|हमरा|मैं|हम) क्या (पता|मालूम|मालुम|जानूं|जानें|याद) | (भगवान|राम|ईश्वर|अल्लाह|god) (ही )?(जाने|जानते|जानता|जानें|knows) | (पूछना|देखना|पता करना) (पडेगा|होगा) | (पूछकर|पूछके|देखकर|देखके) (बता|बोल)/;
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
  const MATE = / (विधवा|भाभी|भौजी|widow|पत्नी|घरवाली|मेहरारू|बीवी|पति|घरवाला|शादी|wife|husband|married) /, KIDS = / (औलाद|लइका|लइकी|लडका|लडकी|लडके|बच्ची|बच्चे|बच्चा|संतान|बेटा|बेटे|बेटी|बेटियां|children|child|kids?|sons?|daughters?) /, TOGETHER = / (पत्नी|घरवाली|बीवी|पति|शादी|wife|husband) (और |या |or |and )?(बच्चे|बच्चा|संतान|children|child|kids?) /, UNWED = / शादी (\S+ )?(नहीं|नही|न|ना|नै|नइखे) | (never|not) (got |been |was )?married /;
  const NO_KIDS = / (औलाद|संतान|बच्चे|बच्चा|बच्ची|बेटा|बेटे|बेटी|लइका|लइकी|लडका|लडकी) (\S+ ){0,2}(नहीं|नही|नाहीं|नै|नइखे|न|ना) | (no|any|without) (\S+ )?(children|child|kids?|sons?|daughters?) /, NO_MATE = / (पत्नी|घरवाली|मेहरारू|बीवी|पति|घरवाला|विधवा|भाभी) (\S+ ){0,2}(नहीं|नही|नाहीं|नै|नइखे|न|ना) | (no|any|without) (\S+ )?(wife|husband|widow) /; // "no he was a child" is not "no children"
  const ONLY = / (वही|उहे|ओही|एकमात्र|मात्र|इकलौती|इकलौता|एकलौती|एकलौता|अकेली|यही|यहे|इहे|इतनी|इतने|एतने|एके|एकेटा|एकेगो|दुइए|दुइएटा|अकेली|अकेला) | (एक|दो|तीन|चार|पांच|छह|दोनों) ही | (बस|सिर्फ|केवल|खाली|only|just) /, MORE = / (और|अउर|आउर|आओर|दूसरी|another|more|else) /;
  const FIXED = / नहीं नहीं | नही नही | ना ना | नै नै | अरे नहीं| माफ| सॉरी| sorry | no no | wait | i mean | i meant | rather | मतलब /; // changing their mind halfway

  // ---- words that change nothing -------------------------------------------
  const PLAIN = set(`ओके यस राइट करेक्ट thats थीं हां हं हा जी हंजी अरे तो त ना न नहीं नही नाहीं नाहि नहि नै नइखे नइखी नइखीं नइखें नइखन कोई कवनो कउनो केओ कोनो कुछ किछु ऐसा ऐसी ऐसे अइसन एहन बात कभी कबो कहियो भी ही है हैं हैगा बा बाडे बाडी बाडें बानी अछि छथि छै छनि था थी थे
    रहल रहे रहली रहनि रहथि हो हुई हुआ हुए भइल भेल सब सभी सबे सभ सारे दोनों दुनू दूनो दुनो ठीक ठीके सही सहिये बिल्कुल बिलकुल एकदम पक्का अभी अब लोग यही यहे ये इहे एतने इतने इतनी बस और अउर आउर आओर सिर्फ केवल खाली गो ठो टा बाबू बेटा भैया साहब सर मैडम मैम यार भई ह हऽ हवे हवें हइ हई बाटे बाडन होगी होगा होंगे अपने हमारे यहां
    yes yeah yep ya no nope not nothing never none nobody any anything anyone like that this these those there it is are was were they she he both all of them only just ok okay fine sir beta so far as such at the a and r u ur yaar yar bro dude man madam didn doesn don isn wasn t s didnt also really absolutely totally definitely sure course ofcourse obviously problem issue issues`);
  const TOPIC = {
    dispute: set('झगडा झगड़ा मुकदमा विवाद केस कोर्ट कचहरी लफडा झंझट जमीन खेत पर को लेकर चल रहा चलत चलि हमारे घर में मे परिवार के बीच किसी से का dispute quarrel fight case court problem issue land family between us on over going pending in our'),
    will: set('लिखवाई लिखवाए लिखवाया लिखवाये लिखवले लिखवाना लिखना लिखते जानते बनाया बनवाया छोडा कुछ उस समय वसीयत वसियत विल कागज लिखी लिखा लिखे लिख के कर करके किए किये की छोडी छोडे बनाई बनाए बनवाई बनवाए की का बाबूजी पिताजी दादाजी उन्होंने ने गए गये हमारे will paper wrote written write left leave made make he father did my our papa ever'),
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
  const NAMING = set(`भाभी भाभीजी भौजी भउजी भौजाई बाबा आजी ईया इया परदादा परदादाजी परदादी जीजाजी पाहुन bhabhi bhabhiji baba जगह instead known रखा रखे रखी पडा पैदा जन्म आ फेर पहिला पहिली पहिलका संझला संझली मंझिला मंझिली ज्येष्ठ कनिष्ठ जेठ दोनों तीनों चारों दोनो तीनो चारो दुनो दुनु एक्के गो ठो दीदी भैया उससे उनसे इनसे ओकरा लइका लइकी बेटियों लडके लडकियां बेटों पुत्रियां संतान twins both थीं हूं हुईं गईं कुल टोटल बस bas kul total unknown पत्नियां wives छूट छुट वाली वाला मम्मी मम्मा mummy mum mama daddy papa ह हऽ हवे हई बाटे आउर नइखी पिताजी पिता बाबूजी बाबुजी बाउजी अब्बा अम्मा अम्मी मां माताजी माता माई मइया दादा दादाजी दादी दादीजी नाना नानाजी नानी चाचा चाचाजी चाची ताऊ ताया ताई काका काकी बुआ फुआ फूफा मामा मामी मौसी मौसा ससुर सास जेठ देवर ननद पापा
    अरे हां हं हा जी हंजी तो त वो वह ऊ उ ये यह उसका उसकी उसके उनका उनकी उनके ओकर ओकरा उनकर हुनकर इसका इसकी इनका इनकी जिसका जिनका नाम नांव है हैं बा अछि छथि छनि था थी थे रहल रहे रहली रहनि एक और एगो एकटा दूसरा दूसरी दूसरे तीसरा तीसरी
    सबसे छोटी छोटा छोटे बडी बडा बडे छोटकी छोटका बडकी बडका बीच बीचवाली मझली मझला मंझली मंझला मझिली मझिला सगी सगा अपनी अपना बहन बहिन बहनें भाई भाय भइया बेटी बेटा बेटे बेटियां बेटवा लडकी लडका पुत्र पुत्री पत्नी पति घरवाली घरवाला मेहरारू मरद बहू
    मेरी मेरा मेरे हमारी हमारा हमारे हमार हमर हम मैं का की के को पर भी ही फिर बाद शादीशुदा पांचवां पांचवीं पांचवी पांचवें चौथा चौथी पहला पहली स्व स्वर्गीय श्री श्रीमती गुजर गए गई गया गइली गइलें गये देहांत इंतकाल इन्तकाल एक्सपायर expire हो निधन स्वर्गवास अब नहीं नही रहे रही रहा रहीं
    father mother mom dad oh yes yeah the a an is was were are my our his her their it s name named called and then also youngest eldest elder younger older oldest middle another other one more real own late sister sisters brother brothers daughter daughters son sons girl boy wife husband
    married died dead expired passed away no longer living alive she he they who fifth fourth sixth first second third old years year age aged साल बरस`);

  const FORGET = set('जानता जानती जानते जानत जानीं जनता janta janti jante पूछना देखना देखकर पडेगा होगा करना बताते बताती भगवान राम ईश्वर जाने god ask me later check will tell let be रहने दीजिए दो बाद में पूछकर पूछ बताएंगे बताऊंगा बताऊंगी पता मालूम याद इयाद मोन ध्यान खियाल भूल भुला बिसरि गए गया गई गइल गेल छोडिए छोडो आगे बढिए अगला सवाल don t dont know do remember recall sure idea clue i forgot forget forgotten can cannot skip next question who knows really exactly मुझे हमें हमको मैं हम मेरे को ठीक से सँ साल नाम उनका उनकी उसका उसकी कब कितने कितना किस क्या year name exact his her');
  // None of these can be a name.
  for (const w of [...PLAIN, ...NAMING, ...[...FORGET].filter((x) => !/^(राम|भगवान|ईश्वर)$/.test(x)), ...TOPIC.dispute, ...TOPIC.marriages, ...TOPIC.check, ...TOPIC.adult, ...set('आउर नइखी मुदा जे सँ से तऽ ई ओ हमहूं कि मगर लेते लेती लेता लेंगे लेंगी लेना लेने लूंगा लूंगी देखा देखे देखी देखना पडेगा सुना सुने सुनी जानते जानती जानता होंगे पूछिए पूछो पूछना बताता बताती मुझसे हमसे मरने मरे मरी गुजरे गुजरी गुजरा तब जब पुराने लिखा पढा पढे पढी स्पेलिंग spelling उमर शर्म आती उमेर उमिर कम करीब लगभग शायद अंदाज hi •••• आधार aadhaar aadhar adhaar adhar नंबर नम्बर number bank बैंक account कार्ड card mine पराया पराई जानता जानती जानते जानत जानीं जनता अनपढ़ निरक्षर पढ़े पढ़ना पढ़ लिखा लिखे लिखी आवाज चश्मा रसीद शुरू चालू बंद सोचने सोचकर सोचता सोचती सोच बोल बोलना बोलूँ सुनना देखना देखकर देखके पूछना पूछो पड़ेगा करो करके करें करना जाओ थोड़े थोड़ी क्यों तुम आप तैयार खानदानी पुश्तैनी सरकारी बाबा परदादा परदादी परनाना परनानी परबाबा आजा आजी ईया ददिया ननिया भैंसुर गोतनी भाभी भौजी भाइयों बहनों बेटों लड़कियों लड़कों लोगों जनों चाचाओं मौत ठहरिए बताता बताती बता grand great illiterate coming voice start')]) W.STOP.add(w);

  // "कुल मिलाकर तीन", "three altogether", "अज्ञात", "राम जाने", and the Bhojpuri and Maithili words for "is" and "was": never part of a name
  for (const w of set('मिलाकर मिलाके मिलकर गिनती altogether together अज्ञात नामालूम ज्ञात na nil available जाने जानें हउए हउवे हउवें हउवन हउई हउवी हईं हवी हवीं हवन बाटी बाटीं बाटें बानीं रहलीं रहलिन रहलन रहलें छलखिन छलथि छलथिन छलीह हैगी हैगे कहलाती कहलाते कहलाता')) { W.STOP.add(w); NAMING.add(w); }
  // "एकमात्र बेटी थी", "इकलौती थी", "मात्र दो": only, never a name
  for (const w of set('एकमात्र मात्र इकलौती इकलौता एकलौती एकलौता अकेली अकेला अकेले वही')) { W.STOP.add(w); NAMING.add(w); TOPIC.daughters.add(w); }
  // "नामकरण नहीं हुआ था", "stillborn": a child without a name, not a child called that
  for (const w of set('नामकरण stillborn')) { W.STOP.add(w); NAMING.add(w); }
  // Said of a man without a wife, or of a wife who left. Never her name
  for (const w of set('अकेले अकेला अकेली रंडुआ रंडवा मायके नैहर चली चला चले बिन ब्याहे ब्याहा अनब्याहे मात्र एकमात्र alone')) { W.STOP.add(w); NAMING.add(w); }
  // Other words for a death, and the late
  for (const w of set('वफात मरहूम मरहूमा दिवंगत सिधार सिधारे')) { W.STOP.add(w); NAMING.add(w); }
  const LEFT = / (और|अउर|आउर|आओर|बाकी|बचा|बचे|बची|छूट|छूटा|छूटे|छूटी|रह गया|रह गए|रह गई|more|another|left|remaining|missing|missed) /, NO_ELSE = / (और|अउर|आउर|आओर) (कोई |केहू |कियो |कुछ )?(नहीं|नही|ना|नइखे|नै|न) | (no|nobody|no one|nothing|not) (any )?(more|else) /g;
  const TITLE = /^(मोहम्मद|मुहम्मद|मो|अब्दुल|शेख|सैयद|सय्यद|mohammad|mohammed|mohd|md|abdul|sheikh|shaikh|syed)$/, call = (n) => { const w = W.split(n || ''); return W.latin(w.length > 1 && TITLE.test(w[0]) ? w[1] : w[0]).toLowerCase(); }; // गीता देवी is called गीता, मोहम्मद सलीम is called सलीम
  const NO_MORE = /^ ((no|sorry|ok|and|that s|there|they|he|she|we|i|are|is|was|were|had|have) )*no more( (children|child|kids?|sons?|daughters?|brothers?|sisters?|boys?|girls?|names?|others?|only|just|than|\d+|one|two|three|four|five|six|seven|eight|nine|ten|this|these|that|are|is|were|was|there|left|sir|madam|ji|bhaiya|bhai|beta|please|na|जी|भैया|बाबू))* $/; // nobody else, not "she is no more"
  const known = (t) => W.numbers(t).length > 0;
  const only = (text, ...sets) => W.split(text).every((t) => sets.some((s) => s && s.has(t)) || known(t));
  const mentions = (nm, s) => W.split(nm).some((w) => s.some((t) => t === w || (t.startsWith(w) && t.length - w.length < 3)));
  const YES1 = / (हां|हं|yes|yeah|yep|affirmative) /; // said in so many words, not just "है"
  // "No… yes" is a change of mind. "हाँ, कोई झगड़ा नहीं" is simply a no.
  const flips = (s) => { const n = s.search(W.NO), y = s.search(YES1); return n >= 0 && y > n; };

  const turns = (s) => { const n = s.search(W.NO), b = s.slice(Math.max(n, 0)).search(/ (पर|लेकिन|मगर|मुदा|बाकिर|but|though|however) /); return b >= 0; };
  const mixed = (text, topic) => {
    const part = String(text).normalize('NFC').split(/[,।;.]|\s(?:और|and|aur)\s/).filter((x) => x.trim()), no = part.filter((x) => W.NO.test(W.line(x)));
    return no.length > 0 && part.some((x) => !W.NO.test(W.line(x)) && !/ (एक ही|एके|बस|सिर्फ|केवल|यही|only|just|once|सही|ठीक|fine|right|correct|living|alive|जिंदा|जीवित) /.test(W.line(x)) && W.split(x).some((w) => topic && topic.has(w) && !PLAIN.has(w)));
  };
  // Whoever is being spoken to: "भैया, लड़की है", "हाँ बेटा, बेटी है". "भैया हैं" is an answer.
  const unaddressed = (t) => { let i = 0; while (/^(हां|हं|जी|अरे|नहीं|नही|ना|yes|no)$/.test(t[i] || '')) i++; const j = /^(साहब|जी)$/.test(t[i + 1] || '') ? i + 2 : i + 1; return /^(भैया|भइया|दीदी|भाई|बहन|बेटा|बेटी|बाबू)$/.test(t[i] || '') && t[j] && !/^(है|हैं|हूं|था|थे|थी|थीं|ह|हवे|हई|बा|नहीं|नही|ना|ही|तो|भी|का|की|के|जैसा|जैसी|थोडे|थोडी|कैसे|क्यों|या)$/.test(t[j]) ? [...t.slice(0, i), ...t.slice(j)] : t; };
  const ONE = 'महिला|औरत|स्त्री|मेहरारू|बेटी|लडकी|लइकी|पुत्री|बहन|woman|lady|girl|daughter|female|पुरुष|पुरूष|आदमी|मर्द|मरद|बेटा|लडका|लइका|पुत्र|भाई|man|boy|son|male';
  const NOT_ONE = new RegExp(` (${ONE})( (का|की|के|नाम|तो|ही|भी))* (नहीं|नही|ना|थोडे|थोडी|कैसे|क्यों|काहे|कहां)(?= )| (${ONE}) (है|हैं|था|थे|थी|होगा|होगी|होंगे) (नहीं|नही|थोडे|थोडी)(?= )| (${ONE}) (जैसा|जैसी|जैसे|से)(?= )| (not|never|isn t|wasn t|like|sounds) (a |an |the )?(${ONE})(?= )`, 'g');
  // Someone else on the tree is named: "महेश का चार है", "गीता तो पैंतीस की है".
  const someoneElse = (c, ids, t) => VV.live(c).some((p) => !ids.includes(p.id) && ((p.name && mentions(p.name.split(' ')[0], t)) || (p.latin && mentions(p.latin.split(' ')[0], t))));

  // An elder may be a step behind, or ahead: a woman's name for the father, "पत्नी का नाम जानकी देवी" when the father is asked for, a man's name for a daughter.
  function wrongOne(q, p, all, s, text) {
    const father = q.ask === 'father', mate = q.kind === 'spouse' && p ? { m: 'f', f: 'm' }[p.sex] : null, want = father ? 'm' : mate || (q.kind === 'daughters' || q.ask === 'daughterName' ? 'f' : null);
    if (want && all.some((x) => (x.sex ? q.kind !== 'daughters' && x.sex !== want : { m: 'f', f: 'm' }[W.sexGuess(x.name)] === want))) return true;
    if (father && (/ (पत्नी|बीवी|घरवाली|मेहरारू|बेटा|बेटी|भाई|बहन|बहिन|मां|अम्मा|wife|son|daughter|brother|sister|mother) /.test(s) || W.numbers(all.reduce((z, x) => z.replace(x.name, ' '), text)).some((x) => x.n > 1))) return true;
    return q.kind === 'spouse' && / (पिता|पिताजी|बाप|ससुर|बेटी|बहन|बहिन|father|daughter|sister|son) /.test(s);
  }
  const BOY1 = / (बेटे|बेटवा|लडके|लइका|sons|boys|brothers) /, GIRL1 = / (बेटी|बेटियां|बिटिया|लडकी|लडकियां|लइकी|बहन|बहिन|बहनें|daughters?|girls?|sisters?) /;
  const CALLED = /^ (का|की|के|s)( बडे| बडी| छोटे| छोटी)? (पिता|पिताजी|बाबूजी|बाबुजी|बाउजी|बाबू|पापा|पापाजी|अब्बा|बाप|मां|माता|माताजी|माई|मइया|मैया|अम्मा|अम्मी|मम्मी|मम्मा|दादा|दादाजी|दादी|दादीजी|बाबा|नाना|नानाजी|नानी|चाचा|चाचाजी|चाची|काका|काकी|ताऊ|ताई|मामा|मामी|फूफा|बुआ|फुआ|मौसा|मौसी|भाई|भैया|भइया|बहन|बहिन|दीदी|पत्नी|बीवी|घरवाली|मेहरारू|कनियां|बहू|पति|घरवाला|मरद|बेटा|बेटे|बेटी|लडका|लडकी|ससुर|ससुरजी|सास|दामाद|father|mother|dad|papa|mom|mummy|wife|husband|son|daughter|brother|sister|grandfather|grandmother|uncle|aunt)( (जी|साहब|का|की|के|नाम|पर|से|है|हैं|था|थे|थी|थीं|बा|ह|रहले|रहली|जमीन|is|was|name|land))* $/;
  const byOther = (nm, s) => { const w = W.split(nm).pop(), i = s.lastIndexOf(` ${w} `); return i >= 0 && CALLED.test(s.slice(i + w.length + 1)); };
  // Names are safe when every other word is a kin word or the like, and each name stands together in one piece.
  function cleanNames(text, ps) {
    if (!ps.length || ps.loose || ps.some((p) => p.name.split(' ').length > 3) || FIXED.test(W.line(text))) return false;
    if (!ps.some((p) => W.known(p.name)) || ps.some((p) => new Set(W.split(p.name)).size < W.split(p.name).length)) return false; // "देखना पड़ेगा", "राम राम": say it back
    const names = new Set(ps.flatMap((p) => W.split(p.name))), t = W.split(text), said = ' ' + String(text).normalize('NFC').replace(/[।,.!?;:"“”'‘’()\-–—/]/g, ' ').split(/\s+/).join(' ').toLowerCase() + ' ';
    if (!t.every((w) => names.has(w) || NAMING.has(w) || known(w))) return false;
    if (!ps.every((p) => said.includes(' ' + p.name.toLowerCase() + ' '))) return false;
    const capital = ps.every((p) => /^[A-Z]/.test(p.name) && String(text).includes(p.name)), nm = ps[0].name.toLowerCase();
    const marked = ps.length === 1 && new RegExp(` (नाम|नांव|नाँव|naam|nam|name|named|called)( था| थी| है| is| was| hai| tha| thi)?[ ]${nm.replace(/[.*+?^${}()|[\]\\]/g, '')} | ${nm.replace(/[.*+?^${}()|[\]\\]/g, '')} (नाम|नांव|नाँव|naam|nam|name) `).test(said); // "नाम रेखा है", "रेखा नाम है"
    return capital || marked ? t.length <= 12 : t.length <= 6 + (ps.length > 1 ? 2 : 1) * ps.length && names.size <= 2 * ps.length;
  }

  const BOYS = / (बेटे|बेटवा|लडके|लडका|लइका|भाई|भाय|भइया|sons?|boys?|brothers?) /, GIRLS = / (बेटी|बेटियां|बिटिया|लडकी|लडकियां|लइकी|बहन|बहिन|बहनें|daughters?|girls?|sisters?) /;
  const ONE_WAS = / (एक|एगो|एकटा|दो|दू|तीन|और|अउर|आउर|आओर|दूसरी|भी|बेटी|बहन|बहिन|one|two|another|more|daughter|sister) (\S+ ){0,3}(था|थे|थी|थीं|है|हैं|रहे|रहली|रहल|रहनि|हुई|हुईं|बा|बाडी|छथि|छलै|was|were|is|are|there) | (थी|थीं|है|was|were|had|has|there) (ना |न )?(एक|एगो|दो|दू|a|one|two|another) | (और|and) (एक|एगो|one|another) /;
  const GONE_NOW = / (थी|थीं|रहे|रहली|रहल|हुई|भइल|was|were|had|there) (\S+ ){0,3}(अब|बची|बचल|now) .*?(नहीं|नही|ना|नइखे|नै|not|no) ?| (थी|थीं|रहे|रहली|हुई|भइल|was|were|had|there) (\S+ ){0,3}(नहीं|नही|ना|नइखे|नै|not|no) (\S+ ){0,2}(अब|बची|बचल|now) |^ (हां |हं |yes )?(वो |वह |ऊ )?अब (तो )?(नहीं|नही|ना|नइखे) (है|हैं|रही|रहीं)? ?$/;
  const hey = (w) => new RegExp(`^(\\s*(?:(?:हाँ|हां|जी|अरे|haan|ji|arre|are)[\\s,]+)*)(?:${w})[\\s,]+(?!(?:का|की|के|है|हैं|भी|तो|ही|ka|ki|ke|hai)(?:\\s|$))`, 'i'), HEY = hey('भैया|भइया|भईया|दीदी|bhaiya|bhaiyya|bhaia|didi'), HEY_OWNER = hey('भैया|भइया|भईया|दीदी|बेटा|bhaiya|bhaiyya|bhaia|didi|beta');
  // Takes "गीता और रेखा की माँ" or "शिवनाथ राय की बेटी" out of an answer; null when there is none.
  const KIN_OF = /^(मां|माई|मइया|मम्मी|अम्मा|अम्मी|माता|माताजी|महतारी|पिता|पिताजी|बाप|बाबूजी|बाबुजी|बाउजी|पापा|अब्बा|दादा|दादाजी|दादी|नाना|नानाजी|नानी|परदादा|परदादाजी|ससुर|ससुरजी|सास|mother|mom|mummy|father|dad|papa|grandfather|grandmother)$/, MATE_OF = /^(बेटी|बेटा|बहन|बहिन|भाई|साली|साला|सौत|daughter|son|sister|brother)$/, LAST_NAME = /^(देवी|कुमारी|कुमार|सिंह|सिन्हा|प्रसाद|यादव|लाल|खातून|बेगम|साह|साव|महतो|झा|मिश्र|मिश्रा|शर्मा|वर्मा|गुप्ता|ठाकुर|दास|पासवान|मांझी|राय|तिवारी|पांडे|पांडेय|चौधरी|अंसारी|खान|अली|पंडित|devi|kumari|kumar|singh|prasad|yadav|rai|roy|sah|mahto|jha|mishra|sharma|thakur|das|paswan)$/;
  function byKin(text, spouse) {
    const raw = String(text).normalize('NFC').replace(/[।,.!?;:"“”'‘’()\-–—/]/g, ' ').split(/\s+/).filter(Boolean), key = W.split(text); let hit = false;
    for (let i = key.length - 2; i > 0; i--) {
      if (!/^(का|की|के|s)$/.test(key[i])) continue;
      const k = /^(बडी|बडा|छोटी|छोटा|अपनी)$/.test(key[i + 1]) ? i + 2 : i + 1; let j = i - 1;
      if (!(KIN_OF.test(key[k] || '') || (spouse && MATE_OF.test(key[k] || ''))) || W.STOP.has(key[j])) continue;
      if (LAST_NAME.test(key[j]) && j > 0 && !W.STOP.has(key[j - 1])) j--;
      while (j > 1 && /^(और|आ|and)$/.test(key[j - 1]) && !W.STOP.has(key[j - 2])) j -= 2;
      raw.splice(j, k - j + 1, ','); key.splice(j, k - j + 1, ','); hit = true; i = j;
    }
    return hit ? raw.join(' ') : null;
  }
  // What was said beside the "don't know". "केस चल रहा है पता नहीं कब से" and "दूसरी शादी की थी नाम याद नहीं" are a yes; "केस है कि नहीं पता नहीं" is not.
  const TOLD = {
    dispute: / (झगडा|झगडे|मुकदमा|मुकदमे|केस|विवाद|लफडा|झंझट|कोर्ट|कचहरी|case|dispute|quarrel|fight|court) (\S+ ){0,3}(है|हैं|बा|अछि|चल|हुआ|हो|is|was|going|pending|there) | (चल रहा|चल रही|चलत) | (is|was|has) (a |an |one )?(\S+ )?(case|dispute|quarrel|fight) /,
    will: / (वसीयत|वसियत|विल|कागज|will|paper) (\S+ ){0,2}(है|हैं|थी|था|लिखी|लिखा|लिखे|की|छोडी|बनाई|बनवाई|is|was|there) | (लिखी|लिखा|छोडी|बनाई|बनवाई) (थी|था|है|गई) | (wrote|made|left|is|was) (a |the |one |his )?(\S+ )?(will|paper) /,
    marriages: / (दो|दूसरी|दुबारा|दोबारा) (\S+ )?(शादी|बियाह|विवाह|ब्याह) | (शादी|बियाह|विवाह|ब्याह) (\S+ )?(दो|दूसरी|दुबारा|दोबारा) | गोद (\S+ )?(लिया|लिए|ली|लिहल) | (twice|two|second|again|adopted) /,
    family: / (पत्नी|बीवी|घरवाली|मेहरारू|पति|शादी|बच्चे|बच्चा|बेटा|बेटे|बेटी|wife|husband|married|child|children|sons?|daughters?) (\S+ ){0,2}(है|हैं|थी|था|थे|हुई|बा|is|are|was|were|there) /,
  };
  function told(q, s) {
    const re = TOLD[/^(family|married)/.test(q.ask) ? 'family' : q.ask], at = s.search(DONT_KNOW), tail = s.slice(at).replace(DONT_KNOW, ' ').replace(/\s+/g, ' ');
    const yes = (x) => ((re && re.test(x)) || / (है|हैं|था|थी|थे|बा) (पर|लेकिन|मगर|मुदा|बाकिर|but) /.test(x)) && !/ (क्या|कोई|whether|if|any) | (कि|या) (नहीं|नही|ना|न) /.test(x) && !W.NO.test(x);
    if (/ (कि|या) (नहीं|नही|ना|न) | whether /.test(s) || /^ का पता /.test(s.slice(at)) || / (का|की|के|के बारे में|about|of) $/.test(s.slice(0, at) + ' ')) return false; // "केस का पता नहीं"
    return yes(s.slice(0, at) + ' ') || (/^ (पर|लेकिन|मगर|but|कब|कहां|कितन\S*|किस\S*|कौन|where|when|which|since|how) /.test(tail) && yes(tail));
  }

  // Returns {val, sure}, or one of {skip} {again} {shares} {leave} {known}, or null when it can't tell.
  // Somebody hard of hearing says the question again first: "नाम पूछे, बुधनी देवी", "झगड़ा है कि नहीं, हाँ है", "बेटा कि बेटी, बेटा है".
  const ECHO = /^(?:(?!(?:पता|मालूम|याद|pata|yaad|know)(?:\s|$)).)*?(?:पूछे|पूछ रहे हैं|पूछ रहे हो|पूछ रहे|पूछते हैं|पूछत बानी|कि नहीं|कि ना|या नहीं|puche|poochhe|puchhe|ki nahi|ki nhi|ya nahi)[\s,।?]+(?=\S)/i, ECHO2 = /^\s*(?:बेटा|बेटी|लड़का|लड़की|पुरुष|महिला|औरत|मर्द|आदमी|beta|beti|son|daughter|man|woman)\s+(?:कि|या|ki|ya|or)\s+(?:बेटा|बेटी|लड़का|लड़की|पुरुष|महिला|औरत|मर्द|आदमी|beta|beti|son|daughter|man|woman)[\s,।?]+(?=\S)/i;
  const unecho = (x) => { const z = String(x).replace(ECHO, '').replace(ECHO2, ''); return W.split(z).some((w) => !/^(है|हैं|थी|था|थे|बा)$/.test(w)) ? z : x; };
  function parse(c, q, text) {
    text = unecho(text);
    if (/^(name|child|spouse|choice)$/.test(q.kind)) text = uncall(text);
    const s = W.line(text), t = W.split(text), p = VV.get(c, q.about), v = (val, ok) => (val == null ? null : { val, sure: !!ok });
    if (!t.length) return null;
    if (AGAIN.test(s) || GO_ON.test(s)) return { again: true };
    if (/ (राम|रामजी|भगवान|ईश्वर|अल्लाह|खुदा) (जी |ही )?(जाने|जानें|जानते) /.test(s)) return { skip: true, sure: t.length <= 4 }; // "राम जाने" is "God knows"
    const unnamed = /(कोई|कुछ) नाम (ही |भी |तो )*(नहीं|नही|ना|न) (है|हैं|था) |नाम (ही |भी |तो |कुछ |कोई )*(नहीं|नही|ना|न|नइखे) (रख|पडा|हुआ|दिया|था)|नाम (ही |भी |तो )*(रखा|पडा|रखाया) (ही |भी |तो )*(नहीं|नही|ना|न) |नाम (रखने|रखाने|पडने) (से |के )?पहले |नामकरण (भी |तो |ही )*(नहीं|नही|से पहले)|बिना नाम | (no name|never named|not named|unnamed|stillborn|still born|before naming|before (the |his |her )?name|no name was given|name was (not|never) (given|kept)|without (any |a )?name|never given a name|had no name|without a name|not given a name|did not have a name|didn t have a name) /.test(s), asked = q.ask === 'will' || q.ask === 'nextgen', // here "लिखना" and "जोड़ना" are the words of the question itself
      leave = LEAVE.test(s) && !unnamed && !(asked && !/ (बहन|बहिन|बेटी|बेटियों|दीदी|बुआ|sister|sisters|daughter|daughters) /.test(s) && !VV.live(c).some((x) => x.name && mentions(x.name.split(' ')[0], t))) && !/ (उसको|उनको|उसे|उन्हें|बहन को|बेटी को|दीदी को|बुआ को) छोड (दिया|दी|दिए|दिये|गया|गई|के|कर) /.test(s); // "उसको छोड़ दिया था": he left her
    if (q.ask === 'nextgen' && W.NO.test(s) && / (रहने|छोडिए|छोडो|छोड|leave|skip) /.test(s)) return v(false, t.length <= 8); // "नहीं, रहने दीजिए"
    if (q.ask === 'nextgen' && LEAVE.test(s) && !leave) return v(false, t.length <= 8); // "नहीं जोड़ना है", "मत जोड़िए"
    if (q.ask === 'dispute' && /हिस्स|बखरा|आधा|बंटवार|बटवार| shares? /.test(s) && !/ (कितना|कितनी|कितने|केतना|कतेक|किसको|किसका|किसे|मिलेगा|मिलेगी|मिलेंगे|क्या|कैसे|how|who|what|whom|will) /.test(s) && /^ (जी )?(हां|हं|yes|yeah|yep) |झगड|विवाद|झंझट|केस|मुकदम|कोर्ट|मांग|दे रह|dispute|quarrel|fight| case | court | giving | asking /.test(s) && !/(झगडा|विवाद|केस|मुकदमा|झंझट) (\S+ )?(नहीं|नही|नइखे) /.test(s)) return v(true, true); // "बहन हिस्सा माँग रही है" is the quarrel, not a question about shares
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
    if (q.kind === 'spouse' && / (साधु|साधू|संन्यासी|सन्यासी|बैरागी|फकीर|अकेले|अकेला|ब्याहे|अनब्याहे|alone) (ही |हो |बन )?(गए|गया|थे|था|रहे|रहा) /.test(s + (/ alone /.test(s) ? 'थे ' : ''))) return v({ none: true }, false); // asked: "शादी नहीं हुई, क्या यह ठीक है?"
    if (q.kind === 'spouse' && / (कुंवारा|कुंवारे|कुंवारी|कुंआरा|कुंआरे|अविवाहित|ब्रह्मचारी|bachelor|unmarried|single|spinster) /.test(s)) return v({ none: true }, t.length <= 6);
    if (q.kind === 'year') { const r = aYear(text, s, t, v); if (r && r.sure && (someoneElse(c, [q.about], t) || otherDay(p, s))) r.sure = false; return r; }

    if (/^(name|child|daughters|spouse)$/.test(q.kind)) text = text.replace(q.kind === 'name' ? HEY_OWNER : HEY, '$1'); // "दीदी, बैद्यनाथ मिश्र के नाम है": the owner is not a sister
    let clean = leave ? text.replace(/(का |की )?नाम.*$|(उसका|उसकी|उनका).*$|\b(but|don'?t|do not|no need).*$/i, '') : text;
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
    if (q.kind === 'daughters' && !all.some((x) => W.split(x.name).some((w) => w !== 'या')) && / (पता|मालूम|याद|know|remember|sure) .*(कोई|या|कि|if|whether|any) /.test(s) && DONT_KNOW.test(s) && !YES1.test(s)) return { skip: true, sure: false }; // "पता नहीं कोई बेटी थी या नहीं"
    if (q.kind === 'daughters' && !all.length && DONT_KNOW.test(s) && / (एक और|और थी|एक थी|एक बेटी|थी|one more|another|there was|was one) /.test(s)) return v({ yes: true, people: [] }, only(text, PLAIN, topic, FORGET));
    if (!leave && !all.length && YES1.test(s) && DONT_KNOW.test(s) && (q.kind === 'daughters' || q.kind === 'yesno') && (/ (नाम|नांव|name) /.test(s) || !only(s.slice(0, s.search(DONT_KNOW)), PLAIN, FORGET))) return v(q.kind === 'daughters' ? { yes: true, people: [] } : true, false); // "yes, I forgot her name" is asked about; "yeah, I don't know" is a don't know
    if (/ (भगवान|राम|ईश्वर|अल्लाह|god) (ही )?(जाने|जानते|जानता|जानें|knows) /.test(s)) return { skip: true, sure: t.length <= 4 };
    if (!leave && !all.length && q.kind === 'yesno' && DONT_KNOW.test(s) && told(q, s)) return v(true, false);
    if (!leave && DONT_KNOW.test(s) && !(q.kind === 'check' && / (भूल|भुला|भूले|forgot|forget|forgotten) /.test(s) && W.people(text).length)) return !all.length || all[0].name.split(' ').length > 3 ? { skip: true, sure: only(text, PLAIN, FORGET, topic) && !(q.kind === 'yesno' && / (है|हैं|था|थी|थे|बा|हुई|लिया|लिखी|is|was|has|had) /.test(s.slice(0, s.search(DONT_KNOW)) + ' ')) && !W.numbers(text).length } : v(q.kind === 'child' ? { people: all } : q.kind === 'daughters' ? { yes: true, people: all } : all[0], false);
    if (all.length === 1 && byOther(all[0].name, s)) all = []; // "मुन्ना के पापा", "राजू की माँ": somebody spoken of by a child's or a husband's name
    if (/^(name|spouse)$/.test(q.kind) && p) { // "राहुल की माँ सुशीला" is सुशीला, and "राहुल की माँ" is nobody's name yet
      const rest = byKin(clean, q.kind === 'spouse'); if (rest !== null) { clean = rest; all = Object.assign(W.people(clean), { loose: true }); } // said back, never sure
      if (p.name && all.length === 1 && W.same(all[0].name, p.name) && clean.split(p.name).join(' ').trim() !== clean.trim()) { const other = W.people(clean.split(p.name).join(' ')); if (other.length) all = Object.assign(other, { loose: true }); } // "नथुनी पासवान के पिता सुखारी पासवान"
      if (!all.length && / नाम (तो |ही |कभी )?(नहीं|नही|ना|न) (ले|लिय|बता सक)/.test(s)) return { skip: true, sure: false }; // a widow may not say her husband's name
    }
    const kin = p ? [...VV.kids(c, p.id), ...VV.spouses(c, p.id)] : [], is = (k, x) => W.same(k.name, x.name) || W.same(k.latin, x.name) || (k.latin && W.same(k.latin, W.latin(x.name))) || (p && k.name && k.parents.includes(p.id) && (W.split(k.name).length === 1 || W.split(x.name).length === 1 || [k, x].every((z) => / (देवी|कुमारी|devi|kumari) $/.test(W.line(z.name)))) && call(k.name) === call(x.name));
    const ps = all.filter((x) => !kin.some((k) => is(k, x))), elsewhere = ps.some((x) => VV.live(c).some((k) => !kin.includes(k) && is(k, x))), named = cleanNames(clean, all) && !elsewhere && all.every((x) => W.isName(x.name)) && !wrongOne(q, p, all, s, text) && !(q.kind === 'name' && W.children(clean, 1).length > 1) && !(q.ask === 'daughterName' && / (उसका|उसकी|उसके|उनका|उनकी|उनके|her) (पति|घरवाला|मरद|आदमी|बेटा|बेटे|बेटी|लडका|लडके|ससुर|husband|son|daughter) /.test(s)), y = W.yesNo(text);

    if (several && p && VV.kids(c, p.id).length) { // "उसका बेटा राजू", "गंगाधर का लड़का राजू": a grandchild, who is asked about later
      const kids = VV.kids(c, p.id).flatMap((k) => [k.name, k.latin, W.latin(k.name || '')]).filter(Boolean).map((n) => W.split(n).join(' ')).concat('उसका', 'उसकी', 'उसके', 'ओकर', 'ओकरा', 'his', 'her', 'he', 'she');
      if (new RegExp(`^ (?:(?:और|फिर|हां|जी|अरे|and|then) )*(?:${kids.join('|')}) (?:(?:का|की|के|को|s|has|had) )?(?:\\S+ ){0,3}?(?:बेटा|बेटे|बेटी|बेटियां|लडका|लडके|लडकी|लडकियां|बच्चा|बच्चे|पत्नी|घरवाली|मेहरारू|पति|शादी|sons?|daughters?|child|children|kids|wife|husband) `).test(s) && !/ (भाई|बहन|बहिन|brother|sister) /.test(s)) return null;
    }
    switch (q.kind) {
      case 'name': return all.length ? v(all[0], named && !(q.ask === 'father' && p && all.some((x) => VV.kids(c, p.id).some((k) => is(k, x)))) && all.length === 1 && !(p && p.age != null && W.numbers(text).some((x) => x.n > 1 && x.n !== p.age))) : null;
      case 'spouse': if (q.ask === 'otherWife' && / (गोद|adopted|adoption|adopt) /.test(s) && (!all.length || W.NO.test(s) || / (एक ही|एके|एकेटा|सिर्फ|बस|खाली|only|just) /.test(s))) return v({ none: true }, true);
        if (!all.length && NO_MORE.test(s)) return null; // "no more": no more children, or she is no more?
        const more = p ? all.filter((x) => !VV.spouses(c, p.id).some((k) => VV.sameWho(k, x))) : all;
        if (all.length && !more.length) return named || !ps.length ? { known: all[0].name } : null; // the same wife again is not a second one
        if (!all.length && q.ask !== 'otherWife' && !/ (शादी|विवाह|बियाह|बिआह|ब्याह|married|marry) /.test(s)) {
          if (W.DEAD.test(s) || / अब (नहीं|नही) | (नहीं|नही) (है |हैं )?अब /.test(s)) {
            const she = / (मां|माई|मइया|अम्मा|अम्मी|माता|माताजी|मम्मी|दादी|दादीजी|नानी|mother|mom|mummy|grandmother) /.test(s), he = / (पिता|पिताजी|बाबूजी|बाबुजी|बाउजी|पापा|अब्बा|दादा|दादाजी|नाना|नानाजी|father|dad|papa|grandfather) /.test(s);
            if ((p && p.sex === 'm' ? he : she) || / (बेटा|बेटी|बेटे|बेटियां|बच्चा|बच्ची|बच्चे|लडका|लडकी|लइका|लइकी|भाई|बहन|बहिन|चाचा|चाची|ससुर|सास|पैदा|जन्म|sons?|daughters?|child|children|kids?|brother|sister|uncle|aunt) /.test(s)) return null; // somebody else has died
            return v({ name: null, status: 'dead' }, W.DEAD.test(s) && t.length <= 8 && !she && !he && !W.numbers(text).length);
          } // "पति नहीं रहे": there was a husband, and he has died
          if (y === false && VV.kids(c, p.id).length) return null; // the father or mother of children: a bare "no" is asked again, not taken as "never married"
        }
        if (more.length === 1 && / /.test(more[0].name) && !W.surname(W.split(more[0].name).pop())) { const pair = W.children(more[0].name); if (pair.length > 1) return v({ people: pair.map((x) => Object.assign(x, { sex: null })) }, false); } // "लक्ष्मी पार्वती": one woman or two? Asked
        return more.length ? v(more.length > 1 ? { people: more } : more[0], named && more.length === 1 && !(p && more.some((x) => VV.kids(c, p.id).some((k) => is(k, x))))) : y === false ? v({ none: true }, UNWED.test(s) && only(text, PLAIN, TOPIC.family)) : null;
      case 'count': { const r = aCount(text, s, t, v); if (r && r.sure && someoneElse(c, [q.about], t)) r.sure = false; return r; }
      case 'child': {
        const gone = W.DEAD.test(s), many = W.numbers(text).filter((x) => !/^(साल|बरस|बरिस|बरख|वर्ष|महीने|महीना|दिन|years?|yrs?|months?|days?|weeks?)$/.test(x.next)); // "वो दो साल पहले गुज़र गए" is not two children
        const grand = / (उसका|उसकी|उसके|ओकर|ओकरा|his|her) (\S+ ){0,2}(बच्चा|बच्ची|बच्चे|बेटा|बेटे|बेटी|बेटियां|लडका|लडकी|child|children|baby|sons?|daughters?) /.test(s); // may be a grandchild
        if (!all.length && !leave && (gone || unnamed)) { // somebody without a name, not a new total. "वो गुज़र गया" is about the child just named, so that is not a new one
          if (NOT_CHILD.test(s)) return null; // "अम्मा तो गुज़र गईं"
          if (!unnamed && !(many.length === 1 && many[0].n <= q.left) && !/ (बच्चा|बच्ची|बच्चे|बेटा|बेटी|भाई|बहन|बहिन|लडका|लडकी|child|baby|son|daughter|brother|sister|दूसर\S*|तीसर\S*|चौथ\S*|पांचव\S*|second|third|fourth|fifth) /.test(s)) return null;
          return v({ people: Array.from({ length: many.length === 1 ? Math.max(1, Math.min(many[0].n, q.left)) : 1 }, () => ({ name: null, sex: W.sex(text), status: gone ? 'dead' : null, unnamed, adult: /बचपन|पैदा|जन्म|जनम|childhood| baby | birth | infant /.test(s) ? false : null })) }, !grand && (!UNCLE.test(s) || /बचपन|childhood/.test(s)));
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
        const bare = !MORE.test(s) && !ONLY.test(s) && /^( (नहीं|नही|नाहीं|ना|न|नै|जी|अभी|भैया|बाबू|no|not|now|sir|है|हैं|बेटी|बहन|बेटा|भाई))+ $/.test(s); // "नहीं", "अभी नहीं", "बेटी नहीं है"
        if (y === false && !got && !/ (बच्चा|बच्चे|संतान|औलाद|child|children|kids?) /.test(s)) return null; // the number has just been given, so this is not "no children"
        return y === false || (ONLY.test(s) && !MORE.test(s)) ? v({ none: true }, framed && !bare) : null; // "बस इतने ही हैं"
      }
      case 'daughters': {
        const done = q.ask !== 'daughters0' && ONLY.test(s) && !MORE.test(s.replace(NO_ELSE, ' ')), more = done ? false : W.another(clean); // "एक ही थी", "बस यही दो थीं"
        if (ps.length) return Object.assign(v({ yes: true, people: ps, loose: all.loose }, named && more !== false), leave ? { leave: true } : {});
        if (leave) return { leave: true };
        if (/^ (नहीं|नही|ना|न|no|nahi|जी|अरे|बेटी|कोई|हमारी|उनकी|उनको) /.test(s) && / (कोई |एक भी )?(बेटी|लडकी|बहन|बहिन|daughter|girl)( (तो|भी|का|की|सुख|कोई|हमारी|उनकी|उनको))* (नहीं|नही|ना) (थी|है|हुई|हुए|मिला|मिली|भई|हैं)?|no (daughter|girl)/.test(s) && !/ (और|दूसरी|another|more) (एक |भी )?(थी|है) /.test(s) && t.length > 4) return v({ yes: false }, false); // "बेटी नहीं हुई, राखी पर भौजी उदास हो जाती थीं"
        const rest = ' ' + s.replace(/^( (नहीं|नही|नाहीं|नै|नहि|ना|न|no|nahi|जी|अरे|भैया|बाबू|sir))+ /, ' ').trim() + ' ', was1 = !W.NO.test(rest) && !/ (कोई|any) /.test(rest) && !/ no one (was|is) (there )?$/.test(s) && !(BOYS.test(rest) && !GIRLS.test(rest)) && ONE_WAS.test(rest);
        if (all.length && !ps.length && / ही /.test(s) && !MORE.test(s.replace(NO_ELSE, ' '))) return v({ yes: false }, true); // "नहीं, एक काजल ही है", and she is written down
        if (!done && ((all.length || W.NO.test(s)) && was1 || GONE_NOW.test(s))) return v({ yes: true, people: [] }, false); // "नहीं, एक बेटी थी", "अहिल्या और एक थी", "थी, अब नहीं है": there was one, so it is never a no
        if (all.length) return v({ yes: false }, only(text, PLAIN, TOPIC.daughters, new Set(all.flatMap((x) => W.split(x.name)))));
        if (done) return v({ yes: false }, !YES1.test(s) && only(text, PLAIN, TOPIC.daughters));
        const girl = YES1.test(s) || / (एक|एगो|एकटा|दो|दू|तीन|और|अउर|आउर|बेटी|बेटियां|लइकी|लडकी|बहन|बहिन|दीदी|बिटिया|थी|थीं|रहली|one|two|three|another|more|daughters?|sisters?|girls?) /.test(s), boy = / (भाई|बेटा|बेटे|लइका|लडका|लडके|sons?|brothers?|boys?) /.test(s) || W.numbers(text).some((x) => x.n > 25) || / (ठीक|ठीके|सही|fine|right|correct) /.test(s);
        if (more && !GIRL1.test(s) && (BOY1.test(s) || (/ (बेटा|भाई|भाय|भइया) /.test(s) && !YES1.test(s)))) return v({ yes: false }, false); // "सब बेटे हैं"
        if (more && !girl) return W.DEAD.test(s) ? v({ yes: true, people: [] }, false) : null; // "सब ठीक है" is not another daughter
        const counts = q.ask !== 'daughters0' && more && !MORE.test(s) && (known(text) || / (वो|वह|ऊ|she) /.test(s)); // "हाँ, एक है", "वो भी गुज़र गई" may be about the one already written down
        return more == null ? null : v({ yes: more, people: more ? [] : undefined }, !counts && !(more && boy) && (framed || (more && only(text, PLAIN, TOPIC.daughters, NAMING))));
      }
      case 'choice': {
        if (q.ask === 'sex' || q.ask === 'ownerSex') { // "भैया, लड़की है" is a girl; "महिला का नहीं, पुरुष का", "औरत थोड़े थे", "not a woman" are men
          const u = (' ' + unaddressed(t).join(' ') + ' ').replace(NOT_ONE, ' '), turned = u.trim().split(/ +/).length < unaddressed(t).length;
          return / (या|or) /.test(u) || /^ (हां |हं |जी |अरे |yes )+(भैया|भइया|भाई|दीदी|बाबू|बेटा) $/.test(s) ? null : v(W.sex(u), t.length <= 6 && !FIXED.test(s) && only(text, PLAIN, NAMING, SEXES, turned ? set('थोडे थोडी कैसे जैसा जैसी जैसे से a an the not never') : null, new Set(p ? [p.name, p.latin, W.latin(p.name || '')].flatMap((n) => W.split(n || '')) : []))); // "बेटा बताएगा" is not about him
        }
        const words = q.options.map((o) => new Set([...W.split(o.hi), ...W.split(o.en)])), own = (nm) => W.split(nm).filter((w) => !W.STOP.has(w) && words.filter((x) => x.has(w)).length < 2).join(' '); // "देवी" is in both names, so it decides nothing
        const hit = q.options.filter((o) => mentions(own(o.hi), t) || mentions(own(o.en), t)), nth = / (पहली|पहिली|पहिलकी|बडकी|पहले|first) /.test(s) ? 0 : / (दूसरी|दुसरी|दुसरकी|छोटकी|दूसरे|second) /.test(s) ? 1 : -1;
        if (!hit.length && (q.ask === 'mother' || q.ask === 'fatherOf') && q.options[nth]) return v(q.options[nth].v, false); // "पहली पत्नी से": her name is said back
        const called = (o) => [o.hi, o.en].some((n) => mentions(W.split(n)[0] || '', t)); // "शिवपूजन सिंह के" shares only the surname of हरिहर सिंह
        if (q.ask === 'mother' || q.ask === 'fatherOf') { // sure only when nothing else is said about her
          const NOT_HER = / (सौतेली|सौतेला|सौतेले|step|stepmother|बांझ|barren) /, both = / (पहली|पहिली|पहले|first) /.test(s) && / (दूसरी|दुसरी|दूसरे|second) /.test(s);
          const own1 = hit.length === 1 ? W.split(own(hit[0].hi) + ' ' + own(hit[0].en)) : [], here1 = t.findIndex((w) => own1.includes(w)), denied = here1 >= 0 && t.slice(here1 + 1, here1 + 5).some((w) => W.NO.test(' ' + w + ' ')); // "मैंने उनको देखा नहीं है" denies nothing
          if (hit.length === 1 && q.options.length === 2 && (denied || NOT_HER.test(s))) return v(q.options.find((o) => o !== hit[0]).v, false);
          if (!hit.length && both && W.NO.test(s)) return null;
          if (hit.length === 1) return v(hit[0].v, t.length <= 6 && only(text, PLAIN, set('मां अम्मा अम्मी माई मइया मम्मी माता माताजी पिता पिताजी बाबूजी पापा पत्नी पति की के से का को ने वाली पहली दूसरी बडी छोटी बेटा बेटी लडका लडकी बच्चा बच्चे संतान पेट जन्म दिया उनकी उसकी इनकी अपनी सगी तीनों mother father wife husband first second son daughter of from is the her his child real'), new Set([...W.split(hit[0].hi), ...W.split(hit[0].en)])));
        }
        return hit.length === 1 ? v(hit[0].v, t.length <= 6 && (hit[0].v === 'none' || (!W.NO.test(s) && called(hit[0])))) : !hit.length && y === false && q.options.some((o) => o.v === 'none') ? v('none', t.length <= 6) : null;
      }
      case 'group': {
        const calm = String(text).replace(/(कोई |कुछ )?(दिक्कत|परेशानी) (की बात )?नहीं( है)?|नहीं (कोई|कुछ) (दिक्कत|परेशानी)|\bno (problem|issues?|worries)\b( at all)?/gi, ' ').replace(/^[\s,।.]+/, ''); // "no problem, both are fine"
        const r = calm.trim() ? (q.of === 'alive' ? living : adults)(c, q, calm, W.line(calm), W.split(calm), v) : null;
        if (r && someoneElse(c, q.ids, t)) return r.val && r.val.not && !whoIsNamed(c, q, t).length ? null : Object.assign(r, { sure: false }); // the news may be about the other person
        return r;
      }
      case 'check': return aCheck(c, q, text, s, t, v, framed);
      default: {
        if (q.ask === 'marriages' && / (गोद|adopted|adoption|adopt) /.test(s)) {
          const word = '(गोद|adopted|adoption|adopt)', no = '(ना|न|नहीं|नही|नहि|नै|नइखे|nobody|neither|none|ने(?= (?:ककरो|केकरो|किनको|किसी))|no|not|never|nor|without)', took = !new RegExp(` ${no} ((किसी|कोई|केकरो|ककरो|किनको|को|के|भी|बच्चा|बच्चे|any|a|an|child|one|did|he|she|ever|was|were|is|been|there|took|taken|anybody|anyone|in|second|marriage|other|only|nor|of|these|two|things) )*${word} | ${word} ((?!दूसरी|दोसर|शादी|बियाह|विवाह|marr)\\S+ ){0,3}(वोद|काहे|क्यों|कहां|why|${no.slice(1)} `).test(s);
          if (took) return v(true, framed); if (/^ (नहीं|नही|ना|no) गोद लि\S* (था|थे|थी|है|हैं) $/.test(s)) return v(true, false);
          // No adoption then. A second marriage is a yes only when it is said without a "no" of its own: "ना दूसरी शादी किए, ना किसी को गोद लिए".
          const again = (x, i) => { const z = i ? ` ${x.trim()} ` : ` ${x.trim()} `.replace(new RegExp(` ${no} ((किसी|कोई|केकरो|ककरो|किनको|को|के|भी|बच्चा|बच्चे|any|a|an|child) )*$`), ' '), m = z.search(/ (दूसरी|दुसरी|दोसर|दुबारा|दोबारा|दो|दू|2|3|second|two|twice|again) /); return m >= 0 && !W.NO.test(z.slice(Math.max(0, z.lastIndexOf(' ', m - 1)))); };
          return s.split(/ (?:गोद|adopted|adoption|adopt) /).some(again) ? v(true, false) : v(false, framed);
        }
        if (q.ask === 'marriages' && / (एक ही|एके|सिर्फ एक|केवल एक|बस एक|only one|only once|just one|once) /.test(s) && !/ (गोद|adopted|adopt) /.test(s)) return v(false, framed && !YES1.test(s)); // "हाँ, एक ही" is one marriage
        if (q.ask === 'dispute' && / (जीत|जीते|जीता|खत्म|खतम|फैसला|सुलझ|सुलझा|सुलझी|निपट|निपटा|सुलह|समझौता|settled|(is|was|got|all) over|won|finished|resolved|closed) /.test(s)) return v(/ (फैसला|सुलझ\S*|निपट\S*|खत्म|खतम|सुलह|समझौता|settled|over|finished|resolved|closed) (\S+ ){0,2}(नहीं|नही|ना|not|yet) | (नहीं|नही|not|never) (\S+ ){0,2}(फैसला|सुलझ\S*|निपट\S*|settled|over|finished|resolved|closed) /.test(s), false); // "हाँ केस था, जीत गए": asked back
        if (q.ask === 'dispute' && y === false && /^ (नहीं|नही|ना|no) /.test(s) && / (झगडा|विवाद|केस|मुकदमा|झंझट|quarrel|dispute|case) (तो |भी )?(है|बा|चल|चलत|is|going) /.test(s) && t.filter((w) => W.NO.test(' ' + w + ' ')).length === 1) return v(true, false); // "नहीं, झगड़ा तो है"
        if (ABOUT[q.ask] && !ABOUT[q.ask].test(s)) { // a yes here stops the draft and sends people to the officer, so it has to be a plain one
          if (W.DEAD.test(s)) return null; // "तीन थे, एक नहीं रहा" is about somebody, not a no
          if (y !== false && q.ask === 'dispute' && / (मिल के|मिलके|मिलकर|मिलजुलकर|मेल|एकता|प्रेम|साथ|together|ठीक|ठीके|बढिया|शांति|शांत|मिलजुल|fine|good|well|peaceful|peace) /.test(s)) return v(false, false); // "सब ठीक है": no quarrel
          if (y === true) return v(true, only(text, BARE) && !FIXED.test(s) && (YES1.test(s) || t.length <= 2));
        }
        if (q.ask === 'marriages') {
          if (/ (एक ही|एके|सिर्फ एक|केवल एक|बस एक|only one|only once|just one|once) /.test(s) && !/ (गोद|adopted|adopt) /.test(s)) return v(false, framed);
          const took = / (गोद|adopted|adopt) /.test(s) && s.replace(/^ (जी |अरे )?(नहीं|नही|ना|न|no) /, ' ').split(/ (?:पर|लेकिन|मगर|मुदा|बाकिर|बस|सिर्फ|केवल|but|only|just) /).map((x) => ` ${x.trim()} `).find((x) => / (गोद|adopted|adopt) /.test(x));
          if (y === false && took && !W.NO.test(took) && !/ (सोचा|socha|चाहा|चाहते|wanted|thought|planned) /.test(took)) return v(true, false); // "नहीं पर बच्चा गोद लिया था"
          if (y !== false && / (दो|दूसरी|दुबारा|दोबारा|गोद|two|twice|second|adopted) /.test(s)) return v(true, framed);
        }
        if (topic === TOPIC.family && y == null && (W.sex(text) || W.numbers(text).length)) return W.numbers(text).some((x) => x.n > 25) ? null : v(true, framed);
        if (topic === TOPIC.family && y === false && !UNWED.test(s) && !/ (बच्चा|बच्ची|child|kid|baby) (ही |सा )?(था|थी|रहे) | (was|he s|she s) (still |just |only )?an? (child|kid|baby) /.test(s)) { // a wrong yes only leads to the next questions; a wrong no loses heirs
          const m = MATE.test(s), k = KIDS.test(s) || / (लडका|लडके|लडकी|लडकियां|लइका|लइकी|औलाद|बाल|issue) /.test(s), rest = s.replace(/^ ((नहीं|नही|ना|न|no|nope|अरे|जी) )+/, ' ');
          if (m && k && / (no|not any|without) (issue|child|children|kids?|son|daughter)|(बच्चा|बच्चे|संतान|औलाद) (तो |भी |कोई )*(नहीं|नही|ना) |(कोई|एक भी) (बच्चा|संतान|औलाद) (नहीं|नही)/.test(s) && !/ (no|without) (wife|husband)|(पत्नी|पति|शादी) (तो |भी )*(नहीं|नही|ना) /.test(s)) return v(true, framed); // "wife only, no issue"
          if ((m || k) && t.length > 2 && !/ (नहीं|नही|नाहीं|ना|न|नै|नइखे|नइखन|no|not|nor|never) /.test(rest)) return v(true, true); // "नहीं, सिर्फ़ एक बेटी है"
          if (m !== k) return v(true, true); // "पति भी नहीं रहे", "पत्नी थी, अब नहीं है", "बच्चे नहीं हुए": the other half is still to be asked
        }
        if (topic === TOPIC.family && y === false && MATE.test(s) !== KIDS.test(s) && NO_KIDS.test(s) !== NO_MATE.test(s) && !UNWED.test(s)) return framed && KIDS.test(s) ? v({ childless: true }, true) : v(true, true); // only half was answered: "बच्चे नहीं हैं" says nothing about a widow, "पत्नी नहीं है" nothing about children
        if (topic === TOPIC.family && y === false && MATE.test(s) && KIDS.test(s) && !TOGETHER.test(s) && !UNWED.test(s) && t.filter((w) => /^(नहीं|नही|नाहीं|नै|नइखे|न|ना|no|not|never)$/.test(w)).length === 1) return v(true, true); // one of the two is a yes
        // "सब ठीक है" is no quarrel, "एक शादी हुई थी" is one marriage, "बस ठीक है" is enough; and "झगड़ा है, मुकदमा नहीं" is a quarrel.
        const nots = t.filter((w) => /^(नहीं|नही|नाहीं|नै|नइखे|न|ना|no|not|never)$/.test(w)).length, halves = (a, b) => nots === 1 && new RegExp(` (${a}) `).test(s) && new RegExp(` (${b}) `).test(s) && !new RegExp(` ((${a}) ((शादी |बियाह |marriage )?(या |और |or |and |आ ))?(कोई )?(${b})|(${b}) (या |और |or |and |आ )?(कोई )?(${a})) `).test(s);
        const yes = (ok) => y === true && YES1.test(s) && t.length <= 2 ? null : y === true && !ok ? v(/ (ठीक|ठीके|सही|शांति|आराम|शांत|बढिया|अच्छा|राजी|मिलकर|मिलजुल|fine|good|right|peace|peaceful) /.test(s) ? false : true, false) : null;
        if (q.ask === 'dispute') {
          if (halves('झगडा|विवाद|झंझट|लफडा|quarrel|dispute|fight', 'मुकदमा|केस|कोर्ट|कचहरी|case|court')) return v(true, only(text, PLAIN, topic));
          const w = yes(/झगड|विवाद|झंझट|लफड|मुकदम|केस|कोर्ट|कचहरी|कब्ज|चल रहा|चलत|चलि|quarrel|dispute|fight| case | court /.test(s) || /^ (जी )?(है|बा|अछि|छै) $/.test(s)); if (w) return w;
        }
        if (q.ask === 'will') {
          if (y === false && nots === 1 && / (लिखी|लिखे|लिखा|बनाई|बनवाई|वसीयत|विल|will) (तो |भी |ही )?(है|थी|था|थे|गए|is|was) (?!(?:not|no|नहीं|नही|ना) )/.test(s.replace(/ (नहीं|नही|न|ना|no) (\S+ )?(लिखी|लिखे|लिखा|बनाई|बनवाई|will) /g, ' नहीं '))) return v(true, false); // "लिखी थी, काग़ज़ नहीं है"
          const w = yes(/ (वसीयत|वसियत|विल|will) | लिख| बनव?ा|छोड/.test(s) || /^ (जी )?(है|था|थी|बा|अछि|था तो सही) $/.test(s)); if (w) return / (ठीक|सही) /.test(s) ? null : w;
        }
        if (q.ask === 'marriages') {
          if (halves('दो|दूसरी|दुबारा|दोबारा|two|second', 'गोद|adopted|adoption|adopt')) return v(true, only(text, PLAIN, topic));
          if (y !== false && !/ (गोद|adopted|adoption|adopt|दूसरी|और) /.test(s) && W.numbers(text).length === 1 && W.numbers(text)[0].n === 1 && / (शादी|विवाह|बियाह|बिआह|ब्याह|पत्नी|marriage|wife) /.test(s)) return v(false, t.length <= 6); // "एक शादी हुई थी"
          const w = yes(/ (दो|दू|दूसरी|दुबारा|दोबारा|गोद|two|twice|second|adopted|adoption) /.test(s)); if (w) return /^ (हां|हं|yes|yeah|yep) /.test(s) ? w : null; // "शादी हुई थी": one, or more?
        }
        if (q.ask === 'nextgen' && y === true && !/जोड|लिख|add|write/.test(s) && (ONLY.test(s) || / (इतना|इतने|काफी|enough) /.test(s))) return v(false, false);
        const said = /^ (हां|हं|yes|yeah|yep) /.test(s) && !W.NO.test(s) && !FIXED.test(s) && !CHAT.test(s) && t.length <= 8 && (!ABOUT[q.ask] || ABOUT[q.ask].test(s)); // a will or a quarrel sends people to the officer, so a yes with other words in it has to be about that
        return v(y, said || (framed && (y === false || YES1.test(s) || t.length <= 5)));
      }
    }
  }

  const LIFE = / (जन्म|जनम|जन्मे|पैदा|शादी|बियाह|ब्याह|विवाह|रिटायर|born|birth|married|marriage|wedding|retired) /; // another year of that life
  const BESIDE = / (साल|बरस|बरिस|बरख|वर्ष|years?) (बाद|पहले|पहिले|पहिने|पूर्व|after|before|later|earlier) | (के|से) (पहले|पहिले|पहिने|पूर्व|बाद) | (before|after|since|until|till) /; // "1987 की बाढ़ के एक साल बाद", "2000 के पहले"
  // "पिताजी 2015 में गुज़रे, माँ का याद नहीं", "उसकी शादी 2005 में हुई थी": a year, but not the one that was asked for.
  const otherDay = (p, s) => { const x = W.sex(s); return !!(x && p && p.sex && x !== p.sex) || / (शादी|बियाह|ब्याह|विवाह|जन्म|जनम|पैदा|born|birth|married|marriage) | (बेटा|बेटी|बच्चा|लडका|लडकी) (\S+ ){0,3}(हुआ|हुई) /.test(s) || (DONT_KNOW.test(s) && / (पिता|पिताजी|बाबूजी|दादाजी|भाई|मां|दादी|बहन|father|mother|brother|sister|papa) /.test(s)); };
  function aYear(text, s, t, v) {
    const val = W.year(text, VV.thisYear), forget = DONT_KNOW.test(s);
    if (!val) return forget ? { skip: true, sure: only(text, PLAIN, FORGET) && !W.numbers(text).length } : null;
    const round = val.year % 100 === 0 && W.numbers(text).find((x) => x.n === val.year);
    if (round && round.next && !/^\d+$/.test(t[round.at]) && !W.STOP.has(round.next)) return null; // "उन्नीस सौ" and a number word we do not know is not 1900
    if (LIFE.test(s) && forget) return { skip: true, sure: false }; // "born in 1930, I don't know when he died"
    const nums = W.numbers(text), years = new Set(nums.filter((x) => x.n >= 1850 && x.n <= VV.thisYear).map((x) => x.n));
    const other = LIFE.test(s) || (!forget && W.NO.test(s)) || (years.size > 0 && BESIDE.test(s)) || / (पिछले|last) (\S+ ){0,3}(पिछले|पहले|last) /.test(s) || / (अगले|अगला|उसके बाद|बाद में|से पहले|पहिने|next year|year after|year before|before that|after that) /.test(s) || (years.size > 1 && !/ (या|or) /.test(s)) || (!years.size && nums.filter((x) => x.n > 1).length > 1 && !/ (या|or) /.test(s) && nums[1].at - nums[0].end > 1);
    return v(forget || val.than ? { year: val.year, about: true } : val, !other && !val.than && !FIXED.test(s) && t.length <= 14);
  }

  const ONE_SEX = /^(बेटा|बेटे|बेटवा|बेटी|बेटियां|बिटिया|लडका|लडके|लडकी|लडकियां|लइका|लइकी|धिया|पुत्र|पुत्री|भाई|भाय|भइया|बहन|बहिन|बहनें|sons?|daughters?|boys?|girls?|brothers?|sisters?)$/;
  const NEITHER = / (न|ना|no) (बेटा|बेटे|बेटी|sons?|daughters?|boys?|girls?) (और |आ |and )?(न|ना|no) (बेटा|बेटे|बेटी|sons?|daughters?|boys?|girls?) | (बेटा|बेटे|बेटी) (और |या |आ )?(बेटा|बेटी|बेटियां) (कोई |कुछ |भी )*(नहीं|नही|ना|नइखे|नै) /;
  const NO_CHILD = / (बच्चा|बच्चे|संतान|औलाद|child|children|kids?|issue) (\S+ )?(नहीं|नही|ना|न|नइखे|नै) | (no|not any|not have any|without) (child|children|kids?|issue) | (कोई|कवनो|कउनो|केहू|कियो|एको|एक भी|not even|not a) (गो |ठो |टा |one |single )*(नहीं|नही|ना|न|नइखे|नै|one|child) |बेऔलाद|निःसंतान|निसंतान/;
  const THEIR_KIDS = / (उसका|उसकी|उसके|ओकर|ओकरा|उनकी|उनके|his|her|he|she) (\S+ ){0,2}(बेटा|बेटे|बेटी|बेटियां|बच्चा|बच्चे|लडका|लडके|लडकी|लडकियां|sons?|daughters?|children|kids?|boys?|girls?) | (बेटे|बेटी|लडके|लडकी|भाई|बहन) (का|की|के) /;
  function aCount(text, s, t, v) {
    const val = W.count(text), nums = W.numbers(text), kid = /^(बेटा|बेटे|बेटी|बेटियां|बच्चे|बच्चा|लडका|लडके|लडकी|लडकियां|लइका|लइकी|धिया|संतान|sons?|daughters?|children|kids?|boys?|girls?)$/;
    if (!val || val.n > 25) return DONT_KNOW.test(s) ? { skip: true, sure: only(text, PLAIN, FORGET) } : null;
    if (!val.n) { // "बेटा नहीं हुआ, बेटियाँ हैं", "नहीं, 1998 में", "अब कोई नहीं बचा", "नहीं बताना": none of these is "no children"
      const kin = t.filter((w) => ONE_SEX.test(w)), last = t.length - 1;
      if (nums.some((x) => x.n > 25) || / (अब|अभी|बचा|बची|बचे|बचल|now|left|yet) /.test(s) || (kin.length && !(kin.length === 1 && last && t[last] === 'बेटा') && !NEITHER.test(s))) return null;
      if (!only(text, PLAIN, TOPIC.family, TOPIC.child) && !NO_CHILD.test(s)) return null;
      if (kin.length) return v(val, false);
    }
    if (DONT_KNOW.test(s) || FIXED.test(s) || flips(s) || (W.DEAD.test(s) && nums.length > 1)) return v(val, false); // are the dead among them? Say the total back
    if (!nums.length) return v(val, only(text, PLAIN, TOPIC.family, TOPIC.child));
    if (/ (साल|बरस|बरिस|years?|minute|मिनट|महीना|months?) /.test(s)) return v(val, false);
    if (nums.length > 1 && (t.slice(nums[0].end + 1, nums[nums.length - 1].at).some((w) => /^(नहीं|नही|ना|नै|no|not)$/.test(w)) || THEIR_KIDS.test(s))) return v(val, false); // "दो बेटे, नहीं, तीन बेटे", "एक बेटा है, उसकी दो बेटियाँ हैं"
    if (/ (गोद|adopted|adopt) /.test(s)) return v(val, false);
    if (/ (मेरा|मेरी|मेरे|हमरा|चाचा|मामा|मौसा|फूफा|ताऊ|काका|my|uncle|cousin) | (भाई|बहन|बेटे|बेटी|brother|sister|son) (का|की|के|s) /.test(s)) return v(val, false); // whose children are these?
    if (/ (और|आ|and) (\S+ )?(बेटी|बेटियां|बेटे|बेटा|लडकी|लडकियां|daughters?|sons?)( (भी|है|हैं|थी|थे|थीं|also|too))* $/.test(s) && !W.small(t[t.findIndex((w) => /^(और|आ|and)$/.test(w)) + 1])) return v(val, false); // "दो बेटे और बेटी भी"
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
    // "अनीता देवी नहीं रहीं" is not about रामपरी देवी: somebody else's name is taken out first, and a surname alone names nobody.
    const mine = new Set(ways.flatMap((z) => z.map((n) => n[0]))); t = t.slice();
    for (const p of VV.live(c)) if (!q.ids.includes(p.id)) for (const n of [p.name, p.latin, W.latin(p.name || '')].filter(Boolean).map((x) => W.split(x))) if (n[0] && !mine.has(n[0])) for (let i = 0; i < t.length; i++) if (t[i] === n[0]) for (let j = 0; j < n.length && t[i + j] === n[j]; j++) t[i + j] = '·';
    const exact = new Set(ways.flat(2)), said = (w) => t.some((x) => x === w || (!exact.has(x) && x.startsWith(w) && x.length - w.length < 3)), shared = (w, i) => ways.some((z, j) => j !== i && z.flat().includes(w));
    return q.ids.filter((_, i) => ways[i].some((n) => n.some((w, k) => said(w) && !shared(w, i) && !(k > 0 && W.surname(w))) || (n.length && n.every(said))));
  }
  const names = (c, q) => new Set(q.ids.flatMap((id) => { const p = VV.get(c, id); return [...W.split(p.name || ''), ...W.split(p.latin || ''), ...W.split(W.latin(p.name || ''))]; }));
  const EVERYONE = / (दोनों|दुनू|दूनो|दुनो|सब|सभी|both|all) (लोग |जन |अब |ही |का |के |of them |are |have |were )*(गुजर|नहीं रह|नही रह|देहांत|निधन|स्वर्गवास|मर |चल बस|died|dead|expired|passed|no more)/, SOME = / (बाकी|सिर्फ|केवल|बस|अलावा|सिवा|others?|rest|except|but|only) /;
  const BOTH = / (दोनों|दोनो|दुनू|दूनो|दुनो|both) /, PARENT = / (मां|अम्मा|अम्मी|माई|मइया|माता|माताजी|मम्मी|पिता|पिताजी|बाबूजी|बाबुजी|बाउजी|बाप|पापा|अब्बा|सास|ससुर|दादा|दादी|mother|mom|mummy|father|dad|papa|parents) /; // "माँ बाबूजी दोनों गुज़र गए"
  const HOME = / (यहां|यहीं|इहां|एहिजा|घर|घरे|गांव|बाहर|here|home|live|lives|stay|stays|रहता|रहती|रहते|रहेला|रहेली|रह रहा|रह रही|रह रहे) /, WITH = / (साथ|पास|बीच|with) /; // "मीना यहाँ नहीं रहती": living, somewhere else. "अब साथ नहीं हैं" can mean either, so it is asked
  // "सुरेश की माँ नहीं रहीं" is about his mother, "मीना के पति गुज़र गए" about nobody on this list. Neither is about the person named.
  const OF = / (का|की|के|उसका|उसकी|उसके|उनका|उनकी|उनके|इनका|इनकी|इनके|ओकर|ओकरा|उनकर|his|her|their|s) (पति|पत्नी|बीवी|घरवाली|घरवाला|मेहरारू|मरद|मां|अम्मा|अम्मी|माई|माता|माताजी|मम्मी|पिता|पिताजी|बाबूजी|पापा|बेटा|बेटे|बेटी|बच्चा|बच्चे|भाई|भइया|बहन|बहिन|सास|ससुर|दामाद|बहू|देवर|ननद|नाती|पोता|husband|wife|mother|mom|father|dad|son|sons|daughter|daughters|child|children|kids|brother|sister|in law|uncle|aunt) /;
  function whose(c, q, id, l) { // which of the people asked about that relative is
    const of = / (मां|अम्मा|अम्मी|माई|माता|माताजी|मम्मी|mother|mom|पिता|पिताजी|बाबूजी|पापा|father|dad) /.test(l) ? VV.get(c, id).parents : / (पति|पत्नी|बीवी|घरवाली|घरवाला|मेहरारू|मरद|husband|wife) /.test(l) ? VV.spouses(c, id).map((x) => x.id) : / (बेटा|बेटे|बेटी|बच्चा|बच्चे|son|sons|daughter|daughters|child|children|kids) /.test(l) ? VV.kids(c, id).map((x) => x.id) : null;
    return of && of.filter((x) => q.ids.includes(x));
  }
  // A "नहीं" about something else is no news of a death: "सुरेश काम नहीं करता", "गीता ठीक नहीं है". Only a bare one is: "महेश नहीं है".
  const UNWELL = / (ठीक|ठीके|सही|नीक|fine|well|good|ok|okay|healthy) /, WELL_NOW = / (ठीक|सलामत|अच्छे|अच्छी|अच्छा) (है|हैं|बा|बाडी|बाडे|छथि) /;
  const NOT_DEAD = / (मरी|मरे|मरा|गुजरी|गुजरे|गुजरा) (तो |थोडे |थोडी )?(नहीं|नही)(?! रह) | (नहीं|नही) (मरी|मरे|मरा|गुजरी|गुजरे|गुजरा) | not (dead|died|expired) | (isn|hasn|didn) t (dead|died|die|expired|expire) /;
  // Whose death is it? The word after का says: "गीता का लड़का गुजर गया", "उनकी घरवाली नहीं रही". But "महेश का देहांत", "उनकी तो मौत हो गई" are about the person.
  const POSS = /^(का|की|के|s|उसका|उसकी|उसके|उनका|उनकी|उनके|इनका|इनकी|इनके|ओकर|ओकरा|उनकर|हुनकर|his|her|their)$/, FILL = /^(तो|त|भी|ही|अब|अभी|पहले|पहिले|पिछले|इसी|उसी|साल|बरस|बरिस|महीने|में|को|जी|बहुत|कब|already|also|recently)$/;
  const DEATH = /^(वफात|मरहूम|मरहूमा|प्यारे|प्यारी|देहांत|देहान्त|निधन|स्वर्गवास|मौत|मृत्यु|इंतकाल|इन्तकाल|इंतेकाल|इन्तेकाल|death)$/, NOBODY = /^(back|home|away|कब|स्वर्ग|सिधार|नहीं|नही|न|ना|नै|नइखे|नइखन|गुजर|मर|मरि|चल|है|हैं|थे|थी|गुजरे|गुजरने|गुजरला|मरे|मरने|मरला|जाने|साथ|पास|बीच|बाद|लिए|बारे|यहां|घर|no|not|never|passed|died|dead|expired)$/;
  const EN_KIN = / (husband|hubby|wife|son|daughter|kids?|child|children|baby|boy|girl|mother|father|mom|dad|in law|grandson|granddaughter) /;
  const DIED = / (देहांत|देहान्त|निधन|स्वर्गवास|मौत|मृत्यु|इंतकाल|इन्तकाल|वफात|सिधार|गुजर|मर|मरि|मरल|मरला|मुअल|मुइल|चल बस|शांत हो|खत्म हो|खतम हो|एक्सपायर|expire|expired|died|dead|passed|no more|(नहीं|नही|न|ना) (रह|रहे|रही|रहा|रहीं))(?= )/;
  function kinDied(l) {
    const w = l.replace(/ (दिल|पेट|गले|फेफडे|खून|किडनी|लीवर) (का|की|के) /, ' ').trim().split(' ');
    return EN_KIN.test(l) || w.some((x, i) => {
      if (!POSS.test(x) || (x === 's' && !i)) return false;
      let j = i + 1; while (j < w.length && (FILL.test(w[j]) || W.small(w[j]) != null)) j++;
      if (j >= w.length || NOBODY.test(w[j]) || DEATH.test(w[j])) return false;
      const d = w.findIndex((y, k) => k > j && DEATH.test(y));
      return d < 0 || RELATIVE.test(' ' + w[j] + ' ') || w.slice(j, d).some((y) => /^(का|की|के)$/.test(y)); // "महेश की एक्सीडेंट में मौत", but "गीता के मालिक की मौत"
    });
  }
  // Only the owner's wife or husband is "माँ" or "पिताजी" here, never a son or daughter: "मोहन ठीक है माँ गुज़र गईं", "मैं मोहन हूँ पिताजी नहीं रहे" are not about मोहन.
  const HERS = / (मां|अम्मा|अम्मी|माई|मइया|माता|माताजी|मम्मी|पत्नी|बीवी|घरवाली|मेहरारू|सास|mother|mom|mummy|wife) /, HIS = / (पिता|पिताजी|बाबूजी|बाबुजी|बाउजी|पापा|अब्बा|पति|मरद|घरवाला|ससुर|father|dad|papa|husband) /;
  const elses = (c, id, l) => { const p = VV.get(c, id), her = HERS.test(l), his = HIS.test(l); return (her || his) && (!!VV.blood(c, p) || (p.sex === 'f' && his) || (p.sex === 'm' && her)); };
  function living(c, q, text, s, t, v) {
    const gone = new Set(), fine = new Set(), one = q.ids.length === 1, several = new Set(W.numbers(text).filter((x) => x.n >= 1850 && x.n <= VV.thisYear).map((x) => x.n)).size > 1, said = W.year(text, VV.thisYear), when = several || (said && said.than) || (one && / (मां|मम्मी|अम्मा|अम्मी|माई|माताजी|दादी|दादीजी|नानी|चाची|पत्नी|बहन|भाई|चाचा|mother|mom|wife|grandmother|sister|brother|uncle|aunt) (भी|also|too) | (भी|also|too) /.test(s)) ? null : said; // "वो नहीं रहे, माँ भी पिछले साल गुज़र गईं": the year is hers
    const known = names(c, q);
    if (s.search(W.NOT_DEAD) >= 0) return v({ all: true }, false); // "अभी देहांत नहीं हुआ है", "he is not dead"
    if (one && / (था|थे|थी|थीं|was|were) /.test(s) && !W.DEAD.test(s) && !W.NO.test(s) && !/ (है|हैं|हूं|बा|बाडे|बाडी|बाडन|छथि|is|are|am) /.test(s)) return v({ not: q.ids, when: null }, false); // "थे", "yes he was"
    if (one && W.NO.test(s) && W.ALIVE.test(s) && !W.DEAD.test(s)) return v({ all: true }, false); // "no, he is living"
    if (one && / (जिंदा|जीवित|zinda|jinda) (कहां|थोडे|थोडी|कैसे|कब) /.test(s)) return v({ not: q.ids, when }, false); // "ज़िंदा कहाँ, अब नहीं हैं"
    if (one && W.ALIVE.test(s) && W.DEAD.test(s) && !/ (not|no longer) (alive|living) |(जीवित|जिंदा) (नहीं|नही)/.test(s)) return v({ all: true }, false); // "this one is alive, the other twin died"
    if (one && /^ (नहीं|नही|ना|no|nope) /.test(s) && W.DEAD.test(s) && / (मेरी|मेरे|मेरा|हमार|हमारी|हमारे|हमर|my|our) (\S+ )?(मां|माई|अम्मा|माता|माताजी|पिता|पिताजी|बाबूजी|बाबू|दादा|दादाजी|दादी|नाना|नानी|पति|पत्नी|mother|father|mom|dad|papa|grandfather|grandmother|husband|wife) /.test(s)) return v({ not: q.ids, when }, false); // "no, my mother is no more": she is the one asked about
    if (one && / (चले ग|चल ग|चली ग|चलि ग)/.test(s) && / (छोड|छोडकर|छोडि|भगवान|ऊपर|दुनिया|god) /.test(s)) return v({ not: q.ids, when }, false); // "हमको छोड़कर चले गए"
    if (/ (छोडकर|छोडके|छोड (के|कर)|अलावा|सिवा|सिवाय|except|other than|apart from) /.test(s) && !W.DEAD.test(s)) { const n = whoIsNamed(c, q, t); if (n.length && n.length < q.ids.length) return v({ not: n, when: null }, false); } // "सब ज़िंदा हैं, राजमती को छोड़ के"
    const mine = new Set(q.ids.flatMap((id) => { const p = VV.get(c, id); return [p.name, p.latin, W.latin(p.name || '')].map((n) => W.split(n || '')[0]); })), others = VV.live(c).filter((p) => !q.ids.includes(p.id)).flatMap((p) => [p.name, p.latin, W.latin(p.name || '')].map((n) => W.split(n || '')[0])).filter((n) => n && !mine.has(n));
    let prevDead = false, elsewhere = false, last = [], apart = false, bad = false, each = false, sure = !FIXED.test(s) && !DONT_KNOW.test(s) && !several;
    if (NOT_DEAD.test(s)) return v({ all: true }, false);
    const alive = YES1.test(s) || W.ALIVE.test(s) || WELL_NOW.test(s);
    for (const seg of sentences(c, text)) {
      const u = W.split(seg), l = W.line(seg);
      if (!u.length) continue;
      const here = whoIsNamed(c, q, u); if (!here.length && others.some((n) => u.includes(n))) { elsewhere = true; sure = false; last = []; prevDead = W.DEAD.test(l); continue; } // "दिनेश महतो गुज़र गए", when that is known already
      const about = here.length ? here : last, dead = W.DEAD.test(l), no = W.NO.test(l), left = !dead && / (चल गइल|चलि गइल|चलि गेल|चल (गया|गई|गए)|चलि (गया|गई|गए))/.test(l);
      if (here.length) last = here;
      // Bhojpuri "चल गइल" is passed away, or gone to Delhi: with a place or a reason beside it, gone somewhere
      if (!dead && here.length && / (चले|चली|चला|चल|चलि) (गए|गई|गया) /.test(l) && u.some((w) => /^(19|20)\d\d$/.test(w))) { bad = true; sure = false; here.forEach((id) => gone.add(id)); continue; } // "फ़िरोज़ 2021 में चले गए"
      const away = !dead && ((no && HOME.test(l)) || (left && u.some((w) => !known.has(w) && !W.STOP.has(w) && !/^(चल|चलि|चले|चली|जवाने|जवानी|बचपन|बचपने|जल्दी|पहले|पहले|उमर|उम्र|गया|गई|गए|हमको|हमरा|हमें|छोड\S*)$/.test(w) && !/^गइल/.test(w))));
      if (away || left || (no && !dead && WITH.test(l))) sure = false;
      if (away) { apart = true; about.forEach((id) => fine.add(id)); continue; }
      const at = l.search(dead ? DIED : W.NO), head = at > 0 ? l.slice(0, at) + ' ' : '', lead = head && (!here.length || whoIsNamed(c, q, W.split(head)).length) ? head : l; // "महेश गुज़र गया, उसकी पत्नी है": what comes after is not who died
      const own1 = here.length === 1 ? u.findIndex((w) => { const p = VV.get(c, here[0]); return [p.name, p.latin, W.latin(p.name || '')].some((n) => w === W.split(n || '')[0]); }) : -1;
      const appos = own1 > 0 && /^(मां|माई|मइया|अम्मा|अम्मी|माता|माताजी|मम्मी|पिता|पिताजी|बाबूजी|भाई|भैया|बहन|बहिन|दीदी|पत्नी|पति|दादा|दादी|नाना|नानी|चाचा|चाची|बुआ|फुआ|wife|husband|mother|father|brother|sister|uncle|aunt|grandfather|grandmother)$/.test(u[own1 - 1]) && !/^(का|की|के|उसका|उसकी|उसके|उनका|उनकी|उनके|s|his|her|their)$/.test(u[own1 - 2] || '');
      const also = l.match(/^(.*?) (भी|also|too) /), half = also && !dead && !no && prevDead && !W.ALIVE.test(also[1] + ' ') && !/ (ठीक|है|हैं|fine) /.test(also[1] + ' ') ? whoIsNamed(c, q, W.split(also[1])) : []; // "अवधेश मर गया, रघुनी भी, हम ठीक हैं"
      if (half.length && prevDead) { bad = true; sure = false; half.forEach((id) => gone.add(id)); continue; }
      prevDead = dead;
      if (!dead && !no && here.length === 1 && W.DEAD.test(s) && u.some((w) => /^(19|20)\d\d$/.test(w)) && !W.ALIVE.test(l)) { bad = true; sure = false; gone.add(here[0]); continue; } // "Batasho Devi expired in 1971 and Shivpujan Rai in 2010"
      if (!appos && (dead || no || left) && here.length && OF.test(lead)) {
        const them = here.length === 1 ? whose(c, q, here[0], lead) : null; sure = false;
        if (them && them.length === 1) { bad = true; gone.add(them[0]); fine.add(here[0]); } else if (them && !them.length) { apart = true; fine.add(here[0]); } else bad = each = true;
        continue;
      }
      if (!appos && (dead || no || left) && (about.length === 1 || one) && here.length < 2 && kinDied(lead)) { sure = false; apart = true; about.forEach((id) => fine.add(id)); continue; }
      const k0 = u.findIndex((w) => W.NO.test(' ' + w + ' ')), k1 = u.findIndex((w, i) => k0 >= 0 && i > k0 && /^(उसका|उसकी|उसके|उनका|उनकी|उनके|वो|वह|हम|मैं|his|her|their|he|she|i|we)$/.test(w)), said1 = k1 > 0 ? u.slice(0, k1) : u; // "महेश नहीं है, उसका बेटा है"
      const bare = said1.every((w, i) => known.has(w) || /^(and|but|the|now|पर|लेकिन|मगर|मुदा|और|बाकी|तो|जी|मां|माई|मइया|अम्मा|अम्मी|मम्मी|माता|माताजी|पिता|पिताजी|बाबूजी|दादा|दादी|नाना|नानी|चाचा|चाची|बुआ|फुआ|भैया|दीदी|बहन|हमार|हमर|हमारी|हमारे|हमारा|मेरी|मेरा|मेरे|my|mother|father|brother|sister)$/.test(w) || PLAIN.has(w) || TOPIC.alive.has(w) || LEFT_ALIVE.has(w) || W.small(w) != null || (i === said1.length - 1 && /^(भाई|बहन|जी)$/.test(w))) && !UNWELL.test(' ' + said1.join(' ') + ' ');
      const gone1 = / अब (नहीं|नही|न|ना|नै|नहि|नइखे|नइखन)( है| हैं| बा| छथि)? $/.test(l); // "हार्ट अटैक आया था, अब नहीं हैं"
      if (no && !dead && !left && !bare && !gone1 && !WITH.test(l) && !/ (बच|बचा|बचे|बची|बचल) /.test(l) && (here.length || (one && alive))) { sure = false; apart = true; about.forEach((id) => fine.add(id)); continue; }
      if (no && !dead && !left && !bare && !gone1 && one && !here.length && !W.NO.test(' ' + u[0] + ' ') && !WITH.test(l) && !/ (बच|बचा|बचे|बची|बचल) /.test(l)) return null; // "काम नहीं करता": asked again
      const who = here.length ? here : one ? q.ids : last;
      if ((dead || no || left) && (who.some((id) => elses(c, id, l)) || (here.length && / (मैं|हूं|i am|i m|myself) /.test(l)))) { bad = each = true; continue; } // somebody else has died
      if (no && !dead && !left && !WITH.test(l)) { // a "नहीं" about something else: "रेखा ठीक नहीं है" is ill, "मोहन काम नहीं करता" is not dead either
        if (/ (ठीक|ठीके|स्वस्थ|well|fine|healthy) /.test(l)) { apart = true; sure = false; who.forEach((id) => fine.add(id)); continue; }
        if (who.length && !/ बच/.test(l) && u.some((w) => !known.has(w) && ![PLAIN, NAMING, TOPIC.alive].some((x) => x.has(w)))) { bad = each = true; continue; }
      }
      if ((dead || no) && RELATIVE.test(l)) sure = false;
      if (dead || no || left) { bad = true; about.forEach((id) => gone.add(id)); if ((!dead && u.length > 4) || (here.length > 1 && / (ठीक|there|well|fine|living|alive|जीवित) /.test(l))) sure = false; } // good and bad news in one breath
      else if (here.length && (W.ALIVE.test(l) || W.YES.test(l) || / (ठीक|there|well|fine|here) /.test(l))) here.forEach((id) => fine.add(id));
    }
    const just = !one && s.match(/ (?:only|सिर्फ|केवल|बस|खाली) (.*?) (?:are |is |ही |अभी |अब )?(?:living|alive|left|जीवित|जिंदा|बचे|बची|बचा) /), left1 = just && whoIsNamed(c, q, W.split(just[1]));
    const alone = !one && W.DEAD.test(s + ' ') | / (चले|चल|गुजर|नहीं|नही) /.test(s) && s.match(/ (?:सिर्फ|केवल|बस|खाली|only) (.*?) (?:है|हैं|बा) /), left2 = alone && W.split(alone[1]).every((w) => known.has(w) || /^(और|तो|ही|अब|अभी|हम)$/.test(w)) ? whoIsNamed(c, q, W.split(alone[1])) : [];
    if (left2.length && left2.length < q.ids.length) return v({ not: q.ids.filter((id) => !left2.includes(id)), when: null }, false); // "अब तो खाली मुरलीधर है, अहिल्या देवी और बच्चा दोनों चले गए"
    if (left1 && left1.length && left1.length < q.ids.length) return v({ not: q.ids.filter((id) => !left1.includes(id)), when: null }, false); // "only Punam and Upendra are living"
    if (each) return one ? null : v({ no: true }, false);
    if (one && W.DEAD.test(s) && / (मां|मम्मी|अम्मा|माई|पिताजी|बाबूजी|पापा|दादा|दादाजी|दादी|नाना|नानी|चाचा|चाची|mother|father|grandfather|grandmother|uncle|aunt) (अभी |अब |तो |भी |is |still )*(हैं|है|बा|बाडी|बाडन|living|alive|there|जिंदा|जीवित) /.test(s)) sure = false; // "माँ नहीं रहीं, बाबूजी हैं"
    if (elsewhere && !apart && !bad && (one || !/ (बाकी|सब|सभी|हैं|बा|ठीक|rest|others?|all|fine|well|okay) /.test(s))) return null; // news about somebody else only
    if ((apart || elsewhere) && !bad) return v({ all: true }, false); // "सब हैं पर मीना यहाँ नहीं रहती"
    if (one && bad && !gone.size && !W.DEAD.test(s) && !W.NO.test(s)) return v({ not: q.ids, when }, false); // "चल गइली"
    const named = whoIsNamed(c, q, t), rest = q.ids.filter((id) => !named.includes(id));
    if (named.length && rest.length && !bad && / (सिर्फ|केवल|बस|खाली|only|just) /.test(s) && !/ (सब|सभी|all|everyone|everybody) /.test(s) && only(text, PLAIN, TOPIC.alive, known, LEFT_ALIVE)) return v({ not: rest, when: null }, false); // "बस मीना ही है": the others have died
    if (named.length === 2 && gone.size && / (दोनों|दुनू|दूनो|दुनो|both) /.test(s) && !/ (सब|सभी|all) /.test(s)) return v({ not: named, when: null }, false); // "मोहन सोहन दोनों नहीं रहे"
    if (named.length && !one && W.DEAD.test(s) && EVERYONE.test(s)) return v({ no: true }, false); // "सब गुज़र गए, बस गीता है"
    if (named.some((id) => !gone.has(id) && !fine.has(id)) || [...gone].some((id) => fine.has(id))) { if (gone.size && !one) return v({ no: true }, false); sure = false; }
    if (gone.size) return v({ not: [...gone], when: gone.size === 1 && when ? when : null }, sure && gone.size < 2); // more than one death is always said back
    if (!named.length && !one && W.DEAD.test(s)) return EVERYONE.test(s) && !SOME.test(s) && t.length <= 7 && !PARENT.test(s) && (q.ids.length === 2 || !BOTH.test(s)) ? v({ not: q.ids, when: null }, sure && !RELATIVE.test(s)) : v({ no: true }, false);
    if (W.DEAD.test(s) || W.NO.test(s)) return one ? v({ not: q.ids, when }, sure && (W.DEAD.test(s) ? !RELATIVE.test(s) : only(text, PLAIN, TOPIC.alive))) : v({ no: true }, sure && only(text, PLAIN, TOPIC.alive));
    const good = YES1.test(s) || W.ALIVE.test(s) || / (ठीक|ठीके|well|fine|healthy) /.test(s) || (/ (सब|सभी|सबे|सभ|सारे|दोनों|दुनू|दूनो|all|both) /.test(s) && / (है|हैं|बा|बाडी|छथि|are) /.test(s)) || (t.length <= 3 && W.YES.test(s));
    if (named.length && named.length < q.ids.length) sure = false;
    return good ? v({ all: true }, sure && only(text, PLAIN, TOPIC.alive, names(c, q))) : null;
  }
  // Still a child, in so many words. "छोटा" alone may be the younger brother, so it has to be all that is said, or come after "अभी".
  const MINOR = /नाबालिग| (minors?|underage|under age) /, YOUNG = / (अभी|अबहीं|अबहिन|अभिन|अखनी|अखन|एखन|still|just|only) (तो |भी |बहुत |एकदम |a |very |too )*(छोट\S*|बच्च\S*|नन्ह\S*|लइका|small|little|young|kids?|child|children|baby|babies) |^ (नहीं |नही |ना |वो |वह |ये |यह |ऊ |सब |दोनों |तो |बहुत |no |not |he is |she is |they are |he s |she s |they re |very |too )*(छोटा|छोटी|छोटे|बच्चा|बच्ची|बच्चे|small|little|young|a child|a kid|kids|children|a baby)( है| हैं| बा| बाडे| बाडी| छथि| अछि| अभी| still| yet)* $| (एक|दो|कुछ|one|two|some) (तो |is |are |of them is |of them are )?(छोटा है|छोटी है|छोटे हैं|small|minor|नाबालिग)| (स्कूल|कक्षा|क्लास|school|class) /;
  // "अठारह साल से कम", "अठारह साल का नहीं हुआ", "अठारह का हो जाएगा": not yet. "नहीं, ज़्यादा है": more. "दस साल से शादीशुदा", "उसका दस साल का लड़का", "मुझसे दस साल छोटी": not an age of theirs.
  const NOT_YET = / (से|than) (तो |भी |अभी )?(कम|kam|छोट\S*|नीचे) | (साल|बरस|बरिस|years?) (कम|से नीचे) | (less than|below|under|younger than|not|not yet|isn t|will be|turning|about to be|going to be) (even |only |yet )?(18|eighteen)| (हो|होइ|भ) (जाएग|जाई|जायत)\S* | होने (वाल\S*|में) | होखे वाल/;
  const NO_AFTER = / (18|अठारह|अट्ठारह|eighteen) (\S+ ){0,4}(नहीं|नही|ना|न|नै|नहि|नइखे|not) /, MORE_THAN = / (नहीं|नही|ना|न|no|nope) (\S+ ){0,2}(ज्यादा|ऊपर|बडी|बडा|बडे|अधिक|older|above|more|elder|over) /;
  const THEIR_KID = / (का|की|के|उसका|उसकी|उसके|उनका|उनकी|उनके|ओकर|उनकर|s|his|her|has|have) (\S+ ){0,3}(लडका|लडकी|लडके|लइका|लइकी|boy|girl|kid|baby|son|daughter) /, IS_AGE = / (साल|बरस|बरिस|वर्ष|years?|yrs?) (old |(का|की|के) (है|हैं|हो|होगा|होगी|बा|थी|था) )/;
  const NOT_AGE = / (साल|बरस|बरिस|वर्ष|years?|yrs?) (से|पहले|पहिले|हो|हुए|छोट\S*|बड\S*|ago|back|younger|elder|older than) | since | (का|की|के) (\S+ ){0,2}(लडका|लडकी|लइका|लइकी|शादी|नौकरी|boy|girl|kid|baby) |शादी|शादीशुदा|ससुराल|नौकरी| (married|working|job|has a|have a|has) | (मुझसे|हमसे|हमरा से|उससे|उनसे) (\S+ ){1,3}(छोट|बड)/;
  function adults(c, q, text, s, t, v) {
    if (q.ids.length === 1 && (/^ ((वो|वह|ऊ|अभी|तो|त|he|she|is|s|still|only|a|just) )*(छोटा|छोटी|छोटे|छोट|बच्चा|बच्ची|small|kid|child|baby)( (है|हैं|ही|अभी|बा|now|only))* $/.test(s) || / (कम|kam) (है|होगी|होगा|बा|अछि) /.test(s))) return v({ not: q.ids }, false);
    const one = q.ids.length === 1, a = W.age(text), nums = W.numbers(text), named = whoIsNamed(c, q, t), min = VV.pack.adultAge, n = a ? a.age : nums.length === 1 ? nums[0].n : null;
    const under = (age, ok) => (one || named.length ? v({ not: one ? q.ids : named, age, only: !one && !/ (बाकी|सब|सभी|सारे|दूसरे|rest|others?|all|only|except) /.test(s) }, ok) : v({ no: true }, false)); // only: nothing was said about the others
    const less = / (से (कम|छोटा|छोटी|छोटे|नीचे)|less|under|below|younger) /.test(s), more = / (से (ऊपर|उपर|ज्यादा|ज्यादे|अधिक|बेसी|बडा|बडी|बडे)|above|over|more|older|plus) /.test(s);
    if (nums.length === 1 && less && n <= min) return W.NO.test(s) ? null : under(null, one && t.length <= 8 && !FIXED.test(s)); // "अठारह से कम"
    if (nums.length === 1 && more && n === min && !named.length) return W.NO.test(s) ? (one ? under(null, false) : v({ no: true }, false)) : v({ all: true }, !FIXED.test(s) && (one || only(text, PLAIN, TOPIC.adult))); // the question's own words
    if (!one && named.length) { // "आदित्य 14 का है और अनन्या 11 की", "नगमा बड़ी है बाकी आरिफ और सानिया छोटे हैं"
      const first = (id) => { const p = VV.get(c, id); return t.findIndex((w) => [p.name, p.latin, W.latin(p.name || '')].some((n) => w === W.split(n || '')[0])); }, at = named.map((id) => [id, first(id)]).filter((x) => x[1] >= 0).sort((a, b) => a[1] - b[1]);
      const word = at.map(([id, i], k) => { const seg = t.slice(i + 1, k + 1 < at.length ? at[k + 1][1] : t.length), num = seg.map((w) => (/^\d+$/.test(w) ? +w : W.small(w))).find((x) => x != null && x > 1 && x < 100); return num != null ? (num < min ? 'y' : 'g') : seg.some((w) => /^(छोट\S*|नाबालिग|बच्चा|बच्ची|बच्चे|minors?|small|young|kids?|child)$/.test(w)) ? 'y' : seg.some((w) => /^(बड|बडा|बडी|बडे|बालिग|सयान|सयाना|सयानी|जवान|older|adults?|grown|big)$/.test(w)) ? 'g' : ''; });
      for (let k = word.length - 2; k >= 0; k--) if (!word[k]) word[k] = word[k + 1]; // "आरिफ और सानिया छोटे हैं"
      const small = at.filter((_, k) => word[k] === 'y').map((x) => x[0]); if (small.length && small.length < named.length + 1 && (word.includes('g') || small.length > 1)) return v({ not: small, age: null, only: at.length < q.ids.length && !/ (बाकी|सब|सभी|rest|others?|all) /.test(s) }, false);
    }
    const grown = / नाबालिग (तो |अब |भी )*(नहीं|नही|ना|नइखे|नइखन) | (not|isn t|aren t|no longer) (a |an )?(minors?|underage) /.test(s);
    if (!one && !named.length && !grown && MINOR.test(s) && / (दोनों|दुनू|दूनो|सब|सभी|both|all) /.test(s)) return v({ not: q.ids, age: null }, false); // "both are minor"
    if (MINOR.test(s) || YOUNG.test(s)) return grown ? v({ all: true }, false) : under(a && n < min ? n : null, one && !FIXED.test(s) && ((MINOR.test(s) && t.length <= 6) || (a && n < min && t.length <= 8)));
    if (!one && nums.length > 1 && nums.every((x) => x.n > 0 && x.n < min) && !named.length && !NOT_AGE.test(s)) return nums.length === q.ids.length ? v({ not: q.ids, age: null }, false) : v({ no: true }, false); // "बेटा पंद्रह का है, बेटी बारह की"
    if (RELATIVE.test(s)) return v({ all: true }, false); // an age or a "no" may belong to the husband or a child
    if (one && nums.some((x) => x.n === min) && nums.every((x) => x.n <= min) && (NOT_YET.test(s) || NO_AFTER.test(s))) return v({ not: q.ids }, nums.length === 1 && t.length <= 8);
    if (one && a && a.age > min && NO_AFTER.test(s.replace(new RegExp(` ${nums[0].n} `), ' 18 ').replace(/ (\S+) (साल|बरस|years?) /, ' 18 $2 '))) return null; // "बीस साल का नहीं हुआ": eighteen or nineteen?
    if (MORE_THAN.test(s) && !nums.some((x) => x.n < min) && !/ (ज्यादा|ऊपर|बडी|बडा|बडे|अधिक) (तो |भी )?(नहीं|नही|ना|न) /.test(s)) return v({ all: true }, false);
    if (a && a.age < min && (THEIR_KID.test(s) || (NOT_AGE.test(s) && !IS_AGE.test(s)))) return one ? v({ all: true }, false) : null;
    if (a && one && nums.every((x) => x.n >= min) && !FIXED.test(s) && !/ (अगले|अगला|next|पहले) /.test(s)) return v({ all: true }, true); // "चालीस पैंतालीस की होगी"
    if (a && nums.length === 1) {
      if (n >= min) return one ? v({ all: true }, !/ (अगले|next) /.test(s)) : null;
      return under(n, !FIXED.test(s) && (one || named.length === 1));
    }
    if (nums.length === 1 && n > 0 && n < min && / (का|की|के|साल|बरस|बरिस|छोटा|छोटी|छोट|years?|only|just|is) /.test(s) && !/ (साल|बरस|बरिस|years?) (से|पहले|बाद|हो|हुए|ago|back) | (for|since|from) \S+ years? /.test(s)) return under(n, false); // "छोटा है, 14 का ही तो हुआ है"
    const y = W.yesNo(text), framed = !nums.some((x) => x.n < min) && only(text, PLAIN, TOPIC.adult, names(c, q)) && !flips(s) && !FIXED.test(s);
    if (y === false && / (कोई|कवनो|और|अउर|nobody|none|anyone|else|more) /.test(s)) return null; // "और कोई नहीं" is about something else
    if (y === false) return one ? v({ not: q.ids }, framed && t.length <= 3) : v({ no: true }, framed && t.length <= 3);
    if (y && !YES1.test(s) && ((nums.some((x) => x.n > 0 && x.n < min) && !NOT_AGE.test(s)) || / (छोटा|छोटी|छोटे|कम|नाबालिग|small|little|young|younger|minors?) /.test(s))) return one ? v({ not: q.ids }, false) : v({ no: true }, false); // "आर्यन बारह साल का है अनन्या नौ साल की है"
    return y ? v({ all: true }, framed && (YES1.test(s) || t.length <= 5) && (!named.length || named.length === q.ids.length)) : null;
  }
  // "महेश नहीं, मुकेश" corrects a name; "सब ठीक है" confirms them all.
  function aCheck(c, q, text, s, t, v, framed) {
    const at = t.findIndex((x) => /^(नहीं|नही|नाहीं|नै|नहि|ना|not|no)$/.test(x)), there = VV.live(c).filter((p) => p.name && t.some((x) => x === W.split(p.name)[0] || x === W.split(p.latin || '-')[0] || x === W.split(W.latin(p.name))[0]));
    const parts = text.replace(/['’]s(?=\s)/g, ' s').replace(/(^|\s)(नहीं|नही|नाहीं|नै|नहि|ग़लत|गलत|nahi|nahin|nhi|not|no|wrong|galat)(?=\s|,|$)/gi, ' , '), fresh = W.people(parts.split(/([\s,]+)/).map((w) => (there.some((p) => W.same(w, p.name.split(' ')[0]) || W.same(w, (p.latin || '').split(' ')[0]) || W.same(w, W.latin(p.name).split(' ')[0])) ? ',' : w)).join('')).filter((x) => !VV.live(c).some((p) => W.same(p.name, x.name) || W.same(p.latin, x.name)));
    if (fresh.length && (!there.length || (fresh.length === 1 && / (का|की|के|से) /.test(s) && !/ (गलत|जगह|wrong|instead) /.test(s))) && / (भूल|भुला|भूले|नाम (नहीं|नही|नइखे) (है|बा|था)|(और|अउर|आउर) (रहे|रहल|रहली|बा)|भी (\S+ )?(भाई|बहन|बहिन|बेटा|बेटी) (था|थी|है)|छूट|छूटा|छूटी|छूटल|छुट|रह गया|रह गई|रह गए|एक और|और (था|थी|थे|है|हैं)|भी (था|थी|थे|है|हैं)|जोडना|जोडिए|जोड|नहीं (आया|आई|लिखा|लिखी|लिया)|one more|another|also|missing|missed|left out|forgot|forgotten|add) /.test(s)) return v({ add: fresh }, false); // "एक भाई और था दिनेश": left out, not a wrong name
    const KIN = 'बेटा|बेटे|बेटी|लडका|लडके|लडकी|पत्नी|घरवाली|पति|बहू|दामाद|पोता|पोती|नाती|son|daughter|wife|husband', NEAR = 'भाई|बहन|बहिन|बाद|brother|sister', who1 = there.length === 1 ? W.split(there[0].name)[0] : '';
    const kinOf = (k) => who1 && (new RegExp(` (का|की|के|s|उसका|उसकी|उसके|उनका|उनकी|उनके|his|her) (एक |बडा |बडी |छोटा |छोटी )?(${k}) `).test(s) || new RegExp(` (${who1}|${W.latin(who1).toLowerCase()}) (son|daughter|wife|husband|brother|sister) `).test(s) && new RegExp(k).test(s));
    if (fresh.length === 1 && kinOf(NEAR) && VV.kids(c, c.owner).some((k) => k.id === there[0].id)) return v({ add: fresh }, false); // "सुरेश का भाई दिनेश नहीं आया"
    if (there.length === 1 && fresh.length === 1 && !kinOf(KIN) && (at >= 0 || / (गलत|wrong) /.test(s))) {
      const twice = t.filter((w) => w === who1 || w === W.latin(who1).toLowerCase()).length > 1, long = twice && W.people(parts).map((x) => x.name).find((n) => W.split(n).length > 1 && (W.split(n)[0] === who1 || W.split(n)[0] === W.latin(who1).toLowerCase())), to = long || fresh[0].name; // the whole of "सुरेश कुमार", not "कुमार"
      return v({ rename: [{ id: there[0].id, name: to }] }, t.length <= 7 && W.split(to).length <= 3 && only(text, PLAIN, TOPIC.check, NAMING, new Set([...W.split(there[0].name), ...W.split(there[0].latin || ''), ...W.split(W.latin(there[0].name)), ...W.split(to)])));
    }
    if (q.ask === 'fixName' && fresh.length === 1 && there.length < 2 && !kinOf(KIN)) { // "say the right one": take it for the name it sounds most like, and ask
      const said = W.people(text)[0], to = there[0] && said && / /.test(said.name) && W.split(said.name)[0] === W.split(there[0].name)[0] ? said.name : fresh[0].name; // "लक्ष्मी देवी" for लक्ष्मी
      const far = (p) => W.distance(W.latin(p.name).toLowerCase(), W.latin(to).toLowerCase()), near = there[0] || VV.live(c).filter((p) => p.name).sort((a, b) => far(a) - far(b))[0];
      if (near) return v({ rename: [{ id: near.id, name: to }] }, false);
    }
    if (/ (no|not any|without) (mistakes?|errors?|problem) /.test(s) || / (गलती|गलत|कमी) (तो |भी |कुछ |कोई )*(नहीं|नही) /.test(s)) return v(true, !/ (पर|लेकिन|मगर|but|except) /.test(s) && t.length <= 10); // "you have read it correctly, there is no mistake"
    const amiss = W.NO.test(s) || /गलत|गलती|छूट|छुट|रह गया|रह गई|रह गए|बाकी|जोड|बदल|की जगह/.test(s) || / (wrong|mistake|missing|add|change|instead|पर|लेकिन|मगर|मुदा|बाकिर|but|except) /.test(s), well = / (सही|ठीक|ठीके|बिल्कुल|बिलकुल|एकदम|right|correct|fine|perfect|okay|ok|affirmative) /.test(s);
    if (!amiss && (well || YES1.test(s))) return v(true, framed || (well && !there.length && t.length <= 10)); // "जी सब सही बताया", "हाँ इतना ही परिवार है"
    if (there.length || fresh.length) return v(false, false);
    if (/ (गलत|गलती|wrong|mistake) (तो |है |भी |कुछ |कोई )*(नहीं|नही|ना|नइखे)( है| बा)? $| (nothing|not|no) (is )?(wrong|mistakes?) $/.test(s)) return v(true, false); // "ग़लत तो नहीं है"
    if (/^ (नहीं|नही|ना|no) (सब |तो |अब |it s |its |that s )*(ठीक|सही|fine|right|correct|okay|ok) (है|हैं|बा|है जी) $/.test(s)) return v(true, false); // "नहीं, ठीक है"
    const y = W.allRight(text);
    return v(y, y ? framed : !framed && t.length > 2 && !/गलत|wrong|mistake/.test(s) ? false : !/ (right|correct|fine|good|perfect|सही|ठीक) /.test(s) || / (not|नहीं|नही) (right|correct|सही|ठीक) |(सही|ठीक) (नहीं|नही) /.test(s)); // a wrong "no" only leads to "which name?"
  }

  // What was understood, said back as a question. Used when the reader is unsure and there is no AI to ask.
  function echo(c, q, val) {
    const E = VV.pack.echo, two = (k, f) => VV.both(E[k], f || {}), who = (ids) => (l) => ({ list: VV.list(c, ids.map((id) => VV.get(c, id)).filter(Boolean), l) });
    const gone = new Set((val && val.people ? val.people : val && val.name ? [val] : []).filter((x) => x.name && x.status === 'dead').map((x) => x.name)), late = (n, l) => (gone.has(n) ? (l === 'en' ? 'the late ' : 'स्वर्गीय ') : '') + (l === 'en' ? W.latin(n) : n); // if a death is going to be written down, it is said back too
    const names = (val && val.people ? val.people : val && val.name ? [val] : []).map((x) => x.name).filter(Boolean);
    if (names.length === 1 && val.loose && / /.test(names[0])) return two(q.kind === 'spouse' ? 'onePerson' : 'oneName', (l) => ({ name: l === 'en' ? W.latin(names[0]) : names[0] }));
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

  // The reply to "is that right?": true, false, or null when it is an answer of its own. Only a plain yes is a yes:
  // "जिंदा हैं", "झगड़ा है" and "हाँ थी" put a wrong guess right. About several people that means asking about each.
  const PLAIN_YES = set('हां हं हा हंजी जी अरे है हैं बा अछि छै सही सहिये ठीक ठीके बिल्कुल बिलकुल एकदम पक्का यही वही यहे इहे सब बात नाम यस ओके करेक्ट राइट समझे समझा समझी सुना सुने बोले बोला बोली कहा लिखा लिख लिखिए लीजिए लो दो दीजिए दीं yes yeah yep ya ok okay right correct sure exactly fine perfect true absolutely that thats s it is this all you r u are got');
  const AGREE = / (हां|हं|हा|हंजी|जी|सही|सहिये|ठीक|ठीके|बिल्कुल|बिलकुल|एकदम|पक्का|यही|वही|यहे|इहे|यस|ओके|करेक्ट|राइट|yes|yeah|yep|ya|ok|okay|right|correct|sure|exactly|fine|perfect|true) /;
  function agrees(c, q, g, text) {
    const s = W.line(text).replace(/( (बेटा|बेटी|भाई|भैया|बाबू|सर|साहब|मैडम|sir|madam|beta))+ $/, ' '), y = W.allRight(text), v = g.val, r = parse(c, q, text), x = r && r.val;
    if (/^ (जी |अरे )?(हां|हं|yes|yeah|yep) /.test(s) && W.NO.test(s) && !/गलत|सही|ठीक|wrong|right|correct/.test(s) && ((x != null && JSON.stringify(x) === JSON.stringify(v)) || (v && v.not && W.DEAD.test(s) && !W.ALIVE.test(s)))) return true; // "हाँ, नहीं रहे"
    if (y === false) return false;
    if (AGREE.test(s) && only(s, PLAIN_YES) && !(q.of === 'alive' && / (ठीक|ठीके) (हैं|बाडी|छथि) /.test(s))) return 'yes'; // of a person, "ठीक हैं" is "she is well"
    if (y == null || x == null) return y && AGREE.test(s) ? true : null;
    if ((v && v.not && x.not) || JSON.stringify(x) === JSON.stringify(v)) return true;
    return q.kind === 'group' && q.ids.length > 1 ? 'each' : null;
  }

  Object.assign(VV, { parse, echo, agrees });
})(typeof globalThis !== 'undefined' ? globalThis : this);
