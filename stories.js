// Three invented families. The first is the example the app opens with.
// `reading` is what a correct reading of the story looks like, used for the example and for the tests.
(function (g) {
  'use strict';
  const VV = (g.VV = g.VV || {});
  VV.stories = [
    {
      id: 'hindi-five-siblings',
      text: `देखिए, ज़मीन हमारे बाबूजी रामेश्वर प्रसाद के नाम पर है, ऊ तो गुज़र गए सन् दो हज़ार नौ में। अम्मा उनसे पहले ही चली गई थीं। हम पाँच भाई-बहन हैं। सबसे बड़े हम, सुरेश। फिर महेश, ऊ दिल्ली में काम करता है। फिर दिनेश था, उसका एक्सीडेंट में देहांत हो गया, उसकी घरवाली सुनीता है और दो बच्चे हैं, एक बारह साल का एक आठ का। और एक बहन गीता, उसकी शादी आरा में हुई है, उसको तो शादी में सब दे दिया था, उसका नाम लिखने की ज़रूरत नहीं है। दो हज़ार बारह में बाबूजी ने खुद महेश को एक कट्ठा लिख के दिया था। बताइए हमको कितना हिस्सा मिलेगा?`,
      reading: {
        people: [
          { id: 'p1', name: 'रामेश्वर प्रसाद', latin: 'Rameshwar Prasad', sex: 'm', status: 'dead', died: 2009, spouses: ['p2'], said: 'ज़मीन हमारे बाबूजी रामेश्वर प्रसाद के नाम पर है' },
          { id: 'p2', sex: 'f', status: 'dead', spouses: ['p1'], said: 'अम्मा उनसे पहले ही चली गई थीं' },
          { id: 'p3', name: 'सुरेश', latin: 'Suresh', sex: 'm', status: 'alive', parents: ['p1', 'p2'], said: 'सबसे बड़े हम, सुरेश' },
          { id: 'p4', name: 'महेश', latin: 'Mahesh', sex: 'm', status: 'alive', adult: true, parents: ['p1', 'p2'], said: 'महेश, ऊ दिल्ली में काम करता है' },
          { id: 'p5', name: 'दिनेश', latin: 'Dinesh', sex: 'm', status: 'dead', adult: true, parents: ['p1', 'p2'], spouses: ['p6'], said: 'दिनेश था, उसका एक्सीडेंट में देहांत हो गया' },
          { id: 'p6', name: 'सुनीता', latin: 'Sunita', sex: 'f', adult: true, spouses: ['p5'], said: 'उसकी घरवाली सुनीता है' },
          { id: 'p7', status: 'alive', age: 12, adult: false, parents: ['p5', 'p6'], said: 'एक बारह साल का' },
          { id: 'p8', status: 'alive', age: 8, adult: false, parents: ['p5', 'p6'], said: 'एक आठ का' },
          { id: 'p9', name: 'गीता', latin: 'Gita', sex: 'f', adult: true, parents: ['p1', 'p2'], said: 'एक बहन गीता, उसकी शादी आरा में हुई है' },
        ],
        owner: 'p1', speaker: 'p3',
        counts: [{ of: 'p1', children: 5, said: 'हम पाँच भाई-बहन हैं' }, { of: 'p5', children: 2, said: 'दो बच्चे हैं' }],
        papers: [{ by: 'p1', year: 2012, said: 'दो हज़ार बारह में बाबूजी ने खुद महेश को एक कट्ठा लिख के दिया था' }],
        leave_out: [{ id: 'p9', said: 'उसका नाम लिखने की ज़रूरत नहीं है' }],
        asks_share: true,
      },
    },
    {
      id: 'kannada-two-wives',
      text: `ಜಮೀನು ನಮ್ಮ ತಾತ ಹನುಮಂತಪ್ಪ ಅವರ ಹೆಸರಲ್ಲಿದೆ. ತಾತಂಗೆ ಇಬ್ಬರು ಹೆಂಡ್ತೀರು. ಮೊದಲನೆಯವರು ಗೌರಮ್ಮ, ಅವರಿಗೆ ಒಬ್ಬ ಮಗ, ನಮ್ಮ ದೊಡ್ಡಪ್ಪ ಶಿವಣ್ಣ. ಎರಡನೆಯವರು ನಮ್ಮ ಅಜ್ಜಿ ಲಕ್ಷ್ಮಮ್ಮ, ಅವರಿಗೆ ನಮ್ಮಪ್ಪ ರಾಮಣ್ಣ, ಚಿಕ್ಕಪ್ಪ ನಾಗರಾಜ, ಮತ್ತೆ ಒಬ್ಬರು ಅತ್ತೆ. ದೊಡ್ಡಪ್ಪ ತೀರ್ಕೊಂಡಿದ್ದಾರೆ, ಮಕ್ಕಳಿಲ್ಲ. ನಮ್ಮಪ್ಪನೂ ಹೋಗ್ಬಿಟ್ರು twenty sixteen ಅಲ್ಲಿ. ನಾನು ಒಬ್ಳೇ ಮಗಳು, ಸಾವಿತ್ರಿ. ಚಿಕ್ಕಪ್ಪ ಈಗ khata ಅವರ ಹೆಸರಿಗೆ ಮಾಡಿಸ್ಕೊಳ್ತಿದ್ದಾರೆ, ನನ್ನ ಹೆಸರು family tree ಅಲ್ಲಿ ಇಲ್ಲ. ಮಾವ ಹೇಳಿದ್ರು ನನಗೂ ಹಕ್ಕಿದೆ ಅಂತ.`,
      reading: {
        people: [
          { id: 'p1', name: 'ಹನುಮಂತಪ್ಪ', latin: 'Hanumanthappa', sex: 'm', spouses: ['p2', 'p3'], said: 'ಜಮೀನು ನಮ್ಮ ತಾತ ಹನುಮಂತಪ್ಪ ಅವರ ಹೆಸರಲ್ಲಿದೆ' },
          { id: 'p2', name: 'ಗೌರಮ್ಮ', latin: 'Gauramma', sex: 'f', spouses: ['p1'], said: 'ಮೊದಲನೆಯವರು ಗೌರಮ್ಮ' },
          { id: 'p3', name: 'ಲಕ್ಷ್ಮಮ್ಮ', latin: 'Lakshmamma', sex: 'f', spouses: ['p1'], said: 'ಎರಡನೆಯವರು ನಮ್ಮ ಅಜ್ಜಿ ಲಕ್ಷ್ಮಮ್ಮ' },
          { id: 'p4', name: 'ಶಿವಣ್ಣ', latin: 'Shivanna', sex: 'm', status: 'dead', parents: ['p1', 'p2'], said: 'ನಮ್ಮ ದೊಡ್ಡಪ್ಪ ಶಿವಣ್ಣ' },
          { id: 'p5', name: 'ರಾಮಣ್ಣ', latin: 'Ramanna', sex: 'm', status: 'dead', died: 2016, parents: ['p1', 'p3'], said: 'ನಮ್ಮಪ್ಪ ರಾಮಣ್ಣ' },
          { id: 'p6', name: 'ನಾಗರಾಜ', latin: 'Nagaraja', sex: 'm', status: 'alive', parents: ['p1', 'p3'], said: 'ಚಿಕ್ಕಪ್ಪ ನಾಗರಾಜ' },
          { id: 'p7', sex: 'f', parents: ['p1', 'p3'], said: 'ಮತ್ತೆ ಒಬ್ಬರು ಅತ್ತೆ' },
          { id: 'p8', name: 'ಸಾವಿತ್ರಿ', latin: 'Savitri', sex: 'f', status: 'alive', parents: ['p5'], said: 'ನಾನು ಒಬ್ಳೇ ಮಗಳು, ಸಾವಿತ್ರಿ' },
        ],
        owner: 'p1', speaker: 'p8',
        counts: [{ of: 'p5', children: 1, daughters: 1, said: 'ನಾನು ಒಬ್ಳೇ ಮಗಳು' }],
        left_off_tree: [{ id: 'p8', said: 'ನನ್ನ ಹೆಸರು family tree ಅಲ್ಲಿ ಇಲ್ಲ' }],
        not_placed: [{ name: 'ಮಾವ', latin: 'Maava', why_hi: 'मामा, ससुर या फूफा, कोई भी हो सकते हैं।', why_en: "Can be a mother's brother, a father-in-law or an aunt's husband.", said: 'ಮಾವ ಹೇಳಿದ್ರು' }],
        dispute: { said: 'ಚಿಕ್ಕಪ್ಪ ಈಗ khata ಅವರ ಹೆಸರಿಗೆ ಮಾಡಿಸ್ಕೊಳ್ತಿದ್ದಾರೆ' },
        asks_share: false,
      },
    },
    {
      id: 'hindi-no-problems',
      text: `ज़मीन मेरे पति मोहनलाल के नाम है, वो पिछले साल मार्च में गुज़र गए। मेरा नाम कमला देवी है। हमारे तीन बच्चे हैं, राकेश, पूजा और विकास। पूजा की शादी हो गई है, जयपुर में रहती है। तीनों बालिग हैं। मेरे ससुर और सास दोनों पहले ही गुज़र चुके हैं। कोई वसीयत नहीं थी। मृत्यु प्रमाण पत्र मेरे पास है। सब लोग राज़ी हैं।`,
      reading: {
        people: [
          { id: 'p1', name: 'मोहनलाल', latin: 'Mohanlal', sex: 'm', status: 'dead', died: 2025, parents: ['p6', 'p7'], spouses: ['p2'], said: 'ज़मीन मेरे पति मोहनलाल के नाम है' },
          { id: 'p2', name: 'कमला देवी', latin: 'Kamla Devi', sex: 'f', status: 'alive', adult: true, spouses: ['p1'], said: 'मेरा नाम कमला देवी है' },
          { id: 'p3', name: 'राकेश', latin: 'Rakesh', sex: 'm', adult: true, parents: ['p1', 'p2'], said: 'राकेश, पूजा और विकास' },
          { id: 'p4', name: 'पूजा', latin: 'Pooja', sex: 'f', status: 'alive', adult: true, parents: ['p1', 'p2'], said: 'पूजा की शादी हो गई है, जयपुर में रहती है' },
          { id: 'p5', name: 'विकास', latin: 'Vikas', sex: 'm', adult: true, parents: ['p1', 'p2'], said: 'राकेश, पूजा और विकास' },
          { id: 'p6', sex: 'm', status: 'dead', spouses: ['p7'], said: 'मेरे ससुर और सास दोनों पहले ही गुज़र चुके हैं' },
          { id: 'p7', sex: 'f', status: 'dead', spouses: ['p6'], said: 'मेरे ससुर और सास दोनों पहले ही गुज़र चुके हैं' },
        ],
        owner: 'p1', speaker: 'p2',
        counts: [{ of: 'p1', children: 3, said: 'हमारे तीन बच्चे हैं' }],
        has_papers: [{ kind: 'death', of: 'p1' }],
        will: { v: false, said: 'कोई वसीयत नहीं थी' },
        asks_share: false,
      },
    },
  ];
})(typeof globalThis !== 'undefined' ? globalThis : this);
