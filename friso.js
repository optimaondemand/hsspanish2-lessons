/* friso.js · "El friso de la historia" (Spanish 2 S2 · Módulo 5 · Lesson 5.03), first draft 2026-12-09.
   A 2D painting game in two rounds, played with a tale told in both past tenses.
   Round 1 · Escena y eventos: a Catherwood lithograph of a Maya ruin is hidden under jungle leaves. Click a leaf cluster to
     clear it: a story piece appears (and is read aloud). Sort it into the SKY above the trees (the scene, imperfect) or the
     PATH below (the events, preterite). Martina's hint after a 2nd wrong try. Martina celebrates when all pieces are sorted.
   Round 2 · El friso: a Maya-style stone frieze with empty panels (numbered in Maya dots and bars). Hear the story, then fit
     the story panels (picture + sentence) into the frieze in order; the story words are the clues. Some panels are missing
     their verb: choose from three (the "See the preterite and imperfect forms" panel opens by itself after a 2nd wrong answer). The finished
     frieze plays the whole story back. Finish = one 'mw-game' event (Martina, All Your Work).
   Markup: <div class="friso" data-cfg="m05/friso-m05.json"></div>  (optional data-base = the s2/ folder; default: next to
   this script + 's2/'). All on-screen text comes from the config and is set as plain text (no tags).
   Test hook: ?frdebug exposes window.__fr. One shared file; no libraries. */
(function () {
  'use strict';
  var me = document.currentScript, DIR = me ? me.src.replace(/[^\/]*$/, '') : '';
  var CSS = '\
.fr{--ink:#3b2a1a;--stone:#9c8f7a;--stone2:#7d705c;--moss:#3f6b3a;--sky:#dbe9ee;--path:#d9c3a0;--terra:#a5482b;--teal:#2f6f73;font-family:Lato,"Segoe UI",Arial,sans-serif;color:var(--ink);background:#f3ead6;border:1px solid #d9c9a6;border-radius:8px;padding:14px;margin:14px 0;user-select:none}\
.fr *{box-sizing:border-box}\
.fr-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px}\
.fr-top h3{font-family:Garamond,Georgia,serif;font-size:26px;margin:0}\
.fr-round{font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:var(--terra);font-weight:bold}\
.fr-top .sp{flex:1}\
.fr-btn{font:inherit;font-size:16px;font-weight:bold;background:var(--teal);color:#fff;border:0;border-radius:999px;padding:8px 18px;cursor:pointer;box-shadow:inset 0 -3px 0 rgba(0,0,0,.2)}\
.fr-btn.alt{background:#fff;color:var(--teal);border:2px solid var(--teal)}.fr-btn:disabled{opacity:.45;cursor:default}\
.fr-sm{font:inherit;font-size:13px;background:none;border:1px solid #b9a37c;color:#6b5d4a;border-radius:999px;padding:3px 12px;cursor:pointer}\
.fr-msg{min-height:48px;background:#fffdf7;border:1px solid #d9c9a6;border-left:5px solid var(--teal);border-radius:4px;padding:10px 14px;font-size:17px;line-height:1.45;margin:10px 0}\
.fr-msg.no{border-left-color:#c0392b}.fr-msg.ok{border-left-color:#2A9D5C}\
.fr-msg .who{font-family:Caveat,"Segoe Print",cursive;font-size:22px;color:#b27a12;margin-right:6px}\
.fr-band{border-radius:6px;padding:8px 10px;min-height:64px;display:flex;flex-wrap:wrap;gap:6px;align-items:flex-start;position:relative}\
.fr-band .lab{width:100%;font-size:14px;font-weight:bold;letter-spacing:.04em}\
.fr-sky{background:linear-gradient(180deg,#c9e0ea,#e6f0f2);border:2px solid #8fb3c0;color:#2b4c5c}\
.fr-path{background:repeating-linear-gradient(100deg,#d9c3a0 0 22px,#d2b994 22px 30px);border:2px solid #a88a5c;color:#5a3a25}\
.fr-chip{background:#fff;border:1px solid #b9a37c;border-radius:6px;padding:4px 10px;font-size:16px;cursor:pointer;animation:frin .5s ease}\
.fr-chip b{color:var(--terra)}\
@keyframes frin{from{transform:scale(.6);opacity:0}to{transform:none;opacity:1}}\
.fr-scene{position:relative;margin:8px 0;border:6px solid #fff;box-shadow:0 2px 10px rgba(0,0,0,.25);overflow:hidden;background:#2d3b25}\
.fr-scene{aspect-ratio:16/10}.fr-scene img.paint{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:cover;filter:sepia(.25) saturate(.9)}\
.fr-leaf{position:absolute;width:19%;aspect-ratio:1;transform:translate(-50%,-50%);cursor:pointer;border:0;padding:0;background:none;transition:transform .2s}\
.fr-leaf:hover{transform:translate(-50%,-50%) scale(1.08)}.fr-leaf:focus-visible{outline:3px solid #ffd54a}\
.fr-leaf svg{width:100%;height:100%;filter:drop-shadow(0 3px 4px rgba(0,0,0,.45));overflow:visible}\
.fr-leaf.gone{pointer-events:none;animation:frfall 1s ease-in forwards}\
.fr-leaf.wait{cursor:default;filter:saturate(.6)}\
@keyframes frfall{to{transform:translate(-30%,120%) rotate(70deg);opacity:0}}\
.fr-tab{position:absolute;transform:translate(-50%,-50%);width:min(46%,380px);background:#efe6d2;background-image:radial-gradient(circle at 20% 30%,rgba(0,0,0,.06),transparent 40%);border:3px solid #6b5137;border-radius:6px;padding:10px 12px;font-size:18px;line-height:1.4;box-shadow:0 6px 16px rgba(0,0,0,.45);z-index:3;animation:frin .4s ease}\
.fr-tab .row{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}\
.fr-tab .row button{flex:1;font:inherit;font-size:15px;font-weight:bold;border-radius:8px;padding:6px 8px;cursor:pointer}\
.fr-up{background:#e6f0f2;border:2px solid #5d8ea0;color:#2b4c5c}.fr-down{background:#efe0c4;border:2px solid #a88a5c;color:#5a3a25}\
.fr-tab.shake,.fr-panel.shake{animation:frshake .4s}@keyframes frshake{20%,60%{margin-left:-6px}40%,80%{margin-left:6px}}\
.fr-say{font-size:16px;background:#fff;border:1px solid #b9a37c;border-radius:999px;width:32px;height:32px;cursor:pointer;vertical-align:middle;margin-right:6px}\
.fr-frieze{background:linear-gradient(180deg,#a89a82,#8a7c66);border:6px solid #6e624f;border-radius:4px;padding:26px 14px 14px;position:relative;box-shadow:inset 0 2px 6px rgba(255,255,255,.25),0 4px 12px rgba(0,0,0,.3)}\
.fr-frieze:before,.fr-frieze:after{content:"";position:absolute;left:0;right:0;height:14px;background:repeating-linear-gradient(90deg,#6e624f 0 10px,transparent 10px 14px,#6e624f 14px 18px,transparent 18px 28px)}\
.fr-frieze:before{top:4px}.fr-frieze:after{bottom:-2px;opacity:.6}\
.fr-slots{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}\
.fr-slot{min-height:270px;border:3px dashed rgba(60,45,30,.55);border-radius:4px;background:rgba(60,45,30,.18);position:relative;display:flex;align-items:center;justify-content:center;cursor:pointer}\
.fr-slot.hot{background:rgba(255,236,170,.35);border-color:#ffd54a}\
.fr-slot .num{position:absolute;top:6px;left:8px;display:flex;flex-direction:column;align-items:center;gap:3px}\
.fr-slot .num .dots{display:flex;gap:4px}.fr-slot .num i{display:block;width:9px;height:9px;border-radius:50%;background:#3b2f22}\
.fr-slot .num s{display:block;width:34px;height:7px;border-radius:3px;background:#3b2f22}\
.fr-slot.full{border-style:solid;border-color:#4d4335;background:none;cursor:default}\
.fr-slot.play{box-shadow:0 0 0 4px #ffd54a,0 0 22px 6px rgba(255,213,74,.7)}\
.fr-ground{margin-top:12px;padding:12px;background:repeating-linear-gradient(100deg,#cbb48d 0 24px,#c4ab83 24px 34px);border-radius:6px;border:2px solid #a88a5c;display:flex;flex-wrap:wrap;gap:12px;justify-content:center;min-height:120px}\
.fr-panel{width:236px;background:#e8dfcc;border:3px solid #5c5040;border-radius:4px;padding:6px;box-shadow:0 3px 8px rgba(0,0,0,.3);cursor:grab;font-size:16px;line-height:1.35;transform:rotate(var(--r,0deg));transition:transform .2s}\
.fr-panel:hover{transform:rotate(0) translateY(-3px)}\
.fr-panel.pick{outline:4px solid #ffd54a;transform:rotate(0) translateY(-4px)}\
.fr-panel img{display:block;width:100%;height:132px;object-fit:cover;filter:sepia(.35);border:1px solid #5c5040;margin-bottom:6px}\
.fr-slot .fr-panel{width:100%;transform:none;cursor:default;box-shadow:none}\
.fr-gap{display:inline-block;min-width:70px;border-bottom:3px solid var(--terra);text-align:center;font-weight:bold;color:var(--terra)}\
.fr-ch{display:flex;gap:4px;margin-top:6px;flex-wrap:wrap}.fr-ch button{flex:1;font:inherit;font-size:15px;background:#fff;border:1px solid #b9a37c;border-bottom:3px solid #b9a37c;border-radius:6px;padding:4px 6px;cursor:pointer}\
.fr-ch button.bad{background:#fbe9e4;border-color:#c0392b;text-decoration:line-through}\
.fr-forms-btn{font:inherit;font-size:13px;background:#eef5f4;border:1px solid var(--teal);color:var(--teal);border-radius:999px;padding:3px 10px;cursor:pointer;margin-top:6px}\
.fr-forms{display:none;margin-top:6px;background:#fffaf0;border:1px solid #d9c9a6;border-left:5px solid var(--teal);border-radius:4px;padding:6px 8px;font-size:14px}\
.fr-forms.show{display:block}.fr-forms table{border-collapse:collapse;width:100%}.fr-forms td{padding:2px 4px;border-bottom:1px solid #eadfc4}\
.fr-forms td:first-child{color:#6b5d4a;font-size:12.5px}.fr-forms th{font-size:12px;text-align:left;color:var(--teal)}\
.fr-cap{font-size:12px;color:#6b5d4a;font-style:italic;margin-top:6px}\
.fr-done{text-align:center;padding:12px;background:#eaf6ee;border:2px solid #2A9D5C;border-radius:8px;margin-top:10px}\
.fr-done h4{font-family:Garamond,Georgia,serif;font-size:28px;margin:0 0 6px;color:#1A6B3D}\
.fr-hide{display:none!important}\
@media (max-width:760px){.fr-slots{grid-template-columns:repeat(2,1fr)}.fr-tab{width:80%}}\
@media (prefers-reduced-motion:reduce){.fr-leaf.gone{animation:none;opacity:0}.fr-chip,.fr-tab{animation:none}}';

  function h(tag, cls, text, parent) {
    var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e;
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var LEAF = '<svg viewBox="-60 -60 120 120" aria-hidden="true">' +
    '<g fill="#3f7a35" stroke="#24481f" stroke-width="2">' +
    '<path d="M0,0 C-10,-40 -45,-48 -52,-30 C-40,-14 -18,-6 0,0Z"/><path d="M0,0 C30,-36 52,-30 54,-12 C36,-2 16,0 0,0Z" fill="#4c8a3d"/>' +
    '<path d="M0,0 C-40,8 -50,36 -34,48 C-18,36 -6,18 0,0Z" fill="#356b2c"/><path d="M0,0 C26,20 34,46 18,54 C4,40 -2,20 0,0Z" fill="#5a9946"/>' +
    '<path d="M0,0 C-6,-30 6,-56 16,-54 C20,-36 12,-14 0,0Z" fill="#2f6328"/></g>' +
    '<g stroke="#1d3a19" stroke-width="1.4" fill="none" opacity=".7"><path d="M0,0 L-44,-28"/><path d="M0,0 L46,-12"/><path d="M0,0 L-34,42"/><path d="M0,0 L18,48"/></g></svg>';

  function Audio1() { this.a = new Audio(); this.q = []; this.on = true; }
  Audio1.prototype.play = function (list, done) {
    var self = this; this.stop(); if (!this.on) { if (done) done(); return; }
    this.q = (list || []).slice(); this.done = done || null;
    var next = function () {
      if (!self.q.length) { var d = self.done; self.done = null; if (d) d(); return; }
      self.a.src = self.q.shift(); self.a.onended = next; self.a.onerror = next;
      var p = self.a.play(); if (p && p.catch) p.catch(function () { next(); });
    };
    next();
  };
  Audio1.prototype.stop = function () { this.q = []; this.done = null; try { this.a.pause(); } catch (e) {} this.a.onended = null; };

  function Game(root, cfgPath, base) {
    this.root = root; this.base = base; this.snd = new Audio1(); this.stats = { r1wrong: 0, r2wrong: 0, firstTry: 0, gaps: 0 };
    var self = this;
    root.classList.add('fr'); root.textContent = 'Loading the game…';
    fetch(base + cfgPath).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (cfg) { self.cfg = cfg; self.start(); })
      .catch(function () { root.textContent = 'The game could not load. Reload the page to try again.'; });
    if (/frdebug/.test(location.search)) window.__fr = this;
  }
  Game.prototype.A = function (f) { return this.base + 'audio/' + f; };
  Game.prototype.sfx = function (k) {
    var f = this.cfg.sfx && this.cfg.sfx[k]; if (!f || !this.snd.on) return;
    try { var a = new Audio(this.A(f)); a.volume = .55; var p = a.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  };
  Game.prototype.say = function (text, kind, martina) {
    var m = this.msg; m.className = 'fr-msg' + (kind ? ' ' + kind : ''); m.textContent = '';
    if (martina) h('span', 'who', 'Martina:', m);
    m.appendChild(document.createTextNode(text));
  };
  Game.prototype.start = function () {
    var c = this.cfg, self = this, r = this.root; r.textContent = '';
    var top = h('div', 'fr-top', null, r);
    var t = h('div', null, null, top); this.roundLab = h('div', 'fr-round', '', t); h('h3', null, c.title, t);
    h('span', 'sp', null, top);
    var snd = h('button', 'fr-sm', '🔊 Sound on', top); snd.type = 'button';
    snd.onclick = function () { self.snd.on = !self.snd.on; snd.textContent = self.snd.on ? '🔊 Sound on' : '🔇 Sound off'; if (!self.snd.on) self.snd.stop(); };
    var again = h('button', 'fr-sm', '↺ Start over', top); again.type = 'button';
    again.onclick = function () { self.snd.stop(); self.start(); };
    this.msg = h('div', 'fr-msg', '', r);
    this.stage = h('div', null, null, r);
    this.round1();
  };

  // ---------------------------------------------------------------- Round 1 · Escena y eventos
  Game.prototype.round1 = function () {
    var c = this.cfg, R = c.round1, self = this, st = this.stage; st.textContent = '';
    this.roundLab.textContent = R.label;
    this.say(R.intro);
    var sky = h('div', 'fr-band fr-sky', null, st); h('div', 'lab', R.skyLabel, sky);
    var sc = h('div', 'fr-scene', null, st);
    var img = h('img', 'paint', null, sc); img.src = this.base + c.painting; img.alt = c.paintingAlt; img.draggable = false;
    var path = h('div', 'fr-band fr-path', null, st); h('div', 'lab', R.pathLabel, path);
    h('div', 'fr-cap', c.paintingCredit, st);
    var pieces = shuffle(R.pieces), open = null, left = pieces.length;
    pieces.forEach(function (p, i) {
      var pos = R.spots[i % R.spots.length], b = h('button', 'fr-leaf', null, sc);
      b.type = 'button'; b.innerHTML = LEAF; b.setAttribute('aria-label', 'Clear the leaves');
      b.style.left = pos[0] + '%'; b.style.top = pos[1] + '%';
      b.style.transform = 'translate(-50%,-50%) rotate(' + (i * 47 % 360) + 'deg)';
      b.onclick = function () {
        if (open) { self.say(R.oneAtATime, 'no', true); return; }
        b.classList.add('gone'); self.sfx('leaves'); open = p; p._tries = 0;
        sc.querySelectorAll('.fr-leaf:not(.gone)').forEach(function (x) { x.classList.add('wait'); });
        var tab = h('div', 'fr-tab', null, sc);
        tab.style.left = Math.min(Math.max(pos[0], 26), 74) + '%'; tab.style.top = Math.min(Math.max(pos[1], 22), 78) + '%';
        var s = h('button', 'fr-say', '🔊', tab); s.type = 'button'; s.setAttribute('aria-label', 'Listen');
        s.onclick = function () { self.snd.play([self.A(p.audio)]); };
        h('span', null, p.es, tab);
        var row = h('div', 'row', null, tab);
        var up = h('button', 'fr-up', R.upBtn, row), dn = h('button', 'fr-down', R.downBtn, row); up.type = dn.type = 'button';
        var choose = function (kind) {
          if (kind === p.kind) {
            self.sfx('ok'); tab.remove(); open = null; left--;
            var chip = h('span', 'fr-chip', null, kind === 'scene' ? sky : path);
            var k = p.es.indexOf(p.verb);
            if (k >= 0) { chip.appendChild(document.createTextNode(p.es.slice(0, k))); h('b', null, p.verb, chip); chip.appendChild(document.createTextNode(p.es.slice(k + p.verb.length))); }
            else chip.textContent = p.es;
            chip.title = 'Listen'; chip.onclick = function () { self.snd.play([self.A(p.audio)]); };
            if (p._tries === 0) self.stats.firstTry++;
            sc.querySelectorAll('.fr-leaf.wait').forEach(function (x) { x.classList.remove('wait'); });
            self.say(p.why + (left ? ' ' + R.more.replace('{n}', left) : ''), 'ok');
            if (!left) self.endRound1();
          } else {
            p._tries++; self.stats.r1wrong++; tab.classList.remove('shake'); void tab.offsetWidth; tab.classList.add('shake');
            if (p._tries >= 2) self.say(p.hint, 'no', true); else self.say(R.tryAgain, 'no');
          }
        };
        up.onclick = function () { choose('scene'); }; dn.onclick = function () { choose('event'); };
        self.snd.play([self.A(p.audio)]);
      };
    });
  };
  Game.prototype.endRound1 = function () {
    var self = this, R = this.cfg.round1;
    try { document.dispatchEvent(new CustomEvent('martina:celebrate')); } catch (e) {}
    this.sfx('cheer');
    var d = h('div', 'fr-done', null, this.stage); h('h4', null, R.doneTitle, d); h('p', null, R.doneText, d);
    var b = h('button', 'fr-btn', R.nextBtn, d); b.type = 'button'; b.onclick = function () { self.round2(); self.root.scrollIntoView({ block: 'nearest' }); };
    this.say(R.doneText, 'ok', true);
  };

  // ---------------------------------------------------------------- Round 2 · El friso
  Game.prototype.round2 = function () {
    var c = this.cfg, R = c.round2, self = this, st = this.stage; st.textContent = '';
    this.roundLab.textContent = R.label; this.say(R.intro);
    var bar = h('div', 'fr-top', null, st);
    var hear = h('button', 'fr-btn', R.hearBtn, bar); hear.type = 'button';
    hear.onclick = function () { self.playStory(false); };
    h('span', 'fr-cap', R.numbersNote, bar);
    var fr = h('div', 'fr-frieze', null, st), grid = h('div', 'fr-slots', null, fr);
    this.slots = [];
    R.panels.forEach(function (p, i) {
      var s = h('div', 'fr-slot', null, grid); s.dataset.i = i; s.setAttribute('aria-label', 'Space ' + (i + 1));
      var n = h('div', 'num', null, s), dots = (i + 1) % 5, bars = Math.floor((i + 1) / 5);
      if (dots) { var dd = h('span', 'dots', null, n); for (var k = 0; k < dots; k++) h('i', null, null, dd); }
      for (var k2 = 0; k2 < bars; k2++) h('s', null, null, n);
      s.onclick = function () { if (self.pick) self.place(self.pick, i); };
      s.ondragover = function (e) { if (!s.classList.contains('full')) { e.preventDefault(); s.classList.add('hot'); } };
      s.ondragleave = function () { s.classList.remove('hot'); };
      s.ondrop = function (e) { e.preventDefault(); s.classList.remove('hot'); var id = e.dataTransfer.getData('text/plain'); var p2 = self.byId[id]; if (p2) self.place(p2, i); };
      self.slots.push(s);
    });
    this.ground = h('div', 'fr-ground', null, st);
    h('div', 'fr-cap', R.credit, st);
    this.byId = {}; this.left = R.panels.length; this.gapsLeft = R.panels.filter(function (p) { return p.gap; }).length;
    shuffle(R.panels.map(function (p, i) { p._i = i; return p; })).forEach(function (p, k) {
      var el = self.panelEl(p, false); el.style.setProperty('--r', ((k % 3) - 1) * 2.5 + 'deg');
      el.draggable = true; el.ondragstart = function (e) { e.dataTransfer.setData('text/plain', String(p._i)); self.select(p); };
      el.onclick = function () { self.select(p); };
      self.byId[p._i] = p; p._el = el; p._tries = 0; self.ground.appendChild(el);
    });
  };
  Game.prototype.panelEl = function (p, solved) {
    var el = h('div', 'fr-panel'), img = h('img', null, null, el); img.src = this.base + p.img; img.alt = p.alt; img.draggable = false;
    var t = h('div', null, null, el), parts = p.es.split('___');
    t.appendChild(document.createTextNode(parts[0]));
    if (parts.length > 1) { var g = h('span', 'fr-gap', solved ? p.gap.right : '?', t); p._gapEl = g; t.appendChild(document.createTextNode(parts[1])); }
    return el;
  };
  Game.prototype.select = function (p) {
    if (this.pick && this.pick._el) this.pick._el.classList.remove('pick');
    this.pick = p; p._el.classList.add('pick'); this.say(this.cfg.round2.picked);
  };
  Game.prototype.place = function (p, i) {
    var R = this.cfg.round2, self = this, s = this.slots[i];
    if (s.classList.contains('full')) return;
    if (p._i !== i) {
      p._tries++; this.stats.r2wrong++; p._el.classList.remove('shake'); void p._el.offsetWidth; p._el.classList.add('shake');
      this.say(p._tries >= 2 ? p.where : R.wrongSlot, 'no', p._tries >= 2); return;
    }
    this.sfx('stone'); p._el.classList.remove('pick'); this.pick = null;
    s.classList.add('full'); s.appendChild(p._el); p._el.draggable = false; p._el.onclick = null; this.left--;
    if (p.gap) this.askGap(p); else { this.say(p.why, 'ok'); this.snd.play(p.audio.map(this.A, this)); this.check(); }
  };
  Game.prototype.askGap = function (p) {
    var self = this, R = this.cfg.round2, box = h('div', null, null, p._el), ch = h('div', 'fr-ch', null, box), tries = 0;
    this.say(R.gapAsk.replace('{inf}', p.gap.inf));
    shuffle(p.gap.options).forEach(function (o) {
      var b = h('button', null, o, ch); b.type = 'button';
      b.onclick = function () {
        if (o === p.gap.right) {
          if (!tries) self.stats.firstTry++;
          self.stats.gaps++; p._gapEl.textContent = o; box.remove(); self.sfx('ok');
          self.say(p.why, 'ok'); self.snd.play(p.audio.map(self.A, self)); self.gapsLeft--; self.check();
        } else {
          tries++; self.stats.r2wrong++; b.classList.add('bad'); b.disabled = true;
          if (tries >= 2) { fp.classList.add('show'); self.say(p.gap.hint, 'no', true); } else self.say(R.gapWrong, 'no');
        }
      };
    });
    var fb = h('button', 'fr-forms-btn', null, box); fb.type = 'button';
    fb.appendChild(document.createTextNode('📖 See the preterite and imperfect forms of ')); h('b', null, p.gap.inf, fb);
    var fp = h('div', 'fr-forms', null, box), tb = h('table', null, null, fp), hr = h('tr', null, null, tb);
    h('th', null, '', hr); h('th', null, 'pretérito (event)', hr); h('th', null, 'imperfecto (scene)', hr);
    this.cfg.persons.forEach(function (pe, k) { var tr = h('tr', null, null, tb); h('td', null, pe, tr); h('td', null, p.gap.pret[k], tr); h('td', null, p.gap.impf[k], tr); });
    fb.onclick = function () { fp.classList.toggle('show'); };
  };
  Game.prototype.check = function () {
    if (this.left || this.gapsLeft) return;
    var R = this.cfg.round2, self = this;
    this.say(R.complete, 'ok');
    setTimeout(function () { self.playStory(true); }, 1200);
  };
  Game.prototype.playStory = function (finale) {
    var R = this.cfg.round2, self = this, k = 0, panels = R.panels;
    var step = function () {
      self.slots.forEach(function (s) { s.classList.remove('play'); });
      if (k >= panels.length) { if (finale) self.finish(); return; }
      var p = panels[k], s = self.slots[k];
      if (s.classList.contains('full')) s.classList.add('play');
      k++; self.snd.play(p.audio.map(self.A, self), step);
    };
    if (finale) this.say(R.playback, 'ok');
    step();
  };
  Game.prototype.finish = function () {
    if (this.finished) return; this.finished = true;
    var R = this.cfg.round2, self = this, st = this.stats;
    var d = h('div', 'fr-done', null, this.stage); h('h4', null, R.doneTitle, d); h('p', null, R.doneText, d);
    var b = h('button', 'fr-btn alt', R.againBtn, d); b.type = 'button'; b.onclick = function () { self.playStory(false); };
    this.say(R.doneText, 'ok', true); this.sfx('cheer');
    try {
      window.dispatchEvent(new CustomEvent('mw-game', { detail: { name: this.cfg.title, done: true,
        summary: 'Sorted ' + this.cfg.round1.pieces.length + ' story pieces into scene and events; built the frieze of ' + R.panels.length +
                 ' panels; chose ' + st.gaps + ' verb forms; ' + (st.r1wrong + st.r2wrong) + ' tries to fix along the way' } }));
    } catch (e) {}
  };

  function addCSS() { if (document.getElementById('fr-css')) return; var s = document.createElement('style'); s.id = 'fr-css'; s.textContent = CSS; document.head.appendChild(s); }
  function init() {
    addCSS();
    [].forEach.call(document.querySelectorAll('.friso'), function (el) {
      if (el._fr) return;
      var base = el.getAttribute('data-base') || (DIR + 's2/'); if (!/\/$/.test(base)) base += '/';
      el._fr = new Game(el, el.getAttribute('data-cfg') || 'm05/friso-m05.json', base);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
