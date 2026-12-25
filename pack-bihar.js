// Information pack: inherited land in Bihar, Form 3(1).
// Everything specific to this journey lives here: wording, papers, when to stop, and where each rule comes from.
// For another journey, write another pack. The engine does not change.
(function (g) {
  'use strict';
  const VV = (g.VV = g.VV || {});
  VV.pack = {
    id: 'bihar-form-3-1',
    title: { hi: 'विरासत की ज़मीन, बिहार', en: 'Inherited land, Bihar' },
    form: { hi: 'प्रपत्र 3(1)', en: 'Form 3(1)' },
    adultAge: 18,

    sources: {
      form: { short: { hi: 'प्रपत्र 3(1)', en: 'Form 3(1)' }, label: { hi: 'प्रपत्र 3(1), बिहार भूमि सर्वेक्षण', en: 'Form 3(1), Bihar land survey' }, url: 'https://dlrs.bihar.gov.in/docs/Form/Prapatra_3_1.pdf' },
      sisters: { short: { hi: 'बंदोबस्त पदाधिकारी', en: 'Settlement officer' }, label: { hi: 'बंदोबस्त पदाधिकारी, News4Nation, 9 सितंबर 2024', en: 'Settlement officer, quoted in News4Nation, 9 Sep 2024' }, url: 'https://news4nation.com/news/bihar-land-survey-why-important-add-vanshavali-form-name-of-sister-and-bua-266189' },
      guide: { short: { hi: 'निजी गाइड', en: 'Private guide' }, label: { hi: 'Bihar Bhumi Guide, 3 दिसंबर 2026 (निजी वेबसाइट)', en: 'Bihar Bhumi Guide, 3 Dec 2026 (a private website)' }, url: 'https://biharbhumiguide.com/vanshavali-bihar/' },
      nalsa: { short: { hi: 'NALSA', en: 'NALSA' }, label: { hi: 'NALSA, मुफ़्त क़ानूनी मदद, 15100', en: 'NALSA, free legal aid, 15100' }, url: 'https://nalsa.gov.in/' },
      ours: { short: { hi: 'हमारी सावधानी', en: 'Our caution' }, label: { hi: 'हमारी सावधानी, सरकारी नियम नहीं', en: 'Our own caution, not an official rule' }, url: '' },
    },

    ask: {
      owner: { hi: 'ज़मीन के काग़ज़ में किसका नाम है?', en: 'Whose name is on the land record?' },
      heard: { hi: 'मैंने ये नाम सुने: {list}। क्या सब नाम ठीक हैं?', en: 'I heard these names: {list}. Are they all right?' },
      fixName: { hi: 'कौन सा नाम ग़लत है? सही नाम बोलिए, या पेड़ पर उस नाम को छूकर ठीक कीजिए।', en: 'Which name is wrong? Say the right one, or tap it on the tree to correct it.' },
      living: { hi: 'क्या {name} अभी जीवित हैं?', en: 'Is {name} still living?' },
      died: { hi: '{who} का देहांत किस साल हुआ?', en: 'What year did {who} die?' },
      count: { hi: '{name} के कुल कितने बेटे-बेटियाँ हुए? शादीशुदा बेटियों को, और जो अब नहीं रहे, उन्हें भी गिनिए।', en: 'How many children did {name} have in all? Count married daughters, and any who have died.' },
      first: { hi: '{name} के बच्चों के नाम बताइए, और यह भी कि बेटा है या बेटी।', en: "Tell me the names of {name}'s children, and whether each is a son or a daughter." },
      next: { hi: '{n} में से {k} नाम आ गए। अगला नाम बताइए।', en: 'I have {k} of {n} names. Who is next?' },
      missingSib1: { hi: 'आपने {n} {sib} कहे, पर नाम {k} ही आए। {nth} का नाम क्या है?', en: 'You said {n} {sib}, but I have {k} names. Who is the {nth}?' },
      missingSib: { hi: 'आपने {n} {sib} कहे, पर नाम {k} ही आए। और कौन-कौन हैं?', en: 'You said {n} {sib}, but I have {k} names. Who else is there?' },
      missingKid1: { hi: 'आपने {name} के {n} {what} कहे, पर नाम {k} ही आए। {nth} का नाम क्या है?', en: 'You said {name} had {n} {what}, but I have {k} names. Who is the {nth}?' },
      missingKid: { hi: 'आपने {name} के {n} {what} कहे, पर नाम {k} ही आए। और कौन-कौन हैं?', en: 'You said {name} had {n} {what}, but I have {k} names. Who else is there?' },
      over: { hi: '{name} के {n} {what} बताए गए थे, पर पेड़ पर {k} नाम हैं। क्या {k} सही है?', en: 'You said {name} had {n} {what}, but the tree has {k}. Is {k} right?' },
      nameOf: { hi: '{who} का नाम क्या है?', en: 'What is the name of {who}?' },
      nameSex: { hi: '{who} का नाम क्या है? यह भी बताइए कि बेटा है या बेटी।', en: 'What is the name of {who}, and is it a son or a daughter?' },
      sex: { hi: '{name} बेटा है या बेटी?', en: 'Is {name} a son or a daughter?' },
      place: { hi: '{name} किसके बेटे या बेटी हैं?', en: 'Whose son or daughter is {name}?' },
      mother: { hi: '{name} की माँ कौन हैं?', en: "Who is {name}'s mother?" },
      daughters0: { hi: '{name} की कोई बेटी नहीं लिखी गई है। क्या कोई बेटी थी, चाहे शादीशुदा हो या अब न रही हो?', en: 'No daughter is written down for {name}. Was there one, even if married or no longer living?' },
      daughters1: { hi: '{name} की एक बेटी लिखी है, {list}। क्या कोई और बेटी थी, चाहे शादीशुदा हो या अब न रही हो?', en: 'One daughter is written down for {name}: {list}. Was there another, even if married or no longer living?' },
      daughters: { hi: '{name} की ये बेटियाँ लिखी हैं: {list}। क्या कोई और बेटी थी, चाहे शादीशुदा हो या अब न रही हो?', en: 'These daughters are written down for {name}: {list}. Was there another, even if married or no longer living?' },
      daughterName: { hi: 'उस बेटी का नाम क्या है?', en: "What is that daughter's name?" },
      wife: { hi: '{name} की पत्नी का नाम क्या है?', en: "What is the name of {name}'s wife?" },
      husband: { hi: '{name} के पति का नाम क्या है?', en: "What is the name of {name}'s husband?" },
      spouse: { hi: '{name} के पति या पत्नी का नाम क्या है?', en: "What is the name of {name}'s husband or wife?" },
      familyM: { hi: '{name} अब नहीं हैं। क्या उनकी पत्नी या बच्चे हैं?', en: '{name} has died. Is there a wife, or children?' },
      familyF: { hi: '{name} अब नहीं हैं। क्या उनके पति या बच्चे हैं?', en: '{name} has died. Is there a husband, or children?' },
      family: { hi: '{name} अब नहीं हैं। क्या उनके पति, पत्नी या बच्चे हैं?', en: '{name} has died. Is there a husband, a wife or children?' },
      married: { hi: 'क्या {name} की शादी हुई है, या उनके बच्चे हैं?', en: 'Is {name} married, or are there children?' },
      alive: { hi: 'क्या ये सब अभी जीवित हैं: {list}?', en: 'Are they all still living: {list}?' },
      adult1: { hi: 'क्या {list} की उम्र 18 साल या उससे ज़्यादा है?', en: 'Is {list} 18 or older?' },
      adult: { hi: 'क्या इन सबकी उम्र 18 साल या उससे ज़्यादा है: {list}?', en: 'Are they all 18 or older: {list}?' },
      clash: { hi: 'आपने कहा कि {name} का देहांत {died} में हुआ, पर {year} में उन्होंने काग़ज़ लिखा। कौन सा साल ठीक करना है?', en: 'You said {name} died in {died}, but signed a paper in {year}. Which year needs correcting?' },
      paperYear: { hi: '{name} ने वह काग़ज़ किस साल लिखा था?', en: 'What year did {name} sign that paper?' },
      father: { hi: '{name} के पिता का नाम क्या था?', en: "What was the name of {name}'s father?" },
      marriages: { hi: 'क्या {name} की एक से ज़्यादा शादी हुई थी, या कोई बच्चा गोद लिया था?', en: 'Did {name} marry more than once, or adopt a child?' },
      will: { hi: 'क्या {name} ने कोई वसीयत छोड़ी थी?', en: 'Did {name} leave a will?' },
      dispute: { hi: 'क्या इस ज़मीन पर कोई झगड़ा या मुक़दमा चल रहा है?', en: 'Is there any quarrel or court case over this land?' },
      nextgen: { hi: 'जो जीवित हैं, क्या उनके बच्चों के नाम भी जोड़ने हैं?', en: 'Do you also want to add the children of those who are living?' },
      readback: { hi: 'अब सुनिए। {summary} क्या सब सही है?', en: 'Now listen. {summary} Is everything right?' },
    },
    options: {
      none: { v: 'none', hi: 'इनमें से किसी के नहीं', en: 'None of these' },
      sex: [{ v: 'm', hi: 'बेटा', en: 'Son' }, { v: 'f', hi: 'बेटी', en: 'Daughter' }],
      clash: [{ v: 'died', hi: 'देहांत का साल', en: 'Year of death' }, { v: 'paper', hi: 'काग़ज़ का साल', en: 'Year of the paper' }, { v: 'unsure', hi: 'पता नहीं', en: 'Not sure' }],
    },

    say: {
      name: { hi: '{list}, लिख लिया।', en: '{list}, written down.' },
      year: { hi: '{year}, लिख लिया।', en: '{year}, written down.' },
      number: { hi: '{n}, ठीक है।', en: '{n}, all right.' },
      fine: { hi: 'ठीक है।', en: 'All right.' },
      known: { hi: '{name} पहले से पेड़ पर हैं।', en: '{name} is already on the tree.' },
      unclear: { hi: 'ठीक से समझ नहीं आया। एक बार और बताइए, या नीचे बटन दबाइए।', en: "I didn't follow that. Say it once more, or use the buttons below." },
      shares: { hi: 'किसको कितना हिस्सा मिलेगा, यह यहाँ तय नहीं होता। सर्वे शिविर के अधिकारी से पूछिए, या मुफ़्त क़ानूनी मदद के लिए 15100 पर फ़ोन कीजिए।', en: "Who gets how much isn't decided here. Ask the survey camp officer, or call 15100 for free legal aid.", src: 'nalsa' },
      keep: { hi: '{name} का नाम पेड़ पर रहेगा। बहन-बेटियों का नाम भी लिखना होता है।', en: '{name} stays on the tree. Sisters and daughters have to be listed too.', src: 'sisters' },
      keepAny: { hi: '{name} का नाम पेड़ पर रहेगा। किसी का नाम छूट जाए तो बाद में झगड़ा हो सकता है।', en: '{name} stays on the tree. Leaving someone out can cause a dispute later.', src: 'ours' },
      noId: { hi: 'आधार या बैंक का नंबर मत बताइए। यहाँ उसकी ज़रूरत नहीं है, और वह लिखा नहीं गया।', en: 'Please don\'t give Aadhaar or bank numbers. They aren\'t needed here, and I haven\'t kept it.', src: 'ours' },
      done: { hi: 'धन्यवाद। आपका मसौदा तैयार है। दस्तख़त से पहले बाक़ी परिवार को भी दिखाइए।', en: 'Thank you. Your draft is ready. Show it to the rest of the family before anyone signs.' },
    },

    // Said back when the app is not sure it understood.
    echo: {
      names: { hi: 'क्या नाम यह है: {list}?', en: 'Is this the name: {list}?' },
      rename: { hi: '{from} की जगह {to}, क्या यह ठीक है?', en: '{to} instead of {from}. Is that right?' },
      year: { hi: 'साल {year}, क्या यह ठीक है?', en: 'The year {year}. Is that right?' },
      yearAbout: { hi: 'लगभग {year}, क्या यह ठीक है?', en: 'About {year}. Is that right?' },
      count: { hi: 'कुल {n} बच्चे, क्या यह ठीक है?', en: '{n} children in all. Is that right?' },
      countGirls: { hi: 'कुल {n} बच्चे, जिनमें {d} बेटी, क्या यह ठीक है?', en: '{n} children in all, {d} of them daughters. Is that right?' },
      total: { hi: 'कुल {n}, क्या यह ठीक है?', en: '{n} in all. Is that right?' },
      nobody: { hi: 'और कोई नहीं, क्या यह ठीक है?', en: 'Nobody else. Is that right?' },
      unmarried: { hi: 'शादी नहीं हुई, क्या यह ठीक है?', en: 'Never married. Is that right?' },
      oneMore: { hi: 'एक और बेटी थी, क्या यह ठीक है?', en: 'There was one more daughter. Is that right?' },
      noMore: { hi: 'और कोई बेटी नहीं थी, क्या यह ठीक है?', en: 'There was no other daughter. Is that right?' },
      living: { hi: 'जीवित हैं: {list}। क्या यह ठीक है?', en: 'Still living: {list}. Is that right?' },
      died: { hi: 'अब नहीं रहे: {list}। क्या यह ठीक है?', en: 'No longer living: {list}. Is that right?' },
      grown: { hi: '18 साल से बड़े: {list}। क्या यह ठीक है?', en: '18 or older: {list}. Is that right?' },
      young: { hi: '18 साल से छोटे: {list}। क्या यह ठीक है?', en: 'Under 18: {list}. Is that right?' },
      yes: { hi: 'क्या आपका जवाब ‘हाँ’ है?', en: 'Is your answer yes?' },
      no: { hi: 'क्या आपका जवाब ‘नहीं’ है?', en: 'Is your answer no?' },
    },

    // When the app stops and points to a person.
    stops: {
      ownerAlive: { hi: 'यह वंशावली उस ज़मीन के लिए है जिसके मालिक अब नहीं रहे।', en: 'This family tree is for land whose recorded owner has died.', src: 'form' },
      leftOff: { hi: 'पहले से बनी वंशावली में {name} का नाम नहीं है। आपत्ति के लिए समय कम हो सकता है। जल्दी सर्वे शिविर जाइए, या 15100 पर फ़ोन कीजिए।', en: 'A family tree already made leaves {name} out. There may be little time to object. Go to the survey camp soon, or call 15100.', src: 'guide' },
      dispute: { hi: 'ज़मीन पर विवाद है। प्रपत्र 3(1) में लिखना होता है कि ज़मीन विवाद से मुक्त है, इसलिए दस्तख़त से पहले अधिकारी या क़ानूनी मदद से मिलिए।', en: 'The land is in dispute. Form 3(1) has the family declare that it is not, so see the officer or legal aid before anyone signs.', src: 'form' },
      minor: { hi: '18 साल से कम उम्र: {name}। उनकी ओर से कौन बोलेगा, यह अधिकारी से पूछिए।', en: 'Under 18: {name}. Ask the officer who can act for them.', src: 'ours' },
      marriages: { hi: 'एक से ज़्यादा शादी, या गोद लेने की बात आई है। इसका क्या असर है, यह अधिकारी बताएँगे।', en: 'There was more than one marriage, or an adoption. The officer can say what that means here.', src: 'ours' },
      will: { hi: 'वसीयत है। रास्ता अलग हो सकता है, इसलिए वसीयत अधिकारी को दिखाइए।', en: 'There is a will. The route may be different, so show the will to the officer.', src: 'ours' },
      unsettled: { hi: 'कुछ नाम या साल आपस में नहीं मिलते। काग़ज़ लेकर अधिकारी से मिलाइए।', en: "Some names or years don't agree. Take the papers and check them with the officer.", src: 'ours' },
    },

    papers: {
      land: { hi: 'ज़मीन का काग़ज़, जिसमें {name} का नाम और खाता-खेसरा नंबर हो', en: "Land record showing {name}'s name, with the khata and plot numbers", src: 'form' },
      death: { hi: 'मृत्यु प्रमाण पत्र: {name}', en: 'Death certificate: {name}', src: 'guide' },
      minor: { hi: 'जन्म या स्कूल का प्रमाण: {name}', en: 'Birth or school record: {name}', src: 'ours' },
      id: { hi: 'पहचान पत्र की कॉपी: {list}', en: 'Copy of an ID for: {list}', src: 'guide' },
      witness: { hi: 'शपथ पत्र, और एक स्थानीय गवाह', en: 'An affidavit, and a local witness', src: 'guide' },
    },
    // On the form, but copied from the land record at the camp. The app never asks for these.
    blanks: [
      { hi: 'आवेदक का पता और जाति', en: "Applicant's address and caste" },
      { hi: 'मौज़ा, थाना, अंचल, ज़िला', en: 'Village, police station, circle, district' },
      { hi: 'जमाबंदी या खाता नंबर', en: 'Jamabandi or khata number' },
      { hi: 'खेसरा नंबर, रकबा, लगान', en: 'Plot (khesra) number, area, rent' },
    ],
    declares: { hi: 'दस्तख़त करने वाला यह भी लिखता है कि ज़मीन पर शांति से क़ब्ज़ा है और कोई विवाद या मुक़दमा नहीं है।', en: 'Whoever signs also declares that the family holds the land peacefully, with no dispute or court case.', src: 'form' },
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
