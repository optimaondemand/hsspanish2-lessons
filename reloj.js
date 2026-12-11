/* reloj.js · "El reloj del viajero" (The traveler's watch), Spanish 2 S2 spiral tense review (David 2026-12-10).
   Once per module, lesson X.07: a brass pocket watch shows a TIME CLUE (Ayer… / Todos los días… / Mañana…) and the
   student gives the verb form that fits. It trains choosing WHICH tense, and keeps every earlier tense alive.
   Each clue (David 2026-12-11): 1 · choose WHICH TENSE the clue calls for (buttons, with a why), 2 · type the form (accent
   buttons, strict practice: a missing accent is wrong, with an accent-only reminder). After a 2nd wrong answer the panel
   "See all the known forms of <verb>" opens by itself: every tense taught so far, side by side.
   Markup: <div class="reloj" data-cfg="m01/reloj-m01.json"></div>  (path relative to s2/)
   Config: { title, tenses:[{id,label,es,zone}], verbs:{inf:{tense_id:[5 forms]}}, persons:[5], items:[{clue, zone, s, verb,
   tense, p (0-4), en, audio?}] } · zone = 'antes' | 'ahora' | 'despues' (where the watch hand points).
   Reports to All Your Work with the 'mw-game' event. Progress saved on this computer. */
(function () {
  'use strict';
  var me = document.currentScript, DIR = me ? me.src.replace(/[^\/]*$/, '') : '';
  var css = document.createElement('style');
  css.textContent = [
    '.rj{font-family:"Segoe UI",Lato,Arial,sans-serif;color:#3b2a1a;border:2px solid #8a6a43;border-radius:6px;background:#f6eedb;margin:18px 0}',
    '.rj-head{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:8px 14px;background:#5a3a25;color:#f3e6cc;border-radius:4px 4px 0 0}',
    '.rj-head b{font:700 20px Garamond,Georgia,serif}.rj-prog{margin-left:auto;background:#e2c27a;color:#3b2a1a;font-weight:700;padding:3px 12px;border-radius:14px}',
    '.rj-stage{display:flex;gap:22px;align-items:center;flex-wrap:wrap;padding:16px 18px}',
    '.rj-watch{flex:0 0 310px;width:310px;height:364px;max-width:100%}',
    '.rj-min{transform-origin:115px 150px}.rj-min.sweep{animation:rjsweep 2.6s ease-in-out infinite alternate}@keyframes rjsweep{from{transform:rotate(-100deg)}to{transform:rotate(-28deg)}}',
    '.rj-burst{transform-box:fill-box;transform-origin:center;animation:rjburst 1.6s ease-out infinite}@keyframes rjburst{0%{transform:scale(.4);opacity:1}70%{transform:scale(1.6);opacity:.35}100%{transform:scale(1);opacity:1}}',
    '@media (prefers-reduced-motion:reduce){.rj-min.sweep{animation:none;transform:rotate(-64deg)}.rj-burst{animation:none}}',
    '.rj-ask{margin:6px 0 10px;padding:8px 12px;background:#eef6f6;border-left:4px solid #2f6f73;border-radius:4px;font-size:16px;line-height:1.45;color:#23474a}',
    '.rj-watch .hand{transform-origin:115px 150px;transition:transform 1.1s cubic-bezier(.3,1.5,.5,1)}',
    '.rj-card{flex:1 1 320px;background:#fffdf7;border:1px solid #c9b58a;border-top:6px solid #3b2a1a;box-shadow:3px 4px 0 rgba(107,81,55,.2);padding:12px 16px}',
    '.rj-tag{display:inline-block;background:#f3e2b8;border:1px dashed #a5482b;border-radius:4px;padding:2px 12px;font:700 22px Garamond,Georgia,serif;color:#7a2e1c;transform:rotate(-2deg);margin-bottom:8px}',
    '.rj-s{font:600 25px/1.35 Garamond,Georgia,serif;margin:6px 0}.rj-s u{display:inline-block;min-width:110px;border-bottom:3px solid #a5482b;text-decoration:none;color:#2f6f73}',
    '.rj-s small{font:500 17px "Segoe UI",Arial;color:#6b5d4a}',
    '.rj-who{display:flex;flex-wrap:wrap;gap:8px;margin:2px 0 8px}',
    '.rj-chip{display:inline-flex;align-items:baseline;gap:8px;border-radius:999px;padding:5px 14px;font:700 20px Garamond,Georgia,serif}',
    '.rj-chip small{font:800 11px "Segoe UI",Arial,sans-serif;letter-spacing:.08em;opacity:.8}.rj-chip i{font:italic 600 15px "Segoe UI",Arial,sans-serif}',
    '.rj-chip.verb{background:#fbe6dc;border:2px solid #a5482b;color:#7a2e1c;font-size:23px}.rj-chip.who{background:#e6f1f0;border:2px solid #2f6f73;color:#23474a}',
    '.rj-inf{font:700 22px Garamond,Georgia,serif;color:#a5482b}',
    '.rj-opts button{font:600 22px Garamond,Georgia,serif;min-width:120px;margin:6px 8px 0 0;padding:6px 16px;border:2px solid #8a6a43;background:#fff;border-radius:8px;cursor:pointer;color:#3b2a1a}',
    '.rj-opts button:hover{background:#fdeec8}.rj-opts button.no{border-color:#b33;background:#fbe9e7;color:#8a2a1f}.rj-opts button.yes{border-color:#2A9D5C;background:#e6f5ec}',
    '.rj-type input{font:600 22px Garamond,Georgia,serif;padding:6px 10px;border:2px solid #8a6a43;border-radius:6px;width:220px}',
    '.rj-type .acc button{font:600 18px Georgia,serif;margin:6px 4px 0 0;padding:2px 10px;border:1px solid #b9a37c;background:#fffaf0;border-radius:6px;cursor:pointer}',
    '.rj-btn{font:700 16px "Segoe UI",Arial;background:#2f6f73;color:#fff;border:0;border-radius:8px;padding:8px 18px;cursor:pointer;margin:8px 8px 0 0}',
    '.rj-btn.go{font-size:21px;padding:11px 28px;box-shadow:0 0 0 4px #e2c27a;animation:rjGo 1.3s ease-in-out infinite}',
    '@keyframes rjGo{0%,100%{transform:scale(1)}50%{transform:scale(1.07);box-shadow:0 0 0 4px #e2c27a,0 0 20px 8px rgba(226,167,44,.5)}}',
    '.rj-fb{min-height:1.4em;margin:10px 0 0;font-size:16px;font-weight:600}.rj-fb.ok{color:#2A6B3F}.rj-fb.bad{color:#9a3324}',
    '.rj-en{font-style:italic;color:#6b5d4a;font-size:15px;margin-top:4px}',
    '.rj-info{font:600 15px "Segoe UI",Arial;background:#eef5f4;border:1px solid #2f6f73;color:#2f6f73;border-radius:999px;padding:4px 12px;cursor:pointer;margin-top:10px}',
    '.rj-panel{display:none;margin-top:8px;background:#fffaf0;border:1px solid #d9c9a6;border-left:6px solid #2f6f73;border-radius:6px;padding:8px 12px;overflow-x:auto}.rj-panel.show{display:block}',
    '.rj-panel table{border-collapse:collapse;font-size:18px;background:#fff}.rj-panel th{font:700 14px "Segoe UI",Arial;color:#6b5d4a;text-align:left;padding:4px 12px;border-bottom:2px solid #d9c9a6}',
    '.rj-panel td{padding:4px 12px;border-bottom:1px solid #eadfc4}.rj-panel td:first-child{color:#6b5d4a;font-size:15px}.rj-panel td.hi{background:#fdf1d6;font-weight:700;color:#7a2e1c}',
    '.rj-step{font-size:16px;margin:12px 0 2px;color:#3b2a1a}.rj-tenses button{font:600 18px "Segoe UI",Arial;min-width:0}.rj-tenses button small{font-weight:400;color:#6b5d4a}',
    '.rj-done{padding:16px 20px}.rj-done h3{font:700 24px Garamond,Georgia,serif;color:#7a2e1c;margin:0 0 6px}',
    '@media (prefers-reduced-motion:reduce){.rj-watch .hand{transition:none}.rj-btn.go{animation:none}}'
  ].join('');
  document.head.appendChild(css);

  function h(tag, cls, html, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function strip(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ñ/g, 'n'); }
  function norm(s) { return String(s).trim().toLowerCase().replace(/\s+/g, ' ').replace(/[.!?¡¿]/g, ''); }
  var ANG = { antes: -62, ahora: 0, despues: 62 };

  // the watch: our own drawing (SVG), brass case, sketchbook-paper face with three zones
  function watchSVG() {
    return '<svg class="rj-watch" viewBox="0 0 230 270" aria-hidden="true">' +
      '<defs><radialGradient id="rjBrass" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#f6dc93"/><stop offset=".55" stop-color="#c9973e"/><stop offset="1" stop-color="#7d5620"/></radialGradient>' +
      '<radialGradient id="rjFace" cx="45%" cy="40%" r="65%"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#efe0bd"/></radialGradient></defs>' +
      '<circle cx="115" cy="22" r="12" fill="none" stroke="url(#rjBrass)" stroke-width="6"/>' +
      '<rect x="104" y="30" width="22" height="16" rx="5" fill="url(#rjBrass)" stroke="#6b4a1c"/>' +
      '<circle cx="115" cy="150" r="104" fill="url(#rjBrass)" stroke="#6b4a1c" stroke-width="2"/>' +
      '<circle cx="115" cy="150" r="90" fill="url(#rjFace)" stroke="#8a6a43" stroke-width="2"/>' +
      '<path d="M115 150 L39 106 A88 88 0 0 1 82 68 Z" fill="#a5482b" opacity=".13"/>' +
      '<path d="M115 150 L82 68 A88 88 0 0 1 148 68 Z" fill="#2f6f73" opacity=".13"/>' +
      '<path d="M115 150 L148 68 A88 88 0 0 1 191 106 Z" fill="#c9973e" opacity=".2"/>' +
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (k) { var a = k * Math.PI / 6, x1 = 115 + 80 * Math.sin(a), y1 = 150 - 80 * Math.cos(a), x2 = 115 + 88 * Math.sin(a), y2 = 150 - 88 * Math.cos(a); return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#5a3a25" stroke-width="' + (k % 3 ? 1.5 : 3) + '"/>'; }).join('') +
      '<g class="hand"><path d="M112 156 L115 72 L118 156 Z" fill="#3b2a1a"/><circle cx="115" cy="72" r="5" fill="#a5482b"/></g>' +
      '<g><rect x="46.5" y="117.9" width="54" height="19" rx="9.5" fill="#fffaf0" stroke="#7a2e1c" stroke-width="1.4" opacity=".95"/>' +
      '<text x="73.5" y="132.5" font-family="Georgia" font-size="13.5" font-weight="700" fill="#7a2e1c" text-anchor="middle">ANTES</text></g>' +
      '<g><rect x="87.0" y="88.0" width="56" height="19" rx="9.5" fill="#fffaf0" stroke="#245a5d" stroke-width="1.4" opacity=".95"/>' +
      '<text x="115.0" y="102.6" font-family="Georgia" font-size="13.5" font-weight="700" fill="#245a5d" text-anchor="middle">AHORA</text></g>' +
      '<g><rect x="123.5" y="117.9" width="66" height="19" rx="9.5" fill="#fffaf0" stroke="#7d5620" stroke-width="1.4" opacity=".95"/>' +
      '<text x="156.5" y="132.5" font-family="Georgia" font-size="13.5" font-weight="700" fill="#7d5620" text-anchor="middle">DESPUÉS</text></g>' +
      '<circle cx="115" cy="150" r="7" fill="url(#rjBrass)" stroke="#5a3a25"/>' +
      '<text x="115" y="205" font-family="Georgia" font-style="italic" font-size="12" fill="#6b5d4a" text-anchor="middle">el reloj del viajero</text>' +
      '</svg>';
  }

  function Game(root, cfgPath, base) {
    this.root = root; this.base = base; this.key = 'reloj2:' + cfgPath;
    var self = this;
    fetch(base + cfgPath, { cache: 'no-cache' }).then(function (r) { return r.json(); })
      .then(function (cfg) { self.cfg = cfg; self.load(); self.build(); self.render(); })
      .catch(function (e) { root.textContent = 'The game could not load (' + e + ').'; });
  }
  var G = Game.prototype;
  G.load = function () { var s = null; try { s = JSON.parse(localStorage.getItem(this.key) || 'null'); } catch (e) {} this.st = s || { round: 1, i: 0, first: 0, order: null }; if (!this.st.order) { this.st.order = shuffle(this.cfg.items.map(function (_, k) { return k; })); } };
  G.save = function () { try { localStorage.setItem(this.key, JSON.stringify(this.st)); } catch (e) {} };
  G.tense = function (id) { for (var i = 0; i < this.cfg.tenses.length; i++) if (this.cfg.tenses[i].id === id) return this.cfg.tenses[i]; return null; };
  G.play = function (rel) { if (!rel) return; try { if (this.au) this.au.pause(); this.au = new Audio(this.base + 'audio/' + rel); this.au.play().catch(function () {}); } catch (e) {} };

  G.build = function () {
    var self = this, c = this.cfg;
    this.root.classList.add('rj'); this.root.innerHTML = '';
    var hd = h('div', 'rj-head', '<b>' + esc(c.title) + '</b><span>' + esc(c.subtitle || '') + '</span>', this.root);
    this.prog = h('span', 'rj-prog', '', hd);
    var rs = h('button', '', 'Start over', hd); rs.type = 'button';
    rs.style.cssText = 'font:600 13px "Segoe UI",Arial;border:1px solid #e2c27a;background:#fff8e6;color:#3b2a1a;border-radius:6px;padding:3px 10px;cursor:pointer';
    rs.onclick = function () { self.st = { round: 1, i: 0, first: 0, tenseFirst: 0, order: shuffle(c.items.map(function (_, k) { return k; })) }; self.save(); self.render(); };
    this.body = h('div', '', '', this.root);
  };

  G.render = function () {
    var self = this, c = this.cfg, st = this.st, N = c.items.length;
    this.body.innerHTML = ''; this.tries = 0;
    if (st.round > 1) return this.renderDone();
    var it = c.items[st.order[st.i]], T = this.tense(it.tense);
    this.prog.textContent = 'Clue ' + (st.i + 1) + ' / ' + N;
    var stage = h('div', 'rj-stage', null, this.body);
    var wrap = h('div', '', watchSVG(), stage);
    var hand = wrap.querySelector('.hand');
    setTimeout(function () { hand.style.transform = 'rotate(' + (ANG[it.zone] || 0) + 'deg)'; }, 60);
    // David 2026-12-11: in the past zone, the minute hand shows the difference: imperfect = a stretch of time (it sweeps
    // across a shaded band), preterite = one point in time (it snaps to one spot with a little burst).
    if (it.zone === 'antes' && (it.tense === 'imperfect' || it.tense === 'preterite')) {
      var P = function (deg, r) { var a = deg * Math.PI / 180; return (115 + r * Math.sin(a)).toFixed(1) + ' ' + (150 - r * Math.cos(a)).toFixed(1); };
      var mk = it.tense === 'imperfect'
        ? '<path class="rj-span" d="M' + P(-100, 70) + ' A70 70 0 0 1 ' + P(-28, 70) + '" fill="none" stroke="#a5482b" stroke-width="10" stroke-linecap="round" opacity=".45"/>' +
          '<g class="rj-min sweep"><line x1="115" y1="150" x2="115" y2="74" stroke="#7a2e1c" stroke-width="2.4" stroke-linecap="round"/></g>' +
          '<text x="115" y="186" font-family="Georgia" font-style="italic" font-size="12.5" font-weight="700" fill="#7a2e1c" text-anchor="middle">a stretch of time</text>'
        : '<g class="rj-min" style="transform:rotate(-62deg)"><line x1="115" y1="150" x2="115" y2="74" stroke="#7a2e1c" stroke-width="2.4" stroke-linecap="round"/></g>' +
          '<circle class="rj-burst" cx="' + P(-62, 72).split(' ')[0] + '" cy="' + P(-62, 72).split(' ')[1] + '" r="7" fill="#e2c27a" stroke="#7a2e1c" stroke-width="2"/>' +
          '<text x="115" y="186" font-family="Georgia" font-style="italic" font-size="12.5" font-weight="700" fill="#7a2e1c" text-anchor="middle">one moment</text>';
      hand.insertAdjacentHTML('afterend', mk);
    }
    var card = h('div', 'rj-card', null, stage);
    h('div', 'rj-tag', esc(it.clue), card);
    var gl = (c.gloss && c.gloss[it.verb]) || '';   // David 2026-12-11: the required verb must be impossible to miss
    h('div', 'rj-who', '<span class="rj-chip verb"><small>VERB</small> ' + esc(it.verb) + (gl ? ' <i>(' + esc(gl) + ')</i>' : '') + '</span>' +
      '<span class="rj-chip who"><small>WHO</small> ' + esc(c.persons[it.p]) + '</span>', card);
    var sEl = h('div', 'rj-s', esc(it.s).replace('___', '<u></u>') + ' <span class="rj-inf">(' + esc(it.verb) + ')</span>', card);
    var answer = c.verbs[it.verb][it.tense][it.p];
    var why = (it.why ? esc(it.why) + ' ' : 'Clue: <b>' + esc(it.clue) + '</b>. ') + '→ <b>' + esc(T.label) + '</b> (' + esc(T.es) + ').';
    // step 1 · which tense does the clue call for?
    h('div', 'rj-step', '<b>1 · Which tense?</b> Read the clue on the tag.', card);
    if (it.ask) h('div', 'rj-ask', '&#129300; <b>Ask yourself:</b> ' + esc(it.ask), card);   // David 2026-12-11: a guiding question, not the answer
    var opts = h('div', 'rj-opts rj-tenses', null, card);
    var fb1 = h('div', 'rj-fb', '', card);
    var step2 = h('div', 'rj-step2', null, card); step2.style.display = 'none';
    var fb = h('div', 'rj-fb', '', card);
    var en = h('div', 'rj-en', '', card);
    var tenseFirst = true;
    c.tenses.forEach(function (t) {
      var b = h('button', '', esc(t.label) + ' <small>(' + esc(t.es) + ')</small>', opts); b.type = 'button';
      b.onclick = function () {
        if (opts.dataset.done) return;
        if (t.id === it.tense) {
          b.classList.add('yes'); opts.dataset.done = 1; fb1.className = 'rj-fb ok'; fb1.innerHTML = '¡Sí! ' + why;
          if (tenseFirst) st.tenseFirst = (st.tenseFirst || 0) + 1;
          step2.style.display = ''; setTimeout(function () { try { inp.focus({ preventScroll: true }); } catch (e) {} }, 50);
        } else {
          tenseFirst = false; b.classList.add('no'); self.tries++;
          fb1.className = 'rj-fb bad'; fb1.innerHTML = 'Not the <b>' + esc(t.label) + '</b>. ' + (it.hint ? esc(it.hint) : 'Look at the clue: <b>' + esc(it.clue) + '</b>.');
          if (self.tries >= 2) self.openPanel();
        }
      };
    });
    // step 2 · write the form
    h('div', 'rj-step', '<b>2 · Write the form</b> for <b>' + esc(c.persons[it.p]) + '</b>.', step2);
    var ty = h('div', 'rj-type', null, step2);
    var inp = h('input', '', null, ty); inp.type = 'text'; inp.setAttribute('aria-label', 'Type the verb form'); inp.autocomplete = 'off'; inp.spellcheck = false;
    var acc = h('div', 'acc', null, ty);
    ['á', 'é', 'í', 'ó', 'ú', 'ñ'].forEach(function (ch) {
      var b = h('button', '', ch, acc); b.type = 'button'; b.title = 'Add ' + ch;
      b.onmousedown = function (e) { e.preventDefault(); };
      b.onclick = function () { var s = inp.selectionStart || inp.value.length, e2 = inp.selectionEnd || s; inp.value = inp.value.slice(0, s) + ch + inp.value.slice(e2); inp.focus(); inp.setSelectionRange(s + 1, s + 1); };
    });
    var ck = h('button', 'rj-btn', 'Check', ty); ck.type = 'button';
    var formTries = 0;
    var done = function () {
      sEl.innerHTML = esc(it.s).replace('___', '<u>' + esc(answer) + '</u>');
      en.textContent = it.en; self.play(it.audio);
      if (!formTries) st.first++;
      st.i++; if (st.i >= N) { st.i = 0; st.round++; }
      self.save();
      var nx = h('button', 'rj-btn go', st.round > 1 ? '¡Listo! See your results →' : 'Next clue →', card); nx.type = 'button';
      nx.onclick = function () { self.render(); };
    };
    var check = function () {
      if (ck.disabled) return;
      var v = norm(inp.value); if (!v) return;
      var ans = norm(answer), bare = ans.replace(/^(me|te|se|nos|os) /, '');
      if (v === ans || v === bare) { ck.disabled = true; inp.disabled = true; fb.className = 'rj-fb ok'; fb.innerHTML = '¡Perfecto! <b>' + esc(answer) + '</b>'; done(); }
      else if (strip(v) === strip(ans) || strip(v) === strip(bare)) { formTries++; self.tries++; fb.className = 'rj-fb bad'; fb.textContent = 'Almost! The letters are right: check the accent.'; if (self.tries >= 2) self.openPanel(); }
      else { formTries++; self.wrong(fb, it, T, v); }
    };
    ck.onclick = check; inp.onkeydown = function (e) { if (e.key === 'Enter') check(); };
    // the panel: every tense known so far, side by side, the asked one highlighted
    var ib = h('button', 'rj-info', '📖 See all the known forms of <b>' + esc(it.verb) + '</b>', card); ib.type = 'button';
    var pn = h('div', 'rj-panel', null, card), html = '<table><tr><th>person</th>';
    c.tenses.forEach(function (t) { if (c.verbs[it.verb][t.id]) html += '<th>' + esc(t.label) + '</th>'; });
    html += '</tr>';
    c.persons.forEach(function (p, k) {
      html += '<tr><td>' + esc(p) + '</td>';
      c.tenses.forEach(function (t) { var f = c.verbs[it.verb][t.id]; if (f) html += '<td' + (t.id === it.tense && k === it.p ? ' class="hi"' : '') + '>' + esc(f[k]) + '</td>'; });
      html += '</tr>';
    });
    pn.innerHTML = html + '</table>';
    ib.onclick = function () { pn.classList.toggle('show'); };
    this.panel = pn;
  };
  G.openPanel = function () { if (this.panel) this.panel.classList.add('show'); };
  G.wrong = function (fb, it, T, given) {
    this.tries++;
    var c = this.cfg, other = null;
    c.tenses.forEach(function (t) { var f = c.verbs[it.verb][t.id]; if (f && norm(f[it.p]) === norm(given)) other = t; });
    fb.className = 'rj-fb bad';
    fb.innerHTML = other ? 'That is the <b>' + esc(other.label) + '</b>. Look at the clue: <b>' + esc(it.clue) + '</b>.' : 'Not quite. Check the person (<b>' + esc(c.persons[it.p]) + '</b>) and the clue.';
    if (this.tries >= 2) this.openPanel();
  };
  G.renderDone = function () {
    var c = this.cfg, st = this.st, N = c.items.length;
    this.prog.textContent = '¡Terminado!';
    var d = h('div', 'rj-done', null, this.body);
    h('h3', '', '¡Muy bien, viajero! (Well done, traveler!)', d);
    h('p', '', 'You read ' + N + ' clues across ' + c.tenses.length + ' tenses. You chose the right tense on the first try ' + (st.tenseFirst || 0) + ' times out of ' + N + ', and wrote ' + st.first + ' of ' + N + ' forms right on the first try.', d);
    try { window.dispatchEvent(new CustomEvent('mw-game', { detail: { name: c.title, done: true, summary: 'Right tense on the first try ' + (st.tenseFirst || 0) + ' of ' + N + '; wrote ' + st.first + ' of ' + N + ' forms right on the first try (' + c.tenses.map(function (t) { return t.label; }).join(', ') + ')' } })); } catch (e) {}
  };

  function init() {
    var els = document.querySelectorAll('.reloj');
    for (var i = 0; i < els.length; i++) { var el = els[i]; if (el._rj) continue; el._rj = new Game(el, el.getAttribute('data-cfg'), el.getAttribute('data-base') || DIR + 's2/'); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
