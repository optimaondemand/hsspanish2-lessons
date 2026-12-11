/* estancia.js v1 (first draft, 2026-12-09): "El patio de la estancia · ¿Qué había aquí?", a first-person 3D walk game for
   Spanish 2 S2, Lesson 3.03 (the imperfect of -ar, -er, -ir verbs and había). Approved idea A (David 2026-12-09).
   An Argentine estancia of the 1800s: a whitewashed house with a tiled roof and a veranda (la galería), a dirt patio, the
   pampa to the horizon. Grandma Elena stands by a bench under the veranda. Eight places of her childhood are FADED (grey,
   like an old pencil sketch, with a soft glowing ring on the ground).
   Round 1 · ¿Qué había aquí?  Elena says what used to be at one place ("Aquí había un ombú. Mi hermano Juan trepaba…");
       the student clicks that faded place (from any distance) and it comes back in colour, until the whole patio is restored.
   Round 2 · Dilo bien  The colours fade again. Each memory is written with its imperfect verb missing: choose the right
       form from three ("📖 See all the imperfect forms of …" panel, opens by itself after the 2nd wrong answer), hear it, then click
       the place to bring it back.
   Martina (3D) wanders the patio, naps on a poncho, can be petted, and celebrates at the end of each round
   (document 'martina:celebrate' at the end of Round 1; window 'mw-game' at the finish, as quienfue.js does).
   Controls: W S or up/down arrows walk, A D or left/right arrows turn, drag the mouse to look, click from any distance,
   E (or Space) = click what is at the centre dot, R = hear the last line again.
   All content (lines, options, hints, verb tables, positions) is in the config JSON; the scene pieces are drawn here.
   3D: three.js r158 (MIT) lib/three.min.js + lib/gltf-loader.js. Grandma: Microsoft Rocketbox (MIT), lib/people/.
   Horses and cows: Quaternius Farm Animals (CC0), bench and bucket + textures: Poly Haven (CC0), lib/estancia/ (CREDITS.txt).
   Table: Poly Haven (CC0), lib/comedor/. Martina: lib/martina/martina-blender.glb (course-made).
   Markup: <div class="estancia" data-cfg="m03/estancia-m03.json"></div>  (optional data-base = the s2/ folder).
   Test hook: ?esdebug -> window.__es. Practice only. */
(function () {
  'use strict';
  var SRC = (document.currentScript && document.currentScript.src) || '';
  var DIR = SRC ? SRC.replace(/[^\/]*$/, '') : '../../';
  var THREE;

  /* ------------------------------------------------------------------ look (same family as quienfue.js; es- prefix) */
  var CSS = [
    '.es3{font-family:"Segoe UI",Lato,Arial,sans-serif;color:#3b2a1a;border:2px solid #8a6a43;border-radius:6px;background:#f6eedb;margin:18px 0;overflow:hidden;user-select:none}',
    '.es3-head{display:flex;align-items:center;gap:12px;padding:8px 14px;background:linear-gradient(#fbf5e4,#efe2c2);border-bottom:2px solid #8a6a43;flex-wrap:wrap}',
    '.es3-title{font-family:Garamond,"Palatino Linotype","Book Antiqua",Georgia,serif;font-size:26px;color:#7a2e1c;line-height:1.05;font-weight:bold}',
    '.es3-title small{display:block;font-family:"Segoe UI",Arial,sans-serif;font-weight:600;font-size:13px;color:#6b5d4a;letter-spacing:.04em}',
    '.es3-btns{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}',
    '.es3-hb{font:600 14px "Segoe UI",Arial,sans-serif;border:2px solid #8a6a43;background:#fff8e6;color:#3b2a1a;border-radius:6px;padding:4px 10px;cursor:pointer}',
    '.es3-hb:hover{background:#fdeec8}',
    '.es3-stage{position:relative;background:#a9c7dd;overflow:hidden;outline:none}',
    '.es3-stage:focus-visible{box-shadow:inset 0 0 0 3px #e2b96b}',
    '.es3-stage canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}',
    '.es3-stage canvas.hot{cursor:pointer}.es3-stage canvas.drag{cursor:grabbing}',
    '.es3-obj{position:absolute;z-index:3;left:12px;top:12px;max-width:60%;background:rgba(43,29,18,.86);color:#fff5df;font:600 16px/1.35 "Segoe UI",Arial,sans-serif;padding:8px 14px;border-radius:10px;box-shadow:0 3px 10px rgba(0,0,0,.3)}',
    '.es3-obj b{color:#f3cf7a}',
    '.es3-prog{position:absolute;z-index:3;right:12px;top:12px;background:rgba(43,29,18,.86);color:#f3cf7a;font:700 15px "Segoe UI",Arial,sans-serif;padding:6px 12px;border-radius:14px}',
    '.es3-help{position:absolute;z-index:2;right:12px;top:52px;background:rgba(255,248,230,.92);color:#3b2a1a;font:13.5px/1.5 "Segoe UI",Arial,sans-serif;padding:6px 10px;border-radius:8px;border:1px solid #c9b58a;max-width:300px}',
    '.es3-help kbd,.es3-card kbd{font:700 12px "Segoe UI",Arial,sans-serif;border:1px solid #b9a77f;border-bottom-width:2px;border-radius:4px;padding:0 4px;background:#fff}',
    '.es3-help button{font:600 12px "Segoe UI";border:0;background:none;color:#7a2e1c;cursor:pointer;padding:0 0 0 6px;text-decoration:underline}',
    '.es3-panel{position:absolute;z-index:3;left:50%;bottom:14px;transform:translateX(-50%);width:min(720px,64%);background:rgba(30,20,12,.9);color:#fff;border-radius:12px;padding:10px 16px 12px;box-shadow:0 6px 20px rgba(0,0,0,.4);display:none}',
    '.es3-who{font:700 12px "Segoe UI",Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#f3cf7a}',
    '.es3-es{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:26px;line-height:1.25;color:#fff}',
    '.es3-en{font-size:16px;line-height:1.4;color:#e9dcc0;margin-top:3px}',
    '.es3-en.hint{color:#ffe08a;font-weight:600}.es3-en.bad{color:#ffb4a2;font-weight:700}.es3-en.good{color:#a8e6a1;font-weight:700}',
    '.es3-say{border:0;background:#f3cf7a;color:#2b1d10;border-radius:16px;height:32px;padding:0 12px;cursor:pointer;font:700 14px "Segoe UI",Arial,sans-serif;vertical-align:middle;margin:6px 8px 0 0}',
    '.es3-say:hover{background:#ffe3a0}.es3-say.alt{background:#fff8e6}',
    '.es3-choose{position:absolute;z-index:5;left:50%;top:auto;bottom:12px;transform:translateX(-50%);width:min(720px,80%);background:#fbf6ea;border:2px solid #8a6a43;border-radius:10px;padding:10px 18px;box-shadow:0 10px 30px rgba(0,0,0,.45);display:none;text-align:center}',
    '.es3-choose .k{font:700 12px "Segoe UI";letter-spacing:.14em;text-transform:uppercase;color:#a5482b}',
    '.es3-choose .s{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:24px;line-height:1.3;color:#3b2a1a;margin:6px 0 10px}',
    '.es3-choose .s mark{background:#ffe08a;color:inherit;padding:0 4px;border-radius:4px}',
    '.es3-choose .ask{font:700 16px "Segoe UI",Arial,sans-serif;color:#1f4f52;margin:0 0 8px}',
    '.es3-choose .pers{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}',
    '.es3-choose .pers button{font:600 15px "Segoe UI",Arial,sans-serif;padding:7px 12px;border:2px solid #2f6f73;background:#fff;color:#1f4f52;border-radius:8px;cursor:pointer}',
    '.es3-choose .pers button:hover{background:#e6f2f1}',
    '.es3-choose .pers button.no{border-color:#b9a77f;color:#9b8c70;background:#f1ead8;cursor:default;text-decoration:line-through}',
    '.es3-choose .who{display:inline-block;font:700 15px "Segoe UI",Arial,sans-serif;color:#fff;background:#2f6f73;border-radius:14px;padding:3px 12px;margin:0 0 8px}',
    '.es3-choose .s .gap{display:inline-block;min-width:120px;border-bottom:3px solid #a5482b;color:#a5482b}',
    '.es3-choose .opts{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}',
    '.es3-choose .opts button{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:26px;min-width:150px;padding:6px 16px;border:2px solid #2f6f73;background:#fff;color:#1f4f52;border-radius:10px;cursor:pointer}',
    '.es3-choose .opts button:hover{background:#e6f2f1}',
    '.es3-choose .opts button.no{border-color:#b9a77f;color:#9b8c70;background:#f1ead8;cursor:default;text-decoration:line-through}',
    '.es3-choose .fb{min-height:24px;margin-top:10px;font:600 16px "Segoe UI",Arial,sans-serif;color:#9b2c1c}',
    '.es3-choose .fb.hint{color:#6b4a00}',
    '.es3-choose .info{font:700 15px "Segoe UI",Arial,sans-serif;border:2px solid #8a6a43;background:#fff8e6;color:#3b2a1a;border-radius:16px;padding:5px 14px;cursor:pointer;margin:12px 8px 0 0}',
    '.es3-choose .info:hover{background:#fdeec8}',
    '.es3-label{position:absolute;transform:translate(-50%,-100%);pointer-events:none;background:#fff8e6;border:2px solid #2A9D5C;color:#1f4f52;font:700 15px "Segoe UI",Arial,sans-serif;padding:1px 9px;border-radius:12px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.25)}',
    '.es3-label.abu{border-color:#a5482b;color:#5e2214}',
    '.es3-tip{position:absolute;z-index:4;transform:translate(14px,8px);pointer-events:none;background:rgba(30,20,12,.88);color:#fff;font:600 14px "Segoe UI",Arial,sans-serif;padding:3px 9px;border-radius:8px;white-space:nowrap;display:none}',
    '.es3-tip i{font-style:normal;color:#f3cf7a}',
    '.es3-cross{position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:rgba(255,255,255,.85);box-shadow:0 0 0 2px rgba(0,0,0,.35);pointer-events:none}',
    '.es3-focus{position:absolute;left:50%;top:58px;transform:translateX(-50%);background:#a5482b;color:#fff;font:700 15px "Segoe UI",Arial,sans-serif;padding:6px 14px;border-radius:16px;display:none;pointer-events:none}',
    '.es3-card{position:absolute;z-index:6;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(30,20,12,.5)}',
    '.es3-card .in{width:min(640px,88%);background:#fbf6ea;border:2px solid #8a6a43;border-radius:10px;padding:20px 26px;box-shadow:0 10px 30px rgba(0,0,0,.45);max-height:92%;overflow:auto}',
    '.es3-card h3{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:32px;color:#7a2e1c;margin:0 0 4px}',
    '.es3-card p{font-size:16px;line-height:1.5;margin:8px 0}',
    '.es3-card .go{font:700 18px "Segoe UI",Arial,sans-serif;background:#7a2e1c;color:#fff;border:0;border-radius:999px;padding:10px 26px;cursor:pointer;margin-top:8px;box-shadow:0 0 0 3px #fff,0 0 0 5px #b8892e}',
    '.es3-card .go:hover{background:#5e2214}.es3-card .go.alt{background:#fff;color:#3b2a1a;box-shadow:0 0 0 2px #8a6a43}',
    '.es3-sketch .in{background:#fbf3dc;background-image:repeating-linear-gradient(transparent 0 33px,rgba(107,81,55,.18) 33px 34px);border:1px solid #c9b58a;box-shadow:0 12px 34px rgba(0,0,0,.5),inset 0 0 40px rgba(165,120,60,.18)}',
    '.es3-sketch h3{font-size:40px}',
    '.es3-sketch ol{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:20px;line-height:34px;margin:6px 0 10px;padding-left:28px}',
    '.es3-hearts{position:absolute;pointer-events:none;font-size:26px;color:#e0436b;animation:es3heart 1.6s ease-out forwards}',
    '@keyframes es3heart{0%{transform:translate(-50%,0) scale(.6);opacity:1}100%{transform:translate(-50%,-90px) scale(1.25);opacity:0}}',
    '.es3-conf{position:absolute;top:-16px;width:9px;height:14px;z-index:8;pointer-events:none;border-radius:2px}',
    '.es3-verb{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:7;width:min(540px,84%);background:#fbf3dc;background-image:repeating-linear-gradient(transparent 0 33px,rgba(107,81,55,.16) 33px 34px);border:1px solid #c9b58a;border-radius:8px;padding:14px 22px 16px;box-shadow:0 12px 34px rgba(0,0,0,.5),inset 0 0 40px rgba(165,120,60,.18);display:none}',
    '.es3-verb h4{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:26px;color:#7a2e1c;margin:0 0 6px}',
    '.es3-verb table{border-collapse:collapse;width:100%;font-size:19px}',
    '.es3-verb td{padding:4px 8px;border-bottom:1px solid rgba(107,81,55,.25)}',
    '.es3-verb td.p{color:#6b5d4a;font-size:16px;width:46%}',
    '.es3-verb td.f{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:24px;color:#3b2a1a}',
    '.es3-verb td.f em{font-style:normal;color:#c0392b;font-weight:bold;background:rgba(255,224,138,.6);border-radius:3px;padding:0 1px}',
    '.es3-verb .n{font-size:16px;color:#3b2a1a;margin:10px 0 4px}',
    '.es3-verb button{font:700 15px "Segoe UI",Arial,sans-serif;background:#7a2e1c;color:#fff;border:0;border-radius:999px;padding:7px 22px;cursor:pointer;margin-top:6px}',
    '.es3-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#3b2a1a;font-size:18px;text-align:center;padding:20px}',
    '.es3:fullscreen{display:flex;flex-direction:column;width:100vw;height:100vh;margin:0;border:0;border-radius:0}',
    '.es3:fullscreen .es3-stage{flex:1}'
  ].join('\n');
  function addCSS() { if (document.getElementById('es3-css')) return; var s = document.createElement('style'); s.id = 'es3-css'; s.textContent = CSS; document.head.appendChild(s); }
  function h(tag, cls, html, p) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (p) p.appendChild(e); return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rnd(i, k) { var v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }

  /* ------------------------------------------------------------------ sounds made in the browser */
  var AC = null, MASTER = null, muted = false;
  try { muted = localStorage.getItem('dg-muted') === '1'; } catch (e) {}
  function ctx() { if (!AC) { var C = window.AudioContext || window.webkitAudioContext; if (C) { AC = new C(); MASTER = AC.createGain(); MASTER.gain.value = muted ? 0 : 1; MASTER.connect(AC.destination); } } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
  function tone(f, t, dur, type, vol) {
    var a = ctx(); if (!a) return;
    var o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f, t0);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + .015); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(MASTER); o.start(t0); o.stop(t0 + dur + .05);
  }
  function chime() { [659.25, 987.77, 1318.5].forEach(function (f, i) { tone(f, i * .09, 1.1, 'sine', .14); tone(f * 2, i * .09, .5, 'sine', .03); }); }
  function sparkleSound() { [1318.5, 1568, 1975.5, 2637].forEach(function (f, i) { tone(f, i * .07, .5, 'sine', .05); }); }
  function soft() { tone(330, 0, .35, 'triangle', .09); tone(294, .16, .45, 'triangle', .08); }
  function pop() { tone(880, 0, .12, 'sine', .08); }

  /* ------------------------------------------------------------------ small model kit */
  var MAT = {};
  function mat(c, r, extra) { var k = c + '|' + r + (extra ? JSON.stringify(extra) : ''); if (MAT[k]) return MAT[k]; var o = { color: c, roughness: r == null ? .7 : r, metalness: 0 }; if (extra) for (var e in extra) o[e] = extra[e]; return (MAT[k] = new THREE.MeshStandardMaterial(o)); }
  function M(geo, m, sx, sy, sz, x, y, z, rx, ry, rz, p) { var o = new THREE.Mesh(geo, m); o.scale.set(sx, sy, sz); o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); o.castShadow = true; o.receiveShadow = true; if (p) p.add(o); return o; }
  function canvasTex(w, hh, draw) { var c = document.createElement('canvas'); c.width = w; c.height = hh; draw(c.getContext('2d'), w, hh); var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
  function bbox(o) { o.updateMatrixWorld(true); return new THREE.Box3().setFromObject(o); }
  // a cylinder from point a to point b (branches, spokes, posts)
  function rod(a, b, r0, r1, m, p, seg) {
    var A = new THREE.Vector3().fromArray(a), B = new THREE.Vector3().fromArray(b), d = B.clone().sub(A), L = d.length();
    var o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, L, seg || 10), m); o.position.copy(A).addScaledVector(d, .5);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); o.castShadow = true; o.receiveShadow = true; if (p) p.add(o); return o;
  }
  var GB, GS;

  /* ------------------------------------------------------------------ the eight places, drawn in code (or with a model) */
  var PLACE = {
    ombu: function (G) {                                    // the ombú: a huge, bulging trunk, thick low branches, a wide dark crown
      var g = new THREE.Group(), bark = mat('#8a7a66', .95), leaf = mat('#3f6a2c', .85), leaf2 = mat('#4f7d36', .85);
      var base = new THREE.LatheGeometry([[0, 0], [1.55, 0], [1.35, .25], [1.05, .7], [.95, 1.4], [.9, 2.1], [.75, 2.6], [0, 2.7]].map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 18);
      var tr = M(base, bark, 1, 1, 1, 0, 0, 0, 0, 0, 0, g);
      for (var i = 0; i < 7; i++) { var a = i / 7 * Math.PI * 2 + .3; rod([Math.cos(a) * .7, .1, Math.sin(a) * .7], [Math.cos(a) * 1.9, .02, Math.sin(a) * 1.9], .38, .12, bark, g, 8); }   // the great roots
      var br = [[2.6, 3.9, .4], [-2.4, 3.6, .9], [.6, 4.1, -2.5], [-1, 3.8, 2.3], [1.6, 4.4, 2.0], [-1.9, 4.3, -1.6]];
      br.forEach(function (b) { rod([0, 2.3, 0], b, .42, .16, bark, g, 8); rod(b, [b[0] * 1.45, b[1] + .9, b[2] * 1.45], .16, .07, bark, g, 6); });
      var ico = new THREE.IcosahedronGeometry(1, 1);
      for (i = 0; i < 34; i++) {
        var ang = rnd(i, 1) * Math.PI * 2, rr = Math.sqrt(rnd(i, 2)) * 4.6, y = 4.6 + rnd(i, 3) * 2.2 - rr * .25, s = 1.2 + rnd(i, 4) * 1.1;
        M(ico, i % 3 ? leaf : leaf2, s * 1.25, s * .8, s * 1.25, Math.cos(ang) * rr, y, Math.sin(ang) * rr, rnd(i, 5), rnd(i, 6) * 3, 0, g);
      }
      g.userData.hitR = 4; return g;
    },
    carreta: function () {                                  // the ox cart: two tall wheels, a long pole, an arched cover of hide
      var g = new THREE.Group(), wood = mat('#6b4a2c', .85), dark = mat('#3e2a18', .8), hide = mat('#b89c72', .95);
      var R = 1.15;
      [-1, 1].forEach(function (s) {
        var w = new THREE.Group(); w.position.set(0, R, s * .95); g.add(w);
        M(new THREE.TorusGeometry(R, .07, 8, 36), dark, 1, 1, 1, 0, 0, 0, 0, 0, 0, w);
        M(new THREE.CylinderGeometry(.16, .16, .32, 14), wood, 1, 1, 1, 0, 0, 0, Math.PI / 2, 0, 0, w);
        for (var k = 0; k < 12; k++) { var a = k / 12 * Math.PI * 2; rod([0, 0, 0], [Math.cos(a) * R, Math.sin(a) * R, 0], .035, .03, wood, w, 6); }
      });
      M(new THREE.CylinderGeometry(.07, .07, 2.1, 10), dark, 1, 1, 1, 0, R, 0, Math.PI / 2, 0, 0, g);               // the axle
      M(GB, wood, 3.4, .12, 1.5, -.3, R + .25, 0, 0, 0, 0, g);                                                  // the bed
      M(GB, wood, 3.4, .5, .06, -.3, R + .55, .74, 0, 0, 0, g); M(GB, wood, 3.4, .5, .06, -.3, R + .55, -.74, 0, 0, 0, g);
      var cov = new THREE.CylinderGeometry(.85, .85, 3.0, 20, 1, true, -Math.PI / 2, Math.PI);
      var c = M(cov, new THREE.MeshStandardMaterial({ color: '#b89c72', roughness: .95, side: THREE.DoubleSide }), 1, 1, 1, -.3, R + .55, 0, 0, 0, Math.PI / 2, g);
      for (var r = 0; r < 4; r++) M(new THREE.TorusGeometry(.86, .03, 6, 20, Math.PI), dark, 1, 1, 1, -1.7 + r * .95, R + .55, 0, 0, Math.PI / 2, 0, g);
      rod([1.3, R + .2, 0], [5.2, .55, 0], .07, .06, wood, g, 8);                                               // the long pole (el pértigo)
      M(GB, wood, .12, .12, 1.6, 4.9, .62, 0, 0, 0, 0, g);                                                      // the yoke
      g.userData.hitR = 2.6; return g;
    },
    caballos: function (G) {                                // two horses at a hitching rail (el palenque)
      var g = new THREE.Group(), post = mat('#5e4128', .9);
      rod([-.2, 0, -1.6], [-.2, 1.15, -1.6], .09, .08, post, g); rod([-.2, 0, 1.6], [-.2, 1.15, 1.6], .09, .08, post, g); rod([-.2, 1.05, -1.7], [-.2, 1.05, 1.7], .06, .06, post, g);
      [[.9, -.75, '#6b4226'], [.9, .85, '#3a2a20']].forEach(function (q, i) { var hz = G.animal('horse', 1.6, q[2], 'Idle', i); hz.position.set(q[0], 0, q[1]); hz.rotation.y = -Math.PI / 2; g.add(hz); });
      g.userData.hitR = 2.4; return g;
    },
    vacas: function (G) {                                   // cows far off in a corral of wooden posts ("Allí")
      var g = new THREE.Group(), post = mat('#5e4128', .9);
      var W = 9, D = 6;
      for (var x = -W / 2; x <= W / 2 + .01; x += 1.5) { rod([x, 0, -D / 2], [x, 1.2, -D / 2], .08, .07, post, g, 6); rod([x, 0, D / 2], [x, 1.2, D / 2], .08, .07, post, g, 6); }
      for (var z = -D / 2 + 1.5; z < D / 2; z += 1.5) { rod([-W / 2, 0, z], [-W / 2, 1.2, z], .08, .07, post, g, 6); rod([W / 2, 0, z], [W / 2, 1.2, z], .08, .07, post, g, 6); }
      [[-W / 2, -D / 2, W / 2, -D / 2], [-W / 2, D / 2, W / 2, D / 2], [-W / 2, -D / 2, -W / 2, D / 2], [W / 2, -D / 2, W / 2, D / 2]].forEach(function (e) { [.55, 1.0].forEach(function (y) { rod([e[0], y, e[1]], [e[2], y, e[3]], .045, .045, post, g, 6); }); });
      [[-2.5, -1, .6, '#f1eadf'], [.2, .9, 2.2, '#5b3a24'], [2.6, -1.2, -1.2, '#f1eadf'], [-.6, -1.6, 3.0, '#2d2622']].forEach(function (q, i) { var c = G.animal('cow', 1.45, q[3], 'Idle', i + 3); c.position.set(q[0], 0, q[1]); c.rotation.y = q[2]; g.add(c); });
      g.userData.hitR = 5; return g;
    },
    mate: function () {                                     // the gauchos' fire (el fogón): stones, the kettle, a mate gourd, stools, a saddle
      var g = new THREE.Group(), stone = mat('#8d867a', .95), iron = mat('#3a3633', .5, { metalness: .5 }), wood = mat('#6b4a2c', .85);
      for (var i = 0; i < 11; i++) { var a = i / 11 * Math.PI * 2; M(new THREE.DodecahedronGeometry(.17, 0), stone, 1, .7, 1, Math.cos(a) * .62, .08, Math.sin(a) * .62, rnd(i, 7), rnd(i, 8), 0, g); }
      M(new THREE.CylinderGeometry(.55, .58, .04, 20), mat('#4a4038', 1), 1, 1, 1, 0, .02, 0, 0, 0, 0, g);
      for (i = 0; i < 4; i++) rod([Math.cos(i * 1.7) * .4, .05, Math.sin(i * 1.7) * .4], [-Math.cos(i * 1.7) * .25, .16, -Math.sin(i * 1.7) * .25], .05, .04, mat('#3d2a1a', .9), g, 6);
      var emb = new THREE.PointLight('#ff9a3c', 1.4, 3, 2); emb.position.set(0, .3, 0); g.add(emb);
      M(new THREE.SphereGeometry(.07, 10, 8), mat('#ff7a2c', .6, { emissive: '#ff5a1c', emissiveIntensity: 1.2 }), 1.6, .5, 1.2, 0, .1, 0, 0, 0, 0, g);
      var k = new THREE.Group(); k.position.set(.18, .14, .05); g.add(k);                                       // the kettle (la pava)
      M(new THREE.CylinderGeometry(.11, .14, .2, 16), iron, 1, 1, 1, 0, .1, 0, 0, 0, 0, k); M(new THREE.SphereGeometry(.11, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), iron, 1, .5, 1, 0, .2, 0, 0, 0, 0, k);
      rod([.1, .12, 0], [.24, .24, 0], .025, .015, iron, k, 6); M(new THREE.TorusGeometry(.08, .012, 6, 16, Math.PI), iron, 1, 1, 1, 0, .25, 0, 0, 0, 0, k);
      var mg = new THREE.Group(); mg.position.set(-.95, .46, .55); g.add(mg);                                    // the mate gourd and its straw (la bombilla)
      M(new THREE.SphereGeometry(.07, 14, 10), mat('#7a5a2a', .7), 1, 1.15, 1, 0, 0, 0, 0, 0, 0, mg); rod([0, .05, 0], [.04, .2, .02], .007, .007, mat('#c9c2b5', .3, { metalness: .8 }), mg, 6);
      [[-.95, .55], [.9, .7], [.2, -1.05]].forEach(function (q) { M(new THREE.CylinderGeometry(.2, .22, .38, 14), wood, 1, 1, 1, q[0], .19, q[1], 0, 0, 0, g); });   // low stools (bancos de madera)
      var sd = new THREE.Group(); sd.position.set(-.2, 0, 1.15); sd.rotation.y = .4; g.add(sd);                  // a saddle (el recado) on the ground, with a poncho
      M(GB, mat('#5a3620', .8), .7, .22, .5, 0, .11, 0, 0, 0, 0, sd); M(GB, mat('#9b2d23', .95), .8, .04, .62, 0, .24, 0, 0, 0, .05, sd);
      g.userData.hitR = 1.7; return g;
    },
    merienda: function (G) {                                // the afternoon table: bread, milk, cups
      var g = new THREE.Group();
      if (G.tableProto) { var t = G.tableProto.clone(); g.add(t); }
      var TOP = .76, cloth = mat('#f6f0e2', .95);
      M(GB, cloth, 1.5, .01, .85, 0, TOP + .006, 0, 0, 0, 0, g);
      var bread = mat('#c98a4a', .8);
      M(new THREE.SphereGeometry(.16, 16, 10), bread, 1.3, .55, .8, -.3, TOP + .07, .05, 0, .3, 0, g); M(new THREE.SphereGeometry(.12, 14, 10), bread, 1.2, .55, .8, -.05, TOP + .055, -.12, 0, -.4, 0, g);
      M(new THREE.CylinderGeometry(.18, .14, .04, 20), mat('#e9e2d0', .5), 1, 1, 1, -.2, TOP + .02, 0, 0, 0, 0, g);
      var clay = mat('#a4552f', .8); M(new THREE.CylinderGeometry(.08, .1, .26, 18), clay, 1, 1, 1, .35, TOP + .13, .05, 0, 0, 0, g);          // the milk jug
      M(new THREE.CircleGeometry(.075, 18), mat('#fbfaf5', .4), 1, 1, 1, .35, TOP + .262, .05, -Math.PI / 2, 0, 0, g);
      [[.1, .25], [.55, -.22], [-.55, .25]].forEach(function (q) { M(new THREE.CylinderGeometry(.045, .038, .09, 14), mat('#efe9da', .4), 1, 1, 1, q[0], TOP + .045, q[1], 0, 0, 0, g); });
      [[-.55, -.6], [.55, -.6], [-.55, .6], [.55, .6]].forEach(function (q) { M(new THREE.CylinderGeometry(.18, .2, .45, 14), mat('#6b4a2c', .85), 1, 1, 1, q[0] * 1.05, .225, q[1] * 1.15, 0, 0, 0, g); });
      g.userData.hitR = 1.4; return g;
    },
    muneca: function (G) {                                  // a bench with a rag doll (la muñeca) on it
      var g = new THREE.Group();
      if (G.benchProto) { var b = G.benchProto.clone(); g.add(b); }
      var d = new THREE.Group(); d.position.set(.25, G.benchSeat || .45, .02); d.rotation.set(-.15, -.3, 0); d.scale.setScalar(1.6); g.add(d);
      M(new THREE.ConeGeometry(.1, .2, 14), mat('#b23a48', .9), 1, 1, 1, 0, .1, 0, 0, 0, 0, d);                // the dress
      M(new THREE.SphereGeometry(.055, 14, 10), mat('#f1d6b8', .8), 1, 1, 1, 0, .25, 0, 0, 0, 0, d);
      M(new THREE.SphereGeometry(.058, 14, 10, 0, Math.PI * 2, 0, Math.PI / 1.8), mat('#4a2a14', .9), 1, 1, 1, 0, .26, -.008, 0, 0, 0, d);
      rod([-.05, .16, 0], [-.11, .06, .03], .015, .015, mat('#f1d6b8', .8), d, 6); rod([.05, .16, 0], [.11, .06, .03], .015, .015, mat('#f1d6b8', .8), d, 6);
      M(new THREE.TorusGeometry(.03, .008, 6, 14), mat('#2f6f73', .8), 1, 1, 1, 0, .31, -.01, 0, 0, 0, d);
      g.userData.hitR = 1.0; return g;
    },
    pelota: function () {                                   // a leather ball in the patio, and a kite string lying by it
      var g = new THREE.Group();
      var t = canvasTex(256, 128, function (x, w, hh) { x.fillStyle = '#a5672f'; x.fillRect(0, 0, w, hh); x.strokeStyle = '#5a3417'; x.lineWidth = 4; for (var i = 0; i < 8; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.bezierCurveTo(i * 32 + 18, hh * .35, i * 32 - 18, hh * .65, i * 32, hh); x.stroke(); } x.beginPath(); x.moveTo(0, hh / 2); x.lineTo(w, hh / 2); x.stroke(); });
      M(new THREE.SphereGeometry(.17, 24, 16), new THREE.MeshStandardMaterial({ map: t, roughness: .6 }), 1, 1, 1, 0, .17, 0, 0, 0, 0, g);
      g.userData.hitR = .8; return g;
    }
  };

  /* ------------------------------------------------------------------ Martina, the course cat, in 3D (copied from quienfue.js v3,
     her places adapted to the patio). Clips: idle, walk, sit, jump, sleep, celebrate. Faces +Z; paws on y = 0. */
  var CAT_SCALE = .46, CAT_CLIP_SPEED = .242, CAT_WALK = .22;
  function Cat(url) {
    var self = this, root = this.root = new THREE.Group();
    this.J = { head: new THREE.Object3D() }; this.J.head.position.set(0, .3, .12); root.add(this.J.head);
    var hit = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ visible: false }));
    hit.scale.set(.22, .22, .3); hit.position.set(0, .18, 0); hit.userData.hit = { kind: 'cat' }; root.add(hit); this.meshes = [hit];
    this.goal = 'sleep'; this.walk = 0; this.purrUntil = 0; this.bounce = 0; this.lookW = 0; this.jumpT = null; this.cur = null;
    this.q = []; this.act = null; this.rest = 14; this.at = 'cushion';
    new THREE.GLTFLoader().load(url, function (g) {
      var m = self.model = g.scene; m.scale.setScalar(CAT_SCALE);
      m.traverse(function (x) {
        if (x.isMesh) { x.castShadow = true; x.receiveShadow = false; x.frustumCulled = false; }
        if (x.isBone) { var n = x.name.replace(/[^A-Za-z]/g, ''); if (n === 'head') self.headBone = x; if (n === 'root') self.rootBone = x;
          if (/^(lid|eye)[LR]$/.test(n)) (self.lidBones = self.lidBones || []).push(x); }
      });
      root.add(m); m.updateMatrixWorld(true);
      self.mixer = new THREE.AnimationMixer(m); self.acts = {};
      g.animations.forEach(function (c) { var a = self.mixer.clipAction(c); a.enabled = true; self.acts[c.name] = a; });
      if (self.rootBone) self.rootRest = self.rootBone.position.clone();
      var sl = self.acts.sleep; sl.play(); self.mixer.update(0);
      self.shutPose = (self.lidBones || []).map(function (b) { return [b, b.quaternion.clone(), b.scale.clone()]; }); sl.stop();
      var ry = root.rotation.y; root.rotation.y = 0; root.updateMatrixWorld(true);
      if (self.headBone) { var q = self.headBone.getWorldQuaternion(new THREE.Quaternion()).invert(); self.headFwd = new THREE.Vector3(0, 0, 1).applyQuaternion(q).normalize(); }
      root.rotation.y = ry; root.updateMatrixWorld(true);
      if (self.headBone) self.J.head = self.headBone;
      self.ready = true;
    }, undefined, function (e) { if (window.console) console.error('Martina model', e); });
  }
  Cat.prototype.clipFor = function () {
    var g = this.goal;
    if (this.jumpT != null) return 'jump';
    if (g === 'celebrate') return 'celebrate';
    if (g === 'sleep') return 'sleep';
    if (g === 'sit' || g === 'wash') return 'sit';
    return this.walk > .5 ? 'walk' : 'idle';
  };
  Cat.prototype.apply = function (t, cam, dt) {
    var r = this.root;
    if (!this.ready) return;
    var name = this.clipFor(), A = this.acts, a = A[name];
    if (name !== this.cur) {
      var prev = this.cur ? A[this.cur] : null;
      a.reset(); a.setEffectiveWeight(1); a.setEffectiveTimeScale(1);
      a.setLoop(name === 'jump' ? THREE.LoopOnce : THREE.LoopRepeat); a.clampWhenFinished = true; a.play();
      if (prev) prev.crossFadeTo(a, name === 'jump' || this.cur === 'jump' ? .12 : .3, false);
      this.cur = name;
    }
    if (name === 'walk') a.setEffectiveTimeScale(CAT_WALK / (CAT_CLIP_SPEED * CAT_SCALE));
    if (name === 'jump') { a.setEffectiveTimeScale(0); a.time = this.jumpT; }
    this.mixer.update(dt || 0);
    if (name === 'jump' && this.rootBone) this.rootBone.position.copy(this.rootRest);
    if (t < this.purrUntil && this.shutPose) this.shutPose.forEach(function (s) { s[0].quaternion.copy(s[1]); s[0].scale.copy(s[2]); });
    var hb = this.headBone, want = this.look && cam && name !== 'sleep' ? 1 : 0;
    this.lookW += (want - this.lookW) * Math.min(1, (dt || 0) * 4);
    if (hb && this.headFwd && this.lookW > .01) {
      r.updateMatrixWorld(true);
      var qw = hb.getWorldQuaternion(new THREE.Quaternion()), fwd = this.headFwd.clone().applyQuaternion(qw);
      var hp = hb.getWorldPosition(new THREE.Vector3()), cp = cam.getWorldPosition(new THREE.Vector3()), to = cp.sub(hp).normalize();
      var ang = fwd.angleTo(to); if (ang > 1.05) to = fwd.clone().lerp(to, 1.05 / ang).normalize();
      var turn = new THREE.Quaternion().setFromUnitVectors(fwd, to), full = new THREE.Quaternion().slerp(turn, this.lookW);
      var nw = full.multiply(qw), pq = hb.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
      hb.quaternion.copy(pq.multiply(nw));
    }
  };
  // where she goes: a ring of patio points, and things she jumps onto (positions come from the game: G.catPlaces)
  Cat.prototype.places = function (G) { return G.catPlaces; };
  Cat.prototype.nearestRing = function (R, x, z) { var b = 0, bd = 1e9; R.forEach(function (q, i) { var d = Math.hypot(q[0] - x, q[1] - z); if (d < bd) { bd = d; b = i; } }); return b; };
  Cat.prototype.plan = function (G) {
    var P = this.places(G), R = P.ring, q = this.q, self = this, here = this.root.position;
    function walkTo(x, z) { q.push({ k: 'walk', to: [x, z] }); }
    function ringPath(fromI, toI) { var n = R.length, fw = (toI - fromI + n) % n, bw = (fromI - toI + n) % n, st = fw <= bw ? 1 : -1, i = fromI; walkTo(R[i][0], R[i][1]); while (i !== toI) { i = (i + st + n) % n; walkTo(R[i][0], R[i][1]); } }
    var cur = this.at ? P.perch[this.at] : null;
    if (cur) q.push({ k: 'jump', to: [cur.at[0], 0, cur.at[1]] });
    var startI = cur ? cur.ring : this.nearestRing(R, here.x, here.z);
    var names = Object.keys(P.perch).concat(['floor']).filter(function (n) { return n !== self.at; });
    var pick = names[Math.floor(Math.random() * names.length)];
    if (this.forceNext) { pick = this.forceNext; this.forceNext = null; }
    if (pick === 'floor') { var fi = Math.floor(Math.random() * R.length); ringPath(startI, fi); q.push({ k: 'do', g: Math.random() < .5 ? 'wash' : 'sit', d: 6 + Math.random() * 5, look: true }); }
    else {
      var pp = P.perch[pick]; ringPath(startI, pp.ring);
      walkTo(pp.at[0], pp.at[1]); q.push({ k: 'jump', to: pp.up, perch: pick });
      if (pick === 'cushion') q.push({ k: 'do', g: 'sleep', d: 35 + Math.random() * 25 });
      else q.push({ k: 'do', g: Math.random() < .5 ? 'wash' : 'sit', d: 8 + Math.random() * 6, look: true });
    }
  };
  Cat.prototype.faceTo = function (x, z, dt, rate) {
    var r = this.root, want = Math.atan2(x - r.position.x, z - r.position.z), d = want - r.rotation.y;
    while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
    r.rotation.y += d * Math.min(1, dt * (rate || 6)); return Math.abs(d);
  };
  Cat.prototype.update = function (dt, t, G) {
    var r = this.root, cam = G.cam; this.now = t; this.jumpT = null;
    if (this.party) {
      var e = t - this.party; var pl = G.pos; this.faceTo(pl.x, pl.z, dt, 8); this.goal = e < 2.4 ? 'celebrate' : 'sit';
      this.look = e >= 2.4; this.walk = 0;
      if (e > 5) this.party = 0;
      this.apply(t, cam, dt); return;
    }
    if (this.petUntil && t < this.petUntil) { this.walk = 0; var pp = G.pos; if (!this.at || this.at === 'floor') this.faceTo(pp.x, pp.z, dt, 4); this.goal = this.goal === 'sleep' ? 'sit' : (this.act && this.act.k === 'jump' ? this.goal : 'sit'); this.look = true; this.apply(t, cam, dt); return; }
    if (this.petUntil) { this.petUntil = 0; if (this.act && this.act.k === 'do') this.act.until = t + 2; }
    var a = this.act;
    if (!a) {
      if (!this.q.length) { if (this.rest > 0) { this.rest -= dt; this.goal = this.at === 'cushion' ? 'sleep' : 'sit'; this.look = this.goal === 'sit'; } else this.plan(G); }
      if (this.q.length) { a = this.act = this.q.shift(); a.t0 = t; if (a.k === 'jump') a.from = r.position.clone(); if (a.k === 'do') a.until = t + a.d; }
    }
    this.walk += ((a && a.k === 'walk' && !a.wait ? 1 : 0) - this.walk) * Math.min(1, dt * 6); this.look = false;
    if (a && a.k === 'walk') {
      if (this.at) this.at = null;
      if (r.position.y > 0) r.position.y = Math.max(0, r.position.y - dt * 2.5);   // never walk in the air
      var dx = a.to[0] - r.position.x, dz = a.to[1] - r.position.z, dist = Math.hypot(dx, dz);
      var pl2 = G.pos, ahead = Math.hypot(r.position.x + dx / (dist || 1) * .35 - pl2.x, r.position.z + dz / (dist || 1) * .35 - pl2.z);
      a.wait = ahead < .55;
      this.goal = 'stand';
      if (!a.wait) {
        var turn = this.faceTo(a.to[0], a.to[1], dt, 7), sp = CAT_WALK * 1.6 * dt * (turn > .9 ? .3 : 1);
        if (dist <= sp) { r.position.x = a.to[0]; r.position.z = a.to[1]; this.act = null; }
        else { r.position.x += dx / dist * sp; r.position.z += dz / dist * sp; }
      } else { this.goal = 'sit'; this.look = true; this.faceTo(pl2.x, pl2.z, dt, 3); }
    } else if (a && a.k === 'jump') {
      var e2 = t - a.t0, D = .6, to = new THREE.Vector3(a.to[0], a.to[1], a.to[2]);
      this.jumpT = e2 < .4 ? e2 / .4 * 10 / 30 : e2 < .4 + D ? (11 + (e2 - .4) / D * 16) / 30 : Math.min(38, 27 + (e2 - .4 - D) / .3 * 11) / 30;
      if (e2 < .4) { this.goal = 'crouch'; this.faceTo(to.x, to.z, dt, 10); }
      else if (e2 < .4 + D) { this.goal = 'air'; var u = (e2 - .4) / D, top = Math.max(a.from.y, to.y) + .28;
        r.position.x = a.from.x + (to.x - a.from.x) * u; r.position.z = a.from.z + (to.z - a.from.z) * u;
        r.position.y = (1 - u) * (1 - u) * a.from.y + 2 * u * (1 - u) * (top * 2 - (a.from.y + to.y) / 2) + u * u * to.y; }
      else if (e2 < .4 + D + .3) { r.position.copy(to); this.goal = 'crouch'; }
      else { r.position.copy(to); this.act = null; this.at = a.perch || null; }
    } else if (a && a.k === 'do') {
      this.goal = a.g; this.look = !!a.look && a.g !== 'wash';
      if (t > a.until) { this.act = null; if (!this.q.length) this.rest = a.g === 'sleep' ? 0 : 10 + Math.random() * 12; }
    }
    this.apply(t, cam, dt);
  };
  Cat.prototype.land = function () { var a = this.act; if (a && a.k === 'jump') { this.root.position.set(a.to[0], a.to[1], a.to[2]); this.at = a.perch || null; this.act = null; } };
  Cat.prototype.pet = function (t) { this.land(); this.petUntil = t + 5; this.purrUntil = t + 2.6; if (this.act && this.act.k === 'walk') { this.q.unshift(this.act); this.act = null; } };
  Cat.prototype.celebrate = function (t) { this.land(); this.party = t; if (this.act && this.act.k === 'walk') { this.q.unshift(this.act); this.act = null; } };

  /* ------------------------------------------------------------------ Grandma Elena (Rocketbox, seated clips sit_idle / sit_talk) */
  var MIXERS = [];
  function Person(gltf, clipSrc) {   // clipSrc: another Rocketbox file whose standing clips (idle / talk) play on this skeleton (same Bip01 bone names)
    var m = this.model = gltf.scene; this.root = new THREE.Group(); this.root.add(m);
    // the Rocketbox export marks skin and clothes metalness 1: with nothing to reflect that renders almost black (David 2026-12-11: her face was very dark)
    m.traverse(function (x) { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; x.frustumCulled = false; (Array.isArray(x.material) ? x.material : [x.material]).forEach(function (mm) { if (mm && mm.metalness > 0) { mm.metalness = 0; mm.needsUpdate = true; } }); } });
    this.mixer = new THREE.AnimationMixer(m); MIXERS.push(this.mixer);
    var clips = {}; (clipSrc || gltf).animations.forEach(function (c) { clips[c.name] = c; });
    var self = this; this.bones = {};
    m.traverse(function (b) { if (!b.isBone && !/Bip0/.test(b.name)) return; var n = b.name; if (/[ _]Pelvis$/.test(n)) self.bones.pelvis = b; else if (/[ _]Head$/.test(n)) self.bones.head = b; });
    var ci = clips.idle || clips.sit_idle, ct = clips.talk || clips.sit_talk;
    this.idle = this.mixer.clipAction(ci); this.talk = ct ? this.mixer.clipAction(ct) : null;
    this.idle.play(); this.cur = this.idle;
  }
  Person.prototype.speak = function (on) {
    var to = on && this.talk ? this.talk : this.idle; if (to === this.cur) return;
    to.reset(); to.enabled = true; to.setEffectiveWeight(1); to.play(); this.cur.crossFadeTo(to, .4, false); this.cur = to;
  };

  /* ------------------------------------------------------------------ fading: a grey pencil-sketch look on every material of a place */
  function fadedMat(m) {
    var f = m.clone(); f.transparent = true; f.opacity = .55; f.depthWrite = true;
    if (f.emissive) f.emissive = new THREE.Color(0, 0, 0);
    f.onBeforeCompile = function (sh) {
      sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n float lum_ = dot(diffuseColor.rgb, vec3(.299,.587,.114));\n diffuseColor.rgb = mix(vec3(lum_), vec3(.93,.90,.84), .55);');
    };
    f.customProgramCacheKey = function () { return 'esfade'; };
    return f;
  }

  /* ------------------------------------------------------------------ the game */
  function Game(root, cfgPath, base) {
    if (/[?&]esdebug/.test(location.search)) window.__es = this;
    this.rootEl = root; this.cfgPath = cfgPath; this.base = base; this.key = 'estancia:' + cfgPath;
    this.keys = {}; this.yaw = 0; this.pitch = -.05; this.pos = null; this.spots = {};
    this.build();
  }
  var G = Game.prototype;

  G.build = function () {
    var self = this, box = this.box = h('div', 'es3', null, this.rootEl);
    var head = h('div', 'es3-head', null, box);
    this.titleEl = h('div', 'es3-title', 'El patio de la estancia<small>Loading…</small>', head);
    var btns = h('div', 'es3-btns', null, head);
    var mu = h('button', 'es3-hb', muted ? '&#128263; Sound off' : '&#128264; Sound on', btns); mu.type = 'button';
    mu.onclick = function () { muted = !muted; mu.innerHTML = muted ? '&#128263; Sound off' : '&#128264; Sound on'; try { localStorage.setItem('dg-muted', muted ? '1' : '0'); } catch (e) {} if (MASTER) MASTER.gain.value = muted ? 0 : 1; if (self.au) self.au.muted = muted; if (self.purrAu) self.purrAu.muted = muted; self.stage.focus(); };
    if (document.fullscreenEnabled && box.requestFullscreen) { var fs = h('button', 'es3-hb', '&#x26F6; Full screen', btns); fs.type = 'button'; fs.onclick = function () { if (document.fullscreenElement) document.exitFullscreen(); else box.requestFullscreen().catch(function () {}); }; }
    var so = h('button', 'es3-hb', '&#8635; Start over', btns); so.type = 'button'; so.onclick = function () { self.confirmRestart(); };
    this.stage = h('div', 'es3-stage', null, box); this.stage.tabIndex = 0; this.stage.setAttribute('aria-label', 'The patio of the ranch. Use W A S D or the arrow keys to walk.');
    this.loadEl = h('div', 'es3-load', 'Opening the gate of the estancia…', this.stage);
    this.sizeStage();
    fetch(this.base + this.cfgPath).then(function (r) { if (!r.ok) throw new Error('cfg ' + r.status); return r.json(); }).then(function (cfg) {
      self.cfg = cfg; self.titleEl.innerHTML = esc(cfg.title) + ' · ' + esc(cfg.subtitle) + '<small>' + esc(cfg.where || '') + '</small>';
      load(function (ok) {
        if (!ok) { self.loadEl.textContent = 'This game needs 3D graphics (WebGL), which this browser has turned off.'; return; }
        try { self.start3d(); } catch (e) { self.loadEl.textContent = 'This game needs 3D graphics (WebGL), which this browser has turned off.'; if (window.console) console.error(e); return; }
        self.loadAll();
      });
    }).catch(function (e) { self.loadEl.textContent = 'The game could not load its content.'; if (window.console) console.error(e); });
  };
  G.sizeStage = function () {
    var w = this.stage.clientWidth || 900, full = document.fullscreenElement === this.box, hh = full ? this.stage.clientHeight : Math.round(w * 9 / 16);
    if (!full) this.stage.style.height = hh + 'px'; else this.stage.style.height = '';
    if (this.r) { this.r.setSize(w, hh, false); this.cam.aspect = w / hh; this.cam.updateProjectionMatrix(); }
  };

  /* ---------- the world: sky, pampa, the house with its veranda */
  G.start3d = function () {
    var self = this, cfg = this.cfg;
    GB = new THREE.BoxGeometry(1, 1, 1); GS = new THREE.SphereGeometry(1, 16, 12);
    var r = this.r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.stage.insertBefore(r.domElement, this.stage.firstChild);
    var S = this.scene = new THREE.Scene();
    var HZ = '#dfe6dc';
    S.fog = new THREE.Fog(HZ, 35, 150);
    this.cam = new THREE.PerspectiveCamera(62, 16 / 9, .05, 400); S.add(this.cam);
    this.sizeStage(); window.addEventListener('resize', function () { self.sizeStage(); }); document.addEventListener('fullscreenchange', function () { setTimeout(function () { self.sizeStage(); }, 60); });
    // the sky: a big dome with a painted gradient and soft clouds (no fog on it)
    var skyT = canvasTex(512, 512, function (c, w, hh) {
      var g = c.createLinearGradient(0, 0, 0, hh); g.addColorStop(0, '#5f97c8'); g.addColorStop(.42, '#9cc4e2'); g.addColorStop(.5, HZ); g.addColorStop(1, HZ); c.fillStyle = g; c.fillRect(0, 0, w, hh);
      for (var i = 0; i < 40; i++) { var x = rnd(i, 11) * w, y = 60 + rnd(i, 12) * 170, rr = 18 + rnd(i, 13) * 40; var cg = c.createRadialGradient(x, y, 0, x, y, rr); cg.addColorStop(0, 'rgba(255,255,255,.55)'); cg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = cg; c.beginPath(); c.ellipse(x, y, rr * 2.2, rr * .7, 0, 0, 7); c.fill(); }
    });
    var sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false, toneMapped: false })); S.add(sky);
    // light: a warm late-afternoon sun from the west, a big soft sky
    S.add(new THREE.HemisphereLight('#eaf2ff', '#7a6a48', 1.35));
    var sun = this.sun = new THREE.DirectionalLight('#fff0d0', 2.4); sun.position.set(18, 22, 14); sun.target.position.set(0, 0, 2); S.add(sun); S.add(sun.target);
    var fill = new THREE.DirectionalLight('#fff4e2', .9); fill.position.set(-4, 6, 20); S.add(fill);   // soft light from the patio, so faces under the veranda are not black
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); var sc = sun.shadow.camera; sc.left = -24; sc.right = 24; sc.top = 24; sc.bottom = -24; sc.near = 1; sc.far = 80; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
    var TL = this.TL = new THREE.TextureLoader(), C = DIR + 'lib/estancia/tex/';
    function tex(f, rx, ry, srgb) { var t = TL.load(C + f); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
    // the pampa: grass to the horizon
    var gM = new THREE.MeshStandardMaterial({ map: tex('leafy_grass_diff_1k.jpg', 120, 120, true), normalMap: tex('leafy_grass_nor_gl_1k.jpg', 120, 120), roughness: 1, color: '#c9d0a0' });
    var gr = M(new THREE.PlaneGeometry(600, 600), gM, 1, 1, 1, 0, 0, 0, -Math.PI / 2, 0, 0, S); gr.castShadow = false;
    // the patio: beaten earth in front of the house
    var pM = new THREE.MeshStandardMaterial({ map: tex('raked_dirt_diff_1k.jpg', 6, 4, true), normalMap: tex('raked_dirt_nor_gl_1k.jpg', 6, 4), roughness: 1, color: '#f2e2c2', polygonOffset: true, polygonOffsetFactor: -1 });
    var pa = M(new THREE.CircleGeometry(1, 48), pM, 15, 10, 1, 0, .01, 2, -Math.PI / 2, 0, 0, S); pa.castShadow = false;
    this.house(S, tex);
    this.pampa(S);
    this.sierra(S, HZ);
    // overlays
    h('div', 'es3-cross', null, this.stage);
    this.objEl = h('div', 'es3-obj', '', this.stage); this.progEl = h('div', 'es3-prog', '', this.stage);
    this.helpEl = h('div', 'es3-help', '', this.stage); this.showHelp(true);
    this.panel = h('div', 'es3-panel', null, this.stage); this.chooseEl = h('div', 'es3-choose', null, this.stage);
    this.tip = h('div', 'es3-tip', '', this.stage); this.focusEl = h('div', 'es3-focus', 'Click the patio to use the keys again', this.stage);
    this.labelLayer = h('div', '', null, this.stage); this.labelLayer.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:1';
    this.ray = new THREE.Raycaster(); this.mouse = null; this.hits = []; this.obstacles = this.obstacles || [];
    this.controls();
    var st0 = cfg.start || { x: 0, z: 10, yaw: 0 };
    this.pos = new THREE.Vector3(st0.x, 1.6, st0.z); this.yaw = st0.yaw || 0; this.pitch = -.06;
    var last = null; this.onScreen = true;
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { self.onScreen = es[0].isIntersecting; }).observe(this.stage);
    function loop(t) { if (last == null) last = t; var dt = Math.min(.05, (t - last) / 1000); last = t; if (self.onScreen) self.frame(dt, t / 1000); requestAnimationFrame(loop); }
    requestAnimationFrame(loop);
  };
  G.house = function (S, tex) {
    // a long, low whitewashed house (la casa del casco) with a tiled roof that runs out over a veranda on wooden posts
    var self = this, HZ = -7, L = 22, H = 3.1, D = 6, GD = 2.6;      // front wall at z = HZ; the veranda reaches to HZ + GD
    var wallM = new THREE.MeshStandardMaterial({ normalMap: tex('white_rough_plaster_nor_gl_1k.jpg', L / 3, H / 3), normalScale: new THREE.Vector2(.6, .6), roughness: .95, color: '#f4eee0' });   // whitewash (cal): the plaster's relief, a clean white
    var body = M(GB, [wallM, wallM, mat('#ddd', .9), wallM, wallM, wallM], L, H, D, 0, H / 2, HZ - D / 2, 0, 0, 0, S);
    M(GB, mat('#a08a6a', 1), L + .1, .35, D + .1, 0, .175, HZ - D / 2, 0, 0, 0, S);                           // a plinth of earth colour
    var roofM = new THREE.MeshStandardMaterial({ map: tex('clay_roof_tiles_diff_1k.jpg', 7, 3, true), normalMap: tex('clay_roof_tiles_nor_gl_1k.jpg', 7, 3), roughness: .85, color: '#e0a080' });
    var RD = D + GD + .5, rise = 2.5, slope = Math.atan2(rise, RD), RL = Math.hypot(rise, RD);
    // David 2026-12-11: a real estancia roof - rows of curved clay tiles (teja colonial) laid in courses, a cane ceiling under the
    // galería, exposed beam ends (vigas) along the eave, a fascia board and a ridge cap. One slope (a media agua) over house + galería.
    var under = new THREE.MeshStandardMaterial({ color: '#cdb487', roughness: .95 });                       // the cane ceiling (cañizo) seen from the galería
    var roof = M(GB, [roofM, roofM, mat('#7a3c26', .9), under, roofM, roofM], L + 1.2, .14, RL, 0, H + rise / 2 + .1, HZ - D + RD / 2 - .2, slope, 0, 0, S);
    var RG = new THREE.Group(); RG.position.copy(roof.position); RG.rotation.copy(roof.rotation); S.add(RG);
    var TW = .27, TLn = .5, cols = Math.floor((L + 1.1) / TW), rows = Math.ceil(RL / (TLn * .82));
    var tg = new THREE.CylinderGeometry(.13, .115, TLn, 10, 1, true, Math.PI / 2, Math.PI); tg.rotateX(Math.PI / 2);
    var tm = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .78, side: THREE.DoubleSide });
    var IM = new THREE.InstancedMesh(tg, tm, cols * rows), dm = new THREE.Object3D(), col = new THREE.Color(), n = 0;
    for (var ci = 0; ci < cols; ci++) for (var ri = 0; ri < rows; ri++) {
      var zt = -RL / 2 + TLn / 2 + ri * TLn * .82; if (zt > RL / 2 - TLn / 2 + .05) continue;
      dm.position.set(-(L + 1.1) / 2 + TW / 2 + ci * TW, .07, zt); dm.rotation.set(-.07, 0, 0); dm.scale.set(1, 1, 1); dm.updateMatrix(); IM.setMatrixAt(n, dm.matrix);
      var v = rnd(ci * 31 + ri, 7); col.setRGB(.70 + v * .16, .36 + v * .08, .22 + v * .05); IM.setColorAt(n, col); n++;
    }
    IM.count = n; IM.castShadow = true; IM.receiveShadow = true; RG.add(IM);
    rod([-(L + 1.2) / 2, .12, -RL / 2 + .05], [(L + 1.2) / 2, .12, -RL / 2 + .05], .16, .16, mat('#9a4a2c', .8), RG, 12);    // ridge cap at the top edge
    M(GB, mat('#4e3320', .8), L + 1.25, .22, .06, 0, -.03, RL / 2 + .02, 0, 0, 0, RG);                                         // fascia board along the eave
    for (var bx = -(L + 1.1) / 2 + .3; bx < (L + 1.1) / 2; bx += .62) M(GB, mat('#5a3a22', .8), .12, .12, .5, bx, -.13, RL / 2 - .22, 0, 0, 0, RG);   // beam ends (vigas)
    // walls up to the roof (David 2026-12-11: the roof looked detached): the underside of the slope, as a height at any z
    var zc = HZ - D + RD / 2 - .2, yc = H + rise / 2 + .1, tn = Math.tan(slope), half = .07 / Math.cos(slope);
    function roofUnder(z) { return yc - (z - zc) * tn - half; }
    var yF = roofUnder(HZ) + .03, yB = roofUnder(HZ - D) + .03;                                                   // a hair into the roof, so no line of sky shows
    var wallTop = new THREE.MeshStandardMaterial({ normalMap: wallM.normalMap, normalScale: new THREE.Vector2(.6, .6), roughness: .95, color: '#f4eee0', side: THREE.DoubleSide });
    M(GB, wallTop, L, yF - H + .02, .3, 0, H + (yF - H) / 2 - .01, HZ - .15, 0, 0, 0, S);                 // the front wall, up to the roof
    M(GB, wallTop, L, yB - H + .02, .3, 0, H + (yB - H) / 2 - .01, HZ - D + .15, 0, 0, 0, S);             // the back wall, up to the roof
    var gab = new THREE.Shape(); gab.moveTo(0, 0); gab.lineTo(D, 0); gab.lineTo(D, yB - H); gab.lineTo(0, yF - H); gab.lineTo(0, 0);   // shape x = distance back from the front wall
    [-1, 1].forEach(function (s) { var gm = M(new THREE.ShapeGeometry(gab), wallTop, 1, 1, 1, s * L / 2, H - .01, HZ, 0, Math.PI / 2, 0, S); gm.castShadow = true; });
    // veranda posts and beam
    var wood = mat('#5a3a22', .8), dark = mat('#3d2716', .7);
    var bTop = roofUnder(HZ + GD) + .02, bY = bTop - .09;   // the beam's top touches the underside of the gallery roof; the posts carry the beam
    for (var x = -L / 2 + .6; x <= L / 2 - .5; x += 3.1) { rod([x, 0, HZ + GD], [x, bY, HZ + GD], .11, .1, wood, S, 8); M(GB, mat('#e9dfcc', .9), .45, .12, .45, x, .06, HZ + GD, 0, 0, 0, S); }
    M(GB, wood, L, .18, .2, 0, bY, HZ + GD, 0, 0, 0, S);
    // the veranda floor: old bricks (a reddish slab)
    var vf = M(GB, mat('#a8664a', .95), L, .08, GD, 0, .04, HZ + GD / 2, 0, 0, 0, S); vf.castShadow = false;
    // doors and windows with green shutters
    var door = mat('#4a2e1a', .75), shut = mat('#3f6b52', .8);
    [-7.5, -1.2, 5.5].forEach(function (x) { M(GB, door, 1.2, 2.2, .08, x, 1.1, HZ + .04, 0, 0, 0, S); M(GB, mat('#e2d6bd', .9), 1.4, .12, .1, x, 2.26, HZ + .05, 0, 0, 0, S); });
    [-4.4, 2.2, 8.6].forEach(function (x) {
      M(GB, mat('#1f1a16', .8), .9, 1.1, .06, x, 1.65, HZ + .03, 0, 0, 0, S);
      M(GB, shut, .45, 1.15, .05, x - .7, 1.65, HZ + .06, 0, 0, 0, S); M(GB, shut, .45, 1.15, .05, x + .7, 1.65, HZ + .06, 0, 0, 0, S);
      for (var k = -1; k <= 1; k++) rod([x + k * .25, 1.1, HZ + .08], [x + k * .25, 2.2, HZ + .08], .015, .015, mat('#222', .4, { metalness: .6 }), S, 6);   // the iron bars (la reja)
    });
    this.obstacles = [[-L / 2 - .3, L / 2 + .3, HZ - D - .3, HZ + .25]];
    this.HZ = HZ; this.GD = GD;
    // the painting the scene is based on, framed on the wall by the middle door
    var pt = this.cfg.painting;
    if (pt && pt.img) this.TL.load(this.base + pt.img, function (t) {
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      var w = pt.w || 1.6, hh = w * t.image.height / t.image.width, g = new THREE.Group();
      var pic = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), new THREE.MeshStandardMaterial({ map: t, roughness: .55 })); pic.position.z = .035; g.add(pic);
      pic.userData.hit = { kind: 'painting' }; self.hits.push(pic);
      var gold = mat('#a07a35', .35, { metalness: .6 }), f = .08;
      M(GB, gold, w + f * 2, f, .05, 0, hh / 2 + f / 2, .02, 0, 0, 0, g); M(GB, gold, w + f * 2, f, .05, 0, -hh / 2 - f / 2, .02, 0, 0, 0, g);
      M(GB, gold, f, hh, .05, -w / 2 - f / 2, 0, .02, 0, 0, 0, g); M(GB, gold, f, hh, .05, w / 2 + f / 2, 0, .02, 0, 0, 0, g);
      g.position.set(pt.x || 0, pt.y || 1.75, HZ + .02); S.add(g);
    });
  };
  G.sierra = function (S, HZ) {
    // David 2026-12-11: low hazy sierras on the far horizon (like Sierra de la Ventana / Tandil rising out of the flat pampa), painted
    // on a ring far away; mostly open horizon, three ranges, the farther ridges paler and bluer (no fog: the haze is painted in)
    var W = 4096, Hh = 256, R = 230, HT = 30;
    var t = canvasTex(W, Hh, function (c, w, hh) {
      function ridge(seed, base, amp, col, top) {
        c.beginPath(); c.moveTo(0, hh);
        for (var x = 0; x <= w; x += 4) {
          var u = x / w * Math.PI * 2, env = 0;
          [[.55, .34, 1], [1.9, .22, .7], [3.3, .3, .85], [4.7, .26, .75], [5.7, .18, .6]].forEach(function (r) { var d = Math.atan2(Math.sin(u - r[0]), Math.cos(u - r[0])); env = Math.max(env, r[2] * Math.exp(-(d * d) / (2 * r[1] * r[1]))); });
          var n = Math.sin(u * 37 + seed) * .35 + Math.sin(u * 91 + seed * 2) * .18 + Math.sin(u * 211 + seed * 3) * .07;
          var y = hh - base - amp * env * (.75 + n * .5) - 2 * (1 + Math.sin(u * 13 + seed));
          c.lineTo(x, y);
        }
        c.lineTo(w, hh); c.closePath();
        var g = c.createLinearGradient(0, hh - base - amp, 0, hh); g.addColorStop(0, top); g.addColorStop(.75, col); g.addColorStop(1, HZ); c.fillStyle = g; c.fill();
      }
      ridge(1.7, 8, 150, '#b5c2cc', '#9aacbf');   // far, pale blue
      ridge(4.2, 5, 92, '#aebcb6', '#8fa3a6');    // nearer, a little greener
    });
    t.wrapS = THREE.RepeatWrapping;
    var m = new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false });
    var ring = new THREE.Mesh(new THREE.CylinderGeometry(R, R, HT, 128, 1, true), m); ring.position.y = HT / 2 - .6; ring.renderOrder = -1; S.add(ring);
  };
  G.pampa = function (S) {
    // far away: a few lonely trees and clumps of tall pampas grass (la cortadera), and a line of poplars by the house
    var leaf = mat('#4d6e33', .9), bark = mat('#6a5a48', .95), straw = mat('#d8cfa2', 1), plume = mat('#f1ead2', 1);
    var ico = new THREE.IcosahedronGeometry(1, 1);
    for (var i = 0; i < 26; i++) {
      var a = rnd(i, 21) * Math.PI * 2, d = 45 + rnd(i, 22) * 90, x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (z < -10 && Math.abs(x) < 30) continue;
      var s = 1.2 + rnd(i, 23) * 1.8; rod([x, 0, z], [x, 2.2 * s, z], .25 * s, .18 * s, bark, S, 6);
      M(ico, leaf, 2.2 * s, 1.6 * s, 2.2 * s, x, 3.1 * s, z, 0, rnd(i, 24) * 3, 0, S).castShadow = false;
    }
    for (i = 0; i < 7; i++) { var px = -16 - i * 1.8, pz = -12 + rnd(i, 30); rod([px, 0, pz], [px, 2, pz], .2, .15, bark, S, 6); M(ico, leaf, 1.1, 4.2, 1.1, px, 5.2, pz, 0, 0, 0, S); }   // poplars (álamos)
    var blade = new THREE.ConeGeometry(.05, 1, 4);
    for (i = 0; i < 40; i++) {
      var a2 = rnd(i, 41) * Math.PI * 2, d2 = 20 + rnd(i, 42) * 30, cx = Math.cos(a2) * d2, cz = Math.sin(a2) * d2 + 4;
      if (cz < -8) continue;
      var tuft = new THREE.Group(); tuft.position.set(cx, 0, cz); S.add(tuft);
      for (var k = 0; k < 9; k++) M(blade, straw, 1, 1.2 + rnd(k, i) * .6, 1, (rnd(k, 1) - .5) * .5, .55, (rnd(k, 2) - .5) * .5, (rnd(k, 3) - .5) * .5, 0, (rnd(k, 4) - .5) * .5, tuft).castShadow = false;
      for (k = 0; k < 3; k++) M(new THREE.ConeGeometry(.09, .55, 6), plume, 1, 1, 1, (rnd(k, 5) - .5) * .4, 1.65, (rnd(k, 6) - .5) * .4, 0, 0, 0, tuft).castShadow = false;
    }
  };

  /* ---------- loading the models */
  G.loadAll = function () {
    var self = this, L = new THREE.GLTFLoader(), cfg = this.cfg;
    function glb(url) { return new Promise(function (ok, no) { L.load(url, ok, undefined, no); }); }
    Promise.all([glb(DIR + 'lib/estancia/painted_wooden_bench.glb'), glb(DIR + 'lib/comedor/painted_wooden_table.glb'), glb(DIR + 'lib/estancia/q-horse.glb'),
      glb(DIR + 'lib/estancia/q-cow.glb'), glb(DIR + 'lib/people/' + (cfg.abuela.model || 'rb-abuela') + '.glb'), glb(DIR + 'lib/estancia/wooden_bucket_01.glb'), glb(DIR + 'lib/people/' + (cfg.abuela.standClips || 'm06-carmen') + '.glb')]).then(function (res) {
      self.protos(res[0], res[1], res[2], res[3], res[5]);
      self.seatAbuela(res[4], res[6]);
      self.makeSpots();
      self.catAndDecor();
      self.loadEl.remove();
      self.restore();
      self.ready = true; window.ES_READY = true;
    }).catch(function (e) { self.loadEl.textContent = 'The game could not load the estancia.'; if (window.console) console.error(e); });
  };
  G.protos = function (benchG, tableG, horseG, cowG, bucketG) {
    var B = benchG.scene, b = bbox(B), sz = b.getSize(new THREE.Vector3());
    var s = 1.3 / Math.max(sz.x, sz.z); B.scale.setScalar(s); b = bbox(B); B.position.set(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2);
    B.traverse(function (x) { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } });
    var bp = new THREE.Group(); bp.add(B); bp.rotation.y = this.cfg.benchRy || 0; this.benchProto = bp;
    this.benchSeat = this.cfg.benchSeat || .45;
    var T = tableG.scene, tb = bbox(T), tsz = tb.getSize(new THREE.Vector3());
    T.scale.set(1.4 / tsz.x, .76 / tsz.y, .8 / tsz.z); tb = bbox(T); T.position.set(-(tb.min.x + tb.max.x) / 2, -tb.min.y, -(tb.min.z + tb.max.z) / 2);
    T.traverse(function (x) { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; x.material = x.material.clone(); x.material.color.set('#a7825c'); } });
    var tp = new THREE.Group(); tp.add(T); this.tableProto = tp;
    this.animalG = { horse: horseG, cow: cowG };
    var K = bucketG.scene, kb = bbox(K), ks = kb.getSize(new THREE.Vector3()); K.scale.setScalar(.42 / ks.y); kb = bbox(K); K.position.set(-(kb.min.x + kb.max.x) / 2, -kb.min.y, -(kb.min.z + kb.max.z) / 2);
    K.traverse(function (x) { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } });
    this.bucket = K;
  };
  // a horse or a cow: a skinned clone with its own mixer, scaled to a height, recoloured
  G.animal = function (kind, height, colour, clip, seed) {
    var src = this.animalG[kind], m = THREE.SkeletonUtils ? THREE.SkeletonUtils.clone(src.scene) : cloneSkinned(src.scene);
    var g = new THREE.Group(); g.add(m);
    var b = bbox(m), sz = b.getSize(new THREE.Vector3()); m.scale.setScalar(height / sz.y); b = bbox(m); m.position.set(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2);
    m.traverse(function (x) {
      if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; x.frustumCulled = false;
        x.material = [].concat(x.material).map(function (mm) { var c = mm.clone(); var hsl = {}; c.color.getHSL(hsl); if (c.vertexColors) c.color.set(colour); else if (hsl.l > .12 && hsl.l < .85 && hsl.s > .08) c.color.set(colour); return c; });
        if (x.material.length === 1) x.material = x.material[0]; }
    });
    var mx = new THREE.AnimationMixer(m), an = src.animations.filter(function (a) { return a.name === clip; })[0] || src.animations[0];
    if (an) { var ac = mx.clipAction(an); ac.play(); ac.time = rnd(seed || 0, 9) * an.duration; ac.timeScale = .7 + rnd(seed || 0, 10) * .4; }
    MIXERS.push(mx);
    return g;
  };
  // a minimal skinned-mesh clone (three's SkeletonUtils is not in lib/): clone, then rebind each skin to the cloned bones by name
  function cloneSkinned(src) {
    var c = src.clone(true), bones = {};
    c.traverse(function (o) { if (o.isBone) bones[o.name] = o; });
    c.traverse(function (o) {
      if (o.isSkinnedMesh) { var sk = o.skeleton, nb = sk.bones.map(function (b) { return bones[b.name]; }); o.bind(new THREE.Skeleton(nb, sk.boneInverses.map(function (m) { return m.clone(); })), o.bindMatrix.clone()); }
    });
    return c;
  }
  G.seatAbuela = function (gltf, standG) {
    // David 2026-12-11: Elena STANDS beside the bench (seated, her legs went through it); standing idle/talk clips from a Rocketbox woman
    var S = this.scene, a = this.cfg.abuela, per = this.abuela = new Person(gltf, standG);
    function lowFoot(root) { var y = 1e9, v = new THREE.Vector3(); root.updateMatrixWorld(true); root.traverse(function (b) { if (/(Toe0|Foot)$/.test(b.name)) y = Math.min(y, b.getWorldPosition(v).y); }); return y; }
    per.mixer.update(0); per.root.updateMatrixWorld(true);
    var ref = 0;   // how high the reference woman's lowest foot bone sits when her soles are on the floor (her file: feet at y = 0)
    if (standG) { var rs = standG.scene, rm = new THREE.AnimationMixer(rs), ra = standG.animations.filter(function (c) { return c.name === 'idle'; })[0]; if (ra) { rm.clipAction(ra).play(); rm.update(0); } ref = lowFoot(rs); if (!(ref < 1e8)) ref = 0; }
    var foot = lowFoot(per.root), hip = per.bones.pelvis.getWorldPosition(new THREE.Vector3());
    var g = new THREE.Group(); g.position.set(a.x, 0, a.z); g.rotation.y = a.ry || 0; S.add(g);
    var sx = a.standX == null ? -1.0 : a.standX, sz = a.standZ == null ? .3 : a.standZ;
    per.root.position.set(sx - hip.x, (a.lift || 0) + (foot < 1e8 ? ref - foot : 0), sz - hip.z); g.add(per.root);
    var bn = this.benchProto.clone(); bn.position.set(0, 0, -.12); g.add(bn);
    var hit = new THREE.Mesh(new THREE.BoxGeometry(.7, 1.75, .7), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(sx, .88, sz); g.add(hit);
    hit.userData.hit = { kind: 'abuela' }; this.hits.push(hit);
    per.group = g; per.label = h('div', 'es3-label abu', esc(a.label || 'la abuela Elena'), this.labelLayer);
    this.obstacles.push([a.x - .9, a.x + .9, a.z - .7, a.z + .6]); this.obstacles.push([a.x + sx - .4, a.x + sx + .4, a.z + sz - .4, a.z + sz + .4]);
  };
  G.makeSpots = function () {
    var self = this, S = this.scene;
    this.cfg.spots.forEach(function (sp, i) {
      var g = PLACE[sp.id] ? PLACE[sp.id](self) : new THREE.Group();
      g.position.set(sp.x, 0, sp.z); g.rotation.y = sp.ry || 0; if (sp.scale) g.scale.setScalar(sp.scale); S.add(g);
      var meshes = [], lights = [];
      g.traverse(function (x) { if (x.isMesh) meshes.push(x); if (x.isLight) lights.push(x); });
      meshes.forEach(function (x) { x.userData.orig = x.material; x.userData.fade = Array.isArray(x.material) ? x.material.map(fadedMat) : fadedMat(x.material); x.userData.hit = { kind: 'spot', id: sp.id }; self.hits.push(x); });
      // an invisible, generous shape round each place, so a click near it counts
      var R = (g.userData.hitR || 1) * (sp.hitScale || 1), hs = new THREE.Mesh(GS, new THREE.MeshBasicMaterial({ visible: false })); hs.scale.set(R, R * .9, R); hs.position.set(0, R * .5, 0); g.add(hs);
      hs.userData.hit = { kind: 'spot', id: sp.id, soft: true }; self.hits.push(hs);
      // the glowing ring on the ground that marks a faded place
      var ring = new THREE.Mesh(new THREE.RingGeometry(R * .92, R * 1.02, 48), new THREE.MeshBasicMaterial({ color: '#ffe8a0', transparent: true, opacity: .6, depthWrite: false, side: THREE.DoubleSide, fog: false }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = .04; g.add(ring);
      var o = self.spots[sp.id] = { cfg: sp, g: g, meshes: meshes, lights: lights, ring: ring, hitR: R, colored: true };
      o.label = h('div', 'es3-label', esc(sp.es), self.labelLayer);
      if (sp.obstacle) self.obstacles.push([sp.x + sp.obstacle[0], sp.x + sp.obstacle[1], sp.z + sp.obstacle[2], sp.z + sp.obstacle[3]]);
      self.setFaded(sp.id, true);
    });
  };
  G.setFaded = function (id, on) {
    var o = this.spots[id]; o.colored = !on;
    o.meshes.forEach(function (x) { x.material = on ? x.userData.fade : x.userData.orig; x.castShadow = !on; });
    o.lights.forEach(function (l) { l.visible = !on; });
    o.ring.visible = on;
  };
  G.catAndDecor = function () {
    var S = this.scene, a = this.cfg.abuela, HZ = this.HZ;
    // a sheepskin by the veranda where Martina naps, a bucket by the post, a dog-free and gentle patio
    var cx = a.x + 1.4, cz = a.z + .25;
    M(new THREE.CylinderGeometry(.42, .46, .06, 24), mat('#efe6d2', 1), 1, 1, .8, cx, .1, cz, 0, 0, 0, S);
    var bk = this.bucket.clone(); bk.position.set(a.x - 1.6, .08, a.z + .2); S.add(bk);
    var P = this.cfg.spots.reduce(function (m, s) { m[s.id] = s; return m; }, {});
    var mu = P.muneca, me = P.merienda, ca = P.carreta;
    this.catPlaces = {
      ring: [[cx + .3, cz + 1.3], [a.x + 3.5, HZ + 4.5], [me.x - 1.3, me.z + 1.4], [3, 2.5], [-1.5, 4], [-4.5, 2.5], [ca.x + 2.5, ca.z - 1.6], [mu.x + .6, mu.z + 1.4], [-1.8, HZ + 3.8]],
      perch: {
        cushion: { at: [cx + .3, cz + 1.0], up: [cx, .13, cz], ring: 0 },
        bench: { at: [mu.x + .6, mu.z + 1.0], up: [mu.x - .25, this.benchSeat + .02, mu.z + .05], ring: 7 },
        table: { at: [me.x - 1.0, me.z + 1.1], up: [me.x - .5, .78, me.z + .2], ring: 2 },
        carreta: { at: [ca.x + 2.2, ca.z - 1.3], up: [ca.x + 1.0, 1.52, ca.z - .2], ring: 6 }
      }
    };
    // perch heights measured on the real furniture (a ray straight down), so she never sits on thin air; no surface = no perch
    var self = this, ray = new THREE.Raycaster(), owner = { bench: 'muneca', table: 'merienda', carreta: 'carreta' };
    Object.keys(owner).forEach(function (k) {
      var sp = self.spots[owner[k]], pc = self.catPlaces.perch[k]; if (!sp) { delete self.catPlaces.perch[k]; return; }
      sp.g.updateMatrixWorld(true); var ms = [];
      sp.g.traverse(function (o) { if (o.isMesh && o !== sp.ring && !(o.material && o.material.visible === false)) ms.push(o); });
      ray.set(new THREE.Vector3(pc.up[0], pc.up[1] + .45, pc.up[2]), new THREE.Vector3(0, -1, 0)); ray.far = 1.2;   // from just above the intended seat: the surface right under her, not a cover or a backrest above it
      var hit = ray.intersectObjects(ms, false).filter(function (x) { return x.point.y > .2; })[0];
      if (hit) pc.up[1] = hit.point.y + .01; else delete self.catPlaces.perch[k];
    });
    var mc = this.cat3d = new Cat(DIR + 'lib/martina/martina-blender.glb'); mc.root.position.set(cx, .13, cz); mc.root.rotation.y = .4; mc.at = 'cushion'; S.add(mc.root);
    this.hits.push.apply(this.hits, mc.meshes);
  };

  /* ---------- controls */
  G.controls = function () {
    var self = this, cv = this.r.domElement, st = this.stage;
    var KEYS = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'tl', ArrowLeft: 'tl', KeyD: 'tr', ArrowRight: 'tr' };
    st.addEventListener('keydown', function (e) {
      if (e.target !== st) return;
      if (KEYS[e.code]) { self.keys[KEYS[e.code]] = true; e.preventDefault(); return; }
      if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (!e.repeat) self.act(self.centerTarget()); return; }
      if (e.code === 'KeyR') { e.preventDefault(); self.replay(); }
    });
    st.addEventListener('keyup', function (e) { if (KEYS[e.code]) self.keys[KEYS[e.code]] = false; });
    st.addEventListener('blur', function () { self.keys = {}; setTimeout(function () { if (self.started && !st.contains(document.activeElement)) self.focusEl.style.display = 'block'; }, 150); });
    st.addEventListener('focus', function () { self.focusEl.style.display = 'none'; });
    var down = null;
    cv.addEventListener('pointerdown', function (e) { ctx(); st.focus({ preventScroll: true }); down = { x: e.clientX, y: e.clientY, moved: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener('pointermove', function (e) {
      var b = cv.getBoundingClientRect(); self.mouse = { x: (e.clientX - b.left) / b.width * 2 - 1, y: -(e.clientY - b.top) / b.height * 2 + 1, px: e.clientX - b.left, py: e.clientY - b.top };
      if (down && (e.buttons & 1)) {
        var dx = e.clientX - down.x, dy = e.clientY - down.y; down.moved += Math.abs(dx) + Math.abs(dy); down.x = e.clientX; down.y = e.clientY;
        if (down.moved > 5) { cv.classList.add('drag'); self.yaw -= dx * .0052; self.pitch = clamp(self.pitch - dy * .0045, -1.1, .9); }
      }
    });
    cv.addEventListener('pointerup', function () { var click = down && down.moved <= 5; down = null; cv.classList.remove('drag'); if (click) self.act(self.mouseTarget()); });
    cv.addEventListener('pointerleave', function () { self.mouse = null; self.tip.style.display = 'none'; });
  };
  // what is under the pointer: a real surface wins over the soft shapes round the places
  G.pick = function (ndc) {
    this.ray.setFromCamera(ndc, this.cam);
    var hs = this.ray.intersectObjects(this.hits, false), soft = null;
    for (var i = 0; i < hs.length; i++) {
      var d = hs[i].object.userData.hit; if (!d) continue;
      if (d.soft) { if (!soft) soft = { kind: d.kind, id: d.id, dist: hs[i].distance }; continue; }
      return { kind: d.kind, id: d.id, dist: hs[i].distance };
    }
    return soft;
  };
  G.mouseTarget = function () { return this.mouse ? this.pick(new THREE.Vector2(this.mouse.x, this.mouse.y)) : this.centerTarget(); };
  G.centerTarget = function () { return this.pick(new THREE.Vector2(0, 0)); };
  G.tipFor = function (t) {
    if (!t) return '';
    if (t.kind === 'spot') { var o = this.spots[t.id]; return o.colored ? '<i>' + esc(o.cfg.es) + '</i>' : 'A faded place: click it'; }
    if (t.kind === 'abuela') return 'Listen to <i>la abuela Elena</i>';
    if (t.kind === 'cat') return 'Pet <i>Martina</i>';
    if (t.kind === 'painting') return this.cfg.painting && this.cfg.painting.tip ? esc(this.cfg.painting.tip) : '';
    return '';
  };

  /* ---------- each frame */
  G.frame = function (dt, t) {
    var self = this;
    if (this.pos) {
      var k = this.keys, sp = 3.2 * dt, f = (k.f ? 1 : 0) - (k.b ? 1 : 0);
      if (k.tl) this.yaw += 1.9 * dt; if (k.tr) this.yaw -= 1.9 * dt;
      if (f) this.move(-Math.sin(this.yaw) * f * sp, -Math.cos(this.yaw) * f * sp);
      this.cam.position.copy(this.pos);
      this.cam.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    }
    MIXERS.forEach(function (m) { m.update(dt); });
    if (this.cat3d && this.ready) this.cat3d.update(dt, t, this);
    if (this.tweens) this.tweens = this.tweens.filter(function (tw) { return tw(dt, t); });
    if (this.ready) {
      var w = this.stage.clientWidth, hh = this.stage.clientHeight, v = new THREE.Vector3(), cam = this.cam;
      function place(el, wp, maxD) { var d = wp.distanceTo(cam.position); wp.project(cam); var show = !self.cardEl && wp.z < 1 && d < maxD && Math.abs(wp.x) < 1.05 && Math.abs(wp.y) < 1.05; el.style.display = show ? 'block' : 'none'; if (show) { el.style.left = ((wp.x + 1) / 2 * w) + 'px'; el.style.top = ((1 - wp.y) / 2 * hh) + 'px'; } }
      // labels: the grandma always; a place's name once it has its colour back
      var hd = this.abuela.bones.head.getWorldPosition(v.clone()); hd.y += .35; place(this.abuela.label, hd, 30);
      Object.keys(this.spots).forEach(function (id) {
        var o = self.spots[id], p = o.g.position.clone(); p.y = (o.cfg.labelY || 2) * (o.cfg.scale || 1);
        if (o.colored) place(o.label, p, 60); else o.label.style.display = 'none';
        if (!o.colored) { var pu = .45 + .35 * Math.sin(t * 3 + o.hitR); o.ring.material.opacity = pu; }
      });
      var tg = this.mouse ? this.mouseTarget() : this.centerTarget(), tip = this.tipFor(tg);
      this.r.domElement.classList.toggle('hot', !!tg && tg.kind !== 'painting');
      if (this.cardEl || this.chooseEl.style.display === 'block') tip = '';
      if (tip && this.mouse && this.started) { this.tip.innerHTML = tip; this.tip.style.left = this.mouse.px + 'px'; this.tip.style.top = this.mouse.py + 'px'; this.tip.style.display = 'block'; }
      else if (tip && this.started) { this.tip.innerHTML = tip; this.tip.style.left = (w / 2) + 'px'; this.tip.style.top = (hh / 2) + 'px'; this.tip.style.display = 'block'; }
      else this.tip.style.display = 'none';
    }
    this.r.render(this.scene, this.cam);
  };
  G.move = function (dx, dz) {
    var R = .3, self = this, p = this.pos, Bd = this.cfg.bounds || [-18, 18, -4.2, 18];
    function free(x, z) {
      if (x < Bd[0] || x > Bd[1] || z < Bd[2] || z > Bd[3]) return false;
      for (var i = 0; i < self.obstacles.length; i++) { var o = self.obstacles[i]; if (x > o[0] - R && x < o[1] + R && z > o[2] - R && z < o[3] + R) return false; }
      return true;
    }
    if (free(p.x + dx, p.z + dz)) { p.x += dx; p.z += dz; } else if (free(p.x + dx, p.z)) p.x += dx; else if (free(p.x, p.z + dz)) p.z += dz;
  };

  /* ---------- voice and the subtitle panel */
  G.voice = function (clip) {
    var self = this; ctx();
    if (this.au) { try { this.au.pause(); } catch (e) {} }
    var a = this.au = new Audio(this.base + this.cfg.audioBase + clip); a.muted = muted;
    var per = this.abuela; this.speaking = true; if (per) per.speak(true);
    var done = false, tmo;
    return new Promise(function (res) {
      function fin() { if (done) return; done = true; clearTimeout(tmo); if (self.au === a) { self.speaking = false; if (per) per.speak(false); } res(); }
      a.addEventListener('ended', fin); a.addEventListener('error', fin); tmo = setTimeout(fin, 12000);
      var pr = a.play(); if (pr && pr.catch) pr.catch(fin);
    });
  };
  // lines: [{t, cls}] English lines; es: Spanish (null = hidden, a "Show the words" button reveals it)
  G.say = function (who, es, lines, clip, opts) {
    var self = this, P = this.panel; P.innerHTML = ''; P.style.display = 'block'; opts = opts || {};
    if (who) h('div', 'es3-who', esc(who), P);
    var esEl = h('div', 'es3-es', es && !opts.hideEs ? esc(es) : '', P); if (!es || opts.hideEs) esEl.style.display = 'none';
    (lines || []).forEach(function (q) { var d = h('div', 'es3-en' + (q.cls ? ' ' + q.cls : ''), null, P); d.textContent = q.t; });
    if (clip) { var b = h('button', 'es3-say', '&#128266; Listen again', P); b.type = 'button'; b.onclick = function () { self.voice(clip); self.stage.focus({ preventScroll: true }); }; this.lastClip = clip; }
    if (es && opts.hideEs) { var sw = h('button', 'es3-say alt', 'Show the words', P); sw.type = 'button'; sw.onclick = function () { esEl.textContent = es; esEl.style.display = 'block'; sw.remove(); self.peeked = true; self.stage.focus({ preventScroll: true }); }; }
    if (opts.next) { var nx = h('button', 'es3-say', opts.next[0], P); nx.type = 'button'; nx.onclick = function () { opts.next[1](); self.stage.focus({ preventScroll: true }); }; }
  };
  G.hidePanel = function () { this.panel.style.display = 'none'; };
  G.replay = function () { if (this.lastClip) this.voice(this.lastClip); };
  G.showHelp = function (full) {
    var self = this, e = this.helpEl;
    e.innerHTML = full ? '<kbd>W</kbd> <kbd>S</kbd> or <kbd>&#8593;</kbd> <kbd>&#8595;</kbd>: walk forward, back<br><kbd>A</kbd> <kbd>D</kbd> or <kbd>&#8592;</kbd> <kbd>&#8594;</kbd>: turn left, right<br>Drag the mouse: look around<br>Click a faded place, from anywhere<br><kbd>E</kbd>: click what is at the dot<br><kbd>R</kbd>: hear the last line again<button type="button">hide</button>' : '<button type="button">Help: keys</button>';
    e.querySelector('button').onclick = function () { self.showHelp(!full); self.stage.focus({ preventScroll: true }); };
  };

  /* ---------- state, saving */
  G.fresh = function () { return { stage: 'start', order: [], idx: 0, done: [], first1: [], first2: [], reported: false }; };
  G.save = function () { try { localStorage.setItem(this.key, JSON.stringify(this.state)); } catch (e) {} };
  G.restore = function () {
    var s = null; try { s = JSON.parse(localStorage.getItem(this.key) || 'null'); } catch (e) {}
    this.state = s && s.stage ? s : this.fresh();
    var st = this.state, self = this;
    if (st.stage === 'r1' || st.stage === 'r2') st.done.forEach(function (id) { self.setFaded(id, false); });
    if (st.stage === 'done') Object.keys(this.spots).forEach(function (id) { self.setFaded(id, false); });
    this.update();
    this.card(st.stage === 'done' ? 'done' : st.stage === 'start' ? 'start' : 'resume');
  };
  G.confirmRestart = function () {
    var self = this;
    this.cardHtml('<h3>Start over?</h3><p>This clears your progress in this game and sends you back to the start.</p>', [['Yes, start over', function () { self.reset('start'); }], ['Keep playing', function () {}, 'alt']]);
  };
  G.reset = function (to) {
    var self = this; this.chooseEl.style.display = 'none'; if (this.verbEl) this.verbEl.style.display = 'none';
    this.state = this.fresh(); Object.keys(this.spots).forEach(function (id) { self.setFaded(id, true); });
    this.save(); this.hidePanel(); this.update();
    if (to === 'start') this.card('start'); else this.beginRound(1);
  };

  /* ---------- cards */
  G.cardHtml = function (html, buttons, cls) {
    var self = this; if (this.cardEl) this.cardEl.remove();
    var c = this.cardEl = h('div', 'es3-card' + (cls ? ' ' + cls : ''), null, this.stage), inn = h('div', 'in', html, c);
    var row = h('div', '', null, inn); row.style.cssText = 'display:flex;gap:12px;flex-wrap:wrap;margin-top:6px';
    (buttons || []).forEach(function (b) { var e = h('button', 'go' + (b[2] ? ' ' + b[2] : ''), b[0], row); e.type = 'button'; e.onclick = function () { ctx(); c.remove(); self.cardEl = null; self.started = true; self.stage.focus({ preventScroll: true }); b[1](); }; });
    this.tip.style.display = 'none';
  };
  G.card = function (kind) {
    var self = this, cfg = this.cfg;
    if (kind === 'start') this.cardHtml('<h3>' + esc(cfg.title) + '</h3><p><b>' + esc(cfg.subtitle) + '</b> ' + cfg.startText + '</p>' +
      '<p><kbd>W</kbd> <kbd>S</kbd> or the up and down arrows walk forward and back. <kbd>A</kbd> <kbd>D</kbd> or the left and right arrows turn. Drag the mouse to look around. Click a faded place from anywhere. Turn the sound on.</p>',
      [['Come in', function () { self.intro(); }]]);
    else if (kind === 'resume') this.cardHtml('<h3>Welcome back</h3><p>Your place in the game was saved. Pick up where you left off.</p>', [['Keep playing', function () { self.next(); }], ['Start over', function () { self.reset('start'); }, 'alt']]);
    else if (kind === 'done') this.finish(true);
  };
  G.intro = function () {
    var self = this, a = this.cfg.abuela;
    this.say('La abuela Elena', a.intro.es, [{ t: a.intro.en }], a.intro.clip, { next: ['Start Round 1', function () { self.beginRound(1); }] });
    this.voice(a.intro.clip);
  };
  G.beginRound = function (n) {
    var st = this.state, self = this;
    st.stage = 'r' + n; st.order = shuffle(this.cfg.spots.map(function (s) { return s.id; })); st.idx = 0; st.done = []; st.tries = 0;
    Object.keys(this.spots).forEach(function (id) { self.setFaded(id, true); });
    this.save(); this.update(); this.next();
  };

  /* ---------- the objective line and progress */
  G.update = function () {
    var st = this.state, n = st.done.length, O = this.cfg.spots.length, txt, prog;
    if (st.stage === 'r1') { txt = '<b>Round 1 · ¿Qué había aquí?</b><br>Listen to la abuela, then click the faded place she remembers.'; prog = 'Round 1: ' + n + ' of ' + O; }
    else if (st.stage === 'r2') { txt = '<b>Round 2 · Dilo bien</b><br>' + (this.chosen ? 'Now click the place she is talking about.' : 'Choose the right verb form.'); prog = 'Round 2: ' + n + ' of ' + O; }
    else if (st.stage === 'done') { txt = '<b>¡Muy bien!</b> The whole estancia has its colors back.'; prog = 'Done'; }
    else { txt = 'Walk into the patio of the estancia and meet la abuela Elena.'; prog = '0 of ' + O; }
    this.objEl.innerHTML = txt; this.progEl.textContent = prog;
  };
  G.cur = function () { var id = this.state.order[this.state.idx]; return id ? this.spots[id] : null; };
  G.next = function () {
    var st = this.state, o = this.cur(); this.tries = 0; this.chosen = false; this.peeked = false;
    if (!o) return this.roundDone();
    if (st.stage === 'r1') {
      this.say('La abuela Elena · ' + (st.idx + 1) + ' of ' + this.cfg.spots.length, o.cfg.line, [{ t: 'What used to be here? Listen, then click the faded place she remembers.' }], o.cfg.clip, { hideEs: true });
      this.voice(o.cfg.clip);
    } else if (st.stage === 'r2') this.choose(o);
    this.update();
  };

  /* ---------- what a click or E does */
  G.act = function (t) {
    if (!this.ready || this.cardEl || !this.started || !t) return;
    if (t.kind === 'cat') return this.pet();
    if (t.kind === 'abuela') { if (this.state.stage === 'start' || this.state.stage === 'done') { var a = this.cfg.abuela; this.say('La abuela Elena', a.intro.es, [{ t: a.intro.en }], a.intro.clip); return this.voice(a.intro.clip); } return this.replay(); }
    if (t.kind === 'spot') return this.clickSpot(t.id);
  };
  G.flash = function (msg) { var f = this.focusEl; f.textContent = msg; f.style.display = 'block'; clearTimeout(this.flT); this.flT = setTimeout(function () { f.textContent = 'Click the patio to use the keys again'; f.style.display = 'none'; }, 1700); };
  G.clickSpot = function (id) {
    var st = this.state, o = this.spots[id], cur = this.cur(), self = this;
    if (o.colored) { this.say(o.cfg.es, o.cfg.line, [{ t: o.cfg.en }], o.cfg.clip); return this.voice(o.cfg.clip); }
    if (st.stage !== 'r1' && st.stage !== 'r2' || !cur) return;
    if (st.stage === 'r2' && !this.chosen) { this.flash('Choose the verb form first.'); return; }
    if (id === cur.cfg.id) {
      if (!this.tries && st.stage === 'r1' && st['first1'].indexOf(id) < 0) st.first1.push(id);
      this.restoreSpot(id); st.done.push(id); st.idx++; this.save();
      var n = st.done.length, O = this.cfg.spots.length;
      this.say(o.cfg.es, o.cfg.line, [{ t: o.cfg.en }, { t: n < O ? '¡Sí! ' + n + ' of ' + O + ' places have their colors back.' : '¡Sí! Every place has its colors back!', cls: 'good' }], o.cfg.clip,
        { next: [n < O ? 'Next memory' : 'Finish the round', function () { self.next(); }] });
      this.update();
    } else {
      this.tries++; soft();
      var lines = [{ t: 'Not that place. Listen again!', cls: 'bad' }];
      if (this.tries >= 2) lines.push({ t: 'Hint: ' + cur.cfg.hint1, cls: 'hint' });
      this.say('La abuela Elena', cur.cfg.line, lines, cur.cfg.clip, { hideEs: st.stage === 'r1' && !this.peeked });
    }
  };
  // a place comes back in colour: a little sparkle of stars round it
  G.restoreSpot = function (id) {
    var o = this.spots[id], S = this.scene, self = this; this.setFaded(id, false); chime(); setTimeout(sparkleSound, 250);
    var star = this.starTex || (this.starTex = canvasTex(64, 64, function (c, w) { var g = c.createRadialGradient(32, 32, 0, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,230,1)'); g.addColorStop(.25, 'rgba(255,225,120,.9)'); g.addColorStop(1, 'rgba(255,200,80,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }));
    var R = o.hitR, parts = [];
    for (var i = 0; i < 36; i++) {
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: star, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
      var a = Math.random() * Math.PI * 2, rr = R * (.4 + Math.random() * .7); sp.position.set(o.g.position.x + Math.cos(a) * rr, .2 + Math.random() * R, o.g.position.z + Math.sin(a) * rr);
      var s = .25 + Math.random() * .35; sp.scale.set(s, s, s); S.add(sp); parts.push([sp, .6 + Math.random() * 1.2, Math.random() * .4]);
    }
    var T = 0;
    (this.tweens = this.tweens || []).push(function (dt) {
      T += dt; parts.forEach(function (p) { var u = (T - p[2]) / 1.6; p[0].position.y += dt * p[1]; p[0].material.opacity = u < 0 ? 0 : Math.max(0, 1 - u); });
      if (T > 2.2) { parts.forEach(function (p) { S.remove(p[0]); p[0].material.dispose(); }); return false; } return true;
    });
  };
  // round 2: the memory in writing with the verb missing, three forms to choose from
  G.choose = function (o) {
    var self = this, C = this.chooseEl, st = this.state, sp = o.cfg; C.innerHTML = ''; C.style.display = 'block'; this.hidePanel(); var wrong = 0;
    h('div', 'k', 'Round 2 · Dilo bien · ' + (st.idx + 1) + ' of ' + this.cfg.spots.length, C);
    var parts = sp.blank.split('___'), s = h('div', 's', null, C);
    s.appendChild(document.createTextNode(parts[0])); var gap = h('span', 'gap', '&nbsp;', s); s.appendChild(document.createTextNode(parts[1] || ''));
    // step 1 (David 2026-12-11): who is the subject? person AND number, in grammar terms; then step 2: the form
    var who = sp.who, PL = this.cfg.personLabels || {}, ord = this.cfg.personOrder || Object.keys(PL);
    function mark() { if (!who || !who.words) return; var txt = s.innerHTML, k = txt.toLowerCase().indexOf(esc(who.words).toLowerCase()); if (k < 0) return; var w = esc(who.words).length; s.innerHTML = txt.slice(0, k) + '<mark>' + txt.slice(k, k + w) + '</mark>' + txt.slice(k + w); gap = s.querySelector('.gap'); }
    var askEl = h('div', 'ask', '', C), prow = h('div', 'pers', null, C), row = h('div', 'opts', null, C), fb = h('div', 'fb', '', C);
    var step2 = function () { prow.remove(); askEl.className = 'who'; askEl.innerHTML = who && PL[who.p] ? esc(PL[who.p]) + ' &rarr; ?' : ''; if (!askEl.innerHTML) askEl.remove(); row.style.display = ''; fb.textContent = ''; fb.className = 'fb'; };
    if (who && PL[who.p]) {
      row.style.display = 'none'; askEl.innerHTML = 'Step 1 · Who is doing it? Choose the person and number.';
      var w1 = 0;
      ord.forEach(function (k) {
        var b = h('button', '', esc(PL[k]), prow); b.type = 'button';
        b.onclick = function () {
          if (b.classList.contains('no')) return;
          if (k === who.p) { chime(); mark(); setTimeout(step2, window.ES_FAST ? 0 : 450); }
          else { w1++; soft(); b.classList.add('no'); fb.className = 'fb hint'; fb.innerHTML = 'Look at who: <b>' + esc(who.words) + '</b> = <b>' + esc(who.pron) + '</b>. Try again.'; }
        };
      });
    } else { prow.remove(); askEl.className = 'who'; askEl.textContent = 'No person here: hab\u00eda (there was / there were) has only one form.'; if (!who || who.p !== 'imp') askEl.remove(); }
    shuffle(sp.options).forEach(function (opt) {
      var b = h('button', '', esc(opt), row); b.type = 'button';
      b.onclick = function () {
        if (b.classList.contains('no')) return;
        if (opt === sp.options[0]) {
          if (!wrong && st.first2.indexOf(sp.id) < 0) st.first2.push(sp.id);
          self.save(); chime(); gap.textContent = opt; self.chosen = true;
          setTimeout(function () {
            C.style.display = 'none'; if (self.verbEl) self.verbEl.style.display = 'none';
            self.say('La abuela Elena', sp.line, [{ t: 'Right! Now click the place she is talking about.', cls: 'good' }], sp.clip);
            self.voice(sp.clip); self.update(); self.stage.focus({ preventScroll: true });
          }, window.ES_FAST ? 0 : 700);
        } else {
          wrong++; soft(); b.classList.add('no');
          fb.className = 'fb' + (wrong >= 2 ? ' hint' : ''); fb.textContent = wrong >= 2 ? 'Try again. Hint: ' + sp.hint2 : 'Try again.';
          if (wrong === 2) self.verbPanel(sp.verb);
        }
      };
    });
    var V = this.cfg.verbs && this.cfg.verbs[sp.verb];
    if (V) { var ib = h('button', 'info', '&#128214; See all the ' + esc(this.cfg.tenseWord || 'imperfect') + ' forms of&nbsp;<b>' + esc(V.title) + '</b>', C); ib.type = 'button'; ib.onclick = function () { self.verbPanel(sp.verb); }; }
    this.update();
  };
  // the reference card: every form of the verb in the imperfect, the ending in colour (marked [like this] in the config)
  G.verbPanel = function (key) {
    var V = this.cfg.verbs && this.cfg.verbs[key]; if (!V) return;
    var P = this.verbEl || (this.verbEl = h('div', 'es3-verb', null, this.stage)); P.innerHTML = '';
    h('h4', '', esc(V.title) + ' · ' + esc(this.cfg.tenseLabel || 'the imperfect'), P);
    var tb = h('table', '', null, P), pers = V.persons || this.cfg.persons;
    V.forms.forEach(function (f, i) { var tr = h('tr', '', null, tb); h('td', 'p', esc(pers[i]), tr); h('td', 'f', esc(f).replace(/\[([^\]]*)\]/g, '<em>$1</em>'), tr); });
    if (V.note) h('div', 'n', esc(V.note), P);
    var b = h('button', '', 'Close', P); b.type = 'button'; b.onclick = function () { P.style.display = 'none'; };
    P.style.display = 'block';
  };
  G.catSound = function (trill) {
    if (this.purrAu) { try { this.purrAu.pause(); } catch (e) {} }
    var f = trill ? (this.cfg.cat.trill || 'audio/martina/trino.mp3') : this.cfg.cat.purr;
    var a = this.purrAu = new Audio(this.base + f); a.muted = muted; var pr = a.play(); if (pr && pr.catch) pr.catch(function () {});
  };
  G.hearts = function (n) {
    var self = this, v = this.cat3d.J.head.getWorldPosition(new THREE.Vector3()); v.y += .15; v.project(this.cam);
    var w = this.stage.clientWidth, hh = this.stage.clientHeight;
    for (var i = 0; i < n; i++) (function (i) { setTimeout(function () { var e = h('div', 'es3-hearts', '&#10084;', self.stage); e.style.left = ((v.x + 1) / 2 * w + (i % 5 - 2) * 16) + 'px'; e.style.top = ((1 - v.y) / 2 * hh) + 'px'; setTimeout(function () { e.remove(); }, 1700); }, i * 160); })(i);
  };
  G.pet = function () { ctx(); this.cat3d.pet(performance.now() / 1000); this.catSound(Math.random() < .3); this.hearts(5); };
  G.celebrate = function () {
    var self = this; this.cat3d.celebrate(performance.now() / 1000); this.catSound(true); this.hearts(8);
    var cols = ['#f5cf4a', '#c0392b', '#2e7d4f', '#2f6f73', '#e2b96b', '#e0436b', '#6fa8dc'], w = this.stage.clientWidth, hh = this.stage.clientHeight;
    for (var i = 0; i < 70; i++) {
      var c = h('div', 'es3-conf', null, this.stage), an = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 200, cx = w * (.3 + Math.random() * .4); c.style.left = cx + 'px'; c.style.top = (hh * .35) + 'px'; c.style.background = cols[i % cols.length];
      c.animate([{ transform: 'translate(0,0) rotate(0deg)', opacity: 1 }, { transform: 'translate(' + (Math.cos(an) * sp) + 'px,' + (Math.sin(an) * sp * .6 - 40) + 'px) rotate(' + (200 + Math.random() * 300) + 'deg)', opacity: 1, offset: .45 }, { transform: 'translate(' + (Math.cos(an) * sp * 1.2) + 'px,' + (Math.sin(an) * sp * .6 + 160) + 'px) rotate(' + (500 + Math.random() * 400) + 'deg)', opacity: 0 }], { duration: 1500 + Math.random() * 700, delay: Math.random() * 250, easing: 'ease-out', fill: 'forwards' });
      (function (c) { setTimeout(function () { c.remove(); }, 2900); })(c);
    }
  };
  G.roundDone = function () {
    var self = this, st = this.state, a = this.cfg.abuela;
    this.celebrate();
    if (st.stage === 'r1') {
      try { document.dispatchEvent(new CustomEvent('martina:celebrate')); } catch (e) {}
      this.voice(a.end1.clip);
      this.say('La abuela Elena', a.end1.es, [{ t: a.end1.en }], a.end1.clip);
      setTimeout(function () {
        self.cardHtml('<h3>Round 1 done!</h3><p>The whole patio has its colors back. You understood every memory of la abuela Elena: <i>había</i>, <i>trepaba</i>, <i>comíamos</i>, <i>tenía</i>…</p><p><b>Round 2 · Dilo bien.</b> The colors fade again! This time each memory is written with its verb missing: choose the right form, listen, then click the place to bring it back.</p>',
          [['Start Round 2', function () { self.beginRound(2); }]]);
      }, window.ES_FAST ? 0 : 2600);
    } else if (st.stage === 'r2') { st.stage = 'done'; this.save(); this.update(); this.voice(a.end2.clip); this.finish(false); }
  };
  G.finish = function (resumed) {
    var self = this, st = this.state, n = st.first2.length, O = this.cfg.spots.length, a = this.cfg.abuela;
    var list = this.cfg.spots.map(function (s) { return '<li>' + esc(s.line) + '</li>'; }).join('');
    this.hidePanel();
    this.cardHtml('<h3>¡Muy bien!</h3><p style="font-family:Garamond,Georgia,serif;font-size:19px;font-style:italic;margin-top:0">' + esc(a.end2.es) + ' (' + esc(a.end2.en) + ')</p><ol>' + list + '</ol><p>You chose ' + n + ' of ' + O + ' verb forms right on the first try.</p>',
      [['&#8635; Play again', function () { self.reset('r1'); }], ['Walk in the patio', function () {}, 'alt']], 'es3-sketch');
    if (!st.reported) {
      st.reported = true; this.save();
      try { window.dispatchEvent(new CustomEvent('mw-game', { detail: { name: this.cfg.title, done: true, summary: 'Brought back 8 places of la abuela Elena\'s estancia; chose ' + n + ' of ' + O + ' imperfect forms on the first try' } })); } catch (e) {}
    }
  };

  /* ---------- a test helper: stand in front of a place and face it (used by the browser test, harmless otherwise) */
  G.goTo = function (kind, id) {
    var aim, tp;
    if (kind === 'spot') { var o = this.spots[id]; aim = o.g.position.clone(); aim.y = Math.min(1.2, o.hitR * .5); var d = o.hitR + 2.5; var dir = new THREE.Vector3(this.pos.x - aim.x, 0, this.pos.z - aim.z); if (dir.length() < .01) dir.set(0, 0, 1); dir.normalize(); tp = aim.clone().addScaledVector(dir, d); }
    else if (kind === 'cat') { aim = this.cat3d.root.position.clone(); tp = aim.clone().add(new THREE.Vector3(0, 0, 1.6)); }
    else { aim = this.abuela.group.position.clone(); aim.y = 1; tp = aim.clone().add(new THREE.Vector3(0, 0, 2.5)); }
    this.pos.set(tp.x, 1.6, tp.z);
    var dx = aim.x - tp.x, dz = aim.z - tp.z, dy = aim.y - 1.6;
    this.yaw = Math.atan2(-dx, -dz); this.pitch = Math.atan2(dy, Math.hypot(dx, dz));
    this.cam.position.copy(this.pos); this.cam.rotation.set(this.pitch, this.yaw, 0, 'YXZ'); this.cam.updateMatrixWorld(true);
  };

  var waiting = null;
  function script(src) { return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
  function load(cb) {
    if (waiting) { waiting.push(cb); return; } waiting = [cb];
    var p = window.THREE ? Promise.resolve() : script(DIR + 'lib/three.min.js');
    p.then(function () { THREE = window.THREE; return THREE.GLTFLoader ? null : script(DIR + 'lib/gltf-loader.js'); })
      .then(function () { var w = waiting; waiting = null; w.forEach(function (f) { f(!!(THREE && THREE.GLTFLoader)); }); })
      .catch(function () { var w = waiting; waiting = null; w.forEach(function (f) { f(false); }); });
  }
  function init() {
    addCSS();
    [].forEach.call(document.querySelectorAll('.estancia'), function (el) {
      if (el._es) return;
      var base = el.getAttribute('data-base') || (DIR + 's2/');
      if (base && !/\/$/.test(base)) base += '/';
      el._es = new Game(el, el.getAttribute('data-cfg') || 'm03/estancia-m03.json', base);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
