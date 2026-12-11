/* huasos-m06.js v1 (first draft, 2026-12-09): "Los planes de los huasos", the 3D walk game of Spanish 2 S2 Módulo 6, Lesson 6.03.
   Design approved by David (Idea 2 of the M6 spec): the student walks onto the plain of J. M. Rugendas's "Huasos maulinos"
   (about 1836): six people of the Maule countryside, in huaso dress, rest on the grass below the Andes. Each has a plan for TOMORROW.
   Round 1 · ¿Quién lo dijo?  click a person (from any distance) to hear their plan, in the future (regular verbs); then drag a
           picture card (the market, the school, the river, the mountains, the fields, the party) onto the person who will go
           there (or click a card, then click the person).
   Round 2 · Dilo bien  each person has one more plan with the future verb missing (the irregular stems of 6.03): choose from
           three; "📖 See all the future forms" opens a table of the five forms (it opens by itself after a second wrong answer).
           When the answer is right, the person says the whole sentence in their own voice.
   Martina (3D, lib/martina/martina-blender.glb) naps on a blanket; click her to pet her. She celebrates at the end of each
   round (3D hop + confetti here, and the page's Martina via 'martina:celebrate'). The finish sends one 'mw-game' event.
   Controls: W/S or up/down walk forward and back, A/D or left/right turn; drag to look; a short click selects from any distance.
   3D: three.js r158 (MIT) lib/three.min.js + lib/gltf-loader.js. People: Microsoft Rocketbox (MIT) in huaso dress,
   lib/people/m06-*.glb (a simple stand-in figure is drawn if a model file is missing). Ground texture: Poly Haven (CC0), lib/m06/.
   Markup: <div class="huasos" data-cfg="m06/huasos-m06.json"></div>  (paths in the config are relative to s2/).
   Everything a student reads is plain taught Spanish or English. Progress is saved in localStorage per config. */
(function () {
  'use strict';
  var SRC = (document.currentScript && document.currentScript.src) || '';
  var DIR = SRC ? SRC.replace(/[^\/]*$/, '') : '../../';
  var THREE;

  var CSS = [
    '.hu{font-family:"Segoe UI",Lato,Arial,sans-serif;color:#3b2a1a;border:2px solid #8a6a43;border-radius:6px;background:#f6eedb;margin:18px 0;overflow:hidden;user-select:none}',
    '.hu-head{display:flex;align-items:center;gap:12px;padding:8px 14px;background:linear-gradient(#fbf5e4,#efe2c2);border-bottom:2px solid #8a6a43;flex-wrap:wrap}',
    '.hu-title{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:26px;color:#7a2e1c;line-height:1.05;font-weight:bold}',
    '.hu-title small{display:block;font-family:"Segoe UI",Arial,sans-serif;font-weight:600;font-size:13px;color:#6b5d4a;letter-spacing:.04em}',
    '.hu-btns{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}',
    '.hu-hb{font:600 14px "Segoe UI",Arial,sans-serif;border:2px solid #8a6a43;background:#fff8e6;color:#3b2a1a;border-radius:6px;padding:4px 10px;cursor:pointer}',
    '.hu-hb:hover{background:#fdeec8}',
    '.hu-stage{position:relative;background:#6d8a9e;overflow:hidden;outline:none;height:540px}',
    '.hu:fullscreen{display:flex;flex-direction:column;width:100vw;height:100vh;margin:0;border:0;border-radius:0}.hu:fullscreen .hu-stage{flex:1;height:auto}',
    '.hu-stage canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}',
    '.hu-stage canvas.hot{cursor:pointer}',
    '.hu-obj{position:absolute;z-index:3;left:12px;top:12px;max-width:60%;background:rgba(43,29,18,.86);color:#fff5df;font:600 16px/1.35 "Segoe UI",Arial,sans-serif;padding:8px 14px;border-radius:10px}',
    '.hu-obj b{color:#f3cf7a}',
    '.hu-prog{position:absolute;z-index:3;right:12px;top:12px;background:rgba(43,29,18,.86);color:#f3cf7a;font:700 15px "Segoe UI",Arial,sans-serif;padding:6px 12px;border-radius:14px}',
    '.hu-help{position:absolute;z-index:2;right:12px;top:50px;background:rgba(255,248,230,.92);font:13.5px/1.5 "Segoe UI",Arial,sans-serif;padding:6px 10px;border-radius:8px;border:1px solid #c9b58a;max-width:260px}',
    '.hu-help kbd{font:700 12px "Segoe UI";border:1px solid #b9a77f;border-bottom-width:2px;border-radius:4px;padding:0 4px;background:#fff}',
    '.hu-panel{position:absolute;z-index:3;left:50%;bottom:128px;transform:translateX(-50%);width:min(700px,70%);background:rgba(30,20,12,.9);color:#fff;border-radius:12px;padding:10px 16px 12px;display:none}',
    '.hu-panel.on{display:block}',
    '.hu-who{font:700 12px "Segoe UI";letter-spacing:.08em;text-transform:uppercase;color:#f3cf7a}',
    '.hu-es{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:27px;line-height:1.25}',
    '.hu-en{font-size:16px;line-height:1.4;color:#e9dcc0;margin-top:3px}.hu-en.bad{color:#ffb4a2;font-weight:700}.hu-en.good{color:#a8e6a1;font-weight:700}.hu-en.hint{color:#ffe08a;font-weight:600}',
    '.hu-say{border:0;background:#f3cf7a;color:#2b1d10;border-radius:16px;height:30px;padding:0 12px;cursor:pointer;font:700 14px "Segoe UI";margin:6px 8px 0 0}',
    '.hu-panel.on~.hu-tray .hu-tlab{visibility:hidden}',
    '.hu-tlab{position:absolute;left:0;right:0;top:-8px;text-align:center;font:800 16px "Segoe UI",Arial,sans-serif;color:#5a3a25;text-shadow:0 1px 0 #fff,0 0 6px #fff;pointer-events:none}',
    '.hu-tray{position:absolute;z-index:4;left:0;right:0;bottom:0;display:flex;gap:10px;justify-content:center;padding:30px 10px 8px;background:linear-gradient(rgba(246,238,219,0),rgba(246,238,219,.96) 30%)}',
    '.hu-c{width:132px;background:#fff;border:2px solid #8a6a43;border-radius:6px;padding:4px 4px 2px;text-align:center;cursor:grab;box-shadow:0 2px 6px rgba(0,0,0,.25);transform:rotate(-1deg);transition:transform .15s}',
    '.hu-c:nth-child(even){transform:rotate(1.2deg)}.hu-c:hover{transform:scale(1.05)}',
    '.hu-c img{display:block;width:120px;height:80px;object-fit:cover;pointer-events:none}',
    '.hu-c span{display:block;font:700 15px "Segoe UI";color:#3b2a1a}',
    '.hu-c.sel{border-color:#a5482b;box-shadow:0 0 0 4px rgba(165,72,43,.45)}',
    '.hu-c.done{opacity:.35;cursor:default;filter:grayscale(.6)}',
    '.hu-c.shake{animation:hushake .4s}@keyframes hushake{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}',
    '.hu-ghost{position:fixed;z-index:9999;pointer-events:none;width:120px;opacity:.85;transform:translate(-50%,-50%) rotate(-3deg);border:3px solid #a5482b;border-radius:6px;background:#fff}',
    '.hu-ghost img{display:block;width:100%;height:80px;object-fit:cover}',
    '.hu-label{position:absolute;transform:translate(-50%,-100%);pointer-events:none;background:#fff8e6;border:2px solid #2f6f73;color:#1f4f52;font:700 15px "Segoe UI";padding:1px 9px;border-radius:12px;white-space:nowrap;z-index:2}',
    '.hu-label.ok{border-color:#2A9D5C;background:#e7f5ea}.hu-label.hover{background:#ffe9a8;border-color:#a5482b;color:#5e2214}',
    '.hu-label.hu-cat{border-color:#c9a227;background:#fff8e1;color:#7a5a00;font-size:14px}',
    '.hu-label img{height:26px;width:38px;object-fit:cover;vertical-align:middle;margin-left:6px;border-radius:3px}',
    '.hu-choose{position:absolute;z-index:5;left:50%;top:46%;transform:translate(-50%,-50%);width:min(640px,86%);background:#fbf6ea;border:2px solid #8a6a43;border-radius:10px;padding:16px 20px;box-shadow:0 10px 30px rgba(0,0,0,.45);display:none}',
    '.hu-choose.on{display:block}',
    '.hu-pick{font:600 20px Garamond,Georgia,serif;color:#fff}',
    '.hu-who-h{display:none;margin:8px 0 2px;background:#fff8e1;border-left:5px solid #c9a227;border-radius:6px;padding:8px 12px;font:16px/1.5 "Segoe UI",Arial,sans-serif;color:#4a3a10}.hu-who-h.on{display:block}',
    '.hu-choose .whob{background:#fff8e1;color:#7a5a00;border:2px solid #c9a227}',
    '.hu-choose .k{font:700 12px "Segoe UI";letter-spacing:.14em;text-transform:uppercase;color:#a5482b}',
    '.hu-choose .s{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:29px;line-height:1.3;margin:8px 0 12px}',
    '.hu-choose .s .gap{display:inline-block;min-width:110px;border-bottom:3px solid #a5482b;color:#a5482b;text-align:center}',
    '.hu-choose .opts{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}',
    '.hu-choose .opts button{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:26px;min-width:140px;padding:6px 16px;border:2px solid #2f6f73;background:#fff;color:#1f4f52;border-radius:10px;cursor:pointer}',
    '.hu-choose .opts button:hover{background:#e6f2f1}.hu-choose .opts button.no{border-color:#b9a77f;color:#9b8c70;background:#f1ead8;cursor:default;text-decoration:line-through}',
    '.hu-choose .fb{min-height:24px;margin-top:10px;font:600 16px "Segoe UI";color:#9b2c1c}.hu-choose .fb.ok{color:#1A6B3D}',
    '.hu-choose .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}',
    '.hu-choose .info,.hu-choose .close{font:700 15px "Segoe UI";border:2px solid #8a6a43;background:#fff8e6;color:#3b2a1a;border-radius:16px;padding:5px 14px;cursor:pointer}',
    '.hu-forms{display:none;margin-top:10px;background:#fffaf0;border:1px solid #d9c9a6;border-left:6px solid #2f6f73;border-radius:6px;padding:8px 14px}',
    '.hu-forms.on{display:block}.hu-forms h4{font-family:Garamond,Georgia,serif;font-size:22px;margin:0 0 4px;color:#3b2a1a}',
    '.hu-forms table{border-collapse:collapse;font-size:18px}.hu-forms td{padding:3px 12px;border-bottom:1px solid #eadfc4}.hu-forms td:first-child{color:#6b5d4a;font-size:15px}',
    '.hu-forms b{color:#a5482b}.hu-forms p{margin:6px 0 0;font-size:15px}',
    '.hu-card{position:absolute;z-index:6;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(30,20,12,.55)}',
    '.hu-card .in{width:min(640px,88%);background:#fbf6ea;border:2px solid #8a6a43;border-radius:10px;padding:20px 26px;box-shadow:0 10px 30px rgba(0,0,0,.45);max-height:92%;overflow:auto}',
    '.hu-card h3{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:32px;color:#7a2e1c;margin:0 0 4px}',
    '.hu-card p,.hu-card li{font-size:16px;line-height:1.5}',
    '.hu-card .go{font:700 18px "Segoe UI";background:#7a2e1c;color:#fff;border:0;border-radius:999px;padding:10px 26px;cursor:pointer;margin-top:8px}',
    '.hu-card kbd{font:700 13px "Segoe UI";border:1px solid #b9a77f;border-bottom-width:2px;border-radius:4px;padding:0 5px;background:#fff}',
    '.hu-card ol{font-family:Garamond,Georgia,serif;font-size:20px;line-height:1.6}',
    '.hu-hearts{position:absolute;pointer-events:none;font-size:26px;color:#e0436b;animation:huheart 1.6s ease-out forwards;z-index:4}',
    '@keyframes huheart{0%{transform:translate(-50%,0) scale(.6);opacity:1}100%{transform:translate(-50%,-90px) scale(1.25);opacity:0}}',
    '.hu-conf{position:absolute;top:-16px;width:9px;height:14px;z-index:8;pointer-events:none;border-radius:2px}',
    '.hu-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font-size:18px;text-align:center;padding:20px;background:#6d8a9e}'
  ].join('\n');
  function addCSS() { if (document.getElementById('hu-css')) return; var s = document.createElement('style'); s.id = 'hu-css'; s.textContent = CSS; document.head.appendChild(s); }
  function h(tag, cls, html, p) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (p) p.appendChild(e); return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* sounds made in the browser (feedback chimes) */
  var AC = null, muted = false;
  try { muted = localStorage.getItem('dg-muted') === '1'; } catch (e) {}
  function ctx() { if (!AC) { var C = window.AudioContext || window.webkitAudioContext; if (C) AC = new C(); } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
  function tone(f, t, dur, type, vol) {
    var a = ctx(); if (!a || muted) return;
    var o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + t;
    o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol || .15, t0 + .02);
    g.gain.exponentialRampToValueAtTime(.001, t0 + dur); o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + dur + .05);
  }
  function yes() { tone(660, 0, .18, 'triangle'); tone(880, .1, .25, 'triangle'); }
  function no() { tone(220, 0, .22, 'square', .06); }
  function fanfare() { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * .12, .35, 'triangle', .14); }); }

  /* the future: the five forms of a verb (for the "See all the future forms" table) */
  var IRR = { tener: 'tendr', salir: 'saldr', poner: 'pondr', venir: 'vendr', poder: 'podr', saber: 'sabr', querer: 'querr', hacer: 'har', decir: 'dir' };
  var ENDS = ['é', 'ás', 'á', 'emos', 'án'], PERS = ['yo', 'tú', 'él / ella / usted', 'nosotros / nosotras', 'ellos / ellas / ustedes'];
  function formsHTML(inf) {
    if (inf === 'haber') return '<h4>haber · in the future</h4><p><b>habrá</b> = there will be. It has only this one form, for one thing or many: '
      + '<i>Habrá una fiesta. Habrá muchas estrellas.</i></p>';
    var st = IRR[inf], rows = ENDS.map(function (e, i) { return '<tr><td>' + PERS[i] + '</td><td>' + (st ? '<b>' + st + '</b>' + e : inf + '<b>' + e + '</b>') + '</td></tr>'; }).join('');
    var note = st ? 'A short stem, ' + st + '-, then the usual endings.' : 'The whole infinitive + é, ás, á, emos, án. Only nosotros has no accent.';
    return '<h4>' + inf + ' · in the future (futuro)</h4><table>' + rows + '</table><p>' + note + '</p>';
  }

  /* ------------------------------------------------------------------ Martina in 3D (from quienfue.js's Cat, simplified:
     she naps on her blanket, wakes when petted, and dances at the end of a round). Clips: idle, walk, sit, jump, sleep, celebrate. */
  var CAT_SCALE = .46;
  function Cat(url) {
    var self = this, root = this.root = new THREE.Group();
    var hit = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ visible: false }));
    hit.scale.set(.25, .22, .32); hit.position.set(0, .18, 0); hit.userData.hit = { kind: 'cat' }; root.add(hit); this.meshes = [hit];
    this.goal = 'sleep'; this.until = 0; this.cur = null;
    new THREE.GLTFLoader().load(url, function (g) {
      var m = g.scene; m.scale.setScalar(CAT_SCALE);
      m.traverse(function (x) { if (x.isMesh) { x.castShadow = true; x.frustumCulled = false; [].concat(x.material).forEach(function (mm) { if (mm && 'metalness' in mm) mm.metalness = 0; }); } });
      root.add(m); self.mixer = new THREE.AnimationMixer(m); self.acts = {};
      g.animations.forEach(function (c) { self.acts[c.name] = self.mixer.clipAction(c); });
      self.ready = true;
    }, undefined, function (e) { if (window.console) console.warn('Martina model', e); });
  }
  Cat.prototype.update = function (dt, t) {
    if (!this.ready) return;
    if (this.until && t > this.until) { this.goal = 'sleep'; this.until = 0; }
    var name = this.acts[this.goal] ? this.goal : 'idle';
    if (name !== this.cur) {
      var a = this.acts[name], prev = this.cur ? this.acts[this.cur] : null;
      a.reset(); a.setLoop(THREE.LoopRepeat); a.play(); if (prev) prev.crossFadeTo(a, .35, false); this.cur = name;
    }
    this.mixer.update(dt);
  };
  Cat.prototype.pet = function (t) { this.goal = 'sit'; this.until = t + 6; };
  Cat.prototype.celebrate = function (t) { this.goal = 'celebrate'; this.until = t + 5; };

  /* ------------------------------------------------------------------ textures drawn in code */
  function stripeTex(cols, n) {
    var c = document.createElement('canvas'); c.width = 256; c.height = 256; var g = c.getContext('2d');
    for (var i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(0, i * 256 / n, 256, 256 / n + 1); }
    var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  function grassTex() {
    var c = document.createElement('canvas'); c.width = c.height = 512; var g = c.getContext('2d');
    g.fillStyle = '#7d8f4e'; g.fillRect(0, 0, 512, 512);
    for (var i = 0; i < 9000; i++) { g.fillStyle = ['#6f8244', '#8d9c58', '#74883f', '#9aa463', '#66793c'][i % 5]; g.fillRect(Math.random() * 512, Math.random() * 512, 2, 4 + Math.random() * 5); }
    var t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 30); t.colorSpace = THREE.SRGBColorSpace; return t;
  }

  /* a stand-in person (only if the model file is missing): body, poncho, chupalla */
  function standIn(p) {
    var g = new THREE.Group(), skin = new THREE.MeshStandardMaterial({ color: 0xc89a78, roughness: .8 });
    var woman = /rosa|carmen/.test(p.id);
    var legs = new THREE.Mesh(new THREE.CylinderGeometry(woman ? .32 : .16, woman ? .36 : .18, .9, 12), new THREE.MeshStandardMaterial({ color: woman ? 0x3f5a3a : 0x3b2e25 }));
    legs.position.y = .45; g.add(legs);
    var body = new THREE.Mesh(new THREE.CylinderGeometry(.2, .24, .6, 12), new THREE.MeshStandardMaterial({ color: 0xece2cf })); body.position.y = 1.18; g.add(body);
    var pon = new THREE.Mesh(new THREE.ConeGeometry(.5, .62, 4, 1, true), new THREE.MeshStandardMaterial({ map: stripeTex(['#8e2d1e', '#d9a441', '#24344f', '#d9a441'], 12), side: THREE.DoubleSide }));
    pon.position.y = 1.2; pon.rotation.y = Math.PI / 4; g.add(pon);
    var head = new THREE.Mesh(new THREE.SphereGeometry(.13, 16, 12), skin); head.position.y = 1.62; g.add(head);
    var brim = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .02, 24), new THREE.MeshStandardMaterial({ color: 0xd8c08a })); brim.position.y = 1.72; g.add(brim);
    var crown = new THREE.Mesh(new THREE.CylinderGeometry(.12, .14, .12, 20), new THREE.MeshStandardMaterial({ color: 0xd2b77c })); crown.position.y = 1.79; g.add(crown);
    g.userData.headY = 1.62; return g;
  }

  /* ------------------------------------------------------------------ the game */
  function Game(root, cfgPath, base) {
    var self = this;
    this.rootEl = root; this.cfgPath = cfgPath; this.base = base; this.key = 'huasos:' + cfgPath;
    addCSS(); root.classList.add('hu');
    var head = h('div', 'hu-head', null, root);
    this.titleEl = h('div', 'hu-title', 'Los planes de los huasos<small>Spanish 2 · Módulo 6 · Lesson 6.03</small>', head);
    var btns = h('div', 'hu-btns', null, head);
    this.bSound = h('button', 'hu-hb', muted ? '🔇 Sound off' : '🔊 Sound on', btns);
    this.bFull = h('button', 'hu-hb', '⛶ Full screen', btns);
    this.bReset = h('button', 'hu-hb', '↺ Start over', btns);
    this.st = h('div', 'hu-stage', null, root); this.st.tabIndex = 0;
    this.loadEl = h('div', 'hu-load', 'Loading the Maule countryside…', this.st);
    this.bSound.onclick = function () { muted = !muted; try { localStorage.setItem('dg-muted', muted ? '1' : '0'); } catch (e) {} self.bSound.textContent = muted ? '🔇 Sound off' : '🔊 Sound on'; if (self.au) self.au.muted = muted; };
    this.bFull.onclick = function () { if (document.fullscreenElement) document.exitFullscreen(); else if (root.requestFullscreen) root.requestFullscreen(); };
    this.bReset.onclick = function () { try { localStorage.removeItem(self.key); } catch (e) {} self.state = self.fresh(); self.save(); self.refresh(); self.intro(); };
    fetch(this.base + this.cfgPath).then(function (r) { if (!r.ok) throw new Error('cfg ' + r.status); return r.json(); }).then(function (cfg) {
      self.cfg = cfg; self.titleEl.innerHTML = esc(cfg.title) + '<small>' + esc(cfg.where) + '</small>';
      load(function (ok) { if (!ok) { self.loadEl.textContent = 'The 3D scene could not load in this browser.'; return; } self.build(); });
    }).catch(function (e) { self.loadEl.textContent = 'The game could not load (' + e.message + ').'; });
  }
  Game.prototype.fresh = function () { return { round: 0, heard: {}, matched: {}, r2: {}, tries: {}, firstTry: 0 }; };
  Game.prototype.save = function () { try { localStorage.setItem(this.key, JSON.stringify(this.state)); } catch (e) {} };

  Game.prototype.build = function () {
    var self = this, cfg = this.cfg, st = this.st;
    try { this.state = JSON.parse(localStorage.getItem(this.key)) || this.fresh(); } catch (e) { this.state = this.fresh(); }
    var r = this.r = new THREE.WebGLRenderer({ antialias: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.18; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    var ANISO = Math.min(16, r.capabilities.getMaxAnisotropy ? r.capabilities.getMaxAnisotropy() : 8); this.aniso = ANISO;   // hi-res pass 2026-12-11
    st.insertBefore(r.domElement, st.firstChild); this.cv = r.domElement;
    var S = this.S = new THREE.Scene(); S.background = new THREE.Color(0xe6dcc6); S.fog = new THREE.Fog(0xe2d8c2, 45, 150);   // warm late-afternoon haze (v2 landscape, 2026-12-11)
    var cam = this.cam = new THREE.PerspectiveCamera(60, 1, .05, 400);
    S.add(new THREE.HemisphereLight(0xf2e6cc, 0x6a5d3a, 1.15));
    var sun = new THREE.DirectionalLight(0xffdcaa, 2.3); sun.position.set(-18, 14, 6); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3;
    var sc = sun.shadow.camera; sc.left = sc.bottom = -16; sc.right = sc.top = 16; sc.far = 60; S.add(sun); this.sun = sun;
    var TL = new THREE.TextureLoader();
    // ---- v2 landscape (David 2026-12-11: smooth even plain; the Andes as layered 3D ranges, no photo) ----
    // smooth value noise (cosine-interpolated, seeded): no spikes, no stair-steps
    function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
    function noise1(seed, n) { var r = rng(seed), v = []; for (var i = 0; i <= n; i++) v.push(r()); v[n] = v[0];
      return function (x) { x = ((x % 1) + 1) % 1 * n; var i = Math.floor(x), f = x - i, t = (1 - Math.cos(f * Math.PI)) / 2; return v[i] * (1 - t) + v[i + 1] * t; }; }
    function fbm(seed) { var o = [noise1(seed, 7), noise1(seed + 11, 17), noise1(seed + 23, 41), noise1(seed + 37, 97)], w = [1, .45, .2, .08];
      return function (x) { var s = 0; for (var k = 0; k < 4; k++) s += o[k](x) * w[k]; return s / 1.73; }; }
    var HAZE = new THREE.Color(0xe2d8c2);
    // the sky: a soft gradient dome, warm at the horizon, clear blue above, a glow round the low western sun
    var sunDir = new THREE.Vector3(-18, 14, 6).normalize();
    var skyM = new THREE.Mesh(new THREE.SphereGeometry(190, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color(0x6f9cc7) }, mid: { value: new THREE.Color(0xbcd2df) }, hor: { value: HAZE }, sunC: { value: new THREE.Color(0xfff0c8) }, sunD: { value: sunDir } },
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 top, mid, hor, sunC, sunD; varying vec3 vP; void main(){ float h = max(vP.y, 0.0);' +
        ' vec3 c = mix(hor, mid, smoothstep(0.0, 0.18, h)); c = mix(c, top, smoothstep(0.18, 0.75, h));' +
        ' float g = max(dot(vP, sunD), 0.0); c += sunC * (pow(g, 8.0) * 0.35 + pow(g, 220.0) * 0.9); gl_FragColor = vec4(c, 1.0); }' }));
    skyM.renderOrder = -2; S.add(skyM);
    // a range of mountains: a ring strip at radius R over an arc, ridge from layered smooth noise, vertex-coloured
    // (sun-side faces lighter, valleys darker, snow above the snow line, then mixed into the haze by distance = aerial perspective)
    function range(o) {
      // v3 (2026-12-11, David: no flat wall-like faces): each range is a real slope, a gentle foot rising to a rounded shoulder,
      // with spurs and gullies down the face; shaded from its actual surface against the low western sun, then hazed by distance.
      var o1 = noise1(o.seed, 7), o2 = noise1(o.seed + 11, 17), o3 = noise1(o.seed + 23, 41), ridge = function (x) { return (o1(x) + .42 * o2(x) + .12 * o3(x)) / 1.54; };   // broad, rounded crests
      var N = o.seg || 520, ROWS = 22, pos = [], idx = [], gully = noise1(o.seed + 101, 29), cols = [], mottle = noise1(o.seed + 202, 97), mottle2 = noise1(o.seed + 303, 211);
      for (var i = 0; i <= N; i++) {
        var u = i / N, th = o.a0 + (o.a1 - o.a0) * u;
        var e = Math.min(1, Math.min(u, 1 - u) / (o.taper || .1)); e = e * e * (3 - 2 * e);          // the ends sink smoothly into the plain
        var crest = o.base + o.amp * Math.pow(ridge(u * o.rep + o.off), o.sharp || 1.6);
        var hgt = -3 + (crest + 3) * e, hp = Math.max(hgt, 1);
        var R = o.R * (1 + (ridge(u * 3 + .5) - .5) * .05);
        var W = hp * (o.slope || 1.15), yFoot = -3 - .45 * hp;                                    // the foot starts under the plain
        for (var j = 0; j <= ROWS; j++) {
          var t = j / ROWS, sm = t * t * (3 - 2 * t);
          var gq = (gully(u * o.rep * .9 + t * .15) - .5) * (1 - t) * W * .12;
          var rr = R - W * (1 - t) + gq, y = yFoot + (hgt - yFoot) * sm + (gully(u * o.rep * 1.7 + 3) - .5) * hp * .05 * Math.sin(t * Math.PI);
          pos.push(Math.sin(th) * rr, y, Math.cos(th) * rr); cols.push(u);
        }
      }
      for (i = 0; i < N; i++) for (var j2 = 0; j2 < ROWS; j2++) { var k = i * (ROWS + 1) + j2; idx.push(k, k + ROWS + 1, k + 1, k + 1, k + ROWS + 1, k + ROWS + 2); }
      var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      var nrm = g.attributes.normal, col = [], c = new THREE.Color(), base = new THREE.Color(o.color), snowC = new THREE.Color(0xf4f6fb), n = new THREE.Vector3();
      for (var vi = 0; vi < pos.length / 3; vi++) {
        var x = pos[vi * 3], yy = pos[vi * 3 + 1], z = pos[vi * 3 + 2], tt = (vi % (ROWS + 1)) / ROWS, uu = cols[vi];
        n.set(nrm.getX(vi), nrm.getY(vi), nrm.getZ(vi)); if (n.x * x + n.z * z > 0) n.negate();       // the face we see looks toward the plain
        var lit = THREE.MathUtils.clamp(.5 + .8 * Math.max(0, n.dot(sunDir)) + .1 * n.y, .42, 1.2);
        var mot = .86 + .28 * mottle(uu * o.rep * 9 + tt * 2.3) * mottle2(uu * o.rep * 23 + tt * 5.1 + .37);           // scrub and rock mottling on the slopes
        c.copy(base).multiplyScalar(lit * mot);
        var snowLine = o.snow != null ? o.snow + (ridge(uu * 9 + 2) - .5) * o.amp * .25 : 1e9;
        if (yy > snowLine) c.lerp(snowC, Math.min(1, (yy - snowLine) / (o.amp * .07)) * (.55 + .45 * Math.max(0, n.y)));
        c.lerp(HAZE, o.haze + (1 - o.haze) * Math.pow(1 - tt, 3) * .38);                              // farther = paler; the foot fades into the haze
        col.push(c.r, c.g, c.b);
      }
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      var m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false }));
      m.renderOrder = -1; S.add(m); return m;
    }
    var A0 = Math.PI * .45, A1 = Math.PI * 1.55;                                     // the Andes stand behind the people (toward -z)
    // ranges are layered so each slope rises behind the crest of the range in front (2026-12-11 v3)
    range({ R: 192, a0: A0, a1: A1, base: 14, amp: 52, rep: 2.4, off: .13, seed: 7,  color: 0x5b6884, haze: .2, snow: 40, sharp: 1.3, seg: 640, slope: 1.05 }); // high cordillera, snow-capped
    range({ R: 166, a0: A0 + .1, a1: A1 - .1, base: 8, amp: 26, rep: 4.2, off: .61, seed: 19, color: 0x46525d, haze: .12, sharp: 1.4, slope: 1.35 });              // middle range, blue-grey
    range({ R: 140, a0: A0 + .25, a1: A1 - .25, base: 3, amp: 12, rep: 6.5, off: .27, seed: 31, color: 0x4f5a36, haze: .05, sharp: 1.4, slope: 2.2 });           // foothills, olive
    range({ R: 160, a0: A1 - .2, a1: A0 + Math.PI * 2 + .2, base: 1, amp: 6, rep: 5, off: .4, seed: 43, color: 0x7a7a5e, haze: .45, sharp: 1.1, taper: .05, slope: 1.8 }); // low coastal hills all round
    // the plain: smooth and level, real grass (Poly Haven CC0) with broad soft patches of greener and drier field so the tiling never shows
    var GN = 160, gg = new THREE.PlaneGeometry(400, 400, GN, GN), gc = [], patch = fbm(5), patch2 = fbm(9), gcol = new THREE.Color(), green = new THREE.Color(0xcad39a), dry = new THREE.Color(0xe6d49a);
    for (var gi = 0; gi < gg.attributes.position.count; gi++) {
      var gx = gg.attributes.position.getX(gi), gy = gg.attributes.position.getY(gi);
      var v = patch((gx + 200) / 400 * 1.0 + patch2((gy + 200) / 400) * .6);
      gcol.copy(green).lerp(dry, THREE.MathUtils.smoothstep(v, .3, .75)).multiplyScalar(.92 + patch2((gx + gy + 400) / 800 * 2) * .16);
      gc.push(gcol.r, gcol.g, gcol.b);
    }
    gg.setAttribute('color', new THREE.Float32BufferAttribute(gc, 3));
    var gm = new THREE.MeshStandardMaterial({ map: grassTex(), vertexColors: true, roughness: 1 });
    function grassMap(file, srgb, cb) { TL.load(DIR + 'lib/m06/tex/' + file, function (t) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(70, 70); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; cb(t); }, undefined, function () {}); }
    grassMap('grass_diff_2k.jpg', true, function (t) { gm.map = t; gm.needsUpdate = true; });                 // Poly Haven aerial_grass_rock, 2k (CC0)
    grassMap('grass_nor_gl_2k.jpg', false, function (t) { gm.normalMap = t; gm.normalScale.set(.45, .45); gm.needsUpdate = true; });
    var ground = new THREE.Mesh(gg, gm); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; S.add(ground);
    // blankets and ponchos on the grass (as in the painting)
    [[-.8, -.2, ['#a33a24', '#e0b552', '#2d3e5c', '#e8dcc0']], [1.4, .4, ['#4f6a7a', '#d8c9a8', '#7a2e1c']], [-2.6, -1.8, ['#6f4a2a', '#d9a441', '#3b2a1a']]].forEach(function (b) {
      var m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.1), new THREE.MeshStandardMaterial({ map: stripeTex(b[2], 14), roughness: 1 }));
      m.rotation.x = -Math.PI / 2; m.rotation.z = b[0]; m.position.set(b[0], .012, b[1]); m.receiveShadow = true; S.add(m);
    });
    // depth (hi-res pass 2026-12-11): rows of álamos (Lombardy poplars, as along Chilean field edges), each a lumpy spindle of foliage
    // with light on the sun side; real espino-like bushes (Poly Haven "Shrub 02", CC0) on the plain; grass tufts near the group.
    var r2 = rng(77);
    function leafTex() {
      var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d'); g.fillStyle = '#7a8a52'; g.fillRect(0, 0, 256, 256);
      for (var i = 0; i < 2600; i++) { var l = 40 + Math.random() * 45; g.fillStyle = 'hsl(' + (72 + Math.random() * 22) + ',' + (28 + Math.random() * 22) + '%,' + l + '%)';
        g.beginPath(); g.ellipse(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 3, 1.2 + Math.random() * 2, Math.random() * 3, 0, 6.3); g.fill(); }
      var t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; return t;
    }
    var popM = new THREE.MeshStandardMaterial({ map: leafTex(), vertexColors: true, roughness: 1, metalness: 0 }), trunkM = new THREE.MeshStandardMaterial({ color: 0x5a4632, roughness: 1, metalness: 0 });
    var trG = new THREE.CylinderGeometry(.1, .17, 2.2, 7);
    function poplar(x, z, ht, seed) {
      var pts = [], n1 = noise1(seed, 9), n2 = noise1(seed + 5, 23);
      for (var i = 0; i <= 14; i++) { var t = i / 14; pts.push(new THREE.Vector2(Math.max(.02, 1.25 * Math.pow(Math.sin(Math.PI * t), .75) * (1 - .45 * t)), 1.4 + t * ht)); }
      var g = new THREE.LatheGeometry(pts, 16), p = g.attributes.position, col = [], cc = new THREE.Color();
      for (var k = 0; k < p.count; k++) {
        var px = p.getX(k), py = p.getY(k), pz = p.getZ(k), a = Math.atan2(px, pz), bump = 1 + .22 * (n1(a / 6.283 + py * .05) - .5) * 2 + .12 * (n2(a / 6.283 * 2 + py * .13) - .5) * 2;
        p.setXYZ(k, px * bump, py, pz * bump);
        var lit = .72 + .3 * Math.max(0, -Math.sin(a)) + .12 * ((py - 1.4) / ht); cc.setRGB(lit * .78, lit * .86, lit * .62); col.push(cc.r, cc.g, cc.b);
      }
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
      var crown = new THREE.Mesh(g, popM); crown.position.set(x, 0, z); S.add(crown);
      var tr = new THREE.Mesh(trG, trunkM); tr.position.set(x, 1.1, z); S.add(tr);
    }
    for (var pi = 0; pi < 14; pi++) poplar((pi < 7 ? -78 : 38) + (pi % 7) * 5.2 + (r2() - .5) * 2, -96 + (r2() - .5) * 4, 8 + r2() * 4, 100 + pi);   // the far field edge
    for (pi = 0; pi < 8; pi++) poplar(-36 + pi * 3.4 + (r2() - .5), -40 + (r2() - .5) * 1.5, 9 + r2() * 3, 200 + pi);                                    // a nearer row, left
    for (pi = 0; pi < 6; pi++) poplar(18 + pi * 3.6 + (r2() - .5), -46 + (r2() - .5) * 1.5, 9 + r2() * 3, 300 + pi);                                     // and right
    // bushes: the scattered spots of v2, now real shrub models (instanced; old round bushes only if the model cannot load)
    var spots = [];
    for (var bi = 0; bi < 34; bi++) { var ba = bi * 2.39996, bd = 14 + (bi * 7.3) % 38; spots.push([Math.cos(ba) * bd, Math.sin(ba) * bd - 6, .55 + r2() * .5, r2() * 6.28]); }
    new THREE.GLTFLoader().load(DIR + 'lib/m06/shrub_02/shrub_02_1k.gltf', function (gl) {
      gl.scene.updateMatrixWorld(true);
      var mat4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
      gl.scene.traverse(function (o) {
        if (!o.isMesh) return;
        var mt = o.material; mt.metalness = 0; mt.side = THREE.DoubleSide; if (mt.map) mt.map.anisotropy = ANISO; mt.alphaTest = Math.max(mt.alphaTest || 0, .45);
        var im = new THREE.InstancedMesh(o.geometry, mt, spots.length);
        spots.forEach(function (sp, i) { q.setFromAxisAngle(up, sp[3]); mat4.compose(new THREE.Vector3(sp[0], -.05, sp[1]), q, new THREE.Vector3(sp[2], sp[2] * (.85 + (i % 3) * .12), sp[2])); im.setMatrixAt(i, mat4.multiply(o.matrixWorld)); });
        im.instanceMatrix.needsUpdate = true; im.castShadow = true; im.frustumCulled = false; S.add(im);
      });
    }, undefined, function () {
      var bushM = [0x5f6e3a, 0x6b7340, 0x55623a].map(function (cc) { return new THREE.MeshStandardMaterial({ color: cc, roughness: 1 }); }), bG = new THREE.SphereGeometry(1, 10, 8);
      spots.forEach(function (sp, bi) { for (var bk = 0; bk < 3; bk++) { var bm2 = new THREE.Mesh(bG, bushM[(bi + bk) % 3]); var bs = sp[2]; bm2.scale.set(bs * (1 - bk * .2), bs * .55, bs * (1 - bk * .2)); bm2.position.set(sp[0] + (bk - 1) * bs * .5, bs * .35, sp[1] + (bk % 2) * bs * .4); S.add(bm2); } });
    });
    // grass tufts and a few wildflowers around the group (instanced crossed cards: cheap)
    (function () {
      var c = document.createElement('canvas'); c.width = 128; c.height = 128; var g = c.getContext('2d');
      for (var i = 0; i < 46; i++) { var x0 = 14 + Math.random() * 100, lean = (Math.random() - .5) * 50; g.strokeStyle = 'hsl(' + (52 + Math.random() * 22) + ',' + (22 + Math.random() * 18) + '%,' + (42 + Math.random() * 24) + '%)';
        g.lineWidth = 1 + Math.random() * 1.4; g.beginPath(); g.moveTo(x0, 128); g.quadraticCurveTo(x0 + lean * .3, 70, x0 + lean, 20 + Math.random() * 50); g.stroke(); }
      if (Math.random() < 2) for (i = 0; i < 2; i++) { g.fillStyle = ['#f2e4a0', '#f0c46a'][i]; g.beginPath(); g.arc(40 + i * 40, 40 + Math.random() * 20, 3, 0, 6.3); g.fill(); }
      var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO;
      var a = new THREE.PlaneGeometry(.5, .3); a.translate(0, .15, 0); var b2 = a.clone(); b2.rotateY(Math.PI / 2);
      var geo = new THREE.BufferGeometry(), pa = [].concat(Array.from(a.attributes.position.array), Array.from(b2.attributes.position.array)), ua = [].concat(Array.from(a.attributes.uv.array), Array.from(b2.attributes.uv.array));
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pa, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(ua, 2)); geo.setIndex([0, 2, 1, 2, 3, 1, 4, 6, 5, 6, 7, 5]); geo.computeVertexNormals();
      var mt = new THREE.MeshStandardMaterial({ map: t, alphaTest: .5, side: THREE.DoubleSide, roughness: 1, metalness: 0 });
      var NT = 3600, im = new THREE.InstancedMesh(geo, mt, NT), m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), cc = new THREE.Color(), rr = rng(911), k = 0;
      var avoid = (cfg.people || []).map(function (p) { return p.pos; }).concat([[-.8, -.2], [1.4, .4], [-2.6, -1.8]]);
      while (k < NT) {
        var ang = rr() * 6.283, d = 1.5 + Math.sqrt(rr()) * 34, x = Math.sin(ang) * d, z = Math.cos(ang) * d - 2;
        if (avoid.some(function (p) { return Math.hypot(p[0] - x, p[1] - z) < 1.1; })) continue;
        var sc = .45 + rr() * .55; qq.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rr() * 3.14);
        m4.compose(new THREE.Vector3(x, 0, z), qq, new THREE.Vector3(sc, sc * (.8 + rr() * .6), sc)); im.setMatrixAt(k, m4);
        cc.setHSL(.15 + rr() * .06, .2 + rr() * .12, .62 + rr() * .18); im.setColorAt(k, cc); k++;
      }
      im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.frustumCulled = false; S.add(im); self.tufts = im;
    })();
    // the people
    this.people = {}; this.hitMeshes = [];
    var L = new THREE.GLTFLoader();
    cfg.people.forEach(function (p) {
      var P = self.people[p.id] = { cfg: p, g: new THREE.Group(), headY: 1.65 };
      P.g.position.set(p.pos[0], 0, p.pos[1]); P.g.rotation.y = (p.face || 0) * Math.PI / 180; S.add(P.g);
      var hit = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, 1.9, 10), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.y = .95; hit.userData.hit = { kind: 'person', id: p.id }; P.g.add(hit); self.hitMeshes.push(hit);
      P.label = h('div', 'hu-label', esc(p.name), st);
      L.load(DIR + 'lib/people/' + p.model + '.glb', function (g) {
        var m = g.scene; m.traverse(function (x) { if (x.isMesh) { x.castShadow = true; x.frustumCulled = false; [].concat(x.material).forEach(function (mm) { if (mm && 'metalness' in mm) mm.metalness = 0; if (mm && mm.map) mm.map.anisotropy = ANISO; }); } });
        P.g.add(m); P.mixer = new THREE.AnimationMixer(m); P.acts = {};
        g.animations.forEach(function (c) { P.acts[c.name] = P.mixer.clipAction(c); });
        var idle = P.acts.idle || P.acts[Object.keys(P.acts)[0]]; if (idle) { idle.play(); idle.time = Math.random() * 3; }
        if (cfg.flipModels) m.rotation.y = Math.PI; P.headY = /rosa|carmen/.test(p.id) ? 1.78 : 1.86;   // label just above the hat
      }, undefined, function () { var s = standIn(p); P.g.add(s); P.headY = s.userData.headY; });
      if (p.horse) {
        L.load(DIR + 'lib/m06/caballo-' + p.horse + '.glb', function (g) {
          var m = g.scene; m.traverse(function (x) { if (x.isMesh) { x.castShadow = true; [].concat(x.material).forEach(function (mm) { if (mm && 'metalness' in mm) mm.metalness = 0; }); } });
          m.position.set(p.pos[0] + 1.3, 0, p.pos[1] - .4); m.rotation.y = (p.face || 0) * Math.PI / 180 + Math.PI / 2; S.add(m);
          if (g.animations.length) { var mx = new THREE.AnimationMixer(m); mx.clipAction(g.animations[0]).play(); (self.mixers = self.mixers || []).push(mx); }
        }, undefined, function () {});
      }
    });
    // Martina on her blanket (2026-12-11: she was asleep on the grass right in front of the start view, under the speech panel and
    // the card tray, too small to notice). Now she naps on a folded blanket on top of a low pirca (a Chilean dry-stone wall), at eye level.
    // 2026-12-11 David: no wall (she clipped the stones) — Martina and her blanket lie on the ground.
    var cp = cfg.cat && cfg.cat.pos || [5, -1.2], wallTop = .03;
    var mBl = new THREE.Mesh(new THREE.BoxGeometry(1.1, .02, .78), new THREE.MeshStandardMaterial({ map: stripeTex(['#8e2d1e', '#d9a441', '#24344f', '#d9a441'], 12), roughness: 1, metalness: 0 }));
    mBl.position.set(cp[0], .012, cp[1]); mBl.rotation.y = .15; mBl.castShadow = mBl.receiveShadow = true; S.add(mBl);
    this.obstacles = [[cp[0], cp[1], .9]];
    var cat = this.cat = new Cat(DIR + 'lib/martina/martina-blender.glb'); cat.root.position.set(cp[0], wallTop, cp[1]); cat.root.rotation.y = -.5; S.add(cat.root);
    this.catLabel = h('div', 'hu-label hu-cat', 'Martina 💤', st);
    cat.meshes.forEach(function (m) { self.hitMeshes.push(m); });
    // HUD
    this.obj = h('div', 'hu-obj', '', st); this.prog = h('div', 'hu-prog', '', st);
    this.help = h('div', 'hu-help', '<kbd>W</kbd><kbd>S</kbd> walk · <kbd>A</kbd><kbd>D</kbd> turn · drag to look · click a person to hear them', st);
    this.panel = h('div', 'hu-panel', '', st);
    this.choose = h('div', 'hu-choose', '', st);
    this.tray = h('div', 'hu-tray', '', st);
    h('div', 'hu-tlab', '👇 Select the card that reflects what the characters are talking about', this.tray);
    this.cards = {};
    shuffle(cfg.cards).forEach(function (c) {
      var el = h('div', 'hu-c', '<img src="' + self.base + cfg.cardImg + c.id + '.jpg" alt="' + esc(c.label) + '"><span>' + esc(c.label) + '</span>', self.tray);
      el.dataset.id = c.id; self.cards[c.id] = el; self.dragCard(el, c);
    });
    // camera / player
    this.pos = new THREE.Vector3(0, 1.6, 5); this.yaw = 0; this.pitch = -.08; this.keys = {};
    this.controls(); this.resize(); window.addEventListener('resize', function () { self.resize(); });
    document.addEventListener('fullscreenchange', function () { setTimeout(function () { self.resize(); }, 60); });
    this.loadEl.remove(); this.clock = new THREE.Clock(); this.t = 0;
    this.refresh(); this.intro();
    var loop = function () { requestAnimationFrame(loop); self.frame(); }; loop();
  };

  Game.prototype.resize = function () {
    var w = this.st.clientWidth, hh = this.st.clientHeight; if (!w || !hh) return;
    this.r.setSize(w, hh, false); this.cam.aspect = w / hh; this.cam.updateProjectionMatrix();
  };

  Game.prototype.controls = function () {
    var self = this, st = this.st, cv = this.cv, down = null;
    st.addEventListener('keydown', function (e) {
      var k = e.key.toLowerCase(); if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].indexOf(k) >= 0) { self.keys[k] = true; e.preventDefault(); }
    });
    st.addEventListener('keyup', function (e) { self.keys[e.key.toLowerCase()] = false; });
    st.addEventListener('blur', function () { self.keys = {}; });
    cv.addEventListener('pointerdown', function (e) { ctx(); st.focus({ preventScroll: true }); down = { x: e.clientX, y: e.clientY, moved: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener('pointermove', function (e) {
      self.mouse = self.ndc(e.clientX, e.clientY);
      if (down) { var dx = e.clientX - down.x, dy = e.clientY - down.y; down.moved += Math.abs(dx) + Math.abs(dy); down.x = e.clientX; down.y = e.clientY;
        if (down.moved > 5) { self.yaw -= dx * .005; self.pitch = clamp(self.pitch - dy * .004, -.7, .5); } }
    });
    cv.addEventListener('pointerup', function () { var click = down && down.moved <= 5; down = null; if (click) self.act(self.pick(self.mouse)); });
    cv.addEventListener('pointerleave', function () { self.mouse = null; });
  };
  Game.prototype.ndc = function (cx, cy) { var b = this.cv.getBoundingClientRect(); return new THREE.Vector2((cx - b.left) / b.width * 2 - 1, -(cy - b.top) / b.height * 2 + 1); };
  Game.prototype.pick = function (m) {
    if (!m) return null; var rc = new THREE.Raycaster(); rc.setFromCamera(m, this.cam);
    var hit = rc.intersectObjects(this.hitMeshes, false)[0]; return hit ? hit.object.userData.hit : null;
  };

  // drag a picture card onto a person (or click the card, then click the person)
  Game.prototype.dragCard = function (el, c) {
    var self = this;
    el.addEventListener('pointerdown', function (e) {
      if (el.classList.contains('done') || self.state.round !== 1) return;
      e.preventDefault(); ctx();
      var ghost = null, sx = e.clientX, sy = e.clientY, moved = false;
      function mv(ev) {
        if (!moved && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 6) { moved = true; ghost = h('div', 'hu-ghost', '<img src="' + el.querySelector('img').src + '">', document.body); }
        if (ghost) { ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px'; var t = self.pick(self.ndc(ev.clientX, ev.clientY)); self.hover = t; }
      }
      function up(ev) {
        document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up);
        if (ghost) { ghost.remove(); var t = self.pick(self.ndc(ev.clientX, ev.clientY)); self.hover = null; if (t && t.kind === 'person') self.give(c.id, t.id); }
        else { var was = el.classList.contains('sel'); Object.keys(self.cards).forEach(function (k) { self.cards[k].classList.remove('sel'); }); self.sel = was ? null : c.id; if (!was) el.classList.add('sel');
          if (self.sel) self.say(null, '', '<span class="hu-pick">Now click the person who will go to <b lang="es">' + esc(c.label) + '</b>.</span>'); else self.say(null, '', ''); }
      }
      document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up);
    });
  };

  Game.prototype.act = function (t) {
    if (!t) return;
    if (t.kind === 'cat') { this.cat.pet(this.t); this.hearts(); this.play(this.cfg.cat.purr, true); return; }
    if (t.kind !== 'person') return;
    var P = this.people[t.id], p = P.cfg, s = this.state;
    if (s.round === 1 && this.sel) { this.give(this.sel, t.id); return; }
    if (s.round === 2 && !s.r2[t.id]) { this.ask(t.id); return; }
    // hear the plan (round 1) or, later, the second plan
    var line = s.round === 2 || s.round === 3 ? p.r2 : p.r1;
    this.talk(t.id, this.cfg.audioBase + line.clip);
    if (s.round === 1 && !s.heard[t.id]) { s.heard[t.id] = 1; this.save(); this.refresh(); }
    this.say(p.name, line.es, '<button class="hu-say" data-en>Show the English</button>', line.en);
  };

  Game.prototype.give = function (card, pid) {
    var s = this.state, P = this.people[pid], p = P.cfg, el = this.cards[card];
    this.sel = null; Object.keys(this.cards).forEach(function (k) { this.cards[k].classList.remove('sel'); }, this);
    if (s.matched[pid]) { this.say(p.name, '', '<span class="hu-en hint">' + esc(p.name) + ' already has a card. Try someone else.</span>'); return; }
    var k = 'r1:' + card; s.tries[k] = (s.tries[k] || 0) + 1;
    if (p.r1.card === card) {
      s.matched[pid] = card; if (s.tries[k] === 1) s.firstTry++; yes(); el.classList.add('done');
      this.talk(pid, this.cfg.audioBase + p.r1.clip);
      this.say(p.name, p.r1.es, '<span class="hu-en good">¡Sí! ' + esc(p.name) + ' will go there.</span>');
      this.save(); this.refresh();
      if (Object.keys(s.matched).length === this.cfg.people.length) { var self = this; setTimeout(function () { self.endRound(1); }, 2200); }
    } else {
      no(); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
      var msg = s.tries[k] >= 2 ? 'Martina\'s hint: click each person again and listen for the place after <i>al</i>, <i>a la</i> or <i>en</i>.' : 'Not ' + esc(p.name) + '. Listen to the plans again: who will go there?';
      this.say(p.name, '', '<span class="hu-en bad">' + msg + '</span>'); this.save();
    }
  };

  Game.prototype.ask = function (pid) {
    var self = this, P = this.people[pid], p = P.cfg, r2 = p.r2, s = this.state, k = 'r2:' + pid, wrong = 0;
    var opts = shuffle([r2.ok].concat(r2.wrong));
    this.choose.innerHTML = '<div class="k">' + esc(p.name) + ' · Dilo bien</div>'
      + '<div class="s">' + esc(r2.before) + '<span class="gap">___</span>' + esc(r2.after) + ' <span style="font-size:20px;color:#6b5d4a">(' + esc(r2.verb) + ')</span></div>'
      + '<div class="opts">' + opts.map(function (o) { return '<button>' + esc(o) + '</button>'; }).join('') + '</div><div class="fb"></div>'
      + (r2.who ? '<div class="hu-who-h">' + r2.who + '</div>' : '')
      + '<div class="row">' + (r2.who ? '<button class="whob">💡 Who is doing it?</button>' : '') + '<button class="info">' + (r2.verb === 'haber' ? '📖 See the future form of <b>' : '📖 See all the future forms of <b>') + esc(r2.verb) + '</b></button><button class="close">Close</button></div>'
      + '<div class="hu-forms">' + formsHTML(r2.verb) + '</div>';
    this.choose.classList.add('on');
    var fb = this.choose.querySelector('.fb'), forms = this.choose.querySelector('.hu-forms');
    this.choose.querySelector('.info').onclick = function () { forms.classList.toggle('on'); };
    var whoH = this.choose.querySelector('.hu-who-h'), whoB = this.choose.querySelector('.whob');
    if (whoB) whoB.onclick = function () { whoH.classList.toggle('on'); };
    this.choose.querySelector('.close').onclick = function () { self.choose.classList.remove('on'); };
    [].forEach.call(this.choose.querySelectorAll('.opts button'), function (b) {
      b.onclick = function () {
        if (b.classList.contains('no')) return;
        if (b.textContent === r2.ok) {
          yes(); s.r2[pid] = 1; if (!wrong) s.firstTry++; self.save();
          self.choose.querySelector('.gap').textContent = r2.ok; fb.className = 'fb ok'; fb.textContent = '¡Muy bien! Listen to ' + p.name + '.';
          self.talk(pid, self.cfg.audioBase + r2.clip);
          setTimeout(function () { self.choose.classList.remove('on'); self.say(p.name, r2.es, '<button class="hu-say" data-en>Show the English</button>', r2.en); self.refresh();
            if (Object.keys(s.r2).length === self.cfg.people.length) setTimeout(function () { self.endRound(2); }, 2600); }, 1300);
        } else {
          no(); wrong++; b.classList.add('no');
          if (whoH) whoH.classList.add('on');   // David 2026-12-11: after a wrong choice, show who is doing it (person + number)
          fb.className = 'fb'; fb.textContent = wrong >= 2 ? 'Martina\'s hint: look at the table of forms below.' : 'Not quite. Read who is doing it, then check the stem.';
          if (wrong >= 2) forms.classList.add('on');
        }
      };
    });
  };

  Game.prototype.talk = function (pid, clip) {
    var self = this, P = this.people[pid];
    if (this.au) { this.au.pause(); }
    var a = this.au = new Audio(this.base + clip); a.muted = muted; var pr = a.play(); if (pr && pr.catch) pr.catch(function () {});
    Object.keys(this.people).forEach(function (k) { self.setClip(self.people[k], 'idle'); });
    if (P) { this.setClip(P, 'talk'); a.onended = function () { self.setClip(P, 'idle'); }; }
  };
  Game.prototype.play = function (f, purr) { var a = new Audio(this.base + f); a.muted = muted; var pr = a.play(); if (pr && pr.catch) pr.catch(function () {}); };
  Game.prototype.setClip = function (P, name) {
    if (!P.acts) return; var a = P.acts[name] || P.acts.idle; if (!a || P.cur === a) return;
    a.reset(); a.play(); if (P.cur) P.cur.crossFadeTo(a, .3, false); else if (P.acts.idle && P.acts.idle !== a) P.acts.idle.crossFadeTo(a, .3, false); P.cur = a;
  };

  Game.prototype.say = function (who, es, extra, en) {
    var p = this.panel; if (!who && !es && !extra) { p.classList.remove('on'); return; }
    p.innerHTML = (who ? '<div class="hu-who">' + esc(who) + '</div>' : '') + (es ? '<div class="hu-es" lang="es">' + esc(es) + '</div>' : '') + '<div class="hu-en">' + (extra || '') + '</div>';
    p.classList.add('on');
    var b = p.querySelector('[data-en]'); if (b && en) b.onclick = function () { b.outerHTML = '<span>' + esc(en) + '</span>'; };
  };

  Game.prototype.refresh = function () {
    var s = this.state, n = this.cfg.people.length, self = this;
    if (s.round === 0) { this.obj.innerHTML = 'Welcome to the Maule countryside!'; this.prog.textContent = ''; }
    if (s.round === 1) { var heard = Object.keys(s.heard).length, m = Object.keys(s.matched).length;
      this.obj.innerHTML = heard < n && m < n ? '<b>Round 1 · ¿Quién lo dijo?</b> Click a person to hear their plan. Then <b>select the card that reflects what the characters are talking about</b> and give it to that person: drag it onto them, or click the card, then click the person.' : '<b>Round 1 · ¿Quién lo dijo?</b> <b>Select the card that reflects what the characters are talking about</b> and give it to that person: drag it onto them, or click the card, then click the person.';
      this.prog.textContent = 'Cards: ' + m + ' / ' + n; }
    if (s.round === 2) { this.obj.innerHTML = '<b>Round 2 · Dilo bien.</b> Click each person and choose the missing future form.'; this.prog.textContent = 'Plans: ' + Object.keys(s.r2).length + ' / ' + n; }
    if (s.round === 3) { this.obj.innerHTML = '<b>¡Terminaste!</b> Now scroll down to the closing round: <i>El cielo de Atacama</i>.'; this.prog.textContent = '✓ ' + n + ' / ' + n; }
    this.tray.style.display = s.round === 1 ? 'flex' : 'none';
    Object.keys(this.cards).forEach(function (k) { var done = Object.keys(s.matched).some(function (p) { return s.matched[p] === k; }); self.cards[k].classList.toggle('done', done); });
    Object.keys(this.people).forEach(function (id) {
      var P = self.people[id], c = s.matched[id], ok = s.round === 2 ? s.r2[id] : c;
      P.label.className = 'hu-label' + (ok ? ' ok' : '');
      P.label.innerHTML = esc(P.cfg.name) + (c ? '<img src="' + self.base + self.cfg.cardImg + c + '.jpg" alt="">' : '') + (s.round >= 2 && s.r2[id] ? ' ✓' : '');
    });
  };

  Game.prototype.card = function (html, btn, fn) {
    var self = this, c = h('div', 'hu-card', '<div class="in">' + html + '<button class="go">' + btn + '</button></div>', this.st);
    c.querySelector('.go').onclick = function () { c.remove(); if (fn) fn(); self.st.focus({ preventScroll: true }); };
  };
  Game.prototype.intro = function () {
    var self = this, s = this.state;
    if (s.round === 0) this.card('<h3>Los planes de los huasos</h3><p>You are on the plain of Rugendas\'s painting, in the Maule countryside of Chile, about 1836. '
      + 'Six people are resting with their horses. Each one has a plan for <b>mañana</b> (tomorrow).</p>'
      + '<p><kbd>W</kbd> <kbd>S</kbd> walk · <kbd>A</kbd> <kbd>D</kbd> turn · drag the mouse to look · <b>click</b> a person from anywhere.</p>'
      + '<p><b>Round 1:</b> click a person to hear their plan for tomorrow. Then <b>select the card that reflects what the characters are talking about</b> (the market, the river, the school…) and give it to that person: drag the card onto them, or click the card, then click the person.</p>', '¡Vamos!', function () { s.round = 1; self.save(); self.refresh(); });
    else if (s.round === 2 && !Object.keys(s.r2).length) this.card('<h3>Round 2 · Dilo bien</h3><p>Everyone has one more plan, but the verb is missing. Click each person and '
      + '<b>choose</b> the right future form. These verbs have a <b>short stem</b> (<i>tendr-, har-, saldr-…</i>).</p><p>Stuck? Open <b>📖 See all the future forms</b>.</p>', '¡Vamos!');
  };
  Game.prototype.endRound = function (n) {
    var self = this, s = this.state; this.celebrate();
    if (n === 1) {
      s.round = 2; this.save(); this.refresh(); this.say(null);
      this.card('<h3>¡Muy bien!</h3><p>You matched every plan to the right person. ¡Excelente!</p>', 'Round 2 →', function () { self.intro(); });
    } else {
      s.round = 3; this.save(); this.refresh();
      var list = this.cfg.people.map(function (p) { return '<li>' + esc(p.r1.es.replace(/^Me llamo [^.]+\.\s*/, p.name + ': ')) + '<br>' + esc(p.r2.es) + '</li>'; }).join('');
      this.card('<h3>¡Terminaste!</h3><p>The plans of the huasos, in the future:</p><ol>' + list + '</ol><p>Now scroll down to the closing round, <i>El cielo de Atacama</i>.</p>', 'Close');
      try { window.dispatchEvent(new CustomEvent('mw-game', { detail: { name: this.cfg.title, done: true, summary: 'Matched 6 plans and chose 6 future forms; ' + s.firstTry + ' of 12 on the first try' } })); } catch (e) {}
    }
  };
  Game.prototype.celebrate = function () {
    fanfare(); this.cat.celebrate(this.t);
    try { document.dispatchEvent(new CustomEvent('martina:celebrate')); } catch (e) {}
    for (var i = 0; i < 70; i++) {
      var c = h('div', 'hu-conf', null, this.st); c.style.left = Math.random() * 100 + '%'; c.style.background = ['#a5482b', '#e0b552', '#2f6f73', '#2A9D5C', '#7a2e1c'][i % 5];
      c.animate([{ transform: 'translateY(0) rotate(0)' }, { transform: 'translateY(' + (this.st.clientHeight + 30) + 'px) rotate(' + (360 + Math.random() * 360) + 'deg)' }], { duration: 1800 + Math.random() * 1400, delay: Math.random() * 500, easing: 'ease-in' }).onfinish = function () { this.effect.target.remove(); };
    }
  };
  Game.prototype.hearts = function () {
    var v = this.cat.root.position.clone().setY(this.cat.root.position.y + .5).project(this.cam), b = this.st;
    for (var i = 0; i < 4; i++) { var e = h('div', 'hu-hearts', '♥', b); e.style.left = ((v.x + 1) / 2 * b.clientWidth + (i - 1.5) * 18) + 'px'; e.style.top = ((1 - v.y) / 2 * b.clientHeight) + 'px'; e.style.animationDelay = i * .15 + 's'; setTimeout(function (x) { x.remove(); }.bind(null, e), 2200); }
  };

  Game.prototype.frame = function () {
    var dt = Math.min(this.clock.getDelta(), .05), K = this.keys; this.t += dt;
    var turn = (K.a || K.arrowleft ? 1 : 0) - (K.d || K.arrowright ? 1 : 0), go = (K.w || K.arrowup ? 1 : 0) - (K.s || K.arrowdown ? 1 : 0);
    this.yaw += turn * 1.6 * dt;
    if (go) { var nx = this.pos.x - Math.sin(this.yaw) * go * 2.6 * dt, nz = this.pos.z - Math.cos(this.yaw) * go * 2.6 * dt;
      var self = this, blocked = Object.keys(this.people).some(function (k) { var g = self.people[k].g.position; return Math.hypot(g.x - nx, g.z - nz) < .55; })
        || (this.obstacles || []).some(function (o) { return Math.abs(o[0] - nx) < o[2] && Math.abs(o[1] - nz) < .45; });
      if (!blocked) { this.pos.x = clamp(nx, -18, 18); this.pos.z = clamp(nz, -20, 14); } }
    this.cam.position.copy(this.pos); this.cam.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    var self2 = this;
    Object.keys(this.people).forEach(function (k) { var P = self2.people[k]; if (P.mixer) P.mixer.update(dt); });
    (this.mixers || []).forEach(function (m) { m.update(dt); });
    this.cat.update(dt, this.t);
    var hv = this.hover || this.pick(this.mouse);
    this.cv.classList.toggle('hot', !!hv);
    var w = this.st.clientWidth, hh = this.st.clientHeight;
    Object.keys(this.people).forEach(function (k) {
      var P = self2.people[k], v = P.g.position.clone().setY(P.headY + .25).project(self2.cam), L = P.label;
      if (v.z > 1 || Math.abs(v.x) > 1.2) { L.style.display = 'none'; return; }
      L.style.display = ''; L.style.left = ((v.x + 1) / 2 * w) + 'px'; L.style.top = ((1 - v.y) / 2 * hh) + 'px';
      L.classList.toggle('hover', !!(hv && hv.kind === 'person' && hv.id === k));
    });
    if (this.catLabel) { var cv2 = this.cat.root.position.clone().setY(this.cat.root.position.y + .62).project(this.cam), CL = this.catLabel;
      if (cv2.z > 1 || Math.abs(cv2.x) > 1.2) CL.style.display = 'none'; else { CL.style.display = ''; CL.style.left = ((cv2.x + 1) / 2 * w) + 'px'; CL.style.top = ((1 - cv2.y) / 2 * hh) + 'px';
        CL.textContent = this.cat.goal === 'sleep' ? 'Martina 💤' : 'Martina'; CL.classList.toggle('hover', !!(hv && hv.kind === 'cat')); } }
    // quality fallback: if a slow laptop stays under ~40 frames a second, drop to standard resolution, smaller shadows, no tufts
    this.fpsN = (this.fpsN || 0) + 1; this.fpsT = (this.fpsT || 0) + dt;
    if (this.fpsT > 4) { var fps = this.fpsN / this.fpsT; this.fps = fps; this.fpsN = this.fpsT = 0;
      if (fps < 40 && !this.lowQ) { this.lowQ = true; this.r.setPixelRatio(1); if (this.tufts) this.tufts.visible = false; if (this.sun) { this.sun.shadow.mapSize.set(1024, 1024); if (this.sun.shadow.map) { this.sun.shadow.map.dispose(); this.sun.shadow.map = null; } } this.resize && this.resize(); } }
    this.r.render(this.S, this.cam);
  };

  // three.js + the loader, once per page
  var waiting = null;
  function script(src) { return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
  function load(cb) {
    if (THREE && THREE.GLTFLoader) { cb(true); return; }
    if (waiting) { waiting.push(cb); return; } waiting = [cb];
    var p = window.THREE ? Promise.resolve() : script(DIR + 'lib/three.min.js');
    p.then(function () { THREE = window.THREE; return THREE.GLTFLoader ? null : script(DIR + 'lib/gltf-loader.js'); })
      .then(function () { var w = waiting; waiting = null; w.forEach(function (f) { f(!!(THREE && THREE.GLTFLoader)); }); })
      .catch(function () { var w = waiting; waiting = null; w.forEach(function (f) { f(false); }); });
  }
  function init() {
    [].forEach.call(document.querySelectorAll('.huasos'), function (el) {
      if (el._hu) return;
      var base = el.getAttribute('data-base') || (DIR + 's2/'); if (!/\/$/.test(base)) base += '/';
      el._hu = new Game(el, el.getAttribute('data-cfg') || 'm06/huasos-m06.json', base);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
