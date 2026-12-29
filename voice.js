// Listening and speaking. On claude.ai the platform provides both, and this page only ever gets words, never sound.
// Anywhere else it uses the browser's own listening and speaking. In Chrome both know Hindi.
(function (g) {
  'use strict';
  const VV = (g.VV = g.VV || {});
  const V = (VV.voice = { hears: null, listening: false, speaking: false, change: () => {}, can: () => false }); // hears is null while still finding out
  let ears = null, mouth = null, handlers = null, plainLanguage = false;
  const use = (name) => Promise.resolve().then(() => g.claude.use(name)).catch(() => null);
  const TAG = { hi: 'hi-IN', en: 'en-IN' };

  V.init = () => {
    if (g.claude && g.claude.use) {
      use('dictation').then((d) => {
        V.hears = !!d;
        if (d) {
          let leaving = 0, up = false; // a cancelled session still sends its last words, even after the microphone is pressed again: they belong to nobody
          ears = {
            start: (lang) => d.start(plainLanguage ? undefined : { language: lang }).catch((e) => finish(e && e.code)), // straight from the click
            stop: () => d.stop().catch(() => {}),
            drop: () => { leaving++; up = false; d.stop().catch(() => {}).then(() => { leaving--; }); },
          };
          d.onPartial(({ text }) => !leaving && handlers && handlers.partial(text));
          d.onFinal(({ text }) => !leaving && handlers && handlers.final(text));
          d.onState(({ state, reason }) => {
            if (leaving) return;
            if (state === 'idle') { if (up) finish(reason); up = false; } else { up = true; if (state === 'listening' && handlers) handlers.ready(); }
          });
        }
        V.change();
      });
      use('tts').then((t) => {
        V.can = () => !!mouth;
        if (t) mouth = { say: (text, lang) => t.speak(text, { language: lang, rate: 0.95 }), stop: () => t.stop() };
        V.change();
      });
      return;
    }
    listenWithBrowser(g.SpeechRecognition || g.webkitSpeechRecognition);
    speakWithBrowser(g.speechSynthesis);
    V.change();
  };

  function listenWithBrowser(R) {
    V.hears = !!R;
    if (!R) return;
    // Phones stop after every sentence and send the same words again and again, so there the words count
    // once the sentence is over, and while a story is being told listening starts again by itself.
    const phone = /Android|iPhone|iPad|iPod/i.test((g.navigator && g.navigator.userAgent) || '');
    let rec = null, stopped = false, silent = 0;
    const why = { 'not-allowed': 'not_granted', 'service-not-allowed': 'not_granted', 'language-not-supported': 'unavailable', 'no-speech': 'nothing', network: 'offline', aborted: 'stopped' };
    const listen = (lang) => {
      let heard = '', wrong = null;
      const mine = handlers; // whatever this one still sends after it was cancelled must not reach the next answer
      rec = new R(); rec.lang = TAG[lang] || lang; rec.interimResults = true; rec.continuous = !phone;
      rec.onstart = () => handlers && handlers === mine && handlers.ready();
      rec.onresult = (e) => {
        if (!handlers || handlers !== mine) return;
        let live = '';
        if (phone) heard = live = Array.from(e.results, (r) => r[0].transcript.trim()).filter((x, i, all) => !(all[i + 1] || '').startsWith(x)).join(' ');
        else for (let i = e.resultIndex; i < e.results.length; i++) { const x = e.results[i][0].transcript; if (e.results[i].isFinal) handlers.final(' ' + x.trim()); else live += x; }
        handlers.partial(live);
      };
      rec.onerror = (e) => { wrong = why[e.error] || 'upstream_error'; };
      rec.onnomatch = () => { wrong = wrong || 'nothing'; }; // on Android, speech it could not make out
      rec.onend = () => {
        if (handlers !== mine) return;
        if (phone && handlers && heard) handlers.final(' ' + heard);
        silent = heard ? 0 : silent + 1;
        if (phone && handlers && handlers.long && !stopped && silent < 3 && (!wrong || wrong === 'stopped' || wrong === 'nothing')) try { return listen(lang); } catch (e) { /* the browser would not start again */ }
        finish(wrong || 'stopped');
      };
      rec.start();
    };
    ears = { start: (lang) => { stopped = false; silent = 0; listen(lang); }, stop: () => { stopped = true; if (rec) rec.stop(); }, drop: () => { stopped = true; if (rec) rec[rec.abort ? 'abort' : 'stop'](); } };
  }
  function speakWithBrowser(S) {
    if (!S || !g.SpeechSynthesisUtterance) return;
    const code = (v) => v.lang.replace('_', '-').toLowerCase();
    const voice = (lang) => { const all = S.getVoices().filter((v) => code(v).startsWith(lang)); return all.find((v) => code(v) === lang + '-in' && /google|natural|online/i.test(v.name)) || all.find((v) => code(v) === lang + '-in') || all.find((v) => /google|natural|online/i.test(v.name)) || all[0]; };
    // Chrome falls silent in the middle of anything long, so it is read a sentence at a time.
    const pieces = (s) => (s.match(/[^।.?!]+[।.?!]*\s*/g) || [s]).flatMap((x) => (x.length < 170 ? [x] : x.match(/.{1,150}(?:[,\s]|$)/g) || [x])).filter((x) => /[^\s।.?!,]/.test(x));
    let turn = 0;
    V.can = (lang) => !!mouth && !!voice(lang); // many computers have no Hindi voice
    S.onvoiceschanged = () => V.change();
    mouth = {
      say: async (text, lang) => {
        const v = voice(lang), mine = ++turn;
        if (!v) throw { code: 'unavailable' };
        S.cancel();
        await new Promise((r) => setTimeout(r, 60)); // some browsers drop words spoken right after a cancel
        for (const x of pieces(text)) {
          if (mine !== turn) throw { code: 'stopped' };
          await new Promise((ok, no) => { const u = new g.SpeechSynthesisUtterance(x); u.voice = v; u.lang = v.lang; u.rate = 0.92; u.onend = ok; u.onerror = () => no({ code: 'stopped' }); S.speak(u); });
        }
      },
      stop: () => { turn++; S.cancel(); },
    };
  }

  function finish(why) {
    const h = handlers; handlers = null;
    if (!h) return;
    V.listening = false;
    if (why === 'unavailable' && !plainLanguage) plainLanguage = true; // next time, ask for the viewer's own language
    else if (why === 'unavailable') V.hears = false;
    h.end(why || 'stopped');
  }
  // Call straight from a click, with nothing awaited before it.
  V.listen = (lang, h) => {
    if (!ears || V.listening) return false;
    V.hush();
    handlers = h; V.listening = true;
    try { ears.start(lang); } catch (e) { finish('upstream_error'); }
    return true;
  };
  V.stop = () => { if (V.listening) ears.stop(); };
  V.cancel = () => { if (V.listening) { handlers = null; V.listening = false; (ears.drop || ears.stop)(); } }; // stop, and forget what was being said
  // Read aloud, 15100 is a phone number, not fifteen thousand, and 3(1) is a form.
  const aloud = (s, lang) => s.replace(/15100/g, lang === 'en' ? 'one five one double zero' : 'एक पाँच एक शून्य शून्य').replace(/3\(1\)/g, lang === 'en' ? 'three one' : 'तीन एक');
  let saying = 0; // a cancelled sentence that ends late must not hide that a newer one is playing
  V.say = async (text, lang) => {
    if (!mouth || V.listening || !text) return false;
    const mine = ++saying;
    V.speaking = true; V.change();
    try { await mouth.say(aloud(String(text), lang).slice(0, 1900), lang); return true; }
    catch (e) { if (e && e.code === 'not_granted') mouth = null; return false; }
    finally { if (mine === saying) { V.speaking = false; V.change(); } }
  };
  V.hush = () => { if (mouth && V.speaking) try { mouth.stop(); } catch (e) { /* nothing was playing */ } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
