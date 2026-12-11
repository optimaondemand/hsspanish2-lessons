/* cielo-m06.js v1 (first draft, 2026-12-09): "El cielo de Atacama", the 2D closing round of Spanish 2 S2 Módulo 6, Lesson 6.03
   (Idea 3 of the M6 spec, approved by David with Idea 2). A night photograph of the sky over an Atacama observatory (ESO, CC BY 4.0).
   Each star is a verb in the infinitive. The next star glows: click it, read the sentence, choose the future form from three
   ("📖 See all the future forms" opens by itself after a second wrong answer). Each right answer draws a line from the last star, until
   the constellation is complete and a sentence about Valentina's future (the module's reading) appears in the sky, read aloud.
   Constellation 1 = regular verbs; constellation 2 = the short stems. Martina celebrates each constellation; the finish sends 'mw-game'.
   v2 (2026-12-11, David: real constellations): constellation 1 = Escorpio (Scorpius), 2 = Orión, from real J2000 positions and magnitudes
   (Yale Bright Star Catalogue, see starSource in the config). Faint guide lines show the real stick figure; gold lines follow the path
   through the verb stars; the figure's other lines light up when it is complete. La Cruz del Sur is drawn as a small labelled inset.
   Markup: <div class="cielo" data-cfg="m06/cielo-m06.json"></div> (paths in the config are relative to s2/). No libraries. */
(function () {
  'use strict';
  var SRC = (document.currentScript && document.currentScript.src) || '';
  var DIR = SRC ? SRC.replace(/[^\/]*$/, '') : '../../';
  var NS = 'http://www.w3.org/2000/svg';
  var CSS = [
    '.ci{font-family:"Segoe UI",Lato,Arial,sans-serif;border:2px solid #1d2a44;border-radius:6px;margin:14px 0;overflow:hidden;background:#0b1226;user-select:none}',
    '.ci-head{display:flex;align-items:center;gap:12px;padding:8px 14px;background:#1d2a44;color:#f3e6cc;flex-wrap:wrap}',
    '.ci-title{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:25px;font-weight:bold;color:#f3cf7a;line-height:1.05}',
    '.ci-title small{display:block;font:600 13px "Segoe UI",Arial,sans-serif;color:#cdd6e6}',
    '.ci-prog{margin-left:auto;font:700 15px "Segoe UI";color:#f3cf7a}',
    '.ci-hb{font:600 14px "Segoe UI";border:2px solid #f3cf7a;background:transparent;color:#f3e6cc;border-radius:6px;padding:3px 10px;cursor:pointer}',
    '.ci-sky{position:relative;aspect-ratio:16/9;background:#0b1226 center/cover no-repeat}',
    '.ci-sky svg{position:absolute;inset:0;width:100%;height:100%}',
    '.ci-star{cursor:default}.ci-star.next{cursor:pointer}',
    '.ci-star circle.core{fill:#fff}.ci-star.next circle.halo{animation:ciglow 1.2s ease-in-out infinite}',
    '@keyframes ciglow{0%,100%{opacity:.35}50%{opacity:1}}',
    '.ci-star text{font:700 30px "Segoe UI",Arial,sans-serif;fill:#ffe9a8;paint-order:stroke;stroke:#0b1226;stroke-width:4px}',
    '.ci-star.done text{fill:#a8e6a1}',
    '.ci-line{stroke:#f3cf7a;stroke-width:3;stroke-linecap:round;filter:drop-shadow(0 0 4px #f3cf7a)}',
    '.ci-guide{stroke:#cdd6e6;stroke-width:2;stroke-dasharray:7 7;opacity:.55}',
    '.ci-deco circle{opacity:.85}.ci-deco{cursor:help}',
    '.ci-lab{font:italic 700 34px Garamond,"Palatino Linotype",Georgia,serif;fill:#9fb7e8;opacity:.8;paint-order:stroke;stroke:#0b1226;stroke-width:4px}',
    '.ci-lab tspan.en{font:600 18px "Segoe UI",Arial,sans-serif;fill:#cdd6e6}',
    '.ci-inset-l{stroke:#cdd6e6;stroke-width:1.4;opacity:.45}.ci-inset-t{font:italic 700 22px Garamond,Georgia,serif;fill:#9fb7e8;opacity:.85;paint-order:stroke;stroke:#0b1226;stroke-width:3px}',
    '.ci-inset-t tspan.en{font:600 14px "Segoe UI",Arial,sans-serif;fill:#cdd6e6}',
    '.ci-fact{display:block;margin-top:6px;font:600 15px/1.45 "Segoe UI",Arial,sans-serif;color:#2f4a7a}',
    '.ci-note{position:absolute;left:12px;top:10px;max-width:56%;background:rgba(11,18,38,.82);color:#f3e6cc;font:600 15px/1.4 "Segoe UI";padding:7px 12px;border-radius:8px}',
    '.ci-note b{color:#f3cf7a}',
    '.ci-sent{position:absolute;left:50%;bottom:7%;transform:translateX(-50%);width:84%;text-align:center;font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:30px;color:#fff6d8;text-shadow:0 0 12px #f3cf7a,0 2px 4px #000;opacity:0;transition:opacity 1.6s}',
    '.ci-sent.on{opacity:1}.ci-sent small{display:block;font:600 16px "Segoe UI";color:#cdd6e6;text-shadow:0 1px 3px #000}',
    '.ci-q{position:absolute;z-index:3;left:50%;top:50%;transform:translate(-50%,-50%);width:min(600px,88%);background:#fbf6ea;border:2px solid #8a6a43;border-radius:10px;padding:14px 18px;box-shadow:0 10px 30px rgba(0,0,0,.6);display:none;color:#3b2a1a}',
    '.ci-q.on{display:block}.ci-q .k{font:700 12px "Segoe UI";letter-spacing:.14em;text-transform:uppercase;color:#a5482b}',
    '.ci-q .s{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:27px;line-height:1.3;margin:6px 0 10px}',
    '.ci-q .gap{display:inline-block;min-width:110px;border-bottom:3px solid #a5482b;color:#a5482b;text-align:center}',
    '.ci-q .opts{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}',
    '.ci-q .opts button{font-family:Garamond,Georgia,serif;font-size:25px;min-width:130px;padding:5px 14px;border:2px solid #2f6f73;background:#fff;color:#1f4f52;border-radius:10px;cursor:pointer}',
    '.ci-q .opts button.no{border-color:#b9a77f;color:#9b8c70;background:#f1ead8;text-decoration:line-through;cursor:default}',
    '.ci-q .fb{min-height:22px;margin-top:8px;font:600 15px "Segoe UI";color:#9b2c1c}.ci-q .fb.ok{color:#1A6B3D}',
    '.ci-q .info{font:700 14px "Segoe UI";border:2px solid #8a6a43;background:#fff8e6;color:#3b2a1a;border-radius:16px;padding:4px 12px;cursor:pointer;margin-top:10px}',
    '.ci-forms{display:none;margin-top:8px;background:#fffaf0;border:1px solid #d9c9a6;border-left:6px solid #2f6f73;border-radius:6px;padding:8px 14px}',
    '.ci-forms.on{display:block}.ci-forms h4{font-family:Garamond,Georgia,serif;font-size:21px;margin:0 0 4px}',
    '.ci-forms table{border-collapse:collapse;font-size:18px}.ci-forms td{padding:3px 12px;border-bottom:1px solid #eadfc4}.ci-forms td:first-child{color:#6b5d4a;font-size:15px}',
    '.ci-forms b{color:#a5482b}.ci-forms p{margin:6px 0 0;font-size:15px}',
    '.ci-credit{position:absolute;right:8px;bottom:4px;font:11.5px "Segoe UI";color:#cdd6e6;text-shadow:0 1px 2px #000}',
    '.ci-go{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(11,18,38,.55)}',
    '.ci-go .in{width:min(560px,86%);background:#fbf6ea;border-radius:10px;padding:18px 22px;color:#3b2a1a;border:2px solid #8a6a43}',
    '.ci-go h3{font-family:Garamond,Georgia,serif;font-size:30px;color:#1d2a44;margin:0 0 6px}.ci-go p{font-size:16px;line-height:1.5}',
    '.ci-go button{font:700 17px "Segoe UI";background:#1d2a44;color:#fff;border:0;border-radius:999px;padding:9px 24px;cursor:pointer}',
    '.ci-conf{position:absolute;top:-14px;width:8px;height:8px;border-radius:50%;z-index:4;pointer-events:none;background:#fff6d8;box-shadow:0 0 6px #f3cf7a}'
  ].join('\n');
  function addCSS() { if (document.getElementById('ci-css')) return; var s = document.createElement('style'); s.id = 'ci-css'; s.textContent = CSS; document.head.appendChild(s); }
  function h(tag, cls, html, p) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (p) p.appendChild(e); return e; }
  function sv(tag, attrs, p) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (p) p.appendChild(e); return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var muted = false; try { muted = localStorage.getItem('dg-muted') === '1'; } catch (e) {}
  var AC = null;
  function tone(f, t, d) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (muted) return; var o = AC.createOscillator(), g = AC.createGain(), t0 = AC.currentTime + t;
    o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.12, t0 + .02); g.gain.exponentialRampToValueAtTime(.001, t0 + d); o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + d + .05); } catch (e) {} }
  var IRR = { tener: 'tendr', salir: 'saldr', poner: 'pondr', venir: 'vendr', poder: 'podr', saber: 'sabr', querer: 'querr', hacer: 'har', decir: 'dir' };
  var ENDS = ['é', 'ás', 'á', 'emos', 'án'], PERS = ['yo', 'tú', 'él / ella / usted', 'nosotros / nosotras', 'ellos / ellas / ustedes'];
  function formsHTML(inf) {
    var st = IRR[inf], rows = ENDS.map(function (e, i) { return '<tr><td>' + PERS[i] + '</td><td>' + (st ? '<b>' + st + '</b>' + e : inf + '<b>' + e + '</b>') + '</td></tr>'; }).join('');
    return '<h4>' + inf + ' · in the future (futuro)</h4><table>' + rows + '</table><p>' + (st ? 'A short stem, ' + st + '-, then the usual endings.' : 'The whole infinitive + é, ás, á, emos, án. Only nosotros has no accent.') + '</p>';
  }

  function Sky(root, cfgPath, base) {
    var self = this; this.root = root; this.base = base; this.key = 'cielo:' + cfgPath; addCSS(); root.classList.add('ci');
    fetch(base + cfgPath).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (cfg) { self.cfg = cfg; self.build(); })
      .catch(function (e) { root.textContent = 'The sky could not load (' + e.message + ').'; });
  }
  Sky.prototype.build = function () {
    var self = this, cfg = this.cfg, R = this.root;
    try { this.st = JSON.parse(localStorage.getItem(this.key)) || null; } catch (e) {} this.st = this.st || { c: 0, i: 0, first: 0, done: false };
    var head = h('div', 'ci-head', '<div class="ci-title">' + esc(cfg.title) + '<small>' + esc(cfg.where) + ' · closing round</small></div>', R);
    this.prog = h('div', 'ci-prog', '', head);
    var rs = h('button', 'ci-hb', '↺ Start over', head); rs.onclick = function () { self.st = { c: 0, i: 0, first: 0, done: false }; self.save(); self.draw(); };
    this.sky = h('div', 'ci-sky', null, R); this.sky.style.backgroundImage = 'url("' + this.base + cfg.bg + '")';
    this.svg = sv('svg', { viewBox: '0 0 1600 900', preserveAspectRatio: 'none' }, this.sky);
    this.note = h('div', 'ci-note', '', this.sky); this.sent = h('div', 'ci-sent', '', this.sky);
    this.q = h('div', 'ci-q', '', this.sky); h('div', 'ci-credit', esc(cfg.credit || ''), this.sky);
    if (!this.st.c && !this.st.i && !this.st.done) {
      var g = h('div', 'ci-go', '<div class="in"><h3>El cielo de Atacama</h3><p>Night falls over the desert. Each star is a verb. Click the <b>glowing</b> star, '
        + 'choose the future form, and a line joins the stars. You will draw two real constellations: <b>Escorpio</b> (Scorpius), then <b>Orión</b>. '
        + 'Finish one and Valentina\'s future appears in the sky.</p><button>¡Vamos!</button></div>', this.sky);
      g.querySelector('button').onclick = function () { g.remove(); };
    }
    this.draw();
  };
  Sky.prototype.save = function () { try { localStorage.setItem(this.key, JSON.stringify(this.st)); } catch (e) {} };
  Sky.prototype.draw = function () {
    var self = this, cfg = this.cfg, st = this.st, svg = this.svg; svg.innerHTML = ''; this.q.classList.remove('on');
    var C = cfg.constellations[Math.min(st.c, cfg.constellations.length - 1)], n = C.items.length, upto = st.done ? n : st.i;
    this.prog.textContent = st.done ? '✓ Both constellations' : 'Constellation ' + (st.c + 1) + ' of ' + cfg.constellations.length + ' · ' + st.i + ' / ' + n;
    this.note.innerHTML = '<b>' + esc(C.name) + '.</b> ' + esc(C.note);
    var F = C.figure || null, P = C.stars.map(function (s) { return [s[0] * 1600, s[1] * 900]; });
    if (F) {
      var XY = function (k) { var p = F.pts[k]; return [p.x * 1600, p.y * 900]; };
      var rad = function (m) { return Math.max(2.4, 11.5 - 2.7 * m); };
      var line = function (a, b, cls) { var A = XY(a), B = XY(b); sv('line', { x1: A[0], y1: A[1], x2: B[0], y2: B[1], 'class': cls }, svg); };
      // the real stick figure, faint: so the student sees the constellation's shape from the start
      for (var gi = 1; gi < F.path.length; gi++) line(F.path[gi - 1], F.path[gi], 'ci-guide');
      (F.extra || []).forEach(function (e) { line(e[0], e[1], 'ci-guide'); });
      // gold lines along the path, up to the last verb star answered
      var lastDone = upto - 1, reached = -1;
      for (var pi = 0; pi < F.path.length; pi++) { var pk = F.pts[F.path[pi]]; if (pk.click != null && pk.click <= lastDone) reached = pi; }
      for (var li = 1; li <= reached; li++) line(F.path[li - 1], F.path[li], 'ci-line');
      if (upto === n) (F.extra || []).forEach(function (e) { line(e[0], e[1], 'ci-line'); });
      // the other stars of the figure (not verbs): real colour and size, name on hover
      Object.keys(F.pts).forEach(function (k) { var p = F.pts[k]; if (p.click != null) return;
        var g = sv('g', { 'class': 'ci-deco' }, svg); var xy = XY(k);
        sv('circle', { cx: xy[0], cy: xy[1], r: rad(p.mag) * 2.2, fill: p.col, opacity: .12 }, g);
        sv('circle', { cx: xy[0], cy: xy[1], r: rad(p.mag), fill: p.col }, g); sv('title', {}, g).textContent = p.title; });
      if (F.label) { var L = F.label, at = XY(L.at), lt = sv('text', { x: at[0] + L.dx * 1600, y: at[1] + L.dy * 900, 'class': 'ci-lab', 'text-anchor': L.dx < 0 ? 'end' : 'start' }, svg);
        lt.textContent = L.text; var ts = sv('tspan', { 'class': 'en', x: at[0] + L.dx * 1600, dy: 24 }, lt); ts.textContent = L.en; }
      if (F.inset) { var I = F.inset, IP = function (k) { return [I.pts[k].x * 1600, I.pts[k].y * 900]; };
        I.lines.forEach(function (e) { var A = IP(e[0]), B = IP(e[1]); sv('line', { x1: A[0], y1: A[1], x2: B[0], y2: B[1], 'class': 'ci-inset-l' }, svg); });
        Object.keys(I.pts).forEach(function (k) { var p = I.pts[k], xy = IP(k), g = sv('g', { 'class': 'ci-deco' }, svg);
          sv('circle', { cx: xy[0], cy: xy[1], r: rad(p.mag) * 0.85, fill: p.col }, g); sv('title', {}, g).textContent = p.title; });
        var xs = Object.keys(I.pts).map(function (k) { return I.pts[k].x * 1600; }), ys = Object.keys(I.pts).map(function (k) { return I.pts[k].y * 900; });
        var it2 = sv('text', { x: (Math.min.apply(0, xs) + Math.max.apply(0, xs)) / 2, y: Math.max.apply(0, ys) + 36, 'class': 'ci-inset-t', 'text-anchor': 'middle' }, svg);
        it2.textContent = I.title; var ts2 = sv('tspan', { 'class': 'en', x: (Math.min.apply(0, xs) + Math.max.apply(0, xs)) / 2, dy: 18 }, it2); ts2.textContent = I.en;
        sv('title', {}, it2).textContent = I.note; }
    } else {
      for (var i = 1; i < upto; i++) sv('line', { x1: P[i - 1][0], y1: P[i - 1][1], x2: P[i][0], y2: P[i][1], 'class': 'ci-line' }, svg);
      if (upto === n && n > 2) sv('line', { x1: P[n - 1][0], y1: P[n - 1][1], x2: P[0][0], y2: P[0][1], 'class': 'ci-line' }, svg);
    }
    var byClick = {}; if (F) Object.keys(F.pts).forEach(function (k) { if (F.pts[k].click != null) byClick[F.pts[k].click] = F.pts[k]; });
    C.items.forEach(function (it, k) {
      var fp = byClick[k] || null, g = sv('g', { 'class': 'ci-star' + (k < upto ? ' done' : k === upto && !st.done ? ' next' : '') }, svg);
      var r = fp ? Math.max(4, 11.5 - 2.7 * fp.mag) : (k < upto ? 9 : 6);
      sv('circle', { cx: P[k][0], cy: P[k][1], r: 26, fill: 'rgba(255,233,168,.35)', 'class': 'halo', opacity: k === upto ? 1 : .25 }, g);
      var core = sv('circle', { cx: P[k][0], cy: P[k][1], r: r, 'class': 'core' }, g); if (fp) core.style.fill = fp.col;
      if (fp) sv('title', {}, g).textContent = fp.title;
      var lab = fp && fp.lab ? fp.lab : [0, 58, 'middle'];
      var t = sv('text', { x: P[k][0] + lab[0], y: P[k][1] + lab[1], 'text-anchor': lab[2] }, g); t.textContent = k < upto ? it.ok : it.inf;
      if (k === upto && !st.done) g.addEventListener('click', function () { self.ask(it); });
    });
    this.sent.classList.toggle('on', upto === n);
    this.sent.innerHTML = upto === n ? esc(C.sentence) + '<small>' + esc(C.en) + '</small>' : '';
  };
  Sky.prototype.ask = function (it) {
    var self = this, q = this.q, wrong = 0, parts = it.q.split('___');
    q.innerHTML = '<div class="k">' + esc(it.inf) + '</div><div class="s">' + esc(parts[0]) + '<span class="gap">___</span>' + esc(parts[1] || '') + ' <span style="font-size:19px;color:#6b5d4a">(' + esc(it.inf) + ')</span></div>'
      + '<div class="opts">' + shuffle([it.ok].concat(it.wrong)).map(function (o) { return '<button>' + esc(o) + '</button>'; }).join('') + '</div><div class="fb"></div>'
      + '<button class="info">📖 See all the future forms of <b>' + esc(it.inf) + '</b></button><div class="ci-forms">' + formsHTML(it.inf) + '</div>';
    q.classList.add('on');
    var fb = q.querySelector('.fb'), forms = q.querySelector('.ci-forms');
    q.querySelector('.info').onclick = function () { forms.classList.toggle('on'); };
    [].forEach.call(q.querySelectorAll('.opts button'), function (b) {
      b.onclick = function () {
        if (b.classList.contains('no')) return;
        if (b.textContent === it.ok) {
          tone(880, 0, .3); tone(1320, .12, .4); q.querySelector('.gap').textContent = it.ok; fb.className = 'fb ok'; fb.textContent = '¡Sí! A new line joins the stars.';
          if (!wrong) self.st.first++;
          setTimeout(function () { self.next(); }, 900);
        } else {
          tone(220, 0, .25); wrong++; b.classList.add('no');
          fb.className = 'fb'; fb.textContent = wrong >= 2 ? 'Martina\'s hint: look at the table of forms below.' : 'Not quite. Look at the person, then the stem.';
          if (wrong >= 2) forms.classList.add('on');
        }
      };
    });
  };
  Sky.prototype.next = function () {
    var self = this, st = this.st, cfg = this.cfg, C = cfg.constellations[st.c];
    st.i++; this.save(); this.draw();
    if (st.i < C.items.length) return;
    // the constellation is complete: the sentence appears and is read aloud, Martina celebrates
    try { var a = new Audio(this.base + C.clip); a.muted = muted; a.play().catch(function () {}); } catch (e) {}
    [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * .12, .4); });
    try { document.dispatchEvent(new CustomEvent('martina:celebrate')); } catch (e) {}
    for (var i = 0; i < 40; i++) { var c = h('div', 'ci-conf', null, this.sky); c.style.left = Math.random() * 100 + '%';
      c.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(' + this.sky.clientHeight + 'px)', opacity: .2 }], { duration: 2200 + Math.random() * 1500, delay: Math.random() * 600 }).onfinish = function () { this.effect.target.remove(); }; }
    var last = st.c === cfg.constellations.length - 1;
    setTimeout(function () {
      var g = h('div', 'ci-go', '<div class="in"><h3>' + (last ? '¡Terminaste!' : '¡Una constelación!') + '</h3><p lang="es" style="font-family:Garamond,Georgia,serif;font-size:22px">' + esc(C.sentence) + '</p>' + (C.figure && C.figure.fact ? '<p class="ci-fact">✨ ' + esc(C.figure.fact) + '</p>' : '') + '<p>'
        + (last ? 'You drew both constellations. ' + st.first + ' of ' + cfg.constellations.reduce(function (s, x) { return s + x.items.length; }, 0) + ' forms on the first try.' : 'Next: the short stems, in Orión.') + '</p><button>' + (last ? 'Close' : 'Next constellation →') + '</button></div>', self.sky);
      g.querySelector('button').onclick = function () {
        g.remove();
        if (last) { st.done = true; self.save(); self.draw();
          try { window.dispatchEvent(new CustomEvent('mw-game', { detail: { name: cfg.title, done: true, summary: 'Drew both constellations; ' + st.first + ' forms on the first try' } })); } catch (e) {} }
        else { st.c++; st.i = 0; self.save(); self.draw(); }
      };
    }, 4200);
  };
  function init() {
    [].forEach.call(document.querySelectorAll('.cielo'), function (el) {
      if (el._ci) return; var base = el.getAttribute('data-base') || (DIR + 's2/'); if (!/\/$/.test(base)) base += '/';
      el._ci = new Sky(el, el.getAttribute('data-cfg') || 'm06/cielo-m06.json', base);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
