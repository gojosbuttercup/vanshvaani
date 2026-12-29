// The screen: one question at a time beside the growing tree, and the case file below.
// All decisions are made in engine.js. This file only shows things and passes answers along.
{
  const VV = window.VV, V = VV.voice, W = VV.words, esc = VV.esc;
  const $ = (id) => document.getElementById(id);
  const KEY = 'vanshvaani';

  // mode: 'story' (telling), 'read' (the AI is reading it), 'ask' (questions)
  const S = { c: VV.newCase(), lang: 'hi', mode: 'ask', sample: false, draft: '', notes: [], past: [], marks: [], said: '', live: '', voice: false, typed: false, busy: false, guess: null, found: [], opening: false };
  let asked = 0, opened = 0, closed = 0, tapped = {}; // when this question appeared, and the last button pressed
  let ai = null, aiKnown = false, downloads = null, stopAi = null, quiet = 0;
  const onClaude = !!(window.claude && window.claude.use), canRead = () => !!ai || !aiKnown; // can a whole story be read here?
  const alive = () => VV.issues(S.c).stops.some((s) => s.key === 'ownerAlive');
  const t = (k, v) => VV.T(S.lang)(k, v), q = () => VV.next(S.c), say = (x) => x[S.lang];

  // ---- starting, saving, erasing -------------------------------------------
  function sample() {
    const s = VV.stories[0];
    let { c, notes } = VV.fromStory(s.reading, s.text);
    const gita = VV.get(c, notes.kept[0]), kept = VV.reply(c, 'keep', gita);
    c = VV.aside(VV.aside(c, '', kept), '', VV.reply(c, 'shares'), true);
    c = VV.answer(c, VV.next(c), true, 'हाँ, सब ठीक है');
    c.added = [];
    Object.assign(S, { c, mode: 'ask', sample: true, past: [], marks: [], draft: '', said: '', notes: [] });
  }
  const state = () => ({ c: S.c, lang: S.lang, mode: S.mode === 'read' ? 'story' : S.mode, sample: S.sample, draft: W.hideIds(S.draft).text, copied: !!S.copied });
  function keep() { try { if (S.sample) sessionStorage.removeItem(KEY); else sessionStorage.setItem(KEY, JSON.stringify(state())); localStorage.setItem(KEY + '-lang', S.lang); } catch (e) { /* storage is off: the draft just lives in the page */ } }
  function wipe() { // on a shared tablet, nothing of the last family may stay, not even in hidden parts of the page
    for (const id of ['live', 'body', 'log', 'person', 'done']) $(id).textContent = '';
    V.hush(); drop(); if (stopAi) stopAi.abort(); try { sessionStorage.removeItem(KEY); } catch (e) { /* nothing kept */ } Object.assign(S, { c: VV.newCase(), mode: canRead() ? 'story' : 'ask', sample: false, past: [], marks: [], notes: [], guess: null, draft: '', said: '', live: '', busy: false, voice: false });
    if (S.copied) { S.copied = false; navigator.clipboard.writeText('').catch(() => { /* not allowed just now */ }); } // nor in what "paste" would bring back
  }

  // ---- answering -----------------------------------------------------------
  const fresh = (before, after) => { const had = new Set(VV.issues(before).stops.map((s) => s.key)); return VV.issues(after).stops.filter((s) => !had.has(s.key)).map((s) => Object.assign({ warn: true }, s)); };
  const drop = () => { clearTimeout(quiet); V.cancel(); S.live = ''; S.opening = false; }; // whoever pressed a button is not speaking: forget what the microphone is still hearing
  function step(c, notes) { drop(); S.past.push(S.c); const more = fresh(S.c, c); S.c = c; S.notes = [...(notes || []).filter(Boolean), ...more]; S.marks = []; S.guess = null; S.said = ''; S.draft = ''; S.sample = S.sample && S.past.length < 400; keep(); }
  function next() { asked = Date.now(); const Q = q(); render(); $('live').textContent = S.mode !== 'ask' ? '' : S.guess ? [...S.notes, S.guess.back].map(say).join(' ') : [...S.notes.map(say), Q ? say(Q.text) : t(alive() ? 'stopTitle' : 'doneTitle')].join(' '); if ($('ask').getBoundingClientRect().top < -30) $('ask').scrollIntoView({ block: 'start' }); talk(); } // the new question is always in view
  function apply(Q, val, said, extra) {
    let c = VV.answer(S.c, Q, val, said), notes = [VV.ack(Q, val)];
    if (extra && extra.leave) for (const id of c.added) { const p = VV.get(c, id), r = VV.reply(c, p.sex === 'f' ? 'keep' : 'keepAny', p); c = VV.aside(VV.keep(c, p, said), '', r); notes.push(r); }
    step(c, notes);
  }
  // An Aadhaar or bank number is taken out before anything else sees the words, and the person is told not to say it.
  // "Is your answer no?" "Yes, there was none." That agrees, although it holds a "no".
  async function submit(text) {
    const id = W.hideIds(text);
    if (!id.hidden) return take(text);
    const rest = id.text.replace(/[\s,]*•+/g, ' ').trim(), no = VV.reply(S.c, 'noId');
    if (W.split(rest).every((w) => W.STOP.has(w)) && !/ (हां|हं|नहीं|नही|ना|yes|yeah|no) /.test(W.line(rest))) { Object.assign(S, { draft: '', said: '', guess: null, notes: [no] }); return next(); }
    await take(rest, true); S.notes = [no, ...S.notes]; next();
  }
  async function take(text, cut) { // cut: a number was taken out of it
    const Q = q(); text = text.trim();
    if (!text || S.busy) return;
    if (S.guess && Q) { // a number or name that was not in the question is a new answer: "पाँच थे", "सीता देवी है"
      const y = VV.agrees(S.c, Q, S.guess, text), b = S.guess.back, had = [...W.split(b.hi), ...W.split(b.en)], nums = W.numbers(b.hi).map((x) => x.n);
      const other = W.numbers(text).some((x) => !nums.includes(x.n)) || W.people(text).some((p) => W.split(p.name).some((w) => !had.includes(w)));
      if (y === 'each') { S.guess = null; apply(Q, { no: true }, text); S.notes = [VV.both(VV.pack.say.each)]; return next(); }
      if (y === 'yes' || (y != null && !other && W.split(text).length < 6)) return acts[y ? 'guessyes' : 'guessno']();
      S.guess = null;
    }
    if (!Q) return render();
    const r = VV.parse(S.c, Q, text);
    if (S.marks.length && r && r.val && (r.val.all || r.val.not)) { // names already tapped as dead, or under 18, count too, and are said back first
      const not = [...new Set([...S.marks, ...(r.val.not || [])])], val = r.val.all || not.length > 1 ? { not } : Object.assign({}, r.val, { not });
      Object.assign(S, { guess: { val, said: text, back: VV.echo(S.c, Q, val) }, said: '', draft: '', notes: [] }); return next();
    }
    // A longer sentence may hold an answer as well as the share question, so the AI reads that one.
    if (r && r.shares && !(ai && W.split(text).length > 7)) { const x = VV.reply(S.c, 'shares'); S.past.push(S.c); S.c = VV.aside(S.c, text, x, true); S.notes = [x]; S.draft = S.said = ''; keep(); return next(); }
    if (r && r.again) { S.draft = S.said = ''; S.voice = true; return next(); }
    if (r && r.more) { S.notes = [VV.both(VV.pack.say.nameIt)]; S.draft = S.said = ''; return next(); }
    if (r && r.known) { S.notes = [VV.both(VV.pack.say.known, { name: r.known })]; S.draft = S.said = ''; return next(); }
    if (r && r.skip && r.sure !== false) return acts.skip(r.unnamed);
    if (r && r.leave && !r.val && (r.sure !== false || !ai)) {
      const words = W.split(text), p = VV.live(S.c).find((x) => x.name && words.some((w) => w === W.split(x.name)[0] || w === W.split(x.latin || '')[0])) || (/^(child|daughters|count|spouse)$/.test(Q.kind) || /^(family|married)/.test(Q.ask) || Q.about === S.c.owner || W.sex(text) || W.people(text).length ? null : VV.get(S.c, Q.about)), x = p ? VV.reply(S.c, p.sex === 'f' ? 'keep' : 'keepAny', p) : VV.both(VV.pack.say.keepWho); // "don't write her name", before she was named, is not about the father
      S.past.push(S.c); S.c = VV.aside(VV.keep(S.c, p, text), text, x); S.notes = [x]; S.draft = S.said = ''; keep(); return next();
    }
    const label = cut && r && r.val && [r.val, ...(r.val.people || [])].some((x) => x.name && !/\s/.test(x.name)); // one word beside a number may be "फ़ोन" or "UID", not a person: say it back
    if (r && r.sure && !label) { apply(Q, r.val, text, r); return next(); }
    let heardIt = false; // did the AI read it and find no answer?
    if (ai) { // too long or unclear for the simple reader
      S.busy = true; S.said = text; S.draft = ''; render();
      try {
        const raw = await askAi(VV.answerPrompt(S.c, Q, text)), a = VV.fromAnswer(S.c, Q, raw, text);
        S.busy = false; heardIt = true;
        if (a && a.shares) { const x = VV.reply(S.c, 'shares'); S.c = VV.aside(S.c, a.val == null ? text : '', x, true); S.notes = [x]; if (a.val == null) { S.said = ''; keep(); return next(); } }
        if (a && a.skip) return acts.skip();
        if (a && a.val == null && a.more) { // no answer, but it told us something else
          let c = VV.aside(S.c, text, VV.both(VV.pack.say.unclear)); c.added = []; c = VV.merge(c, a.more, text, {}).c;
          step(c, [c.added.length ? VV.written(c) : null, VV.both(VV.pack.say.unclear)]); return next();
        }
        if (a && a.val != null) {
          let c = VV.answer(S.c, Q, a.val, text), kept = [];
          if (a.more) { const m = VV.merge(c, a.more, text, VV.refs(c, a.val, Q)); c = m.c; kept = m.notes.kept.map((k) => VV.reply(c, 'keepAny', VV.get(c, k))); }
          step(c, [c.added.length ? VV.written(c) : VV.ack(Q, a.val), ...kept]); return next();
        }
      } catch (e) { S.busy = false; if (e && e.code === 'cancelled') return render(); if (e && e.code === 'not_granted') ai = null; }
    }
    const long = !ai && W.split(text).length > 14; // a whole story, told in answer to one question
    if (!heardIt && r && r.val && r.val.no) { apply(Q, r.val, text, r); S.notes = [VV.both(VV.pack.say.each)]; return next(); } // somebody has died, but not clear who
    const back = heardIt || !r ? null : r.skip ? VV.both(VV.pack.echo.choice, (l) => ({ answer: VV.ui[l].dontKnow })) : r.val != null ? VV.echo(S.c, Q, r.val) : null; // never write down something uncertain unasked
    if (back) { Object.assign(S, { guess: { val: r.val, skip: r.skip, said: text, back, leave: r.leave, long, names: r.val && r.val.people }, said: '', draft: '', notes: [] }); return next(); }
    const who = /^(name|spouse)$/.test(Q.kind) && W.sex(text) && !W.numbers(text).length && W.split(text).length < 10; // "मेरे पति के नाम पर है", "मुन्ना की माँ"
    S.said = ''; S.draft = who ? '' : text; S.notes = [VV.both(who ? VV.pack.say.needName : VV.pack.say.unclear)];
    next();
  }

  // ---- the AI, only for stories and unclear answers ------------------------
  async function askAi(prompt, onText) {
    stopAi = new AbortController();
    try { return await ai.json(prompt, { modelTier: 'default', cache: false, signal: stopAi.signal, onText }); } finally { stopAi = null; }
  }
  function oneByOne(note) {
    const story = W.hideIds(S.draft).text.trim();
    S.c = VV.newCase();
    if (story) S.c.log.push({ at: Date.now(), who: 'elder', hi: story, en: story, note: 'story' });
    Object.assign(S, { mode: 'ask', sample: false, past: [], draft: '', notes: note ? [{ hi: VV.ui.hi[note], en: VV.ui.en[note] }] : [] });
    keep(); next();
  }
  async function readStory() {
    const x = W.hideIds(S.draft), story = x.text.trim();
    if (!story) return $('story') && $('story').focus();
    if (!ai) return oneByOne('aiNone');
    Object.assign(S, { mode: 'read', found: [], notes: [] }); render();
    const fail = (k) => { S.mode = 'story'; S.notes = [{ hi: VV.ui.hi[k], en: VV.ui.en[k] }]; render(); };
    try {
      const raw = await askAi(VV.storyPrompt(story), ({ text }) => {
        const names = [...text.matchAll(/"name"\s*:\s*"([^"\\]{1,60})"/g)].map((m) => m[1]).filter((n) => W.heard(n, story));
        if (names.length > S.found.length) { for (const n of names.slice(S.found.length)) { const s = document.createElement('span'); s.textContent = n; if ($('found')) $('found').append(s); } S.found = names; if ($('readsub')) $('readsub').textContent = t('readingSub'); }
      });
      let { c, notes } = VV.fromStory(raw, story);
      if (!VV.live(c).some((p) => p.name)) return fail('aiEmpty');
      const say1 = notes.kept.map((id) => { const p = VV.get(c, id); return VV.reply(c, p.sex === 'f' ? 'keep' : 'keepAny', p); });
      for (const r of say1) c = VV.aside(c, '', r);
      if (notes.shares) { const r = VV.reply(c, 'shares'); say1.push(r); c = VV.aside(c, '', r, true); }
      if (x.hidden) say1.push(VV.reply(c, 'noId'));
      c.added = [];
      Object.assign(S, { c: VV.newCase(), mode: 'ask', sample: false, past: [] });
      const stops = VV.issues(c).stops.filter((s) => s.key !== 'minor').map((s) => Object.assign({ warn: true }, s));
      Object.assign(S, { c, draft: '', said: '', notes: [...say1, ...stops] });
      keep(); next();
    } catch (e) {
      const code = e && e.code;
      if (code === 'cancelled' || (e && e.name === 'AbortError')) { S.mode = 'story'; return render(); }
      if (code === 'not_granted') { ai = null; return oneByOne('aiRefused'); }
      fail(code === 'rate_limited' ? 'aiBusy' : 'aiFailed');
    }
  }

  // ---- voice ---------------------------------------------------------------
  function talk() { // reads the app's words aloud once the person has started using their voice
    if (!S.voice || S.mode !== 'ask' || !V.can(S.lang)) return;
    const Q = q(), quote = Q && Q.quote ? t('quote', { q: Q.quote }) : '';
    if (S.guess && Q) return V.say([...S.notes, S.guess.back].map(say).join(' '), S.lang); // with whatever went wrong first: no internet, no microphone
    const stops = Q ? [] : VV.issues(S.c).stops; // at the end every stop is read out, so the newest one is not read twice
    V.say([...S.notes.filter((n) => Q || !n.warn).map(say), quote, Q ? say(Q.text) : alive() ? '' : say(VV.pack.say[stops.length ? 'doneFirst' : 'done']), ...stops.map(say)].filter(Boolean).join(' '), S.lang);
  }
  function mic() {
    clearTimeout(quiet);
    if (V.listening) return V.stop();
    const story = S.mode === 'story';
    Object.assign(S, { voice: true, typed: false, said: '', live: '', opening: true });
    const ok = V.listen(S.lang, {
      long: story,
      ready: () => { S.opening = false; paintMic(); },
      partial: (x) => { S.live = x; if (x) clearTimeout(quiet); paintHeard(); },
      final: (x) => {
        S.live = '';
        if (story) { S.draft = (S.draft + (S.draft && !/^\s/.test(x) ? ' ' : '') + x).replace(/^\s+/, ''); } else { S.said += x; clearTimeout(quiet); quiet = setTimeout(() => V.stop(), 1500); }
        paintHeard();
      },
      end: (why) => {
        clearTimeout(quiet); S.opening = false; S.live = '';
        const said = S.said.trim();
        if (!story && said) { S.said = ''; return submit(said); }
        const k = { not_granted: 'micRefused', unavailable: V.hears ? 'micFailed' : 'micLang', rate_limited: 'micBusy', upstream_error: 'micFailed', nothing: 'micFailed', offline: 'micOffline' }[why];
        if (k) S.notes = [{ hi: VV.ui.hi[k], en: VV.ui.en[k] }];
        if (why === 'not_granted' && onClaude) V.hears = false; // elsewhere it can be allowed in the browser and tried again
        if (k && !story) next(); else render(); // said aloud as well
      },
    });
    if (ok) { if (story && $('story')) S.draft = $('story').value; paintMic(); }
  }

  // ---- drawing the question panel ------------------------------------------
  const MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="2.5" width="6" height="11.5" rx="3" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5v4"/></svg>';
  const noMic = () => (V.hears === false ? `<p class="count">${esc(t('noMic'))}</p>` : '');
  const micButton = () => (V.hears ? `<button type="button" class="mic" id="mic">${MIC}<span id="miclabel"></span></button>` : '');
  const btn = (act, label, cls, data) => `<button type="button" data-act="${act}"${data == null ? '' : ` data-v="${esc(data)}"`} class="${cls || ''}">${esc(label)}</button>`;
  const notes = (list = S.notes) => (list.length ? `<ul class="notes">${list.map((n) => `<li class="${n.warn ? 'warn' : ''}">${esc(say(n))}${n.src && VV.pack.sources[n.src] && VV.pack.sources[n.src].url ? ` <a href="${esc(VV.pack.sources[n.src].url)}" target="_blank" rel="noopener">${esc(VV.pack.sources[n.src].short[S.lang])}</a>` : ''}</li>`).join('')}</ul>` : '');
  function quick(Q) {
    const two = (y, n) => btn('val', y, '', 'true') + btn('val', n, '', 'false');
    switch (Q.kind) {
      case 'yesno': return two(t('yes'), t('no'));
      case 'check': return Q.ask === 'fixName' ? btn('val', t('allRight'), '', 'true') : two(t('allRight'), t('notRight'));
      case 'daughters': return btn('val', t('yes'), '', '{"yes":true,"people":[]}') + btn('val', t('no'), '', '{"yes":false}');
      case 'choice': return Q.options.map((o) => btn('val', say(o), '', JSON.stringify(o.v))).join('');
      case 'spouse': return btn('val', t(Q.ask === 'otherWife' ? 'no' : 'neverMarried'), '', '{"none":true}');
      case 'child': return btn('val', t('nobodyElse'), '', '{"none":true}');
      case 'count': return Array.from({ length: 9 }, (_, n) => btn('val', n, '', `{"n":${n},"daughters":${n ? null : 0}}`)).join('');
      case 'group': {
        if (Q.ids.length === 1) return btn('val', t('yes'), '', '{"all":true}') + btn('val', t('no'), '', JSON.stringify({ not: Q.ids }));
        const alive = Q.of === 'alive', people = Q.ids.map((id) => btn('mark', VV.label(S.c, VV.get(S.c, id), S.lang), S.marks.includes(id) ? 'on' : '', id).replace('<button', `<button aria-pressed="${S.marks.includes(id)}"`)).join('');
        return (S.marks.length ? btn('val', t(alive ? 'theseDied' : 'theseYoung'), 'main', JSON.stringify({ not: S.marks })) : btn('val', t('allYes'), '', '{"all":true}')) + `<p>${esc(t(alive ? 'tapDead' : 'tapYoung'))}</p>${people}`;
      }
      default: return '';
    }
  }
  function panel() {
    if (S.mode === 'story') return `${notes()}
      <h2>${esc(t('tell'))}</h2><p class="sub">${esc(t('tellSub'))}</p>
      ${V.hears === false ? noMic() : `<div class="reply">${micButton()}</div><p class="heard" id="heard"></p>`}
      <label for="story" class="count">${esc(t('story'))}</label><textarea id="story" placeholder="${esc(t('storyHint'))}">${esc(S.draft)}</textarea>
      <div class="quick">${ai || !aiKnown ? btn('draw', t('draw'), S.draft.trim() ? 'main' : '') : ''}${btn('one', t('oneByOne'))}</div>
      <div class="row">${btn('sample', t('example'))}</div>`;
    if (S.mode === 'read') return `<h2>${esc(t('reading'))}</h2><p class="sub" id="readsub">${esc(t('readingNone'))}</p><div class="wait"></div><div class="found" id="found"></div><div class="quick">${btn('halt', t('stop'))}</div>`;
    const Q = q(), back = S.past.length ? btn('back', t('back')) : '', hear = V.can(S.lang) ? btn(V.speaking ? 'hush' : 'hear', t(V.speaking ? 'hush' : 'hear')) : '';
    if (!Q) {
      const stops = VV.issues(S.c).stops, off = alive();
      return `<h2>${esc(t(off ? 'stopTitle' : 'doneTitle'))}</h2><p class="sub">${esc(off ? say(VV.pack.stops.ownerAlive) : t(stops.length ? 'doneFirst' : 'doneSub'))}</p>${off ? '' : notes(stops.map((s) => Object.assign({ warn: true }, s)))}<div class="quick">${btn('file', t('seeFile'), 'main')}</div><div class="row">${hear}${back}</div>`;
    }
    if (S.guess) return `${notes()}<p class="quote">${esc(t('heardAs', { q: S.guess.said }))}</p><h2>${esc(say(S.guess.back))}</h2>${S.lang === 'hi' ? `<p class="sub" lang="en">${esc(S.guess.back.en)}</p>` : ''}
      <div class="reply">${micButton()}<div class="quick">${btn('guessyes', t('yes'))}${btn('guessno', t('no'))}</div></div><p class="heard" id="heard"></p>`;
    const left = VV.left(S.c), hint = S.sample && Q.kind === 'child' && S.past.length === 0 ? 'typeSample' : { name: 'typeName', child: 'typeName', spouse: 'typeName', year: 'typeYear' }[Q.kind] || 'typeHint';
    const quickly = quick(Q);
    return `${S.sample ? `<p class="about">${esc(t('sample'))}</p>` : ''}${notes()}
      <div><p class="count">${esc(!VV.get(S.c, S.c.owner) ? t('firstQ') : left > 1 ? t('left', { n: left }) : t('last'))}</p>${Q.quote ? `<p class="quote">${esc(t('quote', { q: Q.quote }))}</p>` : ''}</div>
      <h2 id="question">${esc(say(Q.text))}</h2>${S.lang === 'hi' ? `<p class="sub" lang="en">${esc(Q.text.en)}</p>` : ''}
      ${S.busy ? `<p class="heard">${esc(S.said)}</p><p class="count">${esc(t('thinking'))}</p><div class="wait"></div><div class="quick">${btn('halt', t('stop'))}</div>` : `
      <div class="reply">${micButton()}${quickly ? `<div class="quick${Q.kind === 'count' ? ' nums' : ''}">${quickly}</div>` : ''}</div>
      <p class="heard" id="heard"${V.hears ? '' : ' hidden'}></p>${S.past.length ? '' : noMic()}
      <form class="type" data-form="answer"><input id="answer" type="text" aria-label="${esc(t('answer'))}" placeholder="${esc(t(hint))}" autocomplete="off" enterkeyhint="send" value="${esc(S.draft)}"><button>${esc(t('send'))}</button></form>
      <div class="row">${hear}${btn('skip', t('dontKnow'))}${back}${!canRead() && !S.sample && !S.past.length && !VV.live(S.c).length ? btn('sample', t('example')) : ''}${VV.get(S.c, S.c.owner) ? btn('file', t('seeFile')) : ''}</div>`}`;
  }
  function paintMic() { const b = $('mic'); if (!b) return; b.classList.toggle('on', V.listening); $('miclabel').textContent = t(S.opening ? 'opening' : V.listening ? 'listening' : S.mode === 'story' && S.draft ? 'speakMore' : 'speak'); }
  const readyToDraw = () => { const b = document.querySelector('[data-act=draw]'); if (b) b.classList.toggle('main', !!S.draft.trim()); };
  function paintHeard() {
    if (S.mode === 'story' && $('story')) { $('story').value = S.draft; $('story').scrollTop = 1e6; readyToDraw(); }
    const h = $('heard'); if (!h) return;
    h.textContent = S.mode === 'story' ? '' : S.said;
    if (S.live) { const i = document.createElement('i'); i.textContent = (h.textContent ? ' ' : '') + S.live; h.append(i); }
  }

  // ---- drawing the tree ----------------------------------------------------
  function drawTree() {
    const box = $('box'), can = $('canvas'), svg = $('branches'), T = VV.fit(S.c, Math.max(260, box.clientWidth - 6)), sprout = S.past.length ? new Set(S.c.added) : new Set();
    for (const e of can.querySelectorAll('.empty')) e.remove();
    if (!T.nodes.length) { can.style.cssText = ''; svg.replaceChildren(); svg.setAttribute('width', 0); svg.setAttribute('height', 0); can.querySelectorAll('.chip').forEach((e) => e.remove()); const d = document.createElement('div'); d.className = 'empty'; d.innerHTML = `<span>?</span><p>${esc(t('emptyTree'))}</p>`; can.append(d); return; }
    can.style.width = T.w + 'px'; can.style.height = T.h + 'px';
    svg.setAttribute('width', T.w); svg.setAttribute('height', T.h);
    svg.innerHTML = T.lines.map((l) => `<path d="${l.d}" stroke-width="${Math.max(2.5, 5 - l.depth)}"${l.gap ? ' stroke-dasharray="6 9"' : sprout.has(l.key) ? ' class="new" pathLength="1"' : ''}/>`).join('');
    const had = new Map([...can.querySelectorAll('.chip')].map((e) => [e.dataset.key, e]));
    for (const n of T.nodes) {
      let e = had.get(n.key); had.delete(n.key);
      const x = VV.chipText(S.c, n, S.lang), at = `translate(${n.x}px,${n.y}px)`;
      if (!e) { e = document.createElement('button'); e.type = 'button'; e.dataset.key = n.key; e.append(document.createElement('b'), document.createElement('small')); e.style.transform = at; can.append(e); }
      e.className = `chip ${x.cls}${sprout.has(n.key) ? ' new' : ''}`;
      e.dataset.act = n.gapOf ? 'gap' : 'person'; e.dataset.v = n.id || '';
      e.style.transform = at; e.style.width = n.w + 'px'; e.style.height = n.h + 'px';
      e.children[0].textContent = x.b; e.children[1].textContent = x.s;
    }
    had.forEach((e) => e.remove());
    if (sprout.size) { const e = can.querySelector('.new:not(path)'); if (e && box.scrollWidth > box.clientWidth) box.scrollTo({ left: e.offsetLeft + new DOMMatrix(getComputedStyle(e).transform).m41 - box.clientWidth / 2, behavior: 'smooth' }); }
  }
  // Fields seen from above, behind the tree: the land the tree is about.
  function drawFields() {
    const nx = 7, ny = 5, w = 1200 / nx, h = 900 / ny, j = (i, k, s) => { const v = Math.sin(i * 127.1 + k * 311.7 + s * 74.7) * 43758.5453; return (v - Math.floor(v) - 0.5) * 0.46; };
    const at = (i, k) => [(i + (i && i < nx ? j(i, k, 1) : 0)) * w, (k + (k && k < ny ? j(i, k, 2) : 0)) * h], out = [];
    for (let i = 0; i < nx; i++) for (let k = 0; k < ny; k++) out.push(`<polygon points="${[at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1)].map((p) => p.map(Math.round).join()).join(' ')}" fill="var(--f${[1, 2, 3, 1, 2, 4, 3][(i * 3 + k * 5) % 7]})" stroke="var(--bund)" stroke-width="7" stroke-linejoin="round"/>`);
    $('fields').innerHTML = out.join('');
  }

  // ---- everything ----------------------------------------------------------
  const set = (id, text) => { $(id).textContent = text; };
  function render() {
    document.documentElement.lang = S.lang;
    $('ask').innerHTML = panel(); paintMic(); paintHeard();
    const has = !!VV.get(S.c, S.c.owner), away = has ? VV.issues(S.c).others : [];
    set('lang', t('otherLang')); $('lang').lang = S.lang === 'hi' ? 'en' : 'hi'; set('fresh', t('fresh'));
    set('sample', S.sample ? t('sampleTag') : ''); $('sample').hidden = !S.sample; set('hint', has ? t('tapName') : '');
    $('away').innerHTML = away.length ? `<b>${esc(t('away'))}</b>${away.map((x) => `<div>${esc(say(x))}</div>`).join('')}` : '';
    drawTree();
    $('file').hidden = !has; $('record').hidden = !S.c.log.length;
    if (has) { set('filetitle', t('file')); set('draft', say(VV.pack.title) + (S.lang === 'hi' ? '। ' : '. ') + t('draft')); set('save', t('saveFile')); set('copy', t('copy')); $('save').hidden = !downloads; $('body').innerHTML = VV.fileBody(S.c, S.lang, { tick: true, links: true }); }
    document.querySelector('#record summary').textContent = t('log'); $('log').innerHTML = VV.logBody(S.c, S.lang);
    set('never', t('never')); set('privacy', t(onClaude ? 'privacy' : 'privacyHere')); set('srctitle', t('sources')); $('sources').innerHTML = VV.sourceList(S.lang);
    if (S.typed && $('answer')) $('answer').focus({ preventScroll: true });
  }

  // ---- correcting someone by hand ------------------------------------------
  const deaf = () => { drop(); S.said = ''; paintMic(); paintHeard(); }; // what is said while a card is open is not an answer to the question behind it
  function openPerson(id, as) {
    const p = as ? { sex: as === 'spouse' ? ({ m: 'f', f: 'm' })[VV.get(S.c, id).sex] : null, status: 'alive' } : VV.get(S.c, id), d = $('person');
    if (!p) return;
    const pick = (nm, list, on) => `<fieldset><legend hidden>${nm}</legend>${list.map(([v, l]) => `<label><input type="radio" name="${nm}" value="${v}"${v === (on || '') ? ' checked' : ''}><span>${esc(l)}</span></label>`).join('')}</fieldset>`;
    d.innerHTML = `<form method="dialog" data-form="person" data-id="${esc(id)}" data-as="${as || ''}">
      <h2 id="ptitle">${esc(as ? t(as === 'spouse' ? 'addSpouse' : 'addChild') : VV.label(S.c, p, S.lang))}</h2>
      ${p.said ? `<p class="small">${esc(t('said'))}: “${esc(p.said)}”</p>` : ''}
      <label>${esc(t('name'))}<input type="text" id="pname" autocomplete="off" value="${esc(p.name || '')}"></label>
      ${pick('sex', [['m', t('man')], ['f', t('woman')]], p.sex)}
      ${pick('status', [['alive', t('alive')], ['dead', t('gone')], ['', t('unknown')]], p.status)}
      <label id="pyearrow"${p.status === 'dead' ? '' : ' hidden'}>${esc(t('year'))}<input type="number" id="pyear"${p.status === 'dead' ? '' : ' disabled'} inputmode="numeric" min="1850" max="${VV.thisYear}" value="${esc(p.died || '')}"></label>
      <fieldset id="pyoungrow"${p.status === 'dead' ? ' hidden' : ''}><label><input type="checkbox" id="pyoung"${VV.minor(Object.assign({ age: null, adult: null }, p)) ? ' checked' : ''}><span>${esc(t('young'))}</span></label></fieldset>
      <div class="acts"><button class="go" value="save">${esc(t('save'))}</button><button value="cancel" formnovalidate>${esc(t('cancel'))}</button></div>
      ${as ? '' : `<div class="acts more"><button type="button" data-act="addchild" data-v="${esc(id)}">${esc(t('addChild'))}</button><button type="button" data-act="addspouse" data-v="${esc(id)}">${esc(t('addSpouse'))}</button>${id === S.c.owner ? '' : `<button type="button" class="bad" data-act="takeoff" data-v="${esc(id)}">${esc(t('takeOff'))}</button><p class="small">${esc(t('takeOffNote'))}</p>`}</div>`}</form>`;
    opened = Date.now(); deaf(); if (!d.open) d.showModal();
    if (as) $('pname').focus();
  }
  // A change by hand must not lose what was typed or tapped for the question that is still open.
  function byHand(c) { const a = q() || {}, { draft, marks } = S; step(c); const b = q() || {}; if (a.key === b.key) S.draft = draft; if (a.of && a.of === b.of) S.marks = marks.filter((id) => b.ids.includes(id)); }
  function savePerson(f) {
    const id = f.dataset.id, as = f.dataset.as, val = (n) => { const e = f.querySelector(`[name=${n}]:checked`); return e && e.value ? e.value : null; }, typed = W.hideIds($('pname').value), name = typed.text.replace(/[\s,]*•+/g, '').trim() || null, status = val('status'), y = +$('pyear').value;
    const d = { name, sex: val('sex'), status, died: status === 'dead' && y >= 1850 && y <= VV.thisYear ? y : null, about: false };
    const young = $('pyoung').checked, was = as ? null : VV.get(S.c, id), at = (q() || {}).key;
    if (was && d.died === was.died) d.about = !!was.about; // the year was not touched, so a guess stays a guess
    if (!was || young !== VV.minor(was)) { d.adult = young ? false : was ? true : null; if (was && was.age != null && young === false) d.age = null; }
    if (as) { if (name || d.sex) byHand(VV.attach(S.c, id, as, d)); } else byHand(VV.edit(S.c, id, d));
    S.notes = [...(typed.hidden ? [VV.reply(S.c, 'noId')] : []), ...S.notes.filter((n) => n.warn)]; moved(at);
  }
  const moved = (at) => (S.notes.length || (q() || {}).key !== at ? next() : render()); // a correction on a card may bring another question or a warning: that is said aloud and announced too
  function confirmErase() {
    if (S.sample || (!VV.live(S.c).length && !S.draft)) { wipe(); return next(); }
    const d = $('sure');
    d.innerHTML = `<h2 id="stitle">${esc(t('eraseQ'))}</h2><p>${esc(t('eraseSub'))}</p><div class="acts" style="margin-top:16px"><button type="button" class="go" data-act="erase">${esc(t('erase'))}</button><button type="button" data-act="keepit" autofocus>${esc(t('cancel'))}</button></div>`;
    opened = Date.now(); deaf(); d.showModal();
  }
  function tell(k) { set('done', t(k)); setTimeout(() => { if ($('done').textContent === t(k)) set('done', ''); }, 6000); }

  // ---- clicks --------------------------------------------------------------
  const acts = {
    val: (v, b) => { const Q = q(); if (!Q) return; S.typed = false; apply(Q, JSON.parse(v), b.textContent); next(); },
    mark: (v) => { S.marks = S.marks.includes(v) ? S.marks.filter((x) => x !== v) : [...S.marks, v]; S.typed = false; render(); const b = document.querySelector(`[data-act=mark][data-v="${CSS.escape(v)}"]`); if (b) b.focus({ preventScroll: true }); },
    guessyes: () => { const g = S.guess; S.guess = null; if (g.skip) return acts.skip(); apply(q(), g.val, g.said, g); if (g.long) S.notes.push(VV.both(VV.pack.say.oneAtATime)); next(); },
    guessno: () => { const g = S.guess, Q = q(); S.draft = g.said; S.guess = null; drop();
      if (Q && Q.ask === 'fixName' && g.val && g.val.rename) { const val = { add: g.val.rename.map((r) => ({ name: r.name })) }; S.guess = { val, said: g.said, back: VV.echo(S.c, Q, val) }; S.notes = []; return next(); } // not instead of Kundan: then perhaps somebody who was left out
      S.notes = g.names ? [VV.both(VV.pack.say.apart)] : []; next(); },
    skip: (unnamed) => { const Q = q(); if (!Q) return; if (Q.ask === 'owner') { S.notes = [VV.both(VV.pack.say.needOwner)]; S.draft = S.said = ''; } else step(VV.skip(S.c, Q, unnamed === true)); next(); }, // without the owner there is no tree to draw
    back: () => { drop(); const have = S.c.have; S.c = S.past.pop() || S.c; for (const p of VV.issues(S.c).papers) if (p.key in have) S.c.have[p.key] = have[p.key]; S.c.added = []; S.notes = []; S.marks = []; S.guess = null; S.draft = S.said = ''; keep(); V.hush(); next(); },
    hear: () => { S.voice = true; talk(); }, hush: () => { V.hush(); },
    draw: () => readStory(), one: () => oneByOne(), halt: () => { if (stopAi) stopAi.abort(); },
    sample: () => { if (S.draft.trim() && !S.sample) return confirmErase(); drop(); sample(); keep(); next(); }, file: () => { deaf(); $('file').scrollIntoView({ behavior: 'smooth' }); $('file').focus({ preventScroll: true }); },
    gap: () => { $('ask').scrollIntoView({ block: 'start', behavior: 'smooth' }); if ($('answer')) $('answer').focus({ preventScroll: true }); },
    person: (v) => openPerson(v), addchild: (v) => openPerson(v, 'child'), addspouse: (v) => openPerson(v, 'spouse'),
    takeoff: (v) => { const at = (q() || {}).key; $('person').close(); byHand(VV.remove(S.c, v)); moved(at); },
    erase: () => { $('sure').close(); wipe(); next(); }, keepit: () => $('sure').close(),
  };
  document.addEventListener('click', (e) => {
    const soon = V.guard == null ? 700 : V.guard;
    if (e.target.closest('dialog') && Date.now() - opened < soon) return e.preventDefault(); // nor change anything on a card that has only just opened under the finger
    const b = e.target.closest('button'); if (!b) return;
    // The second tap of a shaky hand must not answer a question nobody has read yet. Typing and the microphone cannot do that.
    const now = Date.now(), act = b.dataset.act === 'hush' ? 'hear' : b.dataset.act || b.id, key = act + '|' + b.dataset.v;
    if (!b.closest('dialog') && now - closed < soon) return e.preventDefault(); // nor press what lies under a name card that has only just closed
    if (act && ((b.closest('#ask') && act !== 'mic' && now - asked < soon) || ((b.closest('#ask') || act === 'lang') && key === tapped.key && now - tapped.at < soon))) return e.preventDefault();
    tapped = { key, at: now };
    if (b.id === 'mic') return mic(); // nothing before this: the microphone needs the click itself
    if (b.dataset.act && acts[b.dataset.act]) return acts[b.dataset.act](b.dataset.v, b);
    if (b.id === 'lang') { V.hush(); S.lang = S.lang === 'hi' ? 'en' : 'hi'; keep(); next(); }
    if (b.id === 'fresh') confirmErase();
    if (b.id === 'save') downloads({ filename: 'VanshVaani draft.html', data: VV.fileDoc(S.c, S.lang) }).then(() => tell(onClaude ? 'saved' : 'savedHere'), (x) => { if (!x || x.code !== 'declined') tell('notSaved'); });
    if (b.id === 'copy') navigator.clipboard.writeText(VV.fileText(S.c, S.lang)).then(() => { S.copied = !S.sample; keep(); tell('copied'); }, () => tell('notCopied'));
  });
  document.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    if (f.dataset.form === 'answer') { drop(); S.said = ''; S.typed = true; S.draft = $('answer').value; submit(S.draft); }
    if (f.dataset.form === 'person') { $('person').close(); if (!e.submitter || e.submitter.value === 'save') savePerson(f); }
  });
  document.addEventListener('input', (e) => { if (e.target.id === 'answer' || e.target.id === 'story') { S.draft = e.target.value; closed = 0; readyToDraw(); } });
  document.addEventListener('change', (e) => {
    const x = e.target;
    if (x.dataset.have) { S.c.have[x.dataset.have] = x.checked; keep(); x.closest('section').querySelector('h3').textContent = t(VV.issues(S.c).papers.every((p) => p.have) ? 'papersDone' : 'papers'); }
    if (x.name === 'status') { $('pyearrow').hidden = $('pyear').disabled = x.value !== 'dead'; $('pyoungrow').hidden = x.value === 'dead'; }
  });
  for (const id of ['person', 'sure']) $(id).addEventListener('close', () => { closed = Date.now(); });
  const wide = new ResizeObserver(() => drawTree()); wide.observe($('box'));

  // ---- opening -------------------------------------------------------------
  let shown = '';
  V.change = () => {
    const b = document.querySelector('[data-act=hear],[data-act=hush]'); // starting or stopping the voice changes this one button, so typing is never disturbed
    if (b) { b.dataset.act = V.speaking ? 'hush' : 'hear'; b.textContent = t(b.dataset.act); }
    const now = [V.hears, V.can('hi'), V.can('en')].join();
    if (now !== shown && !V.listening) { shown = now; if (!S.busy && S.mode !== 'read') render(); }
  };
  function start(old) {
    try { S.lang = localStorage.getItem(KEY + '-lang') === 'en' ? 'en' : 'hi'; } catch (e) { /* Hindi */ }
    if (!old || !old.c) try { old = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { old = null; }
    if (old && old.c && old.c.v === 2 && Array.isArray(old.c.people)) Object.assign(S, { c: old.c, lang: old.lang === 'en' ? 'en' : 'hi', mode: old.mode === 'story' && canRead() ? 'story' : 'ask', sample: !!old.sample, draft: old.draft || '', copied: !!old.copied }); // a phone may reload the page while the person is pasting it somewhere
    else sample();
    render();
  }
  drawFields();
  document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Mukta:wght@400;500;600;700&family=Tiro+Devanagari+Hindi&display=swap' })); // added from here, so a slow font host never holds the page up
  const claude = window.claude, use = (n) => Promise.resolve().then(() => claude.use(n)).catch(() => null);
  if (onClaude) {
    use('sample').then((x) => { ai = x; aiKnown = true; if (S.mode === 'story') render(); });
    use('downloads').then((x) => { if (x) { downloads = (f) => x.save(f); $('save').hidden = false; } });
  } else { // anywhere else: no AI, but everything else works
    aiKnown = true;
    downloads = async ({ filename, data }) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'text/html' })); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  }
  if (claude && claude.hot) { if (claude.hot.snapshot) claude.hot.snapshot(state); if (claude.hot.ready) claude.hot.ready(start); else start(claude.hot.data); } else start();
  V.init();
}
