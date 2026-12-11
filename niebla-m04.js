/* niebla-m04.js v1 (first draft, 2026-12-09): "El sendero en la niebla" (The path in the fog), a first-person 3D walk for
   Spanish 2 S2, Módulo 4 "Aquel día", Lección 4.03 (preterite vs. imperfect). Andean cloud forest near Bogotá: a mountain
   path to the Salto del Tequendama (the waterfall Frederic Church painted in 1854), covered in heavy fog.
   Ronda 1 (toward the waterfall): six people sit on rocks beside the path. Click one (from any distance): they say who they
   are, then their sentence card opens: two verbs missing, two forms each. Both right = they say the whole sentence, the
   fog bank ahead lifts and the fog thins. After stop 6 the waterfall appears whole and Andrés says the last line.
   Ronda 2 (la vuelta, the walk back): evening, the fog returns; the same people in reverse order, one verb missing, three
   forms. "See the preterite and imperfect forms" opens a panel with both tenses side by side (it opens by itself after the 2nd wrong answer).
   Finish: a sketchbook card with the 12 sentences; a 'mw-game' event tells the page (once).
   Controls: W S or up/down arrows walk, A D or left/right arrows turn, drag to look, click a person from anywhere,
   E = the same as a click for what is at the centre dot, R = hear the last line again.
   All content (Spanish, English instructions, stop positions, fog levels) is in the JSON config (s2/m04/niebla-m04.json).
   3D: three.js r158 (MIT) lib/three.min.js + lib/gltf-loader.js. People: Microsoft Rocketbox (MIT), lib/people (seated only).
   Ground, path, rock and plank textures: Poly Haven (CC0), lib/sendero (see CREDITS.txt). Trees, bridge, cliffs, waterfall,
   mist: drawn here in code. Martina: lib/martina (course model); her Cat code is copied from quienfue.js and adapted.
   Markup: <div class="niebla" data-cfg="m04/niebla-m04.json"></div>  (optional data-base = the s2/ folder; by default it
   is found from this script's own location). Practice only. Progress is saved in localStorage per config file. */
(function () {
  'use strict';
  var SRC = (document.currentScript && document.currentScript.src) || '';
  var DIR = SRC ? SRC.replace(/[^\/]*$/, '') : '../../';      // the repo root (where this file lives)
  var THREE;

  /* ------------------------------------------------------------------ tuning (easy to change) */
  var WALK_SPEED = 2.4, TURN_SPEED = 1.9, EYE = 1.6;               // meters per second, radians per second, eye height
  var LABEL_DIST = 16;                                             // people's name labels show inside this distance
  var BANK_SPRITES = 46;                                           // puffs in each fog bank
  var MIST_SPRITES = 140;                                          // loose mist along the path
  var TREES = 150, ROCKS = 70;
  var FALL_TOP = 9, FALL_BOTTOM = -70, FALL_W = 14;                // the waterfall: top and bottom height, width (meters)
  var RAIN_VOL = .55, FALLS_VOL = .9, THUNDER_VOL = .9;

  /* ------------------------------------------------------------------ look */
  var CSS = [
    '.nb{font-family:"Segoe UI",Lato,Arial,sans-serif;color:#24302b;border:2px solid #56705f;border-radius:6px;background:#eef1ea;margin:18px 0;overflow:hidden;user-select:none}',
    '.nb-head{display:flex;align-items:center;gap:12px;padding:8px 14px;background:linear-gradient(#f6f8f2,#dfe6da);border-bottom:2px solid #56705f;flex-wrap:wrap}',
    '.nb-title{font-family:Garamond,"Palatino Linotype","Book Antiqua",Georgia,serif;font-size:26px;color:#2f4f3f;line-height:1.05;font-weight:bold}',
    '.nb-title small{display:block;font-family:"Segoe UI",Arial,sans-serif;font-weight:600;font-size:13px;color:#5d6b63;letter-spacing:.04em}',
    '.nb-btns{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}',
    '.nb-hb{font:600 14px "Segoe UI",Arial,sans-serif;border:2px solid #56705f;background:#fbfcf8;color:#24302b;border-radius:6px;padding:4px 10px;cursor:pointer}',
    '.nb-hb:hover{background:#e3ecdc}',
    '.nb-stage{position:relative;background:#7f8a85;overflow:hidden;outline:none}',
    '.nb-stage:focus-visible{box-shadow:inset 0 0 0 3px #e2b96b}',
    '.nb-stage canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}',
    '.nb-stage canvas.hot{cursor:pointer}',
    '.nb-stage canvas.drag{cursor:grabbing}',
    '.nb-obj{position:absolute;z-index:3;left:12px;top:12px;max-width:58%;background:rgba(28,38,33,.86);color:#f2f5ee;font:600 16px/1.35 "Segoe UI",Arial,sans-serif;padding:8px 14px;border-radius:10px;box-shadow:0 3px 10px rgba(0,0,0,.3)}',
    '.nb-obj b{color:#f3cf7a}',
    '.nb-prog{position:absolute;z-index:3;right:12px;top:12px;background:rgba(28,38,33,.86);color:#f3cf7a;font:700 15px "Segoe UI",Arial,sans-serif;padding:6px 12px;border-radius:14px;text-align:right}',
    '.nb-help{position:absolute;z-index:2;right:12px;top:52px;background:rgba(250,252,247,.92);color:#24302b;font:13.5px/1.5 "Segoe UI",Arial,sans-serif;padding:6px 10px;border-radius:8px;border:1px solid #a9b8a5;max-width:300px}',
    '.nb-help kbd,.nb-card kbd{font:700 12px "Segoe UI",Arial,sans-serif;border:1px solid #9aa898;border-bottom-width:2px;border-radius:4px;padding:0 4px;background:#fff}',
    '.nb-help button{font:600 12px "Segoe UI";border:0;background:none;color:#2f4f3f;cursor:pointer;padding:0 0 0 6px;text-decoration:underline}',
    '.nb-panel{position:absolute;z-index:3;left:50%;bottom:14px;transform:translateX(-50%);width:min(720px,66%);background:rgba(22,30,26,.9);color:#fff;border-radius:12px;padding:10px 16px 12px;box-shadow:0 6px 20px rgba(0,0,0,.4);display:none}',
    '.nb-who{font:700 12px "Segoe UI",Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#f3cf7a}',
    '.nb-es{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:27px;line-height:1.25;color:#fff}',
    '.nb-en{font-size:16px;line-height:1.4;color:#dfe6da;margin-top:3px}',
    '.nb-en.hint{color:#ffe08a;font-weight:600}',
    '.nb-en.good{color:#a8e6a1;font-weight:700}',
    '.nb-say{border:0;background:#f3cf7a;color:#2b1d10;border-radius:16px;height:32px;padding:0 12px;cursor:pointer;font:700 14px "Segoe UI",Arial,sans-serif;vertical-align:middle;margin:6px 8px 0 0}',
    '.nb-say:hover{background:#ffe3a0}',
    '.nb-choose{position:absolute;z-index:5;left:50%;top:50%;transform:translate(-50%,-55%);width:min(700px,90%);max-height:94%;overflow:auto;background:#f8faf4;border:2px solid #56705f;border-radius:10px;padding:14px 20px;box-shadow:0 10px 30px rgba(0,0,0,.45);display:none;text-align:center}',
    '.nb-choose .enl{margin:10px auto 4px;max-width:600px;font:500 18px "Segoe UI",sans-serif;color:#2c3a33;background:#eef3e8;border-left:4px solid #56705f;padding:8px 12px;text-align:left}',
    '.nb-choose .nxt{margin-top:10px;display:flex;gap:10px;justify-content:center}',
    '.nb-choose .nb-go{font:700 16px "Segoe UI";background:#2f6b45;color:#fff;border:0;border-radius:6px;padding:9px 20px;cursor:pointer}',
    '.nb-choose .k{font:700 12px "Segoe UI";letter-spacing:.14em;text-transform:uppercase;color:#8a3b22}',
    '.nb-choose .s{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:29px;line-height:1.35;color:#24302b;margin:8px 0 10px}',
    '.nb-choose .gap{display:inline-block;min-width:120px;border-bottom:3px solid #8a3b22;color:#9b8c70;font-style:italic;font-size:22px;padding:0 4px}',
    '.nb-choose .gap.on{background:#fff3c4;border-radius:4px 4px 0 0}',
    '.nb-choose .gap.ok{color:#1f6b3a;font-style:normal;font-size:29px;font-weight:bold;border-bottom-color:#2A9D5C}',
    '.nb-choose .row{margin:10px 0 4px;padding:8px 6px;border-top:1px solid #d3dccf}',
    '.nb-choose .row .lab{font:700 15px "Segoe UI",Arial,sans-serif;color:#5d6b63;margin-bottom:6px}',
    '.nb-choose .row .lab i{font-family:Garamond,Georgia,serif;font-size:20px;color:#24302b}',
    '.nb-choose .opts{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}',
    '.nb-choose .opts button{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:26px;min-width:140px;padding:5px 16px;border:2px solid #2f6f73;background:#fff;color:#1f4f52;border-radius:10px;cursor:pointer}',
    '.nb-choose .opts button:hover{background:#e6f2f1}',
    '.nb-choose .opts button.no{border-color:#b9a77f;color:#9b8c70;background:#f1ead8;cursor:default;text-decoration:line-through}',
    '.nb-choose .opts button.yes{border-color:#2A9D5C;background:#e3f5e8;color:#1f6b3a;font-weight:bold;cursor:default}',
    '.nb-choose .row.done .opts button:not(.yes){opacity:.35;cursor:default}',
    '.nb-choose .fb{min-height:22px;margin-top:6px;font:600 16px/1.4 "Segoe UI",Arial,sans-serif;color:#9b2c1c}',
    '.nb-choose .fb.hint{color:#6b4a00}',
    '.nb-choose .fb.good{color:#1f6b3a}',
    '.nb-info{font:700 15px "Segoe UI",Arial,sans-serif;border:2px solid #56705f;background:#fbfcf8;color:#24302b;border-radius:16px;padding:4px 14px;cursor:pointer;margin:10px 6px 0}',
    '.nb-info:hover{background:#e3ecdc}',
    '.nb-label{position:absolute;transform:translate(-50%,-100%);pointer-events:none;background:#fbfcf8;border:2px solid #2f6f73;color:#1f4f52;font:700 15px "Segoe UI",Arial,sans-serif;padding:1px 9px;border-radius:12px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.25)}',
    '.nb-label.done{border-color:#2A9D5C;color:#1f6b3a}',
    '.nb-label.next{background:#ffe9a8;border-color:#8a3b22;color:#5e2214}',
    '.nb-label.hover{transform:translate(-50%,-100%) scale(1.15);box-shadow:0 0 0 3px rgba(255,233,168,.7),0 3px 10px rgba(0,0,0,.35)}',
    '.nb-tip{position:absolute;z-index:4;transform:translate(14px,8px);pointer-events:none;background:rgba(22,30,26,.88);color:#fff;font:600 14px "Segoe UI",Arial,sans-serif;padding:3px 9px;border-radius:8px;white-space:nowrap;display:none}',
    '.nb-tip i{font-style:normal;color:#f3cf7a}',
    '.nb-cross{position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:rgba(255,255,255,.85);box-shadow:0 0 0 2px rgba(0,0,0,.35);pointer-events:none}',
    '.nb-flash{position:absolute;left:50%;top:58px;transform:translateX(-50%);z-index:4;background:#8a3b22;color:#fff;font:700 15px "Segoe UI",Arial,sans-serif;padding:6px 14px;border-radius:16px;display:none;pointer-events:none;max-width:80%;text-align:center}',
    '.nb-card{position:absolute;z-index:6;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(20,28,24,.55)}',
    '.nb-card .in{width:min(640px,88%);background:#f8faf4;border:2px solid #56705f;border-radius:10px;padding:18px 26px;box-shadow:0 10px 30px rgba(0,0,0,.45);max-height:92%;overflow:auto}',
    '.nb-card h3{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:32px;color:#2f4f3f;margin:0 0 4px}',
    '.nb-card p{font-size:16px;line-height:1.5;margin:8px 0}',
    '.nb-card .go{font:700 18px "Segoe UI",Arial,sans-serif;background:#2f4f3f;color:#fff;border:0;border-radius:999px;padding:10px 26px;cursor:pointer;margin-top:8px;box-shadow:0 0 0 3px #fff,0 0 0 5px #b8892e}',
    '.nb-card .go:hover{background:#1f3a2c}',
    '.nb-card .go.alt{background:#fff;color:#24302b;box-shadow:0 0 0 2px #56705f}',
    '.nb-card figure{margin:8px 0 4px;text-align:center}',
    '.nb-card figure img{max-width:100%;max-height:300px;border:6px solid #a07a35;box-shadow:0 4px 14px rgba(0,0,0,.35)}',
    '.nb-card figcaption{font-size:13.5px;color:#5d6b63;margin-top:4px;font-style:italic}',
    '.nb-sketch .in{width:min(760px,92%);padding:12px 24px;background:#fbf3dc;background-image:repeating-linear-gradient(transparent 0 26px,rgba(107,81,55,.18) 26px 27px);border:1px solid #c9b58a;box-shadow:0 12px 34px rgba(0,0,0,.5),inset 0 0 40px rgba(165,120,60,.18)}',
    '.nb-sketch h3{font-size:32px;color:#7a2e1c}',
    '.nb-sketch ol{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:18px;line-height:27px;margin:4px 0 6px;padding-left:28px;text-align:left}',
    '.nb-sketch .sub{font-family:Garamond,Georgia,serif;font-size:18px;font-style:italic;margin:0;color:#5e4a2e}','.nb-sketch p{margin:4px 0}',
    '.nb-hearts{position:absolute;pointer-events:none;font-size:26px;color:#e0436b;animation:nbheart 1.6s ease-out forwards;z-index:4}',
    '@keyframes nbheart{0%{transform:translate(-50%,0) scale(.6);opacity:1}100%{transform:translate(-50%,-90px) scale(1.25);opacity:0}}',
    '.nb-conf{position:absolute;top:-16px;width:9px;height:14px;z-index:8;pointer-events:none;border-radius:2px}',
    '.nb-arrow{position:absolute;z-index:3;width:0;height:0;pointer-events:none;display:none}',
    '.nb-arrow span{position:absolute;left:-26px;top:-26px;width:52px;height:52px;border-radius:50%;background:rgba(138,59,34,.92);color:#fff;font:700 30px/52px "Segoe UI",Arial,sans-serif;text-align:center;box-shadow:0 0 0 3px #fbfcf8,0 4px 12px rgba(0,0,0,.4);animation:nbpulse 1.2s ease-in-out infinite}',
    '.nb-arrow b{position:absolute;left:-50px;top:30px;width:100px;text-align:center;font:700 14px "Segoe UI",Arial,sans-serif;color:#fff;text-shadow:0 1px 3px #000}',
    '@keyframes nbpulse{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}',
    '.nb-verb{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:7;width:min(720px,92%);max-height:94%;overflow:auto;background:#fbf3dc;background-image:repeating-linear-gradient(transparent 0 33px,rgba(107,81,55,.16) 33px 34px);border:1px solid #c9b58a;border-radius:8px;padding:12px 20px 14px;box-shadow:0 12px 34px rgba(0,0,0,.5),inset 0 0 40px rgba(165,120,60,.18);display:none}',
    '.nb-verb h4{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:28px;color:#7a2e1c;margin:0 0 6px}',
    '.nb-verb table{border-collapse:collapse;width:100%;font-size:19px}',
    '.nb-verb th{font:700 17px "Segoe UI",Arial,sans-serif;color:#7a2e1c;text-align:left;padding:4px 8px;border-bottom:2px solid rgba(107,81,55,.45)}',
    '.nb-verb td{padding:4px 8px;border-bottom:1px solid rgba(107,81,55,.25)}',
    '.nb-verb td.p{color:#6b5d4a;font-size:16px;width:30%}',
    '.nb-verb td.f{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:24px;color:#3b2a1a}',
    '.nb-verb .n{font-size:16px;color:#3b2a1a;margin:10px 0 4px}',
    '.nb-verb .rule{font:600 16px/1.45 "Segoe UI",Arial,sans-serif;color:#2f4f3f;margin:10px 0 4px;background:rgba(255,255,255,.6);border-left:4px solid #2f6f73;padding:6px 10px}',
    '.nb-verb button{font:700 15px "Segoe UI",Arial,sans-serif;background:#7a2e1c;color:#fff;border:0;border-radius:999px;padding:7px 22px;cursor:pointer;margin-top:6px}',
    '.nb-next{position:absolute;z-index:4;left:50%;bottom:16px;transform:translateX(-50%);font:700 18px "Segoe UI",Arial,sans-serif;background:#2f4f3f;color:#fff;border:0;border-radius:999px;padding:10px 26px;cursor:pointer;box-shadow:0 0 0 3px #fff,0 0 0 5px #b8892e;display:none}',
    '.nb-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#f2f5ee;font-size:18px;text-align:center;padding:20px}',
    '.nb:fullscreen{display:flex;flex-direction:column;width:100vw;height:100vh;margin:0;border:0;border-radius:0}',
    '.nb:fullscreen .nb-stage{flex:1}'
  ].join('\n');
  function addCSS() { if (document.getElementById('nb-css')) return; var s = document.createElement('style'); s.id = 'nb-css'; s.textContent = CSS; document.head.appendChild(s); }
  function h(tag, cls, html, p) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (p) p.appendChild(e); return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rnd(i, k) { var v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }
  function fast() { return !!window.NB_FAST; }

  /* ------------------------------------------------------------------ sounds */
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
  function soft() { tone(330, 0, .35, 'triangle', .09); tone(294, .16, .45, 'triangle', .08); }
  function whoosh() {                                                                     // the fog bank lifting: a soft rising air sound
    var a = ctx(); if (!a) return; var n = a.sampleRate * 2.2, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1);
    var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t0 = a.currentTime; s.buffer = b;
    f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(300, t0); f.frequency.exponentialRampToValueAtTime(1800, t0 + 2);
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.12, t0 + .5); g.gain.exponentialRampToValueAtTime(.0001, t0 + 2.1);
    s.connect(f); f.connect(g); g.connect(MASTER); s.start(t0); s.stop(t0 + 2.2);
  }
  function loopSound(url) {                                                               // a gapless loop (rain, waterfall) with its own volume
    var o = { gain: null, want: 0, url: url };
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
  function rockGeo(seed, detail) {                                                         // a lumpy stone: an icosahedron pushed in and out
    var g = new THREE.IcosahedronGeometry(1, detail == null ? 2 : detail), p = g.attributes.position, v = new THREE.Vector3();
    for (var i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); var n = .78 + .3 * rnd(Math.round(v.x * 7 + v.y * 13 + v.z * 17) + seed * 31, seed); v.multiplyScalar(n); p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); return g;
  }
  var GB;

  /* ------------------------------------------------------------------ Martina, the course cat, in 3D (copied from quienfue.js
     and adapted: on this path she naps on a flat rock at the start, wakes when you walk away or click her, then follows you
     along the path; a click makes her purr; she hops and the confetti flies at the end of each round). */
  var CAT_SCALE = .46, CAT_CLIP_SPEED = .242, CAT_WALK = .22, CAT_RUN = 1.9;
  function Cat(url) {
    var self = this, root = this.root = new THREE.Group();
    this.J = { head: new THREE.Object3D() }; this.J.head.position.set(0, .3, .12); root.add(this.J.head);
    var hit = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ visible: false }));
    hit.scale.set(.22, .22, .3); hit.position.set(0, .18, 0); hit.userData.hit = { kind: 'cat' }; root.add(hit); this.meshes = [hit];
    this.goal = 'sleep'; this.walk = 0; this.speed = CAT_WALK; this.purrUntil = 0; this.lookW = 0; this.jumpT = null; this.cur = null; this.asleep = true; this.act = null;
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
    var g = this.goal;
    if (this.jumpT != null) return 'jump';
    if (g === 'celebrate') return 'celebrate';
    if (g === 'sleep') return 'sleep';
    if (g === 'sit') return 'sit';
    return this.walk > .5 ? 'walk' : 'idle';
  };
  Cat.prototype.apply = function (t, cam, dt) {
    var r = this.root;
    if (!this.ready) return;
    var name = this.clipFor(), A = this.acts, a = A[name];
    if (!a) return;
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
  Cat.prototype.faceTo = function (x, z, dt, rate) {
    var r = this.root, want = Math.atan2(x - r.position.x, z - r.position.z), d = want - r.rotation.y;
    while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
    r.rotation.y += d * Math.min(1, dt * (rate || 6)); return Math.abs(d);
  };
  Cat.prototype.wake = function (G, t) {                                                   // off her rock and onto the path
    if (!this.asleep) return; this.asleep = false;
    var r = this.root.position, to = G.catTarget();
    var dx = to.x - r.x, dz = to.z - r.z, d = Math.hypot(dx, dz) || 1, land = new THREE.Vector3(r.x + dx / d * .7, 0, r.z + dz / d * .7);
    this.act = { k: 'jump', to: land, t0: t, from: r.clone() };
  };
  Cat.prototype.update = function (dt, t, G) {
    var r = this.root, cam = G.cam, pl = G.pos; this.jumpT = null;
    if (this.party) {
      var e = t - this.party; this.faceTo(pl.x, pl.z, dt, 8); this.goal = e < 2.4 ? 'celebrate' : 'sit'; this.look = e >= 2.4; this.walk = 0;
      if (e > 5) this.party = 0;
      this.apply(t, cam, dt); return;
    }
    var a = this.act;
    if (a && a.k === 'jump') {                                                                // crouch, arc, land (from quienfue.js)
      var e2 = t - a.t0, D = .6, to = a.to;
      this.jumpT = e2 < .4 ? e2 / .4 * 10 / 30 : e2 < .4 + D ? (11 + (e2 - .4) / D * 16) / 30 : Math.min(38, 27 + (e2 - .4 - D) / .3 * 11) / 30;
      if (e2 < .4) { this.goal = 'crouch'; this.faceTo(to.x, to.z, dt, 10); }
      else if (e2 < .4 + D) { var u = (e2 - .4) / D, top = Math.max(a.from.y, to.y) + .28;
        r.position.x = a.from.x + (to.x - a.from.x) * u; r.position.z = a.from.z + (to.z - a.from.z) * u;
        r.position.y = (1 - u) * (1 - u) * a.from.y + 2 * u * (1 - u) * (top * 2 - (a.from.y + to.y) / 2) + u * u * to.y; }
      else if (e2 < .4 + D + .3) { r.position.copy(to); this.goal = 'crouch'; }
      else this.act = null;
      this.apply(t, cam, dt); return;
    }
    if (this.petUntil && t < this.petUntil) { this.walk = 0; this.faceTo(pl.x, pl.z, dt, 4); this.goal = 'sit'; this.look = true; this.apply(t, cam, dt); return; }
    if (this.asleep) {
      this.goal = 'sleep'; this.look = false; this.walk = 0;
      if (G.started && Math.hypot(pl.x - r.position.x, pl.z - r.position.z) > 5.5) this.wake(G, t);
      this.apply(t, cam, dt); return;
    }
    // follow: a spot just behind you on the path
    var tg = G.catTarget(), dx = tg.x - r.position.x, dz = tg.z - r.position.z, dist = Math.hypot(dx, dz);
    var toMe = Math.hypot(pl.x - r.position.x, pl.z - r.position.z);
    if (dist > 22 && !G.onScreen3(r.position)) { r.position.set(tg.x, 0, tg.z); dist = 0; }   // far behind and out of sight: she catches up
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

  /* ------------------------------------------------------------------ people (seated only, Rocketbox) */
  var MIXERS = [];
  function Person(gltf, p) {
    var m = this.model = gltf.scene; this.p = p; this.root = new THREE.Group(); this.root.add(m);
    m.traverse(function (x) { if (x.isMesh) { x.castShadow = false; x.receiveShadow = false; x.frustumCulled = false; } });
    this.mixer = new THREE.AnimationMixer(m); MIXERS.push(this.mixer);
    var clips = {}; gltf.animations.forEach(function (c) { clips[c.name] = c; }); this.clips = clips;
    var self = this; this.bones = {};
    m.traverse(function (b) { if (!b.isBone && !/Bip0/.test(b.name)) return; var n = b.name; if (/[ _]Pelvis$/.test(n)) self.bones.pelvis = b; else if (/[ _]Head$/.test(n)) self.bones.head = b; });
    this.idle = this.mixer.clipAction(clips.sit_idle); this.talk = clips.sit_talk ? this.mixer.clipAction(clips.sit_talk) : null;
    this.idle.play(); this.idle.time = Math.random() * 3; this.cur = this.idle;
  }
  Person.prototype.speak = function (on) {
    var to = on && this.talk ? this.talk : this.idle; if (to === this.cur) return;
    to.reset(); to.enabled = true; to.setEffectiveWeight(1); to.play(); this.cur.crossFadeTo(to, .4, false); this.cur = to;
  };

  /* ------------------------------------------------------------------ the game */
  function Game(root, cfgPath, base) {
    if (/[?&]nbdebug/.test(location.search)) window.__nb = this;                              // test hook for checking the game in a browser
    this.rootEl = root; this.cfgPath = cfgPath; this.base = base; this.key = 'niebla:' + cfgPath;
    this.keys = {}; this.yaw = 0; this.pitch = -.05; this.pos = null; this.people = {}; this.banks = []; this.tweens = [];
    this.build();
  }
  var G = Game.prototype;

  G.build = function () {
    var self = this, box = this.box = h('div', 'nb', null, this.rootEl);
    var head = h('div', 'nb-head', null, box);
    this.titleEl = h('div', 'nb-title', 'El sendero en la niebla<small>Loading…</small>', head);
    var btns = h('div', 'nb-btns', null, head);
    var mu = this.muteBtn = h('button', 'nb-hb', muted ? '🔇 Sound off' : '🔊 Sound on', btns); mu.type = 'button';
    mu.onclick = function () { self.setMuted(!muted); self.stage.focus({ preventScroll: true }); };
    if (document.fullscreenEnabled && box.requestFullscreen) { var fs = h('button', 'nb-hb', '⛶ Full screen', btns); fs.type = 'button'; fs.onclick = function () { if (document.fullscreenElement) document.exitFullscreen(); else box.requestFullscreen().catch(function () {}); }; }
    var so = h('button', 'nb-hb', '↻ Start over', btns); so.type = 'button'; so.onclick = function () { self.confirmRestart(); };
    this.stage = h('div', 'nb-stage', null, box); this.stage.tabIndex = 0; this.stage.setAttribute('aria-label', 'A mountain path in the fog. Use W A S D or the arrow keys to walk.');
    this.loadEl = h('div', 'nb-load', 'The fog is rolling in…', this.stage);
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

  /* ---------- the path: its centre line wiggles gently from side to side */
  G.pathX = function (z) { var A = this.cfg.scene.pathWiggle; return Math.sin(z * .075) * A + Math.sin(z * .021 + 1.3) * A * .6; };
  G.groundY = function (x, z) {                                                         // flat along the path, hills rising to the sides
    var sc = this.cfg.scene, off = Math.abs(x - this.pathX(z)) - sc.halfWidth - 1.2;
    var y = off > 0 ? Math.pow(off, 1.35) * .32 + (Math.sin(x * .31) + Math.cos(z * .27)) * Math.min(off, 4) * .12 : 0;
    if (z < sc.edgeZ + 1) y = Math.min(y, 0);
    return y;
  };

  /* ---------- the world */
  G.start3d = function () {
    var self = this, sc = this.cfg.scene;
    GB = new THREE.BoxGeometry(1, 1, 1);
    var r = this.r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    this.stage.insertBefore(r.domElement, this.stage.firstChild);
    var S = this.scene = new THREE.Scene();
    this.fogCol = new THREE.Color(sc.dayFog); S.background = this.fogCol.clone(); S.fog = new THREE.FogExp2(this.fogCol.clone(), sc.fogR1[0]); this.fogWant = sc.fogR1[0];
    this.cam = new THREE.PerspectiveCamera(62, 16 / 9, .05, 400); S.add(this.cam);
    this.sizeStage(); window.addEventListener('resize', function () { self.sizeStage(); }); document.addEventListener('fullscreenchange', function () { setTimeout(function () { self.sizeStage(); }, 60); });
    this.hemi = new THREE.HemisphereLight('#e4ece6', '#4a5a3a', 1.7); S.add(this.hemi);
    this.sun = new THREE.DirectionalLight('#f4f1e8', 1.0); this.sun.position.set(20, 40, 10); S.add(this.sun);
    var TL = this.TL = new THREE.TextureLoader(), T = DIR + 'lib/sendero/';
    function tex(f, rx, ry, srgb) { var t = TL.load(T + f); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); if (srgb !== false) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
    this.tex = tex;
    // ground: one big sheet, hills to the sides
    var z0 = sc.startZ + 30, z1 = sc.edgeZ, W = 140, L = z0 - z1, gg = new THREE.PlaneGeometry(W, L, 140, Math.round(L)); gg.rotateX(-Math.PI / 2); gg.translate(0, 0, (z0 + z1) / 2);
    var gp = gg.attributes.position; for (var i = 0; i < gp.count; i++) { var gx = gp.getX(i), gz = gp.getZ(i); gp.setY(i, this.groundY(gx, gz)); } gg.computeVertexNormals();
    var ground = new THREE.Mesh(gg, new THREE.MeshStandardMaterial({ map: tex('leafy_grass_diff_1k.jpg', W / 4, L / 4), color: '#9fb38f', roughness: .95 })); S.add(ground);
    // the path: a ribbon of muddy earth and leaves along the centre line
    var pts = [], uvs = [], idx = [], n = 0, HW = 1.25;
    for (var z = z0 - 2; z >= sc.edgeZ - .2; z -= .5) { var px = this.pathX(z); pts.push(px - HW, .025, z, px + HW, .025, z); uvs.push(0, (z0 - z) / 2.5, 1, (z0 - z) / 2.5); if (n) idx.push(2 * n - 2, 2 * n - 1, 2 * n, 2 * n - 1, 2 * n + 1, 2 * n); n++; }
    var pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); pg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); pg.setIndex(idx); pg.computeVertexNormals();
    S.add(new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ map: tex('brown_mud_leaves_01_diff_1k.jpg', 1, 1), color: '#c8b79e', roughness: 1 })));
    this.rockMat = new THREE.MeshStandardMaterial({ map: tex('mossy_rock_diff_1k.jpg', 1.5, 1.5), normalMap: tex('mossy_rock_nor_gl_1k.jpg', 1.5, 1.5, false), roughness: .95, color: '#b9c2b2' });
    this.stream(S); this.bridge(S); this.forest(S); this.gorge(S); this.mist(S); this.lookout(S);
    // overlays
    h('div', 'nb-cross', null, this.stage);
    this.objEl = h('div', 'nb-obj', '', this.stage); this.progEl = h('div', 'nb-prog', '', this.stage);
    this.helpEl = h('div', 'nb-help', '', this.stage); this.showHelp(true);
    this.panel = h('div', 'nb-panel', null, this.stage); this.chooseEl = h('div', 'nb-choose', null, this.stage);
    this.tip = h('div', 'nb-tip', '', this.stage); this.flashEl = h('div', 'nb-flash', '', this.stage);
    this.arrowEl = h('div', 'nb-arrow', '<span>➜</span><b></b>', this.stage);
    this.nextBtn = h('button', 'nb-next', 'Start Ronda 2 ▶', this.stage); this.nextBtn.type = 'button'; this.nextBtn.onclick = function () { self.nextBtn.style.display = 'none'; self.startRound2(); };
    this.labelLayer = h('div', '', null, this.stage); this.labelLayer.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:1';
    this.ray = new THREE.Raycaster(); this.mouse = null;
    this.hits = [];
    // Martina asleep on a flat rock beside the start of the path
    var cx = this.pathX(sc.startZ - 2) + 2.1, cz = sc.startZ - 2;
    M(rockGeo(3, 1), this.rockMat, .55, .22, .5, cx, .12, cz, 0, .4, 0, S);
    var mc = this.cat3d = new Cat(DIR + 'lib/martina/martina-blender.glb'); mc.root.position.set(cx, .3, cz); mc.root.rotation.y = -1.2; S.add(mc.root);
    this.hits = this.hits.concat(mc.meshes);
    this.controls();
    this.rain = loopSound(DIR + this.cfg.sounds.rain); this.falls = loopSound(DIR + this.cfg.sounds.falls);
    this.pos = new THREE.Vector3(this.pathX(sc.startZ), EYE, sc.startZ); this.yaw = 0; this.pitch = -.05;
    var last = null; this.onScreen = true;
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { self.onScreen = es[0].isIntersecting; }).observe(this.stage);
    function loop(t) { if (last == null) last = t; var dt = Math.min(.05, (t - last) / 1000); last = t; if (self.onScreen) self.frame(dt, t / 1000); requestAnimationFrame(loop); }
    requestAnimationFrame(loop);
  };
  G.waterTex = function (w, hh, streaks, alpha) {                                          // white water streaks on a transparent ground
    var t = canvasTex(w, hh, function (c) {
      c.clearRect(0, 0, w, hh);
      for (var i = 0; i < streaks; i++) { var x = rnd(i, 1) * w, ww = 1 + rnd(i, 2) * 5, y = rnd(i, 3) * hh, l = 20 + rnd(i, 4) * hh * .5, a = alpha * (.3 + rnd(i, 5) * .7);
        var g = c.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(240,248,250,' + a + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g; c.fillRect(x, y, ww, l); if (y + l > hh) c.fillRect(x, y - hh, ww, l); }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  };
  G.stream = function (S) {                                                                // a stream crossing the path near the start
    var z = this.cfg.scene.bridgeZ, t = canvasTex(256, 256, function (c, w, hh) {
      c.fillStyle = '#4f6a6c'; c.fillRect(0, 0, w, hh);
      for (var i = 0; i < 160; i++) { c.strokeStyle = 'rgba(220,235,235,' + (.08 + rnd(i, 7) * .2) + ')'; c.lineWidth = 1 + rnd(i, 8) * 2; var y = rnd(i, 9) * hh, x = rnd(i, 10) * w; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 15, y + 3, x + 30 + rnd(i, 11) * 30, y); c.stroke(); }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(20, 1);
    var m = new THREE.MeshStandardMaterial({ map: t, roughness: .2, metalness: .1, color: '#cfe0e0' });
    var w = M(new THREE.PlaneGeometry(140, 2.6), m, 1, 1, 1, 0, .06, z, -Math.PI / 2, 0, 0, S);
    this.streamTex = t;
    for (var i = 0; i < 26; i++) { var x = (rnd(i, 21) - .5) * 60; if (Math.abs(x - this.pathX(z)) < 2) continue; M(rockGeo(i + 40, 1), this.rockMat, .3 + rnd(i, 22) * .4, .2 + rnd(i, 23) * .2, .3 + rnd(i, 24) * .3, x, .05, z + (rnd(i, 25) > .5 ? 1.35 : -1.35), 0, rnd(i, 26) * 6, 0, S); }
  };
  G.bridge = function (S) {                                                                // a small wooden footbridge over the stream
    var z = this.cfg.scene.bridgeZ, x = this.pathX(z), g = new THREE.Group(); g.position.set(x, 0, z); S.add(g);
    var plank = new THREE.MeshStandardMaterial({ map: this.tex('weathered_planks_diff_1k.jpg', 1, 1.6), color: '#b59a7a', roughness: .9 }), dark = mat('#4a3424', .9);
    M(GB, plank, 2.4, .1, 4.2, 0, .14, 0, 0, 0, 0, g);
    [-1.15, 1.15].forEach(function (sx) {
      M(GB, dark, .1, .1, 4.2, sx, .95, 0, 0, 0, 0, g);
      for (var k = -2; k <= 2; k++) M(GB, dark, .1, .9, .1, sx, .55, k * 1.0, 0, 0, 0, g);
      M(GB, dark, .2, .18, 4.4, sx * .9, .05, 0, 0, 0, 0, g);
    });
  };
  G.forest = function (S) {                                                                // cloud forest: trees with round crowns, rocks, ferns
    var sc = this.cfg.scene, self = this, tr = [], cr = [], fr = [], dm = new THREE.Object3D();
    for (var i = 0; i < TREES; i++) {
      var z = sc.startZ + 25 - rnd(i, 1) * (sc.startZ + 25 - sc.edgeZ + 2), side = rnd(i, 2) > .5 ? 1 : -1, off = sc.halfWidth + 1.8 + Math.pow(rnd(i, 3), 1.4) * 40;
      var x = this.pathX(z) + side * off, y = this.groundY(x, z), hgt = 4 + rnd(i, 4) * 7;
      tr.push([x, y, z, hgt]);
      for (var k = 0; k < 3; k++) cr.push([x + (rnd(i, 10 + k) - .5) * 2.2, y + hgt * (.75 + k * .14), z + (rnd(i, 20 + k) - .5) * 2.2, 1.4 + rnd(i, 30 + k) * 1.6]);
    }
    for (i = 0; i < 90; i++) {                                                             // ferns and shrubs near the path
      var fz = sc.startZ + 10 - rnd(i, 41) * (sc.startZ + 10 - sc.edgeZ), fs = rnd(i, 42) > .5 ? 1 : -1, fx = this.pathX(fz) + fs * (1.6 + rnd(i, 43) * 6);
      fr.push([fx, this.groundY(fx, fz), fz, .4 + rnd(i, 44) * .6]);
    }
    var trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(.12, .22, 1, 7), mat('#4a3a2c', .95), tr.length);
    tr.forEach(function (q, j) { dm.position.set(q[0], q[1] + q[3] / 2, q[2]); dm.scale.set(1, q[3], 1); dm.rotation.set(0, 0, 0); dm.updateMatrix(); trunk.setMatrixAt(j, dm.matrix); }); S.add(trunk);
    var crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), mat('#3f5a3a', .95, { flatShading: true }), cr.length);
    cr.forEach(function (q, j) { dm.position.set(q[0], q[1], q[2]); dm.scale.set(q[3], q[3] * .8, q[3]); dm.rotation.set(j, j * 2, 0); dm.updateMatrix(); crown.setMatrixAt(j, dm.matrix); crown.setColorAt(j, new THREE.Color().setHSL(.27 + rnd(j, 5) * .06, .3, .2 + rnd(j, 6) * .1)); }); S.add(crown);
    var fern = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 6), mat('#4d6b3c', .95, { flatShading: true }), fr.length);
    fr.forEach(function (q, j) { dm.position.set(q[0], q[1] + q[3] * .55, q[2]); dm.scale.set(q[3] * .7, q[3] * 1.1, q[3] * .7); dm.rotation.set(0, j, 0); dm.updateMatrix(); fern.setMatrixAt(j, dm.matrix); }); S.add(fern);
    var rk = new THREE.InstancedMesh(rockGeo(7, 1), this.rockMat, ROCKS);
    for (i = 0; i < ROCKS; i++) { var rz = sc.startZ + 15 - rnd(i, 51) * (sc.startZ + 15 - sc.edgeZ), rs = rnd(i, 52) > .5 ? 1 : -1, rx = this.pathX(rz) + rs * (2.2 + rnd(i, 53) * 14), sz = .3 + rnd(i, 54) * 1.1;
      dm.position.set(rx, this.groundY(rx, rz) + sz * .2, rz); dm.scale.set(sz, sz * .65, sz * (.8 + rnd(i, 55) * .5)); dm.rotation.set(0, rnd(i, 56) * 6, 0); dm.updateMatrix(); rk.setMatrixAt(i, dm.matrix); }
    S.add(rk);
  };
  G.gorge = function (S) {                                                                 // the cliffs and the Salto del Tequendama at the end of the path
    var sc = this.cfg.scene, fz = sc.fallsZ, ez = sc.edgeZ, rock = new THREE.MeshStandardMaterial({ map: this.tex('rock_face_diff_1k.jpg', 6, 8), color: '#e4ddcc', emissive: '#2c2b26', roughness: 1 });
    var cx = this.pathX(ez);
    this.fallX = cx;
    // the far wall (the waterfall comes over its top), the side walls, the near edge going down, a dark pool far below
    M(new THREE.PlaneGeometry(90, 90), rock, 1, 1, 1, cx, FALL_TOP - 45, fz - .4, 0, 0, 0, S);
    var sideL = M(new THREE.PlaneGeometry(ez - fz + 4, 90), rock, 1, 1, 1, cx - 24, FALL_TOP - 45, (fz + ez) / 2, 0, Math.PI / 2 - .25, 0, S);
    var sideR = M(new THREE.PlaneGeometry(ez - fz + 4, 90), rock, 1, 1, 1, cx + 24, FALL_TOP - 45, (fz + ez) / 2, 0, -Math.PI / 2 + .25, 0, S);
    M(new THREE.PlaneGeometry(140, 90), rock, 1, 1, 1, 0, -45, ez, 0, Math.PI, 0, S);
    M(new THREE.PlaneGeometry(60, 30), mat('#2c3a36', .4), 1, 1, 1, cx, FALL_BOTTOM + 2, (fz + ez) / 2, -Math.PI / 2, 0, 0, S);
    // high ground beyond the far wall, with the river running to the edge
    var top = M(new THREE.PlaneGeometry(140, 60), new THREE.MeshStandardMaterial({ map: this.tex('leafy_grass_diff_1k.jpg', 30, 12), color: '#8fa382', roughness: 1 }), 1, 1, 1, 0, FALL_TOP, fz - 30, -Math.PI / 2, 0, 0, S);
    var rt = this.waterTex(128, 256, 70, .55); rt.repeat.set(2, 3);
    this.riverTex = rt;
    M(new THREE.PlaneGeometry(FALL_W, 60), new THREE.MeshStandardMaterial({ color: '#7d9493', roughness: .3 }), 1, 1, 1, cx, FALL_TOP + .05, fz - 30, -Math.PI / 2, 0, 0, S);
    M(new THREE.PlaneGeometry(FALL_W, 60), new THREE.MeshBasicMaterial({ map: rt, transparent: true, depthWrite: false }), 1, 1, 1, cx, FALL_TOP + .1, fz - 30, -Math.PI / 2, 0, 0, S);
    // the falling water: a grey-blue sheet and two layers of white streaks that scroll down at different speeds
    var hgt = FALL_TOP - FALL_BOTTOM;
    M(new THREE.PlaneGeometry(FALL_W * .9, hgt), new THREE.MeshStandardMaterial({ color: '#a9b9bb', roughness: .5 }), 1, 1, 1, cx, (FALL_TOP + FALL_BOTTOM) / 2, fz, 0, 0, 0, S);
    this.fallTex = [this.waterTex(128, 512, 160, .9), this.waterTex(128, 512, 120, .7)];
    this.fallTex[0].repeat.set(2, 4); this.fallTex[1].repeat.set(3, 3);
    var self = this;
    this.fallTex.forEach(function (t, k) { M(new THREE.PlaneGeometry(FALL_W * (1 - k * .08), hgt), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, color: '#f4fafa' }), 1, 1, 1, cx, (FALL_TOP + FALL_BOTTOM) / 2, fz + .3 + k * .3, 0, 0, 0, S); });
    // spray: puffs rising from the bottom and a lip of foam at the top
    this.spray = [];
    var puff = this.puffTex();
    for (var i = 0; i < 70; i++) {
      var sm = new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: .5, color: '#f2f6f6' }), sp = new THREE.Sprite(sm);
      sp.userData = { ph: rnd(i, 61), sp: .5 + rnd(i, 62) * .8, x: (rnd(i, 63) - .5) * FALL_W * 2.2, z: fz + 2 + rnd(i, 64) * 14 };
      S.add(sp); this.spray.push(sp);
    }
    for (i = 0; i < 14; i++) { var lip = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: .55 })); lip.position.set(cx + (i / 13 - .5) * FALL_W, FALL_TOP + .4, fz + .6); lip.scale.setScalar(2.2); S.add(lip); }
    this.fallSpot = new THREE.Vector3(cx, (FALL_TOP + FALL_BOTTOM) / 2, fz);
  };
  G.lookout = function (S) {                                                               // a wooden railing at the edge, a bench-rock for Andrés
    var sc = this.cfg.scene, z = sc.edgeZ + .5, x = this.pathX(z), dark = mat('#4a3424', .9), g = new THREE.Group(); g.position.set(x, 0, z); S.add(g);
    M(GB, dark, 9, .1, .1, 0, 1.0, 0, 0, 0, 0, g); M(GB, dark, 9, .1, .1, 0, .55, 0, 0, 0, 0, g);
    for (var k = -4; k <= 4; k += 1) M(GB, dark, .12, 1.1, .12, k, .55, 0, 0, 0, 0, g);
  };
  G.puffTex = function () {
    if (this._puff) return this._puff;
    return (this._puff = canvasTex(128, 128, function (c, w) { var g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.45, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }));
  };
  G.mist = function (S) {                                                                  // loose mist drifting along the path
    var sc = this.cfg.scene, puff = this.puffTex(); this.mists = [];
    for (var i = 0; i < MIST_SPRITES; i++) {
      var z = sc.startZ + 8 - rnd(i, 71) * (sc.startZ + 8 - sc.edgeZ), x = this.pathX(z) + (rnd(i, 72) - .5) * 26;
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: .3, color: '#e9eeec' }));
      var s = 4 + rnd(i, 73) * 6; sp.scale.set(s * 1.6, s, 1); sp.position.set(x, .8 + rnd(i, 74) * 3, z); sp.userData = { x: x, v: .2 + rnd(i, 75) * .4, ph: rnd(i, 76) * 6, base: .18 + rnd(i, 77) * .22 };
      S.add(sp); this.mists.push(sp);
    }
  };
  // a fog bank across the path: a thick wall of puffs you cannot walk through; it lifts (rises, spreads, fades) when its stop is solved
  G.makeBank = function (z) {
    var S = this.scene, g = new THREE.Group(), puff = this.puffTex(), px = this.pathX(z);
    g.position.set(px, 0, z); S.add(g);
    for (var i = 0; i < BANK_SPRITES; i++) {
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: .9, color: '#f1f4f2' }));
      var s = 2.4 + rnd(i + z * 3, 81) * 2.6; sp.scale.set(s * 1.3, s, 1); sp.position.set((rnd(i + z, 82) - .5) * 14, .4 + rnd(i + z, 83) * 4.2, (rnd(i + z, 84) - .5) * 2.4);
      g.add(sp);
    }
    var b = { z: z, g: g, open: false, k: 0 }; this.banks.push(b); return b;
  };
  G.liftBank = function (b, now) {
    if (!b || b.open) return; b.open = true;
    if (now) { this.scene.remove(b.g); return; }
    var self = this, T = 0, D = fast() ? .01 : 2.6; whoosh();
    this.tweens.push(function (dt) {
      T += dt; var u = Math.min(1, T / D);
      b.g.children.forEach(function (sp, i) { sp.material.opacity = .9 * (1 - u); sp.position.y += dt * (1.2 + (i % 5) * .3); sp.scale.multiplyScalar(1 + dt * .25); });
      if (u >= 1) self.scene.remove(b.g);
      return u < 1;
    });
  };
  G.clearBanks = function () { var S = this.scene; this.banks.forEach(function (b) { S.remove(b.g); }); this.banks = []; };

  /* ---------- loading the people */
  G.loadAll = function () {
    var self = this, L = new THREE.GLTFLoader(), cfg = this.cfg;
    function glb(url) { return new Promise(function (ok, no) { L.load(url, ok, undefined, no); }); }
    Promise.all(cfg.characters.map(function (c) { return glb(DIR + 'lib/people/' + c.model + '.glb'); })).then(function (res) {
      cfg.characters.forEach(function (c, i) { self.seat(c, res[i]); });
      self.loadEl.remove();
      self.restore();
      self.ready = true; window.NB_READY = true;
    }).catch(function (e) { self.loadEl.textContent = 'The game could not load the people.'; if (window.console) console.error(e); });
  };
  G.cfgChar = function (id) { for (var i = 0; i < this.cfg.characters.length; i++) if (this.cfg.characters[i].id === id) return this.cfg.characters[i]; return null; };
  G.stopIndex = function (id) { var s = this.cfg.round1.stops; for (var i = 0; i < s.length; i++) if (s[i].who === id) return i; return -1; };
  // where each person sits: on a rock at the side of the path next to their stop, facing the path (toward someone walking up)
  G.seatSpot = function (id, lookout) {
    var sc = this.cfg.scene, i = this.stopIndex(id);
    if (lookout) { var lz = sc.edgeZ + 3.2, lx = this.pathX(lz) - 3.2; return { x: lx, z: lz, ry: Math.atan2(this.pathX(lz) - lx, 2) }; }
    var z = sc.stopZ[i], side = sc.sides[i], x = this.pathX(z) + side * sc.seatOffset;
    var face = this.pathX(z + 1.5) - x, ry = Math.atan2(face, 1.5);                          // they face the path and a little toward the start
    return { x: x, z: z, ry: ry };
  };
  G.seat = function (c, gltf) {
    var S = this.scene, per = new Person(gltf, c);
    per.mixer.update(0); per.root.updateMatrixWorld(true);
    var hip = per.bones.pelvis.getWorldPosition(new THREE.Vector3());
    var g = new THREE.Group(); S.add(g);
    per.root.position.set(-hip.x, 0, -hip.z); g.add(per.root);
    // the rock they sit on: its top just under the hips
    var seatH = Math.max(.3, hip.y - .1), rk = M(rockGeo(this.stopIndex(c.id) + 11, 2), this.rockMat, .42, seatH, .38, 0, 0, -.08, 0, .3, 0, g);
    // a glowing ring on the ground shows who to talk to next
    var ring = M(new THREE.TorusGeometry(.75, .045, 8, 48), new THREE.MeshBasicMaterial({ color: '#ffd36a', fog: false, transparent: true, opacity: .85 }), 1, 1, 1, 0, .06, .1, Math.PI / 2, 0, 0, g); ring.visible = false;
    var beam = M(new THREE.CylinderGeometry(.05, .05, 1, 8), new THREE.MeshBasicMaterial({ color: '#ffd36a', fog: false, transparent: true, opacity: .35 }), 1, 6, 1, 0, 3.4, 0, 0, 0, 0, g); beam.visible = false;
    var hit = new THREE.Mesh(new THREE.BoxGeometry(.75, 1.5, .8), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(0, .75, .05); g.add(hit);
    hit.userData.hit = { kind: 'person', id: c.id }; this.hits.push(hit);
    per.group = g; per.ring = ring; per.beam = beam;
    per.label = h('div', 'nb-label', esc(c.label), this.labelLayer);
    per.mats = []; per.model.traverse(function (x) { if (x.isMesh) [].concat(x.material).forEach(function (mm) { if (mm.emissive && per.mats.indexOf(mm) < 0) per.mats.push(mm); }); });
    this.people[c.id] = per;
    this.placePerson(c.id, false);
  };
  G.placePerson = function (id, lookout) {
    var per = this.people[id], sp = this.seatSpot(id, lookout); per.group.position.set(sp.x, 0, sp.z); per.group.rotation.y = sp.ry; per.atLookout = !!lookout;
  };

  /* ---------- controls */
  G.controls = function () {
    var self = this, cv = this.r.domElement, st = this.stage;
    var KEYS = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'tl', ArrowLeft: 'tl', KeyD: 'tr', ArrowRight: 'tr' };
    st.addEventListener('keydown', function (e) {
      if (KEYS[e.code]) { e.preventDefault(); if (e.target === st || !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) self.keys[KEYS[e.code]] = true; return; }   // arrows never scroll the page while the game has focus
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
        if (down.moved > 5) { cv.classList.add('drag'); self.yaw -= dx * .0052; self.pitch = clamp(self.pitch - dy * .0045, -1.1, .9); }
      }
    });
    cv.addEventListener('pointerup', function () { var click = down && down.moved <= 5; down = null; cv.classList.remove('drag'); if (click) self.act(self.mouseTarget()); });
    cv.addEventListener('pointerleave', function () { self.mouse = null; self.tip.style.display = 'none'; });
  };
  G.pick = function (ndc) {
    this.ray.setFromCamera(ndc, this.cam);
    var hs = this.ray.intersectObjects(this.hits, false), best = null, cat = null, seen = {};
    for (var i = 0; i < hs.length; i++) {
      var d = hs[i].object.userData.hit; if (!d) continue;
      if (d.kind === 'cat') { if (!cat) cat = { kind: 'cat', dist: hs[i].distance }; continue; }
      if (seen[d.id]) continue; seen[d.id] = 1;
      var body = this.ray.intersectObject(this.people[d.id].model, true);
      var dist = body.length ? body[0].distance : hs[i].distance;
      if (!body.length && hs[i].distance < 25) continue;                                  // near: the body itself must be under the pointer; far: the box is enough
      if (!best || dist < best.dist) best = { kind: 'person', id: d.id, dist: dist };
    }
    return best || cat;                                                                   // Martina never blocks a click on a person
  };
  G.mouseTarget = function () { return this.mouse ? this.pick(new THREE.Vector2(this.mouse.x, this.mouse.y)) : this.centerTarget(); };
  G.centerTarget = function () { return this.pick(new THREE.Vector2(0, 0)); };
  G.tipFor = function (t) {
    if (!t) return '';
    if (t.kind === 'person') return 'Talk to <i>' + esc(this.cfgChar(t.id).name) + '</i>';
    if (t.kind === 'cat') return 'Pet <i>Martina</i>';
    return '';
  };
  G.onScreen3 = function (v) { var p = v.clone(); p.y += .3; p.project(this.cam); return p.z < 1 && Math.abs(p.x) < 1 && Math.abs(p.y) < 1; };

  /* ---------- where you may walk: on and near the path, not past a fog bank that is still closed */
  G.limits = function () {
    var sc = this.cfg.scene, st = this.state, lo = sc.edgeZ + 1.6, hi = sc.startZ + 3;
    this.banks.forEach(function (b) { if (b.open) return; if (st.round === 1) lo = Math.max(lo, b.z + .9); else hi = Math.min(hi, b.z - .9); });
    return [lo, hi];
  };
  G.move = function (dx, dz) {
    var p = this.pos, sc = this.cfg.scene, L = this.limits(), nx = p.x + dx, nz = p.z + dz, self = this;
    if (nz < L[0] || nz > L[1]) {
      if ((nz < L[0] && dz < 0) || (nz > L[1] && dz > 0)) { nz = clamp(nz, L[0], L[1]); this.bump(); }
    }
    var off = nx - this.pathX(nz); if (Math.abs(off) > sc.halfWidth) nx = this.pathX(nz) + clamp(off, -sc.halfWidth, sc.halfWidth);
    Object.keys(this.people).forEach(function (id) { var g = self.people[id].group.position, ddx = nx - g.x, ddz = nz - g.z, d = Math.hypot(ddx, ddz); if (d < .7) { nx = g.x + ddx / (d || 1) * .7; nz = g.z + ddz / (d || 1) * .7; } });
    p.x = nx; p.z = nz;
  };
  G.bump = function () {
    var now = performance.now(); if (this.bumpT && now - this.bumpT < 2500) return; this.bumpT = now;
    var nx = this.nextStop(); this.flash(nx ? 'The fog is too thick to walk through. Help ' + this.cfgChar(nx.who).name + ' first.' : 'The fog is too thick to walk through.');
  };
  G.catTarget = function () {                                                            // a spot just behind you, on your right
    var p = this.pos, back = this.state && this.state.round === 2 ? -1.8 : 1.8, z = p.z + back;
    return new THREE.Vector3(this.pathX(z) + .7, 0, z);
  };

  /* ---------- each frame */
  G.frame = function (dt, t) {
    var self = this, sc = this.cfg.scene;
    this.now = t;
    if (this.pos) {
      var k = this.keys, f = (k.f ? 1 : 0) - (k.b ? 1 : 0);
      if (this.cardEl || this.chooseEl.style.display === 'block') f = 0;
      if (k.tl) this.yaw += TURN_SPEED * dt; if (k.tr) this.yaw -= TURN_SPEED * dt;
      if (f) this.move(-Math.sin(this.yaw) * f * WALK_SPEED * dt, -Math.cos(this.yaw) * f * WALK_SPEED * dt);
      this.cam.position.set(this.pos.x, EYE + Math.sin(this.pos.z * 2.2) * (f ? .025 : 0), this.pos.z);
      this.cam.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    }
    MIXERS.forEach(function (m) { m.update(dt); });
    if (this.cat3d && this.ready) this.cat3d.update(dt, t, this);
    this.tweens = this.tweens.filter(function (tw) { return tw(dt); });
    // fog and light ease toward their goals
    var fg = this.scene.fog; fg.density += (this.fogWant - fg.density) * Math.min(1, dt * (fast() ? 60 : .8));
    fg.color.lerp(this.fogCol, Math.min(1, dt * .8)); this.scene.background.copy(fg.color);
    if (this.lightWant) { this.hemi.color.lerp(this.lightWant.sky, dt * .8); this.hemi.groundColor.lerp(this.lightWant.ground, dt * .8); this.sun.color.lerp(this.lightWant.sun, dt * .8); this.hemi.intensity += (this.lightWant.hi - this.hemi.intensity) * dt * .8; }
    var fl = this.flashT ? Math.max(0, 1 - (t - this.flashT) * 2.5) : 0; this.hemi.intensity += fl * (Math.sin(t * 60) > -.3 ? 2.5 : 0) * dt * 10; if (this.flashT && fl <= 0) { this.flashT = 0; }
    if (this.streamTex) this.streamTex.offset.x -= dt * .35;
    if (this.fallTex) { this.fallTex[0].offset.y += dt * 1.6; this.fallTex[1].offset.y += dt * 1.1; this.riverTex.offset.y -= dt * .6; }
    if (this.spray) this.spray.forEach(function (sp) { var u = sp.userData, e = (t * u.sp * .08 + u.ph) % 1; sp.position.set(self.fallX + u.x * (.4 + e), FALL_BOTTOM + 4 + e * 55, u.z); sp.scale.setScalar(6 + e * 16); sp.material.opacity = .55 * Math.sin(e * Math.PI); });
    var thick = clamp((fg.density - .006) / .08, 0, 1);
    if (this.mists) this.mists.forEach(function (sp) { var u = sp.userData; sp.position.x = u.x + Math.sin(t * .1 * u.v + u.ph) * 3; sp.material.opacity = u.base * (.25 + thick * .9); });
    // ambient sound: rain fades as the fog thins; the waterfall grows louder as you come near it
    if (this.started) {
      var dz = Math.max(0, this.pos.z - sc.fallsZ), near = clamp(1 - dz / 95, 0, 1);
      this.rain.set(RAIN_VOL * (.15 + thick * .85), dt);
      this.falls.set(FALLS_VOL * Math.pow(near, 1.6) * (this.state && this.state.revealed ? 1 : .45), dt);
    }
    if (this.ready) this.overlays(t);
    this.r.render(this.scene, this.cam);
  };
  G.overlays = function (t) {
    var self = this, w = this.stage.clientWidth, hh = this.stage.clientHeight, v = new THREE.Vector3(), nx = this.nextStop(), nextId = nx ? nx.who : null;
    if (this.state.round === 1 && this.state.cleared >= 6 && !this.state.revealed) nextId = 'andres';
    var vis = 5 / Math.max(.006, this.scene.fog.density);                                  // roughly how far you can see in this fog
    Object.keys(this.people).forEach(function (id) {
      var p = self.people[id], isNext = id === nextId && !self.cardEl;
      p.ring.visible = p.beam.visible = isNext; if (isNext) { var pu = 1 + Math.sin(t * 4) * .08; p.ring.scale.set(pu, pu, pu); p.ring.material.opacity = .6 + Math.sin(t * 4) * .25; }
      p.bones.head.getWorldPosition(v); v.y += .35;
      var d = v.distanceTo(self.cam.position); v.project(self.cam);
      var show = !self.cardEl && self.chooseEl.style.display !== 'block' && v.z < 1 && (d < Math.min(LABEL_DIST, vis) || (isNext && d < 60)) && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
      p.label.style.display = show ? 'block' : 'none';
      if (show) { p.label.style.left = ((v.x + 1) / 2 * w) + 'px'; p.label.style.top = ((1 - v.y) / 2 * hh) + 'px'; p.label.classList.toggle('next', isNext); p.label.classList.toggle('done', self.isDone(id)); }
    });
    // an arrow at the edge of the view when the next person is off screen
    if (nextId && !this.cardEl && this.chooseEl.style.display !== 'block') {
      var tv = this.people[nextId].group.position.clone(); tv.y = 1.2; var tp = tv.clone().project(this.cam), onS = tp.z < 1 && Math.abs(tp.x) < .95 && Math.abs(tp.y) < .95;
      if (!onS) {
        var cv2 = tv.clone().applyMatrix4(this.cam.matrixWorldInverse), ax = cv2.x, ay = -cv2.y; if (cv2.z > 0 && Math.abs(ax) < .01) ax = .01;
        if (cv2.z > 0) { ay = Math.abs(ay) + .5; }
        var an = Math.atan2(ay, ax), cxp = clamp(w / 2 + Math.cos(an) * (w / 2 - 50), 50, w - 50), cyp = clamp(hh / 2 + Math.sin(an) * (hh / 2 - 50), 60, hh - 60);
        this.arrowEl.style.display = 'block'; this.arrowEl.style.left = cxp + 'px'; this.arrowEl.style.top = cyp + 'px'; this.arrowEl.firstChild.style.rotate = (an * 180 / Math.PI) + 'deg';
        this.arrowEl.lastChild.textContent = this.cfgChar(nextId).name;
      } else this.arrowEl.style.display = 'none';
    } else this.arrowEl.style.display = 'none';
    // hover
    var tg = this.mouse ? this.mouseTarget() : null, tip = this.tipFor(tg);
    this.r.domElement.classList.toggle('hot', !!tg);
    var hov = tg && tg.kind === 'person' && !this.cardEl ? tg.id : null;
    if (hov !== this.hovered) { if (this.hovered) this.glow(this.hovered, false); if (hov) this.glow(hov, true); this.hovered = hov; }
    if (this.cardEl || this.chooseEl.style.display === 'block') tip = '';
    if (tip && this.mouse && this.started) { this.tip.innerHTML = tip; this.tip.style.left = this.mouse.px + 'px'; this.tip.style.top = this.mouse.py + 'px'; this.tip.style.display = 'block'; }
    else this.tip.style.display = 'none';
    // arriving at the lookout after the last stop of Ronda 1
    if (this.state.round === 1 && this.state.cleared >= 6 && !this.state.revealed && !this.finaleOn && this.pos.z < this.cfg.scene.edgeZ + 6) this.finale();
  };
  G.glow = function (id, on) {
    var p = this.people[id]; p.label.classList.toggle('hover', on);
    p.mats.forEach(function (m) { if (on) { m.userData.em = m.userData.em || m.emissive.clone(); m.emissive.set('#4a4214'); } else if (m.userData.em) m.emissive.copy(m.userData.em); });
    if (on) p.label.style.display = 'block';
  };

  /* ---------- voices and the subtitle panel */
  G.voice = function (clip, who) {
    var self = this; ctx();
    if (this.au) { try { this.au.pause(); } catch (e) {} }
    if (this.talker) this.talker.speak(false);
    var a = this.au = new Audio(this.base + this.cfg.audioBase + clip); a.muted = muted;
    var per = who ? this.people[who] : null; this.talker = per; this.speaking = true;
    if (per) per.speak(true);
    var done = false, tmo;
    return new Promise(function (res) {
      function fin() { if (done) return; done = true; clearTimeout(tmo); if (self.au === a) { self.speaking = false; if (per) per.speak(false); } res(); }
      a.addEventListener('ended', fin); a.addEventListener('error', fin); tmo = setTimeout(fin, fast() ? 10 : 9000);
      var pr = a.play(); if (pr && pr.catch) pr.catch(fin);
    });
  };
  G.say = function (whoLabel, es, en, clip, who) {
    var self = this, P = this.panel; P.innerHTML = ''; P.style.display = 'block';
    if (whoLabel) h('div', 'nb-who', esc(whoLabel), P);
    if (es) h('div', 'nb-es', esc(es), P);
    (en || []).forEach(function (q) { var d = h('div', 'nb-en' + (q.cls ? ' ' + q.cls : ''), null, P); d.textContent = q.t != null ? q.t : q; });
    if (clip) { var b = h('button', 'nb-say', '🔊 Listen again', P); b.type = 'button'; b.onclick = function () { self.voice(clip, who); self.stage.focus({ preventScroll: true }); }; this.lastClip = [clip, who]; }
  };
  G.hidePanel = function () { this.panel.style.display = 'none'; };
  G.replay = function () { if (this.lastClip) this.voice(this.lastClip[0], this.lastClip[1]); };
  G.flash = function (msg) { var f = this.flashEl; f.textContent = msg; f.style.display = 'block'; clearTimeout(this.flT); this.flT = setTimeout(function () { f.style.display = 'none'; }, 2600); };
  G.showHelp = function (full) {
    var self = this, e = this.helpEl;
    e.innerHTML = full ? '<kbd>W</kbd> <kbd>S</kbd> or <kbd>↑</kbd> <kbd>↓</kbd>: walk forward, back<br><kbd>A</kbd> <kbd>D</kbd> or <kbd>←</kbd> <kbd>→</kbd>: turn left, right<br>Drag the mouse: look around<br>Click a person (from anywhere): talk<br><kbd>R</kbd>: hear the last line again<button type="button">hide</button>' : '<button type="button">Help: keys</button>';
    e.querySelector('button').onclick = function () { self.showHelp(!full); self.stage.focus({ preventScroll: true }); };
  };

  /* ---------- state */
  G.fresh = function () { return { round: 1, cleared: 0, revealed: false, first: [], missed: [], reported: false, finished: false }; };
  G.save = function () { try { localStorage.setItem(this.key, JSON.stringify(this.state)); } catch (e) {} };
  G.stops = function () { return this.state.round === 2 ? this.cfg.round2.stops : this.cfg.round1.stops; };
  G.nextStop = function () { var s = this.stops(); return this.state && this.state.cleared < s.length ? s[this.state.cleared] : null; };
  G.isDone = function (id) {
    var s = this.stops(); for (var i = 0; i < this.state.cleared && i < s.length; i++) if (s[i].who === id) return true; return false;
  };
  G.blankTotal = function () { var n = 0; this.cfg.round1.stops.forEach(function (s) { n += s.blanks.length; }); return n + this.cfg.round2.stops.length; };
  // put the world in the shape the saved state says: fog banks, fog level, light, where Andrés sits, where you stand
  G.applyState = function () {
    var st = this.state, sc = this.cfg.scene, self = this;
    this.clearBanks();
    if (st.round === 1) {
      sc.stopZ.forEach(function (z, i) { var b = self.makeBank(z - sc.bankGap); if (i < st.cleared) self.liftBank(b, true); });
      this.fogWant = st.revealed ? sc.fogR1[6] : sc.fogR1[Math.min(st.cleared, 6)];
      this.setEvening(false);
      this.placePerson('andres', st.cleared >= 6);
      var z = st.cleared ? sc.stopZ[st.cleared - 1] - 1.5 : sc.startZ;
      if (st.revealed) z = sc.edgeZ + 3;
      this.pos.set(this.pathX(z), EYE, z); this.yaw = 0;
    } else {
      var order = this.cfg.round2.stops.map(function (s) { return self.stopIndex(s.who); });
      order.forEach(function (si, k) { var b = self.makeBank(sc.stopZ[si] + sc.bankGap); if (k < st.cleared) self.liftBank(b, true); });
      this.fogWant = sc.fogR2[Math.min(st.cleared, 6)];
      this.setEvening(true);
      this.placePerson('andres', false);
      var z2 = st.cleared ? sc.stopZ[order[st.cleared - 1]] + 1.5 : sc.edgeZ + 3;
      this.pos.set(this.pathX(z2), EYE, z2); this.yaw = Math.PI;
    }
    this.scene.fog.density = this.fogWant; this.pitch = -.05;
    if (this.cat3d) { var ct = this.catTarget(); if (st.cleared || st.round === 2) { this.cat3d.asleep = false; this.cat3d.act = null; this.cat3d.root.position.set(ct.x, 0, ct.z); } }
  };
  G.setEvening = function (on) {
    var sc = this.cfg.scene;
    this.fogCol = new THREE.Color(on ? sc.eveningFog : sc.dayFog);
    this.lightWant = on ? { sky: new THREE.Color('#b9a9c9'), ground: new THREE.Color('#3b3a2e'), sun: new THREE.Color(sc.eveningSun), hi: 1.15 } : { sky: new THREE.Color('#e4ece6'), ground: new THREE.Color('#4a5a3a'), sun: new THREE.Color('#f4f1e8'), hi: 1.7 };
    this.sun.position.set(on ? -30 : 20, on ? 8 : 40, on ? -20 : 10);
  };
  G.restore = function () {
    var s = null; try { s = JSON.parse(localStorage.getItem(this.key) || 'null'); } catch (e) {}
    this.state = s && s.round ? s : this.fresh();
    this.applyState(); this.update();
    var st = this.state;
    if (st.finished) this.finish(true);
    else if (st.round === 2 && st.cleared >= 6) { this.begin(); this.endRound2(); }   // saved just as Ronda 2 ended
    else if (st.round === 1 && st.revealed) this.card('r1done');
    else this.card(st.cleared || st.round === 2 ? 'resume' : 'start');
  };
  G.confirmRestart = function () {
    var self = this;
    this.cardHtml('<h3>Start over?</h3><p>This clears your progress in this game and sends you back to the start of the path.</p>', [['Yes, start over', function () { self.reset(); }], ['Keep playing', function () {}, 'alt']]);
  };
  G.reset = function () {
    this.state = this.fresh(); this.save(); this.closeChoose(); this.hidePanel(); this.nextBtn.style.display = 'none'; this.finaleOn = false;
    if (this.cat3d) { var sc = this.cfg.scene; this.cat3d.asleep = true; this.cat3d.act = null; this.cat3d.root.position.set(this.pathX(sc.startZ - 2) + 2.1, .3, sc.startZ - 2); }
    this.applyState(); this.update(); this.card('start');
  };

  /* ---------- cards */
  G.cardHtml = function (html, buttons, cls) {
    var self = this; if (this.cardEl) this.cardEl.remove();
    var c = this.cardEl = h('div', 'nb-card' + (cls ? ' ' + cls : ''), null, this.stage), inn = h('div', 'in', html, c);
    var row = h('div', '', null, inn); row.style.cssText = 'display:flex;gap:12px;flex-wrap:wrap;margin-top:6px';
    (buttons || []).forEach(function (b) { var e = h('button', 'go' + (b[2] ? ' ' + b[2] : ''), b[0], row); e.type = 'button'; e.onclick = function () { ctx(); c.remove(); self.cardEl = null; self.begin(); self.stage.focus({ preventScroll: true }); b[1](); }; });
    this.tip.style.display = 'none';
    return inn;
  };
  G.begin = function () { if (this.started) return; this.started = true; this.rain.start(); this.falls.start(); };
  G.card = function (kind) {
    var self = this, cfg = this.cfg;
    if (kind === 'start') this.cardHtml('<h3>' + esc(cfg.title) + '</h3><p style="font-style:italic;margin-top:0">' + esc(cfg.subtitle) + '</p><p>' + esc(cfg.ui.start) + '</p>' +
      '<p><b>Ronda 1:</b> click each person on the path. Listen, then choose the two missing verbs. <b>Ronda 2:</b> walk back and choose again.</p>' +
      '<p><kbd>W</kbd> <kbd>S</kbd> or <kbd>↑</kbd> <kbd>↓</kbd> walk. <kbd>A</kbd> <kbd>D</kbd> or <kbd>←</kbd> <kbd>→</kbd> turn. Drag the mouse to look around. Click a person from anywhere to talk. Turn the sound on.</p>', [['Start walking', function () { self.go(); }]]);
    else if (kind === 'resume') this.cardHtml('<h3>Welcome back</h3><p>Your place on the path was saved. Pick up where you left off.</p>', [['Keep playing', function () { self.go(); }], ['Start over', function () { self.reset(); }, 'alt']]);
    else if (kind === 'r1done') this.r1Card();
  };
  G.go = function () {
    var nx = this.nextStop(), st = this.state;
    this.update();
    if (nx) this.say(st.round === 1 ? this.cfg.round1.title : this.cfg.round2.title, '', [{ t: (st.cleared ? 'Walk on and click ' : 'Click ') + this.cfgChar(nx.who).name + ', in the glowing ring. You can click from anywhere.' }]);
  };
  G.update = function () {
    var st = this.state, nx = this.nextStop(), txt, prog;
    if (st.finished) { txt = '<b>¡Muy bien!</b> You walked the whole path and back.'; prog = 'Done'; }
    else if (st.round === 1 && st.revealed) { txt = '<b>Ronda 1 done!</b><br>Look at the waterfall, then start Ronda 2.'; prog = 'Ronda 1 · Done'; }
    else if (st.round === 1 && st.cleared >= 6) { txt = '<b>Ronda 1</b><br>The fog is lifting! Walk to the end of the path.'; prog = 'Ronda 1 · 6 of 6'; }
    else if (!nx) { txt = '<b>Ronda 2</b><br>The last fog bank lifts!'; prog = 'Ronda 2 · 6 of 6'; }
    else { var r = st.round === 1 ? 'Ronda 1' : 'Ronda 2'; txt = '<b>' + r + '</b><br>Click <b>' + esc(this.cfgChar(nx.who).name) + '</b> (the glowing ring) and choose the missing ' + (st.round === 1 ? 'verbs.' : 'verb.'); prog = r + ' · Stop ' + (st.cleared + 1) + ' of 6'; }
    this.objEl.innerHTML = txt; this.progEl.textContent = prog;
  };

  /* ---------- clicks */
  G.act = function (t) {
    if (!this.ready || this.cardEl || !this.started || !t) return;
    if (t.kind === 'cat') return this.pet();
    if (t.kind === 'person') return this.talkTo(t.id);
  };
  G.talkTo = function (id) {
    var c = this.cfgChar(id), nx = this.nextStop(), st = this.state, self = this, stops = this.stops();
    if (this.chooseEl.style.display === 'block') return;
    if (st.round === 1 && st.cleared >= 6 && id === 'andres' && !st.revealed) return this.finale();
    if (nx && nx.who === id) {                                                             // the next stop: who they are, then their sentence
      this.say(c.label, c.intro.es, [{ t: 'Listen, then choose.' }], c.intro.clip, id);
      var gen = this.talkGen = (this.talkGen || 0) + 1;
      this.voice(c.intro.clip, id).then(function () { if (self.talkGen === gen && self.nextStop() === nx && !self.cardEl) self.choose(nx); });
      return;
    }
    var done = null; for (var i = 0; i < st.cleared && i < stops.length; i++) if (stops[i].who === id) done = stops[i];
    if (done) { this.say(c.label, done.full, [{ t: 'You already helped ' + c.name + '.' + (nx ? ' Next: ' + this.cfgChar(nx.who).name + '.' : ''), cls: 'good' }], done.clip, id); this.voice(done.clip, id); return; }
    this.say(c.label, c.intro.es, [{ t: nx ? c.name + "'s turn comes later. Talk to " + this.cfgChar(nx.who).name + ' first.' : '' }], c.intro.clip, id); this.voice(c.intro.clip, id);
  };
  G.catSound = function (trill) {
    if (this.purrAu) { try { this.purrAu.pause(); } catch (e) {} }
    var a = this.purrAu = new Audio(this.base + (trill ? this.cfg.cat.trill : this.cfg.cat.purr)); a.muted = muted; var pr = a.play(); if (pr && pr.catch) pr.catch(function () {});
  };
  G.hearts = function (n) {
    var self = this, v = this.cat3d.J.head.getWorldPosition(new THREE.Vector3()); v.y += .15; v.project(this.cam);
    var w = this.stage.clientWidth, hh = this.stage.clientHeight;
    if (v.z > 1) { v.x = 0; v.y = -.3; }
    for (var i = 0; i < n; i++) (function (i) { setTimeout(function () { var e = h('div', 'nb-hearts', '❤', self.stage); e.style.left = ((v.x + 1) / 2 * w + (i % 5 - 2) * 16) + 'px'; e.style.top = ((1 - v.y) / 2 * hh) + 'px'; setTimeout(function () { e.remove(); }, 1700); }, i * 160); })(i);
  };
  G.pet = function () { ctx(); var t = this.now || performance.now() / 1000; this.cat3d.wake(this, t); this.cat3d.pet(t + .9); this.catSound(Math.random() < .3); this.hearts(5); };
  G.celebrate = function () {
    var t = this.now || performance.now() / 1000; this.cat3d.asleep = false; this.cat3d.celebrate(t); this.catSound(true); this.hearts(8);
    try { document.dispatchEvent(new CustomEvent('martina:celebrate')); } catch (e) {}
    var cols = ['#f5cf4a', '#c0392b', '#2e7d4f', '#2f6f73', '#e2b96b', '#e0436b'], w = this.stage.clientWidth, hh = this.stage.clientHeight;
    var cv3 = this.cat3d.J.head.getWorldPosition(new THREE.Vector3()).project(this.cam), cpx = cv3.z < 1 ? clamp((cv3.x + 1) / 2 * w, 30, w - 30) : w / 2, cpy = cv3.z < 1 ? clamp((1 - cv3.y) / 2 * hh, 30, hh - 30) : hh * .7;
    for (var i = 0; i < 60; i++) {
      var c = h('div', 'nb-conf', null, this.stage), an = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 160; c.style.left = cpx + 'px'; c.style.top = cpy + 'px'; c.style.background = cols[i % cols.length];
      c.animate([{ transform: 'translate(0,0) rotate(0deg)', opacity: 1 }, { transform: 'translate(' + (Math.cos(an) * sp) + 'px,' + (Math.sin(an) * sp * .6 - 40) + 'px) rotate(' + (200 + Math.random() * 300) + 'deg)', opacity: 1, offset: .45 }, { transform: 'translate(' + (Math.cos(an) * sp * 1.2) + 'px,' + (Math.sin(an) * sp * .6 + 140) + 'px) rotate(' + (500 + Math.random() * 400) + 'deg)', opacity: 0 }], { duration: 1500 + Math.random() * 700, delay: Math.random() * 250, easing: 'ease-out', fill: 'forwards' });
      (function (c) { setTimeout(function () { c.remove(); }, 2900); })(c);
    }
  };

  /* ---------- the sentence card: Ronda 1 = two blanks, two forms each; Ronda 2 = one blank, three forms */
  G.choose = function (stop) {
    var self = this, C = this.chooseEl, st = this.state, r2 = st.round === 2, c = this.cfgChar(stop.who);
    C.innerHTML = ''; C.style.display = 'block'; this.hidePanel();
    var blanks = r2 ? [{ verb: stop.verb, options: stop.options, answer: stop.answer, why: stop.why }] : stop.blanks;
    var idBase = (r2 ? 'r2-' : 'r1-') + st.cleared + '-';
    h('div', 'k', esc((r2 ? 'Ronda 2' : 'Ronda 1') + ' · Stop ' + (st.cleared + 1) + ' of 6 · ' + c.name), C);
    var parts = stop.sentence.split('___'), s = h('div', 's', null, C), gaps = [];
    parts.forEach(function (p, i) { s.appendChild(document.createTextNode(p)); if (i < parts.length - 1) { var g = h('span', 'gap', esc('(' + blanks[i].verb + ')'), s); gaps.push(g); } });
    var fb = h('div', 'fb', '', C), got = 0, wrong = {};
    blanks.forEach(function (bl, bi) {
      var row = h('div', 'row', null, C), id = idBase + bi;
      h('div', 'lab', (blanks.length > 1 ? 'Blank ' + (bi + 1) + ': ' : 'The missing verb: ') + '<i>' + esc(bl.verb) + '</i>', row);
      var opts = h('div', 'opts', null, row);
      row.onmouseenter = function () { gaps[bi].classList.add('on'); }; row.onmouseleave = function () { gaps[bi].classList.remove('on'); };
      shuffle(bl.options).forEach(function (opt) {
        var b = h('button', '', esc(opt), opts); b.type = 'button'; b.setAttribute('data-opt', opt);
        b.onclick = function () {
          if (row.classList.contains('done') || b.classList.contains('no')) return;
          if (opt === bl.answer) {
            row.classList.add('done'); b.classList.add('yes'); gaps[bi].textContent = opt; gaps[bi].classList.add('ok'); gaps[bi].classList.remove('on');
            if (!wrong[bi] && st.first.indexOf(id) < 0) st.first.push(id);
            fb.className = 'fb good'; fb.textContent = '¡Sí! ' + bl.why; chime(); got++; self.save();
            if (got === blanks.length) {
              if (fast()) { self.solved(stop); return; }
              // David 2026-12-11: the finished card stays up with the English until the student moves on
              if (stop.en) C.insertBefore(h('div', 'enl', '<b>In English:</b> ' + esc(stop.en), C), fb);
              var nx = C.insertBefore(h('div', 'nxt', null, C), fb), lb2 = h('button', 'nb-say', '🔊 Listen again', nx), go = h('button', 'nb-go', 'Continue ▸', nx);
              lb2.type = go.type = 'button'; lb2.onclick = function () { self.voice(stop.clip, stop.who); };
              go.onclick = function () { self.solved(stop, true); self.stage.focus({ preventScroll: true }); };
              lb2 = nx.children[0]; self.voice(stop.clip, stop.who); C.scrollTop = 0; setTimeout(function () { go.focus({ preventScroll: true }); }, 50);
            }
          } else {
            wrong[bi] = (wrong[bi] || 0) + 1; soft(); if (st.missed.indexOf(id) < 0) st.missed.push(id); self.save();
            if (r2) b.classList.add('no');                                                // with three forms, a wrong one is crossed out
            if (wrong[bi] >= 2) { fb.className = 'fb hint'; fb.textContent = self.cfg.ui.hintLead + bl.why; if (wrong[bi] === 2) self.formsPanel(bl.verb); }
            else { fb.className = 'fb'; fb.textContent = r2 ? self.cfg.ui.nudge2 : self.cfg.ui.nudge1; }
          }
        };
      });
      var ib = h('button', 'nb-info', (self.cfg.forms[bl.verb] && !self.cfg.forms[bl.verb].pret.some(Boolean) ? '📖 See the imperfect form of <b>' : '📖 See the preterite and imperfect forms of <b>') + esc(bl.verb) + '</b>', row); ib.type = 'button'; ib.onclick = function () { self.formsPanel(bl.verb); };
    });
    var bot = h('div', '', null, C); bot.style.marginTop = '8px';
    var lb = h('button', 'nb-say', '🔊 Listen to ' + esc(c.name) + ' again', bot); lb.type = 'button'; lb.onclick = function () { self.voice(c.intro.clip, stop.who); };
    var cl = h('button', 'nb-say', 'Close', bot); cl.type = 'button'; cl.style.background = '#dfe6da'; cl.onclick = function () { self.closeChoose(); self.go(); self.stage.focus({ preventScroll: true }); };
  };
  G.closeChoose = function () { this.chooseEl.style.display = 'none'; if (this.verbEl) this.verbEl.style.display = 'none'; };
  // the forms panel: both tenses side by side, five persons each (llover: only the él row), and the one-line rule
  G.formsPanel = function (verb) {
    var self = this, V = this.cfg.forms[verb]; if (!V) return;
    var P = this.verbEl || (this.verbEl = h('div', 'nb-verb', null, this.stage)); P.innerHTML = '';
    h('h4', '', esc(verb) + ' · all the forms', P);
    var tb = h('table', '', null, P), hr = h('tr', '', null, tb); h('th', '', '', hr); h('th', '', 'pretérito', hr); h('th', '', 'imperfecto', hr);
    this.cfg.persons.forEach(function (p, i) { if (!V.pret[i] && !V.imp[i]) return; var tr = h('tr', '', null, tb); h('td', 'p', esc(p), tr); h('td', 'f', esc(V.pret[i]), tr); h('td', 'f', esc(V.imp[i]), tr); });
    if (V.note) h('div', 'n', esc(V.note), P);
    h('div', 'rule', esc(this.cfg.panelRule), P);
    var b = h('button', '', 'Close', P); b.type = 'button'; b.onclick = function () { P.style.display = 'none'; };
    P.style.display = 'block';
  };
  // a stop solved: the whole sentence in the speaker's voice, then the fog bank ahead lifts and the fog thins
  G.solved = function (stop, voiced) {
    var self = this, st = this.state, sc = this.cfg.scene, c = this.cfgChar(stop.who), r2 = st.round === 2;
    this.closeChoose();
    st.cleared++; this.save();
    var bank = this.banks[r2 ? st.cleared - 1 : st.cleared - 1];
    this.say(c.label, stop.full, (stop.en ? [{ t: stop.en }] : []).concat([{ t: st.cleared < 6 ? 'The fog lifts. Walk on to ' + this.cfgChar(this.stops()[st.cleared].who).name + '.' : (r2 ? 'The last fog bank lifts.' : 'The fog is lifting! Walk to the end of the path.'), cls: 'good' }]), stop.clip, stop.who);
    this.update(); this.stage.focus({ preventScroll: true });
    var after = function () {
      self.liftBank(bank);
      self.fogWant = (r2 ? sc.fogR2 : sc.fogR1)[Math.min(st.cleared, 6)];
      if (!r2 && st.cleared === (self.cfg.sounds.thunderAfterStop || 0) + 1) self.thunder();
      if (!r2 && st.cleared === 6) { self.placePerson('andres', true); self.fogWant = sc.fogR1[5]; }
      if (r2 && st.cleared === 6) setTimeout(function () { self.endRound2(); }, fast() ? 0 : 1500);
    };
    if (voiced) after(); else this.voice(stop.clip, stop.who).then(after);
  };
  G.thunder = function () {
    ctx(); this.flashT = this.now || 0;
    var a = new Audio(DIR + this.cfg.sounds.thunder); a.volume = THUNDER_VOL; a.muted = muted; var p = a.play(); if (p && p.catch) p.catch(function () {});
  };
  // the end of Ronda 1: you reach the lookout, the last of the fog clears, the waterfall stands whole; Andrés speaks
  G.finale = function () {
    var self = this, st = this.state, f = this.cfg.round1.finale, c = this.cfgChar(f.who);
    if (this.finaleOn) return; this.finaleOn = true;
    this.fogWant = this.cfg.scene.fogR1[6];
    this.say(c.label, f.text, [{ t: 'The Salto del Tequendama!', cls: 'good' }], f.clip, f.who);
    // turn toward the waterfall
    var dx = this.fallSpot.x - this.pos.x, dz = this.fallSpot.z - this.pos.z, want = Math.atan2(-dx, -dz), y0 = this.yaw, p0 = this.pitch, T = 0;
    while (want - y0 > Math.PI) want -= Math.PI * 2; while (want - y0 < -Math.PI) want += Math.PI * 2;
    this.tweens.push(function (dt) { T += dt; var u = Math.min(1, T / 1.5), e = u * u * (3 - 2 * u); self.yaw = y0 + (want - y0) * e; self.pitch = p0 + (-.08 - p0) * e; return u < 1; });
    this.voice(f.clip, f.who).then(function () {
      st.revealed = true; self.save(); self.celebrate(); self.update();
      setTimeout(function () { self.finaleOn = false; self.r1Card(); }, fast() ? 0 : 3200);
    });
  };
  G.r1Card = function () {
    var self = this, P = this.cfg.painting;
    var inn = this.cardHtml('<h3>Ronda 1 · ¡Muy bien!</h3><p>' + esc(this.cfg.ui.r1done) + '</p>' +
      (P ? '<figure><img alt="' + esc(P.caption) + '"><figcaption>' + esc(P.caption) + '</figcaption></figure>' : '') +
      '<p><b>Ronda 2 · La vuelta.</b> ' + esc(this.cfg.ui.r2intro) + '</p>',
      [['Start Ronda 2', function () { self.startRound2(); }], ['Stay and look at the waterfall', function () { self.nextBtn.style.display = 'block'; }, 'alt']]);
    var img = inn.querySelector('img'); if (img) { img.onerror = function () { var fg = img.parentNode; if (fg) fg.style.display = 'none'; }; img.src = this.base + P.img; }
  };
  G.startRound2 = function () {
    var st = this.state; this.nextBtn.style.display = 'none';
    st.round = 2; st.cleared = 0; this.save();
    this.applyState(); this.update(); this.go();
  };
  G.endRound2 = function () {
    var self = this, st = this.state; this.celebrate();
    setTimeout(function () { st.finished = true; self.save(); self.update(); self.finish(false); }, fast() ? 0 : 2600);
  };
  G.finish = function (resumed) {
    var self = this, st = this.state, n = st.first.length, M2 = this.blankTotal();
    var list = this.cfg.round1.stops.concat(this.cfg.round2.stops).map(function (s) { return '<li>' + esc(s.full) + '</li>'; }).join('');
    this.hidePanel();
    this.cardHtml('<h3>¡Muy bien!</h3><p class="sub">' + esc(this.cfg.title) + '</p><ol>' + list + '</ol><p>You chose ' + n + ' of ' + M2 + ' forms right on the first try.</p>',
      [['↻ Play again', function () { self.reset(); }], ['Look around', function () {}, 'alt']], 'nb-sketch');
    if (!st.reported) {
      st.reported = true; this.save();
      try { window.dispatchEvent(new CustomEvent('mw-game', { detail: { name: this.cfg.title, done: true, summary: 'Walked the foggy path to the Salto del Tequendama and back; chose ' + n + ' of ' + M2 + ' verb forms right on the first try' } })); } catch (e) {}
    }
  };

  /* ---------- test helpers (used by the browser test, harmless otherwise) */
  G.goToNext = function () {                                                              // stand a few steps before the next person and face them
    var nx = this.nextStop(); if (!nx) return; var p = this.people[nx.who].group.position, back = this.state.round === 2 ? -3 : 3;
    this.pos.set(this.pathX(p.z + back), EYE, p.z + back); var dx = p.x - this.pos.x, dz = p.z - this.pos.z; this.yaw = Math.atan2(-dx, -dz); this.pitch = -.12;
    this.cam.position.copy(this.pos); this.cam.rotation.set(this.pitch, this.yaw, 0, 'YXZ'); this.cam.updateMatrixWorld(true);
  };
  G.pickOpt = function (text) { var b = this.chooseEl.querySelector('button[data-opt="' + text.replace(/"/g, '\\"') + '"]'); if (b) b.click(); return !!b; };
  G.screenOf = function (id) { var v = this.people[id].bones.head.getWorldPosition(new THREE.Vector3()); v.y -= .3; v.project(this.cam); var b = this.r.domElement.getBoundingClientRect(); return { x: b.left + (v.x + 1) / 2 * b.width, y: b.top + (1 - v.y) / 2 * b.height }; };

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
    [].forEach.call(document.querySelectorAll('.niebla'), function (el) {
      if (el._nb) return;
      var base = el.getAttribute('data-base') || (DIR + 's2/');
      if (base && !/\/$/.test(base)) base += '/';
      el._nb = new Game(el, el.getAttribute('data-cfg') || 'm04/niebla-m04.json', base);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
