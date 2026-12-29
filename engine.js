// The rules. No AI in this file: the same family always gets the same questions, gaps and stops.
// A case is plain data. Every function that changes one returns a new copy, so the app can undo.
(function (g) {
  'use strict';
  const VV = (g.VV = g.VV || {});
  const W = VV.words, P = () => VV.pack;
  VV.thisYear = new Date().getFullYear();

  const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => (v[k] == null ? '' : v[k]));
  const both = (t, vars) => { const v = typeof vars === 'function' ? vars : () => vars || {}; return { hi: fill(t.hi, v('hi')), en: fill(t.en, v('en')), src: t.src || null }; };
  const copy = (c) => (typeof structuredClone === 'function' ? structuredClone(c) : JSON.parse(JSON.stringify(c)));

  // ---- the family ----------------------------------------------------------
  const newCase = () => ({
    v: 2, owner: null, speaker: null, people: [], claims: {}, events: [], excluded: [], leaveOut: [],
    flags: { dispute: null, will: null, marriages: null, leftOff: null },
    asked: {}, have: {}, log: [], added: [], story: '', expand: false, fix: false, want: null, n: 0,
  });
  const live = (c) => c.people.filter((p) => !p.removed);
  const get = (c, id) => live(c).find((p) => p.id === id) || null;
  const kids = (c, id) => live(c).filter((p) => p.parents.includes(id));
  const spouses = (c, id) => { const p = get(c, id); return p ? p.spouses.map((s) => get(c, s)).filter(Boolean) : []; };
  // A number like "हम तीन भाई हैं" is about the sons only: a sister does not make it wrong.
  const onlySons = (said) => { const s = W.line(said); return W.numbers(said).some((x) => /^(भाई|भाय|भइया|बेटे|बेटों|बेटा|बेटवा|लडके|लडका|brothers?|sons?)$/.test(/^(गो|ठो|टा|ही|सगे|छोटे|बडे|younger|elder|more|other)$/.test(x.next) ? x.after : x.next)) /* "चार थे, बेटा" is said to the listener */ && !/बहन|बहिन|बेटी|बेटियां|लडकी|बच्चे|बच्चा|संतान|sister|daughter|child|sibling/.test(s); };
  const counted = (c, id) => { const m = c.claims[id]; return kids(c, id).filter((k) => !(m && m.daughters == null && onlySons(m.said) && k.sex === 'f')); };
  const minor = (p) => p.status !== 'dead' && (p.adult === false || (p.age != null && p.age < P().adultAge));

  function add(c, d) {
    const p = Object.assign({ id: '', name: null, latin: null, sex: null, status: null, died: null, about: false, age: null, adult: null,
      parents: [], spouses: [], said: '', from: 'asked', confirmed: false, removed: null }, d);
    if (!p.id || c.people.some((x) => x.id === p.id)) do p.id = 'n' + ++c.n; while (c.people.some((x) => x.id === p.id));
    c.people.push(p); c.added.push(p.id); // `added` is who the last answer brought in
    return p;
  }
  function addChild(c, p, d, spouseId) {
    const s = spouses(c, p.id), other = spouseId || (s.length === 1 ? s[0].id : null);
    return add(c, Object.assign({ parents: other ? [p.id, other] : [p.id] }, d));
  }
  function place(c, x, p, spouseId) {
    const up = (a, d) => a === x.id || (d < 12 && parentsOf(c, a).some((k) => up(k.id, d + 1)));
    if (up(p.id, 0)) return;
    const s = spouses(c, p.id), other = spouseId || (s.length === 1 ? s[0].id : null);
    x.parents = other && other !== x.id ? [p.id, other] : [p.id];
  }
  const plain = (p) => W.latin(p.name || p.latin || '').toLowerCase().split(/\s+/).filter(Boolean);
  const sameWho = (a, b) => { const x = plain(a), y = plain(b); return x.length > 0 && y.length > 0 && x[0] === y[0] && (x.length === 1 || y.length === 1 || x.join(' ') === y.join(' ')); }; // शांति is शांति देवी, but राम लाल is not राम प्रसाद
  function addSpouse(c, p, d) {
    const s = add(c, Object.assign({ spouses: [p.id] }, d));
    p.spouses.push(s.id);
    if (s.sex && !p.sex) p.sex = s.sex === 'f' ? 'm' : 'f';
    if (p.sex && !s.sex) s.sex = p.sex === 'f' ? 'm' : 'f';
    const n = spouses(c, p.id).length;
    if (n === 1) for (const k of kids(c, p.id)) if (k.parents.length === 1) k.parents.push(s.id);
    if (n === 2 && core(c, p)) for (const k of kids(c, p.id)) k.parents = [p.id]; // the first wife was only assumed to be the mother: now it is asked
    return s;
  }

  // The parent through whom someone belongs to the owner's line, or null.
  function blood(c, p) {
    if (!p || p.id === c.owner) return null;
    const line = (id, d) => id === c.owner || (d < 12 && !!get(c, id) && get(c, id).parents.some((x) => line(x, d + 1)));
    return p.parents.map((id) => get(c, id)).filter(Boolean).find((x) => line(x.id, 0)) || null;
  }
  const core = (c, p) => p.id === c.owner || !!blood(c, p);
  const partner = (c, p) => p.spouses.map((id) => get(c, id)).find((x) => x && core(c, x)) || null;
  const inTree = (c, p) => core(c, p) || !!partner(c, p);
  const others = (c) => live(c).filter((p) => !inTree(c, p));
  const parentsOf = (c, id) => { const p = get(c, id); return p ? p.parents.map((x) => get(c, x)).filter(Boolean) : []; };
  const ownersFather = (c) => parentsOf(c, c.owner).find((p) => p.sex !== 'f' && (p.name || p.latin)) || null;

  function relation(c, p, lang) {
    const t = (hi, en) => (lang === 'en' ? en : hi), by = (m, f, n) => (p.sex === 'm' ? m : p.sex === 'f' ? f : n);
    if (p.id === c.owner) return t('मूल रैयत', 'Recorded owner');
    const b = blood(c, p), m = partner(c, p);
    if (b && b.id === c.owner) return by(t('पुत्र', 'Son'), t('पुत्री', 'Daughter'), t('संतान', 'Child'));
    if (b && blood(c, b) && blood(c, b).id === c.owner) return b.sex === 'f'
      ? by(t('नाती', 'Grandson'), t('नातिन', 'Granddaughter'), t('नाती-नातिन', 'Grandchild'))
      : by(t('पौत्र', 'Grandson'), t('पौत्री', 'Granddaughter'), t('पौत्र-पौत्री', 'Grandchild'));
    if (b) return t('वंशज', 'Descendant');
    if (m && m.id === c.owner) return by(t('पति', 'Husband'), t('पत्नी', 'Wife'), t('पति या पत्नी', 'Husband or wife'));
    if (m) return by(t('दामाद', 'Son-in-law'), t('बहू', 'Daughter-in-law'), t('बहू या दामाद', 'Son- or daughter-in-law'));
    const o = get(c, c.owner);
    if (p.kin && p.kin[lang === 'en' ? 'en' : 'hi']) return p.kin[lang === 'en' ? 'en' : 'hi'];
    if (o && o.parents.includes(p.id)) return by(t('मूल रैयत के पिता', "Owner's father"), t('मूल रैयत की माता', "Owner's mother"), t('मूल रैयत के माता-पिता', "Owner's parent"));
    if (o && p.parents.some((x) => o.parents.includes(x))) return by(t('मूल रैयत के भाई', "Owner's brother"), t('मूल रैयत की बहन', "Owner's sister"), t('मूल रैयत के भाई-बहन', "Owner's brother or sister"));
    return t('परिवार', 'Family');
  }
  // Which son, daughter or child this is, in the order they were told, so "पहले बेटे" is never said of somebody else. 0 when there is only one, or the age already tells.
  function rank(c, p, b) {
    const near = kids(c, b.id), all = near.filter((k) => !p.sex || k.sex === p.sex);
    if (p.sex && near.some((k) => !k.sex)) return 0; // "third son" cannot be said before it is known who is a son
    return all.length > 1 && p.age == null ? all.findIndex((k) => k.id === p.id) + 1 : 0;
  }
  // A name, or a description when there is no name yet: "दिनेश का बच्चा (12 साल)".
  function label(c, p, lang) {
    if (!p) return '';
    const hi = lang !== 'en', n = hi ? p.name || p.latin : p.latin || W.latin(p.name);
    if (n) return n;
    const b = blood(c, p), m = partner(c, p), pick = (a, f, u) => (p.sex === 'm' ? a : p.sex === 'f' ? f : u);
    const i = b ? rank(c, p, b) : 0, nth = i ? W.nth(i, lang) + ' ' : '', nthHi = nth.replace(/े /, p.sex === 'f' ? 'ी ' : 'ा ').replace(/ें /, p.sex === 'f' ? 'ीं ' : 'ाँ '); // तीसरा बेटा, पाँचवीं बेटी
    if (b) return hi ? `${who(c, b, lang)} ${pick('का', 'की', 'का')} ${nthHi}${pick('बेटा', 'बेटी', 'बच्चा')}${p.age != null ? ` (${p.age} साल)` : ''}` : `${who(c, b, lang)}'s ${nth}${pick('son', 'daughter', 'child')}${p.age != null ? ` (age ${p.age})` : ''}`;
    if (m) return hi ? `${who(c, m, lang)} ${pick('के पति', 'की पत्नी', 'के पति या पत्नी')}` : `${who(c, m, lang)}'s ${pick('husband', 'wife', 'husband or wife')}`;
    return inTree(c, p) || relation(c, p, 'en') === 'Family' ? (hi ? 'नाम पता नहीं' : 'Name not known') : relation(c, p, lang);
  }
  // The same person as they read before का or की: "दिनेश के 12 साल के बच्चे".
  function who(c, p, lang) {
    if (p.name || p.latin) return label(c, p, lang);
    const b = blood(c, p);
    if (!b) return label(c, p, lang).replace(/^Name not known$/, 'that person').replace(/^नाम पता नहीं$/, 'उस व्यक्ति');
    const i = rank(c, p, b);
    if (lang === 'en') return `${who(c, b, lang)}'s ${p.age != null ? p.age + '-year-old ' : i ? W.nth(i, lang) + ' ' : ''}${p.sex === 'm' ? 'son' : p.sex === 'f' ? 'daughter' : 'child'}`;
    const f = p.sex === 'f', nth = i ? W.nth(i, 'hi') : '';
    return `${who(c, b, lang)} ${f ? 'की' : 'के'} ${p.age != null ? `${p.age} साल ${f ? 'की' : 'के'} ` : nth ? (f ? nth.replace(/े$/, 'ी').replace(/ें$/, 'ीं') : nth) + ' ' : ''}${p.sex === 'm' ? 'बेटे' : f ? 'बेटी' : 'बच्चे'}`;
  }
  const plainly = (c, p, lang) => (p.name || p.latin ? label(c, p, lang) : lang === 'en'
    ? `${p.sex === 'm' ? 'a son' : p.sex === 'f' ? 'a daughter' : 'a child'} whose name isn't known` : `${p.sex === 'm' ? 'एक बेटा जिसका' : p.sex === 'f' ? 'एक बेटी जिसका' : 'एक बच्चा जिसका'} नाम पता नहीं`);
  const join = (a, lang) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + (lang === 'en' ? ' and ' : ' और ') + a[a.length - 1]);
  const list = (c, ps, lang) => join(ps.map((p) => label(c, p, lang)), lang);

  // Everyone on the tree in family order: a person, their husband or wife, then each child with their own family.
  function order(c) {
    const out = [], seen = new Set();
    const walk = (p, depth) => {
      if (!p || seen.has(p.id)) return;
      seen.add(p.id); out.push({ p, depth, spouse: false });
      const sp = spouses(c, p.id).filter((s) => !seen.has(s.id));
      for (const s of sp) { seen.add(s.id); out.push({ p: s, depth, spouse: true }); }
      for (const k of kids(c, p.id)) walk(k, depth + 1);
    };
    walk(get(c, c.owner), 0);
    return out;
  }
  function summary(c, lang) {
    const hi = lang !== 'en', s = [];
    for (const { p, spouse } of order(c)) {
      if (spouse) continue;
      const n = who(c, p, lang), sp = spouses(c, p.id), ks = kids(c, p.id), f = p.sex === 'f', x = !p.sex;
      const mate = sp.map((x) => (x.name || x.latin ? label(c, x, lang) : hi ? 'नाम पता नहीं' : 'name not known')), many = sp.length > 1;
      if (sp.length) s.push(hi ? `${n} ${x ? 'के पति या पत्नी' : f ? 'के पति' : many ? 'की पत्नियाँ' : 'की पत्नी'}, ${join(mate, lang)}।` : `${n}'s ${x ? 'husband or wife' : f ? 'husband' : many ? 'wives' : 'wife'}: ${join(mate, lang)}.`);
      if (ks.length === 1 && (ks[0].name || ks[0].latin)) { const k = ks[0], g = k.sex; s.push(hi ? `${n} ${g === 'm' ? 'का एक बेटा' : g === 'f' ? 'की एक बेटी' : 'का एक बच्चा'}, ${label(c, k, lang)}।` : `${n}'s ${g === 'm' ? 'son' : g === 'f' ? 'daughter' : 'child'}: ${label(c, k, lang)}.`); }
      else if (ks.length === 1) { const g = ks[0].sex; s.push(hi ? `${n} ${g === 'm' ? 'का एक बेटा' : g === 'f' ? 'की एक बेटी' : 'का एक बच्चा'}, जिसका नाम पता नहीं।` : `${n}'s ${g === 'm' ? 'son' : g === 'f' ? 'daughter' : 'child'}: name not known.`); }
      else if (ks.length) s.push(hi ? `${n} के बच्चे, ${join(ks.map((k) => plainly(c, k, lang)), lang)}।` : `${n}'s children: ${join(ks.map((k) => plainly(c, k, lang)), lang)}.`);
    }
    if (!s.length && get(c, c.owner)) s.push(hi ? `वंशावली में अभी सिर्फ़ ${who(c, get(c, c.owner), lang)} का नाम है।` : `So far only ${label(c, get(c, c.owner), lang)} is on the tree.`);
    return s.join(' ');
  }

  // ---- what to ask next ----------------------------------------------------
  function make(c, ask, kind, key, p, vars, extra) {
    const v = (l) => Object.assign({ name: p ? who(c, p, l) : '', who: p ? who(c, p, l) : '' }, typeof vars === 'function' ? vars(l) : vars);
    return Object.assign({ key, ask, kind, about: p ? p.id : null, text: both(P().ask[ask], v) }, extra);
  }
  const grown = (p) => p.died != null && VV.thisYear - p.died > P().adultAge; // children of someone who died this long ago are adults

  // "चार भाई" or "पाँच भाई-बहन": say it back the way it was said. Empty when the number was about someone's children.
  function siblings(said, lang) {
    const s = W.norm(said), b = /भाई|भाय|भइया|brother/.test(s), f = /बहन|बहिन|sister/.test(s);
    return b || f || /sibling/.test(s) ? (lang === 'en' ? (b && !f ? 'brothers' : f && !b ? 'sisters' : 'brothers and sisters') : b && !f ? 'भाई' : f && !b ? 'बहनें' : 'भाई-बहन') : '';
  }
  const what = (m, lang, n) => { const boys = m.daughters == null && onlySons(m.said); return lang === 'en' ? (boys ? 'son' : 'child') + (n === 1 ? '' : boys ? 's' : 'ren') : (boys ? 'बेट' : 'बच्च') + (n === 1 ? 'ा' : 'े'); };
  const whose = (n, sons, many, lang) => (lang === 'en' ? `the name${many > 1 ? 's' : ''} of ${n}'s ${sons ? 'son' : 'daughter'}${many > 1 ? 's' : ''}` // "रमेश के बेटों के नाम", "the name of Ramesh's daughter"
    : `${n} ${sons ? 'के' : 'की'} ${sons ? (many > 1 ? 'बेटों के' : 'बेटे का') : many > 1 ? 'बेटियों के' : 'बेटी का'} नाम`);
  function* family(c, p, role) {
    const A = c.asked, ks = kids(c, p.id), sp = spouses(c, p.id), cl = c.claims[p.id], bySex = (m, f, n) => (p.sex === 'm' ? m : p.sex === 'f' ? f : n);
    if (role !== 'owner' && !cl && !ks.length && !sp.length) {
      const k = 'family:' + p.id;
      if (!A[k]) { yield make(c, role === 'next' ? 'married' : bySex('familyM', 'familyF', 'family'), 'yesno', k, p); return; }
      if (A[k].v !== true) return;
    }
    // How many children, then who they are.
    if (!cl && !A['count:' + p.id]) yield make(c, 'count', 'count', 'count:' + p.id, p);
    for (const h of [p, ...(sp.length > 1 ? sp : [])]) { // with two wives, a number can belong to one of them
      const m = c.claims[h.id], k = counted(c, h.id).length;
      if (!m) continue;
      const vars = (l) => ({ n: W.num(m.n, l), k: W.num(k, l), nth: W.nth(m.n, l, siblings(m.said) === 'बहनें'), sib: siblings(m.said, l) + (l === 'en' ? '' : siblings(m.said) === 'बहनें' ? ' बताईं' : ' कहे'), what: what(m, l, m.n), whose: whose(who(c, h, l), onlyOne(m) === 0, m.n, l) });
      if (k < m.n && !A[`child:${h.id}:${k}`]) yield make(c, !k ? (onlyOne(m) === 0 || onlyOne(m) === m.n ? 'firstKnown' : m.n === 1 ? 'first1' : 'first') : m.from === 'asked' ? 'next' : (siblings(m.said) ? 'missingSib' : 'missingKid') + (m.n - k === 1 ? '1' : ''), 'child', `child:${h.id}:${k}`, h, vars, { left: m.n - k });
      if (k > m.n && !A[`over:${h.id}:${k}`]) yield make(c, m.n > 1 ? 'over' : 'over' + m.n, 'yesno', `over:${h.id}:${k}`, h, vars);
    }
    // For someone without a name, the elder's own words are shown as a reminder of who is meant.
    for (const x of ks) if (!x.sex && (x.name || x.latin) && !A['sex:' + x.id]) yield make(c, 'sex', 'choice', 'sex:' + x.id, x, null, { options: P().options.sex });
    for (const x of [...sp, ...ks]) if (!x.name && !x.latin && !x.unnamed && !A['name:' + x.id]) yield make(c, !x.sex && ks.includes(x) ? 'nameSex' : 'nameOf', 'name', 'name:' + x.id, x, null, { quote: x.said || '' });
    if (sp.length > 1) for (const x of ks) if (!x.parents.some((id) => sp.some((s) => s.id === id)) && !A['mother:' + x.id])
      yield make(c, p.sex === 'f' ? 'fatherOf' : 'mother', 'choice', 'mother:' + x.id, x, null, { options: sp.map((s) => ({ v: s.id, hi: label(c, s, 'hi'), en: label(c, s, 'en') })) });

    // The daughters question: every couple, every time. Skipped only when the elder has just answered
    // "how many, counting married daughters and any who have died" with an exact number of daughters.
    if (!(cl && cl.from === 'asked' && cl.daughters != null && ks.filter((x) => x.sex === 'f').length >= cl.daughters)) {
      for (const s of sp.length > 1 ? sp : [null]) {
        const mine = s ? ks.filter((k) => k.parents.includes(s.id)) : ks, ds = mine.filter((x) => x.sex === 'f'), key = 'daughters:' + p.id + (s ? ':' + s.id : '');
        const name = (l) => (s ? join([who(c, p, l), who(c, s, l)], l) : who(c, p, l));
        if (c.want && c.want.key === key) { yield make(c, 'daughterName', 'child', `${key}:${ds.length}`, p, null, { couple: s && s.id }); continue; }
        if (!A[key]) yield make(c, 'daughters' + (ds.length > 1 ? '' : ds.length), 'daughters', key, p, (l) => ({ name: name(l), list: join(ds.map((d) => (d.name || d.latin ? label(c, d, l) : l === 'en' ? "name not known" : 'नाम पता नहीं')), l) }), { couple: s && s.id });
      }
    }
    if (!sp.length && !A['spouse:' + p.id]) yield make(c, bySex('wife', 'husband', 'spouse'), 'spouse', 'spouse:' + p.id, p);

    const open = [...sp, ...ks].filter((x) => !x.status), baby = (x) => x.unnamed && !x.name;
    yield* group(c, 'alive', open.filter((x) => !baby(x)), p); for (const x of open.filter(baby)) yield* group(c, 'alive', [x], p); // a child who was never named is asked about alone
    if (!grown(p)) yield* group(c, 'adult', ks.filter((x) => x.status !== 'dead' && x.age == null && x.adult == null && x.id !== c.speaker && !x.spouses.length && !kids(c, x.id).length), p);
    for (const x of [...sp, ...ks]) if (x.status === 'dead' && !x.died && !A['died:' + x.id]) yield make(c, 'died', 'year', 'died:' + x.id, x);
  }
  // One question about several people. If the answer is only "no", ask about each in turn.
  function* group(c, ask, ps, p) {
    if (!ps.length) return;
    const A = c.asked, one = (x) => `${ask}:${x.id}`, key = `${ask}:${ps.map((x) => x.id).join('+')}`;
    const apart = Object.keys(A).some((k) => A[k].v === 'no' && k.startsWith(ask + ':') && ps.every((x) => k.slice(ask.length + 1).split('+').includes(x.id)));
    const q = (xs, k) => make(c, ask === 'adult' ? (xs.length > 1 ? 'adult' : 'adult1') : xs.length > 1 ? 'alive' : 'living', 'group', k, xs.length > 1 ? p : xs[0], (l) => ({ list: xs.length > 1 ? list(c, xs, l) : who(c, xs[0], l) }), { ids: xs.map((x) => x.id), of: ask });
    if (ps.length > 1 && !apart) { if (!A[key]) yield q(ps, key); return; }
    for (const x of ps) if (!A[one(x)]) yield q([x], one(x));
  }
  // The families of children who have died. Someone who died as a child has none.
  function* late(c, p, depth) {
    for (const k of kids(c, p.id)) if (k.status === 'dead' && k.adult !== false && depth < 6) { yield* family(c, k, 'late'); yield* late(c, k, depth + 1); }
  }
  // Family members the story did not place: ask whose child each one is.
  function* strays(c, o) {
    const near = (p) => o.parents.includes(p.id) || p.parents.some((x) => o.parents.includes(x)) || p.spouses.some((x) => o.parents.includes(x) || (get(c, x) && inTree(c, get(c, x)))); // the wife's other husband is not somebody's lost child
    for (const p of others(c)) if ((p.name || p.latin) && !p.kin && !near(p) && !c.asked['place:' + p.id])
      yield make(c, 'place', 'choice', 'place:' + p.id, p, null, { quote: p.said || '', options: [...[o, ...kids(c, o.id)].slice(0, 9).map((x) => ({ v: x.id, hi: label(c, x, 'hi'), en: label(c, x, 'en') })), P().options.none] });
  }
  function* questions(c) {
    const A = c.asked, o = get(c, c.owner), F = c.flags;
    if (!o) { if (!A.owner) yield make(c, 'owner', 'name', 'owner', null); return; }
    if (c.story && !A.heard) yield make(c, c.fix ? 'fixName' : 'heard', 'check', 'heard', o, (l) => ({ list: list(c, live(c).filter((p) => p.name || p.latin), l) }));
    if (!o.status && !A['living:' + o.id]) yield make(c, 'living', 'group', 'living:' + o.id, o, null, { ids: [o.id], of: 'alive' });
    if (o.status === 'alive') return;
    if (!o.sex && !A['sex:' + o.id]) yield make(c, 'ownerSex', 'choice', 'sex:' + o.id, o, null, { options: P().options.ownerSex });
    if (!o.died && !A['died:' + o.id]) yield make(c, 'died', 'year', 'died:' + o.id, o);
    yield* strays(c, o);
    yield* family(c, o, 'owner');
    yield* late(c, o, 0);
    for (const e of c.events) {
      const by = get(c, e.by), k = 'clash:' + e.id;
      if (!by || !by.died) continue;
      if (e.year > by.died && !A[k]) yield make(c, 'clash', 'choice', k, by, { died: by.died, year: e.year }, { options: P().options.clash, event: e.id });
      if (A[k] && A[k].v === 'paper' && !A['paperYear:' + e.id]) yield make(c, 'paperYear', 'year', 'paperYear:' + e.id, by, null, { event: e.id });
    }
    if (!ownersFather(c) && !A.father) yield make(c, 'father', 'name', 'father', o);
    if (spouses(c, o.id).length < 2 && !A.marriages) yield make(c, !spouses(c, o.id).length && (A['spouse:' + o.id] || {}).r === 'answered' ? 'adopted' : 'marriages', 'yesno', 'marriages', o, null, { ask: 'marriages' }); // said to have never married: only the adoption is asked about
    if (A.marriages && A.marriages.v === true && spouses(c, o.id).length === 1 && !A.otherWife) yield make(c, 'otherWife', 'spouse', 'otherWife', o, (l) => ({ mate: who(c, spouses(c, o.id)[0], l) }));
    if (!F.will && !A.will) yield make(c, 'will', 'yesno', 'will', o);
    if (!F.dispute && !A.dispute) yield make(c, 'dispute', 'yesno', 'dispute', o);
    const alive = kids(c, o.id).filter((k) => k.status !== 'dead' && !minor(k)); // a child of ten is not asked about marriage
    if (alive.length && !A.nextgen) yield make(c, 'nextgen', 'yesno', 'nextgen', o, null, { last: true });
    if (c.expand) for (const k of alive) { yield* family(c, k, 'next'); yield* late(c, k, 1); }
    const key = 'readback:' + live(c).map((p) => p.id + (p.name || p.latin || '')).join('|');
    if (!A[key]) yield make(c, c.fix ? 'fixName' : 'readback', 'check', key, o, (l) => ({ summary: summary(c, l) }), { last: true });
  }
  const next = (c) => { for (const q of questions(c)) return q; return null; };
  const pending = (c) => [...questions(c)].filter((q) => !q.last && q.key !== 'heard');
  const left = (c) => [...questions(c)].reduce((n, q) => n + (q.left || 1), 0);

  // ---- applying an answer --------------------------------------------------
  const say = (c, by, t, note) => c.log.push({ at: Date.now(), who: by, hi: t.hi, en: t.en, note: note || '' });
  const facts = (x, said) => ({ name: x.name || null, latin: x.latin || null, sex: x.sex || W.sexOfName(x.name) || W.sexOfName(x.latin), status: x.status || null, died: x.died || null, about: !!x.about, age: x.age == null ? null : x.age, adult: typeof x.adult === 'boolean' ? x.adult : null, said: x.said || said, unnamed: !!x.unnamed });
  function born(c, p, ps, said, couple) { // add children, never twice
    for (const x of ps) {
      if (x.name && kids(c, p.id).some((k) => W.same(k.name, x.name))) continue;
      const stray = x.name && others(c).find((k) => W.same(k.name, x.name) && !k.parents.length && !get(c, c.owner).parents.includes(k.id)); // already mentioned, only not placed; the owner's father is not somebody's lost child
      if (stray) { place(c, stray, p, couple); for (const f of ['sex', 'status', 'age']) if (stray[f] == null) stray[f] = x[f] == null ? null : x[f]; c.added.push(stray.id); } else addChild(c, p, facts(x, said), couple);
    }
  }
  function answer(c0, q, val, said) {
    const c = copy(c0), p = get(c, q.about), S = String(said || '').trim(), A = c.asked;
    c.added = [];
    say(c, 'app', q.text); say(c, 'elder', { hi: S || '✓', en: S || '✓' });
    const dead = (x, w) => { x.status = 'dead'; if (w) { x.died = w.year; x.about = !!w.about; } };
    let done = true;
    switch (q.ask) {
      case 'owner': { // already mentioned in the story, or new
        const known = live(c).find((x) => W.same(x.name, val.name) || W.same(x.latin, val.name));
        c.owner = (known || add(c, facts(val, S))).id;
        break;
      }
      case 'heard': case 'readback': case 'fixName':
        if (val === true) { live(c).forEach((x) => { x.confirmed = true; }); c.fix = false; }
        else if (val && val.add) { done = false; c.fix = false; born(c, p, val.add, S); const cl = c.claims[p.id], n = counted(c, p.id).length; if (cl && cl.n < n) { cl.was = cl.was || cl.n; cl.n = n; cl.more = true; } } // remembered at the end
        else { done = false; if (val && val.rename) { for (const r of val.rename) { const x = get(c, r.id); if (x) { x.was = x.name; x.name = r.name; x.latin = r.latin || null; } } c.fix = false; } else c.fix = true; }
        break;
      case 'died': dead(p, val); break;
      case 'count': c.claims[p.id] = { n: val.n, daughters: val.daughters == null ? null : val.daughters, from: 'asked', said: S }; break;
      case 'first': case 'first1': case 'firstKnown': case 'next': case 'missingSib': case 'missingSib1': case 'missingKid': case 'missingKid1': {
        const cl = c.claims[p.id];
        if (val.people) { born(c, p, val.people, S); if (cl && cl.n < counted(c, p.id).length) { cl.n = counted(c, p.id).length; cl.more = true; } }
        else { cl.was = cl.was || cl.n; cl.n = val.none ? counted(c, p.id).length : Math.max(val.n, counted(c, p.id).length); done = !!val.none; } // fewer than first said: corrected, and noted for the officer
        break;
      }
      case 'over': case 'over0': case 'over1': if (val) { c.claims[p.id].was = c.claims[p.id].n; c.claims[p.id].n = counted(c, p.id).length; } break;
      case 'nameOf': case 'nameSex': p.name = val.name; p.sex = val.sex || p.sex || W.sexOfName(val.name); if (val.status === 'dead') p.status = 'dead'; if (val.age != null) p.age = val.age; p.said = p.said || S; break;
      case 'sex': case 'ownerSex': p.sex = val; for (const s of spouses(c, p.id)) if (!s.sex) s.sex = val === 'f' ? 'm' : 'f'; break;
      case 'mother': case 'fatherOf': p.parents = [(blood(c, p) || { id: p.parents[0] }).id, val]; break;
      case 'place': if (val !== 'none') { place(c, p, get(c, val)); c.added.push(p.id); } break;
      case 'daughters0': case 'daughters1': case 'daughters':
        if (val.yes) { done = false; if (val.people && val.people.length) girls(c, p, val.people, S, q.couple); else c.want = { key: q.key }; }
        break;
      case 'daughterName': if (val.none) A[c.want.key] = { r: 'answered', v: true, text: q.text }; else girls(c, p, val.people || [val], S, q.couple); c.want = null; break;
      case 'otherWife': case 'wife': case 'husband': case 'spouse': if (!val.none) for (const x of val.people || [val]) if (!spouses(c, p.id).some((s) => sameWho(s, x))) addSpouse(c, p, Object.assign(facts(x, S), { sex: q.ask === 'wife' ? 'f' : q.ask === 'husband' ? 'm' : p.sex === 'm' ? 'f' : p.sex === 'f' ? 'm' : x.sex || null })); if (/ (याद|इयाद|मोन|पता|मालूम|ध्यान|खियाल|भूल|भुला|know|remember|recall|forgot|forgotten) /.test(W.line(S))) for (const s of spouses(c, p.id)) if (c.added.includes(s.id) && !s.name) A['name:' + s.id] = { r: 'skipped', text: q.text }; break; // "nobody remembers her name": not asked again
      case 'alive': case 'living': case 'adult': case 'adult1': {
        const no = new Set(val.not || []);
        if (val.no) break; // several people and only "no": the next questions ask about each
        for (const id of q.ids) { const x = get(c, id); if (q.of === 'adult') { if (no.has(id) || !val.only) x.adult = !no.has(id); if (no.has(id) && val.age != null) x.age = val.age; } else if (no.has(id)) dead(x, val.when); else x.status = 'alive'; }
        break;
      }
      case 'clash': if (val === 'died') { p.diedWas = p.died; p.died = null; p.about = false; delete A['died:' + p.id]; done = false; } break;
      case 'paperYear': { const e = c.events.find((x) => x.id === q.event); e.was = e.year; e.year = val.year; break; }
      case 'father': {
        const f = parentsOf(c, p.id).find((x) => x.sex !== 'f' && !x.name && !x.latin);
        if (f) { f.name = val.name; f.latin = val.latin || null; } else { const m = parentsOf(c, p.id).filter((x) => x.sex === 'f').map((x) => x.id); p.parents = [add(c, Object.assign(facts(val, S), { sex: 'm' })).id, ...m].slice(0, 2); }
        break;
      }
      case 'familyM': case 'familyF': case 'family': case 'married': if (val && val.childless) c.claims[p.id] = { n: 0, daughters: 0, from: 'asked', said: S }; break; // no children, but the wife or husband is still asked about
      case 'marriages': if (!val && c.flags.marriages && c.flags.marriages.v) break; // someone else on the tree married again
      case 'will': case 'dispute': c.flags[q.ask] = { v: val, said: S }; break;
      case 'nextgen': c.expand = val; break;
    }
    settle(c, p && (c.claims[p.id] ? p : blood(c, p)));
    if (done) A[q.key] = { r: 'answered', v: val && val.no ? 'no' : val && typeof val === 'object' ? true : val, text: q.text };
    return c;
  }
  // The numbers settle it: "three sons" and three names, or "two sons and a daughter" once the daughter is known.
  const onlyOne = (m) => (m.daughters == null ? (onlySons(m.said) ? 0 : null) : m.daughters);
  function settle(c, p) {
    const m = p && c.claims[p.id], d = m ? onlyOne(m) : null;
    if (d == null || (m.daughters == null && m.more)) return; // "दो बेटे", and one more remembered later: that may be a sister, so it is asked
    const all = counted(c, p.id), open = all.filter((k) => !k.sex), f = all.filter((k) => k.sex === 'f').length, sons = all.filter((k) => k.sex === 'm').length;
    if (all.length !== m.n || !open.length) return;
    if (f === d) open.forEach((k) => { k.sex = 'm'; }); else if (sons === m.n - d) open.forEach((k) => { k.sex = 'f'; });
  }
  function girls(c, p, ps, said, couple) {
    born(c, p, ps.map((x) => Object.assign({}, x, { sex: 'f' })), said, couple);
    const cl = c.claims[p.id], n = counted(c, p.id).length;
    if (cl && cl.n < n) cl.n = n;
    if (cl && cl.daughters != null) cl.daughters = Math.max(cl.daughters, kids(c, p.id).filter((k) => k.sex === 'f').length);
  }
  function skip(c0, q, unnamed) { // unnamed: "उसका नाम नहीं रखा था"
    const c = copy(c0);
    c.added = [];
    say(c, 'app', q.text); say(c, 'elder', unnamed ? { hi: 'नाम नहीं रखा गया', en: 'Never named' } : { hi: 'पता नहीं', en: 'Not known' }, 'skipped');
    if (unnamed && get(c, q.about)) get(c, q.about).unnamed = true;
    // Another daughter was mentioned but can't be named: she still goes on the tree.
    if (q.ask === 'daughterName') { c.want = null; girls(c, get(c, q.about), [{}], '', q.couple); const x = c.people[c.people.length - 1]; c.asked['name:' + x.id] = { r: 'skipped', text: { hi: `${who(c, x, 'hi')} का नाम`, en: `The name of ${who(c, x, 'en')}` } }; return c; }
    c.asked[q.key] = { r: 'skipped', text: q.text };
    return c;
  }
  // Something said that was not an answer, such as "how much will I get", and what the app said to it.
  function aside(c0, said, t, shares) {
    const c = copy(c0);
    if (said) say(c, 'elder', { hi: said, en: said });
    say(c, 'app', t, 'reply');
    if (shares) c.sharesAsked = true;
    return c;
  }
  // The speaker asked to leave someone out. They stay, and the request is noted.
  function keep(c0, p, said) {
    const c = copy(c0);
    const id = p ? p.id : null; // null: someone who has not been named
    if (!id || !c.leaveOut.some((x) => x.id === id)) c.leaveOut.push({ id, said });
    return c;
  }

  // ---- changes made by hand ------------------------------------------------
  function edit(c0, id, d) {
    const c = copy(c0), p = get(c, id);
    c.added = []; c.fix = false; // corrected by hand: read the family back again, instead of asking which name is wrong
    if (!p) return c;
    if (d.name !== undefined && d.name !== p.name) p.latin = null;
    Object.assign(p, d);
    if (p.status !== 'dead') { p.died = null; p.about = false; }
    for (const k of ['name:', 'sex:', 'died:']) if (c.asked[k + id] && c.asked[k + id].r === 'skipped') delete c.asked[k + id];
    say(c, 'helper', { hi: `हाथ से बदला: ${label(c, p, 'hi')}`, en: `Changed by hand: ${label(c, p, 'en')}` });
    return c;
  }
  function remove(c0, id) {
    const c = copy(c0), p = get(c, id);
    c.added = [];
    if (!p || p.id === c.owner) return c;
    const l = { hi: label(c, p, 'hi'), en: label(c, p, 'en') };
    c.fix = false;
    for (const k of Object.keys(c.asked)) if (p.parents.some((x) => k.startsWith('child:' + x + ':'))) delete c.asked[k]; // one fewer than was counted: ask again who is missing
    p.removed = { hi: who(c, p, 'hi'), en: who(c, p, 'en') };
    say(c, 'helper', { hi: `हाथ से हटाया: ${l.hi}`, en: `Taken off by hand: ${l.en}` });
    return c;
  }
  function attach(c0, id, as, d) {
    const c = copy(c0), p = get(c, id);
    c.added = [];
    const x = as === 'spouse' ? addSpouse(c, p, d) : addChild(c, p, d);
    x.from = 'hand'; c.fix = false;
    if (as !== 'spouse' && c.claims[id] && c.claims[id].n < counted(c, id).length) c.claims[id].n = counted(c, id).length;
    say(c, 'helper', { hi: `हाथ से जोड़ा: ${label(c, x, 'hi')}`, en: `Added by hand: ${label(c, x, 'en')}` });
    return c;
  }

  // ---- what the app says back ----------------------------------------------
  const reply = (c, kind, p) => both(P().say[kind], (l) => ({ name: p ? who(c, p, l) : '' }));
  function ack(q, val) { // names, years and numbers are read straight back, because that is where speech goes wrong
    const S = P().say, say1 = (names) => both(S.name, (l) => ({ list: join(names.map((n) => (l === 'en' ? W.latin(n) : n)), l) }));
    const names = val && val.people ? val.people.map((x) => x.name).filter(Boolean) : val && val.name ? [val.name] : val && val.rename ? val.rename.map((r) => r.name) : val && val.add ? val.add.map((r) => r.name) : [];
    if (names.length) return say1(names);
    if (val && val.year) return both(S.year, { year: val.year });
    if (q.kind === 'count' && val) return val.n ? both(S.number, (l) => ({ n: W.num(val.n, l) })) : both(S.none);
    return null;
  }

  const written = (c) => { const ps = c.added.map((id) => get(c, id)).filter((p) => p && (p.name || p.latin)); return ps.length ? both(P().say.name, (l) => ({ list: list(c, ps, l) })) : null; };

  // ---- the case file -------------------------------------------------------
  function issues(c) {
    const o = get(c, c.owner), S = P().stops, D = P().papers, F = c.flags, A = c.asked, stops = [], open = [], papers = [], confirm = [];
    if (!o) return { stops, open, papers, confirm, notAsked: [], others: [] };
    const tree = order(c).map((x) => x.p), nm = (p) => (l) => ({ name: label(c, p, l) });
    const stop = (k, t, v) => stops.push(Object.assign(both(t, v), { key: k })), paper = (k, t, v) => papers.push(Object.assign(both(t, v), { key: k, have: !!c.have[k] }));
    const O = (hi, en, src) => open.push({ hi, en, src: src || null });
    const L = (p) => [label(c, p, 'hi'), label(c, p, 'en')];
    let unsettled = false;

    if (o.status === 'alive') stop('ownerAlive', S.ownerAlive);
    if (F.leftOff) for (const id of F.leftOff.ids) if (get(c, id)) stop('leftOff', S.leftOff, nm(get(c, id)));
    if (F.dispute && F.dispute.v) stop('dispute', S.dispute);
    if ((F.marriages && F.marriages.v) || tree.some((p) => core(c, p) && spouses(c, p.id).length > 1)) stop('marriages', S.marriages);
    if (F.will && F.will.v) stop('will', S.will);
    const young = tree.filter(minor);
    if (young.length) stop('minor', S.minor, (l) => ({ name: list(c, young, l) }));

    for (const p of tree) {
      const cl = c.claims[p.id], ks = kids(c, p.id), [h, e] = L(p);
      if (cl) {
        const d = ks.filter((k) => k.sex === 'f').length, k = counted(c, p.id).length, were = (n) => (n === 1 ? 'was' : 'were');
        const there = (n) => (n ? `वंशावली में ${W.num(n)} ${n === 1 ? 'है' : 'हैं'}` : 'वंशावली में कोई नहीं है'), are = (n) => (n ? `${W.num(n, 'en')} ${n === 1 ? 'is' : 'are'}` : 'none is') + ' on the tree';
        if (k !== cl.n) { O(cl.n ? `${h}: ${W.num(cl.n)} ${what(cl, 'hi', cl.n)} ${cl.n === 1 ? 'बताया गया' : 'बताए गए'}, पर ${there(k)}` : `${h}: कहा गया कि कोई बच्चा नहीं हुआ, पर ${there(k)}`, `${e}: ${W.num(cl.n, 'en')} ${what(cl, 'en', cl.n)} ${were(cl.n)} mentioned, ${are(k)}`); if (A[`child:${p.id}:${k}`] || A[`over:${p.id}:${k}`]) unsettled = true; }
        else if (cl.was && cl.was !== cl.n) O(`${h}: पहले ${W.num(cl.was)} ${what(cl, 'hi', cl.was)} ${cl.was === 1 ? 'कहा गया' : 'कहे गए'}, फिर ${cl.n ? W.num(cl.n) : 'कोई नहीं'}`, `${e}: first ${W.num(cl.was, 'en')} ${what(cl, 'en', cl.was)} ${were(cl.was)} mentioned, then ${cl.n ? W.num(cl.n, 'en') : 'none'}`);
        if (cl.daughters != null && d < cl.daughters) O(`${h}: ${W.num(cl.daughters)} ${cl.daughters === 1 ? 'बेटी बताई गई' : 'बेटियाँ बताई गईं'}, पर ${there(d)}`, `${e}: ${W.num(cl.daughters, 'en')} ${cl.daughters === 1 ? 'daughter was' : 'daughters were'} mentioned, ${are(d)}`, 'sisters');
      }
      if (!p.name && !p.latin) p.unnamed ? O(`${h}: नाम नहीं रखा गया था`, `${e}: was never named`) : O(`${h}: नाम चाहिए`, `${e}: name needed`);
      if (!p.status) O(`${h}: जीवित हैं या नहीं, यह पता नहीं`, `${e}: not known whether living`);
      if (p.status === 'dead' && !p.died) O(`${h}: देहांत का साल चाहिए`, `${e}: year of death needed`);
      if (p.about) O(`${h}: देहांत का साल अंदाज़े से है, ${p.died}`, `${e}: year of death is a guess, ${p.died}`);
      if (p.diedWas && p.died && p.diedWas !== p.died) O(`${h}: देहांत का साल पहले ${p.diedWas} कहा गया, फिर ${p.died}`, `${e}: year of death was first given as ${p.diedWas}, then ${p.died}`);
    }
    for (const e of c.events) {
      const by = get(c, e.by);
      if (!by) continue;
      const [h, n] = L(by);
      if (e.was && e.was !== e.year) O(`${h} के काग़ज़ का साल पहले ${e.was} कहा गया, फिर ${e.year}। काग़ज़ देखकर मिलाइए।`, `The paper ${n} signed was first dated ${e.was}, then ${e.year}. Check it against the paper.`);
      if (!by.died || e.year <= by.died) continue;
      O(`${h} का देहांत ${by.died} में बताया गया, पर उनका काग़ज़ ${e.year} का है`, `${n} is said to have died in ${by.died}, but signed a paper in ${e.year}`);
      const a = A['clash:' + e.id]; // still being sorted out while the right year is being asked
      if (a && (a.r === 'skipped' || a.v === 'unsure' || A['paperYear:' + e.id])) unsettled = true;
    }
    for (const x of c.leaveOut) { const p = x.id && get(c, x.id); if (!x.id) O(`किसी ऐसे व्यक्ति का नाम न लिखने को कहा गया जिनका नाम नहीं बताया: “${x.said}”`, `Someone asked to leave out a person who was not named: “${x.said}”`, 'sisters'); else if (p) O(`कहा गया कि ${who(c, p, 'hi')} का नाम न लिखा जाए। नाम रखा गया है।`, `Someone asked to leave ${label(c, p, 'en')} out. The name has been kept.`, 'sisters'); }
    if (c.sharesAsked) O('पूछा गया कि किसको कितना हिस्सा मिलेगा। यह अधिकारी से, या क़ानूनी मदद के नंबर 15100 पर पूछिए।', 'Someone asked how much each person will get. Ask the officer, or legal aid on 15100.', 'nalsa');
    for (const p of c.people) if (p.removed) O(`${p.removed.hi} का ज़िक्र हुआ था, फिर नाम हाथ से हटाया गया`, `${p.removed.en} was mentioned, then taken off by hand`);
    if (unsettled) stop('unsettled', S.unsettled);

    paper('land', D.land, nm(o)); paper('form2', D.form2);
    for (const p of tree) if (p.status === 'dead') paper('death:' + p.id, D.death, nm(p));
    for (const p of tree) if (minor(p)) paper('minor:' + p.id, D.minor, nm(p));
    const grownups = tree.filter((p) => p.status === 'alive' && !minor(p));
    if (grownups.length) paper('id:' + grownups.map((p) => p.id).join('+'), D.id, (l) => ({ list: list(c, grownups, l) }));
    paper('witness', D.witness);

    for (const p of grownups) if (p.id !== c.speaker) confirm.push({ hi: label(c, p, 'hi'), en: label(c, p, 'en') });
    const seen = new Set(), listed = (k) => /^(died|name|child|living|alive):/.test(k); // those gaps are already open points
    const notAsked = [...Object.keys(A).filter((k) => A[k].r === 'skipped' && !listed(k)).map((k) => A[k].text), ...pending(c).filter((q) => !listed(q.key)).map((q) => q.text)].filter((t) => !seen.has(t.en) && seen.add(t.en));
    if (!c.expand) { const ks = kids(c, o.id).filter((x) => x.status !== 'dead' && !minor(x) && !kids(c, x.id).length); if (ks.length) notAsked.push({ hi: `इनके बेटे-बेटियों के बारे में नहीं पूछा गया: ${list(c, ks, 'hi')}`, en: `Children of ${list(c, ks, 'en')}` }); }
    const away = [...others(c).filter((p) => p !== ownersFather(c)).map((p) => (p.name || p.latin ? { hi: `${label(c, p, 'hi')}, ${relation(c, p, 'hi')}`, en: `${label(c, p, 'en')}, ${p.kin ? p.kin.en : relation(c, p, 'en').toLowerCase()}` } : { hi: `${relation(c, p, 'hi')}, नाम पता नहीं`, en: `${relation(c, p, 'en')}, name not known` })),
      ...c.excluded.map((x) => ({ hi: `${x.name}: ${x.hi}`, en: `${x.latin || W.latin(x.name)}: ${x.en}` }))];
    return { stops, open, papers, confirm, notAsked, others: away };
  }
  const rows = (c) => order(c).map(({ p, depth, spouse }, i) => {
    const via = spouse ? partner(c, p) : blood(c, p), two = (f) => ({ hi: f('hi'), en: f('en') });
    return { n: i + 1, id: p.id, depth, spouse, name: two((l) => label(c, p, l)), rel: two((l) => relation(c, p, l)), of: via ? two((l) => who(c, via, l)) : null, status: p.status, died: p.died, about: p.about, age: p.age, said: p.said };
  });

  const allGirls = (m) => m.daughters === m.n || siblings(m.said) === 'बहनें';
  Object.assign(VV, { allGirls, both, copy, newCase, live, get, kids, counted, spouses, minor, add, sameWho, addChild, addSpouse, blood, partner, inTree, others, ownersFather, relation, label, who, list, order, summary, questions, next, pending, left, answer, skip, aside, keep, edit, remove, attach, reply, ack, written, issues, rows });
})(typeof globalThis !== 'undefined' ? globalThis : this);
