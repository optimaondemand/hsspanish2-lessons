/* selva.js v0 (PROOF OF CONCEPT, 2026-12-11): "La selva", Round 1 of "El friso de la historia" in 3D, for Spanish 2 S2,
   Módulo 5, Lección 5.03 (the imperfect paints the scene, the preterite tells what happened). David 2026-12-11: "can we
   make this 3D so that the student can walk through the jungle? They can then distinguish between background
   descriptions (imperfect) and then things that happen in the scene directly (preterite)."
   A first-person walk along a jungle path in the Maya world to the Great Plaza of Copán. Ten carved stones stand beside
   the path, one per piece of the tale "La niña y el quetzal" (the SAME ten pieces and clips as Round 1 of friso.js).
   Walk up to the glowing stone: its piece plays and shows, the verb in gold. The student decides:
     🎨 Escena · the background (imperfect)  → the background quietly paints in (the lake, the volcano, the cornfield with
        Itzel and her grandfather, the quetzal that always circles, the calm morning light);
     ⚡ Evento · it happens now (preterite)   → something happens right in front of you, once (the volcano roars, the
        quetzal flies off to the village, Itzel runs past, night falls by the lake, the smoke stops).
   Wrong = the piece's own hint, and Martina jumps up beside the stone: "Is this how things were, or something that
   happened once?" Try again. At the plaza: a celebration, then a pointer to Round 2 (still the 2D frieze in friso.js).
   Content: s2/m05/selva-m05.json (English UI, effects, layout) + the pieces from s2/m05/friso-m05.json (round1).
   Real photographs (Wikimedia Commons: Copán stelae, Altar Q, glyph blocks, Lake Atitlán): img/game/selva/CREDITS.txt.
   Ground, path, rock textures: lib/sendero (Poly Haven, CC0). People: lib/people (Microsoft Rocketbox, MIT).
   Martina: lib/martina (course model); her Cat code is copied from niebla-m04.js. three.js r158 (MIT).
   Controls: W S or up/down arrows walk, A D or left/right arrows turn, drag to look, click a stone, R = hear it again.
   Markup: <div class="selva" data-cfg="m05/selva-m05.json"></div> (optional data-base = the s2/ folder). Practice only.
   Test hook: ?svdebug -> window.__sv. Progress is saved in localStorage per config file. */
(function () {
  'use strict';
  var SRC = (document.currentScript && document.currentScript.src) || '';
  var DIR = SRC ? SRC.replace(/[^\/]*$/, '') : '../../';
  var THREE;

  /* ------------------------------------------------------------------ tuning */
  var WALK_SPEED = 2.6, TURN_SPEED = 1.9, EYE = 1.6, NEAR_STONE = 3.6;
  var TREES = 120, PALMS = 46, FERNS = 260, BIGLEAF = 120, VINES = 70, STALKS = 260;
  var BD = { W: 620, top: 118, dist: 300, split: .33 };                 // the far backdrop (the Atitlán photo): width, top, distance, where the volcano band ends
  var AMB_VOL = .5, MUSIC_VOL = .22;

  /* ------------------------------------------------------------------ look */
  var CSS = [
    '.sv{font-family:"Segoe UI",Lato,Arial,sans-serif;color:#22301f;border:2px solid #4f6b3a;border-radius:6px;background:#eef2e6;margin:18px 0;overflow:hidden;user-select:none}',
    '.sv-head{display:flex;align-items:center;gap:12px;padding:8px 14px;background:linear-gradient(#f5f8ee,#dfe8d2);border-bottom:2px solid #4f6b3a;flex-wrap:wrap}',
    '.sv-title{font-family:Garamond,"Palatino Linotype","Book Antiqua",Georgia,serif;font-size:26px;color:#2d4a26;line-height:1.05;font-weight:bold}',
    '.sv-title small{display:block;font-family:"Segoe UI",Arial,sans-serif;font-weight:600;font-size:13px;color:#5d6b55;letter-spacing:.04em}',
    '.sv-btns{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}',
    '.sv-hb{font:600 14px "Segoe UI",Arial,sans-serif;border:2px solid #4f6b3a;background:#fbfcf7;color:#22301f;border-radius:6px;padding:4px 10px;cursor:pointer}',
    '.sv-hb:hover{background:#e3ecd6}',
    '.sv-stage{position:relative;background:#cfd6cc;overflow:hidden;outline:none}',
    '.sv-stage:focus-visible{box-shadow:inset 0 0 0 3px #e2b96b}',
    '.sv-stage canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}',
    '.sv-stage canvas.hot{cursor:pointer}.sv-stage canvas.drag{cursor:grabbing}',
    '.sv-obj{position:absolute;z-index:3;left:12px;top:12px;max-width:56%;background:rgba(24,36,22,.86);color:#f2f5ee;font:600 16px/1.35 "Segoe UI",Arial,sans-serif;padding:8px 14px;border-radius:10px;box-shadow:0 3px 10px rgba(0,0,0,.3)}',
    '.sv-obj b{color:#f3cf7a}',
    '.sv-word{position:absolute;z-index:5;transform:translate(-50%,-115%);pointer-events:none;background:#fffbea;border:2px solid #c9a227;border-radius:12px;padding:5px 14px 6px;text-align:center;box-shadow:0 4px 14px rgba(0,0,0,.3);display:none}.sv-word b{display:block;font:700 26px Garamond,"Palatino Linotype",Georgia,serif;color:#2d4a26}.sv-word span{font:600 14px "Segoe UI",Arial,sans-serif;color:#5d6b55}',
    '.sv-words{position:absolute;z-index:3;left:12px;bottom:12px;background:rgba(24,36,22,.8);color:#e9f1df;font:600 13px "Segoe UI",Arial,sans-serif;padding:4px 10px;border-radius:12px}.sv-words b{color:#f3cf7a}',
    '.sv-prog{position:absolute;z-index:3;right:12px;top:12px;background:rgba(24,36,22,.86);color:#f3cf7a;font:700 15px "Segoe UI",Arial,sans-serif;padding:6px 12px;border-radius:14px;text-align:right}',
    '.sv-prog .dots{display:flex;gap:4px;margin-top:5px;justify-content:flex-end}.sv-prog .dots i{width:12px;height:12px;border-radius:50%;background:rgba(255,255,255,.25);display:block}',
    '.sv-prog .dots i.s{background:#7fc4e8}.sv-prog .dots i.e{background:#f0a24a}',
    '.sv-help{position:absolute;z-index:2;right:12px;top:66px;background:rgba(250,252,247,.92);color:#22301f;font:13.5px/1.5 "Segoe UI",Arial,sans-serif;padding:6px 10px;border-radius:8px;border:1px solid #a9b8a5;max-width:300px}',
    '.sv-help kbd,.sv-card kbd{font:700 12px "Segoe UI",Arial,sans-serif;border:1px solid #9aa898;border-bottom-width:2px;border-radius:4px;padding:0 4px;background:#fff}',
    '.sv-help button{font:600 12px "Segoe UI";border:0;background:none;color:#2d4a26;cursor:pointer;padding:0 0 0 6px;text-decoration:underline}',
    '.sv-panel{position:absolute;z-index:3;left:50%;bottom:14px;transform:translateX(-50%);width:min(760px,70%);background:rgba(20,30,18,.9);color:#fff;border-radius:12px;padding:10px 16px 12px;box-shadow:0 6px 20px rgba(0,0,0,.4);display:none}',
    '.sv-who{font:700 12px "Segoe UI",Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#f3cf7a}',
    '.sv-es{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:27px;line-height:1.25;color:#fff}',
    '.sv-es b,.sv-choose .s b{color:#f3c64a}',
    '.sv-en{font-size:16px;line-height:1.4;color:#dfe6da;margin-top:3px}.sv-en.good{color:#a8e6a1;font-weight:700}.sv-en.sub{font-size:17px;font-style:italic;color:#f1f5ec;margin-top:0}',
    '.sv-choose .en{font:italic 17px/1.35 "Segoe UI",Arial,sans-serif;color:#4d5c47;margin:0 0 4px}',
    '.sv-card ol.story .en{display:block;font:italic 15.5px/1.35 "Segoe UI",Arial,sans-serif;color:#5b6656}',
    '.sv-card.side{left:auto;width:min(440px,46%);background:none;align-items:stretch;padding:10px}.sv-card.side .in{width:100%;max-height:100%;padding:12px 18px}.sv-card.side h3{font-size:26px}',
    '.sv-say{border:0;background:#f3cf7a;color:#2b1d10;border-radius:16px;height:32px;padding:0 12px;cursor:pointer;font:700 14px "Segoe UI",Arial,sans-serif;vertical-align:middle;margin:6px 8px 0 0}',
    '.sv-say:hover{background:#ffe3a0}',
    '.sv-choose{position:absolute;z-index:5;left:50%;bottom:10px;transform:translateX(-50%);width:min(780px,94%);background:rgba(250,248,238,.97);border:2px solid #4f6b3a;border-radius:12px;padding:8px 16px 10px;box-shadow:0 10px 30px rgba(0,0,0,.45);display:none;text-align:center}',
    '.sv-choose .k{font:700 12px "Segoe UI";letter-spacing:.14em;text-transform:uppercase;color:#8a3b22}',
    '.sv-choose .s{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:29px;line-height:1.25;color:#22301f;margin:2px 0 2px}',
    '.sv-choose .s b{color:#9a6a00;background:#fff1b8;border-radius:5px;padding:0 5px;box-shadow:0 0 0 2px #e3b23c}',
    '.sv-choose .q{font:600 15px "Segoe UI",Arial,sans-serif;color:#4a5a44;margin:0 0 6px}',
    '.sv-choose .opts{display:flex;gap:10px;justify-content:center;flex-wrap:nowrap}',
    '.sv-choose .opts button{font:700 17px "Segoe UI",Arial,sans-serif;flex:1;max-width:320px;padding:8px 12px;border:3px solid;border-radius:12px;cursor:pointer;background:#fff}',
    '.sv-choose .opts .sc{border-color:#3d8fb8;color:#1f5e7d}.sv-choose .opts .sc:hover{background:#e6f4fb}',
    '.sv-choose .opts .ev{border-color:#d9822b;color:#8a4a0c}.sv-choose .opts .ev:hover{background:#fdf0e1}',
    '.sv-choose .opts button.no{opacity:.4;text-decoration:line-through;cursor:default}',
    '.sv-choose .fb{min-height:22px;margin-top:8px;font:600 16px/1.4 "Segoe UI",Arial,sans-serif;color:#9b2c1c}.sv-choose .fb.good{color:#1f6b3a}',
    '.sv-choose .row2{margin-top:2px}.sv-choose .row2 .sv-say{margin-top:4px}',
    '.sv-label{position:absolute;transform:translate(-50%,-100%);pointer-events:none;background:#fff8e6;border:2px solid #8a3b22;color:#5e2214;font:700 15px "Segoe UI",Arial,sans-serif;padding:1px 9px;border-radius:12px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.25)}',
    '.sv-label.done{border-color:#2A9D5C;color:#1f6b3a;background:#f1fbf3}',
    '.sv-bubble{position:absolute;z-index:4;transform:translate(-50%,-100%);pointer-events:none;background:#fff8e1;border:2px solid #c9a227;color:#5a4300;font:700 16px/1.35 "Segoe UI",Arial,sans-serif;padding:6px 12px;border-radius:14px;max-width:300px;text-align:center;box-shadow:0 3px 10px rgba(0,0,0,.3);display:none}',
    '.sv-bubble:after{content:"";position:absolute;left:50%;bottom:-10px;margin-left:-8px;border:8px solid transparent;border-top-color:#c9a227;border-bottom:0}',
    '.sv-tip{position:absolute;z-index:4;transform:translate(14px,8px);pointer-events:none;background:rgba(20,30,18,.88);color:#fff;font:600 14px "Segoe UI",Arial,sans-serif;padding:3px 9px;border-radius:8px;white-space:nowrap;display:none}',
    '.sv-cross{position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:rgba(255,255,255,.85);box-shadow:0 0 0 2px rgba(0,0,0,.35);pointer-events:none}',
    '.sv-flash{position:absolute;left:50%;top:58px;transform:translateX(-50%);z-index:4;background:#8a3b22;color:#fff;font:700 15px "Segoe UI",Arial,sans-serif;padding:6px 14px;border-radius:16px;display:none;pointer-events:none;max-width:80%;text-align:center}',
    '.sv-fx{position:absolute;left:50%;top:22%;transform:translateX(-50%);z-index:4;font:800 22px "Segoe UI",Arial,sans-serif;padding:8px 20px;border-radius:999px;display:none;pointer-events:none;box-shadow:0 4px 14px rgba(0,0,0,.35)}',
    '.sv-fx.s{background:#e6f4fb;color:#1f5e7d;border:3px solid #3d8fb8}.sv-fx.e{background:#fdf0e1;color:#8a4a0c;border:3px solid #d9822b}',
    '.sv-card{position:absolute;z-index:6;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(20,28,18,.55)}',
    '.sv-card .in{width:min(680px,90%);background:#f8faf3;border:2px solid #4f6b3a;border-radius:10px;padding:16px 26px;box-shadow:0 10px 30px rgba(0,0,0,.45);max-height:94%;overflow:auto}',
    '.sv-card h3{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:32px;color:#2d4a26;margin:0 0 4px}',
    '.sv-card p{font-size:16.5px;line-height:1.5;margin:8px 0}',
    '.sv-card .rules{background:#fff8e6;border:2px solid #c9a227;border-radius:10px;padding:8px 14px 8px 32px;margin:8px 0;font-size:16.5px;line-height:1.5}',
    '.sv-card .rules li{margin:4px 0}',
    '.sv-card .key{display:flex;gap:10px;flex-wrap:wrap;margin:6px 0}.sv-card .key span{font:700 15px "Segoe UI",Arial,sans-serif;border-radius:999px;padding:4px 12px;border:2px solid}',
    '.sv-card .key .s{background:#e6f4fb;color:#1f5e7d;border-color:#3d8fb8}.sv-card .key .e{background:#fdf0e1;color:#8a4a0c;border-color:#d9822b}',
    '.sv-card .go{font:700 18px "Segoe UI",Arial,sans-serif;background:#2d4a26;color:#fff;border:0;border-radius:999px;padding:10px 26px;cursor:pointer;margin-top:8px;box-shadow:0 0 0 3px #fff,0 0 0 5px #b8892e}',
    '.sv-card .go:hover{background:#1f3a1a}.sv-card .go.alt{background:#fff;color:#22301f;box-shadow:0 0 0 2px #4f6b3a}',
    '.sv-card ol.story{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:19px;line-height:1.5;margin:6px 0;padding-left:26px}',
    '.sv-card ol.story li.s{color:#1f5e7d}.sv-card ol.story li.e{color:#8a4a0c}',
    '.sv-hearts{position:absolute;pointer-events:none;font-size:26px;color:#e0436b;animation:svheart 1.6s ease-out forwards;z-index:4}',
    '@keyframes svheart{0%{transform:translate(-50%,0) scale(.6);opacity:1}100%{transform:translate(-50%,-90px) scale(1.25);opacity:0}}',
    '.sv-conf{position:absolute;top:-16px;width:9px;height:14px;z-index:8;pointer-events:none;border-radius:2px}',
    '.sv-arrow{position:absolute;z-index:3;width:0;height:0;pointer-events:none;display:none}',
    '.sv-arrow span{position:absolute;left:-26px;top:-26px;width:52px;height:52px;border-radius:50%;background:rgba(138,59,34,.92);color:#fff;font:700 30px/52px "Segoe UI",Arial,sans-serif;text-align:center;box-shadow:0 0 0 3px #fbfcf8,0 4px 12px rgba(0,0,0,.4)}',
    '.sv-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#22301f;font-size:18px;text-align:center;padding:20px}',
    '.sv:fullscreen{display:flex;flex-direction:column;width:100vw;height:100vh;margin:0;border:0;border-radius:0}',
    '.sv:fullscreen .sv-stage{flex:1}'
  ].join('\n');

  function addCSS() { if (document.getElementById('sv-css')) return; var s = document.createElement('style'); s.id = 'sv-css'; s.textContent = CSS; document.head.appendChild(s); }
  function h(tag, cls, html, p) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (p) p.appendChild(e); return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rnd(i, k) { var v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }
  function ease(u) { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }
  function fast() { return !!window.SV_FAST; }

  /* ------------------------------------------------------------------ sounds */
  var AC = null, MASTER = null, muted = false, musicOn = true;
  try { muted = localStorage.getItem('dg-muted') === '1'; musicOn = localStorage.getItem('sv-music') !== '0'; } catch (e) {}
  function ctx() { if (!AC) { var C = window.AudioContext || window.webkitAudioContext; if (C) { AC = new C(); MASTER = AC.createGain(); MASTER.gain.value = muted ? 0 : 1; MASTER.connect(AC.destination); } } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
  function tone(f, t, dur, type, vol) {
    var a = ctx(); if (!a) return;
    var o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f, t0);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + .015); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(MASTER); o.start(t0); o.stop(t0 + dur + .05);
  }
  function soft() { tone(330, 0, .35, 'triangle', .09); tone(294, .16, .45, 'triangle', .08); }
  function shimmer() { [784, 988, 1175, 1568].forEach(function (f, i) { tone(f, i * .08, .9, 'sine', .05); }); }
  function loopSound(url) {
    var o = { gain: null, url: url };
    o.start = function () {
      var a = ctx(); if (!a || o.gain) return;
      o.gain = a.createGain(); o.gain.gain.value = 0; o.gain.connect(MASTER);
      fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(function (buf) { return new Promise(function (ok, no) { a.decodeAudioData(buf, ok, no); }); })
        .then(function (b) { var s = a.createBufferSource(); s.buffer = b; s.loop = true; s.connect(o.gain); s.start(); }).catch(function (e) { if (window.console) console.warn('sound', url, e); });
    };
    o.set = function (v, dt) { if (!o.gain) return; var g = o.gain.gain; g.value += (v - g.value) * Math.min(1, (dt || .016) * 1.5); };
    return o;
  }

  /* ------------------------------------------------------------------ small model kit */
  var MAT = {};
  function mat(c, r, extra) { var k = c + '|' + r + (extra ? JSON.stringify(extra) : ''); if (MAT[k]) return MAT[k]; var o = { color: c, roughness: r == null ? .8 : r, metalness: 0 }; if (extra) for (var e in extra) o[e] = extra[e]; return (MAT[k] = new THREE.MeshStandardMaterial(o)); }
  function M(geo, m, sx, sy, sz, x, y, z, rx, ry, rz, p) { var o = new THREE.Mesh(geo, m); o.scale.set(sx, sy, sz); o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); if (p) p.add(o); return o; }
  function canvasTex(w, hh, draw) { var c = document.createElement('canvas'); c.width = w; c.height = hh; draw(c.getContext('2d'), w, hh); var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
  function rockGeo(seed, detail) {
    var g = new THREE.IcosahedronGeometry(1, detail == null ? 2 : detail), p = g.attributes.position, v = new THREE.Vector3();
    for (var i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); var n = .78 + .3 * rnd(Math.round(v.x * 7 + v.y * 13 + v.z * 17) + seed * 31, seed); v.multiplyScalar(n); p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); return g;
  }
  // join several non-indexed or indexed geometries (position, normal, uv) into one, so a plant is one draw call
  function merge(list) {
    var pos = [], nor = [], uv = [], idx = [], base = 0;
    list.forEach(function (g) {
      g = g.index ? g : g; var p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
      for (var i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); uv.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); }
      if (g.index) for (var j = 0; j < g.index.count; j++) idx.push(g.index.getX(j) + base); else for (j = 0; j < p.count; j++) idx.push(j + base);
      base += p.count;
    });
    var out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); out.setIndex(idx); return out;
  }
  // a leaf, drawn on a transparent canvas: kind 'palm' (a frond of thin leaflets), 'fern', 'broad' (banana / monstera), 'corn'
  function leafTex(kind) {
    return canvasTex(kind === 'corn' ? 128 : 256, 512, function (c, w, hh) {
      c.clearRect(0, 0, w, hh);
      var dark = '#2f5a22', mid = '#4f8a2e', light = '#7cb342';
      if (kind === 'palm' || kind === 'fern') {
        c.strokeStyle = '#5b4a2a'; c.lineWidth = kind === 'palm' ? 5 : 3; c.beginPath(); c.moveTo(w / 2, hh); c.lineTo(w / 2, 8); c.stroke();
        var n = kind === 'palm' ? 34 : 22;
        for (var i = 0; i < n; i++) {
          var y = hh - 20 - i * (hh - 40) / n, len = (kind === 'palm' ? w * .46 : w * .42) * Math.sin((i + 2) / (n + 2) * Math.PI) + 8;
          [-1, 1].forEach(function (s) {
            c.fillStyle = [dark, mid, light][(i + (s > 0 ? 1 : 0)) % 3];
            c.beginPath(); c.moveTo(w / 2, y); c.quadraticCurveTo(w / 2 + s * len * .55, y - 18, w / 2 + s * len, y + (kind === 'palm' ? 26 : 8));
            c.quadraticCurveTo(w / 2 + s * len * .5, y - 4, w / 2, y + 6); c.fill();
          });
        }
      } else if (kind === 'broad') {
        var g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, dark); g.addColorStop(.5, light); g.addColorStop(1, mid);
        c.fillStyle = g; c.beginPath(); c.moveTo(w / 2, hh - 4); c.bezierCurveTo(-w * .15, hh * .7, w * .05, hh * .08, w / 2, 6); c.bezierCurveTo(w * .95, hh * .08, w * 1.15, hh * .7, w / 2, hh - 4); c.fill();
        c.strokeStyle = 'rgba(220,240,180,.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(w / 2, hh - 4); c.lineTo(w / 2, 10); c.stroke();
        c.lineWidth = 1.5; for (var k = 0; k < 14; k++) { var yy = 40 + k * (hh - 80) / 14; c.beginPath(); c.moveTo(w / 2, yy + 20); c.lineTo(w * .14, yy - 10); c.moveTo(w / 2, yy + 20); c.lineTo(w * .86, yy - 10); c.stroke(); }
        c.globalCompositeOperation = 'destination-out'; for (k = 0; k < 6; k++) { c.fillRect(rnd(k, 3) > .5 ? 0 : w * .82, 80 + k * 60, w * .18, 6); } c.globalCompositeOperation = 'source-over';
      } else {                                                                               // corn: a tall stalk, long leaves, a tassel and a cob
        c.strokeStyle = '#7a8f3a'; c.lineWidth = 7; c.beginPath(); c.moveTo(w / 2, hh); c.lineTo(w / 2, 40); c.stroke();
        for (var j = 0; j < 8; j++) { var yj = hh - 60 - j * 52, s2 = j % 2 ? 1 : -1; c.strokeStyle = j % 3 ? '#6f9a32' : '#8aae3c'; c.lineWidth = 9 - j * .6; c.beginPath(); c.moveTo(w / 2, yj); c.quadraticCurveTo(w / 2 + s2 * 50, yj - 60, w / 2 + s2 * 62, yj + 30); c.stroke(); }
        c.strokeStyle = '#d8c070'; c.lineWidth = 3; for (j = 0; j < 6; j++) { c.beginPath(); c.moveTo(w / 2, 44); c.lineTo(w / 2 + (j - 2.5) * 8, 4 + (j % 2) * 8); c.stroke(); }
        c.fillStyle = '#e8c650'; c.beginPath(); c.ellipse(w / 2 + 11, hh * .52, 8, 26, .2, 0, Math.PI * 2); c.fill(); c.fillStyle = '#9db04a'; c.beginPath(); c.ellipse(w / 2 + 13, hh * .55, 9, 22, .35, 0, Math.PI); c.fill();
      }
    });
  }
  function limestoneTex() {                                                                  // pale grey-green weathered limestone: speckles, soft stains, fine cracks (no bark)
    var t = canvasTex(512, 512, function (c, w) {
      c.fillStyle = '#b4b8a6'; c.fillRect(0, 0, w, w);
      for (var i = 0; i < 2600; i++) { var r = rnd(i, 1), v = 150 + Math.floor(rnd(i, 2) * 60); c.fillStyle = 'rgba(' + v + ',' + (v + 4) + ',' + (v - 8) + ',' + (.18 + r * .3) + ')'; c.fillRect(rnd(i, 3) * w, rnd(i, 4) * w, 1 + r * 3, 1 + r * 3); }
      for (var j = 0; j < 22; j++) { var gx = c.createRadialGradient(rnd(j, 5) * w, rnd(j, 6) * w, 2, rnd(j, 5) * w, rnd(j, 6) * w, 30 + rnd(j, 7) * 70); gx.addColorStop(0, j % 3 ? 'rgba(96,104,84,.28)' : 'rgba(110,128,70,.22)'); gx.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gx; c.fillRect(0, 0, w, w); }
      c.strokeStyle = 'rgba(70,74,62,.35)'; c.lineWidth = 1.2;
      for (var k = 0; k < 14; k++) { var x = rnd(k, 8) * w, y = rnd(k, 9) * w; c.beginPath(); c.moveTo(x, y); for (var m = 0; m < 5; m++) { x += (rnd(k, 10 + m) - .5) * 40; y += 12 + rnd(k, 20 + m) * 22; c.lineTo(x, y); } c.stroke(); }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }
  function glowTex(inner, outer) {
    return canvasTex(128, 128, function (c, w) { var g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, inner); g.addColorStop(.35, outer); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
  }

  /* ------------------------------------------------------------------ Martina, the course cat, in 3D (from niebla-m04.js; she
     follows you along the path, can be petted, jumps beside a stone to help after a wrong answer, celebrates at the end) */
  var CAT_SCALE = .46, CAT_CLIP_SPEED = .242, CAT_WALK = .22, CAT_RUN = 2.2;
  function Cat(url) {
    var self = this, root = this.root = new THREE.Group();
    this.J = { head: new THREE.Object3D() }; this.J.head.position.set(0, .3, .12); root.add(this.J.head);
    var hit = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ visible: false }));
    hit.scale.set(.22, .22, .3); hit.position.set(0, .18, 0); hit.userData.hit = { kind: 'cat' }; root.add(hit); this.meshes = [hit];
    this.goal = 'sit'; this.walk = 0; this.speed = CAT_WALK; this.purrUntil = 0; this.lookW = 0; this.jumpT = null; this.cur = null; this.act = null;
    new THREE.GLTFLoader().load(url, function (g) {
      var m = self.model = g.scene; m.scale.setScalar(CAT_SCALE);
      m.traverse(function (x) {
        if (x.isMesh) { x.castShadow = false; x.frustumCulled = false; }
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
    if (this.jumpT != null) return 'jump';
    if (this.goal === 'celebrate') return 'celebrate';
    if (this.goal === 'sit') return 'sit';
    return this.walk > .5 ? 'walk' : 'idle';
  };
  Cat.prototype.apply = function (t, cam, dt) {
    if (!this.ready) return;
    var name = this.clipFor(), A = this.acts, a = A[name]; if (!a) return;
    if (name !== this.cur) {
      var prev = this.cur ? A[this.cur] : null;
      a.reset(); a.setEffectiveWeight(1); a.setEffectiveTimeScale(1);
      a.setLoop(name === 'jump' ? THREE.LoopOnce : THREE.LoopRepeat); a.clampWhenFinished = true; a.play();
      if (prev) prev.crossFadeTo(a, name === 'jump' || this.cur === 'jump' ? .12 : .3, false);
      this.cur = name;
    }
    if (name === 'walk') a.setEffectiveTimeScale(Math.min(4.5, this.speed / (CAT_CLIP_SPEED * CAT_SCALE)));
    if (name === 'jump') { a.setEffectiveTimeScale(0); a.time = this.jumpT; }
    this.mixer.update(dt || 0);
    if (name === 'jump' && this.rootBone) this.rootBone.position.copy(this.rootRest);
    if (t < this.purrUntil && this.shutPose) this.shutPose.forEach(function (s) { s[0].quaternion.copy(s[1]); s[0].scale.copy(s[2]); });
    var hb = this.headBone, want = this.look && cam ? 1 : 0;
    this.lookW += (want - this.lookW) * Math.min(1, (dt || 0) * 4);
    if (hb && this.headFwd && this.lookW > .01) {
      this.root.updateMatrixWorld(true);
      var qw = hb.getWorldQuaternion(new THREE.Quaternion()), fwd = this.headFwd.clone().applyQuaternion(qw);
      var hp = hb.getWorldPosition(new THREE.Vector3()), cp = cam.getWorldPosition(new THREE.Vector3()), to = cp.sub(hp).normalize();
      var ang = fwd.angleTo(to); if (ang > 1.05) to = fwd.clone().lerp(to, 1.05 / ang).normalize();
      var turn = new THREE.Quaternion().setFromUnitVectors(fwd, to), full = new THREE.Quaternion().slerp(turn, this.lookW);
      var nw = full.multiply(qw), pq = hb.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
      hb.quaternion.copy(pq.multiply(nw));
    }
  };
  Cat.prototype.faceTo = function (x, z, dt, rate) {
    var r = this.root, want = Math.atan2(x - r.position.x, z - r.position.z), d = want - r.rotation.y;
    while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
    r.rotation.y += d * Math.min(1, dt * (rate || 6)); return Math.abs(d);
  };
  Cat.prototype.jumpTo = function (to, t) { var r = this.root.position; this.act = { k: 'jump', to: to.clone(), t0: t, from: r.clone() }; };
  Cat.prototype.update = function (dt, t, G) {
    var r = this.root, cam = G.cam, pl = G.pos; this.jumpT = null;
    if (this.dance) {                                                                         // dancing in the plaza: hops, a twirl every few seconds, then faces you
      var e0 = t - this.dance, cyc = e0 % 4.2, base = G.danceSpot ? G.danceSpot.y : 0;
      if (!this.scarfOn && this.model) { this.scarfOn = true; G.fiestaScarf(true); }
      this.goal = 'celebrate'; this.walk = 0; this.look = cyc > 2.2;
      r.position.y = base + Math.abs(Math.sin(e0 * 3.6)) * .2;
      if (cyc < 1.1) r.rotation.y += dt * Math.PI * 2 / 1.1;                                   // a full twirl
      else { this.faceTo(pl.x, pl.z, dt, 5); r.rotation.z = Math.sin(e0 * 3.6) * .12; }
      if (cyc < 1.1) r.rotation.z = 0;
      this.apply(t, cam, dt); return;
    }
    if (this.party) {
      var e = t - this.party; this.faceTo(pl.x, pl.z, dt, 8); this.goal = e < 2.4 ? 'celebrate' : 'sit'; this.look = e >= 2.4; this.walk = 0;
      if (e > 5) this.party = 0;
      this.apply(t, cam, dt); return;
    }
    var a = this.act;
    if (a && a.k === 'jump') {
      var e2 = t - a.t0, D = .6, to = a.to;
      this.jumpT = e2 < .4 ? e2 / .4 * 10 / 30 : e2 < .4 + D ? (11 + (e2 - .4) / D * 16) / 30 : Math.min(38, 27 + (e2 - .4 - D) / .3 * 11) / 30;
      if (e2 < .4) { this.goal = 'crouch'; this.faceTo(to.x, to.z, dt, 10); }
      else if (e2 < .4 + D) { var u = (e2 - .4) / D, top = Math.max(a.from.y, to.y) + .45;
        r.position.x = a.from.x + (to.x - a.from.x) * u; r.position.z = a.from.z + (to.z - a.from.z) * u;
        r.position.y = (1 - u) * (1 - u) * a.from.y + 2 * u * (1 - u) * (top * 2 - (a.from.y + to.y) / 2) + u * u * to.y; }
      else if (e2 < .4 + D + .3) { r.position.copy(to); this.goal = 'crouch'; }
      else this.act = null;
      this.apply(t, cam, dt); return;
    }
    if (this.helpUntil && t < this.helpUntil) {                                               // helping beside a stone: sit up tall and look at you
      this.walk = 0; this.goal = 'sit'; this.look = true; this.faceTo(pl.x, pl.z, dt, 5); this.apply(t, cam, dt); return;
    }
    if (this.helpUntil) { this.helpUntil = 0; if (r.position.y > .05) { var tg0 = G.catTarget(); this.jumpTo(new THREE.Vector3(tg0.x, 0, tg0.z), t); this.apply(t, cam, dt); return; } }
    if (this.petUntil && t < this.petUntil) { this.walk = 0; this.faceTo(pl.x, pl.z, dt, 4); this.goal = 'sit'; this.look = true; this.apply(t, cam, dt); return; }
    var tg = G.catTarget(), dx = tg.x - r.position.x, dz = tg.z - r.position.z, dist = Math.hypot(dx, dz);
    var toMe = Math.hypot(pl.x - r.position.x, pl.z - r.position.z);
    if (dist > 22 && !G.onScreen3(r.position)) { r.position.set(tg.x, 0, tg.z); dist = 0; }
    var moving = this.walking ? dist > .35 : dist > 1.6;
    if (toMe < .7) moving = false;
    this.walking = moving;
    this.walk += ((moving ? 1 : 0) - this.walk) * Math.min(1, dt * 6);
    if (moving) {
      this.speed = clamp(dist * .9, .5, CAT_RUN);
      var turn = this.faceTo(tg.x, tg.z, dt, 7), sp = this.speed * dt * (turn > .9 ? .3 : 1);
      if (dist <= sp) { r.position.x = tg.x; r.position.z = tg.z; } else { r.position.x += dx / dist * sp; r.position.z += dz / dist * sp; }
      r.position.y = G.groundY(r.position.x, r.position.z);
      this.goal = 'stand'; this.look = false;
    } else { this.goal = 'sit'; this.look = toMe < 6; this.faceTo(pl.x, pl.z, dt, 3); }
    this.apply(t, cam, dt);
  };
  Cat.prototype.pet = function (t) { this.petUntil = t + 4; this.purrUntil = t + 2.6; };
  Cat.prototype.celebrate = function (t) { this.party = t; };

  /* ------------------------------------------------------------------ people (Rocketbox) */
  var MIXERS = [];
  function Person(gltf) {
    var m = this.model = gltf.scene; this.root = new THREE.Group(); this.root.add(m);
    m.traverse(function (x) { if (x.isMesh) { x.castShadow = false; x.frustumCulled = false; (Array.isArray(x.material) ? x.material : [x.material]).forEach(function (mm) { if (mm && mm.metalness > 0) { mm.metalness = 0; mm.needsUpdate = true; } }); } });
    this.mixer = new THREE.AnimationMixer(m); MIXERS.push(this.mixer);
    var clips = {}; gltf.animations.forEach(function (c) { clips[c.name] = c; }); this.clips = clips;
    var self = this; this.bones = {};
    m.traverse(function (b) { if (!/Bip0/.test(b.name)) return; var n = b.name.replace(/^Bip0\d[ _]/, '').replace(/_/g, ' '); self.bones[n] = b; });
    this.rest = []; m.traverse(function (b) { if (b.isBone) self.rest.push([b, b.position.clone(), b.quaternion.clone(), b.scale.clone()]); });   // the model's own standing pose, before any clip plays
    this.idle = this.mixer.clipAction(clips.sit_idle); this.idle.play(); this.idle.time = Math.random() * 3;
  }

  /* ------------------------------------------------------------------ the game */
  function Game(root, cfgPath, base) {
    if (/[?&]svdebug/.test(location.search)) window.__sv = this;
    this.rootEl = root; this.cfgPath = cfgPath; this.base = base; this.key = 'selva:' + cfgPath;
    this.keys = {}; this.yaw = 0; this.pitch = -.04; this.pos = null; this.tweens = []; this.stones = [];
    this.build();
  }
  var G = Game.prototype;

  G.build = function () {
    var self = this, box = this.box = h('div', 'sv', null, this.rootEl);
    var head = h('div', 'sv-head', null, box);
    this.titleEl = h('div', 'sv-title', 'La selva<small>Loading…</small>', head);
    var btns = h('div', 'sv-btns', null, head);
    var mu = this.muteBtn = h('button', 'sv-hb', muted ? '🔇 Sound off' : '🔊 Sound on', btns); mu.type = 'button';
    mu.onclick = function () { self.setMuted(!muted); self.stage.focus({ preventScroll: true }); };
    var mb = this.musicBtn = h('button', 'sv-hb', musicOn ? '🎵 Música: on' : '🎵 Música: off', btns); mb.type = 'button';
    mb.onclick = function () { musicOn = !musicOn; try { localStorage.setItem('sv-music', musicOn ? '1' : '0'); } catch (e) {} mb.textContent = musicOn ? '🎵 Música: on' : '🎵 Música: off'; self.stage.focus({ preventScroll: true }); };
    if (document.fullscreenEnabled && box.requestFullscreen) { var fs = h('button', 'sv-hb', '⛶ Full screen', btns); fs.type = 'button'; fs.onclick = function () { if (document.fullscreenElement) document.exitFullscreen(); else box.requestFullscreen().catch(function () {}); }; }
    var so = h('button', 'sv-hb', '↻ Start over', btns); so.type = 'button'; so.onclick = function () { self.confirmRestart(); };
    this.stage = h('div', 'sv-stage', null, box); this.stage.tabIndex = 0; this.stage.setAttribute('aria-label', 'A jungle path. Use W A S D or the arrow keys to walk.');
    this.loadEl = h('div', 'sv-load', 'The jungle is waking up…', this.stage);
    this.sizeStage();
    var get = function (p) { return fetch(self.base + p).then(function (r) { if (!r.ok) throw new Error(p + ' ' + r.status); return r.json(); }); };
    get(this.cfgPath).then(function (cfg) {
      self.cfg = cfg; self.A = DIR + cfg.assets;
      self.titleEl.innerHTML = esc(cfg.title) + ' · ' + esc(cfg.subtitle) + '<small>' + esc(cfg.where || '') + '</small>';
      return get(cfg.source);
    }).then(function (src) {
      self.src = src; self.pieces = src.round1.pieces;
      load(function (ok) {
        if (!ok) { self.loadEl.textContent = 'This game needs 3D graphics (WebGL), which this browser has turned off.'; return; }
        try { self.start3d(); } catch (e) { self.loadEl.textContent = 'This game needs 3D graphics (WebGL), which this browser has turned off.'; if (window.console) console.error(e); return; }
        self.loadAll();
      });
    }).catch(function (e) { self.loadEl.textContent = 'The game could not load its content.'; if (window.console) console.error(e); });
  };
  G.setMuted = function (m) {
    muted = m; this.muteBtn.textContent = muted ? '🔇 Sound off' : '🔊 Sound on';
    try { localStorage.setItem('dg-muted', muted ? '1' : '0'); } catch (e) {}
    if (MASTER) MASTER.gain.value = muted ? 0 : 1; if (this.au) this.au.muted = muted; if (this.purrAu) this.purrAu.muted = muted;
  };
  G.sizeStage = function () {
    var w = this.stage.clientWidth || 900, full = document.fullscreenElement === this.box, hh = full ? this.stage.clientHeight : Math.round(w * 9 / 16);
    if (!full) this.stage.style.height = hh + 'px'; else this.stage.style.height = '';
    if (this.r) { this.r.setSize(w, hh, false); this.cam.aspect = w / hh; this.cam.updateProjectionMatrix(); }
  };

  /* ---------- the land: a path along a ridge; the jungle climbs to the right; to the left the slope falls away to the
     valley (the cornfield is on that slope) and, far off, Lake Atitlán and its volcanoes */
  G.pathX = function (z) { var A = this.cfg.scene.pathWiggle; return Math.sin(z * .07) * A + Math.sin(z * .023 + 1.3) * A * .6; };
  G.groundY = function (x, z) {
    var sc = this.cfg.scene, off = x - this.pathX(z), hw = sc.halfWidth + 1;
    var y = 0;
    if (off > hw) { var o = off - hw; y = Math.pow(o, 1.3) * .22 + (Math.sin(x * .31) + Math.cos(z * .27)) * Math.min(o, 4) * .12; }
    else if (off < -hw) { var o2 = -off - hw; y = -Math.pow(o2, 1.12) * .2 - Math.max(0, o2 - 16) * .35 + Math.sin(z * .2 + x * .1) * Math.min(o2, 6) * .05; }
    var pz = sc.plazaZ, d = z - pz;                                                           // the plaza: a wide flat lawn
    if (d < 8) { var k = ease((8 - d) / 6); y *= 1 - k * clamp(1 - (Math.abs(x) - 16) / 10, 0, 1); }
    return y;
  };


  // the height of the ground exactly as it is drawn (the mesh's triangles), so people stand on it, not above it
  G.meshY = function (x, z) {
    var g = this.gridG; if (!g) return this.groundY(x, z);
    var fx = (x - g.x0) / g.dx, fz = (z - g.z0) / g.dz, ix = Math.floor(fx), iz = Math.floor(fz);
    if (ix < 0 || iz < 0 || ix >= g.nx || iz >= g.nz) return this.groundY(x, z);
    var u = fx - ix, v = fz - iz, X = g.x0 + ix * g.dx, Z = g.z0 + iz * g.dz, self = this;
    function hh(a, b) { return self.groundY(X + a * g.dx, Z + b * g.dz); }
    var ha = hh(0, 0), hb = hh(0, 1), hc = hh(1, 1), hd = hh(1, 0);
    return u + v <= 1 ? ha + (hd - ha) * u + (hb - ha) * v : hc + (hb - hc) * (1 - u) + (hd - hc) * (1 - v);
  };
  // after the pose is set each frame: lower or raise a person so the lowest foot rests on the ground
  G.plant = function (P, snap) {
    var g = P.group; if (!g || !g.visible) return;
    var B = P.bones, v = new THREE.Vector3(), lo = Infinity, at = null;
    g.updateMatrixWorld(true);
    [['L Toe0', .012], ['R Toe0', .012], ['L Foot', P.footH || .066], ['R Foot', P.footH || .066]].forEach(function (b) {
      if (!B[b[0]]) return; B[b[0]].getWorldPosition(v); var sole = v.y - b[1]; if (sole < lo) { lo = sole; at = v.clone(); }
    });
    if (!at) return;
    var want = this.meshY(at.x, at.z) - lo; if (Math.abs(want) > 1.5) return;
    g.position.y += snap ? want : want * .6;
  };

  /* ---------- the world */
  G.start3d = function () {
    var self = this, sc = this.cfg.scene;
    var r = this.r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75)); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    this.stage.insertBefore(r.domElement, this.stage.firstChild);
    var S = this.scene = new THREE.Scene();
    S.background = new THREE.Color('#dfe4dc'); S.fog = new THREE.Fog('#dfe4dc', 2, 30);
    this.cam = new THREE.PerspectiveCamera(62, 16 / 9, .05, 900); S.add(this.cam);
    this.sizeStage(); window.addEventListener('resize', function () { self.sizeStage(); }); document.addEventListener('fullscreenchange', function () { setTimeout(function () { self.sizeStage(); }, 60); });
    this.hemi = new THREE.HemisphereLight('#e6e8e4', '#6d7465', 1.2); S.add(this.hemi);
    this.sun = new THREE.DirectionalLight('#ffffff', .5); this.sun.position.set(-40, 50, 20); S.add(this.sun);
    var TL = this.TL = new THREE.TextureLoader(), T = DIR + 'lib/sendero/';
    function tex(f, rx, ry, srgb, dir) { var t = TL.load((dir || T) + f); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); if (srgb !== false) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
    this.tex = tex;
    // ground
    var z0 = sc.startZ + 30, z1 = sc.plazaZ - 40, W = 200, L = z0 - z1, gg = new THREE.PlaneGeometry(W, L, 160, Math.round(L / 1.2)); gg.rotateX(-Math.PI / 2); gg.translate(-30, 0, (z0 + z1) / 2);
    var gp = gg.attributes.position; for (var i = 0; i < gp.count; i++) gp.setY(i, this.groundY(gp.getX(i), gp.getZ(i))); gg.computeVertexNormals();
    this.gridG = { x0: -30 - W / 2, z0: (z0 + z1) / 2 - L / 2, dx: W / 160, dz: L / Math.round(L / 1.2), nx: 160, nz: Math.round(L / 1.2) };
    S.add(new THREE.Mesh(gg, new THREE.MeshStandardMaterial({ map: tex('leafy_grass_diff_1k.jpg', W / 5, L / 5), color: '#93ad7c', roughness: .95 })));
    // the path
    var pts = [], uvs = [], idx = [], n = 0, HW = 1.3;
    for (var z = z0 - 2; z >= sc.plazaZ + 6; z -= .5) { var px = this.pathX(z); pts.push(px - HW, .03, z, px + HW, .03, z); uvs.push(0, (z0 - z) / 2.6, 1, (z0 - z) / 2.6); if (n) idx.push(2 * n - 2, 2 * n - 1, 2 * n, 2 * n - 1, 2 * n + 1, 2 * n); n++; }
    var pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); pg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); pg.setIndex(idx); pg.computeVertexNormals();
    S.add(new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ map: tex('brown_mud_leaves_01_diff_1k.jpg', 1, 1), color: '#c9b79a', roughness: 1 })));
    this.rockMat = new THREE.MeshStandardMaterial({ map: tex('mossy_rock_diff_1k.jpg', 1.2, 1.2), normalMap: tex('mossy_rock_nor_gl_1k.jpg', 1.2, 1.2, false), roughness: .95, color: '#c2c8b4' });
    this.stoneMat = new THREE.MeshStandardMaterial({ map: tex('mossy_rock_diff_1k.jpg', 1, 1), color: '#d8d4c6', roughness: .95 });
    this.fieldSpot = new THREE.Vector3(this.pathX(-34) - 5.5, 0, -34); this.fieldSpot.y = this.groundY(this.fieldSpot.x, this.fieldSpot.z);
    this.backdrop(S); this.jungle(S); this.field(S); this.makeStones(S); this.plaza(S); this.mist(S); this.shafts(S); this.quetzal(S); this.nightBits(S); this.wordThings(S);
    // overlays
    h('div', 'sv-cross', null, this.stage);
    this.objEl = h('div', 'sv-obj', '', this.stage); this.progEl = h('div', 'sv-prog', '', this.stage);
    this.helpEl = h('div', 'sv-help', '', this.stage); this.showHelp(true);
    this.panel = h('div', 'sv-panel', null, this.stage); this.chooseEl = h('div', 'sv-choose', null, this.stage);
    this.tip = h('div', 'sv-tip', '', this.stage); this.flashEl = h('div', 'sv-flash', '', this.stage); this.fxEl = h('div', 'sv-fx', '', this.stage);
    this.bubble = h('div', 'sv-bubble', '', this.stage);
    this.arrowEl = h('div', 'sv-arrow', '<span>➜</span>', this.stage);
    this.labelLayer = h('div', '', null, this.stage); this.labelLayer.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:1';
    this.stones.forEach(function (s, i) { s.label = h('div', 'sv-label', 'Piedra ' + (i + 1), self.labelLayer); });
    this.ray = new THREE.Raycaster(); this.mouse = null; this.hits = [];
    this.stones.forEach(function (s) { self.hits.push(s.hit); });
    this.words.forEach(function (wd) { wd.hits.forEach(function (m) { self.hits.push(m); }); });
    this.wordTag = h('div', 'sv-word', '', this.stage); this.wordsEl = h('div', 'sv-words', '', this.stage);
    var mc = this.cat3d = new Cat(DIR + 'lib/martina/martina-blender.glb'); mc.root.position.set(this.pathX(-1.5) + .8, 0, -1.5); mc.root.rotation.y = Math.PI; S.add(mc.root);
    this.hits = this.hits.concat(mc.meshes);
    this.controls();
    this.amb = loopSound(this.A + 'selva.mp3'); this.music = loopSound(this.A + 'musica.mp3');
    this.pos = new THREE.Vector3(this.pathX(sc.startZ), EYE, sc.startZ); this.yaw = 0; this.pitch = -.04;
    var last = null; this.onScreen = true;
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { self.onScreen = es[0].isIntersecting; }).observe(this.stage);
    function loop(t) { if (last == null) last = t; var dt = Math.min(.05, (t - last) / 1000); last = t; if (self.onScreen) self.frame(dt, t / 1000); requestAnimationFrame(loop); }
    requestAnimationFrame(loop);
  };

  // the far view: Lake Atitlán with its volcanoes (a real photograph), cut in two bands that paint in separately; it moves
  // with you along the path so it always looks far away. Smoke, fires and stars live on it too.
  G.backdrop = function (S) {
    var self = this, g = this.bd = new THREE.Group(); S.add(g);
    var holder = new THREE.Group(); holder.rotation.y = Math.PI / 2; holder.position.set(-BD.dist, 0, 0); g.add(holder); this.bdHolder = holder;
    var H = BD.W * 1280 / 1920, top = BD.top, split = BD.split; this.bdH = H;
    this.bdBands = [];
    var img = new Image(); img.crossOrigin = 'anonymous';
    var make = function (v0, v1, fadeTop) {
      var hgt = H * (v1 - v0), m = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, fog: false, depthWrite: false, color: '#ffffff' });
      var mesh = new THREE.Mesh(new THREE.PlaneGeometry(BD.W * 3, hgt), m); mesh.position.set(0, top - H * (v0 + v1) / 2, 0); mesh.renderOrder = -2; holder.add(mesh);
      var band = { mesh: mesh, m: m, v0: v0, v1: v1, fadeTop: fadeTop, want: 0 }; self.bdBands.push(band); return band;
    };
    make(0, split + .05, true); make(split - .05, 1, false);
    img.onload = function () {
      self.bdBands.forEach(function (b) {
        var w = 2304, w3 = w / 3, hh = Math.round(w3 * (b.v1 - b.v0) * 1280 / 1920);   // three panels: the photo in the middle, a mirror image on each side so the far view never ends in a hard edge
        var t = canvasTex(w, hh, function (c) {
          var sy = b.v0 * img.height, sh = (b.v1 - b.v0) * img.height;
          c.drawImage(img, 0, sy, img.width, sh, w3, 0, w3, hh);
          c.save(); c.scale(-1, 1); c.drawImage(img, 0, sy, img.width, sh, -w3, 0, w3, hh); c.drawImage(img, 0, sy, img.width, sh, -w, 0, w3, hh); c.restore();
          c.globalCompositeOperation = 'destination-in';
          var gx = c.createLinearGradient(0, 0, w, 0); if (b.fadeTop) { gx.addColorStop(.1, 'rgba(0,0,0,0)'); gx.addColorStop(.31, '#000'); gx.addColorStop(.69, '#000'); gx.addColorStop(.9, 'rgba(0,0,0,0)'); }   // the volcanoes: the mirrored peaks fade away
          else { gx.addColorStop(0, 'rgba(0,0,0,0)'); gx.addColorStop(.14, '#000'); gx.addColorStop(.86, '#000'); gx.addColorStop(1, 'rgba(0,0,0,0)'); }
          c.fillStyle = gx; c.fillRect(0, 0, w, hh);
          if (b.fadeTop) { var gy = c.createLinearGradient(0, 0, 0, hh); gy.addColorStop(0, 'rgba(0,0,0,0)'); gy.addColorStop(.35, '#000'); gy.addColorStop(1, '#000'); c.fillStyle = gy; c.fillRect(0, 0, w, hh); }
          var e5 = .05 / (b.v1 - b.v0);                                                          // the two bands overlap by a soft strip, so each fades in on its own without a hard edge
          if (b.fadeTop) { var gs = c.createLinearGradient(0, 0, 0, hh); gs.addColorStop(0, '#000'); gs.addColorStop(1 - 2 * e5, '#000'); gs.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gs; c.fillRect(0, 0, w, hh); }
          else { var gb = c.createLinearGradient(0, 0, 0, hh); gb.addColorStop(0, 'rgba(0,0,0,0)'); gb.addColorStop(2 * e5, '#000'); gb.addColorStop(.85, '#000'); gb.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gb; c.fillRect(0, 0, w, hh); }
        });
        b.m.map = t; b.m.needsUpdate = true;
      });
    };
    img.src = this.A + 'atitlan.jpg';
    // the volcano's smoke: puffs that rise from the peak of Volcán Atitlán (right-hand peak in the photo)
    var peak = this.bdPoint(.8, .097); this.peak = peak;
    var puff = glowTex('rgba(255,255,255,.9)', 'rgba(255,255,255,.45)');
    this.plume = [];
    for (var i = 0; i < 26; i++) { var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, fog: false, opacity: 0, color: '#6d6660' })); sp.userData = { ph: i / 26, dx: (rnd(i, 3) - .5) }; sp.renderOrder = -1; holder.add(sp); this.plume.push(sp); }
    this.plumeLevel = 0; this.plumeWant = 0;
  };
  G.bdPoint = function (u, v) { return new THREE.Vector3((u - .5) * BD.W, BD.top - v * this.bdH, 1); };   // a point on the photo, in the backdrop's own space

  // the jungle: big trees with buttress roots and layered crowns, palms, ferns, broad leaves, hanging vines; thick to the
  // right, a fringe on the left so the valley and the lake can be seen
  G.jungle = function (S) {
    var sc = this.cfg.scene, self = this, dm = new THREE.Object3D(), zA = sc.startZ + 25, zB = sc.plazaZ - 6;
    function side(i, k) {                                                                     // mostly right, some left (a fringe near the path)
      var right = true, off = right ? sc.halfWidth + 1.6 + Math.pow(rnd(i, k + 1), 1.3) * 36 : -(sc.halfWidth + 3 + rnd(i, k + 1) * 3);
      return off;
    }
    function inPlaza(x, z) { return z < sc.plazaZ + 9 && Math.abs(x) < 17; }
    var tr = [], cr = [];
    for (var i = 0; i < TREES; i++) {
      var z = zA - rnd(i, 1) * (zA - zB), x = this.pathX(z) + side(i, 2); if (inPlaza(x, z)) continue;
      var y = this.groundY(x, z), hgt = 9 + rnd(i, 4) * 12; tr.push([x, y, z, hgt, .25 + rnd(i, 5) * .25]);
      for (var k = 0; k < 4; k++) cr.push([x + (rnd(i, 10 + k) - .5) * 4.5, y + hgt * (.8 + k * .07), z + (rnd(i, 20 + k) - .5) * 4.5, 2.4 + rnd(i, 30 + k) * 2.4]);
    }
    var barkMat = new THREE.MeshStandardMaterial({ map: this.tex('rock_face_diff_1k.jpg', 1, 4), color: '#8a7a62', roughness: 1 });
    var trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(.6, 1, 1, 9), barkMat, tr.length);
    tr.forEach(function (q, j) { dm.position.set(q[0], q[1] + q[3] / 2 - .3, q[2]); dm.scale.set(q[4], q[3], q[4]); dm.rotation.set(0, j, 0); dm.updateMatrix(); trunk.setMatrixAt(j, dm.matrix); }); S.add(trunk);
    var root = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 7), barkMat, tr.length);          // buttress roots: a flared base
    tr.forEach(function (q, j) { dm.position.set(q[0], q[1] + .7, q[2]); dm.scale.set(q[4] * 3.2, 1.6, q[4] * 3.2); dm.rotation.set(0, j * .7, 0); dm.updateMatrix(); root.setMatrixAt(j, dm.matrix); }); S.add(root);
    var crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), mat('#3e6a2c', .95, { flatShading: true }), cr.length);
    cr.forEach(function (q, j) { dm.position.set(q[0], q[1], q[2]); dm.scale.set(q[3], q[3] * .62, q[3]); dm.rotation.set(j, j * 2, 0); dm.updateMatrix(); crown.setMatrixAt(j, dm.matrix); crown.setColorAt(j, new THREE.Color().setHSL(.25 + rnd(j, 5) * .08, .42, .2 + rnd(j, 6) * .12)); }); S.add(crown);
    this.trees = tr;
    // palms: a curved trunk and a crown of drooping fronds
    var palmTex = leafTex('palm'), frondGeo = new THREE.PlaneGeometry(1.1, 3.2, 1, 6);
    var fp = frondGeo.attributes.position; for (i = 0; i < fp.count; i++) { var fy = fp.getY(i) + 1.6; fp.setZ(i, -Math.pow(fy / 3.2, 2) * 1.3); fp.setY(i, fy); } frondGeo.computeVertexNormals();
    var leafMat = function (t) { return new THREE.MeshStandardMaterial({ map: t, alphaTest: .45, side: THREE.DoubleSide, roughness: .85 }); };
    var palms = [], fronds = [];
    for (i = 0; i < PALMS; i++) {
      var pz = zA - rnd(i, 61) * (zA - zB), px2 = this.pathX(pz) + (rnd(i, 62) < .7 ? sc.halfWidth + 1.5 + rnd(i, 63) * 18 : -(14 + rnd(i, 63) * 14));   // on the valley side only far down the slope, so the view stays open if (inPlaza(px2, pz)) continue;
      if (Math.hypot(px2 - this.fieldSpot.x, pz - this.fieldSpot.z) < 7) continue;
      var ph = 5 + rnd(i, 64) * 5; palms.push([px2, this.groundY(px2, pz), pz, ph, rnd(i, 65) * 6]);
    }
    var pt = new THREE.InstancedMesh(new THREE.CylinderGeometry(.13, .2, 1, 7), mat('#7a6a52', .95), palms.length);
    palms.forEach(function (q, j) { dm.position.set(q[0], q[1] + q[3] / 2, q[2]); dm.scale.set(1, q[3], 1); dm.rotation.set(.06 * Math.sin(j), 0, .06 * Math.cos(j)); dm.updateMatrix(); pt.setMatrixAt(j, dm.matrix);
      for (var f = 0; f < 9; f++) fronds.push([q[0], q[1] + q[3], q[2], q[4] + f * Math.PI * 2 / 9, .35 + rnd(j * 9 + f, 66) * .5]); });
    S.add(pt);
    var fr = new THREE.InstancedMesh(frondGeo, leafMat(palmTex), fronds.length);
    fronds.forEach(function (q, j) { dm.position.set(q[0], q[1], q[2]); dm.rotation.set(0, q[3], 0, 'YXZ'); dm.rotateX(-q[4] - .5); dm.scale.set(1, 1, 1); dm.updateMatrix(); fr.setMatrixAt(j, dm.matrix); }); S.add(fr);
    // ferns and broad leaves along the path: radiating leaves, one draw call each kind
    function rosette(n, w, l, tilt) {
      var parts = []; for (var a = 0; a < n; a++) { var p = new THREE.PlaneGeometry(w, l, 1, 3); p.translate(0, l / 2, 0); var pp = p.attributes.position; for (var q = 0; q < pp.count; q++) pp.setZ(q, -Math.pow(pp.getY(q) / l, 2) * l * .35); p.rotateX(-tilt); p.rotateY(a / n * Math.PI * 2 + rnd(a, 9) * .4); p.computeVertexNormals(); parts.push(p); }
      return merge(parts);
    }
    var ferns = [], big = [];
    for (i = 0; i < FERNS; i++) { var fz = zA - 5 - rnd(i, 41) * (zA - 5 - zB), fs = rnd(i, 42) < .65 ? 1 : -1, fx = this.pathX(fz) + fs * (1.7 + rnd(i, 43) * (fs > 0 ? 9 : 4)); if (inPlaza(fx, fz) || Math.hypot(fx - self.fieldSpot.x, fz - self.fieldSpot.z) < 3.2) continue; ferns.push([fx, this.groundY(fx, fz), fz, .6 + rnd(i, 44) * .7, rnd(i, 45) * 6]); }
    for (i = 0; i < BIGLEAF; i++) { var bz = zA - 5 - rnd(i, 51) * (zA - 5 - zB), bs = rnd(i, 52) < .7 ? 1 : -1, bx = this.pathX(bz) + (bs > 0 ? 2 + rnd(i, 53) * 12 : -(5 + rnd(i, 53) * 6)); if (inPlaza(bx, bz) || Math.hypot(bx - self.fieldSpot.x, bz - self.fieldSpot.z) < 3.2) continue; big.push([bx, this.groundY(bx, bz), bz, .8 + rnd(i, 54) * 1.1, rnd(i, 55) * 6]); }
    var fm = new THREE.InstancedMesh(rosette(7, .55, 1.5, .9), leafMat(leafTex('fern')), ferns.length);
    ferns.forEach(function (q, j) { dm.position.set(q[0], q[1], q[2]); dm.rotation.set(0, q[4], 0); dm.scale.setScalar(q[3]); dm.updateMatrix(); fm.setMatrixAt(j, dm.matrix); }); S.add(fm);
    var bm = new THREE.InstancedMesh(rosette(5, .8, 1.9, .55), leafMat(leafTex('broad')), big.length);
    big.forEach(function (q, j) { dm.position.set(q[0], q[1], q[2]); dm.rotation.set(0, q[4], 0); dm.scale.setScalar(q[3]); dm.updateMatrix(); bm.setMatrixAt(j, dm.matrix); }); S.add(bm);
    // hanging vines (lianas) from the crowns near the path
    var vn = new THREE.InstancedMesh(new THREE.CylinderGeometry(.03, .03, 1, 4), mat('#4a5a2a', .9), VINES), vc = 0;
    for (i = 0; i < VINES && i < tr.length; i++) { var t2 = tr[(i * 7) % tr.length]; if (Math.abs(t2[0] - this.pathX(t2[2])) > 12) continue; var vl = t2[3] * (.5 + rnd(i, 71) * .4);
      dm.position.set(t2[0] + (rnd(i, 72) - .5) * 3, t2[1] + t2[3] - vl / 2, t2[2] + (rnd(i, 73) - .5) * 3); dm.scale.set(1, vl, 1); dm.rotation.set((rnd(i, 74) - .5) * .1, 0, (rnd(i, 75) - .5) * .1); dm.updateMatrix(); vn.setMatrixAt(vc++, dm.matrix); }
    vn.count = vc; S.add(vn);
    var rk = new THREE.InstancedMesh(rockGeo(7, 1), this.rockMat, 60);
    for (i = 0; i < 60; i++) { var rz = zA - rnd(i, 81) * (zA - zB), rs = rnd(i, 82) > .4 ? 1 : -1, rx = this.pathX(rz) + rs * (2.2 + rnd(i, 83) * 8), sz = inPlaza(this.pathX(rz) + rs * (2.2 + rnd(i, 83) * 8), rz) ? 0.001 : .3 + rnd(i, 84) * .8;
      dm.position.set(rx, this.groundY(rx, rz) + sz * .2, rz); dm.scale.set(sz, sz * .6, sz * (.8 + rnd(i, 85) * .5)); dm.rotation.set(0, rnd(i, 86) * 6, 0); dm.updateMatrix(); rk.setMatrixAt(i, dm.matrix); }
    S.add(rk);
  };

  // the cornfield on the slope below the path (hidden until its piece is sorted), with Itzel and her grandfather at work
  G.field = function (S) {
    var f = this.cfg.scene.field, dm = new THREE.Object3D(), st = [];
    for (var i = 0; i < STALKS; i++) {
      var z = f.z0 + (f.z1 - f.z0) * rnd(i, 91), x = this.pathX(z) + f.x0 + (f.x1 - f.x0) * rnd(i, 92);
      if (Math.abs(z + 34) < 4 && x > this.pathX(-34) - 8.5) continue;                  // a clear patch, open toward the path, where Itzel and her grandfather sit            // a clear patch where Itzel and her grandfather sit
      st.push([x, this.groundY(x, z), z, 1.9 + rnd(i, 93) * .6, rnd(i, 94) * 6, rnd(i, 95) * .6]);
    }
    var a = new THREE.PlaneGeometry(.9, 2.6); a.translate(0, 1.3, 0); var b = a.clone(); b.rotateY(Math.PI / 2);
    var cm = new THREE.InstancedMesh(merge([a, b]), new THREE.MeshStandardMaterial({ map: leafTex('corn'), alphaTest: .45, side: THREE.DoubleSide, roughness: .9 }), st.length);
    cm.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.corn = { mesh: cm, list: st, grow: 0, want: 0, dm: dm }; this.setCorn(0); S.add(cm);
  };
  G.setCorn = function (g) {
    var C = this.corn, dm = C.dm;
    C.list.forEach(function (q, j) { var k = ease(g * 1.6 - q[5]); dm.position.set(q[0], q[1], q[2]); dm.rotation.set(0, q[4], 0); dm.scale.set(Math.max(.001, k), Math.max(.001, q[3] / 2.6 * k), Math.max(.001, k)); dm.updateMatrix(); C.mesh.setMatrixAt(j, dm.matrix); });
    C.mesh.instanceMatrix.needsUpdate = true; C.mesh.visible = g > .001; C.grow = g;
  };

  // the ten carved stones beside the path: mossy blocks with a real Copán glyph block on the face
  G.makeStones = function (S) {
    var self = this, sc = this.cfg.scene, ring = glowTex('rgba(255,226,140,.95)', 'rgba(255,200,90,.35)');
    // David 2026-12-11: the first stones read as tree stumps. Now each is a squared, chamfered limestone stela
    // (grey-green, weathered, no bark), standing on a low stepped base, the real glyph photo set into a carved frame,
    // moss only in small patches on the top edges.
    var lime = this.limeMat || (this.limeMat = new THREE.MeshStandardMaterial({ map: limestoneTex(), normalMap: this.tex('mossy_rock_nor_gl_1k.jpg', .6, .6, false), normalScale: new THREE.Vector2(.55, .55), color: '#d9dccd', roughness: .93 }));
    var limeDark = new THREE.MeshStandardMaterial({ map: lime.map, color: '#9fa391', roughness: .95 });
    var moss = mat('#5f7f34', 1, { flatShading: true });
    var shape = new THREE.Shape(); shape.moveTo(-.5, 0); shape.lineTo(.5, 0); shape.lineTo(.5, 1.5); shape.lineTo(-.5, 1.5); shape.lineTo(-.5, 0);
    var blockGeo = new THREE.ExtrudeGeometry(shape, { depth: .42, bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelSegments: 1, steps: 1 });
    blockGeo.translate(0, 0, -.21); blockGeo.computeVertexNormals();
    sc.stoneZ.forEach(function (z, i) {
      var side = 1, x = self.pathX(z) + side * 2.5, y = self.groundY(x, z), g = new THREE.Group(); g.position.set(x, y, z); S.add(g);
      g.rotation.y = Math.atan2(-side * 1, .9);                                               // the carved face turns toward the path and toward you as you come
      M(new THREE.BoxGeometry(1, 1, 1), limeDark, 1.55, .2, .95, 0, .1, 0, 0, 0, 0, g);           // a low stepped base
      M(new THREE.BoxGeometry(1, 1, 1), lime, 1.28, .18, .76, 0, .29, 0, 0, 0, 0, g);
      M(blockGeo, lime, 1, 1, 1, 0, .38, 0, (rnd(i, 7) - .5) * .02, 0, (rnd(i, 8) - .5) * .03, g);   // the stela itself, squared and chamfered, very slightly out of true
      M(new THREE.BoxGeometry(1, 1, 1), limeDark, .94, .94, .03, 0, 1.13, .262, 0, 0, 0, g);   // the carved frame (a recessed border round the glyph face)
      var t = self.TL.load(self.A + 'glifo-' + (i < 9 ? '0' : '') + (i + 1) + '.jpg'); t.colorSpace = THREE.SRGBColorSpace;
      var face = M(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: t, roughness: .95, color: '#ece6d6' }), .84, .84, 1, 0, 1.13, .279, 0, 0, 0, g);
      [[-.36, .7], [.3, .5], [.05, .6]].forEach(function (q, k) { M(new THREE.SphereGeometry(1, 7, 5), moss, q[1] * .22, .045, .16, q[0], 1.93, -.02 + k * .05, 0, rnd(i, k) * 3, 0, g); });   // small moss patches on the top edge only
      M(new THREE.SphereGeometry(1, 7, 5), moss, .12, .035, .1, .47, 1.6 + rnd(i, 9) * .2, .1, 0, 0, 1.2, g);
      var halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: ring, transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending, color: '#ffd27a' }));
      halo.scale.set(3.2, 3.6, 1); halo.position.set(0, 1.15, .1); g.add(halo);
      var hit = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.2, 1), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(0, 1.1, 0); hit.userData.hit = { kind: 'stone', i: i }; g.add(hit);
      self.stones.push({ g: g, face: face, halo: halo, hit: hit, z: z, x: x, i: i });
    });
  };

  // the Great Plaza of Copán: a lawn, stone platforms and steps, three stelae (real photographs) and Altar Q
  G.plaza = function (S) {
    var sc = this.cfg.scene, pz = sc.plazaZ, self = this, cx = 0;
    M(new THREE.CircleGeometry(20, 40), new THREE.MeshStandardMaterial({ map: this.tex('leafy_grass_diff_1k.jpg', 8, 8), color: '#a4bf86', roughness: 1 }), 1, 1, 1, cx, .02, pz - 6, -Math.PI / 2, 0, 0, S);
    // stepped platforms on three sides
    var stepMat = new THREE.MeshStandardMaterial({ map: this.tex('mossy_rock_diff_1k.jpg', 6, 1), color: '#d2cfc2', roughness: 1 });
    for (var k = 0; k < 5; k++) {
      M(new THREE.BoxGeometry(1, 1, 1), stepMat, 34 - k * 2, .55, 2.2, cx, .28 + k * .55, pz - 22 + k * 1.1, 0, 0, 0, S);
      M(new THREE.BoxGeometry(1, 1, 1), stepMat, 2.2, .55, 24 - k * 2, cx - 17 + k * 1.1, .28 + k * .55, pz - 9, 0, 0, 0, S);
      M(new THREE.BoxGeometry(1, 1, 1), stepMat, 2.2, .55, 24 - k * 2, cx + 17 - k * 1.1, .28 + k * .55, pz - 9, 0, 0, 0, S);
    }
    function stela(file, x, z, w, hh, ry, aspect) {
      var g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry || 0; S.add(g);
      var t = self.TL.load(self.A + file); t.colorSpace = THREE.SRGBColorSpace;
      var d = w * .75, front = new THREE.MeshStandardMaterial({ map: t, roughness: .95 }), side = new THREE.MeshStandardMaterial({ map: t, roughness: .95, color: '#9d9686' });
      var sideMap = t.clone(); sideMap.repeat.set(.18, 1); sideMap.offset.set(.02, 0); sideMap.needsUpdate = true; side.map = sideMap;
      M(new THREE.BoxGeometry(1, 1, 1), [side, side, self.stoneMat, self.stoneMat, front, front], w, hh, d, 0, hh / 2 + .35, 0, 0, 0, 0, g);
      M(new THREE.BoxGeometry(1, 1, 1), self.stoneMat, w * 1.9, .35, d * 2.2, 0, .17, 0, 0, 0, 0, g);
      return g;
    }
    this.mainStela = stela('estela-waxaklajuun.jpg', cx, pz - 8, 1.2, 1.2 * 1024 / 313, 0);
    stela('estela-f.jpg', cx - 8, pz - 12, 1.1, 1.1 * 1024 / 299, .35);
    stela('estela-j.jpg', cx + 8, pz - 12, 1.3, 1.3 * 1024 / 381, -.35);
    var at = this.TL.load(this.A + 'altar-q.jpg'); at.colorSpace = THREE.SRGBColorSpace;
    var aq = new THREE.MeshStandardMaterial({ map: at, roughness: .95 });
    M(new THREE.BoxGeometry(1, 1, 1), [aq, aq, self.stoneMat, self.stoneMat, aq, aq], 2.6, .75, 2.6, cx, .38, pz - 3.2, 0, .2, 0, S);
    this.stelaSpot = new THREE.Vector3(cx, 2.2, pz - 8);
  };

  G.puff = function () { return this._puff || (this._puff = glowTex('rgba(255,255,255,.95)', 'rgba(255,255,255,.4)')); };
  G.mist = function (S) {                                                                     // low mist along the path and over the valley
    var sc = this.cfg.scene, puff = this.puff(); this.mists = [];
    for (var i = 0; i < 120; i++) {
      var z = sc.startZ + 10 - rnd(i, 71) * (sc.startZ + 10 - sc.plazaZ), left = rnd(i, 79) < .55, x = this.pathX(z) + (left ? -(4 + rnd(i, 72) * 40) : (rnd(i, 72) - .3) * 20);
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: .3, color: '#eef1ee' }));
      var s = 6 + rnd(i, 73) * 9; sp.scale.set(s * 1.7, s * .8, 1); sp.position.set(x, this.groundY(x, z) + 1 + rnd(i, 74) * 4, z); sp.userData = { x: x, v: .2 + rnd(i, 75) * .4, ph: rnd(i, 76) * 6, base: .2 + rnd(i, 77) * .25 };
      S.add(sp); this.mists.push(sp);
    }
    this.mistLevel = 1; this.mistWant = 1;
  };
  G.shafts = function (S) {                                                                   // morning light coming through the canopy
    var sc = this.cfg.scene, t = canvasTex(64, 256, function (c, w, hh) { var g = c.createLinearGradient(0, 0, 0, hh); g.addColorStop(0, 'rgba(255,236,180,0)'); g.addColorStop(.25, 'rgba(255,236,180,.55)'); g.addColorStop(1, 'rgba(255,236,180,0)'); c.fillStyle = g; c.fillRect(0, 0, w, hh); var gx = c.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(.5, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = gx; c.fillRect(0, 0, w, hh); });
    this.shaftList = [];
    for (var i = 0; i < 22; i++) {
      var z = sc.startZ - 2 - rnd(i, 101) * (sc.startZ - sc.plazaZ + 4), x = this.pathX(z) + (rnd(i, 102) - .35) * 10;
      var m = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
      var p = M(new THREE.PlaneGeometry(1.4 + rnd(i, 103) * 1.6, 16), m, 1, 1, 1, x, 7, z, 0, rnd(i, 104) * 3, .38, S); p.userData.base = .25 + rnd(i, 105) * .25; this.shaftList.push(p);
    }
    this.shaftLevel = 0;
  };
  // the quetzal: green back, red breast, long tail streamers, flapping wings (drawn here)
  G.quetzal = function (S) {
    var q = this.q = new THREE.Group(), green = mat('#1f8a4c', .35, { emissive: '#0b3a1d' }), red = mat('#c8202a', .5), dark = mat('#145c33', .4);
    M(new THREE.SphereGeometry(.22, 14, 10), green, 1, .9, 1.5, 0, 0, 0, 0, 0, 0, q);
    M(new THREE.SphereGeometry(.18, 12, 8), red, .9, .8, 1.1, 0, -.07, .08, 0, 0, 0, q);
    var hd = M(new THREE.SphereGeometry(.14, 12, 10), green, 1, 1, 1, 0, .14, .3, 0, 0, 0, q);
    M(new THREE.ConeGeometry(.05, .14, 6), mat('#e2b33a', .5), 1, 1, 1, 0, .12, .46, Math.PI / 2, 0, 0, q);
    M(new THREE.SphereGeometry(.09, 8, 6), green, 1, 1.4, .8, 0, .26, .26, .3, 0, 0, q);        // the crest
    this.wings = [-1, 1].map(function (s) { var w = new THREE.Group(); w.position.set(s * .16, .06, .02); q.add(w); M(new THREE.SphereGeometry(1, 12, 6), dark, .34, .025, .17, s * .3, 0, -.04, 0, s * .25, 0, w); M(new THREE.SphereGeometry(1, 10, 6), green, .2, .03, .12, s * .14, .01, .02, 0, 0, 0, w); return w; });
    [-.05, .05].forEach(function (x, i) { M(new THREE.BoxGeometry(.07, .015, 1.4), green, 1, 1, 1, x, -.02, -.95 - i * .1, .05, x, 0, q); });
    q.scale.setScalar(2.4); q.visible = false; S.add(q);
    this.qMode = 'off';
  };
  // night: stars on the far sky, fires by the lake, fireflies by the path
  G.nightBits = function (S) {
    var n = 260, pos = [];
    for (var i = 0; i < n; i++) { var p = this.bdPoint(rnd(i, 111) * 1.0, rnd(i, 112) * .26); pos.push(p.x, p.y + 30 * rnd(i, 113), .5); }
    var gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    this.stars = new THREE.Points(gg, new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); this.stars.renderOrder = -1; this.bdHolder.add(this.stars);
    var fire = glowTex('rgba(255,236,170,1)', 'rgba(255,140,40,.6)'); this.fires = [];   // fires along the far shore of the lake, below the volcanoes
    [[.36, .47], [.42, .465], [.47, .455], [.53, .45], [.58, .452], [.64, .448], [.7, .445], [.76, .44], [.81, .443], [.5, .462]].forEach(function (uv, i) {
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: fire, transparent: true, depthWrite: false, fog: false, opacity: 0, blending: THREE.AdditiveBlending }));
      var p = this.bdPoint(uv[0], uv[1]); sp.position.set(p.x, p.y, 1.5); sp.scale.setScalar(16 + rnd(i, 121) * 8); sp.userData.ph = rnd(i, 122) * 6; sp.renderOrder = -1; this.bdHolder.add(sp); this.fires.push(sp);
    }, this);
    var ff = glowTex('rgba(240,255,170,1)', 'rgba(200,255,90,.5)'); this.flies = [];
    for (i = 0; i < 40; i++) { var sp2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: ff, transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending })); sp2.scale.setScalar(.18); sp2.userData = { ph: rnd(i, 131) * 6, r: 2 + rnd(i, 132) * 6, a: rnd(i, 133) * 6, y: .6 + rnd(i, 134) * 2 }; S.add(sp2); this.flies.push(sp2); }
    this.nightLevel = 0; this.nightWant = 0;
  };

  /* ---------- loading Itzel and her grandfather */
  G.loadAll = function () {
    var self = this, L = new THREE.GLTFLoader();
    function glb(url) { return new Promise(function (ok, no) { L.load(url, ok, undefined, no); }); }
    Promise.all([glb(DIR + 'lib/people/selva-itzel.glb'), glb(DIR + 'lib/people/rb-bisabuelo.glb')]).then(function (res) {
      self.itzel = self.seatPerson(res[0], -.8);
      self.abuelo = self.seatPerson(res[1], .8);
      self.loadEl.remove();
      self.restore();
      self.ready = true; window.SV_READY = true;
    }).catch(function (e) { self.loadEl.textContent = 'The game could not load the people.'; if (window.console) console.error(e); });
  };
  // seated on a log in the clear patch of the cornfield, facing up the slope toward the path, with a basket of corn
  G.seatPerson = function (gltf, dx) {
    var p = new Person(gltf), S = this.scene, f = this.fieldSpot, g = p.group = new THREE.Group();
    p.mixer.update(0); p.root.updateMatrixWorld(true);
    var hip = p.bones.Pelvis.getWorldPosition(new THREE.Vector3());                           // measured with the model at the origin (as niebla-m04.js does)
    p.root.position.set(-hip.x, 0, -hip.z); p.seatPos = p.root.position.clone(); g.add(p.root);
    g.position.set(f.x + dx, this.meshY(f.x + dx, f.z + dx * .3), f.z + dx * .3); g.rotation.y = Math.PI / 2 - .35; S.add(g);
    var seatH = Math.max(.25, hip.y - .1);
    M(new THREE.CylinderGeometry(.2, .24, 1, 10), mat('#6b5236', .95), 1, seatH, 1, 0, seatH / 2, -.08, 0, 0, 0, g);   // a tree stump to sit on
    M(new THREE.CylinderGeometry(.24, .18, .3, 12, 1, true), mat('#b08a4a', .9, { side: THREE.DoubleSide }), 1, 1, 1, .15, .15, .6, 0, 0, 0, g);   // a basket of corn
    for (var i = 0; i < 5; i++) M(new THREE.SphereGeometry(.05, 6, 6), mat('#e8c650', .6), 1, 2.6, 1, .15 + (i - 2) * .07, .3, .6 + (i % 2) * .05, 1.2, 0, i, g);
    g.visible = false; return p;
  };

  /* ---------- controls (from niebla-m04.js) */
  G.controls = function () {
    var self = this, cv = this.r.domElement, st = this.stage;
    var KEYS = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'tl', ArrowLeft: 'tl', KeyD: 'tr', ArrowRight: 'tr' };
    st.addEventListener('keydown', function (e) {
      if (KEYS[e.code]) { e.preventDefault(); self.keys[KEYS[e.code]] = true; return; }
      if (e.target !== st) return;
      if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (!e.repeat) self.act(self.centerTarget()); return; }
      if (e.code === 'KeyR') { e.preventDefault(); self.replay(); }
    });
    st.addEventListener('keyup', function (e) { if (KEYS[e.code]) self.keys[KEYS[e.code]] = false; });
    st.addEventListener('blur', function () { self.keys = {}; });
    var down = null;
    cv.addEventListener('pointerdown', function (e) { ctx(); st.focus({ preventScroll: true }); down = { x: e.clientX, y: e.clientY, moved: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener('pointermove', function (e) {
      var b = cv.getBoundingClientRect(); self.mouse = { x: (e.clientX - b.left) / b.width * 2 - 1, y: -(e.clientY - b.top) / b.height * 2 + 1, px: e.clientX - b.left, py: e.clientY - b.top };
      if (down && (e.buttons & 1)) {
        var dx = e.clientX - down.x, dy = e.clientY - down.y; down.moved += Math.abs(dx) + Math.abs(dy); down.x = e.clientX; down.y = e.clientY;
        if (down.moved > 5) { cv.classList.add('drag'); self.yaw -= dx * .0052; self.pitch = clamp(self.pitch - dy * .0045, -1.1, .9); self.tweens = self.tweens.filter(function (t) { return !t.look; }); }
      }
    });
    cv.addEventListener('pointerup', function () { var click = down && down.moved <= 5; down = null; cv.classList.remove('drag'); if (click) self.act(self.mouseTarget()); });
    cv.addEventListener('pointerleave', function () { self.mouse = null; self.tip.style.display = 'none'; });
  };
  G.pick = function (ndc) {
    this.ray.setFromCamera(ndc, this.cam);
    var hs = this.ray.intersectObjects(this.hits, false);
    for (var i = 0; i < hs.length; i++) { var d = hs[i].object.userData.hit; if (d && d.kind === 'word' && !this.words[d.i].active()) continue; if (d) return { kind: d.kind, i: d.i, dist: hs[i].distance }; }
    return null;
  };
  G.mouseTarget = function () { return this.mouse ? this.pick(new THREE.Vector2(this.mouse.x, this.mouse.y)) : this.centerTarget(); };
  G.centerTarget = function () { return this.pick(new THREE.Vector2(0, 0)); };
  G.tipFor = function (t) {
    if (!t) return '';
    if (t.kind === 'cat') return 'Pet <i>Martina</i>';
    if (t.kind === 'word') return (this.state.words || []).indexOf(t.i) >= 0 ? '🔊 <i lang="es">' + esc(this.words[t.i].es) + '</i>' : '🔊 Click: hear it in Spanish';
    if (t.kind === 'stone') return t.i < this.state.done.length ? 'Piedra ' + (t.i + 1) + ': hear it again' : t.i === this.state.done.length ? 'Piedra ' + (t.i + 1) + ': listen' : 'Piedra ' + (t.i + 1) + ': later';
    return '';
  };
  G.onScreen3 = function (v) { var p = v.clone(); p.y += .3; p.project(this.cam); return p.z < 1 && Math.abs(p.x) < 1 && Math.abs(p.y) < 1; };

  /* ---------- walking: on the path, not past the next stone that is still waiting */
  G.limit = function () {
    var sc = this.cfg.scene, n = this.state ? this.state.done.length : 0;
    return n < sc.stoneZ.length ? sc.stoneZ[n] - 1.6 : sc.plazaZ - 14;
  };
  G.move = function (dx, dz) {
    var p = this.pos, sc = this.cfg.scene, lo = this.limit(), nx = p.x + dx, nz = p.z + dz, inPlaza = nz < sc.plazaZ + 6;
    if (nz < lo && dz < 0) { nz = Math.max(lo, Math.min(p.z, nz)); this.bump(); }
    if (nz > sc.startZ + 3) nz = sc.startZ + 3;
    if (!inPlaza) { var off = nx - this.pathX(nz); if (Math.abs(off) > sc.halfWidth) nx = this.pathX(nz) + clamp(off, -sc.halfWidth, sc.halfWidth); }
    else { nx = clamp(nx, -14, 14); }
    this.stones.forEach(function (s) { var ddx = nx - s.x, ddz = nz - s.z, d = Math.hypot(ddx, ddz); if (d < 1.1) { nx = s.x + ddx / (d || 1) * 1.1; nz = s.z + ddz / (d || 1) * 1.1; } });
    p.x = nx; p.z = nz;
  };
  G.bump = function () { var now = performance.now(); if (this.bumpT && now - this.bumpT < 2500) return; this.bumpT = now; this.flash(this.cfg.ui.blocked); };
  G.catTarget = function () { var p = this.pos, z = p.z + 1.8; return new THREE.Vector3(this.pathX(z) + .8, 0, z); };

  /* ---------- the look of the world: every sorted SCENE piece paints a little more in; events change it */
  G.lookFor = function () {
    var st = this.state, sc = st.done.filter(function (k) { return k === 's'; }).length, n = st.done.length, morning = n >= 5;
    var L = { bg: '#dfe4dc', fogN: 2 + sc * 6, fogF: 30 + sc * 26, sky: '#e6e8e4', ground: '#6d7465', hi: 1.15 + sc * .08, sun: '#ffffff', si: .5 + sc * .15, exp: 1.05 };
    if (morning) { L.bg = '#cfe0ea'; L.fogN = 30; L.fogF = 190; L.sky = '#fff1d6'; L.ground = '#55693a'; L.hi = 1.65; L.sun = '#ffd59a'; L.si = 1.7; }
    if (n >= 9 && n < 10) { L.bg = '#0f1a2c'; L.fogN = 10; L.fogF = 80; L.sky = '#6d82b8'; L.ground = '#2a3440'; L.hi = 1.0; L.sun = '#a8b8e6'; L.si = .45; L.exp = 1; }
    if (n >= 10) { L.bg = '#c7def0'; L.fogN = 40; L.fogF = 220; L.sky = '#f6f8ee'; L.ground = '#5a7040'; L.hi = 1.7; L.sun = '#fff0d0'; L.si = 1.8; }
    return L;
  };
  G.applyLook = function (now) {
    var L = this.lookFor(); this.L = { bg: new THREE.Color(L.bg), fogN: L.fogN, fogF: L.fogF, sky: new THREE.Color(L.sky), ground: new THREE.Color(L.ground), hi: L.hi, sun: new THREE.Color(L.sun), si: L.si, exp: L.exp };
    var st = this.state, has = function (k) { return st.fx.indexOf(k) >= 0; };
    this.bdBands[1].want = has('lake') ? 1 : 0; this.bdBands[0].want = has('volcano') ? 1 : 0;
    this.corn.want = has('cornfield') ? 1 : 0;
    this.shaftWant = has('morning') && !(has('night') && !has('calm')) ? 1 : 0;
    this.mistWant = has('morning') ? .35 : 1 - st.done.length * .12;
    this.plumeWant = has('rumble') && !has('calm') ? 1 : 0;
    this.nightWant = has('night') && !has('calm') ? 1 : 0;
    if (this.itzel) { this.abuelo.group.visible = has('cornfield'); if (!this.runner) this.itzel.group.visible = has('cornfield') && !has('itzelRuns'); }
    if (this.danceOn) { this.q.visible = true; this.qMode = 'dance'; }
    else if (has('quetzalLoop') && !has('quetzalFlies')) { this.q.visible = true; this.q.scale.setScalar(2.4); this.qMode = 'circle'; } else if (!this.qFly) { this.q.visible = false; this.qMode = 'off'; }
    if (now) {
      var S = this.scene; S.background.copy(this.L.bg); S.fog.color.copy(this.L.bg); S.fog.near = L.fogN; S.fog.far = L.fogF;
      this.hemi.color.copy(this.L.sky); this.hemi.groundColor.copy(this.L.ground); this.hemi.intensity = L.hi; this.sun.color.copy(this.L.sun); this.sun.intensity = L.si;
      this.bdBands.forEach(function (b) { b.m.opacity = b.want; }); this.setCorn(this.corn.want); this.shaftLevel = this.shaftWant; this.mistLevel = this.mistWant; this.plumeLevel = this.plumeWant; this.nightLevel = this.nightWant;
    }
  };

  /* ---------- each frame */
  G.frame = function (dt, t) {
    var self = this, sc = this.cfg.scene;
    this.now = t;
    if (this.pos) {
      var k = this.keys, f = (k.f ? 1 : 0) - (k.b ? 1 : 0), busy = this.cardEl || this.chooseEl.style.display === 'block' || this.lock;
      if (busy) f = 0;
      if (!busy) { if (k.tl) this.yaw += TURN_SPEED * dt; if (k.tr) this.yaw -= TURN_SPEED * dt; }
      if (f) this.move(-Math.sin(this.yaw) * f * WALK_SPEED * dt, -Math.cos(this.yaw) * f * WALK_SPEED * dt);
      var sh = this.shakeT ? Math.max(0, 1 - (t - this.shakeT) / 2.2) : 0;
      this.cam.position.set(this.pos.x + Math.sin(t * 47) * .05 * sh, EYE + Math.sin(this.pos.z * 2.2) * (f ? .025 : 0) + Math.sin(t * 61) * .04 * sh, this.pos.z);
      this.cam.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    }
    MIXERS.forEach(function (m) { m.update(dt); });
    if (this.cat3d && this.ready) this.cat3d.update(dt, t, this);
    this.tweens = this.tweens.filter(function (tw) { return tw(dt, t); });
    // the world eases toward its look
    if (this.L) {
      var S = this.scene, e = Math.min(1, dt * .9);
      S.background.lerp(this.L.bg, e); S.fog.color.copy(S.background); S.fog.near += (this.L.fogN - S.fog.near) * e; S.fog.far += (this.L.fogF - S.fog.far) * e;
      this.hemi.color.lerp(this.L.sky, e); this.hemi.groundColor.lerp(this.L.ground, e); this.hemi.intensity += (this.L.hi - this.hemi.intensity) * e;
      this.sun.color.lerp(this.L.sun, e); this.sun.intensity += (this.L.si - this.sun.intensity) * e; this.r.toneMappingExposure += (this.L.exp - this.r.toneMappingExposure) * e;
      var e2 = Math.min(1, dt * .6), nl = this.nightLevel;
      this.bdBands.forEach(function (b) { b.m.opacity += (b.want - b.m.opacity) * e2; b.m.color.setRGB(1 - nl * .72, 1 - nl * .68, 1 - nl * .5); });
      if (Math.abs(this.corn.want - this.corn.grow) > .002) this.setCorn(this.corn.grow + clamp(this.corn.want - this.corn.grow, -dt * .5, dt * .5));
      this.shaftLevel += (this.shaftWant - this.shaftLevel) * e2; this.mistLevel += (this.mistWant - this.mistLevel) * e2;
      this.plumeLevel += (this.plumeWant - this.plumeLevel) * Math.min(1, dt * .5); this.nightLevel += (this.nightWant - this.nightLevel) * Math.min(1, dt * .7);
    }
    if (this.bd) this.bd.position.set(this.cam.position.x, 0, this.cam.position.z);
    if (this.shaftList) this.shaftList.forEach(function (p, i) { p.material.opacity = p.userData.base * self.shaftLevel * (.75 + .25 * Math.sin(t * .4 + i)); });
    if (this.mists) this.mists.forEach(function (sp) { var u = sp.userData; sp.position.x = u.x + Math.sin(t * .1 * u.v + u.ph) * 3; sp.material.opacity = u.base * self.mistLevel * (1 - self.nightLevel * .6); });
    if (this.plume) this.plume.forEach(function (sp, i) { var u = sp.userData, ph = (t * .05 + u.ph) % 1, p = self.peak, burst = self.burstT ? clamp(1 - (t - self.burstT) / 6, 0, 1) : 0;
      sp.position.set(p.x + u.dx * 10 + ph * 40 + Math.sin(t * .2 + i) * 3, p.y + 4 + ph * (60 + burst * 40), 2); sp.scale.setScalar(22 + ph * (70 + burst * 40)); sp.material.opacity = self.plumeLevel * Math.sin(ph * Math.PI) * (.8 + burst * .2); });
    var nl2 = this.nightLevel;
    if (this.stars) this.stars.material.opacity = nl2;
    if (this.fires) this.fires.forEach(function (sp) { sp.material.opacity = nl2 * (.75 + .25 * Math.sin(t * 9 + sp.userData.ph) * Math.sin(t * 5.3 + sp.userData.ph * 2)); });
    if (this.flies) this.flies.forEach(function (sp) { var u = sp.userData; sp.position.set(self.pos.x + Math.cos(t * .3 + u.a) * u.r, u.y + Math.sin(t * .7 + u.ph) * .4, self.pos.z - 2 + Math.sin(t * .25 + u.a) * u.r); sp.material.opacity = nl2 * (.5 + .5 * Math.sin(t * 3 + u.ph)); });
    if (this.waterTex) this.waterTex.offset.x = -t * .12;
    if (this.fogBank) this.fogBank.forEach(function (sp, i) { sp.material.opacity = sp.userData.base * self.mistLevel * (.85 + .15 * Math.sin(t * .5 + i)); });
    this.updateQuetzal(dt, t);
    if (this.runner) this.runner(dt, t);
    if (this.itzel && this.itzel.group.visible) this.plant(this.itzel, !this.runner);
    if (this.abuelo && this.abuelo.group.visible) this.plant(this.abuelo, true);
    if (this.started) {
      this.amb.set(AMB_VOL * (.45 + .55 * (1 - this.nightLevel * .7)), dt);
      this.music.set(musicOn ? MUSIC_VOL : 0, dt);
    }
    if (this.ready) this.overlays(t);
    this.r.render(this.scene, this.cam);
  };
  G.updateQuetzal = function (dt, t) {
    var q = this.q; if (!q.visible) return;
    var flap = Math.sin(t * (this.qMode === 'fly' ? 18 : 12)) * .55; this.wings[0].rotation.z = flap; this.wings[1].rotation.z = -flap;
    if (this.qMode === 'dance' && this.danceSpot) {
      var c0 = this.danceSpot, e = t - (this.qDance0 || 0), cy = e % 9, R2 = .8, np2, look2;
      if (cy < 4.5) {                                                                          // circles round her, rising and dipping
        var a2 = e * 1.7; np2 = new THREE.Vector3(c0.x + Math.cos(a2) * R2, c0.y + .7 + Math.sin(e * 2.3) * .22, c0.z + Math.sin(a2) * R2);
        look2 = new THREE.Vector3(np2.x - Math.sin(a2), np2.y, np2.z + Math.cos(a2));
      } else if (cy < 6) {                                                                     // a loop-the-loop above her
        var u2 = (cy - 4.5) / 1.5 * Math.PI * 2; np2 = new THREE.Vector3(c0.x + Math.sin(u2) * .5, c0.y + 1.15 - Math.cos(u2) * .42, c0.z - .2);
        look2 = new THREE.Vector3(np2.x + Math.cos(u2), np2.y + Math.sin(u2), np2.z);
      } else if (cy < 8.2) {                                                                   // lands beside her and hops
        var w = clamp((cy - 6) / .5, 0, 1), land = new THREE.Vector3(c0.x + .38, c0.y + .05 + Math.abs(Math.sin(e * 5)) * .04, c0.z + .18);
        np2 = q.position.clone().lerp(land, w * .35 + (w >= 1 ? .65 : 0)); look2 = new THREE.Vector3(c0.x, np2.y, c0.z);
        flap = w >= 1 ? Math.sin(t * 4) * .2 : flap; this.wings[0].rotation.z = flap; this.wings[1].rotation.z = -flap;
      } else {                                                                                 // up again
        var u3 = (cy - 8.2) / .8; np2 = new THREE.Vector3(c0.x + Math.cos(e * 1.7) * R2 * u3 + .38 * (1 - u3), c0.y + .08 + u3 * .65, c0.z + Math.sin(e * 1.7) * R2 * u3);
        look2 = np2.clone().add(new THREE.Vector3(0, .3, -1));
      }
      q.position.copy(np2); q.lookAt(look2);
      return;
    }
    if (this.qMode === 'circle') {
      var c = this.fieldSpot, a = t * .55, R = 7;
      var np = new THREE.Vector3(c.x + Math.cos(a) * R, c.y + 7 + Math.sin(t * .9) * .6, c.z + Math.sin(a) * R);
      q.lookAt(np.x - Math.sin(a) * 2, np.y, np.z + Math.cos(a) * 2); q.position.copy(np);
    } else if (this.qFly) {
      var F = this.qFly, u = clamp((t - F.t0) / F.dur, 0, 1), k = u < .15 ? u / .15 / 6 : u < .6 ? 1 / 6 + (u - .15) / .45 * .5 : 4 / 6 + (u - .6) / .4 / 3, p = F.curve.getPoint(Math.min(.999, k));   // in from the field, slowly across in front of you, then away to the village
      q.lookAt(p.clone().add(p.clone().sub(q.position))); q.position.copy(p);
      if (u >= 1) { this.qFly = null; q.visible = false; this.qMode = 'off'; }
    }
  };
  G.overlays = function (t) {
    var self = this, w = this.stage.clientWidth, hh = this.stage.clientHeight, v = new THREE.Vector3(), n = this.state.done.length, busy = this.cardEl || this.chooseEl.style.display === 'block';
    this.stones.forEach(function (s, i) {
      var isNext = i === n && !busy;
      s.halo.material.opacity = isNext ? .55 + Math.sin(t * 4) * .25 : 0;
      v.set(s.x, s.g.position.y + 2.15, s.z); var d = v.distanceTo(self.cam.position); v.project(self.cam);
      var show = !busy && v.z < 1 && (d < 12 || (isNext && d < 40)) && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1 && (i <= n);
      s.label.style.display = show ? 'block' : 'none';
      if (show) { s.label.style.left = ((v.x + 1) / 2 * w) + 'px'; s.label.style.top = ((1 - v.y) / 2 * hh) + 'px'; s.label.classList.toggle('done', i < n); s.label.textContent = 'Piedra ' + (i + 1) + (i < n ? (self.state.done[i] === 's' ? ' · 🎨' : ' · ⚡') : ''); }
    });
    // walking up to the next stone opens it
    var nx = this.stones[n];
    if (nx && !busy && !this.lock && this.started) {
      var dd = Math.hypot(this.pos.x - nx.x, this.pos.z - nx.z);
      if (dd < NEAR_STONE && !this.nearOpen) { this.nearOpen = true; this.openStone(n); }
      if (dd > NEAR_STONE + 2) this.nearOpen = false;
    }
    // an arrow when the next stone (or the plaza) is off screen
    var target = nx ? new THREE.Vector3(nx.x, 1.2, nx.z) : (this.state.done.length >= 10 && !this.state.finished ? this.stelaSpot.clone() : null);
    if (target && !busy && !this.lock) {
      var tp = target.clone().project(this.cam), onS = tp.z < 1 && Math.abs(tp.x) < .95 && Math.abs(tp.y) < .95;
      if (!onS) {
        var cv2 = target.clone().applyMatrix4(this.cam.matrixWorldInverse), ax = cv2.x, ay = -cv2.y; if (cv2.z > 0 && Math.abs(ax) < .01) ax = .01; if (cv2.z > 0) ay = Math.abs(ay) + .5;
        var an = Math.atan2(ay, ax), cxp = clamp(w / 2 + Math.cos(an) * (w / 2 - 50), 50, w - 50), cyp = clamp(hh / 2 + Math.sin(an) * (hh / 2 - 50), 60, hh - 60);
        this.arrowEl.style.display = 'block'; this.arrowEl.style.left = cxp + 'px'; this.arrowEl.style.top = cyp + 'px'; this.arrowEl.firstChild.style.rotate = (an * 180 / Math.PI) + 'deg';
      } else this.arrowEl.style.display = 'none';
    } else this.arrowEl.style.display = 'none';
    // Martina's speech bubble follows her head
    if (this.bubbleUntil && t < this.bubbleUntil && this.cat3d.ready) {
      var bv = this.cat3d.J.head.getWorldPosition(new THREE.Vector3()); bv.y += .35; bv.project(this.cam);
      var cap = this.chooseEl.style.display === 'block' ? this.chooseEl.offsetTop - 14 : hh - 20;
      if (bv.z < 1) { this.bubble.style.display = 'block'; this.bubble.style.left = clamp((bv.x + 1) / 2 * w, 160, w - 160) + 'px'; this.bubble.style.top = clamp((1 - bv.y) / 2 * hh, 70, cap) + 'px'; } else this.bubble.style.display = 'none';
    } else this.bubble.style.display = 'none';
    // the words in the jungle: a soft glow when the pointer is on one; the little name tag after a click
    var tg = this.mouse ? this.mouseTarget() : null, tip = busy ? '' : this.tipFor(tg);
    this.words.forEach(function (wd, i) { var on = !busy && tg && tg.kind === 'word' && tg.i === i; wd.glow.material.opacity += ((on ? .7 : 0) - wd.glow.material.opacity) * .25; });
    if (this.tagUntil && t < this.tagUntil && this.tagWord) {
      var wv = this.tagWord.anchor().project(this.cam);
      if (wv.z < 1) { this.wordTag.style.display = 'block'; this.wordTag.style.left = clamp((wv.x + 1) / 2 * w, 110, w - 110) + 'px'; this.wordTag.style.top = clamp((1 - wv.y) / 2 * hh, 70, hh - 40) + 'px'; } else this.wordTag.style.display = 'none';
    } else this.wordTag.style.display = 'none';
    // hover
    this.r.domElement.classList.toggle('hot', !!tg);
    if (tip && this.mouse && this.started) { this.tip.innerHTML = tip; this.tip.style.left = this.mouse.px + 'px'; this.tip.style.top = this.mouse.py + 'px'; this.tip.style.display = 'block'; } else this.tip.style.display = 'none';
    // the plaza
    if (this.state.done.length >= 10 && !this.state.finished && !this.finaleOn && this.pos.z < this.cfg.scene.plazaZ + 5) this.finale();
  };

  /* ---------- the words in the jungle (David 2026-12-11: "more items to click"). Click a thing, hear its name.
     Taught words only, with their existing clips (Módulo 5 words, plus el árbol M3, la niebla, el puente M4, el río S2 S1). A bonus: nothing waits on it. */
  G.wordThings = function (S) {
    var self = this, sc = this.cfg.scene, list = this.words = [], glowT = glowTex('rgba(255,240,180,.9)', 'rgba(255,220,120,.3)');
    function hitBox(w, hh, d, x, y, z, parent) { var m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), new THREE.MeshBasicMaterial({ visible: false })); m.position.set(x, y, z); (parent || S).add(m); return m; }
    function add(o) {
      o.i = list.length; o.active = o.active || function () { return true; };
      o.hits.forEach(function (m) { m.userData.hit = { kind: 'word', i: o.i }; });
      var g = o.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending, fog: !o.far }));
      g.scale.setScalar(o.gs || 2.6); g.position.copy(o.glowAt || new THREE.Vector3()); (o.glowParent || S).add(g);
      if (!o.anchor) { var a = o.glowAt.clone(), gp = o.glowParent; o.anchor = function () { return gp ? gp.localToWorld(a.clone()) : a.clone(); }; }
      list.push(o);
    }
    var px = function (z) { return self.pathX(z); };
    // el árbol: one great ceiba-like tree right by the path at the start
    (function () {
      var z = -6, x = px(z) - 4.2, y = self.groundY(x, z), g = new THREE.Group(); g.position.set(x, y, z); S.add(g);
      var bark = new THREE.MeshStandardMaterial({ map: self.tex('rock_face_diff_1k.jpg', 1, 3), color: '#8f8068', roughness: 1 });
      M(new THREE.CylinderGeometry(.42, .75, 7, 10), bark, 1, 1, 1, 0, 3.5, 0, 0, 0, 0, g);
      [[-1.4, 1.1, 1.2], [1.3, .7, -.8], [.2, -1.3, .4]].forEach(function (q) { M(new THREE.BoxGeometry(.18, 1.4, 1.1), bark, 1, 1, 1, q[0] * .4, .6, q[1] * .4, 0, Math.atan2(q[0], q[1]), 0, g); });   // buttress roots
      var crown = new THREE.Group(); crown.position.y = 7; g.add(crown);
      var leaf = mat('#3f7a32', .9, { flatShading: true }), leaf2 = mat('#4f8c3b', .9, { flatShading: true });
      [[0, 1.2, 0, 3.2], [-2.2, .6, .8, 2.4], [2.1, .7, -.6, 2.5], [.6, .2, 2, 2.1], [-.8, .4, -2, 2.2]].forEach(function (q, k) { M(new THREE.IcosahedronGeometry(1, 1), k % 2 ? leaf2 : leaf, q[3], q[3] * .62, q[3], q[0], q[1], q[2], 0, k, 0, crown); });
      add({ es: 'el árbol', en: 'the tree', audio: 'vocab/m03-arbol.mp3', hits: [hitBox(2, 7, 2, 0, 3.5, 0, g), hitBox(7, 3.5, 6, 0, 7.6, 0, g)], glowAt: new THREE.Vector3(x, y + 4, z), gs: 7, react: 'sway', obj: crown });
    })();
    // el quetzal: perched on a low branch near the start (the story's own quetzal flies later)
    (function () {
      var z = -15.5, x = px(z) - 2.8, y = self.groundY(x, z), branch = new THREE.Group(); branch.position.set(x, y, z); S.add(branch);
      var wood = mat('#6b5338', 1);
      M(new THREE.CylinderGeometry(.09, .13, 2.6, 7), wood, 1, 1, 1, 0, 1.3, 0, 0, 0, 0, branch);
      M(new THREE.CylinderGeometry(.05, .07, 1.3, 6), wood, 1, 1, 1, .35, 2.25, 0, 0, 0, -1.2, branch);
      var b = self.q.clone(true); b.visible = true; b.scale.setScalar(1.25); b.position.set(.55, 2.58, 0); b.rotation.y = Math.PI * .6; branch.add(b);
      add({ es: 'el quetzal', en: 'the quetzal', audio: 'vocab/m05-quetzal.mp3', hits: [hitBox(1.4, 1.3, 1.4, .5, 2.4, 0, branch)], glowAt: new THREE.Vector3(.55, 2.6, 0), glowParent: branch, gs: 2.2, react: 'hop', obj: b });
    })();
    // el pájaro: a bright little bird (yellow and black) on a post beside the path
    (function () {
      var z = -26.5, x = px(z) - 2.4, y = self.groundY(x, z), g = new THREE.Group(); g.position.set(x, y, z); S.add(g);
      M(new THREE.CylinderGeometry(.08, .12, 2.9, 7), mat('#6b5338', 1), 1, 1, 1, 0, 1.45, 0, 0, 0, 0, g);
      var b = new THREE.Group(); b.position.set(0, 3.1, 0); b.rotation.y = .9; b.scale.setScalar(1.7); g.add(b);
      M(new THREE.SphereGeometry(.17, 12, 9), mat('#1d1d1d', .5), 1, 1, 1.3, 0, 0, 0, 0, 0, 0, b);
      M(new THREE.SphereGeometry(.13, 10, 8), mat('#f2c12e', .5), 1, 1, .9, 0, .02, .1, 0, 0, 0, b);
      M(new THREE.SphereGeometry(.11, 10, 8), mat('#1d1d1d', .5), 1, 1, 1, 0, .18, .16, 0, 0, 0, b);
      M(new THREE.ConeGeometry(.06, .34, 8), mat('#f08a24', .4), 1, 1, 1, 0, .17, .4, Math.PI / 2, 0, 0, b);
      M(new THREE.BoxGeometry(.06, .02, .34), mat('#1d1d1d', .5), 1, 1, 1, 0, -.02, -.3, .3, 0, 0, b);
      add({ es: 'el pájaro', en: 'the bird', audio: 'vocab/m05-pajaro.mp3', hits: [hitBox(1.3, 1.3, 1.3, 0, 3.1, 0, g)], glowAt: new THREE.Vector3(x, y + 3.15, z), gs: 2.4, react: 'hop', obj: b });
    })();
    // la selva: the thick jungle wall on the right, early on
    (function () { var z = -3.5, x = px(z) + 7.5, y = self.groundY(x, z);
      add({ es: 'la selva', en: 'the jungle, the rainforest', audio: 'vocab/m05-selva.mp3', hits: [hitBox(5, 7, 9, x, y + 3.5, z)], glowAt: new THREE.Vector3(x - 1.5, y + 3, z), gs: 6, react: 'pulse' }); })();
    // la niebla: a bank of fog lying low to the left, while the fog lasts
    (function () {
      var z = -9.5, x = px(z) - 6.5, y = self.groundY(x, z), g = new THREE.Group(); g.position.set(x, y, z); S.add(g); var puff = self.puff(), sp = [];
      for (var i = 0; i < 6; i++) { var p = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: 0, color: '#e9efe6' })); p.position.set((rnd(i, 61) - .5) * 4, .9 + rnd(i, 62) * .8, (rnd(i, 63) - .5) * 3); p.scale.setScalar(3 + rnd(i, 64) * 2); p.userData.base = .5; g.add(p); sp.push(p); }
      self.fogBank = sp;
      add({ es: 'la niebla', en: 'the fog, the mist', audio: 'vocab/m04-niebla.mp3', hits: [hitBox(5, 2.4, 4, 0, 1.2, 0, g)], glowAt: new THREE.Vector3(0, 1.3, 0), glowParent: g, gs: 4.5, react: 'swirl', obj: g, active: function () { return self.mistLevel > .35; } });
    })();
    // el maíz: the cornfield, once it has grown
    (function () { var z = -25, x = px(z) - 7.5, y = self.groundY(x, z);
      add({ es: 'el maíz', en: 'corn, maize', audio: 'vocab/m05-maiz.mp3', hits: [hitBox(6, 3, 7, x, y + 1.4, z)], glowAt: new THREE.Vector3(x + 1, y + 1.6, z), gs: 4.5, react: 'pulse', active: function () { return self.corn && self.corn.grow > .6; } });
    })();
    // el lago and el volcán: the far view, once each has painted in
    (function () {
      var lake = hitBox(330, 55, 4, 0, 0, -2, self.bdHolder); lake.position.copy(self.bdPoint(.5, .62)); lake.position.z = -2;
      var volc = hitBox(150, 70, 4, 0, 0, -2, self.bdHolder); volc.position.copy(self.bdPoint(.8, .2)); volc.position.z = -2;
      add({ es: 'el lago', en: 'the lake', audio: 'vocab/m05-lago.mp3', hits: [lake], glowAt: self.bdPoint(.5, .6), glowParent: self.bdHolder, gs: 120, far: true, react: 'none', active: function () { return self.bdBands[1].m.opacity > .5; } });
      add({ es: 'el volcán', en: 'the volcano', audio: 'vocab/m05-volcan.mp3', hits: [volc], glowAt: self.bdPoint(.8, .16), glowParent: self.bdHolder, gs: 90, far: true, react: 'none', active: function () { return self.bdBands[0].m.opacity > .5; } });
    })();
    // el río and el puente: a stream crosses the path, with a little plank bridge
    (function () {
      var z0 = -53, wd = 2.4, pts = [], uvs = [], idx = [], n = 0;
      for (var xo = -28; xo <= 28; xo += 1) { var x = px(z0) + xo; [-wd / 2, wd / 2].forEach(function (dz, k) { var z = z0 + dz + Math.sin(xo * .25) * .3; pts.push(x, Math.min(self.groundY(x, z), 0) + .045, z); uvs.push(xo / 4, k); }); if (n) idx.push(2 * n - 2, 2 * n - 1, 2 * n, 2 * n - 1, 2 * n + 1, 2 * n); n++; }
      var geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); geo.setIndex(idx); geo.computeVertexNormals();
      var wt = canvasTex(256, 64, function (c, w, hh) { var g2 = c.createLinearGradient(0, 0, 0, hh); g2.addColorStop(0, '#3f7f86'); g2.addColorStop(.5, '#5fa3a6'); g2.addColorStop(1, '#3f7f86'); c.fillStyle = g2; c.fillRect(0, 0, w, hh); c.strokeStyle = 'rgba(235,250,250,.5)'; c.lineWidth = 2; for (var i = 0; i < 18; i++) { var yy = rnd(i, 71) * hh, xx = rnd(i, 72) * w; c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + 14, yy - 3, xx + 30, yy); c.stroke(); } });
      wt.wrapS = wt.wrapT = THREE.RepeatWrapping; self.waterTex = wt;
      S.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: wt, roughness: .25, metalness: 0, transparent: true, opacity: .92 })));
      var b = new THREE.Group(); b.position.set(px(z0), 0, z0); S.add(b); var plank = mat('#7a5a3a', 1), dark = mat('#5a412a', 1);
      for (var i = 0; i < 9; i++) M(new THREE.BoxGeometry(2.9, .07, .3), i % 2 ? plank : dark, 1, 1, 1, 0, .2, -1.4 + i * .35, 0, 0, (rnd(i, 80) - .5) * .03, b);
      [-1.45, 1.45].forEach(function (sx) { M(new THREE.BoxGeometry(.09, .09, 3.4), dark, 1, 1, 1, sx, .78, 0, 0, 0, 0, b); [-1.5, 0, 1.5].forEach(function (sz) { M(new THREE.BoxGeometry(.1, .75, .1), dark, 1, 1, 1, sx, .5, sz, 0, 0, 0, b); }); });
      var rx = px(z0) - 6;
      add({ es: 'el río', en: 'the river', audio: 'dicc/el-rio.mp3', hits: [hitBox(9, 1, 3, rx, .3, z0), hitBox(9, 1, 3, px(z0) + 7, .3, z0)], glowAt: new THREE.Vector3(rx, .5, z0), gs: 4, react: 'pulse' });
      add({ es: 'el puente', en: 'the bridge', audio: 'vocab/m04-puente.mp3', hits: [hitBox(3.1, 1, 3.4, 0, .5, 0, b)], glowAt: new THREE.Vector3(0, .7, 0), glowParent: b, gs: 3.6, react: 'pulse', obj: b });
    })();
    // el guerrero: a carved warrior (a real Maya relief) beside the path before the plaza
    (function () {
      var z = -101, x = px(z) - 3, y = self.groundY(x, z), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = .75; S.add(g);
      var t = self.TL.load(self.A + 'guerrero.jpg'); t.colorSpace = THREE.SRGBColorSpace;
      var lime = self.limeMat;
      M(new THREE.BoxGeometry(1, 1, 1), lime, 1.7, .22, .9, 0, .11, 0, 0, 0, 0, g);
      M(new THREE.BoxGeometry(1, 1, 1), lime, 1.45, 1.96, .4, 0, 1.2, 0, 0, 0, 0, g);
      M(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: t, roughness: .95 }), 1.32, 1.79, 1, 0, 1.2, .205, 0, 0, 0, g);
      add({ es: 'el guerrero', en: 'the warrior', audio: 'vocab/m05-guerrero.mp3', hits: [hitBox(1.6, 2.3, .8, 0, 1.2, 0, g)], glowAt: new THREE.Vector3(0, 1.3, .3), glowParent: g, gs: 3.4, react: 'pulse', obj: g });
    })();
    // la pirámide and el templo: a stepped pyramid with its temple, behind the plaza; el rey: the great stela (a king of Copán)
    (function () {
      // David 2026-12-11: more texture and detail. Modelled on a real Maya temple-pyramid (Copán Temple 16 / Tikal Temple I):
      // sloped terraces (talud) with a cornice and inset panels, a steep central stair with balustrades (alfardas),
      // a temple with three doorways, a frieze band and an open roof comb. Weathered limestone blocks: a real photo texture
      // (Poly Haven "Large Sandstone Blocks 01", CC0) with its normal map, and moss and plants on the ledges.
      var pz = sc.plazaZ, g = new THREE.Group(); g.position.set(0, 0, pz - 36); S.add(g);
      var BT = {}, blockMap = self.TL.load(self.A + 'piedra-bloques.jpg'), blockNor = self.TL.load(self.A + 'piedra-bloques-nor.jpg');
      blockMap.colorSpace = THREE.SRGBColorSpace;
      function stoneM(rx, ry, col) {                                                           // the block texture, repeated to the size of each face
        var key = rx.toFixed(1) + 'x' + ry.toFixed(1) + (col || ''); if (BT[key]) return BT[key];
        var m1 = blockMap.clone(), n1 = blockNor.clone(); [m1, n1].forEach(function (t) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; t.needsUpdate = true; });
        return (BT[key] = new THREE.MeshStandardMaterial({ map: m1, normalMap: n1, normalScale: new THREE.Vector2(.9, .9), color: col || '#e4dfd0', roughness: .96 }));
      }
      var BLK = 2.6;                                                                          // one tile of the photo = about 2.6 m of wall (blocks ~0.6 m)
      function sBox(w, hh, d, x, y, z, par, col, rot) { var m = stoneM(Math.max(w, d) / BLK, hh / BLK, col); return M(new THREE.BoxGeometry(1, 1, 1), m, w, hh, d, x, y, z, 0, rot || 0, 0, par || g); }
      function talud(w, d, hh, inset, y, par, col) {                                         // a sloped terrace wall: a box whose top is pulled in
        var geo = new THREE.BoxGeometry(w, hh, d, 1, 1, 1), p = geo.attributes.position;
        for (var i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * (w - 2 * inset) / w); p.setZ(i, p.getZ(i) * (d - 2 * inset) / d); }
        geo.computeVertexNormals(); return M(geo, stoneM(Math.max(w, d) / BLK, hh / BLK, col), 1, 1, 1, 0, y + hh / 2, 0, 0, 0, 0, par || g);
      }
      var moss = mat('#4d6b2f', 1), moss2 = mat('#3c5a26', 1), dark = mat('#26231d', 1);
      var levels = 7, H = 1.3, y = 0, W0 = 22, D0 = 18, SW = 4.4;                              // SW: the width of the stair
      for (var k = 0; k < levels; k++) {
        var w = W0 - k * 2.8, d = D0 - k * 2.2;
        talud(w, d, H - .22, .32, y, g);                                                       // the sloped wall
        sBox(w + .1, .22, d + .1, 0, y + H - .11, 0, g, '#d9d4c3');                            // the cornice (a projecting band)
        // inset panels on the front, one each side of the stair, and on the sides
        var pw = (w - SW) / 2 - 1.4;
        if (pw > .8) [-1, 1].forEach(function (sd) {
          sBox(pw, (H - .22) * .55, .12, sd * (SW / 2 + .7 + pw / 2), y + (H - .22) * .45, d / 2 - .32 * .45 + .02, g, '#b8b2a2');   // the recessed panel (darker)
          sBox(pw + .3, .1, .18, sd * (SW / 2 + .7 + pw / 2), y + (H - .22) * .78, d / 2 - .32 * .7 + .05, g, '#eae5d6');          // its top molding
        });
        // moss and plants on the ledge
        for (var m2 = 0; m2 < 7; m2++) {
          var side = m2 % 4, along = (rnd(k * 13 + m2, 801) - .5) * (side < 2 ? w : d) * .85, ex = side === 0 ? along : side === 1 ? along : (side === 2 ? -1 : 1) * (w / 2 - .25), ez = side === 0 ? d / 2 - .25 : side === 1 ? -(d / 2 - .25) : along;
          if (side === 0 && Math.abs(ex) < SW / 2 + .4) continue;
          M(new THREE.SphereGeometry(1, 7, 5), m2 % 2 ? moss : moss2, .5 + rnd(k, m2) * .7, .18 + rnd(m2, k) * .25, .4 + rnd(k + 3, m2) * .4, ex, y + H + .02, ez, 0, rnd(k, m2 + 9) * 3, 0, g);
        }
        y += H;
      }
      var topY = y, topD = D0 - (levels - 1) * 2.2;
      // the stair: real steps with a balustrade (alfarda) each side
      var front0 = D0 / 2 + 2.2, front1 = topD / 2, n = 26, rise = topY / n, run = (front0 - front1) / n;
      var stepM = stoneM(SW / BLK, .15, '#e9e4d6');
      for (var i2 = 0; i2 < n; i2++) M(new THREE.BoxGeometry(1, 1, 1), stepM, SW, rise, run + .02, 0, rise * (i2 + .5), front0 - run * (i2 + .5), 0, 0, 0, g);
      var fill = M(new THREE.BoxGeometry(1, 1, 1), stoneM(SW / BLK, 1, '#cfc9b9'), SW - .1, topY * .5, (front0 - front1) * .5, 0, topY * .25, front1 + (front0 - front1) * .25, 0, 0, 0, g);   // the core under the steps
      var slope = Math.atan2(topY, front0 - front1), len = Math.hypot(topY, front0 - front1);
      [-1, 1].forEach(function (sd) {
        M(new THREE.BoxGeometry(1, 1, 1), stoneM(.4, len / BLK, '#e2dccb'), .75, .55, len, sd * (SW / 2 + .37), topY / 2 + .2, (front0 + front1) / 2, slope, 0, 0, g);
      });
      // the temple on top: three doorways, a frieze band, a roof comb with openings (like Tikal Temple I / Copán)
      var tmp = new THREE.Group(); tmp.position.set(0, topY, 0); g.add(tmp);
      var TW = 7.2, TD = 4.6;
      sBox(TW + .6, .35, TD + .6, 0, .17, 0, tmp, '#ddd7c7');                                // the platform
      sBox(TW, 2.6, TD, 0, .35 + 1.3, 0, tmp);                                                 // the walls
      [-2.2, 0, 2.2].forEach(function (dx) { M(new THREE.BoxGeometry(1, 1, 1), dark, dx ? .95 : 1.25, dx ? 1.6 : 1.85, .12, dx, .35 + (dx ? .8 : .93), TD / 2 + .01, 0, 0, 0, tmp); });
      sBox(TW + .3, .7, TD + .3, 0, .35 + 2.6 + .35, 0, tmp, '#e6e0cf');                     // the frieze band
      for (var fz = 0; fz < 9; fz++) M(new THREE.BoxGeometry(1, 1, 1), stoneM(.2, .2, '#b9b19c'), .42, .42, .1, -TW / 2 + .5 + fz * (TW - 1) / 8, .35 + 2.6 + .35, TD / 2 + .17, 0, 0, Math.PI / 4, tmp);   // carved diamonds on the frieze
      var combY = .35 + 2.6 + .7;
      talud(TW - 1.4, 1.2, 2.6, .35, combY, tmp, '#e2dccb');                                   // the roof comb
      [-1.3, 0, 1.3].forEach(function (dx) { M(new THREE.BoxGeometry(1, 1, 1), dark, .6, .9, 1.25, dx, combY + 1.3, 0, 0, 0, 0, tmp); });   // openings through the comb
      for (var pl = 0; pl < 6; pl++) M(new THREE.SphereGeometry(1, 7, 5), pl % 2 ? moss : moss2, .35 + rnd(pl, 811) * .4, .2, .3, (rnd(pl, 812) - .5) * TW, combY - .02, (pl % 2 ? 1 : -1) * (TD / 2 + .05), 0, 0, 0, tmp);
      // a few trees growing out of the ruin, as at Copán
      [[-W0 / 2 + 2.2, 2, D0 / 2 - 2.5], [W0 / 2 - 3, 3.5, -D0 / 2 + 3]].forEach(function (tp) {
        M(new THREE.CylinderGeometry(.12, .2, 3, 6), mat('#5a4632', 1), 1, 1, 1, tp[0], tp[1] * H / 1.3 + 1.5, tp[2], 0, 0, 0, g);
        M(new THREE.SphereGeometry(1.6, 8, 6), moss2, 1, .7, 1, tp[0], tp[1] * H / 1.3 + 3.2, tp[2], 0, 0, 0, g);
      });
      add({ es: 'la pirámide', en: 'the pyramid', audio: 'vocab/m05-piramide.mp3', hits: [hitBox(22, 9, 18, 0, 4.5, 0, g)], glowAt: new THREE.Vector3(0, 5, 6), glowParent: g, gs: 16, react: 'none' });
      add({ es: 'el templo', en: 'the temple', audio: 'vocab/m05-templo.mp3', hits: [hitBox(7.6, 6.6, 5, 0, 3.3, 0, tmp)], glowAt: new THREE.Vector3(0, 2.5, 2.6), glowParent: tmp, gs: 8, react: 'none' });
      var st = self.mainStela;
      add({ es: 'el rey', en: 'the king', audio: 'vocab/m05-rey.mp3', hits: [hitBox(1.6, 4.4, 1.4, 0, 2.2, 0, st)], glowAt: new THREE.Vector3(0, 2.2, .5), glowParent: st, gs: 4.5, react: 'pulse', obj: st });
    })();
  };
  G.hearWord = function (i) {
    var wd = this.words[i], st = this.state, self = this, t0 = this.now || 0;
    ctx(); this.voice(wd.audio);
    this.wordTag.innerHTML = '<b lang="es">' + esc(wd.es) + '</b><span>' + esc(wd.en) + '</span>'; this.tagWord = wd; this.tagUntil = t0 + 3.2;
    if (!st.words) st.words = [];
    if (st.words.indexOf(i) < 0) { st.words.push(i); this.save(); this.update(); if (st.words.length === this.words.length) this.flash('¡Todas las palabras de la selva! You found every word.'); }
    var o = wd.obj, k = wd.react;
    if (o && k !== 'none') {
      var base = { p: o.position.clone(), r: o.rotation.clone(), s: o.scale.clone() };
      this.tweens.push(function (dt, t) {
        var u = (t - t0) / 1.4; if (u >= 1) { o.position.copy(base.p); o.rotation.copy(base.r); o.scale.copy(base.s); return false; }
        var d = 1 - u;
        if (k === 'sway') { o.rotation.z = base.r.z + Math.sin(u * 18) * .06 * d; o.rotation.x = base.r.x + Math.cos(u * 14) * .04 * d; }
        if (k === 'hop') { o.position.y = base.p.y + Math.abs(Math.sin(u * Math.PI * 3)) * .25 * d; o.rotation.y = base.r.y + Math.sin(u * 12) * .5 * d; }
        if (k === 'pulse') { o.scale.copy(base.s).multiplyScalar(1 + Math.sin(u * Math.PI) * .04); }
        if (k === 'swirl') { o.rotation.y = base.r.y + u * 1.4; }
        return true;
      });
    }
    var gl = wd.glow; this.tweens.push(function (dt, t) { var u = (t - t0) / 1.2; if (u >= 1) return false; gl.material.opacity = Math.max(gl.material.opacity, Math.sin(u * Math.PI)); return true; });
  };

  /* ---------- voices, panel, flashes */
  G.voice = function (clip) {
    var self = this; ctx();
    if (this.au) { try { this.au.pause(); } catch (e) {} }
    var a = this.au = new Audio(this.base + this.cfg.audioBase + clip); a.muted = muted;
    var done = false, tmo;
    return new Promise(function (res) {
      function fin() { if (done) return; done = true; clearTimeout(tmo); res(); }
      a.addEventListener('ended', fin); a.addEventListener('error', fin); tmo = setTimeout(fin, fast() ? 10 : 9000);
      var pr = a.play(); if (pr && pr.catch) pr.catch(fin);
    });
  };
  G.sfx = function (url, vol, rate) { ctx(); var a = new Audio(url); a.volume = vol == null ? 1 : vol; a.muted = muted; if (rate) a.playbackRate = rate; var p = a.play(); if (p && p.catch) p.catch(function () {}); };
  G.say = function (who, esHtml, en, clip) {
    var self = this, P = this.panel; P.innerHTML = ''; P.style.display = 'block';
    if (who) h('div', 'sv-who', esc(who), P);
    if (esHtml) h('div', 'sv-es', esHtml, P);
    (en || []).forEach(function (q) { var d = h('div', 'sv-en' + (q.cls ? ' ' + q.cls : ''), null, P); d.innerHTML = q.t; });
    if (clip) { var b = h('button', 'sv-say', '🔊 Listen again', P); b.type = 'button'; b.onclick = function () { self.voice(clip); self.stage.focus({ preventScroll: true }); }; this.lastClip = clip; }
  };
  G.hidePanel = function () { this.panel.style.display = 'none'; };
  G.replay = function () { if (this.lastClip) this.voice(this.lastClip); };
  G.flash = function (msg) { var f = this.flashEl; f.textContent = msg; f.style.display = 'block'; clearTimeout(this.flT); this.flT = setTimeout(function () { f.style.display = 'none'; }, 2600); };
  G.fxBadge = function (kind) { var f = this.fxEl; f.className = 'sv-fx ' + kind; f.textContent = kind === 's' ? '🎨 Escena: the background paints in' : '⚡ Evento: it happens now!'; f.style.display = 'block'; clearTimeout(this.fxT); this.fxT = setTimeout(function () { f.style.display = 'none'; }, 2600); };
  G.showHelp = function (full) {
    var self = this, e = this.helpEl;
    e.innerHTML = full ? '<kbd>W</kbd> <kbd>S</kbd> or <kbd>↑</kbd> <kbd>↓</kbd>: walk<br><kbd>A</kbd> <kbd>D</kbd> or <kbd>←</kbd> <kbd>→</kbd>: turn<br>Drag the mouse: look around<br>Walk up to the glowing stone, or click it<br><kbd>R</kbd>: hear the last piece again<button type="button">hide</button>' : '<button type="button">Help: keys</button>';
    e.querySelector('button').onclick = function () { self.showHelp(!full); self.stage.focus({ preventScroll: true }); };
  };
  G.verbHtml = function (p) { var s = esc(p.es), v = esc(p.verb); var i = s.indexOf(v); return i < 0 ? s : s.slice(0, i) + '<b>' + v + '</b>' + s.slice(i + v.length); };

  /* ---------- state */
  G.fresh = function () { return { done: [], fx: [], first: 0, wrong: [], finished: false, reported: false, words: [] }; };
  G.save = function () { try { localStorage.setItem(this.key, JSON.stringify(this.state)); } catch (e) {} };
  G.restore = function () {
    var s = null; try { s = JSON.parse(localStorage.getItem(this.key) || 'null'); } catch (e) {}
    this.state = s && s.done ? s : this.fresh(); if (!this.state.words) this.state.words = [];
    this.applyLook(true); this.update();
    var n = this.state.done.length;
    if (n) { var z = n < 10 ? this.cfg.scene.stoneZ[n] + 5 : this.cfg.scene.plazaZ + 9; this.pos.set(this.pathX(z), EYE, z); }
    if (this.state.finished) this.finish(true); else this.card(n ? 'resume' : 'start');
  };
  G.confirmRestart = function () {
    var self = this;
    this.cardHtml('<h3>Start over?</h3><p>This clears your progress in this game and sends you back to the start of the path.</p>', [['Yes, start over', function () { self.reset(); }], ['Keep playing', function () {}, 'alt']]);
  };
  G.reset = function () {
    this.state = this.fresh(); this.save(); this.closeChoose(); this.hidePanel(); this.finaleOn = false; this.qFly = null; this.runner = null; this.lock = false;
    if (this.itzel) { this.itzel.group.visible = false; this.itzel.root.visible = true; this.seatAgain(this.itzel); }
    this.danceOn = false; if (this.cat3d) { this.cat3d.dance = 0; this.cat3d.root.rotation.z = 0; } this.fiestaScarf(false); if (this.qMode === 'dance') { this.qMode = 'off'; this.q.visible = false; } this.q.scale.setScalar(2.4);
    var sc = this.cfg.scene; this.pos.set(this.pathX(sc.startZ), EYE, sc.startZ); this.yaw = 0; this.pitch = -.04;
    this.cat3d.root.position.set(this.pathX(-1.5) + .8, 0, -1.5); this.cat3d.act = null; this.cat3d.helpUntil = 0;
    this.applyLook(true); this.update(); this.card('start');
  };
  G.update = function () {
    var st = this.state, n = st.done.length, txt, prog;
    if (st.finished) { txt = '<b>¡Escena y eventos!</b> You sorted the whole story.'; prog = 'Done'; }
    else if (n >= 10) { txt = this.cfg.ui.toPlaza; prog = '10 of 10'; }
    else { txt = '<b>Piedra ' + (n + 1) + ' of 10.</b> ' + (n ? this.cfg.ui.toNext : 'Walk up to the glowing stone.') + ' Background or happening?'; prog = 'Piedra ' + (n + 1) + ' of 10'; }
    this.objEl.innerHTML = txt;
    if (this.wordsEl) this.wordsEl.innerHTML = 'Palabras de la selva: <b>' + (st.words || []).length + ' / ' + this.words.length + '</b>';
    this.progEl.innerHTML = esc(prog) + '<div class="dots">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return '<i class="' + (st.done[i] || '') + '"></i>'; }).join('') + '</div>';
  };

  /* ---------- cards */
  G.cardHtml = function (html, buttons, cls) {
    var self = this; if (this.cardEl) this.cardEl.remove();
    var c = this.cardEl = h('div', 'sv-card' + (cls ? ' ' + cls : ''), null, this.stage), inn = h('div', 'in', html, c);
    var row = h('div', '', null, inn); row.style.cssText = 'display:flex;gap:12px;flex-wrap:wrap;margin-top:6px';
    (buttons || []).forEach(function (b) { var e = h('button', 'go' + (b[2] ? ' ' + b[2] : ''), b[0], row); e.type = 'button'; e.onclick = function () { ctx(); c.remove(); self.cardEl = null; self.begin(); self.stage.focus({ preventScroll: true }); b[1](); }; });
    this.tip.style.display = 'none';
    return inn;
  };
  G.begin = function () { if (this.started) return; this.started = true; this.amb.start(); this.music.start(); };
  G.card = function (kind) {
    var self = this, cfg = this.cfg, U = cfg.ui;
    if (kind === 'start') this.cardHtml('<h3>' + esc(cfg.title) + '</h3><p style="font-style:italic;margin-top:0">' + esc(cfg.subtitle) + ' · the story of Itzel and the quetzal</p>' +
      '<ol class="rules">' + U.rules.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ol>' +
      '<div class="key"><span class="s">' + esc(U.sceneBtn) + '</span><span class="e">' + esc(U.eventBtn) + '</span></div>' +
      '<p>' + U.keys + ' Turn the sound on.</p>', [['Start walking', function () { self.go(); }]]);
    else if (kind === 'resume') this.cardHtml('<h3>Welcome back</h3><p>Your place on the path was saved. Pick up where you left off.</p>', [['Keep playing', function () { self.go(); }], ['Start over', function () { self.reset(); }, 'alt']]);
  };
  G.go = function () { this.update(); var n = this.state.done.length; this.say('La selva', '', [{ t: n < 10 ? 'Walk up to the glowing stone (Piedra ' + (n + 1) + '). It tells you the next piece of the story.' : this.cfg.ui.toPlaza }]); };

  /* ---------- clicks */
  G.act = function (t) {
    if (!this.ready || this.cardEl || !this.started || !t || this.lock) return;
    if (t.kind === 'cat') return this.pet();
    if (t.kind === 'word') return this.hearWord(t.i);
    if (t.kind === 'stone') {
      var n = this.state.done.length;
      if (t.i === n) return this.openStone(n);
      if (t.i < n) { var p = this.pieces[t.i]; this.say('Piedra ' + (t.i + 1) + ' · ' + (this.state.done[t.i] === 's' ? '🎨 Escena' : '⚡ Evento'), this.verbHtml(p), [{ t: esc(p.en || ''), cls: 'sub' }, { t: esc(p.why), cls: 'good' }], p.audio); this.voice(p.audio); return; }
      this.flash('That stone comes later. Listen to Piedra ' + (n + 1) + ' first.');
    }
  };
  G.pet = function () { ctx(); var t = this.now || 0; this.cat3d.pet(t); this.catSound(Math.random() < .3); this.hearts(5); };
  G.catSound = function (trill) {
    if (this.purrAu) { try { this.purrAu.pause(); } catch (e) {} }
    var a = this.purrAu = new Audio(this.base + (trill ? this.cfg.cat.trill : this.cfg.cat.purr)); a.muted = muted; var pr = a.play(); if (pr && pr.catch) pr.catch(function () {});
  };
  G.hearts = function (n) {
    var self = this, v = this.cat3d.J.head.getWorldPosition(new THREE.Vector3()); v.y += .15; v.project(this.cam);
    var w = this.stage.clientWidth, hh = this.stage.clientHeight; if (v.z > 1) { v.x = 0; v.y = -.3; }
    for (var i = 0; i < n; i++) (function (i) { setTimeout(function () { var e = h('div', 'sv-hearts', '❤', self.stage); e.style.left = ((v.x + 1) / 2 * w + (i % 5 - 2) * 16) + 'px'; e.style.top = ((1 - v.y) / 2 * hh) + 'px'; setTimeout(function () { e.remove(); }, 1700); }, i * 160); })(i);
  };
  G.confetti = function () {
    var cols = ['#f5cf4a', '#c0392b', '#2e7d4f', '#2f6f73', '#e2b96b', '#e0436b'], w = this.stage.clientWidth, hh = this.stage.clientHeight;
    for (var i = 0; i < 70; i++) {
      var c = h('div', 'sv-conf', null, this.stage), an = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 200; c.style.left = (w / 2) + 'px'; c.style.top = (hh * .55) + 'px'; c.style.background = cols[i % cols.length];
      c.animate([{ transform: 'translate(0,0) rotate(0deg)', opacity: 1 }, { transform: 'translate(' + (Math.cos(an) * sp) + 'px,' + (Math.sin(an) * sp * .6 - 60) + 'px) rotate(' + (200 + Math.random() * 300) + 'deg)', opacity: 1, offset: .45 }, { transform: 'translate(' + (Math.cos(an) * sp * 1.2) + 'px,' + (Math.sin(an) * sp * .6 + 160) + 'px) rotate(' + (500 + Math.random() * 400) + 'deg)', opacity: 0 }], { duration: 1600 + Math.random() * 700, delay: Math.random() * 250, easing: 'ease-out', fill: 'forwards' });
      (function (c) { setTimeout(function () { c.remove(); }, 3000); })(c);
    }
  };

  /* ---------- a stone: hear the piece, then choose scene or event */
  G.openStone = function (i) {
    var self = this, p = this.pieces[i], C = this.chooseEl, U = this.cfg.ui, wrong = 0;
    if (C.style.display === 'block') return;
    this.hidePanel(); C.innerHTML = ''; C.style.display = 'block'; this.lastClip = p.audio;
    this.lookAt(new THREE.Vector3(this.stones[i].x, -1.2, this.stones[i].z), .9);
    h('div', 'k', 'Piedra ' + (i + 1) + ' of 10 · La niña y el quetzal', C);
    h('div', 's', this.verbHtml(p), C);
    if (p.en) h('div', 'en', esc(p.en), C);                                                  // David 2026-12-11: English subtitle
    h('div', 'q', 'Listen to the verb in gold. Does it paint the background, or does something happen?', C);
    var opts = h('div', 'opts', null, C), fb = h('div', 'fb', '', C);
    [['s', U.sceneBtn, 'sc'], ['e', U.eventBtn, 'ev']].forEach(function (o) {
      var b = h('button', o[2], esc(o[1]), opts); b.type = 'button'; b.setAttribute('data-k', o[0]);
      b.onclick = function () {
        if (b.classList.contains('no')) return;
        var right = (p.kind === 'scene' ? 's' : 'e') === o[0];
        if (right) { if (!wrong) self.state.first++; self.solved(i, o[0]); }
        else { wrong++; soft(); b.classList.add('no'); if (self.state.wrong.indexOf(i) < 0) self.state.wrong.push(i); self.save(); fb.className = 'fb'; fb.textContent = self.hintFor(p); self.martinaHelp(i); }
      };
    });
    var r2 = h('div', 'row2', null, C);
    var lb = h('button', 'sv-say', '🔊 Listen again', r2); lb.type = 'button'; lb.onclick = function () { self.voice(p.audio); };
    var cl = h('button', 'sv-say', 'Close', r2); cl.type = 'button'; cl.style.background = '#dfe6da'; cl.onclick = function () { self.closeChoose(); self.go(); self.stage.focus({ preventScroll: true }); };
    this.voice(p.audio);
  };
  // the 2D game's hints say 'send it up to the sky / down to the path'; here the two choices are the background and an event
  G.hintFor = function (p) { return p.hint.replace(/Send it up to the sky\.?/, 'Choose 🎨 Escena: the background.').replace(/Send it down to the path\.?/, 'Choose ⚡ Evento: it happens now.'); };
  G.closeChoose = function () { this.chooseEl.style.display = 'none'; };
  G.martinaHelp = function (i) {
    var s = this.stones[i], t = this.now || 0, c = this.cat3d; if (!c.ready) return;
    var to = new THREE.Vector3(s.x - .9, s.g.position.y + .45, s.z + .55);                    // onto the stone's base rock, beside the carving
    c.helpUntil = t + 7; c.party = 0; c.jumpTo(to, t); this.catSound(true);
    this.bubble.textContent = this.cfg.ui.martina; this.bubbleUntil = t + 7;
  };
  G.lookAt = function (target, dur, after) {
    var self = this, dx = target.x - this.pos.x, dz = target.z - this.pos.z, dy = target.y - EYE, want = Math.atan2(-dx, -dz), wp = clamp(Math.atan2(dy, Math.hypot(dx, dz)), -.5, .45), y0 = this.yaw, p0 = this.pitch, T = 0;
    while (want - y0 > Math.PI) want -= Math.PI * 2; while (want - y0 < -Math.PI) want += Math.PI * 2;
    var tw = function (dt) { T += dt; var u = ease(T / dur); self.yaw = y0 + (want - y0) * u; self.pitch = p0 + (wp - p0) * u; if (T >= dur && after) after(); return T < dur; }; tw.look = true;
    this.tweens = this.tweens.filter(function (t) { return !t.look; }); this.tweens.push(tw);
  };
  G.solved = function (i, k) {
    var self = this, st = this.state, p = this.pieces[i], ef = this.cfg.effects[i];
    this.closeChoose(); this.bubbleUntil = 0; this.cat3d.helpUntil = 0;
    st.done.push(k); st.fx.push(ef.fx); this.save();
    this.update(); this.stage.focus({ preventScroll: true });
    this.say('Piedra ' + (i + 1) + ' · ' + (k === 's' ? '🎨 Escena (imperfect)' : '⚡ Evento (preterite)'), this.verbHtml(p), [{ t: esc(p.en || ''), cls: 'sub' }, { t: esc(ef.en), cls: 'good' }, { t: esc(p.why) }], p.audio);
    this.fxBadge(k); if (k === 's') shimmer();
    this.runEffect(ef.fx);
  };

  /* ---------- what each piece does to the world */
  G.peakWorld = function (dy) { this.bd.updateMatrixWorld(true); var v = this.bdHolder.localToWorld(this.peak.clone()); v.y += dy || 0; return v; };
  G.leftView = function (zAhead, y) { return new THREE.Vector3(this.pos.x - 30, y == null ? -2 : y, this.pos.z - (zAhead || 6)); };
  G.runEffect = function (fx) {
    var self = this, t = this.now || 0;
    if (fx === 'lake') this.lookAt(this.leftView(8, -4), 1.6);
    if (fx === 'volcano') this.lookAt(this.peakWorld(-20), 1.6);
    if (fx === 'cornfield' || fx === 'quetzalLoop') this.lookAt(new THREE.Vector3(this.fieldSpot.x, this.fieldSpot.y + (fx === 'quetzalLoop' ? 6 : 1), this.fieldSpot.z), 1.6);
    if (fx === 'morning') this.lookAt(new THREE.Vector3(this.pos.x - 6, 7, this.pos.z - 14), 1.6);
    if (fx === 'rumble') {
      this.lookAt(this.peakWorld(10), 1.2);
      setTimeout(function () { self.sfx(self.A + 'volcan.mp3', 1); self.shakeT = self.now; self.burstT = self.now; }, fast() ? 0 : 900);
    }
    if (fx === 'quetzalFlies') {                                                                // off the field circle, past you, away to the village by the lake
      var q = this.q, cp = this.pos.clone(); q.visible = true;
      var start = q.position.clone(); if (start.lengthSq() < 1) start.set(this.fieldSpot.x, this.fieldSpot.y + 7, this.fieldSpot.z);
      this.qFly = { t0: t, dur: fast() ? .1 : 9, curve: new THREE.CatmullRomCurve3([start, new THREE.Vector3(cp.x + 9, 6, cp.z - 4), new THREE.Vector3(cp.x + 3, 3.2, cp.z - 7), new THREE.Vector3(cp.x - 2, 2.6, cp.z - 6.5), new THREE.Vector3(cp.x - 12, 3.5, cp.z - 6), new THREE.Vector3(cp.x - 60, 8, cp.z - 20), new THREE.Vector3(cp.x - 180, 14, cp.z - 60)]) };
      this.qMode = 'fly'; this.lookAt(new THREE.Vector3(cp.x, 2.8, cp.z - 7), 1.2);
      setTimeout(function () { self.lookAt(new THREE.Vector3(cp.x - 40, 2, cp.z - 16), 3); }, fast() ? 0 : 4600);
    }
    if (fx === 'itzelRuns') this.itzelRun();
    if (fx === 'night') { this.bd.updateMatrixWorld(true); this.lookAt(this.bdHolder.localToWorld(this.bdPoint(.58, .43)), 2.2); }   // toward the lake shore, where the fires are lit
    if (fx === 'calm') this.lookAt(this.peakWorld(5), 1.8);
    this.applyLook(false);
  };
  // Itzel jumps up from the field and runs past you down the path to the village by the lake.
  // David 2026-12-11: a real running clip (Microsoft Rocketbox f_run_slow_01, MIT, retargeted to her skeleton in Blender)
  // in place of the limbs swung in code, and a long, wide Maya corte (wrap skirt) for running, so her legs never show through.
  G.corteFor = function (P) {
    if (P.corte) return P.corte;
    var c = document.createElement('canvas'); c.width = 64; c.height = 256; var x = c.getContext('2d');
    x.fillStyle = '#1d2f6b'; x.fillRect(0, 0, 64, 256);                                        // indigo, with jaspe (ikat) stripes, as woven around Lake Atitlán
    for (var yy = 0; yy < 256; yy += 4) { x.fillStyle = 'rgba(255,255,255,' + (((yy / 4) % 3 === 0) ? .16 : .05) + ')'; x.fillRect(0, yy, 64, 1); }
    for (var i = 0; i < 26; i++) { x.fillStyle = 'rgba(230,236,255,.5)'; x.fillRect((i * 23) % 64, 60 + (i * 37) % 160, 2, 6 + (i % 3) * 3); }
    [[18, '#c4262e'], [24, '#e0a526'], [28, '#2f8a4a'], [226, '#c4262e'], [232, '#e0a526']].forEach(function (b) { x.fillStyle = b[1]; x.fillRect(0, b[0], 64, b[0] > 200 ? 4 : 5); });
    var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(6, 1);
    var top = .118, len = .66, prof = [];
    for (var k = 0; k <= 12; k++) { var u = k / 12; prof.push(new THREE.Vector2(top + (.3 - top) * Math.pow(u, .8), -u * len)); }
    var geo = new THREE.LatheGeometry(prof, 28), m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, roughness: .9, side: THREE.DoubleSide }));
    var sash = new THREE.Mesh(new THREE.CylinderGeometry(top + .006, top + .014, .085, 28, 1, true), new THREE.MeshStandardMaterial({ color: '#b3202a', roughness: .8, side: THREE.DoubleSide }));
    sash.position.y = -.03;
    var holder = new THREE.Group(), inner = new THREE.Group(); inner.add(m); inner.add(sash); inner.scale.set(1, 1, .88); holder.add(inner); m.frustumCulled = false;   // a little flatter front to back, like a wrapped skirt
    var pel = P.bones.Pelvis; P.root.updateMatrixWorld(true);
    // upright in her own space, hanging from just above the hips
    var pq = pel.getWorldQuaternion(new THREE.Quaternion()), gq = P.root.getWorldQuaternion(new THREE.Quaternion());
    holder.quaternion.copy(pq.invert().multiply(gq));
    var s = 1 / pel.getWorldScale(new THREE.Vector3()).x; holder.scale.setScalar(s);
    holder.position.set(0, 0, 0); pel.add(holder);
    var off = new THREE.Vector3(0, .15, .012).applyQuaternion(holder.quaternion.clone()).multiplyScalar(s); holder.position.copy(off);
    holder.visible = false; return (P.corte = holder);
  };
  G.seatAgain = function (P) {                                                               // back on her log in the field (after a run, for Start over)
    P.mixer.stopAllAction(); P.idle.reset(); P.idle.play(); if (P.seatPos) P.root.position.copy(P.seatPos);
    P.group.children.forEach(function (c) { c.visible = true; });
    if (P.corte) P.corte.visible = false; P.model.traverse(function (o) { if (o.isMesh && /skirt/i.test(o.name)) o.visible = true; });
  };
  G.itzelRun = function () {
    var self = this, P = this.itzel; if (!P) return;
    var cp = this.pos.clone(), path = [new THREE.Vector3(this.pathX(cp.z - 12), 0, cp.z - 12), new THREE.Vector3(this.pathX(cp.z - 3) + .9, 0, cp.z - 3.2), new THREE.Vector3(this.pathX(cp.z - 1) - 4, 0, cp.z - 1), new THREE.Vector3(cp.x - 30, 0, cp.z - 6)];
    var g = P.group; g.visible = true; this.lock = true;
    g.children.forEach(function (c) { if (c !== P.root) c.visible = false; });              // leave the stump and basket behind
    P.mixer.stopAllAction(); P.rest.forEach(function (r) { r[0].position.copy(r[1]); r[0].quaternion.copy(r[2]); r[0].scale.copy(r[3]); });
    P.root.position.set(0, 0, 0);
    var corte = this.corteFor(P); corte.visible = true;
    P.model.traverse(function (o) { if (o.isMesh && /skirt/i.test(o.name)) o.visible = false; });   // the seated skirt is shaped for sitting
    var total = 0, segs = [];
    for (var i = 0; i < path.length - 1; i++) { var L = path[i].distanceTo(path[i + 1]); segs.push(L); total += L; }
    this.lookAt(new THREE.Vector3(path[1].x - 1, 1.1, path[1].z - 2), 1);
    this.sfx(this.base + this.cfg.audioBase + 'juego/m05-itzel-grito.mp3', .9);
    var SPEED = fast() ? 200 : 3.1, run = P.clips.run ? P.mixer.clipAction(P.clips.run) : null;
    if (run) { run.reset(); run.setLoop(THREE.LoopRepeat); run.timeScale = 1.45; run.play(); }       // the clip covers ~2.1 m/s at her size; a little quicker, as a child runs
    var d = 0, yaw = null;
    g.position.set(path[0].x, this.meshY(path[0].x, path[0].z), path[0].z);
    this.runner = function (dt, t) {
      d += SPEED * dt; var rem = d, i2 = 0; while (i2 < segs.length - 1 && rem > segs[i2]) { rem -= segs[i2]; i2++; }
      var u = Math.min(1, rem / segs[i2]), a = path[i2], b = path[i2 + 1], x = a.x + (b.x - a.x) * u, z = a.z + (b.z - a.z) * u;
      g.position.x = x; g.position.z = z;
      var want = Math.atan2(b.x - a.x, b.z - a.z); if (yaw == null) yaw = want; var dy = want - yaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI; yaw += dy * Math.min(1, dt * 7); g.rotation.y = yaw;
      if (d > total * .45 && self.lock) { self.lock = false; self.lookAt(new THREE.Vector3(path[3].x, -3, path[3].z), 2.4); }
      if (d >= total) { g.visible = false; self.runner = null; self.lock = false; if (run) run.stop(); }
    };
    this.runnerTest = { path: path };
  };


  /* ---------- the finale: Martina, in her Module 5 fiesta scarf, dances in the plaza while the quetzal flies around her */
  G.startDance = function () {
    if (this.danceOn) return; this.danceOn = true;
    var c = this.cat3d, cam = this.cam, fw = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)), left = new THREE.Vector3(-fw.z, 0, fw.x);
    var spot = this.pos.clone().add(fw.clone().multiplyScalar(2.5)).add(left.clone().multiplyScalar(-.75)); spot.y = this.meshY(spot.x, spot.z);
    this.danceSpot = spot; c.act = null; c.helpUntil = 0; c.petUntil = 0; c.party = 0; c.root.position.copy(spot); c.dance = this.now || .001;
    this.lookAt(new THREE.Vector3(spot.x + left.x * 1.1, spot.y + .55, spot.z + left.z * 1.1), 1.2);   // she stands left of centre, clear of the recap card on the right
    this.fiestaScarf(true);
    var q = this.q; q.visible = true; q.scale.setScalar(.3); this.qFly = null; this.qMode = 'dance'; this.qDance0 = this.now || 0;
    this.sfx(this.base + 'audio/martina/fiesta-m05.mp3', .8);
  };
  G.fiestaScarf = function (on) {                                                           // the striped Maya scarf of her Module 5 fiesta outfit
    var c = this.cat3d; if (!c || !c.model) return; c.scarfOn = !!on;
    c.model.traverse(function (o) {
      if (!o.isMesh || !/bandana/i.test(o.name)) return;
      if (!o.userData.mat0) o.userData.mat0 = o.material;
      if (!on) { o.material = o.userData.mat0; return; }
      if (!c.scarfMat) {
        var cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; var x = cv.getContext('2d');
        var cols = ['#d1262f', '#f08a1d', '#f4c430', '#2f9e4f', '#1f6fb5', '#7b3fa0', '#e04f8a'];
        for (var i = 0; i < 32; i++) { x.fillStyle = cols[i % cols.length]; x.fillRect(i * 8, 0, 8, 64); }
        for (var j = 0; j < 64; j += 8) { x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(0, j, 256, 2); }
        var t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2);
        c.scarfMat = new THREE.MeshStandardMaterial({ map: t, roughness: .85 });
      }
      o.material = c.scarfMat;
    });
  };

  /* ---------- the end of the path: the plaza */
  G.finale = function () {
    var self = this, st = this.state; if (this.finaleOn) return; this.finaleOn = true;
    this.lookAt(this.stelaSpot, 1.6);
    this.cat3d.celebrate(this.now || 0); this.catSound(true); this.confetti(); this.sfx(this.base + this.cfg.audioBase + this.src.sfx.cheer, .9);
    setTimeout(function () { st.finished = true; self.save(); self.update(); self.finish(false); self.finaleOn = false; }, fast() ? 0 : 2600);
  };
  G.finish = function (resumed) {
    var self = this, st = this.state, U = this.cfg.ui;
    var list = this.pieces.map(function (p, i) { return '<li class="' + (p.kind === 'scene' ? 's' : 'e') + '">' + (p.kind === 'scene' ? '🎨 ' : '⚡ ') + self.verbHtml(p) + (p.en ? '<span class="en">' + esc(p.en) + '</span>' : '') + '</li>'; }).join('');
    this.hidePanel();
    this.cardHtml('<h3>' + esc(U.doneTitle) + '</h3><p>' + esc(U.doneText) + '</p><ol class="story">' + list + '</ol><p>You chose right on the first try ' + st.first + ' of 10 times.</p><p><b>' + esc(U.round2) + '</b></p>',
      [['↻ Play again', function () { self.reset(); }], ['Look around the plaza', function () {}, 'alt']], 'side');
    this.startDance();
    if (!st.reported) { st.reported = true; this.save(); try { window.dispatchEvent(new CustomEvent('mw-game', { detail: { name: 'La selva', done: true, summary: 'Walked the jungle path to Copán and sorted the ten story pieces; ' + st.first + ' of 10 right on the first try' } })); } catch (e) {} }
  };

  /* ---------- test helpers (used by the browser test, harmless otherwise) */
  G.goToStone = function (i) { var s = this.stones[i]; var z = s.z + 4.5; this.pos.set(this.pathX(z), EYE, z); this.yaw = Math.atan2(-(s.x - this.pos.x), -(s.z - this.pos.z)); this.pitch = -.1; this.nearOpen = false; };
  G.choose = function (k) { var b = this.chooseEl.querySelector('button[data-k="' + k + '"]'); if (b) b.click(); return !!b; };

  // loading three.js and the model loader once for the page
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
    [].forEach.call(document.querySelectorAll('.selva'), function (el) {
      if (el._sv) return;
      var base = el.getAttribute('data-base') || (DIR + 's2/');
      if (base && !/\/$/.test(base)) base += '/';
      el._sv = new Game(el, el.getAttribute('data-cfg') || 'm05/selva-m05.json', base);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
