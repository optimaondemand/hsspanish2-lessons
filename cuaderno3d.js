/* cuaderno3d.js · "Sé el guía del museo" (Spanish 2 S2, Módulo 9, Lesson 9.07: the review game). Rebuilt 2026-12-11.
   David rejected the first 3D version (sorting cards by module: "no student can remember which module taught dijo"; "it doesn't
   teach anything") and chose "Be the museum guide". The museum stays: the eight module paintings, the lamps, the music, Martina and
   the curtained easel with "Mi historia". Now a visitor (a 3D Rocketbox figure) waits at every painting. The student clicks a painting:
     TEACH    Lucas, the real Lucas on a talking video (animated from his portrait, voice Marcos), gives the one rule for that painting
              with a worked example from it; captions + replay. The 3D Lucas walks over, points at the painting, talks while the video plays.
     PRACTICE the visitor asks 2 or 3 questions (spoken, in a voice of the painting's country). The student answers by building the
              sentence from word tiles (click or drag; extra tiles are traps) or by choosing the form. Answers describe the real painting.
     EXPLAIN  every answer, right or wrong, gets one line of why; "📖 See all the forms" opens by itself after a 2nd miss; Lucas nods.
   A guided painting comes alive (light, movement, shimmer) and gets a seal; Lucas claps. When all eight are guided, the curtain opens
   on Mi historia, the visitors applaud and Martina celebrates.
   Content: s2/m09/cuaderno-m09.json ("stations", built by ~/fourday/cuaderno/build/guide907.py via build_m09.py).
   Video: s2/m09/video/lucas/. Audio: s2/audio/juego/m09-guia-*.mp3. People: lib/people (lucas.glb, m06-*.glb; Rocketbox, MIT).
   Without WebGL the same stations run flat (Cuaderno3D.flat), and cuaderno-m09.js keeps the old 2D game only if this file fails.
   Controls: W/S or ↑/↓ walk, A/D or ←/→ turn, drag to look, click from any distance, Shift = faster.
   Textures: Poly Haven (CC0): plank_flooring_02, beige_wall_001 (lib/comedor/tex). Martina: lib/martina. Music: original, ElevenLabs.
   Finale: the curtain opens, the visitors applaud, Martina celebrates, the 3D Lucas claps; a text "¡Bravo, guía!" in the panel.
   Events: 'martina:celebrate' (document) at each guided painting and at the end; 'mw-game' (window) once at the end.
   Progress: localStorage 'cuaderno3d-guide:' + cfg.id. Debug: ?ccdebug -> window.__cc3 (debugStation(mod) answers a station). */
(function () {
  'use strict';
  var SRC = (document.currentScript && document.currentScript.src) || '';
  var DIR = SRC ? SRC.replace(/[^\/]*$/, '') : '../../';
  var THREE;
  var EYE = 1.62, SPEED = 3.2, MUTE_KEY = 'cc3-muted', MUS_KEY = 'cc3-music';
  var RW = 13, RD = 7, RH = 5.2;                       // room half-width (x), half-depth (z), height

  var CSS = [
    '.k3{font-family:"Segoe UI",Lato,Arial,sans-serif;color:#3b2a1a;border:2px solid #8a6a43;border-radius:6px;background:#f6eedb;margin:18px 0;overflow:hidden;user-select:none}',
    '.k3-head{display:flex;align-items:center;gap:10px;padding:8px 14px;background:linear-gradient(#fbf5e4,#efe2c2);border-bottom:2px solid #8a6a43;flex-wrap:wrap}',
    '.k3-title{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:26px;color:#7a2e1c;line-height:1.05;font-weight:bold}',
    '.k3-title small{display:block;font-family:"Segoe UI",Arial,sans-serif;font-weight:600;font-size:13px;color:#6b5d4a;letter-spacing:.04em}',
    '.k3-head .sp{flex:1}.k3-head button{font:600 14px "Segoe UI",Arial;background:#fffaf0;border:1px solid #b9a37c;border-radius:999px;padding:5px 12px;cursor:pointer;color:#3b2a1a}',
    '.k3-stage{position:relative;aspect-ratio:16/9;min-height:440px;background:#3b2f25;outline:none}',
    '.k3-stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:grab}',
    '.k3-stage:fullscreen{aspect-ratio:auto}',
    '.k3-prog{position:absolute;left:12px;top:10px;background:rgba(40,28,18,.78);color:#fff;border-radius:10px;padding:6px 12px;pointer-events:none;font-size:13px}',
    '.k3-prog b{display:block;font:800 22px "Segoe UI",Arial}',
    '.k3-keys{position:absolute;left:12px;bottom:10px;background:rgba(255,250,240,.88);border-radius:8px;padding:4px 10px;font-size:12.5px;pointer-events:none}',
    '.k3-keys kbd{font:700 11px "Segoe UI";border:1px solid #9a8a6a;border-bottom-width:2px;border-radius:4px;padding:0 4px;background:#fff}',
    '.k3-near{position:absolute;left:50%;top:12px;transform:translateX(-50%);background:rgba(255,250,240,.95);border:2px solid #e2c27a;border-radius:10px;padding:6px 14px;font:600 15px "Segoe UI";display:none;pointer-events:none;text-align:center;max-width:70%}',
    '.k3-hand{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);background:#fffdf7;border:1px solid #d9c9a6;border-radius:6px;padding:8px 16px 10px;box-shadow:3px 5px 0 rgba(0,0,0,.3);display:none;max-width:62%;text-align:center}',
    '.k3-hand small{display:block;font:700 11.5px "Segoe UI";letter-spacing:.1em;text-transform:uppercase;color:#a5482b;margin-bottom:2px}',
    '.k3-hand .t{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:23px;line-height:1.3}',
    '.k3-hand .v,.k3-s .v{background:#fff3cf;border-bottom:2px solid #b27a12;padding:0 3px;font-weight:bold}',
    '.k3-toast{position:absolute;left:50%;top:22%;transform:translateX(-50%);background:#fffaf0;border:2px solid #e2c27a;border-radius:12px;padding:10px 18px;font-size:18px;font-weight:bold;box-shadow:0 4px 14px rgba(0,0,0,.25);display:none;max-width:70%;text-align:center}',
    '.k3-panel{position:absolute;right:12px;top:12px;bottom:12px;width:min(420px,46%);overflow:auto;background:#fbf6ea;border:1px solid #d9c9a6;border-top:5px solid #2f6f73;border-radius:8px;padding:12px 14px;box-shadow:0 6px 18px rgba(0,0,0,.3);display:none}',
    '.k3-panel.on{display:block}',
    '.k3-kick{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#a5482b;font-weight:bold}',
    '.k3-h{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:24px;margin:2px 0 6px}',
    '.k3-s{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:22px;line-height:1.45;background:#fffdf7;border:1px solid #d9c9a6;border-radius:4px;padding:8px 10px;margin:4px 0 10px}',
    '.k3-q{font-weight:bold;margin:4px 0 8px;font-size:17px}',
    '.k3-opts{display:flex;flex-wrap:wrap;gap:8px}',
    '.k3-opts button,.k3-btn{font:inherit;font-size:18px;background:#fff;border:1px solid #d9c9a6;border-bottom:3px solid #c9b58a;border-radius:8px;padding:7px 15px;cursor:pointer;color:#3b2a1a}',
    '.k3-opts button:hover{border-color:#2f6f73}.k3-opts button.no{background:#fbe9e4;border-color:#c0392b;text-decoration:line-through}',
    '.k3-btn.main{background:#2f6f73;color:#fff;border-color:#245a5d;font-weight:bold}',
    '.k3-ahora{background:#fff8e6;border:2px solid #e0b64a;border-radius:10px;padding:8px 12px;margin:8px 0;font-size:17px;line-height:1.4;color:#3a2e12;transition:box-shadow .4s}',
    '.k3-ahora.on{box-shadow:0 0 0 4px rgba(224,182,74,.45)}',
    '@keyframes k3pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}',
    '.k3-btn.k3-pulse{animation:k3pulse 1.1s ease-in-out 4}',
    '.k3-fb{min-height:24px;font-size:16.5px;margin:8px 0 4px}.k3-fb.ok{color:#1d6b3a;font-weight:bold}',
    '.k3-formsbtn{font:inherit;font-size:14.5px;background:#eef5f4;border:1px solid #2f6f73;color:#2f6f73;border-radius:999px;padding:4px 12px;cursor:pointer;margin-top:6px}',
    '.k3-forms{display:none;margin-top:8px;background:#fffaf0;border:1px solid #d9c9a6;border-left:6px solid #2f6f73;border-radius:6px;padding:8px 12px}',
    '.k3-forms.show{display:block}.k3-forms h4{font-family:Garamond,Georgia,serif;font-size:19px;margin:0 0 6px}',
    '.k3-forms table{border-collapse:collapse;font-size:17px;background:#fff}.k3-forms td{padding:3px 10px;border-bottom:1px solid #eadfc4}',
    '.k3-forms td:first-child{color:#6b5d4a;font-size:14.5px}.k3-forms td b{color:#a5482b}.k3-forms p{margin:6px 0 0;font-size:14.5px}',
    '.k3-mine{font-family:Garamond,Georgia,serif;font-size:19px;line-height:1.55;white-space:pre-wrap;background:#fff;border:1px solid #eadfc4;padding:10px 14px;margin-top:8px}',
    '.k3-card{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(30,25,20,.55);z-index:5}',
    '.k3-card .in{width:min(720px,90%);max-height:92%;overflow:auto;background:#fbf6ea;border:2px solid #8a6a43;border-radius:10px;padding:16px 22px;box-shadow:0 10px 30px rgba(0,0,0,.4)}',
    '.k3-card h3{font-family:Garamond,Georgia,serif;font-size:28px;margin:0 0 6px;color:#7a2e1c}.k3-card p,.k3-card li{font-size:15.5px;line-height:1.5;margin:4px 0}',
    '.k3-card ul{padding-left:18px;margin:6px 0}',
    '.k3-credit{font-size:11.5px;color:#6b5d4a;font-style:italic;padding:5px 12px;border-top:1px solid #d9c9a6;background:#f6eedb}',
    '.k3-panel{width:min(440px,44%)}',
    '.k3-vid{position:relative;border:9px solid #b8892e;border-image:linear-gradient(135deg,#f6dd92,#9a6a1e 30%,#f3d58a 55%,#8a5a16 80%,#e9c870) 1;box-shadow:inset 0 0 0 2px #4a2e10,0 4px 12px rgba(0,0,0,.35);background:#1a120c;margin:4px 0 0}',
    '.k3-vid video{display:block;width:100%;aspect-ratio:860/480;background:#1a120c}',
    '.k3-cap{font-size:15px;line-height:1.4;background:#2b1d12;color:#fff;padding:6px 10px;margin:0 0 4px}',
    '.k3-vbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:4px 0 8px;font-size:13px;color:#6b5d4a}',
    '.k3-vbar button,.k3-say{font:600 13.5px "Segoe UI",Arial;background:#fffaf0;border:1px solid #b9a37c;border-radius:999px;padding:3px 11px;cursor:pointer;color:#3b2a1a}',
    '.k3-rule{background:#eef5f4;border-left:6px solid #2f6f73;border-radius:6px;padding:8px 12px;font-size:16px;line-height:1.45;margin:6px 0}',
    '.k3-ex{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:22px;margin-top:6px;color:#2b1d12}.k3-exen{font-size:14.5px;color:#6b5d4a;font-style:italic}',
    '.k3-visit{background:#fff;border:1px solid #d9c9a6;border-left:6px solid #a5482b;border-radius:8px;padding:8px 12px;margin:6px 0}',
    '.k3-visit .who{font:700 12px "Segoe UI";letter-spacing:.1em;text-transform:uppercase;color:#a5482b}',
    '.k3-visit .qq{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:23px;line-height:1.3}.k3-visit .en{font-size:14px;color:#6b5d4a}',
    '.k3-inst{font-size:14.5px;color:#3b2a1a;margin:8px 0 2px}',
    '.k3-ans{min-height:50px;border:2px dashed #b9a37c;border-radius:8px;background:#fffdf7;padding:6px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0}',
    '.k3-ans:empty::before{content:"Your answer goes here";color:#a89a80;font-size:14px;padding-left:4px}',
    '.k3-ans.ok{border-style:solid;border-color:#2A9D5C;background:#eef8f0}',
    '.k3-bank{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0;min-height:40px}',
    '.k3-tile{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:21px;background:#fff;border:1px solid #c9b58a;border-bottom:3px solid #b09a6c;border-radius:6px;padding:2px 11px;cursor:grab;color:#2b1d12}',
    '.k3-tile:hover{border-color:#2f6f73}.k3-tile.drag{opacity:.35}.k3-ans .k3-tile{background:#fff8e6}',
    '.k3-frame{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:22px;background:#fffdf7;border:1px solid #d9c9a6;border-radius:6px;padding:6px 10px;margin:6px 0}',
    '.k3-frame .gap{display:inline-block;min-width:80px;border-bottom:2px solid #b27a12;text-align:center;color:#7a3b05;font-weight:bold}',
    '.k3-why{font-size:15.5px;line-height:1.45;margin:8px 0;padding:7px 11px;border-radius:6px}',
    '.k3-why.ok{background:#eef8f0;color:#1d4d2c;border-left:5px solid #2A9D5C}.k3-why.no{background:#fbefe9;color:#7a2e1c;border-left:5px solid #c0392b}',
    '.k3-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:6px}',
    '.k3-steps{font-size:12.5px;color:#6b5d4a;margin-bottom:2px}.k3-steps b{color:#2f6f73}',
    '.k3-steps3{background:#fbf6ea;border:1px solid #e0cc9c;border-radius:8px;padding:8px 12px;margin:8px 0;font-size:15px;line-height:1.45}.k3-steps3 .st{margin:4px 0}.k3-steps3 .st.y{color:#1d5e20}.k3-steps3 .mk{font-weight:bold}',
    '.k3-steps3 .parts{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 2px 26px}.k3-steps3 .parts span{font-size:13.5px;border-radius:999px;padding:1px 9px;border:1px solid #d8c69a;background:#fff}.k3-steps3 .parts .y{color:#1d5e20;border-color:#7fb07f;background:#e6f2e6}',
    '.k3-steps3 .next{margin-top:6px;font-weight:bold;color:#8a3b22}.k3-score{font-weight:600;color:#2f6f73}',
    '.k3-tw{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;align-items:start}',
    '.k3-rep{background:#f2f7f6;border:1px solid #b9d3d0;border-left:6px solid #2f6f73;border-radius:6px;padding:6px 12px;margin:6px 0;font-size:14.5px;line-height:1.4;color:#1f2d2c}',
    '.k3-rep .rh{font-weight:bold;color:#2f6f73;margin:2px 0 4px}.k3-rep summary{cursor:pointer;font-weight:bold;color:#2f6f73}.k3-rep ul{margin:2px 0 6px;padding-left:18px}.k3-rep li{margin:2px 0}',
    '.k3-rep{overflow-x:auto}.k3-rep table{border-collapse:collapse;margin:4px 0 4px;font-size:13px}.k3-rep th,.k3-rep td{border:1px solid #c9dcda;padding:2px 5px;text-align:left;white-space:nowrap}.k3-rep th{background:#e2efed;color:#244d4f}.k3-rep td.f{font-weight:600;color:#1a2340}',
    '.k3-rep .rex>div{margin:4px 0}.k3-rep .rex .es b{color:#a5482b}.k3-rep .rex .en{color:#5a4c38;font-size:13.5px}',
    '.k3-mv{max-width:340px;margin:6px 0 8px;border:5px solid #b8892e;border-image:linear-gradient(135deg,#f6dd92,#9a6a1e 30%,#f3d58a 55%,#8a5a16 80%,#e9c870) 1;background:#1a120c}.k3-mv video{display:block;width:100%;height:auto}.k3-mv .c{background:#2b1d12;color:#f3e7cf;font-size:13px;padding:3px 8px}',
    '.k3-sub{font-size:14.5px;color:#5a4c38;margin:0 0 4px}.k3-sub .k3-pt{font-weight:bold;color:#3b2a1a}',
    '.k3-capen{color:#e9dcc2;font-size:14px;margin-top:2px}.k3-capah{color:#ffe2a0;margin-top:4px}',
    '.k3-ctx{background:#f7f1e3;border:1px solid #c9b48a;border-left:6px solid #b8892e;border-radius:6px;padding:4px 10px;margin:6px 0;font-size:15px}',
    '.k3-ctx summary{cursor:pointer;font-weight:bold;color:#7a4a12;padding:2px 0}',
    '.k3-ctxg{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:4px 0 2px;line-height:1.4}.k3-ctxg .es{color:#2b1d12;font-weight:600}.k3-ctxg .en{color:#5a4c38;border-left:1px solid #d9c9a6;padding-left:10px}',
    '.k3-recap{font-family:Garamond,Georgia,serif;font-size:19px;line-height:1.5;margin:6px 0;padding-left:18px}',
    '.k3-flatgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:12px;background:#3b2f25}',
    '.k3-flatgrid button{position:relative;background:#f6eedb;border:6px solid #b8892e;border-radius:3px;padding:0;cursor:pointer;text-align:center;font:600 13px "Segoe UI";color:#3b2a1a}',
    '.k3-flatgrid img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover}.k3-flatgrid span{display:block;padding:4px}',
    '.k3-flatgrid .seal{position:absolute;right:-8px;top:-8px;background:#2A9D5C;color:#fff;border-radius:50%;width:30px;height:30px;line-height:30px;font-size:18px}',
    '.k3-flatstage{position:relative}.k3-flatstage .k3-panel{position:static;width:auto;max-height:none;margin:12px;display:none}.k3-flatstage .k3-panel.on{display:block}',
    '.k3-flatstage .k3-prog,.k3-flatstage .k3-toast{position:static;transform:none;margin:8px 12px;display:inline-block}',
    '.k3-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:600 18px "Segoe UI";color:#fff;background:#4a3a2c;z-index:6}'
  ].join('');

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  // David 2026-12-11: Lucas speaks a little fast: every Lucas video and line plays at 0.9, pitch kept
  var LUCAS_RATE = .9;
  function slow(m, r) { try { m.preservesPitch = m.webkitPreservesPitch = m.mozPreservesPitch = true; m.defaultPlaybackRate = m.playbackRate = r || LUCAS_RATE; } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function cardHTML(text, form) {
    var m = text.match(/^(.*)\[(.+?)\](.*)$/); if (!m) return esc(text);
    return esc(m[1]) + '<span class="v">' + esc(form || m[2]) + '</span>' + esc(m[3]);
  }
  function plain(text, form) { var m = text.match(/^(.*)\[(.+?)\](.*)$/); return m ? m[1] + (form || m[2]) + m[3] : text; }
  function wrapLines(ctx, text, maxW) {
    var words = text.split(/\s+/), lines = [], cur = '';
    words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur); return lines;
  }

  /* ------------------------------------------------------------------ Martina (3D), adapted from chimborazo3d.js */
  var CAT_SCALE = .42, CAT_CLIP_SPEED = .242;
  function Cat(url) {
    var self = this, root = this.root = new THREE.Group();
    var hit = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), new THREE.MeshBasicMaterial({ visible: false }));
    hit.scale.set(.25, .25, .32); hit.position.set(0, .18, 0); hit.userData.hit = { kind: 'cat' }; root.add(hit); this.meshes = [hit];
    this.party = 0; this.dance = 0; this.cur = null;
    new THREE.GLTFLoader().load(url, function (g) {
      var m = self.model = g.scene; m.scale.setScalar(CAT_SCALE);
      m.traverse(function (x) {
        if (x.isMesh) { x.frustumCulled = false; x.castShadow = true; if (x.material) x.material.metalness = 0; }
        if (x.isBone && x.name.replace(/[^A-Za-z]/g, '') === 'head') self.headBone = x;
      });
      root.add(m);
      self.mixer = new THREE.AnimationMixer(m); self.acts = {};
      g.animations.forEach(function (c) { self.acts[c.name] = self.mixer.clipAction(c); });
      if (self.headBone) {   // Módulo 9: her explorer's pith helmet
        var hat = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: 0xd8c79a, roughness: .9, metalness: 0 });
        var dome = new THREE.Mesh(new THREE.SphereGeometry(.22, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat);
        var brim = new THREE.Mesh(new THREE.CylinderGeometry(.34, .36, .03, 24), mat);
        var band = new THREE.Mesh(new THREE.CylinderGeometry(.225, .225, .05, 24), new THREE.MeshStandardMaterial({ color: 0x6b4a2a, roughness: .9 }));
        band.position.y = .02; hat.add(dome); hat.add(brim); hat.add(band);
        hat.scale.setScalar(1 / CAT_SCALE * .55); hat.position.set(0, .28 / CAT_SCALE * .55, .02);
        self.headBone.add(hat);
      }
      self.ready = true;
    });
  }
  Cat.prototype.play = function (name) {
    var A = this.acts; if (!A || !A[name] || name === this.cur) return;
    var a = A[name], prev = this.cur ? A[this.cur] : null; a.reset(); a.setLoop(THREE.LoopRepeat); a.play();
    if (prev) prev.crossFadeTo(a, .3, false); this.cur = name;
  };
  Cat.prototype.faceTo = function (x, z, dt, rate) {
    var r = this.root, want = Math.atan2(x - r.position.x, z - r.position.z), d = want - r.rotation.y;
    while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; r.rotation.y += d * Math.min(1, dt * rate);
  };
  Cat.prototype.update = function (dt, t, G) {
    if (!this.ready) return;
    var r = this.root, cam = G.cam.position;
    if (this.dance) {
      var e = t - this.dance, cyc = e % 4.2;
      this.play('celebrate'); r.position.y = Math.abs(Math.sin(e * 3.4)) * .22;
      if (cyc < 1.1) r.rotation.y += dt * Math.PI * 2 / 1.1; else this.faceTo(cam.x, cam.z, dt, 4);
    } else if (this.party && t - this.party < 2.6) {
      this.play('celebrate'); this.faceTo(cam.x, cam.z, dt, 6); r.position.y = 0;
    } else {
      this.party = 0; r.position.y = 0;
      var tg = G.catTarget(), dx = tg.x - r.position.x, dz = tg.z - r.position.z, d = Math.hypot(dx, dz);
      if (d > 12) { r.position.set(tg.x, 0, tg.z); d = 0; }
      if (d > .7) {
        var speed = clamp(d * 1.6, .8, 5);
        this.faceTo(tg.x, tg.z, dt, 7);
        var sp = Math.min(d, speed * dt); r.position.x += dx / d * sp; r.position.z += dz / d * sp;
        this.play('walk'); if (this.acts.walk) this.acts.walk.setEffectiveTimeScale(Math.min(5, speed / (CAT_CLIP_SPEED * CAT_SCALE) * .35));
      } else { this.play('sit'); this.faceTo(cam.x, cam.z, dt, 3); }
    }
    this.mixer.update(dt);
  };

  /* ------------------------------------------------------------------ the painting shader: still, then "alive" */
  var PAINT_VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }';
  var PAINT_FS = [
    'uniform sampler2D map; uniform float uAlive; uniform float uTime; uniform float uLight; varying vec2 vUv;',
    'void main(){',
    '  vec2 uv = vUv;',
    '  float a = uAlive;',
    '  uv.x += a * 0.006 * sin(uv.y * 9.0 + uTime * 1.3);',
    '  uv.y += a * 0.005 * sin(uv.x * 7.0 + uTime * 1.1);',
    '  uv = (uv - 0.5) * (1.0 - a * 0.025 * (0.5 + 0.5 * sin(uTime * 0.6))) + 0.5;',
    '  vec3 c = texture2D(map, uv).rgb;',
    '  c = pow(c, vec3(2.2));',
    '  float shimmer = a * 0.10 * (0.5 + 0.5 * sin(uTime * 2.0 + uv.x * 6.0 - uv.y * 4.0));',
    '  float vig = 1.0 - 0.35 * length(vUv - 0.5);',
    '  float pool = exp(-pow((1.0 - vUv.y) * 1.25, 2.0)) * exp(-pow((vUv.x - 0.5) * 1.5, 2.0));',
    '  c *= mix(vec3(1.0), vec3(1.10, 1.04, 0.94), pool) * (0.86 + 0.26 * pool);',
    '  c *= uLight * vig * (1.0 + a * 0.25) + shimmer;',
    '  gl_FragColor = vec4(pow(c, vec3(1.0/2.2)), 1.0);',
    '}'
  ].join('\n');

  /* ------------------------------------------------------------------ the game */
  function Game(root, cfgPath, pageBase, fail, flat) {
    this.root = root; this.base = pageBase; this.fail = fail; this.flat = !!flat; var self = this;
    root.classList.add('k3'); root.innerHTML = '';
    if (!document.getElementById('k3-css')) { var st = el('style'); st.id = 'k3-css'; st.textContent = CSS; document.head.appendChild(st); }
    this.audio = new Audio(); this.muted = false; this.musicOn = true;
    try { this.muted = localStorage.getItem(MUTE_KEY) === '1'; this.musicOn = localStorage.getItem(MUS_KEY) !== '0'; } catch (e) {}
    fetch(pageBase + cfgPath).then(function (r) { if (!r.ok) throw new Error('cfg'); return r.json(); })
      .then(function (c) { if (!c.stations) throw new Error('no stations'); c.pages = c.stations; self.cfg = c; if (self.flat) self.buildFlat(); else self.build(); })
      .catch(function (e) { if (window.console) console.error('cuaderno3d', e); if (fail) fail(); });
  }
  var G = Game.prototype;

  G.key = function () { return 'cuaderno3d-guide:' + (this.cfg.id || 'x'); };
  G.load = function () { try { var s = JSON.parse(localStorage.getItem(this.key()) || 'null'); if (s && s.done) return s; } catch (e) {} return null; };
  G.save = function () { try { localStorage.setItem(this.key(), JSON.stringify(this.st)); } catch (e) {} };
  G.fresh = function () { return { done: {}, first: 0, asked: 0, finished: false, reported: false, started: false, welcomed: false }; };
  G.station = function (mod) { return this.cfg.stations.filter(function (s) { return s.mod === mod; })[0]; };
  G.countDone = function () { return Object.keys(this.st.done).length; };
  G.totalQs = function () { return this.cfg.stations.reduce(function (n, s) { return n + s.qs.length; }, 0); };
  G.short = function (s) { return (s.painting.split(', ')[1] || s.painting).replace(/\s*\(.*\)$/, ''); };

  G.build = function () {
    var self = this, c = this.cfg, r = this.root;
    this.header('the museum of the semester');
    var stg = this.stage = el('div', 'k3-stage'); stg.tabIndex = 0; r.appendChild(stg);
    r.appendChild(el('div', 'k3-credit', c.credit + ' ' + (c.guideCredit || '') + ' Floor and walls: Poly Haven textures (CC0). Martina: the course’s 3D model. ' +
      'Music and the painting shimmer: original, generated with ElevenLabs for this course.'));
    var ld = el('div', 'k3-load', 'Opening the museum…'); stg.appendChild(ld); this.loading = ld;

    var R = this.R = new THREE.WebGLRenderer({ antialias: true });
    this.pr = Math.min(2, Math.max(window.devicePixelRatio || 1, 1.5)); R.setPixelRatio(this.pr);   // sharp: at least 1.5, up to 2 (lowered below if too slow)
    R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.1;
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    stg.appendChild(R.domElement); this.cv = R.domElement;
    var S = this.S = new THREE.Scene(); S.background = new THREE.Color('#2a2018');
    this.cam = new THREE.PerspectiveCamera(64, 16 / 9, .05, 80);
    S.add(new THREE.HemisphereLight(0xfff6e6, 0x8a6e52, 1.25)); S.add(new THREE.AmbientLight(0xffffff, .45));
    [-8, 0, 8].forEach(function (x) { var pl = new THREE.PointLight(0xffe2b8, 9, 16, 1.4); pl.position.set(x, RH - .6, 0); S.add(pl); });   // warm gallery lamps along the skylight
    var dl = new THREE.DirectionalLight(0xffe9c8, 1.1); dl.position.set(-4, 10, 3); dl.castShadow = true;
    dl.shadow.mapSize.set(2048, 2048); var sc = dl.shadow.camera; sc.left = -14; sc.right = 14; sc.top = 9; sc.bottom = -9; sc.near = 1; sc.far = 30; dl.shadow.bias = -.0006; dl.shadow.radius = 3;
    S.add(dl); this.dl = dl;

    var TL = this.TL = new THREE.TextureLoader(), maxA = R.capabilities.getMaxAnisotropy ? R.capabilities.getMaxAnisotropy() : 1; this.maxA = maxA;
    this.tex = function (path, srgb, rx, ry) {
      var t = TL.load(DIR + path); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx || 1, ry || 1); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxA; return t;
    };
    this.clickables = [];
    this.makeRoom(); this.makePaintings(); this.makeHistoria(); this.makeBenches();
    this.makeLucas(); this.makeVisitors();

    this.cat = new Cat(DIR + 'lib/martina/martina-blender.glb'); S.add(this.cat.root); this.cat.root.position.set(-RW + 2.6, 0, .8);
    this.cat.meshes.forEach(function (m) { self.clickables.push(m); });

    // HUD (everything inside the stage, so it all works in full screen)
    this.progEl = el('div', 'k3-prog'); stg.appendChild(this.progEl);
    var keys = el('div', 'k3-keys'); keys.innerHTML = '<kbd>W</kbd><kbd>↑</kbd> walk · <kbd>S</kbd> back · <kbd>A</kbd><kbd>D</kbd> turn · drag to look · click a painting'; stg.appendChild(keys);
    this.nearEl = el('div', 'k3-near'); stg.appendChild(this.nearEl);
    this.toastEl = el('div', 'k3-toast'); stg.appendChild(this.toastEl);
    this.panel = el('div', 'k3-panel'); stg.appendChild(this.panel);

    this.controls();
    this.st = this.load() || this.fresh();
    this.pos = new THREE.Vector3(-RW + 2.2, 0, 0); this.yaw = -Math.PI / 2; this.pitch = 0; this.keys = {}; this.lastLook = -9;
    this.restore();
    this.resize(); var ro = window.ResizeObserver ? new ResizeObserver(function () { self.resize(); }) : null; if (ro) ro.observe(stg); else window.addEventListener('resize', function () { self.resize(); });
    this.clock = new THREE.Clock(); this.t = 0; this.fpsAcc = [0, 0]; this.tuned = false;
    var loop = function () { self.frame(); self.raf = requestAnimationFrame(loop); }; loop();
    this.loading.remove();
    if (/[?&]ccdebug/.test(location.search)) window.__cc3 = this;
    this.startCard();
  };

  G.header = function (sub) {
    var self = this, c = this.cfg, r = this.root;
    var head = el('div', 'k3-head'); r.appendChild(head);
    var tt = el('div', 'k3-title'); tt.innerHTML = esc(c.guideTitle || c.title) + '<small>Spanish 2 · Módulo 9 · Lesson 9.07 · ' + esc(sub) + '</small>'; head.appendChild(tt);
    head.appendChild(el('div', 'sp'));
    var bS = el('button'); bS.type = 'button'; head.appendChild(bS); this.bSound = bS;
    var bM = el('button'); bM.type = 'button'; head.appendChild(bM); this.bMusic = bM;
    if (!this.flat) { var bF = el('button', null, '⛶ Full screen'); bF.type = 'button'; head.appendChild(bF);
      bF.onclick = function () { if (document.fullscreenElement) document.exitFullscreen(); else if (self.stage.requestFullscreen) { var fp = self.stage.requestFullscreen(); if (fp && fp.catch) fp.catch(function () { self.toast('Full screen is not available here.', 2200); }); } }; }
    var bR = el('button', null, '↻ Start over'); bR.type = 'button'; head.appendChild(bR);
    this.refreshButtons();
    bS.onclick = function () { self.muted = !self.muted; try { localStorage.setItem(MUTE_KEY, self.muted ? '1' : '0'); } catch (e) {} self.refreshButtons(); self.applyAudio(); };
    bM.onclick = function () { self.musicOn = !self.musicOn; try { localStorage.setItem(MUS_KEY, self.musicOn ? '1' : '0'); } catch (e) {} self.refreshButtons(); self.applyAudio(); };
    bR.onclick = function () { self.reset(); };
  };

  /* ---------- flat mode (no WebGL): the same stations on a wall of eight pictures */
  G.buildFlat = function () {
    var self = this, c = this.cfg, r = this.root;
    this.header('the museum of the semester (flat view)');
    var stg = this.stage = el('div', 'k3-flatstage'); r.appendChild(stg);
    this.progEl = el('div', 'k3-prog'); stg.appendChild(this.progEl);
    this.toastEl = el('div', 'k3-toast'); this.toastEl.style.display = 'none'; stg.appendChild(this.toastEl);
    var grid = this.grid = el('div', 'k3-flatgrid'); stg.appendChild(grid);
    this.flatBtns = {};
    c.stations.forEach(function (s) {
      var b = el('button'); b.type = 'button'; var im = el('img'); im.src = self.base + s.img.replace(/^\.\.\//, ''); im.alt = s.painting; b.appendChild(im);
      var sp = el('span'); if (s.ptitle) { sp.appendChild(el('i', null, s.ptitle)); sp.appendChild(el('br')); sp.appendChild(document.createTextNode(s.partist + ', ' + s.pyear)); sp.appendChild(el('br')); } sp.appendChild(el('small', null, s.title)); b.appendChild(sp); grid.appendChild(b); self.flatBtns[s.mod] = b;
      b.onclick = function () { self.openStation(s.mod); };
    });
    var hb = el('button', 'k3-btn', '📖 Mi historia'); hb.type = 'button'; hb.style.margin = '0 12px 12px'; stg.appendChild(hb); this.flatHist = hb;
    hb.onclick = function () { if (self.st.finished) self.showHistoria(); else self.toast('Mi historia opens when all eight paintings are guided.', 2600); };
    this.panel = el('div', 'k3-panel'); stg.appendChild(this.panel);
    r.appendChild(el('div', 'k3-credit', c.credit + ' ' + (c.guideCredit || '')));
    this.st = this.load() || this.fresh(); this.t = 0;
    this.restore();
    if (/[?&]ccdebug/.test(location.search)) window.__cc3 = this;
    this.startCard();
  };

  G.refreshButtons = function () { this.bSound.textContent = this.muted ? '🔇 Sound off' : '🔈 Sound on'; this.bMusic.textContent = '🎵 Música: ' + (this.musicOn ? 'on' : 'off'); };
  G.applyAudio = function () {
    if (!this.mus) { this.mus = new Audio(this.base + 'audio/game/cuaderno/musica.mp3?v=20261211p'); this.mus.loop = true; this.mus.volume = .25;
      var mu = this.mus; mu.addEventListener('loadedmetadata', function () { try { if (isFinite(mu.duration) && mu.duration > 60) mu.currentTime = Math.random() * mu.duration * .85; } catch (e) {} }, { once: true }); }
    var go = this.st && this.st.started;
    this.mus.muted = this.muted; this.audio.muted = this.muted; if (this.video) this.video.muted = this.muted;
    if (go && this.musicOn && !this.muted) { var p = this.mus.play(); if (p && p.catch) p.catch(function () {}); } else this.mus.pause();
  };
  G.sfx = function (name, vol) {
    if (this.muted) return;
    try { var a = new Audio(this.base + 'audio/game/cuaderno/' + name); a.volume = vol || .7; var p = a.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  };
  // one voice at a time: a visitor's question or Lucas's model answer
  G.say = function (file, who) {
    var self = this, a = this.audio; this.stopVideo();
    try { a.pause(); } catch (e) {}
    if (!file || this.muted) return;
    a.src = this.base + 'audio/' + file; a.muted = this.muted; slow(a, who === 'lucas' ? LUCAS_RATE : 1);
    this.speaking = who; this.duck = true;
    a.onended = a.onpause = function () { if (self.speaking === who) { self.speaking = null; self.duck = false; } };
    var p = a.play(); if (p && p.catch) p.catch(function () { self.speaking = null; self.duck = false; });
  };
  G.stopVideo = function () { if (this.video) { try { this.video.pause(); } catch (e) {} } };

  /* ---------- canvas textures */
  G.canvasTex = function (w, h, draw) {
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h; var x = cv.getContext('2d'); draw(x, w, h);
    var t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { cv: cv, draw: draw }; return t;
  };
  /* ---------- the room */
  G.makeRoom = function () {
    var S = this.S, self = this;
    var floorD = this.tex('lib/comedor/tex/plank_flooring_02_diff_2k.jpg', true, 8, 4.4), floorN = this.tex('lib/comedor/tex/plank_flooring_02_nor_gl_2k.jpg', false, 8, 4.4), floorR = this.tex('lib/comedor/tex/plank_flooring_02_rough_2k.jpg', false, 8, 4.4);
    var floor = new THREE.Mesh(new THREE.PlaneGeometry(RW * 2, RD * 2), new THREE.MeshStandardMaterial({ map: floorD, normalMap: floorN, roughnessMap: floorR, roughness: .85, metalness: 0, color: 0xd9c4a6 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; S.add(floor);
    var wallD = this.tex('lib/comedor/tex/beige_wall_001_diff_2k.jpg', true, 6, 1.4), wallN = this.tex('lib/comedor/tex/beige_wall_001_nor_gl_2k.jpg', false, 6, 1.4), wallR = this.tex('lib/comedor/tex/beige_wall_001_rough_2k.jpg', false, 6, 1.4);
    var wallM = new THREE.MeshStandardMaterial({ map: wallD, normalMap: wallN, roughnessMap: wallR, roughness: 1, metalness: 0, color: 0xe0b896 });   // warm terracotta museum walls
    var endD = this.tex('lib/comedor/tex/beige_wall_001_diff_2k.jpg', true, 3, 1.4);
    var endM = new THREE.MeshStandardMaterial({ map: endD, normalMap: wallN, roughness: .95, metalness: 0, color: 0xe0b896 });
    function wall(w, x, z, ry, m) { var p = new THREE.Mesh(new THREE.PlaneGeometry(w, RH), m); p.position.set(x, RH / 2, z); p.rotation.y = ry; p.receiveShadow = true; S.add(p); return p; }
    wall(RW * 2, 0, -RD, 0, wallM); wall(RW * 2, 0, RD, Math.PI, wallM); wall(RD * 2, -RW, 0, Math.PI / 2, endM); wall(RD * 2, RW, 0, -Math.PI / 2, endM);
    // ceiling with a long skylight and beams
    var ceil = new THREE.Mesh(new THREE.PlaneGeometry(RW * 2, RD * 2), new THREE.MeshStandardMaterial({ color: 0xf3ead8, roughness: 1 }));
    ceil.rotation.x = Math.PI / 2; ceil.position.y = RH; S.add(ceil);
    var sky = new THREE.Mesh(new THREE.PlaneGeometry(RW * 1.6, 2.4), new THREE.MeshBasicMaterial({ color: 0xfff6e2 }));
    sky.rotation.x = Math.PI / 2; sky.position.y = RH - .01; S.add(sky);
    var beamM = new THREE.MeshStandardMaterial({ color: 0x5a3a25, roughness: .8 });
    for (var i = -5; i <= 5; i++) { var b = new THREE.Mesh(new THREE.BoxGeometry(.22, .3, RD * 2), beamM); b.position.set(i * 2.4, RH - .15, 0); S.add(b); }
    // dark wood skirting and a dado rail
    var skM = new THREE.MeshStandardMaterial({ color: 0x4a2e1c, roughness: .7 });
    var wsM = new THREE.MeshStandardMaterial({ map: wallD, normalMap: wallN, color: 0xb88a68, roughness: .9 }), corM = new THREE.MeshStandardMaterial({ color: 0xf1e6d0, roughness: .8 });
    [[RW * 2, 0, -RD + .03, 0], [RW * 2, 0, RD - .03, 0], [RD * 2, -RW + .03, 0, Math.PI / 2], [RD * 2, RW - .03, 0, Math.PI / 2]].forEach(function (s) {
      var k = new THREE.Mesh(new THREE.BoxGeometry(s[0], .22, .06), skM); k.position.set(s[1], .11, s[2]); k.rotation.y = s[3]; S.add(k);
      var d = new THREE.Mesh(new THREE.BoxGeometry(s[0], .05, .05), skM); d.position.set(s[1], 1.05, s[2]); d.rotation.y = s[3]; S.add(d);
      // wainscot below the dado rail (a darker painted panel band), a small top moulding on the skirting, and a cornice under the ceiling
      var ws = new THREE.Mesh(new THREE.BoxGeometry(s[0], .81, .02), wsM); ws.position.set(s[1], .625, s[2]); ws.rotation.y = s[3]; ws.receiveShadow = true; S.add(ws);
      var km = new THREE.Mesh(new THREE.BoxGeometry(s[0], .03, .085), skM); km.position.set(s[1], .235, s[2]); km.rotation.y = s[3]; S.add(km);
      var c1 = new THREE.Mesh(new THREE.BoxGeometry(s[0], .1, .16), corM); c1.position.set(s[1], RH - .05, s[2]); c1.rotation.y = s[3]; S.add(c1);
      var c2 = new THREE.Mesh(new THREE.BoxGeometry(s[0], .06, .1), corM); c2.position.set(s[1], RH - .13, s[2]); c2.rotation.y = s[3]; S.add(c2);
    });
    // a long runner rug down the middle
    var rug = new THREE.Mesh(new THREE.PlaneGeometry(RW * 1.55, 2.2), new THREE.MeshStandardMaterial({
      map: this.canvasTex(512, 128, function (x, w, h) {
        x.fillStyle = '#7a2e1c'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d9a441'; x.lineWidth = 6; x.strokeRect(10, 10, w - 20, h - 20);
        x.strokeStyle = '#24344f'; x.lineWidth = 3; x.strokeRect(22, 22, w - 44, h - 44);
        for (var i = 0; i < 9; i++) { x.fillStyle = i % 2 ? '#d9a441' : '#24344f'; x.beginPath(); var cx = 60 + i * 49; x.moveTo(cx, h / 2 - 16); x.lineTo(cx + 14, h / 2); x.lineTo(cx, h / 2 + 16); x.lineTo(cx - 14, h / 2); x.fill(); }
      }), roughness: 1 }));
    rug.rotation.x = -Math.PI / 2; rug.position.y = .006; rug.receiveShadow = true; S.add(rug);
    // a title banner over the entrance (west wall)
    var ban = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.1), new THREE.MeshStandardMaterial({ roughness: .9, map: this.canvasTex(1024, 190, function (x, w, h) {
      x.fillStyle = '#5a3a25'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e2c27a'; x.lineWidth = 6; x.strokeRect(8, 8, w - 16, h - 16);
      x.fillStyle = '#f3e6cc'; x.textAlign = 'center'; x.font = 'bold 74px Georgia'; x.fillText('El cuaderno completo', w / 2, 96);
      x.font = '600 34px "Segoe UI", Arial'; x.fillText('El museo del semestre · Módulos 1 a 8', w / 2, 152);
    }) }));
    ban.position.set(-RW + .05, 3.9, 0); ban.rotation.y = Math.PI / 2; S.add(ban);
  };

  G.makeBenches = function () {
    var S = this.S, wood = new THREE.MeshStandardMaterial({ color: 0x6b4a2e, roughness: .6 }), seat = new THREE.MeshStandardMaterial({ color: 0x7a2e1c, roughness: .9 });
    [[-6.5, 0], [6.5, 0]].forEach(function (p) {
      var g = new THREE.Group(); var s = new THREE.Mesh(new THREE.BoxGeometry(2.2, .12, .6), seat); s.position.y = .46; s.castShadow = true; g.add(s);
      [[-1, -.22], [1, -.22], [-1, .22], [1, .22]].forEach(function (l) { var leg = new THREE.Mesh(new THREE.BoxGeometry(.08, .42, .08), wood); leg.position.set(l[0], .2, l[1]); leg.castShadow = true; g.add(leg); });
      g.position.set(p[0], 0, p[1]); S.add(g);
    });
    this.obstacles = (this.obstacles || []).concat([{ x: -6.5, z: 0, hx: 1.25, hz: .45 }, { x: 6.5, z: 0, hx: 1.25, hz: .45 }]);
  };

  /* ---------- the eight paintings */
  G.slot = function (i) {   // M1–M4 along the north wall (west → east), M5–M8 along the south wall (east → west)
    var xs = [-8.6, -2.9, 2.9, 8.6];
    if (i < 4) return { x: xs[i], z: -RD, ry: 0, nz: 1 };
    return { x: xs[7 - i], z: RD, ry: Math.PI, nz: -1 };
  };
  G.makePaintings = function () {
    var self = this, S = this.S, c = this.cfg;
    var gold = new THREE.MeshStandardMaterial({ color: 0xb8892e, roughness: .35, metalness: .7, emissive: 0x000000 });
    var lecM = new THREE.MeshStandardMaterial({ color: 0x4a2e1c, roughness: .55 });
    this.pageObjs = {};
    c.pages.forEach(function (p, i) {
      var s = self.slot(i), g = new THREE.Group(); g.position.set(s.x, 0, s.z); g.rotation.y = s.ry; S.add(g);
      var W = 2.6, H = 1.95, y = 2.75;
      var tex = self.TL.load(p.img.replace('/cuaderno/', '/cuaderno/hd/')); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = self.maxA || 8; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter;
      var mat = new THREE.ShaderMaterial({ uniforms: { map: { value: tex }, uAlive: { value: 0 }, uTime: { value: 0 }, uLight: { value: .92 } }, vertexShader: PAINT_VS, fragmentShader: PAINT_FS });
      var pic = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat); pic.position.set(0, y, .075); g.add(pic);
      pic.userData.hit = { kind: 'page', mod: p.mod };
      // frame: four gilt bars + inner liner
      // David 2026-12-11: a real bevelled gilt frame (one moulded ring + a darker inner slip), lightly worn gilding
      if (!self.frameGeo) {
        var fw = .16, ring = function (ow, oh, iw, ih) { var sh = new THREE.Shape(); sh.moveTo(-ow / 2, -oh / 2); sh.lineTo(ow / 2, -oh / 2); sh.lineTo(ow / 2, oh / 2); sh.lineTo(-ow / 2, oh / 2); sh.lineTo(-ow / 2, -oh / 2);
          var ho = new THREE.Path(); ho.moveTo(-iw / 2, -ih / 2); ho.lineTo(-iw / 2, ih / 2); ho.lineTo(iw / 2, ih / 2); ho.lineTo(iw / 2, -ih / 2); ho.lineTo(-iw / 2, -ih / 2); sh.holes.push(ho); return sh; };
        self.frameGeo = new THREE.ExtrudeGeometry(ring(W + fw * 2 - .06, H + fw * 2 - .06, W + .05, H + .05), { depth: .05, bevelEnabled: true, bevelThickness: .045, bevelSize: .03, bevelSegments: 4, curveSegments: 1 });
        self.slipGeo = new THREE.ExtrudeGeometry(ring(W + .07, H + .07, W - .01, H - .01), { depth: .03, bevelEnabled: true, bevelThickness: .012, bevelSize: .01, bevelSegments: 2 });
        var wear = self.canvasTex(256, 256, function (x, w, h) { x.fillStyle = '#9a9a9a'; x.fillRect(0, 0, w, h); for (var i = 0; i < 2600; i++) { var v = 110 + Math.random() * 110 | 0; x.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; x.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 3, 1 + Math.random() * 2); } });
        wear.colorSpace = THREE.NoColorSpace; wear.wrapS = wear.wrapT = THREE.RepeatWrapping; wear.repeat.set(3, 3);
        self.frameMat = new THREE.MeshStandardMaterial({ color: 0xc89a3c, metalness: .85, roughness: .38, roughnessMap: wear, bumpMap: wear, bumpScale: .4 });
        self.slipMat = new THREE.MeshStandardMaterial({ color: 0x7a5a24, metalness: .7, roughness: .5 });
      }
      var fm = self.frameMat.clone(); var fr = new THREE.Mesh(self.frameGeo, fm); fr.position.set(0, y, .0); fr.castShadow = true; g.add(fr);
      var sl = new THREE.Mesh(self.slipGeo, self.slipMat); sl.position.set(0, y, .05); g.add(sl);
      // picture light: a brass bar above, glowing
      var lamp = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 1.3, 10), new THREE.MeshStandardMaterial({ color: 0x8a6a2a, metalness: .8, roughness: .3, emissive: 0x332200 }));
      lamp.rotation.z = Math.PI / 2; lamp.position.set(0, y + H / 2 + .42, .38); g.add(lamp);
      // David 2026-12-11: the picture lamp really lights the painting: a glowing bulb strip under the shade + a warm spot (about 2700 K), no shadow
      var arm = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .4, 8), lamp.material); arm.rotation.x = Math.PI / 2 - .5; arm.position.set(0, y + H / 2 + .3, .2); g.add(arm);
      var bulb = new THREE.Mesh(new THREE.BoxGeometry(1.24, .012, .05), new THREE.MeshBasicMaterial({ color: 0xffe7b0, toneMapped: false })); bulb.position.set(0, y + H / 2 + .385, .38); g.add(bulb);
      var spot = new THREE.SpotLight(0xffc98a, 14, 4.2, .62, .6, 2); spot.position.set(0, y + H / 2 + .36, .42); spot.castShadow = false;
      var tgt = new THREE.Object3D(); tgt.position.set(0, y - .15, 0); g.add(tgt); spot.target = tgt; g.add(spot);
      var cone = new THREE.Mesh(new THREE.ConeGeometry(.9, 1.3, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: .035, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
      cone.position.set(0, y + H / 2 + .36 - .65, .3); cone.rotation.x = .22; g.add(cone);
      var glow = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.25, H * 1.3), new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
      glow.position.set(0, y, .03); g.add(glow);
      // plaque
      // David 2026-12-11: the plaque names the painting (title, painter, year) above the module line
      var plqTex = self.canvasTex(1400, 420, function (x, w, h) {
        var gr = x.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#f4e7c3'); gr.addColorStop(.5, '#e6d3a1'); gr.addColorStop(1, '#f1e2b8');
        x.fillStyle = gr; x.fillRect(0, 0, w, h); x.strokeStyle = '#8a6a2a'; x.lineWidth = 12; x.strokeRect(6, 6, w - 12, h - 12);
        x.strokeStyle = '#b8924a'; x.lineWidth = 3; x.strokeRect(22, 22, w - 44, h - 44);
        x.fillStyle = '#2b1d12'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
        var fit = function (t, font, px, max) { do { x.font = font.replace('#', px); px -= 2; } while (x.measureText(t).width > max && px > 20); };
        var t1 = p.ptitle || p.title, t2 = p.ptitle ? p.partist + ', ' + p.pyear : '';
        fit(t1, 'italic bold #px Georgia', 92, w - 90); x.fillText(t1, w / 2, 128);
        if (t2) { fit(t2, '#px Georgia', 62, w - 90); x.fillText(t2, w / 2, 230); }
        x.fillStyle = '#8a3b22'; fit(p.title, 'bold #px "Segoe UI", Arial', 48, w - 90); x.fillText(p.title, w / 2, 336);
      });
      plqTex.anisotropy = 8;
      var plq = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .57), new THREE.MeshStandardMaterial({ roughness: .55, metalness: .15, map: plqTex }));
      plq.position.set(0, 1.27, .04); g.add(plq); plq.userData.hit = { kind: 'page', mod: p.mod };
      // lectern with an open sketchbook (cards are written into it)
      var lec = new THREE.Group(); lec.position.set(0, 0, 1.25); g.add(lec);
      var post = new THREE.Mesh(new THREE.CylinderGeometry(.06, .09, 1.0, 12), lecM); post.position.y = .5; post.castShadow = true; lec.add(post);
      var foot = new THREE.Mesh(new THREE.CylinderGeometry(.28, .32, .05, 20), lecM); foot.position.y = .025; lec.add(foot);
      var top = new THREE.Mesh(new THREE.BoxGeometry(.78, .05, .56), lecM); top.position.set(0, 1.04, 0); top.rotation.x = -.42; top.castShadow = true; lec.add(top);
      var bookTex = self.canvasTex(768, 512, function () {}); var book = new THREE.Mesh(new THREE.PlaneGeometry(.72, .5), new THREE.MeshStandardMaterial({ map: bookTex, roughness: .95 }));
      book.position.set(0, 1.072, .012); book.rotation.x = -.42 - Math.PI / 2; lec.add(book);
      book.userData.hit = { kind: 'page', mod: p.mod }; top.userData.hit = { kind: 'page', mod: p.mod };
      // the seal on the frame's corner
      var seal = new THREE.Mesh(new THREE.CircleGeometry(.24, 32), new THREE.MeshStandardMaterial({ roughness: .5, transparent: true, map: self.canvasTex(256, 256, function (x, w, h) {
        x.clearRect(0, 0, w, h); x.fillStyle = '#2A9D5C'; x.beginPath(); x.arc(w / 2, h / 2, 118, 0, Math.PI * 2); x.fill();
        x.strokeStyle = '#e9f7ee'; x.lineWidth = 8; x.beginPath(); x.arc(w / 2, h / 2, 100, 0, Math.PI * 2); x.stroke();
        x.fillStyle = '#fff'; x.font = 'bold 120px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('✓', w / 2, h / 2 + 6);
      }) }));
      seal.position.set(W / 2 + .05, y + H / 2 + .05, .14); seal.rotation.z = .2; seal.visible = false; g.add(seal);
      // dust motes in the painting's light (shown once alive)
      var n = 40, pos = new Float32Array(n * 3); for (var k = 0; k < n; k++) { pos[k * 3] = (Math.random() - .5) * W; pos[k * 3 + 1] = y + (Math.random() - .5) * H; pos[k * 3 + 2] = .25 + Math.random() * .8; }
      var pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      var motes = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffe2a0, size: .035, transparent: true, opacity: 0, depthWrite: false }));
      g.add(motes);
      self.clickables.push(pic, plq, book, top);
      g.updateMatrixWorld(true); var wp = new THREE.Vector3(); lec.getWorldPosition(wp);
      self.pageObjs[p.mod] = { p: p, i: i, g: g, mat: mat, frame: fm, glow: glow, seal: seal, motes: motes, bookTex: bookTex, lec: lec, lecPos: wp, alive: 0, aliveT: 0, shake: 0 };
      self.obstacles = self.obstacles || [];
    });
  };
  G.drawBook = function (mod) {   // the lectern's sketchbook: the visitor's name, then the answers once the painting is guided
    if (this.flat) return;
    var o = this.pageObjs[mod], s = o.p, t = o.bookTex, cv = t.userData.cv, x = cv.getContext('2d'), w = cv.width, h = cv.height, done = !!this.st.done[mod];
    x.fillStyle = '#f7efdc'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#e3d5b5'; x.fillRect(w / 2 - 3, 0, 6, h);
    x.strokeStyle = '#d9c9a6'; x.lineWidth = 2; for (var ly = 70; ly < h; ly += 46) { x.beginPath(); x.moveTo(20, ly); x.lineTo(w / 2 - 18, ly); x.moveTo(w / 2 + 18, ly); x.lineTo(w - 20, ly); x.stroke(); }
    x.fillStyle = '#a5482b'; x.font = 'bold 30px Georgia'; x.textAlign = 'center'; x.fillText(s.title.split(' · ')[0], w / 4, 46);
    x.fillStyle = done ? '#1d6b3a' : '#6b5d4a'; x.font = '600 26px "Segoe UI", Arial'; x.fillText(done ? 'Guided ✓' : s.visitor.name, 3 * w / 4, 46);
    x.textAlign = 'left'; x.fillStyle = '#2b1d12'; x.font = '25px Georgia';
    var lines = [];
    if (done) s.qs.forEach(function (q) { wrapLines(x, '✎ ' + q.answer, w / 2 - 44).forEach(function (L) { lines.push(L); }); });
    else wrapLines(x, s.grammar, w / 2 - 44).forEach(function (L) { lines.push(L); });
    lines.forEach(function (L, i) { var col = i < 8 ? 0 : 1, row = i % 8; x.fillText(L, col ? w / 2 + 24 : 26, 100 + row * 46); });
    t.needsUpdate = true;
  };
  // a point in a painting's own frame (x along the wall, z out from it) → the world
  G.at = function (mod, lx, lz) { var o = this.pageObjs[mod]; return o.g.localToWorld(new THREE.Vector3(lx, 0, lz)); };
  G.wallYaw = function (mod) { return this.slot(this.pageObjs[mod].i).ry; };   // a figure with this yaw faces out of the wall

  /* ---------- Mi historia: the curtained easel at the east end */
  G.makeHistoria = function () {
    var S = this.S, g = new THREE.Group(); g.position.set(RW - 1.6, 0, 0); g.rotation.y = -Math.PI / 2; S.add(g);
    var wood = new THREE.MeshStandardMaterial({ color: 0x6b4a2e, roughness: .6 });
    [[-.6, -.05], [.6, -.05]].forEach(function (l) { var leg = new THREE.Mesh(new THREE.BoxGeometry(.07, 2.6, .07), wood); leg.position.set(l[0], 1.25, l[1]); leg.rotation.z = l[0] > 0 ? -.12 : .12; leg.castShadow = true; g.add(leg); });
    var back = new THREE.Mesh(new THREE.BoxGeometry(.07, 2.4, .07), wood); back.position.set(0, 1.15, -.35); back.rotation.x = .2; g.add(back);
    var ledge = new THREE.Mesh(new THREE.BoxGeometry(1.7, .06, .16), wood); ledge.position.set(0, .95, .23); g.add(ledge);
    this.histTex = this.canvasTex(1400, 900, function () {});
    var book = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.35), new THREE.MeshBasicMaterial({ map: this.histTex, toneMapped: false }));
    book.position.set(0, 1.68, .3); book.rotation.x = -.12; g.add(book); book.userData.hit = { kind: 'historia' }; this.clickables.push(book);
    // the ninth painting (Chimborazo) above the easel
    var tex = this.TL.load(this.cfg.last.img.replace('/cuaderno/', '/cuaderno/hd/')); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = this.maxA || 8;
    var pic = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.5), new THREE.MeshStandardMaterial({ map: tex, roughness: .8 })); pic.position.set(0, 3.75, -1.5); g.add(pic);
    var gold = new THREE.MeshStandardMaterial({ color: 0xb8892e, roughness: .35, metalness: .7 });
    [[2.3, .15, 0, .83], [2.3, .15, 0, -.83], [.15, 1.5, -1.08, 0], [.15, 1.5, 1.08, 0]].forEach(function (b) { var m = new THREE.Mesh(new THREE.BoxGeometry(b[0], b[1], .1), gold); m.position.set(b[2], 3.75 + b[3], -1.48); g.add(m); });
    // the curtain (two red velvet panels on a rail), open at the end
    var cm = new THREE.MeshStandardMaterial({ color: 0x8a1c1c, roughness: .85, side: THREE.DoubleSide });
    var geo = new THREE.PlaneGeometry(2.4, RH - .3, 24, 1), p = geo.attributes.position; for (var i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 9) * .07); geo.computeVertexNormals();
    this.curL = new THREE.Mesh(geo, cm); this.curR = new THREE.Mesh(geo, cm);
    this.curL.position.set(-1.2, (RH - .3) / 2, .9); this.curR.position.set(1.2, (RH - .3) / 2, .9);
    this.curL.castShadow = this.curR.castShadow = true; g.add(this.curL); g.add(this.curR);
    var rail = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 5.4, 8), new THREE.MeshStandardMaterial({ color: 0x8a6a2a, metalness: .8, roughness: .3 })); rail.rotation.z = Math.PI / 2; rail.position.set(0, RH - .2, .9); g.add(rail);
    this.curtain = 0; this.histG = g;
    var spot = new THREE.PointLight(0xffd9a0, 0, 7, 1.6); spot.position.set(0, 3.2, 1.6); g.add(spot); this.histLight = spot;
    this.obstacles = (this.obstacles || []).concat([{ x: RW - 1.6, z: 0, hx: .6, hz: 1.3 }]);
  };
  G.drawHistoria = function () {
    var self = this; if (!this.checks) { this.loadChecks(function () { self.drawHistoria(); }); }
    var cv = this.histTex.userData.cv, x = cv.getContext('2d'), w = cv.width, h = cv.height, st = this.storyStatus(), mine = st.mine;
    x.fillStyle = '#f7efdc'; x.fillRect(0, 0, w, h); x.fillStyle = '#e3d5b5'; x.fillRect(w / 2 - 4, 0, 8, h);
    x.fillStyle = '#7a2e1c'; x.textAlign = 'center'; x.font = 'bold 72px Georgia'; x.fillText('Mi historia', w / 4, 100);
    x.font = 'italic 36px Georgia'; x.fillStyle = '#6b5d4a'; x.fillText('your Tarea oral for Módulo 9', w / 4, 146);
    x.textAlign = 'left'; x.fillStyle = '#2b1d12';
    if (mine.length) {
      x.font = '34px Georgia'; wrapLines(x, mine.join('  '), w / 2 - 90).slice(0, 13).forEach(function (s, i) { x.fillText(s, 50, 215 + i * 48); });
    } else {
      x.font = '40px Georgia'; wrapLines(x, 'Your own story is the last painting in this museum. Write it in three steps (on the right).', w / 2 - 90).forEach(function (s, i) { x.fillText(s, 50, 240 + i * 54); });
    }
    var y = 90, R = w / 2 + 40, M = w / 2 - 80;
    var put = function (txt, font, col, gap) { x.font = font; x.fillStyle = col; wrapLines(x, txt, M).forEach(function (s) { x.fillText(s, R, y); y += gap; }); };
    put('Three steps to your Tarea oral', 'bold 40px Georgia', '#7a2e1c', 50); y += 6;
    put((st.step1 ? '✓ ' : '○ ') + '1  Write four parts in Lesson 9.04: ' + st.parts.map(function (p) { return p.label.replace(/^\d · /, '') + (p.ready ? ' ✓' : ''); }).join(', '), '32px Georgia', st.step1 ? '#1d5e20' : '#2b1d12', 42); y += 10;
    put((st.plan.ready ? '✓ ' : '○ ') + '2  Put it together in Lesson 9.06 (My Tarea oral plan) and check it.', '32px Georgia', st.plan.ready ? '#1d5e20' : '#2b1d12', 42); y += 10;
    put('○ 3  Read it aloud twice (45 to 60 seconds) and record it.', '32px Georgia', '#2b1d12', 42); y += 16;
    put(st.next, 'italic bold 32px Georgia', '#8a3b22', 42);
    this.histTex.needsUpdate = true;
  };
  // David 2026-12-11: the ending guides the student to the Tarea oral. Read only: the student's drafts from Lessons 9.04 and 9.06
  // (my-work.js storage; borrador boxes have the id mw-<id>), checked with the same requirements as the boxes on those pages.
  var STORY = [{ id: 'l9-04-ahora', label: '1 · Ahora' }, { id: 'l9-04-recuerdo', label: '2 · Un recuerdo' }, { id: 'l9-04-futuro', label: '3 · El futuro' }, { id: 'l9-04-deseo', label: '4 · Me gustaría' }];
  G.draftText = function (id) {
    var out = '';
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i); if (!/^mywork:.*9-0[46]/.test(k)) continue;
        var items = (JSON.parse(localStorage.getItem(k)) || {}).items || {};
        Object.keys(items).forEach(function (key) { if (key === 'mw-' + id || key === id) { var v = items[key].value; if (v && v.trim()) out = v.trim(); } });
      }
    } catch (e) {}
    return out;
  };
  G.loadChecks = function (done) {   // the requirement lists of the five boxes, from the two lesson pages (fetched once)
    var self = this; if (this.checks) { done(); return; }
    this.checks = {};
    var get = function (page) { return fetch(page, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      var d = new DOMParser().parseFromString(t, 'text/html');
      [].forEach.call(d.querySelectorAll('.borrador[data-borrador]'), function (b) { try { var c = JSON.parse(b.getAttribute('data-borrador')); self.checks[c.id] = c; } catch (e) {} });
    }).catch(function () {}); };
    Promise.all([get('lesson-9-04.html'), get('lesson-9-06.html')]).then(done, done);
  };
  function draftReady(text, cfg) {
    if (!text) return false; if (!cfg) return text.split(/\s+/).length >= 8;
    var t = ' ' + text.toLowerCase().replace(/[.,;:!?¿¡«»"()]/g, ' ').replace(/\s+/g, ' ') + ' ', ok = true;
    (cfg.require || []).forEach(function (r) { var m = t.match(new RegExp(r.re, 'g')) || []; if (r.distinct) m = m.filter(function (x, i) { return m.indexOf(x) === i; }); if (m.length < (r.min || 1)) ok = false; });
    (cfg.rules || []).forEach(function (r) { if (new RegExp(r.re).test(t)) ok = false; });
    return ok;
  }
  G.storyStatus = function () {
    var self = this, C = this.checks || {};
    var parts = STORY.map(function (p) { var t = self.draftText(p.id); return { label: p.label, text: t, ready: draftReady(t, C[p.id]) }; });
    var planT = this.draftText('l9-06-plan'), plan = { text: planT, ready: draftReady(planT, C['l9-06-plan']) };
    var step1 = parts.every(function (p) { return p.ready; });
    var next = !step1 ? 'Next step: finish your four parts in Lesson 9.04 (' + parts.filter(function (p) { return !p.ready; }).map(function (p) { return p.label; }).join(', ') + ').'
      : !plan.ready ? 'Next step: put your story together in Lesson 9.06 with "My Tarea oral plan", then check it.'
      : 'Next step: read your story aloud twice (45 to 60 seconds), then record it for the Tarea oral.';
    return { parts: parts, plan: plan, step1: step1, next: next, mine: parts.filter(function (p) { return p.text; }).map(function (p) { return p.text; }) };
  };
  G.saved = function () { return this.storyStatus().mine; };
  G.stepsBox = function (st) {   // the three steps, with ✓ / not yet
    var b = el('div', 'k3-steps3');
    var row = function (n, html, ok) { var d = el('div', 'st ' + (ok ? 'y' : 'n')); d.innerHTML = '<span class="mk">' + (ok ? '✓' : '○') + '</span> <b>' + n + '</b> ' + html; b.appendChild(d); return d; };
    var r1 = row('①', 'Write your story in four parts in <b>Lesson 9.04</b> (Mi historia). The checker under each part tells you when it is ready.', st.step1);
    var ul = el('div', 'parts'); st.parts.forEach(function (p) { ul.appendChild(el('span', p.ready ? 'y' : 'n', (p.ready ? '✓ ' : '○ ') + p.label + (p.ready ? '' : ' · not yet'))); }); r1.appendChild(ul);
    row('②', 'Put it together in <b>Lesson 9.06</b> with "My Tarea oral plan", and check it.' + (st.plan.ready ? '' : ' <i>(not yet)</i>'), st.plan.ready);
    row('③', 'Read your five or six sentences aloud twice (45 to 60 seconds) and record them for the <b>Tarea oral</b>. You should complete it by the end of the module.', false);
    b.appendChild(el('div', 'next', st.next));
    return b;
  };
  /* ---------- people: Rocketbox figures (MIT), metalness 0, garments kept (their bodies are cut away underneath) */
  G.dress = function (m, colours) {
    m.traverse(function (x) {
      if (!x.isMesh) return; x.frustumCulled = false; x.castShadow = true;
      var mats = Array.isArray(x.material) ? x.material : [x.material];
      mats.forEach(function (mt) {
        mt.metalness = 0; mt.side = THREE.DoubleSide; mt.transparent = false; mt.depthWrite = true; mt.alphaTest = mt.alphaTest || 0;
        var n = (mt.name || '').toLowerCase();
        if (n === 'hat' || /hat/.test(x.name.toLowerCase())) x.visible = false;   // hats off indoors
        var key = colours && (colours[n] != null ? n : (n === 'poncho' && colours.coat != null ? 'coat' : null));
        if (key) { mt.map = null; mt.color.setHex(colours[key]); mt.roughness = .95; }
        mt.needsUpdate = true;
      });
    });
  };
  function Figure(G, url, colours, onload) {
    var self = this; this.root = new THREE.Group(); this.cur = null; this.once = null; this.ready = false;
    new THREE.GLTFLoader().load(url, function (g) {
      var m = self.model = g.scene; G.dress(m, colours); self.root.add(m);
      self.mixer = new THREE.AnimationMixer(m); self.acts = {}; self.clips = {};
      g.animations.forEach(function (c) { self.clips[c.name] = c; self.acts[c.name] = self.mixer.clipAction(c); });
      self.ready = true; self.play('idle'); if (self.mixer) self.mixer.update(Math.random() * 3);
      if (onload) onload(self, m);
    }, undefined, function (e) { if (window.console) console.warn('figure', url, e); });
  }
  Figure.prototype.play = function (name, once) {
    var A = this.acts; if (!A || !A[name]) return;
    if (!once && (this.once || name === this.cur)) return;
    var a = A[name], prev = this.cur ? A[this.cur] : null; a.reset(); a.enabled = true;
    if (once) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; this.once = { name: name, left: this.clips[name].duration - .15 }; }
    else a.setLoop(THREE.LoopRepeat);
    a.play(); if (prev && prev !== a) prev.crossFadeTo(a, .3, false); this.cur = name;
  };
  Figure.prototype.faceYaw = function (want, dt, rate) {
    var r = this.root, d = want - r.rotation.y; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; r.rotation.y += d * Math.min(1, dt * (rate || 4));
  };
  Figure.prototype.faceTo = function (x, z, dt, rate) { var r = this.root; this.faceYaw(Math.atan2(x - r.position.x, z - r.position.z), dt, rate); };
  Figure.prototype.tick = function (dt, base) {
    if (!this.ready) return;
    if (this.once) { this.once.left -= dt; if (this.once.left <= 0) { var was = this.once.name; this.once = null; if (this.onOnceEnd) this.onOnceEnd(was); } }
    if (!this.once) this.play(base);
    this.mixer.update(dt);
  };

  G.makeLucas = function () {
    var self = this, L = this.lucas = new Figure(this, DIR + 'lib/people/lucas.glb', null, function (f, m) {
      m.traverse(function (x) { if (/^book/i.test(x.name)) (f.books = f.books || []).push(x); });
    });
    L.home = new THREE.Vector3(-RW + 2.1, 0, -2.3); L.root.position.copy(L.home); L.root.rotation.y = Math.PI / 2 + .35; L.homeYaw = Math.PI / 2 + .35;
    L.onOnceEnd = function () { (L.books || []).forEach(function (b) { b.visible = true; }); };
    var hit = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, 1.85, 8), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = .92; hit.userData.hit = { kind: 'lucas' };
    L.root.add(hit); this.clickables.push(hit); this.S.add(L.root);
  };
  G.lucasDo = function (name) {   // wave · point · nod · clap (one time), then back to idle or talk
    var L = this.lucas; if (!L || !L.ready || L.walking) { if (L) L.queued = name; return; }
    (L.books || []).forEach(function (b) { b.visible = name !== 'clap'; });
    L.play(name, true);
  };
  G.lucasTo = function (mod) {   // walk to the right of the painting; his right side toward it, so "point" points at it
    var L = this.lucas; if (!L) return;
    if (mod == null) { L.target = L.home.clone(); L.targetYaw = L.homeYaw; }
    else { L.target = this.at(mod, 1.85, 1.0); L.targetYaw = this.wallYaw(mod); }
    var d = L.root.position.distanceTo(L.target);
    if (d > 5) { var dir = L.root.position.clone().sub(L.target).setY(0).normalize(); L.root.position.copy(L.target.clone().add(dir.multiplyScalar(3.2))); }   // a long gallery: he appears nearby, then walks in
  };
  G.tickLucas = function (dt) {
    var L = this.lucas; if (!L || !L.ready) return;
    var base = 'idle';
    if (L.target) {
      var p = L.root.position, dx = L.target.x - p.x, dz = L.target.z - p.z, d = Math.hypot(dx, dz);
      if (d > .06) {
        L.walking = true; base = 'walk'; L.faceTo(L.target.x, L.target.z, dt, 8);
        var sp = Math.min(d, 1.3 * dt); p.x += dx / d * sp; p.z += dz / d * sp;
        if (L.once) { L.once = null; L.cur = null; }
      } else { L.walking = false; L.faceYaw(L.targetYaw, dt, 5); if (L.queued) { var q = L.queued; L.queued = null; this.lucasDo(q); } }
    }
    if (!L.walking && (this.lucasTalking || this.speaking === 'lucas')) base = 'talk';
    if (L.walking) base = 'walk';
    L.tick(dt, base);
  };

  G.makeVisitors = function () {
    var self = this; this.visitors = {};
    this.cfg.stations.forEach(function (s, i) {
      var v = s.visitor, colours = {};
      Object.keys(v).forEach(function (k) { if (typeof v[k] === 'number') colours[k] = v[k]; });
      setTimeout(function () {   // one after another, so the gallery opens quickly
        // David 2026-12-11: a visitor may wear a re-dressed body texture (Chucho: cream linen shirt, light trousers, no poncho)
        var f = new Figure(self, DIR + 'lib/people/' + v.model + '.glb', colours, v.bodyTex ? function (fg, m) {
          self.TL.load(DIR + v.bodyTex, function (t) { t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
            m.traverse(function (x) { if (!x.isMesh) return; (Array.isArray(x.material) ? x.material : [x.material]).forEach(function (mt) { if (/_body$/.test(mt.name || '')) { mt.map = t; mt.needsUpdate = true; } }); }); });
        } : null);
        var p = self.at(s.mod, .7, 2.35); f.root.position.copy(p);
        var c = self.at(s.mod, 0, 0); f.root.rotation.y = Math.atan2(c.x - p.x, c.z - p.z);
        f.mod = s.mod; self.S.add(f.root); self.visitors[s.mod] = f;
        var hit = new THREE.Mesh(new THREE.CylinderGeometry(.38, .38, 1.75, 8), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = .88;
        hit.userData.hit = { kind: 'page', mod: s.mod }; f.root.add(hit); self.clickables.push(hit);
      }, 400 + i * 250);
    });
  };
  G.tickVisitors = function (dt, t) {
    var cam = this.cam.position, self = this;
    for (var k in this.visitors) {
      var f = this.visitors[k], mod = +k, base = 'idle';
      if (!f.ready) continue;
      var c = this.at(mod, 0, 0), toPainting = Math.atan2(c.x - f.root.position.x, c.z - f.root.position.z);
      var cheering = this.applause && t - this.applause < 7;
      if (cheering) { base = 'talk'; f.faceTo(cam.x, cam.z, dt, 3); f.root.position.y = Math.abs(Math.sin((t - this.applause) * 6 + mod)) * .08; }
      else {
        f.root.position.y = 0;
        var talking = this.speaking === 'v' + mod, attending = this.cur && this.cur.mod === mod;
        if (talking) base = 'talk';
        if (attending) f.faceTo(cam.x, cam.z, dt, 3); else f.faceYaw(toPainting, dt, 2);
      }
      f.tick(dt, base);
    }
  };

  /* ---------- controls */
  G.controls = function () {
    var self = this, st = this.stage, cv = this.cv, down = null;
    st.addEventListener('keydown', function (e) {
      if (self.cardOn) return;
      var k = e.key; if (/^(w|W|s|S|a|A|d|D|ArrowUp|ArrowDown|ArrowLeft|ArrowRight|Shift)$/.test(k)) { self.keys[k.toLowerCase()] = true; e.preventDefault(); }
    });
    st.addEventListener('keyup', function (e) { self.keys[e.key.toLowerCase()] = false; });
    st.addEventListener('blur', function () { self.keys = {}; });
    cv.addEventListener('pointerdown', function (e) { st.focus({ preventScroll: true }); down = { x: e.clientX, y: e.clientY, m: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener('pointermove', function (e) {
      var b = cv.getBoundingClientRect(); self.mouse = new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1);
      if (!down) return; var dx = e.clientX - down.x, dy = e.clientY - down.y; down.m += Math.abs(dx) + Math.abs(dy); down.x = e.clientX; down.y = e.clientY;
      self.yaw -= dx * .0045; self.pitch = clamp(self.pitch - dy * .0035, -.8, .7); self.lastLook = self.t;
    });
    cv.addEventListener('pointerup', function (e) {
      var wasClick = down && down.m < 6; down = null; if (!wasClick || self.cardOn) return;
      var b = cv.getBoundingClientRect(), ndc = new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1);
      var hit = self.pick(ndc); if (hit) self.clickOn(hit);
    });
  };
  G.pick = function (ndc) {
    var ray = new THREE.Raycaster(); ray.setFromCamera(ndc, this.cam);
    var h = ray.intersectObjects(this.clickables, false)[0];
    return h ? h.object.userData.hit : null;
  };
  G.clickOn = function (hit) {
    if (hit.kind === 'cat') { this.cat.party = this.t; this.catHearts(); return; }
    if (hit.kind === 'lucas') { this.showWelcome(); return; }
    if (hit.kind === 'historia') { if (this.st.finished) this.showHistoria(); else this.toast('This page opens when all eight paintings are guided.', 2600); return; }
    if (this.panelOpen) return;
    if (hit.kind === 'page') this.openStation(hit.mod);
  };
  G.resize = function () {
    var b = this.stage.getBoundingClientRect(); if (!b.width) return;
    this.R.setSize(b.width, b.height, false); this.cam.aspect = b.width / b.height; this.cam.updateProjectionMatrix();
  };
  /* ---------- the game flow */
  G.startCard = function () {
    var self = this, c = this.cfg, card = el('div', 'k3-card'), inn = el('div', 'in'); card.appendChild(inn);
    var n = this.countDone(), resumed = n > 0 || this.st.finished;
    inn.innerHTML = '<h3>' + esc(c.guideTitle) + '</h3><p>This is the museum of the semester: one painting for each module. Today <b>you are the guide</b>. ' +
      'At every painting a visitor has questions about it, and you answer in Spanish.</p><ul>' +
      (this.flat ? '<li><b>Click a painting</b> to meet its visitor.</li>' :
        '<li><b>Walk</b>: <b>W</b> or <b>↑</b> forward, <b>S</b> back, <b>A D</b> or drag the mouse to look around. <b>Click a painting</b> from anywhere to meet its visitor.</li>') +
      '<li><b>Lucas teaches first</b>: a short video with the one rule you need for that painting, and an example from it. Replay it as often as you like.</li>' +
      '<li><b>Answer the visitor</b>: build the sentence from the word tiles (click them in order, or drag them), or choose the right form. Some tiles are traps.</li>' +
      '<li>Every answer tells you <b>why</b>. Stuck? Open <b>📖 See all the forms</b>; after a second miss it opens by itself.</li>' +
      '<li>A guided painting <b>comes alive</b>. When all eight are guided, the curtain at the end opens: <b>Mi historia</b>.</li></ul>';
    var go = el('button', 'k3-btn main', resumed ? (this.st.finished ? '🖼 Back to the museum' : '▶ Keep guiding (' + n + ' of 8 paintings)') : '▶ Enter the museum'); go.type = 'button'; inn.appendChild(go);
    this.stage.appendChild(card); this.cardOn = true;
    go.onclick = function () {
      card.remove(); self.cardOn = false; self.st.started = true; self.save(); self.applyAudio();
      if (self.stage.focus) self.stage.focus({ preventScroll: true });
      if (!self.st.welcomed) { self.st.welcomed = true; self.save(); self.showWelcome(); }
    };
  };
  G.videoBox = function (parent, src, caption, label) {   // the gilt "video frame": the real Lucas, with captions and a replay button
    var self = this, box = el('div', 'k3-vid'), v = document.createElement('video');
    v.src = this.base + src; v.poster = this.base + src.replace(/\.mp4$/, '.jpg'); v.playsInline = true; v.preload = 'auto'; v.setAttribute('playsinline', '');
    v.muted = this.muted; box.appendChild(v); parent.appendChild(box);
    var cap = el('div', 'k3-cap', caption); parent.appendChild(cap);
    label = label || '⟲ Replay Lucas';
    var bar = el('div', 'k3-vbar'), rp = el('button', null, label); rp.type = 'button'; bar.appendChild(rp);
    bar.appendChild(el('span', null, 'Captions under the video.')); parent.appendChild(bar);
    this.stopVideo(); try { this.audio.pause(); } catch (e) {}
    this.video = v;
    v.addEventListener('play', function () { if (self.video === v) { self.lucasTalking = true; self.duck = true; } });
    var stop = function () { if (self.video === v) { self.lucasTalking = false; self.duck = false; } };
    v.addEventListener('pause', stop); v.addEventListener('ended', stop);
    v.addEventListener('play', function () { slow(v); }); v.addEventListener('loadedmetadata', function () { slow(v); });
    var go = function () { try { v.currentTime = 0; } catch (e) {} try { self.audio.pause(); } catch (e) {} rp.textContent = label; slow(v); var p = v.play(); if (p && p.catch) p.catch(function () { rp.textContent = '▶ Play Lucas'; }); };
    box.style.cursor = 'pointer'; box.onclick = function () { if (v.paused) go(); else v.pause(); };
    rp.onclick = go; setTimeout(go, 60);
    v._cap = cap; v._bar = bar; v._rp = rp; v._box = box;
    return v;
  };
  // the real Martina with Lucas: four silent 8 second clips (s2/m09/video/martina), normal speed, muted, small
  G.mVid = function (name, loop, cap) {
    var box = el('div', 'k3-mv'), v = document.createElement('video');
    v.src = this.base + 'm09/video/martina/' + name + '.mp4'; v.poster = this.base + 'm09/video/martina/' + name + '.jpg';
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.loop = !!loop; v.preload = 'metadata';
    box.appendChild(v); if (cap) box.appendChild(el('div', 'c', cap));
    box._v = v; box.play = function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
    setTimeout(box.play, 80);
    return box;
  };
  G.showWelcome = function () {
    var self = this, c = this.cfg, p = this.panel; if (!c.welcome) return;
    if (this.cur) return;
    p.innerHTML = ''; this.panelOpen = true; p.classList.add('on');
    p.appendChild(el('div', 'k3-kick', 'Lucas · your guide'));
    p.appendChild(el('div', 'k3-h', '¡Bienvenidos al museo!'));
    this.videoBox(p, c.welcome.video, c.welcome.say);
    p.appendChild(this.mVid('bienvenida', true, 'Martina, the museum cat, is here too.'));
    p.appendChild(el('p', null, 'Click any painting to meet its visitor. You can guide the paintings in any order.'));
    var go = el('button', 'k3-btn main', '▶ Let’s go'); go.type = 'button'; p.appendChild(go);
    go.onclick = function () { self.closePanel(); };
    this.lucasDo('wave');
  };
  G.closePanel = function () {
    this.stopVideo(); this.lucasTalking = false; this.duck = false;
    this.panel.classList.remove('on'); this.panelOpen = false; this.cur = null; this.goto = null;
    if (this.stage.focus && !this.flat) this.stage.focus({ preventScroll: true });
  };
  G.restore = function () {
    var self = this;
    this.cfg.stations.forEach(function (s) {
      self.drawBook(s.mod);
      if (!self.flat && self.st.done[s.mod]) { var o = self.pageObjs[s.mod]; o.alive = 1; o.aliveT = -9; o.seal.visible = true; }
    });
    if (!this.flat) { this.curtain = this.st.finished ? 1 : 0; this.drawHistoria(); this.cat.dance = this.st.finished ? .001 : 0; }
    this.updateProg();
  };
  G.updateProg = function () {
    var n = this.countDone();
    this.progEl.innerHTML = '<span>Paintings guided</span><b>' + n + ' / 8</b><span>Museum game · right on the first try: ' + this.st.first + ' / ' + this.totalQs() + '</span>';
    if (this.flat) {
      var self = this;
      Object.keys(this.flatBtns).forEach(function (m) { var b = self.flatBtns[m], has = b.querySelector('.seal'); if (self.st.done[m] && !has) b.appendChild(el('span', 'seal', '✓')); if (!self.st.done[m] && has) has.remove(); });
    }
  };
  G.toast = function (txt, ms) { var t = this.toastEl; t.textContent = txt; t.style.display = 'block'; clearTimeout(this._tt); this._tt = setTimeout(function () { t.style.display = 'none'; }, ms || 2600); };

  G.formsPanel = function (q) {
    if (!q.forms) return null;
    var wrap = el('div'), b = el('button', 'k3-formsbtn'); b.type = 'button'; b.textContent = '📖 See all the forms' + (q.forms.verb ? ' · ' + q.forms.verb : ''); wrap.appendChild(b);
    var f = el('div', 'k3-forms'); f.appendChild(el('h4', null, q.forms.title));
    var tb = el('table'); q.forms.rows.forEach(function (row) { var tr = el('tr'); tr.appendChild(el('td', null, row[0])); var td = el('td'); td.innerHTML = row[1]; tr.appendChild(td); tb.appendChild(tr); });
    f.appendChild(tb); if (q.forms.note) f.appendChild(el('p', null, q.forms.note)); wrap.appendChild(f);
    b.addEventListener('click', function () { f.classList.toggle('show'); });
    wrap.open = function () { f.classList.add('show'); };
    return wrap;
  };

  // open a painting: walk to the guide's spot, the visitor turns, Lucas comes over, and the station starts with TEACH
  G.openStation = function (mod) {
    var s = this.station(mod); if (!s) return;
    this.cur = { mod: mod, s: s, qi: 0 }; this.panelOpen = true; this.panel.classList.add('on');
    if (!this.flat) {
      var vp = this.at(mod, 2.3, 4.6), wy = this.wallYaw(mod);
      this.goto = { x: vp.x, z: vp.z, yaw: wy, pitch: 0 };   // the camera looks straight at the wall: the painting sits left, the panel right
      this.lucasTo(mod);
    }
    if (this.st.done[mod]) this.renderRecap(s); else this.renderTeach(s);
  };
  G.stationHead = function (s, step) {
    var p = this.panel; p.innerHTML = '';
    p.appendChild(el('div', 'k3-kick', s.title));
    var sub = el('div', 'k3-sub'); if (s.ptitle) { sub.appendChild(el('i', 'k3-pt', s.ptitle)); sub.appendChild(document.createTextNode(' · ' + s.partist + ', ' + s.pyear)); } else sub.textContent = s.painting; p.appendChild(sub);
    var steps = el('div', 'k3-steps'); steps.innerHTML = ['1 · Lucas teaches', '2 · Answer the visitor', '3 · Why'].map(function (x, i) { return i === step ? '<b>' + x + '</b>' : x; }).join(' &nbsp;›&nbsp; ');
    p.appendChild(steps);
    return p;
  };
  // the painting's story, as Lucas told it: Spanish beside English, open or folded (teach panel and every question)
  G.ctxBox = function (s, open) {
    var C = s.cuadro; if (!C) return null;
    var d = document.createElement('details'); d.className = 'k3-ctx'; if (open) d.open = true;
    var sm = document.createElement('summary'); sm.textContent = '🖼 Sobre el cuadro · what Lucas told you about the painting'; d.appendChild(sm);
    var g = el('div', 'k3-ctxg'), es = el('div', 'es', C.es); es.lang = 'es'; g.appendChild(es); g.appendChild(el('div', 'en', C.en)); d.appendChild(g);
    return d;
  };
  G.repasoCard = function (s, asToggle) {   // David 2026-12-11: a short review of the module's main concept
    var R = s.repaso; if (!R) return null;
    var box = asToggle ? document.createElement('details') : el('div'); box.className = 'k3-rep';
    if (asToggle) { var sm = document.createElement('summary'); sm.textContent = '📖 Repaso · Módulo ' + s.mod + ' (the rule from this module)'; box.appendChild(sm); }
    else box.appendChild(el('div', 'rh', R.title));
    var ul = el('ul'); (R.points || []).forEach(function (t) { var li = el('li'); li.innerHTML = t; ul.appendChild(li); }); box.appendChild(ul);
    if (R.table) { var tb = el('table'), tr = el('tr'); R.table.head.forEach(function (h) { tr.appendChild(el('th', null, h)); }); tb.appendChild(tr);
      R.table.rows.forEach(function (r) { var t = el('tr'); r.forEach(function (c, i) { t.appendChild(el(i ? 'td' : 'th', i ? 'f' : 'p', c)); }); tb.appendChild(t); }); tb.lang = 'es'; box.appendChild(tb); }
    if (R.examples) { var ex = el('div', 'rex'); R.examples.forEach(function (e) { var d = el('div'), a = el('div', 'es'); a.innerHTML = e[0]; a.lang = 'es'; d.appendChild(a); d.appendChild(el('div', 'en', e[1])); ex.appendChild(d); }); box.appendChild(ex); }
    return box;
  };
  G.renderTeach = function (s) {
    var self = this, p = this.stationHead(s, 0), T = s.teach, C = s.cuadro, A = s.ahora;
    p.appendChild(el('p', null, s.visitor.name + ' is looking at this painting and has ' + s.qs.length + ' questions. First, Lucas shows you the rule you need. Then he tells you about the painting.'));
    var v = this.videoBox(p, T.video, T.say, C ? '⟲ Replay Lucas (rule)' : null), cap = v._cap, bar = v._bar, which = 'rule', seen = false;
    var rc = this.repasoCard(s, false);
    var mv = this.mVid('mirando', true, 'Martina looks at the painting with you.'); mv._v.pause();
    if (rc) { var tw = el('div', 'k3-tw'), c1 = el('div', 'k3-twv'), c2 = el('div', 'k3-twr'); p.insertBefore(tw, v._box); c1.appendChild(v._box); c1.appendChild(cap); c1.appendChild(bar); c2.appendChild(mv); c2.appendChild(rc); tw.appendChild(c1); tw.appendChild(c2); }
    else p.insertBefore(mv, v._box.nextSibling);
    var mSync = function () { if (!mv.isConnected) return; if (v.paused || v.ended) mv.play(); else mv._v.pause(); };
    ['play', 'playing', 'pause', 'ended'].forEach(function (e) { v.addEventListener(e, function () { setTimeout(mSync, 30); }); });
    setTimeout(mSync, 400);
    var ruleCap = T.say, cuadroCap = function () {
      cap.innerHTML = '';
      var a = el('div', null, C.es); a.lang = 'es'; cap.appendChild(a); cap.appendChild(el('div', 'k3-capen', C.en));
      if (A) { var b = el('div', 'k3-capah', A.say); b.lang = 'es'; cap.appendChild(b); }
    };
    var play = function (src, kind) {
      which = kind; self.stopVideo(); try { self.audio.pause(); } catch (e) {}
      v.src = self.base + src; v.poster = self.base + src.replace(/\.mp4$/, '.jpg');
      if (kind === 'rule') cap.textContent = ruleCap; else cuadroCap();
      slow(v); var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
    };
    var rule = el('div', 'k3-rule'); rule.appendChild(el('div', null, T.en));
    var ex = el('div', 'k3-ex', T.es); ex.lang = 'es'; rule.appendChild(ex); rule.appendChild(el('div', 'k3-exen', T.esEn)); p.appendChild(rule);
    var cb = this.ctxBox(s, true); if (cb) p.appendChild(cb);
    var bub = null;
    if (A) { bub = el('div', 'k3-ahora'); bub.appendChild(el('b', null, 'Lucas: ')); var bt = el('span', null, A.say); bt.lang = 'es'; bub.appendChild(bt); p.appendChild(bub); }
    var go = el('button', 'k3-btn main', '▶ Answer ' + s.visitor.name + '’s questions'); go.type = 'button'; p.appendChild(go);
    var nudge = function () {
      if (!self.cur || self.cur.mod !== s.mod || !go.isConnected) return;
      if (bub) bub.classList.add('on'); go.classList.add('k3-pulse'); self.lucasDo('point');
      try { go.focus({ preventScroll: true }); } catch (e) {}
    };
    if (C) {
      var rp2 = el('button', null, '⟲ Replay Lucas (painting)'); rp2.type = 'button'; bar.insertBefore(rp2, v._rp.nextSibling);
      v._rp.onclick = function () { play(T.video, 'rule'); };
      rp2.onclick = function () { play(C.video, 'cuadro'); };
      v._box.onclick = function () { if (v.paused) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } else v.pause(); };
      v.addEventListener('ended', function () {
        if (!go.isConnected) return;
        if (which === 'rule' && !seen) { seen = true; play(C.video, 'cuadro'); }
        else if (which === 'cuadro') nudge();
      });
    } else v.addEventListener('ended', nudge);
    var cl = el('button', 'k3-btn', 'Later'); cl.type = 'button'; cl.style.marginLeft = '8px'; p.appendChild(cl);
    go.onclick = function () { self.stopVideo(); self.renderQ(s, 0); };
    cl.onclick = function () { self.closePanel(); };
    setTimeout(function () { self.lucasDo('point'); }, 200);
  };
  function norm(t) { return String(t).toLowerCase().replace(/[.,;:!¡?¿]/g, '').replace(/\s+/g, ' ').trim(); }
  G.renderQ = function (s, i) {
    var self = this, q = s.qs[i], p = this.stationHead(s, 1); this.cur.qi = i; this.tries = 0;
    var vb = el('div', 'k3-visit'); vb.appendChild(el('div', 'who', s.visitor.name + ' asks · question ' + (i + 1) + ' of ' + s.qs.length));
    var qq = el('div', 'qq', q.q); qq.lang = 'es'; vb.appendChild(qq); vb.appendChild(el('div', 'en', q.qEn));
    var rb = el('button', 'k3-say', '🔊 Hear it again'); rb.type = 'button'; rb.style.marginTop = '4px'; vb.appendChild(rb); p.appendChild(vb);
    rb.onclick = function () { self.say(q.qAudio, 'v' + s.mod); };
    var cbq = this.ctxBox(s, true); if (cbq) p.appendChild(cbq);
    var rq = this.repasoCard(s, true); if (rq) p.appendChild(rq);
    this.say(q.qAudio, 'v' + s.mod);
    var why = el('div', 'k3-why'); why.style.display = 'none'; why.setAttribute('aria-live', 'polite');
    var fp = this.formsPanel(q);
    var miss = function (txt) {
      self.tries++; self.st.asked = self.st.asked || 0;
      why.className = 'k3-why no'; why.textContent = '✗ ' + txt; why.style.display = 'block';
      if (self.tries >= 2 && fp) fp.open();
    };
    var hit = function () {
      if (self.tries === 0) self.st.first++;
      self.save(); self.updateProg();
      why.className = 'k3-why ok'; why.textContent = '✓ ' + (q.type === 'tiles' ? q.why : q.whyOpt[q.right]); why.style.display = 'block';
      self.say(q.aAudio, 'lucas'); self.lucasDo('nod');
      var last = i === s.qs.length - 1, nx = el('button', 'k3-btn main', last ? '✓ Finish this painting' : 'Next question ▶'); nx.type = 'button';
      var row = el('div', 'k3-row'); row.appendChild(nx); p.insertBefore(row, why.nextSibling);
      nx.onclick = function () { if (last) self.stationDone(s); else self.renderQ(s, i + 1); };
      nx.focus && nx.focus({ preventScroll: true });
    };
    if (q.type === 'tiles') {
      p.appendChild(el('div', 'k3-inst', 'Build the answer: click the words in order (click a word in your answer to send it back; drag to move it). Not every word belongs.'));
      var ans = el('div', 'k3-ans'); ans.lang = 'es'; p.appendChild(ans);
      var bank = el('div', 'k3-bank'); bank.lang = 'es'; p.appendChild(bank);
      var locked = false, dragEl = null;
      var mk = function (w) {
        var b = el('button', 'k3-tile', w); b.type = 'button'; b.draggable = true; b.dataset.w = w;
        b.onclick = function () { if (locked) return; (b.parentNode === bank ? ans : bank).appendChild(b); why.style.display = 'none'; };
        b.addEventListener('dragstart', function (e) { if (locked) { e.preventDefault(); return; } dragEl = b; b.classList.add('drag'); try { e.dataTransfer.setData('text/plain', w); e.dataTransfer.effectAllowed = 'move'; } catch (x) {} });
        b.addEventListener('dragend', function () { b.classList.remove('drag'); dragEl = null; });
        return b;
      };
      [ans, bank].forEach(function (zone) {
        zone.addEventListener('dragover', function (e) {
          if (!dragEl) return; e.preventDefault();
          var after = null; Array.prototype.forEach.call(zone.children, function (c) { if (after || c === dragEl) return; var r = c.getBoundingClientRect(); if (e.clientY < r.bottom && (e.clientX < r.left + r.width / 2 || e.clientY < r.top)) after = c; });
          if (after) zone.insertBefore(dragEl, after); else zone.appendChild(dragEl);
        });
        zone.addEventListener('drop', function (e) { e.preventDefault(); why.style.display = 'none'; });
      });
      shuffle(q.tiles.concat(q.extras || [])).forEach(function (w) { bank.appendChild(mk(w)); });
      var row = el('div', 'k3-row'), ck = el('button', 'k3-btn main', 'Check'), clr = el('button', 'k3-btn', 'Clear'); ck.type = clr.type = 'button';
      row.appendChild(ck); row.appendChild(clr); p.appendChild(row);
      clr.onclick = function () { if (locked) return; Array.prototype.slice.call(ans.children).forEach(function (b) { bank.appendChild(b); }); why.style.display = 'none'; };
      ck.onclick = function () {
        if (locked) return;
        var words = Array.prototype.map.call(ans.children, function (b) { return b.dataset.w; });
        if (!words.length) { miss('Click the words to build your answer first.'); self.tries--; return; }
        if (norm(words.join(' ')) === norm(q.answer)) {
          locked = true; ans.classList.add('ok'); ans.innerHTML = ''; ans.textContent = q.answer; bank.innerHTML = ''; row.remove(); hit(); return;
        }
        var trap = words.filter(function (w) { return (q.extras || []).indexOf(w) >= 0; })[0];
        if (trap) miss(q.whyExtras[trap]);
        else if (words.length < q.tiles.length) miss('Not finished: the answer needs ' + q.tiles.length + ' words. ' + q.why);
        else miss('All the right words, but not in the right order. ' + (s.mod === 8 ? 'Two pronouns go before the verb: first to whom, then what.' : 'Start with who or what the sentence is about, then the verb.'));
      };
    } else {
      p.appendChild(el('div', 'k3-inst', 'Choose the form that completes the answer.'));
      var fr = el('div', 'k3-frame'); fr.lang = 'es'; var parts = q.frame.split('[___]');
      fr.appendChild(document.createTextNode(parts[0])); var gap = el('span', 'gap', '?'); fr.appendChild(gap); fr.appendChild(document.createTextNode(parts[1] || '')); p.appendChild(fr);
      var bt = el('div', 'k3-opts'); p.appendChild(bt); var done = false;
      shuffle(q.options.slice()).forEach(function (o) {
        var b = el('button', null, o); b.type = 'button'; b.lang = 'es'; bt.appendChild(b);
        b.onclick = function () {
          if (done || b.classList.contains('no')) return;
          if (o === q.right) { done = true; gap.textContent = o; Array.prototype.forEach.call(bt.children, function (x) { x.disabled = true; }); hit(); }
          else { b.classList.add('no'); miss(q.whyOpt[o]); }
        };
      });
    }
    p.appendChild(why);
    if (fp) p.appendChild(fp);
  };
  G.stationDone = function (s) {
    var self = this, mod = s.mod;
    this.st.done[mod] = 1; this.save(); this.drawBook(mod); this.updateProg();
    if (!this.flat) {
      var o = this.pageObjs[mod]; o.alive = .0001; o.aliveT = this.t; o.seal.visible = true; this.cat.party = this.t;
      this.lucasDo('clap');
    }
    this.sfx('vida.mp3', .8);
    try { document.dispatchEvent(new CustomEvent('martina:celebrate')); } catch (e) {}
    var p = this.stationHead(s, 2);
    p.appendChild(el('div', 'k3-fb ok', '✓ ¡Muchas gracias! ' + s.visitor.name + ' is happy, and ' + this.short(s) + ' comes alive.'));
    p.appendChild(this.mVid('bravo', false));
    p.appendChild(el('p', null, 'What you told ' + s.visitor.name + ':'));
    var ul = el('ul', 'k3-recap'); ul.lang = 'es'; s.qs.forEach(function (q) { ul.appendChild(el('li', null, q.answer)); }); p.appendChild(ul);
    var rule = el('div', 'k3-rule', s.grammar); p.appendChild(rule);
    var all = this.countDone() >= this.cfg.stations.length;
    var cl = el('button', 'k3-btn main', all ? '▶ All eight are guided!' : 'Close · choose another painting'); cl.type = 'button'; p.appendChild(cl);
    cl.onclick = function () { self.closePanel(); if (all && !self.st.finished) self.finish(); else if (!all) self.toast((8 - self.countDone()) + ' paintings still need a guide.', 2400); };
  };
  G.renderRecap = function (s) {
    var self = this, p = this.stationHead(s, 2);
    p.appendChild(el('div', 'k3-fb ok', '✓ You guided ' + s.visitor.name + ' here.'));
    this.videoBox(p, s.teach.video, s.teach.say);
    var ul = el('ul', 'k3-recap'); ul.lang = 'es'; s.qs.forEach(function (q) { ul.appendChild(el('li', null, q.answer)); }); p.appendChild(ul);
    var again = el('button', 'k3-btn', '↻ Answer again'), cl = el('button', 'k3-btn main', 'Close'); again.type = cl.type = 'button';
    var row = el('div', 'k3-row'); row.appendChild(cl); row.appendChild(again); p.appendChild(row);
    cl.onclick = function () { self.closePanel(); };
    again.onclick = function () { self.stopVideo(); self.renderQ(s, 0); };
  };
  G.finish = function () {
    var c = this.cfg, n = this.totalQs();
    this.st.finished = true; this.save();
    if (!this.flat) {
      this.curtainT = this.t; this.drawHistoria(); this.cat.dance = this.t; this.applause = this.t; this.lucasTo(null);
      var self = this; setTimeout(function () { self.lucasDo('clap'); }, 400);
      this.toast('¡Bravo! All eight visitors applaud. The curtain at the end of the gallery is open: Mi historia.', 5200);
    } else { this.toast('¡Bravo! All eight paintings are guided. Mi historia is open.', 4200); }
    this.sfx('aplauso.mp3', .7);
    this.bravo();
    try { document.dispatchEvent(new CustomEvent('martina:celebrate')); } catch (e) {}
    if (!this.st.reported) {
      this.st.reported = true; this.save();
      try { window.dispatchEvent(new CustomEvent('mw-game', { detail: { name: c.guideTitle, done: true, summary: 'Museum game score: ' + this.st.first + ' of ' + n + ' answers right on the first try (all 8 paintings guided)' } })); } catch (e) {}
    }
  };
  G.scoreLine = function () { return 'Museum game score: ' + this.st.first + ' of ' + this.totalQs() + ' answers right on the first try.'; };
  G.storyPanel = function (p) {   // the plain explanation + the three steps (finale and Mi historia)
    var self = this, st = this.storyStatus();
    p.appendChild(el('p', null, 'Your own story is the last painting in this museum. It is your Tarea oral for Módulo 9.'));
    p.appendChild(this.stepsBox(st));
    if (st.mine.length) { p.appendChild(el('p', null, 'Mi historia (your Tarea oral), as you wrote it in Lesson 9.04:')); var m = el('div', 'k3-mine'); m.lang = 'es'; m.textContent = st.mine.join('\n'); p.appendChild(m); }
    if (!this.checks) this.loadChecks(function () { if (self.panelOpen && p.isConnected && self.lastPanel) self.lastPanel(); });
  };
  G.bravo = function () {   // the finale message (text only)
    var self = this, p = this.panel; p.innerHTML = ''; this.panelOpen = true; p.classList.add('on'); this.lastPanel = function () { self.bravo(); };
    p.appendChild(el('div', 'k3-kick', 'Módulo 9 · the museum of the semester'));
    p.appendChild(el('div', 'k3-h', '¡Bravo, guía!'));
    p.appendChild(this.mVid('final', true));
    p.appendChild(el('p', null, 'All eight visitors are guided and all eight paintings are alive.' + (this.flat ? '' : ' The curtain at the end of the gallery is open.')));
    p.appendChild(el('p', 'k3-score', this.scoreLine()));
    this.storyPanel(p);
    var cl = el('button', 'k3-btn main', this.flat ? '📖 Mi historia' : 'Close'); cl.type = 'button'; p.appendChild(cl);
    cl.onclick = function () { if (self.flat) self.showHistoria(); else self.closePanel(); };
  };
  G.showHistoria = function () {
    var self = this, p = this.panel; p.innerHTML = ''; this.panelOpen = true; p.classList.add('on'); this.lastPanel = function () { self.showHistoria(); };
    p.appendChild(el('div', 'k3-kick', 'Módulo 9')); p.appendChild(el('div', 'k3-h', 'Mi historia · your Tarea oral'));
    this.storyPanel(p);
    p.appendChild(el('p', 'k3-score', this.scoreLine()));
    var cl = el('button', 'k3-btn', 'Close'); cl.type = 'button'; cl.onclick = function () { self.closePanel(); }; p.appendChild(cl);
  };
  G.catHearts = function () {   // pet Martina: a few hearts float up from her
    var self = this, r = this.cat.root;
    if (!this.heartTex) this.heartTex = this.canvasTex(128, 128, function (x, w, h) { x.clearRect(0, 0, w, h); x.font = '100px "Segoe UI Emoji", Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#e0245e'; x.fillText('❤', w / 2, h / 2 + 6); });
    for (var i = 0; i < 6; i++) (function (i) {
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: self.heartTex, transparent: true, depthWrite: false }));
      sp.scale.setScalar(.16 + Math.random() * .08); sp.position.set(r.position.x + (Math.random() - .5) * .4, .45, r.position.z + (Math.random() - .5) * .4);
      self.S.add(sp); (self.hearts = self.hearts || []).push({ s: sp, t0: self.t + i * .12, vx: (Math.random() - .5) * .2 });
    })(i);
  };
  G.tickHearts = function () {
    var self = this; if (!this.hearts) return;
    this.hearts = this.hearts.filter(function (h) { var e = self.t - h.t0; if (e < 0) { h.s.visible = false; return true; } h.s.visible = true;
      h.s.position.y = .45 + e * .55; h.s.position.x += h.vx * .016; h.s.material.opacity = Math.max(0, 1 - e / 1.6);
      if (e > 1.6) { self.S.remove(h.s); h.s.material.dispose(); return false; } return true; });
  };
  G.reset = function () {
    try { localStorage.removeItem(this.key()); } catch (e) {}
    this.closePanel();
    this.st = this.fresh(); this.st.started = true; this.st.welcomed = true; this.save();
    if (!this.flat) {
      this.cfg.stations.forEach(function (s) { var o = this.pageObjs[s.mod]; o.alive = 0; o.aliveT = 0; o.seal.visible = false; o.mat.uniforms.uAlive.value = 0; o.glow.material.opacity = 0; o.motes.material.opacity = 0; }, this);
      this.curtainT = 0; this.applause = 0;
      this.pos.set(-RW + 2.2, 0, 0); this.yaw = -Math.PI / 2; this.pitch = 0;
      this.cat.root.position.set(-RW + 2.6, 0, .8);
      if (this.lucas) { this.lucas.root.position.copy(this.lucas.home); this.lucas.target = null; this.lucas.root.rotation.y = this.lucas.homeYaw; }
    }
    this.restore();
  };

  /* ---------- per frame */
  // David 2026-12-11 ("Martina needs to be in this museum"): at a painting she sits beside Lucas, between him and the visitor,
  // facing the student; at the end she sits by the open curtain; otherwise she trots ahead of the student, in view.
  G.catTarget = function () {
    if (this.cur && this.cur.mod && this.pageObjs[this.cur.mod]) { var p = this.at(this.cur.mod, 1.05, .7); return { x: p.x, z: p.z }; }
    if (this.st && this.st.finished && this.curtainT) return { x: RW - 3.1, z: 1.35 };
    var s = Math.sin(this.yaw), c = Math.cos(this.yaw); return { x: this.pos.x - s * 2.0 + c * .55, z: this.pos.z - c * 2.0 - s * .55 };
  };
  G.collide = function (x, z) {
    x = clamp(x, -RW + .5, RW - .5); z = clamp(z, -RD + .7, RD - .7);
    (this.obstacles || []).forEach(function (o) {
      var dx = x - o.x, dz = z - o.z, px = o.hx + .3 - Math.abs(dx), pz = o.hz + .3 - Math.abs(dz);
      if (px > 0 && pz > 0) { if (px < pz) x += dx > 0 ? px : -px; else z += dz > 0 ? pz : -pz; }
    });
    for (var k in this.pageObjs) { var lp = this.pageObjs[k].lecPos, dx = x - lp.x, dz = z - lp.z, d = Math.hypot(dx, dz); if (d < .55 && d > 0) { x = lp.x + dx / d * .55; z = lp.z + dz / d * .55; } }
    return [x, z];
  };
  G.frame = function () {
    var dt = Math.min(.05, this.clock.getDelta()), t = (this.t += dt), self = this;
    if (!this.cardOn && !this.panelOpen) {
      var K = this.keys, fwd = (K.w || K.arrowup ? 1 : 0) - (K.s || K.arrowdown ? 1 : 0), turn = (K.a || K.arrowleft ? 1 : 0) - (K.d || K.arrowright ? 1 : 0);
      if (turn) this.yaw += turn * dt * 1.9;
      if (fwd) {
        var sp = SPEED * (K.shift ? 1.9 : 1) * fwd * dt, nx = this.pos.x - Math.sin(this.yaw) * sp, nz = this.pos.z - Math.cos(this.yaw) * sp, r = this.collide(nx, nz);
        this.pos.x = r[0]; this.pos.z = r[1];
      }
      this.moving = !!fwd;
    } else this.moving = false;
    // a station is open: glide to the guide's spot, facing the wall (painting on the left, panel on the right)
    if (this.goto) {
      var g = this.goto, k = Math.min(1, dt * 2.2);
      this.pos.x += (g.x - this.pos.x) * k; this.pos.z += (g.z - this.pos.z) * k;
      var d = g.yaw - this.yaw; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; this.yaw += d * k;
      this.pitch += (g.pitch - this.pitch) * k;
    }
    var bob = this.moving ? Math.sin(t * 8) * .025 : 0;
    this.cam.position.set(this.pos.x, EYE + bob, this.pos.z);
    var cp = Math.cos(this.pitch); this.cam.lookAt(this.pos.x - Math.sin(this.yaw) * cp, EYE + bob + Math.sin(this.pitch), this.pos.z - Math.cos(this.yaw) * cp);
    // paintings: alive effect
    for (var k2 in this.pageObjs) {
      var o = this.pageObjs[k2], u = o.mat.uniforms; u.uTime.value = t;
      if (o.alive > 0) {
        var e = o.aliveT < 0 ? 9 : t - o.aliveT, a = clamp(e / 2.2, 0, 1); u.uAlive.value = a; u.uLight.value = .92 + a * .18;
        o.glow.material.opacity = e < 3 ? Math.sin(Math.min(1, e / 3) * Math.PI) * .45 + a * .06 : .06 + .03 * Math.sin(t * 1.2 + o.i);
        o.frame.emissive.setRGB(.25 * a, .17 * a, .02 * a); o.motes.material.opacity = .55 * a;
        var pa = o.motes.geometry.attributes.position; for (var m = 0; m < pa.count; m++) { var yy = pa.getY(m) + dt * .12; if (yy > 3.8) yy = 1.8; pa.setY(m, yy); } pa.needsUpdate = true;
      }
    }
    // the curtain opens at the end
    var cOpen = this.st.finished ? (this.curtainT ? clamp((t - this.curtainT) / 3, 0, 1) : 1) : 0;
    this.curL.position.x = -1.2 - cOpen * 1.5; this.curR.position.x = 1.2 + cOpen * 1.5; this.curL.scale.x = this.curR.scale.x = 1 - cOpen * .45;
    this.histLight.intensity = cOpen * 6;
    // hint
    var hint = '';
    if (!this.panelOpen && !this.cardOn) {
      if (!this.st.finished) hint = '🖼 Click any painting to guide its visitor · ' + this.countDone() + ' of 8 guided';
      else if (Math.hypot(this.pos.x - (RW - 1.6), this.pos.z) > 5) hint = '📖 The curtain is open: walk to the end of the gallery for Mi historia.';
    }
    if (hint !== this._hint) { this._hint = hint; this.nearEl.textContent = hint; this.nearEl.style.display = hint ? 'block' : 'none'; }
    if (this.mouse && !this.cardOn) { var hv = this.pick(this.mouse); this.cv.style.cursor = hv ? 'pointer' : 'grab'; }
    if (this.mus) this.mus.volume = this.duck ? .07 : .25;
    this.tickLucas(dt); this.tickVisitors(dt, t);
    this.cat.update(dt, t, this); this.tickHearts();
    this.R.render(this.S, this.cam);
    if (!this.tuned) { this.fpsAcc[0] += dt; this.fpsAcc[1]++; if (this.fpsAcc[0] > 4) { this.tuned = true; var fps = this.fpsAcc[1] / this.fpsAcc[0]; this.fps = fps; if (fps < 40 && this.pr > 1) { this.pr = Math.max(1, this.pr - .5); this.R.setPixelRatio(this.pr); this.resize(); this.tuned = false; this.fpsAcc = [0, 0]; } else if (fps < 30) { this.R.shadowMap.enabled = false; } } }
  };

  /* ---------- test helper: answer a station correctly, as a student would */
  G.debugStation = function (mod) {
    var s = this.station(mod); this.openStation(mod); this.st.done[mod] = 1; this.st.first += s.qs.length; this.save(); this.stationDone(s); return true;
  };

  var waiting = null;
  function script(src) { return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
  function loadThree(cb) {
    if (waiting) { waiting.push(cb); return; } waiting = [cb];
    var p = window.THREE ? Promise.resolve() : script(DIR + 'lib/three.min.js');
    p.then(function () { THREE = window.THREE; return THREE.GLTFLoader ? null : script(DIR + 'lib/gltf-loader.js'); })
      .then(function () { var w = waiting; waiting = null; w.forEach(function (f) { f(!!(THREE && THREE.GLTFLoader)); }); })
      .catch(function () { var w = waiting; waiting = null; w.forEach(function (f) { f(false); }); });
  }
  window.Cuaderno3D = {
    start: function (elm, cfgPath, pageBase, fail) {
      loadThree(function (ok) { if (!ok) { if (fail) fail(); return; } try { elm._cc3 = new Game(elm, cfgPath, pageBase, fail); } catch (e) { if (window.console) console.error(e); if (fail) fail(); } });
    },
    flat: function (elm, cfgPath, pageBase, fail) { try { elm._cc3 = new Game(elm, cfgPath, pageBase, fail, true); } catch (e) { if (window.console) console.error(e); if (fail) fail(); } }
  };
})();
