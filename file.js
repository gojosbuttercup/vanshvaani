// The case file: on the page, as a file to save and print, and as plain text to copy.
(function (g) {
  'use strict';
  const VV = (g.VV = g.VV || {});
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  const put = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => (v[k] == null ? '' : v[k]));
  const T = (lang) => (k, v) => put(VV.ui[lang][k], v || {});

  const status = (r, t) => (r.status === 'dead' ? (r.died ? t(r.about ? 'diedAbout' : 'died', { y: r.died }) : t('gone') + ', ' + t('yearNeeded')) : r.status === 'alive' ? t('living') + (r.age != null ? ', ' + t('years', { n: r.age }) : '') : t('unknown'));
  // "दिनेश का पुत्र", "Dinesh's wife"
  function relation(c, r, lang) {
    if (!r.of) return r.rel[lang];
    const p = VV.get(c, r.id), s = p.sex, of = r.of[lang];
    if (lang === 'en') return `${of}'s ${r.spouse ? (s === 'm' ? 'husband' : s === 'f' ? 'wife' : 'husband or wife') : s === 'm' ? 'son' : s === 'f' ? 'daughter' : 'child'}`;
    return `${of} ${r.spouse ? (s === 'm' ? 'के पति' : s === 'f' ? 'की पत्नी' : 'के पति या पत्नी') : s === 'm' ? 'का पुत्र' : s === 'f' ? 'की पुत्री' : 'की संतान'}`;
  }
  function formLines(c, lang) {
    const t = T(lang), o = VV.get(c, c.owner), s = VV.get(c, c.speaker), f = VV.ownersFather(c);
    if (!o) return [];
    const row = s && VV.rows(c).find((r) => r.id === s.id);
    return [
      [t('applicant'), s ? VV.label(c, s, lang) + (row ? ', ' + relation(c, row, lang) : '') : ''],
      [t('home'), ''],
      [t('owner'), VV.label(c, o, lang)],
      [t('father'), f ? VV.label(c, f, lang) : ''],
    ];
  }
  const source = (k, lang, links) => { // where a requirement comes from, beside it
    const s = k && VV.pack.sources[k];
    if (!s) return '';
    return links && s.url ? ` <a class="src" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.short[lang])}</a>` : ` <span class="src">${esc(s.short[lang])}</span>`;
  };
  const items = (xs, lang, none, links) => (xs.length ? `<ul>${xs.map((x) => `<li>${esc(x[lang])}${source(x.src, lang, links)}</li>`).join('')}</ul>` : `<p class="none">${esc(none)}</p>`);

  // o.tick: draw checkboxes that work. o.links: link the sources.
  function fileBody(c, lang, o) {
    const t = T(lang), s = VV.issues(c), rows = VV.rows(c);
    const stops = s.stops.length ? `<section class="stops"><h3>${esc(t('person'))}</h3>${items(s.stops, lang, '', o.links)}</section>` : '';
    const lines = formLines(c, lang).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v ? esc(v) : `<i class="blank">${esc(t('toFill'))}</i>`}</dd></div>`).join('');
    const blanks = VV.pack.blanks.map((b) => `<li>${esc(b[lang])}</li>`).join('');
    const table = rows.map((r) => `<tr><td>${r.n}</td><td class="nm" style="--d:${r.depth}">${VV.get(c, r.id).name || VV.get(c, r.id).latin ? esc(r.name[lang]) : `<i class="blank">${esc(t(VV.get(c, r.id).unnamed ? 'noName' : 'nameNeeded'))}</i>`}</td><td>${esc(relation(c, r, lang))}</td><td>${esc(status(r, t))}</td></tr>`).join('');
    const papers = s.papers.map((p) => (o.tick
      ? `<li><label><input type="checkbox" data-have="${esc(p.key)}" id="have-${esc(p.key.replace(/\W/g, '-'))}"${p.have ? ' checked' : ''}> <span>${esc(p[lang])}</span></label>${source(p.src, lang, o.links)}</li>`
      : `<li class="box${p.have ? ' got' : ''}">${esc(p[lang])}${source(p.src, lang, o.links)}</li>`)).join('');
    const away = s.others.length ? `<section><h3>${esc(t('away'))}</h3>${items(s.others, lang, '')}</section>` : '';
    const next = s.stops.some((x) => x.key === 'ownerAlive') ? '' : `<p class="next">${esc(t(s.stops.length ? 'doneFirst' : 'doneSub'))}</p>`; // what to do with this paper
    return `${next}${stops}
<div class="cols">
 <div>
  <section><h3>${esc(t('tree'))}</h3><div class="wide"><table><thead><tr><th>${esc(t('row'))}</th><th>${esc(t('who'))}</th><th>${esc(t('rel'))}</th><th>${esc(t('status'))}</th></tr></thead><tbody>${table}</tbody></table></div></section>
  <section><h3>${esc(t('form'))}</h3><dl>${lines}</dl><p class="hint">${esc(t('fromRecord'))}</p><ul class="plain">${blanks}</ul><p class="hint">${esc(VV.pack.declares[lang])}${source('form', lang, o.links)}</p></section>
 </div>
 <div>
  <section><h3>${esc(s.papers.every((p) => p.have) ? t('papersDone') : t('papers'))}</h3>${o.tick ? `<p class="hint">${esc(t('papersHint'))}</p>` : ''}<ul class="papers">${papers}</ul></section>
  <section><h3>${esc(t('open'))}</h3>${items(s.open, lang, t('nothing'), o.links)}</section>
  <section><h3>${esc(t('notAsked'))}</h3>${items(s.notAsked, lang, t('nothing'))}</section>
  <section><h3>${esc(t('confirm'))}</h3><p class="hint">${esc(t('confirmHint'))}</p>${s.confirm.length ? `<p class="names">${s.confirm.map((x) => `<span>${esc(x[lang])}</span>`).join('')}</p>` : `<p class="none">${esc(t('nothing'))}</p>`}</section>
  ${away}
 </div>
</div>`;
  }
  const time = (ms) => new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const logBody = (c, lang) => { const t = T(lang); return `<ol class="log">${c.log.map((x) => `<li class="${esc(x.who)}"><b>${esc(t(x.who))}</b> <span>${esc(x[lang])}</span> <time>${esc(time(x.at))}</time></li>`).join('')}</ol>`; };
  const sourceList = (lang) => `<ul class="sources">${Object.values(VV.pack.sources).filter((s) => s.url).map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label[lang])}</a></li>`).join('')}</ul>`;

  // The tree as fixed boxes and lines, for the saved file.
  function chipText(c, n, lang) {
    const t = T(lang);
    if (n.gapOf) return { b: '?', s: n.more ? t('gapMore', { n: n.more }) : t('gap', { nth: VV.words.nth(n.nth, lang, c.claims[n.gapOf].daughters === c.claims[n.gapOf].n) }), cls: 'gap' };
    const p = VV.get(c, n.id), two = VV.spouses(c, (VV.blood(c, p) || {}).id).length > 1 ? p.parents.map((id) => VV.get(c, id)).find((x) => x && !VV.blood(c, x) && x.id !== c.owner) : null;
    const extra = p.id === c.speaker ? t(p.sex === 'f' ? 'tellingF' : 'telling') : p.status === 'dead' ? (t('late') && !(p.name || p.latin) ? (p.died ? t('died', { y: p.died }) : t('gone')) : p.died ? t('onChip', { y: p.died }) : t('noYear')) : p.age != null ? t('years', { n: p.age }) : two ? t(two.sex === 'm' ? 'fatherIs' : 'mother', { m: VV.label(c, two, lang) }) : '';
    const named = p.name || p.latin;
    return { b: (p.status === 'dead' && named && t('late') ? t('late') + ' ' : '') + (named ? VV.label(c, p, lang) : t('unknown')), s: (p.id === c.owner ? t('ownerChip') : VV.relation(c, p, lang)) + (extra ? ', ' + extra : ''), cls: (p.id === c.owner ? 'own ' : '') + (p.status === 'dead' ? 'dead ' : '') + (named ? '' : 'noname') };
  }
  function treeHtml(c, lang, width) {
    const t = VV.fit(c, width);
    return `<div class="tree" style="width:${t.w}px;height:${t.h}px"><svg width="${t.w}" height="${t.h}" aria-hidden="true">${t.lines.map((l) => `<path d="${l.d}" stroke-width="${Math.max(2, 4 - l.depth)}"${l.gap ? ' stroke-dasharray="5 6"' : ''}/>`).join('')}</svg>${t.nodes.map((n) => { const x = chipText(c, n, lang); return `<div class="chip ${x.cls}" style="left:${n.x}px;top:${n.y}px;width:${n.w}px;height:${n.h}px"><b>${esc(x.b)}</b><small>${esc(x.s)}</small></div>`; }).join('')}</div>`;
  }
  const CSS = `*{box-sizing:border-box}body{margin:0 auto;max-width:980px;padding:28px 24px;font:15px/1.5 Mukta,"Nirmala UI","Noto Sans Devanagari",system-ui,sans-serif;color:#16241c;background:#fff}
h1{font-size:28px;line-height:1.15;margin:0}h2{font-size:21px;margin:28px 0 8px}h3{font-size:17px;margin:20px 0 6px}ul{margin:0;padding-left:20px}li{margin:3px 0}.draft{font-weight:600;color:#b83e22;margin:4px 0 0}
.next{margin:12px 0 0;max-width:46em}.stops{border:2px solid #b83e22;border-radius:8px;padding:2px 16px 12px;margin-top:18px}.stops h3{color:#b83e22;margin-top:12px}.cols{display:grid;grid-template-columns:1.15fr 1fr;gap:0 32px}
table{border-collapse:collapse;width:100%}th,td{text-align:left;padding:5px 8px 5px 0;border-bottom:1px solid #cfdcd3;vertical-align:top}.nm{padding-left:calc(var(--d)*14px)!important;font-weight:600}
dl{margin:0}dl div{display:flex;gap:12px;border-bottom:1px solid #cfdcd3;padding:5px 0}dt{width:8.5em;flex:none;color:#4c5f54}dd{margin:0;font-weight:600}.blank{font-weight:400;color:#4c5f54}.hint,.none{color:#4c5f54;margin:6px 0}
.src{font-size:13px;color:#4c5f54}a{color:#1e4d36}.papers{list-style:none;padding:0}.box::before{content:"";display:inline-block;width:12px;height:12px;border:1.5px solid #16241c;margin-right:9px}.box.got::before{background:#1e4d36}.names span{display:inline-block;border:1px solid #9db5a6;border-radius:6px;padding:2px 9px;margin:0 6px 6px 0}
.tree{position:relative;margin:18px auto}.tree svg{position:absolute;inset:0}.tree path{fill:none;stroke:#2f6b4c}.chip{position:absolute;border:1.5px solid #2f6b4c;border-radius:9px;background:#fff;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;line-height:1.2;padding:2px 6px}.chip b{font-size:15px}.chip small{font-size:13px;color:#4c5f54}.chip.own{background:#1e4d36;color:#fff}.chip.own small{color:#d6e6dc}.chip.dead:not(.own){background:#eef3ef}.chip.gap{border-style:dashed;border-color:#b87400}
.log{padding:0;list-style:none}.log li{padding:4px 0;border-bottom:1px solid #e3ebe5}.log b{color:#4c5f54;font-weight:600}.log time{color:#4c5f54;font-size:13px}.log .app span{color:#1e4d36}button{font:inherit;padding:8px 18px;border:0;border-radius:8px;background:#1e4d36;color:#fff;float:right}
@media(max-width:700px){.cols{display:block}.wide{overflow-x:auto}}@media print{button{display:none}body{padding:0;max-width:none}section,.tree,tr,li{break-inside:avoid}a{color:inherit;text-decoration:none}}`;

  function fileDoc(c, lang) {
    const t = T(lang), o = VV.get(c, c.owner), when = new Date().toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    return `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>VanshVaani: ${esc(t('draft'))}</title><style>${CSS}</style></head><body>
<button onclick="print()">${esc(t('printIt'))}</button><h1>${esc(o ? VV.label(c, o, lang) : t('file'))}</h1><p class="draft">${esc(t('draft'))}</p><p class="hint">VanshVaani, ${esc(when)}. ${esc(t('confirmHint'))}</p>
<div class="wide">${treeHtml(c, lang, 900)}</div>
${fileBody(c, lang, { links: true })}
<h2>${esc(t('log'))}</h2>${logBody(c, lang)}
<h2>${esc(t('sources'))}</h2>${sourceList(lang)}<p class="hint">${esc(t('never'))}</p>
</body></html>`;
  }
  function fileText(c, lang) {
    const t = T(lang), s = VV.issues(c), out = ['VanshVaani', t('draft'), ''], block = (h, xs) => out.push(h, ...(xs.length ? xs.map((x) => '- ' + x) : ['- ' + t('nothing')]), '');
    if (!s.stops.some((x) => x.key === 'ownerAlive')) out.push(t(s.stops.length ? 'doneFirst' : 'doneSub'), '');
    if (s.stops.length) block(t('person'), s.stops.map((x) => x[lang]));
    block(t('form'), [...formLines(c, lang).map(([k, v]) => `${k}: ${v || t('toFill')}`), ...VV.pack.blanks.map((b) => `${b[lang]}: ${t('toFill')}`)]);
    out.push(t('tree'), ...VV.rows(c).map((r) => `${r.n}. ${'  '.repeat(r.depth)}${VV.get(c, r.id).name || VV.get(c, r.id).latin ? r.name[lang] : `(${t(VV.get(c, r.id).unnamed ? 'noName' : 'nameNeeded')})`}, ${relation(c, r, lang)}, ${status(r, t)}`), '');
    block(t('papers'), s.papers.filter((p) => !p.have).map((x) => x[lang]));
    block(t('open'), s.open.map((x) => x[lang])); block(t('notAsked'), s.notAsked.map((x) => x[lang])); block(t('confirm'), s.confirm.map((x) => x[lang]));
    if (s.others.length) block(t('away'), s.others.map((x) => x[lang]));
    return out.join('\n');
  }

  Object.assign(VV, { esc, put, T, chipText, fileBody, logBody, sourceList, fileDoc, fileText, treeHtml });
})(typeof globalThis !== 'undefined' ? globalThis : this);
