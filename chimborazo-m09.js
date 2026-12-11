/* chimborazo-m09.js · "La subida al Chimborazo" (Spanish 2 S2, Módulo 9, Lesson 9.03). FIRST DRAFT 2026-12-09 for David's review.
   A 2D painting game: Weitsch's "Humboldt y Bonpland al pie del Chimborazo" (1806, public domain) becomes the climb. The mountain is
   drawn in bands, one tense per band (present at the base, then preterite, imperfect, scene + event, future, conditional near the
   top). At each band Sofía (Riobamba, 17) says a sentence of her story with one verb missing: the student chooses from three.
   Each right form moves the explorer up the path; the last band passes the point where Humboldt, Bonpland and Montúfar turned
   back (June 1802), and Martina celebrates at the summit. "📖 See all the (tense) forms" panel per item, opened automatically after a
   2nd wrong answer. Sofía's lines are voiced by Sofía (first person); the 1802 marker by a narrator.
   Markup: <div class="chimborazo" data-cfg="m09/chimborazo-m09.json"></div> (path relative to the s2/ folder; data-base overrides)
   Events: 'martina:celebrate' (document) at each band end and the summit; 'mw-game' (window) once at the summit (All Your Work).
   Debug: ?cbdebug exposes window.__cb. Plain-text feedback only (textContent). */
(function () {
  'use strict';
  var CSS = '' +
    '.cb{font-family:Lato,"Segoe UI",Arial,sans-serif;color:#3b2a1a;margin:12px 0}' +
    '.cb-wrap{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(300px,1fr);gap:16px;align-items:start}' +
    '@media (max-width:860px){.cb-wrap{grid-template-columns:1fr}}' +
    '.cb-stage{position:relative;border:8px solid #fff;box-shadow:0 3px 12px rgba(0,0,0,.28);background:#d9cfb8;overflow:hidden}' +
    '.cb-stage img.cb-paint{display:block;width:100%;height:auto;filter:saturate(.92)}' +
    '.cb-stage svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}' +
    '.cb-band{position:absolute;left:0;right:0;border-top:2px dashed rgba(59,42,26,.45);pointer-events:none}' +
    '.cb-tag{position:absolute;right:6px;transform:translateY(-50%);background:rgba(251,246,234,.93);border:1px solid #b9a37c;border-radius:4px;padding:2px 8px;font-size:13px;line-height:1.3;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,.2)}' +
    '.cb-tag b{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:15px}.cb-tag small{display:block;color:#6b5d4a;font-size:11px}' +
    '.cb-tag.on{background:#fff6d6;border-color:#b27a12;box-shadow:0 0 0 3px rgba(226,194,122,.6)}.cb-tag.done{border-color:#2A9D5C}.cb-tag.done b:after{content:" \\2713";color:#2A9D5C;font-weight:900}' +
    '.cb-scale{position:absolute;left:4px;top:0;bottom:0;width:46px;pointer-events:none}' +
    '.cb-flag{position:absolute;transform:translate(calc(-100% + 4px),-100%);font-size:12px;line-height:1.2;background:rgba(255,255,255,.92);border:1px solid #8c2f39;color:#8c2f39;border-radius:3px;padding:1px 5px;white-space:nowrap}' +
    '.cb-me{position:absolute;width:44px;height:58px;transform:translate(-50%,-92%);transition:left 1.1s ease-in-out,top 1.1s ease-in-out;pointer-events:none;filter:drop-shadow(0 2px 2px rgba(0,0,0,.45))}' +
    '.cb-summit{position:absolute;transform:translate(-50%,-120%);font-size:28px;display:none}' +
    '.cb-panel{background:#fbf6ea;border:1px solid #d9c9a6;border-top:5px solid #2f6f73;border-radius:6px;padding:14px 16px}' +
    '.cb-kick{font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#a5482b;font-weight:bold}' +
    '.cb-h{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:26px;margin:2px 0 4px}' +
    '.cb-tip{font-size:15.5px;color:#4b3f30;background:#fff;border-left:4px solid #2f6f73;padding:6px 10px;margin:6px 0 10px}' +
    '.cb-who{display:flex;gap:10px;align-items:center;margin:6px 0}.cb-who span{font-family:"Caveat","Segoe Print",cursive;font-size:24px;color:#a5482b}' +
    '.cb-s{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:23px;line-height:1.45;background:#fffdf7;border:1px solid #d9c9a6;border-radius:4px;padding:10px 12px;margin:6px 0 10px}' +
    '.cb-en{font-size:16.5px;line-height:1.4;color:#5c5246;font-style:italic;margin:-4px 2px 10px}.cb-toast small{display:block;font-size:15px;font-weight:600;font-style:italic;color:#5c5246;margin-top:3px}' +
    '.cb-gap{display:inline-block;min-width:90px;border-bottom:3px solid #b27a12;text-align:center;font-weight:bold;color:#2f6f73}' +
    '.cb-opts{display:flex;flex-wrap:wrap;gap:8px}' +
    '.cb-opts button,.cb-btn{font:inherit;font-size:19px;background:#fff;border:1px solid #d9c9a6;border-bottom:3px solid #c9b58a;border-radius:8px;padding:8px 16px;cursor:pointer;color:#3b2a1a}' +
    '.cb-opts button:hover{border-color:#2f6f73}.cb-opts button.no{background:#fbe9e4;border-color:#c0392b;text-decoration:line-through}' +
    '.cb-opts button.yes{background:#e3f3e8;border-color:#2A9D5C;font-weight:bold}' +
    '.cb-btn.main{background:#2f6f73;color:#fff;border-color:#245a5d;font-weight:bold}' +
    '.cb-fb{min-height:26px;font-size:17px;margin:10px 0 4px}' +
    '.cb-formsbtn{font:inherit;font-size:15px;background:#eef5f4;border:1px solid #2f6f73;color:#2f6f73;border-radius:999px;padding:4px 12px;cursor:pointer;margin-top:6px}' +
    '.cb-forms{display:none;margin-top:8px;background:#fffaf0;border:1px solid #d9c9a6;border-left:6px solid #2f6f73;border-radius:6px;padding:10px 14px}' +
    '.cb-forms.show{display:block}.cb-forms h4{font-family:Garamond,Georgia,serif;font-size:20px;margin:0 0 6px}' +
    '.cb-forms table{border-collapse:collapse;font-size:18px;background:#fff}.cb-forms td{padding:4px 12px;border-bottom:1px solid #eadfc4}' +
    '.cb-forms td:first-child{color:#6b5d4a;font-size:15px}.cb-forms td b{color:#a5482b}.cb-forms p{margin:6px 0 0;font-size:15px}' +
    '.cb-prog{font-size:13.5px;color:#6b5d4a;margin-top:10px}' +
    '.cb-toast{position:absolute;left:50%;bottom:5%;transform:translateX(-50%);background:#fffaf0;border:2px solid #e2c27a;border-radius:12px;padding:10px 18px;font-size:18px;font-weight:bold;box-shadow:0 4px 14px rgba(0,0,0,.3);display:none;text-align:center;max-width:80%}' +
    '.cb-credit{font-size:11.5px;color:#6b5d4a;font-style:italic;margin-top:6px}';

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  // explorer: a small sketched figure with a hat, a backpack and a flag (drawn here, no image file)
  var ME = '<svg viewBox="0 0 44 58" xmlns="http://www.w3.org/2000/svg"><line x1="33" y1="6" x2="33" y2="50" stroke="#5a3a25" stroke-width="2"/>' +
    '<path d="M33 6 L43 10 L33 14 z" fill="#a5482b"/><rect x="10" y="22" width="9" height="14" rx="2" fill="#6b5137"/>' +
    '<ellipse cx="22" cy="14" rx="9" ry="2.6" fill="#3b2a1a"/><rect x="17" y="7" width="10" height="7" rx="2" fill="#3b2a1a"/>' +
    '<circle cx="22" cy="17" r="4.6" fill="#e8c39e"/><path d="M15 24 Q22 20 29 24 L28 40 L16 40 z" fill="#2f6f73"/>' +
    '<line x1="28" y1="26" x2="33" y2="30" stroke="#2f6f73" stroke-width="3" stroke-linecap="round"/>' +
    '<line x1="19" y1="40" x2="17" y2="54" stroke="#3b2a1a" stroke-width="3.5" stroke-linecap="round"/>' +
    '<line x1="25" y1="40" x2="27" y2="54" stroke="#3b2a1a" stroke-width="3.5" stroke-linecap="round"/></svg>';

  function Game(root, cfgPath, base) {
    this.root = root; root.classList.add('cb');
    var self = this;
    this.audio = new Audio();
    fetch(base + cfgPath).then(function (r) { if (!r.ok) throw new Error('cfg ' + r.status); return r.json(); })
      .then(function (c) { self.cfg = c; self.build(); })
      .catch(function (e) { root.textContent = 'The game could not load (' + e.message + ').'; });
  }

  Game.prototype.items = function () {
    var out = []; this.cfg.bands.forEach(function (b, bi) { b.items.forEach(function (it, ii) { out.push({ b: bi, i: ii, it: it }); }); }); return out;
  };

  // a point on the climb path at fraction t (0 = camp, 1 = summit), in % of the picture
  Game.prototype.at = function (t) {
    var p = this.cfg.path, segs = [], tot = 0, i;
    for (i = 1; i < p.length; i++) { var d = Math.hypot(p[i][0] - p[i - 1][0], (p[i][1] - p[i - 1][1]) * 0.72); segs.push(d); tot += d; }
    var want = Math.max(0, Math.min(1, t)) * tot;
    for (i = 0; i < segs.length; i++) {
      if (want <= segs[i] || i === segs.length - 1) { var f = segs[i] ? want / segs[i] : 0; return [lerp(p[i][0], p[i + 1][0], Math.min(1, f)), lerp(p[i][1], p[i + 1][1], Math.min(1, f))]; }
      want -= segs[i];
    }
    return p[p.length - 1];
  };

  Game.prototype.build = function () {
    var c = this.cfg, self = this, r = this.root;
    r.innerHTML = '';
    if (!document.getElementById('cb-css')) { var st = el('style'); st.id = 'cb-css'; st.textContent = CSS; document.head.appendChild(st); }
    var wrap = el('div', 'cb-wrap'); r.appendChild(wrap);
    var stage = el('div', 'cb-stage'); wrap.appendChild(stage); this.stage = stage;
    var img = el('img', 'cb-paint'); img.src = c.image; img.alt = 'Chimborazo, the snowy volcano, above a travelers\' camp: the climb path is drawn on the mountain'; stage.appendChild(img);
    // path
    var NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none');
    var pl = document.createElementNS(NS, 'polyline');
    pl.setAttribute('points', c.path.map(function (p) { return p[0] + ',' + p[1]; }).join(' '));
    pl.setAttribute('fill', 'none'); pl.setAttribute('stroke', '#5a3a25'); pl.setAttribute('stroke-width', '0.55'); pl.setAttribute('stroke-dasharray', '1.4 1');
    pl.setAttribute('vector-effect', 'non-scaling-stroke'); pl.style.strokeWidth = '2.5px';
    svg.appendChild(pl);
    this.trail = document.createElementNS(NS, 'polyline');
    this.trail.setAttribute('fill', 'none'); this.trail.setAttribute('stroke', '#b27a12'); this.trail.setAttribute('vector-effect', 'non-scaling-stroke'); this.trail.style.strokeWidth = '4px';
    svg.appendChild(this.trail);
    stage.appendChild(svg);
    // bands: a dashed line + a label for each tense, bottom band first
    this.tags = [];
    c.bands.forEach(function (b, i) {
      var y = c.bandY[i], line = el('div', 'cb-band'); line.style.top = y + '%'; stage.appendChild(line);
      var tg = el('div', 'cb-tag'); tg.style.top = y + '%';
      var bb = el('b', null, b.name); tg.appendChild(bb); tg.appendChild(el('small', null, b.alt));
      stage.appendChild(tg); self.tags.push(tg);
    });
    // the 1802 marker
    var n = this.items().length, tb = c.turnBack.after, idx = 0;
    this.items().forEach(function (x, k) { if (x.b === tb[0] && x.i === tb[1]) idx = k + 1; });
    this.turnIdx = idx;
    var fp = this.at(idx / n), flag = el('div', 'cb-flag', '⚑ ' + c.turnBack.label);
    flag.style.left = fp[0] + '%'; flag.style.top = fp[1] + '%'; stage.appendChild(flag);
    var top = this.at(1), sm = el('div', 'cb-summit', '🚩'); sm.style.left = top[0] + '%'; sm.style.top = top[1] + '%'; stage.appendChild(sm); this.summitEl = sm;
    this.me = el('div', 'cb-me'); this.me.innerHTML = ME; stage.appendChild(this.me);
    this.toast = el('div', 'cb-toast'); stage.appendChild(this.toast);
    // panel
    var pan = el('div', 'cb-panel'); wrap.appendChild(pan); this.panel = pan;
    r.appendChild(el('div', 'cb-credit', c.credit));
    this.reset();
    if (/[?&]cbdebug/.test(location.search)) window.__cb = this;
  };

  Game.prototype.reset = function () {
    this.k = 0; this.tries = 0; this.firstTry = 0; this.passed = false;
    this.place(0, true); this.tags.forEach(function (t) { t.classList.remove('on', 'done'); });
    this.summitEl.style.display = 'none';
    this.intro();
  };

  Game.prototype.place = function (t, instant) {
    var p = this.at(t);
    if (instant) { this.me.style.transition = 'none'; }
    this.me.style.left = p[0] + '%'; this.me.style.top = p[1] + '%';
    if (instant) { var m = this.me; requestAnimationFrame(function () { m.style.transition = ''; }); }
    var pts = [], steps = Math.max(1, Math.round(t * 40));
    for (var i = 0; i <= steps; i++) { var q = this.at(t * i / steps); pts.push(q[0] + ',' + q[1]); }
    this.trail.setAttribute('points', pts.join(' '));
  };

  Game.prototype.play = function (src, then) {
    var a = this.audio, done = false;
    function fin() { if (done) return; done = true; if (then) then(); }
    try { a.pause(); a.src = src; a.currentTime = 0; a.onended = fin; var pr = a.play(); if (pr && pr.catch) pr.catch(function () { setTimeout(fin, 1200); }); }
    catch (e) { setTimeout(fin, 1200); }
    setTimeout(fin, 9000);
  };

  Game.prototype.intro = function () {
    var c = this.cfg, p = this.panel, self = this;
    p.innerHTML = '';
    p.appendChild(el('div', 'cb-kick', 'Lesson 9.03 · El juego'));
    p.appendChild(el('div', 'cb-h', c.title));
    var who = el('div', 'cb-who'); who.appendChild(el('span', null, 'Sofía:')); who.appendChild(document.createTextNode(c.intro.text)); p.appendChild(who);
    if (c.intro.en) p.appendChild(el('div', 'cb-en', c.intro.en));
    p.appendChild(el('div', 'cb-tip', 'Six bands, six tenses, three sentences each. Choose the right form to climb. Near the top you pass the point where Humboldt, Bonpland and Montúfar turned back in 1802.'));
    var b = el('button', 'cb-btn main', c.ui.start); b.type = 'button'; p.appendChild(b);
    b.addEventListener('click', function () { self.play(c.intro.audio); self.ask(); });
  };

  Game.prototype.ask = function () {
    var c = this.cfg, all = this.items(), x = all[this.k], band = c.bands[x.b], it = x.it, self = this, p = this.panel;
    this.tries = 0;
    this.tags.forEach(function (t, i) { t.classList.toggle('on', i === x.b); });
    p.innerHTML = '';
    p.appendChild(el('div', 'cb-kick', 'Band ' + (x.b + 1) + ' of ' + c.bands.length + ' · ' + band.alt));
    p.appendChild(el('div', 'cb-h', band.name));
    p.appendChild(el('div', 'cb-tip', band.tip));
    var who = el('div', 'cb-who'); who.appendChild(el('span', null, 'Sofía')); p.appendChild(who);
    var s = el('div', 'cb-s'); s.lang = 'es';
    var parts = it.s.split('___');
    s.appendChild(document.createTextNode(parts[0])); var gap = el('span', 'cb-gap', '?'); s.appendChild(gap); s.appendChild(document.createTextNode(parts[1] || ''));
    p.appendChild(s);
    if (it.en) p.appendChild(el('div', 'cb-en', it.en));
    var opts = el('div', 'cb-opts'); p.appendChild(opts);
    var fb = el('div', 'cb-fb'); fb.setAttribute('aria-live', 'polite'); p.appendChild(fb);
    var forms = null;
    if (it.forms) {
      var fbtn = el('button', 'cb-formsbtn'); fbtn.type = 'button'; fbtn.textContent = c.ui.forms.replace('{tense}', it.forms.tense || '').replace('  ', ' ') + ' ' + it.forms.verb; p.appendChild(fbtn);
      forms = el('div', 'cb-forms');
      var h4 = el('h4', null, it.forms.title); forms.appendChild(h4);
      var tb = el('table'); it.forms.rows.forEach(function (row) { var tr = el('tr'); var a = el('td', null, row[0]); var b2 = el('td'); b2.innerHTML = row[1]; tr.appendChild(a); tr.appendChild(b2); tb.appendChild(tr); });
      forms.appendChild(tb); forms.appendChild(el('p', null, it.forms.note)); p.appendChild(forms);
      fbtn.addEventListener('click', function () { forms.classList.toggle('show'); });
    }
    it.options.forEach(function (o) {
      var b = el('button', null, o); b.type = 'button'; b.lang = 'es'; opts.appendChild(b);
      b.addEventListener('click', function () {
        if (b.classList.contains('no') || opts.dataset.done) return;
        if (o === it.answer) {
          opts.dataset.done = '1'; b.classList.add('yes'); gap.textContent = o;
          if (self.tries === 0) self.firstTry++;
          fb.textContent = c.ui.right + ' “' + it.full + '”';
          self.k++; self.place(self.k / all.length);
          self.play(it.audio, function () { setTimeout(function () { self.next(x); }, 500); });
        } else {
          b.classList.add('no'); self.tries++;
          fb.textContent = self.tries >= 2 ? (c.ui.hint + ' ' + band.tip) : c.ui.wrong;
          if (self.tries >= 2 && forms) forms.classList.add('show');
        }
      });
    });
    var prog = el('div', 'cb-prog', 'Step ' + (this.k + 1) + ' of ' + all.length); p.appendChild(prog);
  };

  Game.prototype.celebrate = function () { try { document.dispatchEvent(new CustomEvent('martina:celebrate')); } catch (e) {} };

  Game.prototype.showToast = function (txt, ms, en) {
    var t = this.toast; t.textContent = txt; if (en) t.appendChild(el('small', null, en)); t.style.display = 'block'; clearTimeout(this._tt);
    this._tt = setTimeout(function () { t.style.display = 'none'; }, ms || 2600);
  };

  Game.prototype.next = function (prev) {
    var all = this.items(), self = this, c = this.cfg;
    if (this.k === this.turnIdx && !this.passed) {   // the 1802 point
      this.passed = true; this.showToast('⚑ ' + c.turnBack.text, 5200, c.turnBack.en);
      this.play(c.turnBack.audio, function () { setTimeout(function () { self.next(prev); }, 400); });
      return;
    }
    if (this.k >= all.length) return this.finish();
    if (all[this.k].b !== prev.b) {                 // a band is complete
      this.tags[prev.b].classList.add('done'); this.showToast(c.ui.bandDone, 1800); this.celebrate();
      setTimeout(function () { self.ask(); }, 1200); return;
    }
    this.ask();
  };

  Game.prototype.finish = function () {
    var c = this.cfg, p = this.panel, self = this, n = this.items().length;
    this.tags.forEach(function (t) { t.classList.remove('on'); t.classList.add('done'); });
    this.summitEl.style.display = 'block'; this.showToast('🏔 ' + c.summit.text, 6000, c.summit.en);
    this.play(c.summit.audio); this.celebrate();
    try { window.dispatchEvent(new CustomEvent('mw-game', { detail: { name: c.title, done: true, summary: 'Reached the summit: ' + this.firstTry + ' of ' + n + ' verb forms right on the first try' } })); } catch (e) {}
    p.innerHTML = '';
    p.appendChild(el('div', 'cb-kick', '6.263 m'));
    p.appendChild(el('div', 'cb-h', '¡La cumbre!'));
    p.appendChild(el('p', null, c.ui.done));
    p.appendChild(el('p', null, 'Right on the first try: ' + this.firstTry + ' of ' + n + '.'));
    var b = el('button', 'cb-btn', c.ui.again); b.type = 'button'; p.appendChild(b);
    b.addEventListener('click', function () { self.reset(); });
  };

  // 2026-12-11: the climb is now 3D (chimborazo3d.js, the real mountain). This 2D painting version stays as the fallback
  // for computers without WebGL, or if the 3D files cannot load.
  var SRC = (document.currentScript && document.currentScript.src) || '';
  var DIR = SRC ? SRC.replace(/[^\/]*$/, '') : '../../';
  function webgl() { try { var c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } }
  function boot() {
    [].forEach.call(document.querySelectorAll('.chimborazo'), function (e) {
      if (e._cb) return; e._cb = true;
      var cfg = e.getAttribute('data-cfg') || 'm09/chimborazo-m09.json', base = e.getAttribute('data-base') || '../';
      var flat = function () { e.innerHTML = ''; e.className = 'chimborazo'; e._cb = new Game(e, cfg, base); };
      if (/[?&]cb2d/.test(location.search) || !webgl()) { flat(); return; }
      var go = function () { window.Chimborazo3D.start(e, cfg, base, flat); };
      if (window.Chimborazo3D) go();
      else { var s = document.createElement('script'); s.src = DIR + 'chimborazo3d.js?v=20261211e'; s.onload = go; s.onerror = flat; document.head.appendChild(s); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
