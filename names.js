// Several people in one breath: "सुरेश महेश और गीता", "अनिल बेटा है मीना बेटी है".
// Speech arrives without commas, so this decides where one person ends and the next begins.
// When that is only a guess, the list is marked loose and the page says the names back before writing them down.
(function (g) {
  'use strict';
  const VV = (g.VV = g.VV || {}), W = VV.words;
  const spelt = (w) => W.norm(w).replace(/[नम]्(?=[क-ह])/g, 'ं'); // राजेन्द्र, राजेंद्र
  const sound = (w) => W.latin(w).toLowerCase().replace(/[^a-z]/g, '').replace(/ee|ii/g, 'i').replace(/oo|uu/g, 'u').replace(/aa/g, 'a').replace(/w/g, 'v').replace(/ph/g, 'f').replace(/sh/g, 's').replace(/(.)\1+/g, '$1');
  const list = (s) => { const a = s.split(/\s+/).filter(Boolean), hi = new Set(a.map(spelt)), en = new Set(a.map(sound)); return (w) => (/[\u0900-\u097F]/.test(w) ? hi.has(spelt(w)) : en.has(sound(w))); };

  const TITLE = list('मोहम्मद मुहम्मद मो अब्दुल शेख सैयद सय्यद मोहम्मद mohd md'); // goes with the name after it
  const LAST = list(`देवी कुमारी कुमार सिंह सिंग सिन्हा प्रसाद यादव लाल राम खातून परवीन बेगम बीबी बानो साह शाह साव महतो झा मिश्र मिश्रा शर्मा वर्मा गुप्ता ठाकुर दास पासवान मांझी राय रॉय तिवारी पांडे पांडेय पंडित दुबे द्विवेदी त्रिवेदी चतुर्वेदी चौधरी
    अंसारी खान अली आलम हुसैन अहमद अख्तर रविदास चौरसिया पटेल कुशवाहा श्रीवास्तव प्रजापति विश्वकर्मा मंडल सहनी साहनी चौहान रजक राउत भगत केसरी ओझा उपाध्याय शुक्ला शुक्ल सहाय सिद्दीकी कुरैशी मंसूरी फारूकी हक रहमान रसूल केवट मल्लाह निषाद पाल सैनी जैन अग्रवाल मेहता मलिक मौर्य मौर्या उरांव मुंडा टुडू हेम्ब्रम सोरेन मुर्मू khatun khatoon hussain husain chaudhary choudhary ansari parvin`);
  const FORE = list('राम जय शिव ओम चंद्र राज कृष्ण हरि सत्य सूर्य नूर फूल नंद मेहरून कमरून जैबुन'); // first halves of almost any name: राम प्रकाश, शिव मंगल
  const TWIN = list('प्रकाश किशोर मोहन शंकर नारायण नाथ बहादुर चंद्र चंद चरण दयाल भूषण रंजन बाबू बालक स्वरूप प्रताप मुरारी बिहारी कांत देव राज सागर आनंद रतन निवास विलास नंदन सुंदर लखन पूजन जीत कृष्ण शरण सेवक अवतार जतन गोपाल गोविंद भारती प्रिया रानी कली मती लता जहां आरा निशा निसा नेसा ज्योति'); // second halves, though some are names of their own
  const HALF = list('उमा गौरी कमल नवल बृज ब्रज मदन जगत विश्व अमर केदार बैजनाथ प्रेम गंगा लक्ष्मी श्याम देव राधे सीता शैल हीरा लाल जमुना अयोध्या काशी विद्या शशि चंद्र'); // first halves that are also names by themselves: उमा शंकर, but "सीता गीता" is two
  const GIVEN = list(`सुरेश महेश दिनेश रमेश राजेश मुकेश नरेश गणेश उमेश कमलेश अखिलेश अवधेश मिथिलेश नीलेश शैलेश ब्रजेश बृजेश राकेश लोकेश योगेश जितेश हितेश रितेश नीतेश नितेश मनीष आशीष सतीश गिरीश जगदीश हरीश अनिल सुनील कपिल निखिल अखिल विमल निर्मल अमित सुमित रोहित मोहित ललित अजित अजीत रंजीत रणजीत विश्वजीत संजीत संजय अजय विजय धनंजय मृत्युंजय विनय अभय राहुल रोहन सोहन सचिन नितिन विपिन बिपिन नवीन प्रवीण अरुण वरुण तरुण करण किरण पवन गगन चंदन विशाल विकास आकाश अविनाश कैलाश सुभाष आलोक अशोक विवेक अभिषेक दीपक पंकज नीरज धीरज सूरज मनोज सरोज अनुज पीयूष संतोष प्रमोद विनोद सुबोध सुधीर रणधीर महावीर राजीव संजीव प्रदीप संदीप कुलदीप दिलीप रवि शशि भोला बबलू डबलू गुड्डू पप्पू राजू सोनू मोनू टिंकू रिंकू पिंकू छोटू बिट्टू मुन्ना चुन्नू मुन्नू लल्लन कल्लू
    हरेंद्र नरेंद्र सुरेंद्र महेंद्र वीरेंद्र बीरेंद्र धर्मेंद्र जितेंद्र राजेंद्र सत्येंद्र शैलेंद्र उपेंद्र योगेंद्र देवेंद्र रवींद्र अरविंद विष्णु लक्ष्मण भरत अर्जुन कुंदन रामू श्यामू हेमंत प्रशांत सुशांत निशांत रजनीश आदित्य अंकित अंकुर अंकुश आयुष आर्यन आरव विहान कुणाल गौरव सौरभ वैभव प्रभात विक्रम विक्की सनी प्रिंस राघव माधव केशव राजा
    इरफान इमरान सलीम शमीम नसीम वसीम कलीम अलीम रहीम करीम आफताब महताब शहबाज सरफराज नौशाद इरशाद दिलशाद शमशाद फिरोज शाहिद जाहिद राशिद साजिद वाजिद माजिद आरिफ आसिफ काशिफ अशरफ तौकीर तनवीर जहांगीर नजीर मुनीर शब्बीर बशीर रिजवान सलमान उस्मान फैजान अरमान गुलजार अनवर अकबर असगर जफर मजहर परवेज जावेद मुश्ताक अशफाक रफीक शफीक तारिक सादिक इदरीस यूनुस यूसुफ इलियास इब्राहिम इस्माइल दानिश फरहान अयान जीशान रेहान कामरान
    सीता गीता मीना रीना टीना बीना वीणा नीना वीना लीना रेखा सुलेखा राधा सुधा श्रद्धा कमला विमला निर्मला उर्मिला शर्मिला प्रमिला सुशीला शीला लीला मंजुला चंपा आशा उषा मनीषा दिशा सुनीता अनीता बबीता सरिता कविता सविता ममता संगीता अमृता नम्रता पूनम शबनम नीलम सीमा रीमा हेमा रमा पूजा तनुजा गिरिजा अंजलि सोनाली रूपाली आरती प्रीति कीर्ति स्वाति तृप्ति शांति कांति जयंती बसंती फूलमती कौशल्या सुमित्रा सावित्री गायत्री सरस्वती पार्वती दुर्गा तारा माया छाया जया संध्या विद्या दिव्या काव्या सौम्या सुप्रिया रिया श्रेया नेहा स्नेहा प्रियंका अनन्या रेणु रेनू मीनू नीतू रितु ऋतु शालू मंजू अंजू संजू रंजू बिंदु इंदु मधु सोनी शिवानी रजनी रोशनी मोहिनी नंदिनी सुमन सोनम पायल काजल कोमल शीतल पल्लवी खुशबू खुशी गुड़िया मुन्नी पिंकी रिंकी डॉली जूली रूबी बेबी निक्की
    शबाना रुखसाना फरजाना रिजवाना सुल्ताना नगमा सलमा नजमा आसमा आयशा फातिमा जुबैदा नसीमा शमीमा हलीमा रेशमा शाहीन नाजनीन नसरीन यासमीन तरन्नुम तबस्सुम गुलशन सायरा रीता ऋता अंजना रंजना वंदना बंदना अर्चना कल्पना सपना साधना अल्पना सुषमा करिश्मा सुनैना लालमुनी बुधनी तेतरी तेतर लखपतिया देवंती फुलमतिया सुगिया मरछिया सोनामती दुलारी चिंता मालती भगमनिया पार्वती सुमित्रा जानकी द्रौपदी मुनिया बुचिया बिगन जोखन बुधन लगन झगरू फेकू मंगरू बुधु बुद्धू सोमारू शनिचर एतवारी नथुनी नथुन गनौरी सरयुग सुदामा रामप्रीत बासुदेव वासुदेव नागेंद्र नगीना परशुराम भुवनेश्वर तपेश्वर सिंहेश्वर जागेश्वर परमेश्वर बिंदेश्वर रघुनी छोटन लखन बिरजू बिरेंद्र कामेश्वर रामसखी लव कुश नीतीश नीतिश प्रियांशु प्रियांशी हरेराम सोनेलाल राजदेव नौशीन शिवनाथ रामप्रवेश हरिहर शकुंतला नईम सीताराम जैबुन सना कलावती शारदा रघुनाथ राजमती सुखदेव मीरा नाजिया विश्वनाथ रामसेवक ललिता मरियम परी बिनोद असलम रेहाना लखपति बृजनंदन राजमुनी नूरजहां लालबाबू रामबाबू साहिल राजकिशोर गोलू अंशु घनश्याम देवनंदन मोनी रामचंद्र फैसल नदीम सादिया रजिया जैनब फरहाना जमीला हरिनारायण खालिद रामाधार आमना शगुफ्ता रामलखन बृजमोहन रुकसाना फरहीन फुलवंती अकरम रामप्रसाद शकीला लालती रुखसार रामबली शिवनारायण यासीन रामस्वरूप सद्दाम लालपरी करीमुद्दीन इम्तियाज जमुना बंशी सरजू रामचंदर परबतिया किशुन लालजी इकबाल फुलमती हदीसा नंदकिशोर कमलकिशोर शाजिया सियाराम रामऔतार हिना टुनटुन शिवजी विमलेश फुलेसरी जनार्दन बिसुनदेव रामरती अमरनाथ रमाकांत उमाकांत शशिकांत चंद्रिका द्वारिका कपिलेश्वर अंतिमा रामाशीष रामनरेश सत्यनारायण राधिका बनारसी देवकी पारो शशिकला प्रेमलाल बद्री श्रवण सुजीत नूतन रामदुलारी कुसुम रामबालक शिवबालक फुलझरी राजकुमार राधेश्याम अमरेश परमिला शिवनंदन नसीबलाल सुखिया बंगाली प्रभावती धनेसरी इसराइल सिवनाथ रामनाथ सुरेंदर महेंदर उपेंदर रामबिलास प्रकास आभा विभा कपिलदेव सहदेव अमरजीत मंजीत गौतम बैद्यनाथ महबूब रोशन आदिल सानिया कृष्णा समर बिंदेश्वरी जगरनाथ निजामुद्दीन सलाहुद्दीन कुंती शिवपूजन फुलवा श्यामबाबू भुनेश्वर राजमणि मनोरंजन चितरंजन सबीना रुबीना अमीना हसीना जरीना सकीना मुमताज anjali priyanka ravi`);

  const FULL = /..(ेश|ेश्वर|ेसर|ेंद्र|ेंदर|नाथ|वती|मती|राम|श्याम|देव|नंदन|जीत|वीर|बीर|धर|कांत|बिलास|विलास|प्रवेश|प्रसाद|मुनी|ानंद|ूद्दीन|ुद्दीन)$/; // बिंदेश्वर, बैजनाथ, सोनमती: whole names by themselves
  const whole = (w) => GIVEN(w) || ((/[\u0900-\u097F]/.test(w) ? FULL.test(W.norm(w)) : /....(eshwar|eshvar|endra|ender|endar|nath|wati|vati|mati|deo|dev|nandan|jeet|jit|bir|veer|kant|vilas|pravesh|muni|uddin)$/i.test(w)) && !TWIN(w));
  // Ordinary words of speech. They are never part of a child's name here, but they do make the answer one to be said back.
  const ORDINARY = new Set(W.norm(`आ अ ई ओ उ ऊ फेर फेरु आउर अउर तब जाके उहो एहो इहे ओही जेकर जेकरा ओकरा ओकर उनका उनसे उससे इनसे इनको इन सबकी सबके सबका सबसे सबको दोनो तीनो चारो दुनु दुनो दुनू एक्के एके दुइये दूइए बेटिए बेटिये बिया चउथा चउथी चौथका जिसका जिसकी जिसके जिनका जिनकी जिनके जिसको जिसे जिनको जिन्हें पांचों पांचो छहों बोलें बचा बची बचे हमसे मुझसे तुमसे अजी सुनती सुनते सुनता जनम जन्म जनमा जनमते पैदा मरा लेते लेती उर्फ urf alias अकेला अकेली इकलौता इकलौती रख रखने रखना बताना बताने बोलना पूछ पूछना पूछकर पूछके हमको हमें मुझको मुझे उसको उनको अरे हां जी सुनो रुको चचेरा चचेरी ममेरा फुफेरा गोद सगा सगी अच्छा ठीक jisko jise jinko jiska jiski jiske jinka jo aa aata aati aaya aayi aaye niche neeche upar tisra tisri teesra chautha chauthi panchwa pehla pehli dusra dusri wala wali wale bachche bacche ek do teen char paanch गो ठो छौ पहिला पहिली पहिले पहिलका पहिलकी मंझिला मंझिली संझला संझली संझिला ज्येष्ठ कनिष्ठ जेठ जेठका बीचवाला सबसे
    नाम नांव असल असली घर घरेलू प्यार पुकार पुकारते बुलाते बुलाता बोलते बोलता बोले बोला कहते कहता कहलाते रखे रखा रखी रखल लिखिए लिखो लिख लीजिए बताते बताए बोलिए सुनिए देखिए देखो जानते मालूम याद भूल भुला भुलाइल गइनी गइली गइल गइलें भइल भइली बानी बाड़न बाड़ी हउवें हउवन रहलन रहलें रहली रहे रहल हईं हई हउए
    बच्चा बच्चे बच्चों संतान औलाद लइका लइकी लड़की लड़का जुड़वा जुड़वां जौंआ जौवा बचपन बचपने छुटपन जवान बूढ़ा बीमार बीमारी कुंवारा कुंवारी कुँवारी शादीशुदा बियाह ब्याह विवाह शादी ससुराल मायका नैहर बहू दामाद पोता पोती नाती भतीजा भतीजी भांजा भांजी
    था थी थे थीं हुआ हुई हुए हुईं हुवा गया गई गए गयी गये चुका चुकी चुके हो होगा होगी होता होती होते दिया दिए दी दे देता देती लिया लिए ली ले लेता करता करती करते करना करने कर पराया पराई धन किया किए पड़ता पड़ती पड़ा पड़ेगा रहता रहती रहते रहना रहा रही चल चला चली चले चलता चलाता चलाती चलाते जाता जाती जाते आता आती आते आया आई आए पढ़ता पढ़ती पढ़ते पढ़ पढ़ा पढ़ी पढ़ाई पढ़ाता पढ़ाती कमाता कमाते कमाती देखता देखती देखते बन बना बनी बने मर मरा मरी खतम खत्म गुजर गुजरे बसा बसी बसे मिला मिली लगा लगी लगता
    अब अभी तो भी ही जो कि बस सब सभी सारे कुल बाकी बाक़ी लेकिन पर मगर तक से को का की के में मे ने यहां वहां यहीं वहीं इधर उधर आज कल पहले बाद फिर साथ अलग दूर पास बाहर अंदर ऊपर नीचे आखिर आखिरी लास्ट फर्स्ट बीच बहुत कम ज्यादा सिर्फ केवल जरूर शायद मतलब यानी मने माने जैसे वैसे ऐसे कैसे क्या कौन कोई कुछ किसी साल बरस महीने दिन उम्र वाला वाली वाले ये यह वो वह इस उस इसका इसकी इसके उसका उसकी उसके उनकी उनके हम हमारा हमारी हमारे हमर हमरा मेरा मेरी मेरे
    काम नौकरी मजदूरी खेती दुकान व्यापार धंधा कंपनी फैक्ट्री फैक्टरी मिल स्कूल कॉलेज कालेज बैंक अस्पताल दफ्तर सरकारी प्राइवेट फौज सेना आर्मी रेलवे पुलिस टीचर मास्टरनी शिक्षक शिक्षिका डॉक्टर इंजीनियर ड्राइवर दर्जी सिलाई मिस्त्री किसान मजदूर गार्ड नर्स वकील इंटर मैट्रिक गांव शहर घर टोला मोहल्ला जिला विदेश परदेस परदेश दुनिया सूरत दिल्ली मुंबई बंबई कोलकाता कलकत्ता पटना मुजफ्फरपुर दरभंगा भागलपुर पूर्णिया कटिहार सहरसा सुपौल मधेपुरा मधुबनी समस्तीपुर बेगूसराय खगड़िया मुंगेर नालंदा नवादा जहानाबाद औरंगाबाद रोहतास सासाराम कैमूर बक्सर भोजपुर सारण छपरा सीवान सिवान गोपालगंज हाजीपुर वैशाली मोतिहारी चंपारण बेतिया सीतामढ़ी किशनगंज अररिया जमुई बिहार यूपी झारखंड बंगाल पंजाब हरियाणा गुजरात राजस्थान महाराष्ट्र असम नेपाल रांची धनबाद जमशेदपुर बोकारो लखनऊ कानपुर बनारस इलाहाबाद गोरखपुर नोएडा गुड़गांव लुधियाना जालंधर अमृतसर चंडीगढ़ अहमदाबाद पुणे बैंगलोर बेंगलुरु हैदराबाद चेन्नई सऊदी दुबई कतर कुवैत
    or teeno dono charo sabse sab ka ki ke ko se me mein hai hain tha thi the aur fir phir uske baad last first twin twins judwa both all boys girls boy girl kids children total only also actually basically so well like then after next and the a an is are was were has have had he she they his her their him who which that this these those not no yes sorry wait just mean means called call name names named pet nick nickname real full short home elder younger eldest youngest oldest middle big small little one two three four five six seven eight nine ten married unmarried single lives living live works work working job school college bank army delhi patna mumbai kolkata gaya muzaffarpur darbhanga surat pune bangalore died dead passed away late expired alive ago year years old age born son sons daughter daughters sister sisters brother brothers child wife husband`).split(/\s+/).filter(Boolean));
  const HONOUR = /^(दीदी|भैया|भइया|भईया|आपा|बाजी|चाचा|काका|ताऊ|बुआ|फुआ|फूफी|जी|didi|bhaiya|chacha|kaka|bua|uncle|aunty|aunt)$/; // "किरण दीदी", "मनोज भैया"

  const BREAK = /^(और|फिर|and|then|or|आउर|अउर|एवं|तथा|आ|फेर|फेरु)$/, IS = /^(है|हैं|था|थे|थी|थीं|बा|ह|रहे|is|are|was|were)$/;
  const SON = /^(चाचा|काका|ताऊ|uncle|बेटा|बेटे|बेटों|बेटवा|भाई|भाय|भइया|भैया|लडका|लडके|लइका|पुत्र|sons?|brothers?|boys?)$/, GIRL = /^(बुआ|फुआ|फूफी|आपा|बाजी|aunty|aunt|बेटी|बेटियां|बेटियों|बिटिया|बहन|बहिन|बहनें|दीदी|लडकी|लडकियां|लइकी|पुत्री|पुत्रियां|daughters?|sisters?|girls?)$/, kid = (w) => SON.test(w) || GIRL.test(w);
  const MANY_GIRLS = /^(बेटियां|बेटियों|बहनें|लडकियां|पुत्रियां|daughters|sisters|girls)$/, MANY_BOYS = /^(sons|brothers|boys)$/, MAYBE_BOYS = /^(बेटे|बेटों|लडके)$/; // "बड़े बेटे अनिल" is one son
  const HE = /^(छोटा|बडा|मझला|मंझला|संझला|छोटका|बडका|मझिला|मंझिला|पहला|पहिला|दूसरा|तीसरा|चौथा|पांचवां)$/, SHE = /^(छोटी|बडी|मझली|मंझली|संझली|छोटकी|बडकी|मझिली|मंझिली|पहली|पहिली|दूसरी|तीसरी|चौथी|पांचवीं)$/;
  const MARK = (w) => HE.test(w) || SHE.test(w) || /^(सबसे|छोट|बड|जेठ|ज्येष्ठ|कनिष्ठ|छोटे|बडे|मझले|दूसरे|तीसरे|चौथे|पहले|एक|नाम|first|second|third|fourth|fifth|youngest|eldest|elder|younger|name|named|other|उसका|उसकी|उसके)$/.test(w);
  const AFTER = /^(बाद|उससे|उनसे|ओकरा|ओकर|इसके|नीचे|niche|neeche|after|below|आखिर|last)$/; // "ओकरा बाद रामदेव"
  const OOPS = /^(नहीं|नही|ना|no|not|sorry|सॉरी|माफ|कीजिए|करिए|गलती|मतलब|i|mean|actually|wait|just|अरे|its|it|s|जी|nahi|nahin|मेरा|galti|से|rather|हो|गया|गई|गइल|भूल)$/, REAL = /^(जेकर|जिसका|जिसकी|जिनका|whose|असली|असल|real|full|पूरा)$/, PET = /^(घर|घरेलू|प्यार|पुकार|pet|nick|home)$/, ALIAS = /^(उर्फ|urf|alias)$/;
  const INLAW = /^(पति|पत्नी|बीवी|घरवाला|घरवाली|मेहरारू|मरद|बहू|दामाद|ससुर|सास|ससुराल|husband|wife)$/, PLACE = /^(में|मे|से|को|पर|तक|रहता|रहती|रहते|गया)$/, ALL = /^(दोनों|दोनो|तीनों|तीनो|चारों|चारो|दुनो|दुनु|सब|सभी|both|all)$/;

  function children(text, want, parent) { // parent: whose children they are, in case the answer names them too
    const raw = [], stop = []; // the words, and whether there is a comma or full stop before each
    let gap = false;
    for (const m of String(text || '').normalize('NFC').matchAll(/([^\s।,.!?;:"“”'‘’()\-–—/]+)|([।,.!?;])/g)) if (m[1]) { raw.push(m[1]); stop.push(gap); gap = false; } else gap = true;
    const key = W.split(text), n = raw.length, none = Object.assign([], { loose: false });
    if (!n || key.length !== n) return Object.assign(W.people(text), { loose: true });
    raw.forEach((w, i) => { if (/^(fua|phua|foofi|phuphi)$/i.test(w)) key[i] = 'फुआ'; });
    const no = (i) => /^(no|not|any|कोई|एको)$/.test(key[i - 1] || '') && (/^(no|not|any)$/.test(key[i - 1]) || /^(नहीं|नही|ना)$/.test(key[i + 1] || '')) || (/^(नहीं|नही)$/.test(key[i + 1] || '') && !/^(नहीं|नही)$/.test(key[i + 2] || '')), child = (i) => i >= 0 && i < n && kid(key[i]) && !no(i);
    const at = new Set(W.nameWords(raw, key).filter((i) => !ORDINARY.has(key[i]) && !ORDINARY.has(W.norm(raw[i])) && !HONOUR.test(key[i]) || LAST(raw[i]) && i > 0 && !stop[i] || key[i] === 'सूरत' && key[i - 1] === 'राम')), free = (i) => i >= 0 && i < n && at.has(i) && !BREAK.test(key[i]);
    raw.forEach((w, i) => { if (W.norm(w) === 'गया' && !stop[i + 1] && /^(प्रसाद|सिंह|लाल)$/.test(W.norm(raw[i + 1] || ''))) at.add(i);
      else if (/^(बाल|भगवान|बच्चा|bachcha|bhagwan)$/i.test(W.norm(w))) { if (i + 1 < n && !stop[i + 1] && (LAST(raw[i + 1]) || TWIN(raw[i + 1]))) at.add(i); else at.delete(i); } });
    const between = (a, b, f) => { for (let i = a; i < b; i++) if (f(i)) return true; return false; }, broken = (a, b) => between(a, b + 1, (i) => stop[i] && i > a - 1 && i > 0) || between(a, b, (i) => BREAK.test(key[i]));

    const word = (i) => sound(raw[i]);
    // Each stretch of name words, cut into people.
    const units = []; let guesses = 0, base = 0; // base: everything before it belongs to somebody already
    for (let i = 0; i < n; i++) {
      if (!free(i)) continue;
      let e = i + 1; while (free(e) && !stop[e]) e++;
      const before = units[units.length - 1];
      let from = i; while (from > base && !stop[from] && !BREAK.test(key[from - 1])) from--; // where this part of the sentence starts
      const lead = key.slice(from, i), theirs = before ? lead.findIndex((w) => /^(उसका|उसकी|उसके|उसको|उनका|उनकी|उनके|उनको|his|her|their)$/.test(w)) : -1, grand = theirs >= 0 && !AFTER.test(lead[theirs + 1] || '') && lead[theirs + 1] !== 'से' && lead.slice(theirs + 1).some((w) => /^(बेटा|बेटे|बेटी|लडका|लडकी|sons?|daughters?|child|children)$/.test(w)) && !lead.slice(theirs + 1).some((w) => /^(भाई|बहन|बहिन|brother|sister)$/.test(w)), inlaw = grand || lead.some((w) => INLAW.test(w)), told = lead.lastIndexOf('नाम') >= 0 && lead.some(kid); // "उसकी पत्नी पूनम", but "बेटी का नाम ममता"
      if (parent && word(i) === sound(parent.split(' ')[0]) ) { if (e - i > 2) { e = i + 1; while (free(e) && LAST(raw[e])) e++; } base = e; i = e - 1; continue; } // "रामेश्वर भाई के तीन बेटे"
      const follows = before && from === base && !stop[from] && !BREAK.test(key[from - 1] || ''); // the same breath as the person before
      if ((inlaw && (!told || grand)) || (follows && !lead.some((w) => kid(w) || MARK(w) || AFTER.test(w) || OOPS.test(w)) && !IS.test(key[i - 1])) || (before && PLACE.test(key[e] || '') && !GIVEN(raw[i])) || (before && /^(वो|वह|ऊ|he|she|who)$/.test(lead[0] || '') && !lead.some((w) => kid(w) || MARK(w) || AFTER.test(w)))) {
        if (before) before.rest = Math.min(before.rest == null ? n : before.rest, inlaw ? from : i);
        guesses += 1; base = e; i = e - 1; continue;
      }
      base = e;
      let u = null;
      for (let j = i; j < e; j++) {
        const p = raw[j - 1], w = raw[j];
        if (!u) { u = { a: j, b: j + 1, doubt: [] }; units.push(u); continue; }
        const ended = LAST(p) && u.b - u.a > 1;
        const own = whole(w), size = u ? u.b - u.a : 0;
        const opens = size > 1 && ((/^(राम|ram)$/i.test(w) && j + 1 < e && !LAST(raw[j + 1])) || TITLE(w) || (W.norm(w) === W.norm(p) && LAST(w))); // "राम जतन राम रतन"
        if (!opens && (TITLE(p) || LAST(w))) u.b = j + 1;
        else if (!ended && !opens && size === 1 && FORE(p)) { u.b = j + 1; if (GIVEN(w) && !TWIN(w)) u.doubt.push(j); }
        else if (!ended && !opens && size === 1 && HALF(p) && TWIN(w)) u.b = j + 1;
        else if (!ended && !opens && u.b - u.a === 1 && !own) { u.b = j + 1; u.doubt.push(j); } // "सुरेश मोहन": one name or two?
        else { if (!ended && !opens) guesses += own ? 0.01 : 1; u = { a: j, b: j + 1, doubt: [] }; units.push(u); }
      }
      i = e - 1;
    }
    if (!units.length) return none;
    for (let k = units.length - 2; k >= 0; k--) {
      const mid = key.slice(units[k].b, units[k + 1].a), name = mid.some((w) => /^(नाम|name)$/.test(w));
      if (mid.length && mid.every((w) => OOPS.test(w)) && mid.some((w) => /^(नहीं|नही|ना|no|not|nahi|nahin|sorry|सॉरी|गलती|galti|माफ)$/.test(w))) { units[k + 1].from = units[k + 1].a; units.splice(k, 1); guesses += 1; }
      else if (mid.some((w) => ALIAS.test(w)) || name && mid.some((w) => PET.test(w)) && mid.length < 8 && !mid.some(kid)) { units[k].rest = Math.min(units[k].rest == null ? n : units[k].rest, units[k].b); units.splice(k + 1, 1); guesses += 1; }
      else if (name && mid.some((w) => REAL.test(w)) && mid.length < 6 && !mid.some(kid)) { units.splice(k, 1); guesses += 1; }
    }
    // "Satish is my cousin", "मालती तो भतीजी है": not one of the children
    units.forEach((u, k) => { u.till = k + 1 < units.length ? units[k + 1].a : n; });
    for (let k = units.length - 1; k >= 0; k--) { if (key.slice(units[k].b, Math.min(units[k].till, units[k].b + 5)).some((w) => /^(cousin|nephew|niece|friend|neighbour|neighbor|भतीजा|भतीजी|भांजा|भांजी|चचेरा|चचेरी|ममेरा|पोता|पोती|नाती)$/.test(w))) { units.splice(k, 1); guesses += 1; } }
    if (!units.length) return none;
    // The same name said again is the same person: "विकास, पूजा… विकास दिल्ली में रहता है".
    const again = (a, b, k) => units.slice(0, k).findIndex((u) => word(u.a) === word(a) && (b - a === 1 || u.b - u.a === 1 || Array.from({ length: Math.max(b - a, u.b - u.a) }, (_, x) => word(a + x) === word(u.a + x)).every(Boolean)));
    const heads = new Set(units.flatMap((u) => [word(u.a), ...u.doubt.map(word)])), doubts = heads.size - new Set(units.map((u) => word(u.a))).size;
    const unique = units.filter((u, k) => again(u.a, u.b, k) < 0).length;
    let loose = guesses >= 1;
    if (unique !== want) loose = loose || guesses > 0 || doubts > 0;
    if (doubts > 0 && units.length > 1) loose = true; // one doubtful pair among several names
    let told = 0; key.forEach((w, i) => { if (child(i) || /^(these|ये|ई)$/.test(key[i - 2] || '')) { const m = W.small(child(i) ? key[i - 1] : key[i - 1]); if (m > 0 && m < 12) told += m; } }); // "तीन बेटा और दू बेटी" is five
    if (doubts > 0 && ((want > unique && unique + doubts === want) || (told > unique && unique + doubts === told))) for (let k = units.length - 1; k >= 0; k--) for (const j of units[k].doubt.splice(0)) units.splice(k + 1, 0, { a: j, b: units[k].b, doubt: [], rest: units[k].rest }), (units[k].b = j), (units[k].rest = null);

    // Which words belong to whom.
    const first = key.findIndex((w) => kid(w)), ahead = first >= 0 && first < units[0].a, phrase = (w) => kid(w) || MARK(w) || W.small(w) != null || /^(मेरा|मेरी|मेरे|हमारा|हमारी|हमारे|उनका|उनकी|उनके|का|की|के|उसका|उसकी|उसके|नाम|the|a|my|his|her|their)$/.test(w) || BREAK.test(w);
    const cut = (u, v) => {
      if (v.a === u.b) return v.a;
      const opens = []; for (let i = u.b; i <= v.a; i++) { if (stop[i] && i > u.b - 1) opens.push(i); if (i < v.a && BREAK.test(key[i])) opens.push(i + 1); }
      if (opens.length) { // the last comma or "और", unless only "दो बेटियाँ" stands before it
        let p = opens[opens.length - 1]; const q = opens.length > 1 ? opens[opens.length - 2] : null;
        if (q != null && p > q && key.slice(q, p).every((w) => phrase(w) || IS.test(w) || ORDINARY.has(w)) && key.slice(q, p).some(kid) && (BREAK.test(key[q - 1] || '') || key.slice(q, p).some((w) => MANY_GIRLS.test(w) || MANY_BOYS.test(w) || W.small(w) != null || /^(एगो|one|a)$/.test(w)))) p = q;
        return p;
      }
      const k = key.slice(u.b, v.a).findIndex(kid), theirs = k > 0 && /^(उसका|उसकी|उसके|उनका|उनकी|उनके|his|her|their)$/.test(key[u.b + k - 1]), is = key.slice(u.b, v.a).map((w) => IS.test(w)).lastIndexOf(true);
      if (ahead || theirs || k < 0) { const s = k < 0 ? key.slice(u.b, v.a).findIndex(MARK) : k; if (s < 0) return is < 0 ? v.a : u.b + is + 1; let i = u.b + s; while (i > u.b && phrase(key[i - 1])) i--; return k < 0 && is >= 0 && u.b + is + 1 > i ? u.b + is + 1 : i; }
      return is >= 0 ? u.b + is + 1 : u.b + k + 1;
    };
    const edge = [units[0].from || 0, ...units.slice(1).map((v, k) => (v.from != null ? v.from : cut(units[k], v))), n];
    const out = units.map((u, k) => {
      const s = edge[k], e = Math.min(edge[k + 1], u.rest == null ? n : Math.max(u.rest, u.b)), words = key.slice(s, e), x = W.person(raw.slice(s, e).join(' ')), name = raw.slice(u.a, u.b).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      let l = u.a; while (l > s && !stop[l] && !BREAK.test(key[l - 1])) l--; let r = u.b; while (r < e && !stop[r] && !BREAK.test(key[r])) r++; const mine = []; for (let i = l; i < r; i++) if (child(i)) mine.push(i); const near = mine.length > 0, far = (i) => (i < u.a ? u.a - i : i - u.b + 1);
      let sex = null; const all = near ? mine : Array.from({ length: e - s }, (_, i) => s + i).filter(child); if (all.length) sex = GIRL.test(key[all.reduce((a, i) => (far(i) < far(a) ? i : a))]) ? 'f' : 'm'; else if (x.age != null) sex = x.sex;
      if (!sex) { const b = key[u.a - 1] || ''; sex = (u.a > s && (HE.test(b) ? 'm' : SHE.test(b) ? 'f' : null)) || W.sexOfName(name); }
      const other = (ws) => ws.some((w, i) => ((W.small(w) > 0 && W.small(w) < 12 && !/^(साल|बरस|बरिस|महीने|महीना|दिन|years?|months?|days?)$/.test(ws[i + 1] || '')) || /^(दूसरा|दूसरी|तीसरा|तीसरी|चौथा|चौथी|पांचवां|पांचवी|छठा|another|other|third|fourth|fifth)$/.test(w)) && W.DEAD.test(' ' + ws.slice(i).join(' ') + ' '));
      if (x.status === 'dead' && (other(key.slice(u.b, e)) || other(key.slice(s, u.a)))) x.status = null; // "गीता और एक बचपन में मर गया": that one has died, not गीता
      return { name, sex, status: x.status, age: x.age, s, e, a: u.a, b: u.b, own: all.length > 0, near: near ? [l, r] : null };
    });
    // "अनिल और सुनील बेटे हैं", "दो बेटियाँ मीना और गीता": the word is about all of them
    out.forEach((p, k) => {
      for (let i = p.s; i < p.e; i++) {
        const w = key[i]; if (!child(i) || (p.near && (i < p.near[0] || i >= p.near[1]))) continue;
        let g = i - 1; while (g > p.s && /^(गो|ठो|टा|और|आउर|अउर|छोटे|छोटी|more|other|younger|elder|little)$/.test(key[g])) g--;
        const f = GIRL.test(w), num = W.small(key[g]) > 1 && W.small(key[g]) < 20 ? W.small(key[g]) : null, all = ALL.test(key[i - 1] || '') || (i < p.a && /^(सब|लोग|sab|log)$/.test(key[i + 1] || '')), adj = MARK(key[i - 1] || '') && num == null, many = num || all || MANY_GIRLS.test(w) || MANY_BOYS.test(w) || (MAYBE_BOYS.test(w) && !adj && i > p.a);
        if (!many) continue;
        const set = (x) => { x.sex = f ? 'f' : 'm'; }, step = i > p.a ? -1 : 1;
        if (step < 0 && num) { let c = 1; while (out[k - c] && !out[k - c].own && !out[k - c].sex) c++; if (c !== num) { if (p.sex && p.own) p.sex = null; continue; } } // "Ravi, Raju, Rinki, Tinku, 3 boys 1 girl" does not say who
        set(p);
        for (let j = k + step, c = 1; out[j] && !out[j].own && (num ? c < num : true); j += step, c++) if (!out[j].sex || num) set(out[j]);
      }
    });
    const seen = [];
    for (const p of out) {
      const w = W.split(p.name), old = seen.find((x) => { const y = W.split(x.name), same = (a, b) => sound(a) === sound(b); return same(w[0], y[0]) && (w.length === 1 || y.length === 1 || (w.length === y.length && w.every((z, i) => same(z, y[i])))); });
      if (!old) seen.push(p); else { if (w.length > W.split(old.name).length) old.name = p.name; old.sex = p.own && p.sex ? p.sex : old.sex || p.sex; old.status = p.status || old.status; if (old.age == null) old.age = p.age; }
    }
    return Object.assign(seen.map(({ name, sex, status, age }) => ({ name, sex, status, age })), { loose });
  }

  W.children = children;
})(typeof globalThis !== 'undefined' ? globalThis : this);
