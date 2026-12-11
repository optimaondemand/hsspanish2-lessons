/* noticias.js v1 (first draft, 2026-12-09): "La sala de redacción", the Módulo 2 game of Spanish 2 S2 (Lesson 2.03).
   Design agreed with David (A + B mix): a newsroom desk with two old maps (the Antilles, Mitchell 1850; Puerto Rico,
   Colton 1886, both public domain).
   Round 1 · Escucha y coloca: a headline card without its place; the news reader's clip names the town; the student
     drags the card to that town on the map (or clicks the town).
   Round 2 · Completa el titular: the same headlines with the verb missing; choose from three forms ("See all the preterite forms"
     panel, opens by itself after the 2nd wrong answer), inside a zoomed-in photograph of the town; no second placing.
   (Removed 2026-12-10, David: Round 3 · ¿Quién dijo la verdad?: five witnesses say in the first person, each in their own voice, what they did after
     the hurricane; the student compares with the journalist's notebook and finds the one who said a lie. Two towns.)
   ALL content (text, audio, pins, verb tables, feedback) is in the JSON config: s2/m02/noticias-m02.json.
   Markup: <div class="noticias" data-cfg="m02/noticias-m02.json"></div>  (path relative to the s2/ folder, which is found
   from this script's own location; optional data-base="../" overrides it).
   Events: 'martina:celebrate' (document) after Rounds 1 and 2; one 'mw-game' (window) at the finish.
   Progress is saved in localStorage ('noticias:' + config path). Test hook: ?nqdebug puts the game in window.__nq.
   Practice only. Plain text feedback (no tags). */
(function () {
  'use strict';
  var SRC = (document.currentScript && document.currentScript.src) || '';
  var DIR = SRC ? SRC.replace(/[^\/]*$/, '') : '../../';      // repo root (where this file lives)

  var CSS = [
    '.nq{font-family:"Segoe UI",Lato,Arial,sans-serif;color:#3b2a1a;border:2px solid #8a6a43;border-radius:6px;background:#f6eedb;margin:18px 0;user-select:none}',
    '.nq-head{display:flex;align-items:center;gap:12px;padding:8px 14px;background:#5a3a25;color:#f3e6cc;border-bottom:3px dashed rgba(243,230,204,.35);flex-wrap:wrap;border-radius:4px 4px 0 0}',
    '.nq-title{font-family:Garamond,"Palatino Linotype","Book Antiqua",Georgia,serif;font-size:27px;font-weight:bold;line-height:1.05}',
    '.nq-title small{display:block;font-family:"Segoe UI",Arial,sans-serif;font-weight:600;font-size:13px;opacity:.85;letter-spacing:.04em}',
    '.nq-btns{margin-left:auto;display:flex;gap:8px;align-items:center}',
    '.nq-hb{font:600 14px "Segoe UI",Arial,sans-serif;border:1px solid #e2c27a;background:#fff8e6;color:#3b2a1a;border-radius:6px;padding:4px 10px;cursor:pointer}',
    '.nq-prog{background:#e2c27a;color:#3b2a1a;font:700 14px "Segoe UI",Arial,sans-serif;padding:4px 12px;border-radius:14px}',
    '.nq-round{padding:10px 16px 4px}',
    '.nq-round h3{font-family:Garamond,Georgia,serif;font-size:25px;margin:0;color:#7a2e1c}.nq-round h3 small{font-family:"Segoe UI",Arial,sans-serif;font-size:15px;color:#6b5d4a;font-weight:600;margin-left:8px}',
    '.nq-round p{margin:4px 0 6px;font-size:17px;line-height:1.45}',
    '.nq-map{position:relative;margin:6px 14px;border:1px solid #b89b6a;box-shadow:2px 3px 0 rgba(107,81,55,.18);background:#efe2c2}',
    '.nq-map img.bg{display:block;width:100%;height:auto;pointer-events:none}',
    '.nq-map .cap{position:absolute;left:6px;bottom:4px;font:italic 12px Georgia,serif;color:#3b2a1a;background:rgba(251,246,234,.85);padding:1px 6px;border-radius:3px}',
    '.nq-box{position:absolute;border:2px dashed #a5482b;border-radius:6px;pointer-events:none}',
    '.nq-box span{position:absolute;left:50%;top:100%;transform:translateX(-50%);white-space:nowrap;font:700 13px "Segoe UI",Arial;color:#a5482b;background:rgba(251,246,234,.9);padding:0 5px;border-radius:3px}',
    '.nq-pin{position:absolute;transform:translate(-50%,-27px);cursor:pointer;display:flex;flex-direction:column;align-items:center;z-index:2}',
    '.nq-pin i{display:block;width:22px;height:22px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#a5482b;border:2px solid #fff;box-shadow:0 2px 4px rgba(0,0,0,.4)}',
    '.nq-pin b{font:700 14px "Segoe UI",Arial;background:rgba(255,250,236,.95);border:1px solid #b89b6a;border-radius:4px;padding:0 5px;margin-top:2px;white-space:nowrap;order:2}',
    '.nq-pin:hover i,.nq-pin.over i{background:#2f6f73;transform:rotate(-45deg) scale(1.25)}',
    '.nq-pin.done i{background:#2A9D5C}',
    '.nq-pin.pulse i{animation:nqp 1s infinite}@keyframes nqp{50%{transform:rotate(-45deg) scale(1.5);background:#e2a72c}}',
    '.nq-desk{display:flex;gap:14px;margin:6px 14px 12px;align-items:flex-start}',
    '.nq-desk .nq-map{margin:0;flex:1 1 62%}',
    '.nq-side{flex:1 1 38%;min-width:260px}',
    '.nq-card{background:#fffdf7;border:1px solid #c9b58a;border-top:6px solid #3b2a1a;box-shadow:3px 4px 0 rgba(107,81,55,.2);padding:10px 14px;cursor:grab;touch-action:none}',
    '.nq-card .k{font:700 12px "Segoe UI",Arial;letter-spacing:.08em;text-transform:uppercase;color:#6b5d4a}',
    '.nq-card .t{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:25px;line-height:1.25;font-weight:bold;margin:4px 0}',
    '.nq-card .t u{text-decoration:none;border-bottom:3px solid #a5482b;padding:0 18px}',
    '.nq-card .en{font-size:15px;color:#4a3c2c}',
    '.nq-ghost{position:fixed;z-index:9999;pointer-events:none;opacity:.9;max-width:330px;transform:rotate(-2deg)}',
    '.nq-say{font:600 16px "Segoe UI",Arial;background:#2f6f73;color:#fff;border:0;border-radius:18px;padding:6px 14px;cursor:pointer;margin:4px 6px 4px 0}',
    '.nq-say:hover{background:#245a5d}',
    '.nq-opts{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}',
    '.nq-opts button{font:600 20px Garamond,Georgia,serif;min-width:110px;padding:6px 14px;border:2px solid #8a6a43;background:#fff;border-radius:8px;cursor:pointer;color:#3b2a1a}',
    '.nq-opts button:hover{background:#fdeec8}.nq-opts button.no{border-color:#b33;background:#fbe9e7;color:#8a2a1f}.nq-opts button.yes{border-color:#2A9D5C;background:#e6f5ec}',
    '.nq-fb{min-height:24px;font-size:16px;font-weight:600;margin:6px 0}.nq-fb.ok{color:#1f7a45}.nq-fb.bad{color:#9a3412}',
    '.nq-hint{display:flex;gap:10px;align-items:center;background:#fff6e0;border:2px solid #e2c27a;border-radius:12px;padding:6px 10px;margin:6px 0;font-size:15px}',
    '.nq-hint img{height:56px}',
    '.nq-info{font:600 15px "Segoe UI",Arial;background:#eef5f4;border:1px solid #2f6f73;color:#2f6f73;border-radius:999px;padding:4px 12px;cursor:pointer}',
    '.nq-panel{display:none;margin-top:8px;background:#fffaf0;border:1px solid #d9c9a6;border-left:6px solid #2f6f73;border-radius:6px;padding:8px 12px}',
    '.nq-panel.show{display:block}.nq-panel h4{font-family:Garamond,Georgia,serif;font-size:20px;margin:0 0 4px}',
    '.nq-panel table{border-collapse:collapse;font-size:18px;background:#fff}.nq-panel td{padding:4px 12px;border-bottom:1px solid #eadfc4}.nq-panel td:first-child{color:#6b5d4a;font-size:15px}.nq-panel td em{color:#a5482b;font-style:normal;font-weight:bold}.nq-panel p{font-size:15px;margin:6px 0 0}',
    '.nq-front{margin:4px 14px 12px;background:#fbf6ea;border:1px solid #d9c9a6;padding:6px 12px}',
    '.nq-front h4{font-family:Garamond,Georgia,serif;font-size:19px;margin:0 0 4px;color:#6b5137}',
    '.nq-front ol{margin:0;padding-left:22px;font-size:16px;columns:2;column-gap:28px}.nq-front li{margin:2px 0;break-inside:avoid}.nq-front li span{color:#6b5d4a}',
    '.nq-case{display:flex;gap:16px;margin:6px 14px 14px;align-items:flex-start}',
    '.nq-note{flex:0 0 300px;background:repeating-linear-gradient(#fffdf4 0 29px,#c9d7e6 29px 30px);border:1px solid #c9b58a;box-shadow:3px 4px 0 rgba(107,81,55,.2);padding:8px 14px 12px 34px;position:relative}',
    '.nq-note:before{content:"";position:absolute;left:22px;top:0;bottom:0;border-left:2px solid #e0a3a3}',
    '.nq-note h4{font-family:Caveat,"Segoe Print",cursive;font-size:26px;margin:0;color:#7a2e1c;line-height:30px}.nq-note h4 small{display:block;font:600 12px "Segoe UI",Arial;color:#6b5d4a;line-height:1.2}',
    '.nq-note ul{list-style:none;margin:4px 0 0;padding:0}.nq-note li{font-family:Caveat,"Segoe Print",cursive;font-size:24px;line-height:30px;color:#22324a}',
    '.nq-wits{flex:1;display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px}',
    '.nq-wit{background:#fffdf7;border:1px solid #c9b58a;border-radius:8px;padding:8px 10px;text-align:center;box-shadow:2px 3px 0 rgba(107,81,55,.15)}',
    '.nq-wit .face{width:62px;height:62px;border-radius:50%;margin:2px auto 4px;display:flex;align-items:center;justify-content:center;font:bold 26px Garamond,Georgia,serif;color:#fff;border:3px solid #fff;box-shadow:0 0 0 2px #8a6a43}',
    '.nq-wit .nm{font-family:Garamond,Georgia,serif;font-size:21px;font-weight:bold}',
    '.nq-wit .w{font-family:Garamond,Georgia,serif;font-size:18px;line-height:1.3;margin:6px 0;min-height:72px;text-align:left}',
    '.nq-wit .lie{font:700 15px "Segoe UI",Arial;background:#a5482b;color:#fff;border:0;border-radius:6px;padding:5px 12px;cursor:pointer}',
    '.nq-wit .sw{font:600 13px "Segoe UI",Arial;background:none;border:0;color:#2f6f73;text-decoration:underline;cursor:pointer}',
    '.nq-wit.heard{border-color:#2f6f73}.nq-wit.liar{border:3px solid #a5482b;background:#fdf0ea}.nq-wit.cleared{opacity:.6}',
    '.nq-done{margin:12px 14px 16px;background:#fffdf7;border:1px solid #c9b58a;padding:12px 18px}',
    '.nq-done h3{font-family:Garamond,Georgia,serif;font-size:26px;margin:0 0 6px;color:#7a2e1c}',
    '.nq-zoom{position:relative;margin:6px 14px;height:430px;overflow:hidden;border:1px solid #b89b6a;box-shadow:2px 3px 0 rgba(107,81,55,.18);background:#efe2c2}',
    '.nq-zoom .zmap{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform 1.4s cubic-bezier(.45,.05,.3,1),opacity .7s ease .9s}',
    '.nq-zoom .zpin{position:absolute;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:#a5482b;border:3px solid #fff;box-shadow:0 0 0 6px rgba(165,72,43,.35);transition:opacity .4s}',
    '.nq-zoom .zphoto{position:absolute;inset:0;opacity:0;transform:scale(1.06);transition:opacity .8s ease,transform 1.2s ease;background:#2b2118}',
    '.nq-zoom .zphoto img{width:100%;height:100%;object-fit:cover;filter:sepia(.35) contrast(1.05)}',
    '.nq-zoom.in .zphoto{opacity:1;transform:scale(1)}',
    '.nq-zoom .ztown{position:absolute;left:14px;top:12px;background:rgba(251,246,234,.94);border:1px solid #b89b6a;border-radius:4px;padding:4px 12px;font:700 22px Garamond,Georgia,serif;color:#3b2a1a}',
    '.nq-zoom .ztown small{display:block;font:600 13px "Segoe UI",Arial;color:#6b5d4a}',
    '.nq-zoom .zcred{position:absolute;right:6px;top:6px;max-width:70%;font:italic 11px Georgia,serif;color:#f3e6cc;background:rgba(40,30,20,.6);padding:1px 6px;border-radius:3px}',
    '.nq-zoom .zcard{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);width:min(620px,92%);background:rgba(255,253,247,.97);border:1px solid #c9b58a;border-top:6px solid #3b2a1a;box-shadow:3px 4px 0 rgba(0,0,0,.25);padding:10px 16px;opacity:0;transition:opacity .6s ease .5s}',
    '.nq-zoom.in .zcard{opacity:1}',
    '.nq-zoom .zcard .t{font:700 24px Garamond,Georgia,serif;line-height:1.3}',
    '.nq-zoom .zcard .t u{display:inline-block;min-width:110px;border-bottom:3px solid #a5482b;text-decoration:none}',
    '.nq-zside{margin:6px 14px 0}',
    '@media (prefers-reduced-motion:reduce){.nq-zoom .zmap,.nq-zoom .zphoto,.nq-zoom .zcard{transition:none}}',
    '.nq-next{font:700 16px "Segoe UI",Arial;background:#2f6f73;color:#fff;border:0;border-radius:8px;padding:8px 18px;cursor:pointer;margin:4px 0}',
    // David 2026-12-10: the "Next town" button must stand out: bigger, with a pulsing golden glow
    // the finished front page, 1899 newsprint: black ink on grey paper, on a dark desk (David 2026-12-10)
    '.nq-desk2{margin:10px 14px 14px;padding:22px;background:#1d1a17 radial-gradient(circle at 30% 20%,#2e2925,#141210 75%);border-radius:6px;box-shadow:inset 0 0 40px rgba(0,0,0,.7)}',
    '.nq-paper{position:relative;background-color:#e9e6de;background-image:radial-gradient(rgba(0,0,0,.07) 1px,transparent 1.3px),linear-gradient(180deg,rgba(255,255,255,.35),rgba(0,0,0,.06));background-size:4px 4px,100% 100%;color:#111;font-family:Georgia,"Times New Roman",serif;padding:18px 24px 24px;box-shadow:0 10px 30px rgba(0,0,0,.6);filter:grayscale(1);transform:rotate(-.4deg)}',
    '.nq-mast{text-align:center;padding-bottom:4px;margin-bottom:10px;border-bottom:6px double #111}',
    '.nq-mast img{display:block;width:min(560px,96%);height:auto;margin:0 auto 4px;mix-blend-mode:multiply}',
    '.nq-mast .name{font:700 48px/1.05 "Old English Text MT","Times New Roman",serif;margin:2px 0 6px}',
    '.nq-mast .line{display:flex;justify-content:space-between;border-top:2px solid #111;border-bottom:1px solid #111;padding:3px 2px;font:12px Georgia,serif;letter-spacing:.12em;text-transform:uppercase}',
    '.nq-cols{column-count:3;column-gap:22px;column-rule:1px solid #111}',
    '@media (max-width:760px){.nq-cols{column-count:2}}',
    '.nq-art{break-inside:avoid;margin:0 0 12px;padding-bottom:10px;border-bottom:1px solid #111}',
    '.nq-art h4{font:700 19px/1.2 Georgia,serif;margin:0 0 6px;text-align:center;min-height:1.2em;letter-spacing:.01em}',
    '.nq-art h4 .cur{display:inline-block;width:2px;height:1em;background:#111;vertical-align:-2px;animation:nqCur .6s steps(1) infinite}',
    '@keyframes nqCur{50%{opacity:0}}',
    '.nq-art.lead h4{font-size:25px;text-transform:uppercase;border-bottom:1px solid #111;padding-bottom:6px}',
    '.nq-art .sub{border-top:3px double #111;width:40%;margin:4px auto 6px}',
    '.nq-art p{font-size:16.5px;line-height:1.45;margin:0;text-align:justify;hyphens:auto;transition:opacity .5s}',
    '.nq-art p.wait{opacity:0}',
    '.nq-art .dl{font-variant:small-caps;font-weight:700;letter-spacing:.05em}',
    '.nq-art .en{display:none;font:italic 14px Georgia,serif;color:#333;margin-top:4px;text-align:left}',
    '.nq-paper.show-en .nq-art .en{display:block}',
    '.nq-say.sm{font-size:13px;padding:2px 8px;margin:0 0 0 4px;vertical-align:middle;background:#111;filter:none}',
    '.nq-next.nq-go{font-size:22px;padding:12px 30px;margin:10px 0;border-radius:12px;box-shadow:0 0 0 4px #e2c27a;animation:nqGo 1.3s ease-in-out infinite}',
    '.nq-next.nq-go:hover{background:#245a5d;animation-play-state:paused}',
    '@keyframes nqGo{0%,100%{transform:scale(1);box-shadow:0 0 0 4px #e2c27a,0 0 0 0 rgba(226,167,44,.7)}50%{transform:scale(1.08);box-shadow:0 0 0 4px #e2c27a,0 0 22px 10px rgba(226,167,44,.55)}}',
    '@media (prefers-reduced-motion:reduce){.nq-next.nq-go{animation:none;box-shadow:0 0 0 4px #e2c27a,0 0 18px 6px rgba(226,167,44,.5)}}'
  ].join('\n');

  function h(tag, cls, html, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fill(s, o) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }
  var FACES = ['#7a2e1c', '#2f6f73', '#8a6a43', '#4b5d8a', '#6b4a7a'];

  /* ------------------------------------------------------------------ sound */
  var muted = false;
  try { muted = localStorage.getItem('dg-muted') === '1'; } catch (e) {}
  var actx = null;
  function blip(ok) {                       // a tiny ding for right, a soft low tone for wrong (Web Audio, no file)
    if (muted) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
      o.type = ok ? 'triangle' : 'sine';
      o.frequency.setValueAtTime(ok ? 660 : 220, t);
      if (ok) o.frequency.setValueAtTime(990, t + 0.09);
      g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + (ok ? 0.35 : 0.25));
      o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.4);
    } catch (e) {}
  }

  /* ------------------------------------------------------------------ the game */
  function Game(root, cfgPath, base) {
    this.root = root; this.base = base; this.key = 'noticias:' + cfgPath;
    var self = this;
    fetch(base + cfgPath, { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (cfg) {
      self.cfg = cfg; self.load();
      if (root.getAttribute('data-preview') === 'front') {   // review only: open straight on the finished front page, save nothing
        self.st = { round: 3, i: 0, firstTry: cfg.news.length, caseI: 0, heard: {}, tries: 0, picked: false }; self.save = function () {}; self.finish = function () {};
      }
      self.build(); self.render();
    }).catch(function (e) { root.textContent = 'The game could not load (' + e + ').'; });
    if (/[?&]nqdebug/.test(location.search)) window.__nq = this;
  }
  var G = Game.prototype;

  G.fresh = function () { return { round: 1, i: 0, firstTry: 0, caseI: 0, heard: {}, tries: 0, picked: false }; };
  G.load = function () { var s = null; try { s = JSON.parse(localStorage.getItem(this.key) || 'null'); } catch (e) {} this.st = s || this.fresh(); };
  G.save = function () { try { localStorage.setItem(this.key, JSON.stringify(this.st)); } catch (e) {} };
  G.audio = function (rel) { return this.base + 'audio/' + rel; };
  G.play = function (rel) {
    if (this.au) { this.au.pause(); }
    this.au = new Audio(this.audio(rel)); this.au.muted = muted;
    var p = this.au.play(); if (p && p.catch) p.catch(function () {});
    return this.au;
  };

  G.build = function () {
    var c = this.cfg, self = this;
    if (!document.getElementById('nq-css')) { var s = h('style', '', CSS, document.head); s.id = 'nq-css'; }
    this.root.innerHTML = '';
    var w = h('div', 'nq', null, this.root);
    var hd = h('div', 'nq-head', null, w);
    h('div', 'nq-title', esc(c.title) + '<small>' + esc(c.subtitle) + '</small>', hd);
    var bt = h('div', 'nq-btns', null, hd);
    this.prog = h('span', 'nq-prog', '', bt);
    var mu = h('button', 'nq-hb', muted ? '🔇 Sound off' : '🔈 Sound on', bt); mu.type = 'button';
    mu.onclick = function () { muted = !muted; mu.textContent = muted ? '🔇 Sound off' : '🔈 Sound on'; try { localStorage.setItem('dg-muted', muted ? '1' : '0'); } catch (e) {} if (self.au) self.au.muted = muted; };
    var rs = h('button', 'nq-hb', '↺ Start over', bt); rs.type = 'button';
    rs.onclick = function () { if (confirm('Start the game again from Round 1?')) { self.st = self.fresh(); self.save(); self.render(); } };
    this.body = h('div', '', null, w);
  };

  G.render = function () {
    var st = this.st;
    this.body.innerHTML = ''; this.busy = false; this.zoomDone = null;
    this._typeToken = null;
    if (st.round === 1 || st.round === 2) this.renderNews();
    else this.renderDone();   // two rounds only (David 2026-12-10): Round 3 (witnesses) removed
  };

  /* ---------- maps (shared by Rounds 1 and 2) */
  G.mapEl = function (m, parent) {
    var self = this, box = h('div', 'nq-map', null, parent);
    var im = h('img', 'bg', null, box); im.src = this.base + m.img; im.alt = 'Old map: ' + m.label; im.draggable = false;
    h('span', 'cap', esc(m.label), box);
    if (m.box) { var b = h('div', 'nq-box', '<span>' + esc(m.box.label) + '</span>', box); b.style.cssText = 'left:' + m.box.x * 100 + '%;top:' + m.box.y * 100 + '%;width:' + m.box.w * 100 + '%;height:' + m.box.h * 100 + '%'; }
    this.cfg.pins.forEach(function (p) {
      if (p.map !== m.id) return;
      var e = h('div', 'nq-pin', '<i></i><b>' + esc(p.name) + '</b>', box);
      e.style.left = p.x * 100 + '%'; e.style.top = p.y * 100 + '%';
      e.dataset.pin = p.id; e.title = p.name;
      e.onclick = function () { self.drop(p.id); };
      self.pinEls[p.id] = e;
    });
    return box;
  };

  G.renderNews = function () {
    var self = this, c = this.cfg, st = this.st, u = c.ui, r2 = st.round === 2;
    if (r2) return this.renderZoom();   // David 2026-12-10: Round 2 no longer asks for the town again: zoom in, real photo, choose the verb
    var N = c.news.length, it = c.news[st.i];
    this.prog.textContent = (r2 ? 'Round 2' : 'Round 1') + ' · ' + (st.i + 1) + ' / ' + N;
    var rd = h('div', 'nq-round', null, this.body);
    h('h3', '', esc(r2 ? u.r2title : u.r1title) + '<small>' + esc(r2 ? u.r2sub : u.r1sub) + '</small>', rd);
    h('p', '', esc(r2 ? u.r2help : u.r1help), rd);
    this.pinEls = {};
    this.mapEl(c.maps[0], this.body);
    var desk = h('div', 'nq-desk', null, this.body);
    var side = h('div', 'nq-side', null, desk);
    this.mapEl(c.maps[1], desk);
    // the headline card
    var card = h('div', 'nq-card', null, side);
    h('div', 'k', 'Noticia ' + (st.i + 1) + ' de ' + N, card);
    var t = h('div', 't', '', card);
    var say = h('button', 'nq-say', '🔊 Listen to the news', card); say.type = 'button';
    say.onclick = function (e) { e.stopPropagation(); self.play(it.audio); };
    var en = h('div', 'en', '', card);
    if (r2 && !st.picked) {
      t.innerHTML = esc(it.gap).replace('___', '<u></u>') + ' <span style="font-weight:normal;font-size:20px;color:#6b5d4a">(' + esc(it.verb) + ')</span>';
      var opts = h('div', 'nq-opts', null, side);
      it.options.forEach(function (o) {
        var b = h('button', '', esc(o), opts); b.type = 'button';
        b.onclick = function () { self.choose(o, b); };
      });
      var V = c.verbs[it.verb];
      if (V) {
        var ib = h('button', 'nq-info', '📖 See all the preterite forms of <b>' + esc(it.verb) + '</b>', side); ib.type = 'button';
        var pn = h('div', 'nq-panel', '<h4>' + esc(it.verb) + ' · in the past (pretérito)</h4>', side);
        var tb = h('table', '', null, pn);
        V.forms.forEach(function (f, k) { tb.innerHTML += '<tr><td>' + esc(c.persons[k]) + '</td><td>' + esc(f).replace(/\[([^\]]*)\]/g, '<em>$1</em>') + '</td></tr>'; });
        h('p', '', esc(V.note), pn);
        ib.onclick = function () { pn.classList.toggle('show'); };
        this.panel = pn;
      }
    } else {
      t.textContent = it.card;
      if (r2) h('div', 'nq-fb ok', 'Now put the headline on its town.', side);
      this.dragCard(card, it);
    }
    this.fb = h('div', 'nq-fb', '', side);
    this.hintBox = h('div', '', '', side);
    // the front page so far
    if (st.i > 0) {
      var fr = h('div', 'nq-front', '<h4>' + (r2 ? 'Round 2 · ' : '') + 'La primera página (the front page)</h4>', this.body);
      var ol = h('ol', '', null, fr);
      for (var k = 0; k < st.i; k++) {
        var n = c.news[k], pin = this.pinById(n.pin);
        h('li', '', esc(n.card) + ' <span>· ' + esc(pin.name) + '</span>', ol);
        if (this.pinEls[n.pin]) this.pinEls[n.pin].classList.add('done');
      }
    }
    this.en = en;
  };


  /* ---------- Round 2 · the zoom: the map flies into the town, a real photograph of the town (about 1899) fades in,
     and the headline waits on it with its verb missing (David 2026-12-10). */
  G.renderZoom = function () {
    var self = this, c = this.cfg, st = this.st, u = c.ui, N = c.news.length, it = c.news[st.i], pin = this.pinById(it.pin);
    var m = null; c.maps.forEach(function (mm) { if (mm.id === pin.map) m = mm; });
    this.prog.textContent = 'Round 2 · ' + (st.i + 1) + ' / ' + N;
    var rd = h('div', 'nq-round', null, this.body);
    h('h3', '', esc(u.r2title) + '<small>' + esc(u.r2sub) + '</small>', rd);
    h('p', '', esc(u.r2help), rd);
    var z = h('div', 'nq-zoom', null, this.body);
    var im = h('img', 'zmap', null, z); im.src = this.base + m.img; im.alt = 'Old map: ' + m.label; im.draggable = false;
    var dot = h('div', 'zpin', null, z); dot.style.left = pin.x * 100 + '%'; dot.style.top = pin.y * 100 + '%';
    var ph = h('div', 'zphoto', null, z);
    var pi = h('img', '', null, ph); pi.src = this.base + pin.photo; pi.alt = pin.photoAlt || pin.name;
    h('div', 'ztown', esc(pin.name) + '<small>' + esc(pin.where) + ' · about 1899</small>', ph);
    h('div', 'zcred', 'Photo: ' + esc(pin.photoCredit || ''), ph);
    var card = h('div', 'zcard', null, ph);
    h('div', 'k', 'Noticia ' + (st.i + 1) + ' de ' + N, card);
    var t = h('div', 't', esc(it.gap).replace('___', '<u></u>') + ' <span style="font-weight:normal;font-size:19px;color:#6b5d4a">(' + esc(it.verb) + ')</span>', card);
    var en = h('div', 'en', '', card);
    // the map flies in on the town, then the photograph fades in
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    im.style.transformOrigin = (pin.x * 100) + '% ' + (pin.y * 100) + '%';
    var go = function () { im.style.transform = 'scale(4.5)'; im.style.opacity = '0'; dot.style.opacity = '0'; setTimeout(function () { z.classList.add('in'); }, calm ? 0 : 1100); };
    if (calm) { z.classList.add('in'); } else { setTimeout(go, 450); }
    // choices + forms table under the picture
    var side = h('div', 'nq-zside', null, this.body);
    var say = h('button', 'nq-say', '🔊 Listen to the news', side); say.type = 'button';
    say.onclick = function () { self.play(it.audio); };
    var opts = h('div', 'nq-opts', null, side);
    it.options.forEach(function (o) { var b = h('button', '', esc(o), opts); b.type = 'button'; b.onclick = function () { if (!self.zoomLocked) self.choose(o, b); }; });
    var V = c.verbs[it.verb];
    if (V) {
      var ib = h('button', 'nq-info', '📖 See all the preterite forms of <b>' + esc(it.verb) + '</b>', side); ib.type = 'button';
      var pn = h('div', 'nq-panel', '<h4>' + esc(it.verb) + ' · in the past (pretérito)</h4>', side);
      var tb = h('table', '', null, pn);
      V.forms.forEach(function (f, k) { tb.innerHTML += '<tr><td>' + esc(c.persons[k]) + '</td><td>' + esc(f).replace(/\[([^\]]*)\]/g, '<em>$1</em>') + '</td></tr>'; });
      h('p', '', esc(V.note), pn);
      ib.onclick = function () { pn.classList.toggle('show'); };
      this.panel = pn;
    }
    this.fb = h('div', 'nq-fb', '', side);
    this.hintBox = h('div', '', '', side);
    this.zoomLocked = false;
    this.zoomDone = function () {                    // right form: the headline is complete, the news is read, next town
      self.zoomLocked = true;
      t.textContent = it.card; en.textContent = it.en;
      self.play(it.audio);
      st.i++; st.picked = false; st.tries = 0;
      var last = st.i >= c.news.length;
      if (last) { st.i = 0; st.round = 3; self.celebrate(); self.finish(); }
      self.save();
      var nx = h('button', 'nq-next nq-go', last ? '¡Listo! See the front page →' : (u.zoomNext || 'Next town') + ' →', side); nx.type = 'button';
      nx.onclick = function () { self.zoomDone = null; clearTimeout(self._t); self.render(); };
    };
    // the front page so far
    if (st.i > 0) {
      var fr = h('div', 'nq-front', '<h4>Round 2 · La primera página (the front page)</h4>', this.body);
      var ol = h('ol', '', null, fr);
      for (var k = 0; k < st.i; k++) { var n = c.news[k], pp = this.pinById(n.pin); h('li', '', esc(n.card) + ' <span>· ' + esc(pp.name) + '</span>', ol); }
    }
    this.en = en;
  };

  G.pinById = function (id) { for (var i = 0; i < this.cfg.pins.length; i++) if (this.cfg.pins[i].id === id) return this.cfg.pins[i]; return null; };

  // drag the card onto a pin (a click on a pin works too)
  G.dragCard = function (card, it) {
    var self = this, ghost = null, sx = 0, sy = 0, over = null;
    card.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button')) return;
      sx = e.clientX; sy = e.clientY;
      card.setPointerCapture(e.pointerId);
      function move(ev) {
        if (!ghost && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 6) {
          ghost = card.cloneNode(true); ghost.classList.add('nq-ghost'); ghost.style.width = card.offsetWidth + 'px'; document.body.appendChild(ghost);
        }
        if (ghost) {
          ghost.style.left = ev.clientX - 30 + 'px'; ghost.style.top = ev.clientY - 20 + 'px';
          ghost.style.display = 'none';
          var el = document.elementFromPoint(ev.clientX, ev.clientY); ghost.style.display = '';
          var p = el && el.closest('.nq-pin');
          if (over && over !== p) over.classList.remove('over');
          over = p; if (p) p.classList.add('over');
        }
      }
      function up(ev) {
        card.removeEventListener('pointermove', move); card.removeEventListener('pointerup', up);
        if (ghost) { ghost.remove(); ghost = null; if (over) { over.classList.remove('over'); self.drop(over.dataset.pin); } over = null; }
      }
      card.addEventListener('pointermove', move); card.addEventListener('pointerup', up);
    });
  };

  G.hint = function (text) {
    this.hintBox.innerHTML = '';
    var d = h('div', 'nq-hint', null, this.hintBox);
    var im = h('img', '', null, d); im.src = DIR + 's2/img/guides/martina-consejo.png'; im.alt = 'Martina the cat';
    h('span', '', '<b>Martina\'s tip:</b> ' + esc(text), d);
  };
  G.say = function (text, ok) { this.fb.className = 'nq-fb ' + (ok ? 'ok' : 'bad'); this.fb.textContent = text; };

  G.choose = function (o, b) {
    var it = this.cfg.news[this.st.i], u = this.cfg.ui, st = this.st;
    if (o === it.answer) {
      b.classList.add('yes'); blip(true);
      if (!st.tries) st.firstTry++;
      st.tries = 0;
      var self = this; this.say('¡Sí! ' + it.why, true);
      if (this.zoomDone) { this.zoomDone(); return; }
      st.picked = true; this.save();
      setTimeout(function () { self.render(); self.say('¡Sí! ' + it.why, true); }, 900);
      return;
    }
    b.classList.add('no'); blip(false);
    st.tries = (st.tries || 0) + 1; this.save();
    this.say(u.wrongForm, false);
    if (st.tries >= 2) { if (this.panel) this.panel.classList.add('show'); this.hint(u.hintForm); }
  };

  G.drop = function (pinId) {
    var c = this.cfg, st = this.st, u = c.ui;
    if (st.round !== 1 && st.round !== 2) return;
    if (this.busy) return;
    var it = c.news[st.i];
    if (st.round === 2 && !st.picked) { this.say(u.chooseFirst, false); return; }
    if (pinId !== it.pin) {
      blip(false);
      this.pinTries = (this.pinTries || 0) + 1;
      this.say(u.wrongPin, false);
      if (this.pinTries >= 2) this.hint(u.hintPin);
      if (this.pinTries >= 3 && this.pinEls[it.pin]) this.pinEls[it.pin].classList.add('pulse');
      return;
    }
    blip(true); this.pinTries = 0; this.busy = true;
    var pin = this.pinById(pinId), self = this;
    this.pinEls[pinId].classList.add('done');
    this.say(fill(u.rightPin, { town: pin.name }) + ' ' + it.full, true);
    this.en.textContent = it.en;
    this.hintBox.innerHTML = '';
    st.i++; st.picked = false; st.tries = 0;
    if (st.i >= c.news.length) { st.i = 0; st.round++; this.celebrate(); }
    this.save();
    var waitMs = 2200;
    clearTimeout(this._t); this._t = setTimeout(function () { self.render(); }, waitMs);
  };

  G.celebrate = function () {
    try { document.dispatchEvent(new CustomEvent('martina:celebrate')); } catch (e) {}
  };

  /* ---------- Round 3 */
  G.renderCase = function () {
    var self = this, c = this.cfg, st = this.st, u = c.ui, cs = c.cases[st.caseI];
    this.prog.textContent = 'Round 3 · ' + (st.caseI + 1) + ' / ' + c.cases.length;
    var rd = h('div', 'nq-round', null, this.body);
    h('h3', '', esc(u.r3title) + '<small>' + esc(u.r3sub) + '</small>', rd);
    h('p', '', esc(u.r3help), rd);
    var ip = h('p', '', '', rd);
    var ib = h('button', 'nq-say', '🔊 ' + esc(cs.town), ip); ib.type = 'button';
    ib.onclick = function () { self.play(cs.audio); };
    h('span', '', ' <b lang="es">' + esc(cs.intro) + '</b> <span style="color:#6b5d4a">(' + esc(cs.intro_en) + ')</span>', ip);
    var box = h('div', 'nq-case', null, this.body);
    var note = h('div', 'nq-note', '<h4>' + esc(u.notebook) + '<small>' + esc(u.notebookEn) + ' · ' + esc(cs.town) + '</small></h4>', box);
    var ul = h('ul', '', null, note);
    cs.witnesses.slice().sort(function (a, b) { return a.notebook.localeCompare(b.notebook); }).forEach(function (wt) { h('li', '', esc(wt.notebook), ul); });
    var grid = h('div', 'nq-wits', null, box);
    var side = h('div', '', null, this.body); side.style.margin = '0 14px 12px';
    this.fb = h('div', 'nq-fb', '', side);
    this.hintBox = h('div', '', '', side);
    this.lieTries = 0; this.caseDone = false;
    var heard = st.heard[st.caseI] || (st.heard[st.caseI] = {});
    cs.witnesses.forEach(function (wt, k) {
      var card = h('div', 'nq-wit', null, grid);
      var initials = wt.name.replace(/^(don|doña) /, '').charAt(0);
      var f = h('div', 'face', esc(initials), card); f.style.background = FACES[k % FACES.length];
      h('div', 'nm', esc(wt.name), card);
      var sb = h('button', 'nq-say', '🔊 Listen', card); sb.type = 'button';
      var words = h('div', 'w', '', card); words.lang = 'es';
      var sw = h('button', 'sw', esc(u.showWords), card); sw.type = 'button';
      h('br', '', null, card);
      var lb = h('button', 'lie', esc(u.liarBtn), card); lb.type = 'button';
      function show() { words.textContent = wt.says; sw.style.display = 'none'; }
      if (heard[wt.id]) { card.classList.add('heard'); }
      sb.onclick = function () {
        var a = self.play(wt.audio);
        heard[wt.id] = 1; self.save(); card.classList.add('heard');
        a.addEventListener('ended', show);
        setTimeout(show, 6000);
      };
      sw.onclick = function () { if (!heard[wt.id]) { self.say(u.listenFirst, false); return; } show(); };
      lb.onclick = function () { self.accuse(wt, card); };
    });
  };

  G.accuse = function (wt, card) {
    var c = this.cfg, st = this.st, u = c.ui, cs = c.cases[st.caseI], self = this;
    if (this.caseDone) return;
    if (!(st.heard[st.caseI] || {})[wt.id]) { this.say(u.listenFirst, false); return; }
    if (!wt.liar) {
      blip(false); card.classList.add('cleared');
      this.lieTries++;
      this.say(fill(u.wrongLiar, { name: wt.name }), false);
      if (this.lieTries >= 2) this.hint(u.hintLiar);
      return;
    }
    blip(true); card.classList.add('liar'); this.caseDone = true;
    this.hintBox.innerHTML = '';
    this.say('¡Sí! ' + cs.why, true);
    st.solved = (st.solved || []).concat([cs.town]);
    var last = st.caseI + 1 >= c.cases.length;
    var nx = h('button', 'nq-next nq-go', last ? 'Finish ▶' : 'Next town ▶', this.fb.parentNode); nx.type = 'button';
    nx.onclick = function () {
      if (last) { st.round = 4; self.save(); self.render(); self.finish(); }
      else { st.caseI++; self.save(); self.render(); }
    };
    if (!last) this.celebrate();
    this.save();
  };

  /* ---------- the finished front page: an old-style newspaper the student can read (David 2026-12-10) */
  /* ---------- the finished front page: 1899 newsprint on a dark desk; the headlines type themselves out (David 2026-12-10) */
  G.renderDone = function () {
    var self = this, c = this.cfg, st = this.st, u = c.ui;
    this.prog.textContent = '¡Terminado!';
    var d = h('div', 'nq-done', null, this.body);
    h('h3', '', esc(u.doneTitle), d);
    h('p', '', esc(fill(u.done, { n: st.firstTry })) + ' Now read your front page. Click 🔊 to hear a story.', d);
    var desk = h('div', 'nq-desk2', null, this.body);
    var paper = h('div', 'nq-paper', null, desk);
    var mast = h('div', 'nq-mast', null, paper);
    var mi = h('img', '', null, mast); mi.alt = 'Las noticias de las islas'; mi.src = this.base + (c.masthead || 'm02/img/noticias-masthead.png');
    mi.onerror = function () { mi.remove(); h('div', 'name', 'Las noticias de las islas', mast); };
    h('div', 'line', '<span>Ponce, Puerto Rico</span><span>1899</span><span>Puerto Rico · Cuba · la República Dominicana</span>', mast);
    var cols = h('div', 'nq-cols', null, paper), heads = [];
    c.news.forEach(function (n, k) {
      var pin = self.pinById(n.pin);
      var art = h('article', 'nq-art' + (k === 0 ? ' lead' : ''), null, cols);
      var hd = h('h4', '', '', art);
      h('div', 'sub', '', art);
      var body = h('p', 'wait', '<span class="dl">' + esc(pin.name.toUpperCase()) + '.</span> ' + esc(n.full) + ' ', art);
      var b = h('button', 'nq-say sm', '🔊', body); b.type = 'button'; b.title = 'Listen'; b.setAttribute('aria-label', 'Listen to this story');
      b.onclick = function () { self.play(n.audio); };
      h('p', 'en', esc(n.en), art);
      heads.push({ el: hd, text: n.card, body: body });
    });
    var tg = h('button', 'nq-info', 'Show the English', this.body); tg.type = 'button';
    tg.onclick = function () { var on = paper.classList.toggle('show-en'); tg.textContent = on ? 'Hide the English' : 'Show the English'; };
    this.typeOut(heads);
  };

  // the typewriter: each headline is typed letter by letter, with key sounds and the bell at the end of the line
  G.typeOut = function (heads) {
    var self = this, calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var snd = this.base + (this.cfg.typewriter || 'm02/img/typewriter/');
    if (calm) { heads.forEach(function (x) { x.el.textContent = x.text; x.body.classList.remove('wait'); }); return; }
    var keys = null; try { keys = new Audio(snd + 'teclas.mp3'); keys.loop = true; keys.volume = 0.45; } catch (e) {}
    var k = 0, token = {}; this._typeToken = token;
    (function next() {
      if (self._typeToken !== token) { if (keys) keys.pause(); return; }   // the student left this screen
      if (k >= heads.length) { if (keys) keys.pause(); return; }
      var x = heads[k], i = 0, cur = document.createElement('span'); cur.className = 'cur';
      x.el.textContent = ''; x.el.appendChild(cur);
      if (keys && !muted) { try { keys.currentTime = 0; keys.play().catch(function () {}); } catch (e) {} }
      (function type() {
        if (self._typeToken !== token) { if (keys) keys.pause(); return; }
        if (i < x.text.length) { cur.insertAdjacentText('beforebegin', x.text.charAt(i++)); setTimeout(type, 34); return; }
        cur.remove(); if (keys) keys.pause();
        if (!muted) { try { var bell = new Audio(snd + 'campana.mp3'); bell.volume = 0.6; bell.play().catch(function () {}); } catch (e) {} }
        x.body.classList.remove('wait'); k++;
        setTimeout(next, 650);
      })();
    })();
  };

  G.finish = function () {
    var st = this.st, c = this.cfg;
    try {
      window.dispatchEvent(new CustomEvent('mw-game', { detail: { name: c.title, done: true,
        summary: 'Placed ' + c.news.length + ' news items on the map; chose ' + st.firstTry + ' of ' + c.news.length + ' verb forms on the first try' } }));
    } catch (e) {}
  };

  function init() {
    var els = document.querySelectorAll('.noticias');
    var base = DIR + 's2/';
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el._nq) continue;
      el._nq = new Game(el, el.getAttribute('data-cfg') || 'm02/noticias-m02.json', el.getAttribute('data-base') || base);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
