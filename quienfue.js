/* quienfue.js v1: "El baúl de los recuerdos · ¿Quién fue?", a first-person 3D game for Spanish 2 S2, Lesson 1.03
   (design agreed with David, 2026-12-08). A Mexican family dining room about 1890, at the sobremesa. The family sits at
   the table; an old trunk (el baúl) stands by the wall with 8 objects in it.
   0 · Meet the family: walk up to each person (or click them); they say who they are.
   1 · ¿Quién fue?: open the trunk, take an object, a storyteller tells its memory (the "Yo" one is told by its owner) (listening only), carry it to the
       person the memory is about and give it to them. The family word and the verb ending (yo, singular, plural) tell who.
   2 · Dilo bien: the objects go back into the trunk; each memory appears in writing with the verb missing; choose the
       right form from three, then give the object to its owner.
   Finish: a sketchbook page lists the 8 memories; a 'mw-game' event tells the page (Martina, All Your Work).
   Controls (v2, David 2026-12-08): W S or up/down arrows walk forward and back, A D or left/right arrows turn; drag the
   mouse to look; a short click selects from any distance (talk, take, give); E does the same for what is at the dot.
   Everyone introduces themselves by relation to another named person; labels read name · relation word. Progress is saved in localStorage per config file.
   3D: three.js r158 (MIT) lib/three.min.js + lib/gltf-loader.js. People: Microsoft Rocketbox (MIT), lib/people/.
   Furniture, trunk, floor and wall textures: Poly Haven (CC0), lib/comedor/ (see CREDITS.txt). Small objects, beams,
   window, cushion: drawn here in code.
   Markup: <div class="quienfue" data-cfg="m01/quienfue-m01.json"></div>   (optional data-base="../" = the s2/ folder;
   by default s2/ is found from this script's own location, so lesson pages and test pages both work).
   Practice only. */
(function () {
  'use strict';
  var SRC = (document.currentScript && document.currentScript.src) || '';
  var DIR = SRC ? SRC.replace(/[^\/]*$/, '') : '../../';      // the repo root (where this file lives)
  var THREE;

  /* ------------------------------------------------------------------ look */
  var CSS = [
    '.qf{font-family:"Segoe UI",Lato,Arial,sans-serif;color:#3b2a1a;border:2px solid #8a6a43;border-radius:6px;background:#f6eedb;margin:18px 0;overflow:hidden;user-select:none}',
    '.qf-head{display:flex;align-items:center;gap:12px;padding:8px 14px;background:linear-gradient(#fbf5e4,#efe2c2);border-bottom:2px solid #8a6a43;flex-wrap:wrap}',
    '.qf-title{font-family:Garamond,"Palatino Linotype","Book Antiqua",Georgia,serif;font-size:26px;color:#7a2e1c;line-height:1.05;font-weight:bold}',
    '.qf-title small{display:block;font-family:"Segoe UI",Arial,sans-serif;font-weight:600;font-size:13px;color:#6b5d4a;letter-spacing:.04em}',
    '.qf-btns{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}',
    '.qf-hb{font:600 14px "Segoe UI",Arial,sans-serif;border:2px solid #8a6a43;background:#fff8e6;color:#3b2a1a;border-radius:6px;padding:4px 10px;cursor:pointer}',
    '.qf-hb:hover{background:#fdeec8}',
    '.qf-stage{position:relative;background:#2b1d12;overflow:hidden;outline:none}',
    '.qf-stage:focus-visible{box-shadow:inset 0 0 0 3px #e2b96b}',
    '.qf-stage canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}',
    '.qf-stage canvas.hot{cursor:pointer}',
    '.qf-stage canvas.drag{cursor:grabbing}',
    '.qf-obj{position:absolute;z-index:3;left:12px;top:12px;max-width:62%;background:rgba(43,29,18,.86);color:#fff5df;font:600 16px/1.35 "Segoe UI",Arial,sans-serif;padding:8px 14px;border-radius:10px;box-shadow:0 3px 10px rgba(0,0,0,.3)}',
    '.qf-obj b{color:#f3cf7a}',
    '.qf-prog{position:absolute;z-index:3;right:12px;top:12px;background:rgba(43,29,18,.86);color:#f3cf7a;font:700 15px "Segoe UI",Arial,sans-serif;padding:6px 12px;border-radius:14px}',
    '.qf-help{position:absolute;z-index:2;right:12px;top:52px;background:rgba(255,248,230,.92);color:#3b2a1a;font:13.5px/1.5 "Segoe UI",Arial,sans-serif;padding:6px 10px;border-radius:8px;border:1px solid #c9b58a;max-width:300px}',
    '.qf-help kbd{font:700 12px "Segoe UI",Arial,sans-serif;border:1px solid #b9a77f;border-bottom-width:2px;border-radius:4px;padding:0 4px;background:#fff}',
    '.qf-help.min{max-width:none}',
    '.qf-help button{font:600 12px "Segoe UI";border:0;background:none;color:#7a2e1c;cursor:pointer;padding:0 0 0 6px;text-decoration:underline}',
    '.qf-panel{position:absolute;z-index:3;left:50%;bottom:14px;transform:translateX(-50%);width:min(700px,62%);background:rgba(30,20,12,.9);color:#fff;border-radius:12px;padding:10px 16px 12px;box-shadow:0 6px 20px rgba(0,0,0,.4);display:none}',
    '.qf-who{font:700 12px "Segoe UI",Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#f3cf7a}',
    '.qf-es{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:27px;line-height:1.25;color:#fff}',
    '.qf-en{font-size:16px;line-height:1.4;color:#e9dcc0;margin-top:3px}',
    '.qf-en.hint{color:#ffe08a;font-weight:600}',
    '.qf-en.bad{color:#ffb4a2;font-weight:700}',
    '.qf-en.good{color:#a8e6a1;font-weight:700}',
    '.qf-say{border:0;background:#f3cf7a;color:#2b1d10;border-radius:16px;height:32px;padding:0 12px;cursor:pointer;font:700 14px "Segoe UI",Arial,sans-serif;vertical-align:middle;margin:6px 8px 0 0}',
    '.qf-say:hover{background:#ffe3a0}',
    '.qf-choose{position:absolute;z-index:5;left:50%;top:50%;transform:translate(-50%,-62%);width:min(640px,86%);background:#fbf6ea;border:2px solid #8a6a43;border-radius:10px;padding:16px 20px;box-shadow:0 10px 30px rgba(0,0,0,.45);display:none;text-align:center}',
    '.qf-choose .k{font:700 12px "Segoe UI";letter-spacing:.14em;text-transform:uppercase;color:#a5482b}',
    '.qf-choose .s{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:29px;line-height:1.3;color:#3b2a1a;margin:8px 0 12px}',
    '.qf-choose .s .gap{display:inline-block;min-width:110px;border-bottom:3px solid #a5482b;color:#a5482b}',
    '.qf-choose .opts{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}',
    '.qf-choose .opts button{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:26px;min-width:140px;padding:6px 16px;border:2px solid #2f6f73;background:#fff;color:#1f4f52;border-radius:10px;cursor:pointer}',
    '.qf-choose .opts button:hover{background:#e6f2f1}',
    '.qf-choose .opts button.no{border-color:#b9a77f;color:#9b8c70;background:#f1ead8;cursor:default;text-decoration:line-through}',
    '.qf-choose .fb{min-height:24px;margin-top:10px;font:600 16px "Segoe UI",Arial,sans-serif;color:#9b2c1c}',
    '.qf-choose .fb.hint{color:#6b4a00}',
    '.qf-label{position:absolute;transform:translate(-50%,-100%);pointer-events:none;background:#fff8e6;border:2px solid #2f6f73;color:#1f4f52;font:700 15px "Segoe UI",Arial,sans-serif;padding:1px 9px;border-radius:12px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.25)}',
    '.qf-label.met{border-color:#2A9D5C}',
    '.qf-label.hover{background:#ffe9a8;border-color:#a5482b;color:#5e2214;transform:translate(-50%,-100%) scale(1.15);box-shadow:0 0 0 3px rgba(255,233,168,.6),0 3px 10px rgba(0,0,0,.35)}',
    '.qf-tip{position:absolute;z-index:4;transform:translate(14px,8px);pointer-events:none;background:rgba(30,20,12,.88);color:#fff;font:600 14px "Segoe UI",Arial,sans-serif;padding:3px 9px;border-radius:8px;white-space:nowrap;display:none}',
    '.qf-tip i{font-style:normal;color:#f3cf7a}',
    '.qf-cross{position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:rgba(255,255,255,.85);box-shadow:0 0 0 2px rgba(0,0,0,.35);pointer-events:none}',
    '.qf-focus{position:absolute;left:50%;top:58px;transform:translateX(-50%);background:#a5482b;color:#fff;font:700 15px "Segoe UI",Arial,sans-serif;padding:6px 14px;border-radius:16px;display:none;pointer-events:none}',
    '.qf-card{position:absolute;z-index:6;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(30,20,12,.55)}',
    '.qf-card .in{width:min(620px,88%);background:#fbf6ea;border:2px solid #8a6a43;border-radius:10px;padding:20px 26px;box-shadow:0 10px 30px rgba(0,0,0,.45);max-height:92%;overflow:auto}',
    '.qf-card h3{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:32px;color:#7a2e1c;margin:0 0 4px}',
    '.qf-card p{font-size:16px;line-height:1.5;margin:8px 0}',
    '.qf-card .go{font:700 18px "Segoe UI",Arial,sans-serif;background:#7a2e1c;color:#fff;border:0;border-radius:999px;padding:10px 26px;cursor:pointer;margin-top:8px;box-shadow:0 0 0 3px #fff,0 0 0 5px #b8892e}',
    '.qf-card .go:hover{background:#5e2214}',
    '.qf-card .go.alt{background:#fff;color:#3b2a1a;box-shadow:0 0 0 2px #8a6a43}',
    '.qf-card kbd{font:700 13px "Segoe UI",Arial,sans-serif;border:1px solid #b9a77f;border-bottom-width:2px;border-radius:4px;padding:0 5px;background:#fff}',
    '.qf-sketch .in{background:#fbf3dc;background-image:repeating-linear-gradient(transparent 0 33px,rgba(107,81,55,.18) 33px 34px);border:1px solid #c9b58a;box-shadow:0 12px 34px rgba(0,0,0,.5),inset 0 0 40px rgba(165,120,60,.18)}',
    '.qf-sketch h3{font-size:40px}',
    '.qf-sketch ol{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:21px;line-height:34px;margin:6px 0 10px;padding-left:28px}',
    '.qf-hearts{position:absolute;pointer-events:none;font-size:26px;color:#e0436b;animation:qfheart 1.6s ease-out forwards}',
    '@keyframes qfheart{0%{transform:translate(-50%,0) scale(.6);opacity:1}100%{transform:translate(-50%,-90px) scale(1.25);opacity:0}}',
    '.qf-conf{position:absolute;top:-16px;width:9px;height:14px;z-index:8;pointer-events:none;border-radius:2px}',
    '.qf-arrow{position:absolute;z-index:3;width:0;height:0;pointer-events:none;display:none}',
    '.qf-arrow span{position:absolute;left:-26px;top:-26px;width:52px;height:52px;border-radius:50%;background:rgba(165,72,43,.92);color:#fff;font:700 30px/52px "Segoe UI",Arial,sans-serif;text-align:center;box-shadow:0 0 0 3px #fff8e6,0 4px 12px rgba(0,0,0,.4);animation:qfpulse 1.2s ease-in-out infinite}',
    '.qf-arrow b{position:absolute;left:-40px;top:30px;width:80px;text-align:center;font:700 14px "Segoe UI",Arial,sans-serif;color:#fff;text-shadow:0 1px 3px #000}',
    '@keyframes qfpulse{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}',
    '.qf-label.trunk{background:#a5482b;border-color:#fff8e6;color:#fff;font-size:17px;animation:qfpulse 1.4s ease-in-out infinite}',
    '.qf-choose .info{font:700 15px "Segoe UI",Arial,sans-serif;border:2px solid #8a6a43;background:#fff8e6;color:#3b2a1a;border-radius:16px;padding:5px 14px;cursor:pointer;margin:12px 8px 0 0}',
    '.qf-choose .info:hover{background:#fdeec8}',
    '.qf-choose .info b{margin-left:.15em}',
    '.qf-verb{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:7;width:min(520px,84%);background:#fbf3dc;background-image:repeating-linear-gradient(transparent 0 33px,rgba(107,81,55,.16) 33px 34px);border:1px solid #c9b58a;border-radius:8px;padding:14px 22px 16px;box-shadow:0 12px 34px rgba(0,0,0,.5),inset 0 0 40px rgba(165,120,60,.18);display:none}',
    '.qf-verb h4{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:28px;color:#7a2e1c;margin:0 0 6px}',
    '.qf-verb table{border-collapse:collapse;width:100%;font-size:19px}',
    '.qf-verb td{padding:4px 8px;border-bottom:1px solid rgba(107,81,55,.25)}',
    '.qf-verb td.p{color:#6b5d4a;font-size:16px;width:46%}',
    '.qf-verb td.f{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:24px;color:#3b2a1a}',
    '.qf-verb td.f em{font-style:normal;color:#c0392b;font-weight:bold;background:rgba(255,224,138,.6);border-radius:3px;padding:0 1px}',
    '.qf-verb .n{font-size:16px;color:#3b2a1a;margin:10px 0 4px}',
    '.qf-verb button{font:700 15px "Segoe UI",Arial,sans-serif;background:#7a2e1c;color:#fff;border:0;border-radius:999px;padding:7px 22px;cursor:pointer;margin-top:6px}',
    '.qf-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#f6eedb;font-size:18px;text-align:center;padding:20px}',
    '.qf:fullscreen{display:flex;flex-direction:column;width:100vw;height:100vh;margin:0;border:0;border-radius:0}',
    '.qf:fullscreen .qf-stage{flex:1}'
  ].join('\n');
  function addCSS() { if (document.getElementById('qf-css')) return; var s = document.createElement('style'); s.id = 'qf-css'; s.textContent = CSS; document.head.appendChild(s); }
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
  function chime() { [659.25, 987.77, 1318.5].forEach(function (f, i) { tone(f, i * .09, 1.1, 'sine', .14); tone(f * 2, i * .09, .5, 'sine', .03); }); }   // a soft bell
  function soft() { tone(330, 0, .35, 'triangle', .09); tone(294, .16, .45, 'triangle', .08); }                                                      // a gentle "not quite"
  function creak() { var a = ctx(); if (!a) return; var o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime; o.type = 'sawtooth'; o.frequency.setValueAtTime(95, t0); o.frequency.linearRampToValueAtTime(140, t0 + .5); o.frequency.linearRampToValueAtTime(80, t0 + .9); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.035, t0 + .08); g.gain.exponentialRampToValueAtTime(.0001, t0 + 1); var f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 600; f.Q.value = 3; o.connect(f); f.connect(g); g.connect(MASTER); o.start(t0); o.stop(t0 + 1.05); }
  function pop() { tone(880, 0, .12, 'sine', .08); }

  /* ------------------------------------------------------------------ small model kit */
  var MAT = {};
  function mat(c, r, extra) { var k = c + '|' + r + (extra ? JSON.stringify(extra) : ''); if (MAT[k]) return MAT[k]; var o = { color: c, roughness: r == null ? .7 : r, metalness: 0 }; if (extra) for (var e in extra) o[e] = extra[e]; return (MAT[k] = new THREE.MeshStandardMaterial(o)); }
  function M(geo, m, sx, sy, sz, x, y, z, rx, ry, rz, p) { var o = new THREE.Mesh(geo, m); o.scale.set(sx, sy, sz); o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); o.castShadow = true; o.receiveShadow = true; if (p) p.add(o); return o; }
  function canvasTex(w, hh, draw) { var c = document.createElement('canvas'); c.width = w; c.height = hh; draw(c.getContext('2d'), w, hh); var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
  var GB, GC;

  // the eight objects, drawn in code; each about 20 to 30 cm across so it reads well in the trunk and in the hand
  var MAKE = {
    carta: function () {
      var g = new THREE.Group();
      var t = canvasTex(256, 176, function (x, w, hh) {
        x.fillStyle = '#efe4c8'; x.fillRect(0, 0, w, hh); x.strokeStyle = 'rgba(120,90,50,.35)'; x.lineWidth = 3;
        x.beginPath(); x.moveTo(0, 0); x.lineTo(w / 2, hh * .58); x.lineTo(w, 0); x.stroke();
        x.fillStyle = '#3a2a1a'; x.font = 'italic 22px Georgia'; x.fillText('Querida Rosa', 70, 140);
        x.fillStyle = '#9b1b1b'; x.beginPath(); x.arc(w / 2, hh * .58, 16, 0, 7); x.fill();
      });
      M(GB, new THREE.MeshStandardMaterial({ map: t, roughness: .9 }), .24, .006, .165, 0, .003, 0, 0, 0, 0, g);
      M(GB, mat('#e8dcbc', .9), .2, .004, .14, .03, .008, -.02, 0, .25, 0, g);           // a second sheet under it
      return g;
    },
    cuaderno: function () {
      var g = new THREE.Group(), leather = mat('#6b3f22', .6), paper = mat('#f1e6c8', .9);
      M(GB, leather, .22, .012, .16, 0, .006, 0, 0, 0, 0, g); M(GB, paper, .21, .022, .15, .003, .023, 0, 0, 0, 0, g); M(GB, leather, .22, .012, .16, 0, .04, 0, 0, 0, 0, g);
      M(GB, mat('#3d2412', .6), .23, .05, .018, 0, .023, .05, 0, 0, 0, g);              // the strap
      return g;
    },
    moneda: function () {
      var g = new THREE.Group(), gold = mat('#d6a536', .3, { metalness: .85 });
      var c = M(GC, gold, .06, .01, .06, 0, .006, 0, 0, 0, 0, g);
      M(new THREE.TorusGeometry(.055, .006, 8, 32), gold, 1, 1, 1, 0, .012, 0, Math.PI / 2, 0, 0, g);
      var face = canvasTex(128, 128, function (x, w) { x.fillStyle = '#d6a536'; x.fillRect(0, 0, w, w); x.fillStyle = '#9c7420'; x.font = 'bold 30px Georgia'; x.textAlign = 'center'; x.fillText('1 P', w / 2, 76); x.strokeStyle = '#9c7420'; x.lineWidth = 4; x.beginPath(); x.arc(w / 2, w / 2, 52, 0, 7); x.stroke(); });
      M(new THREE.CircleGeometry(.05, 32), new THREE.MeshStandardMaterial({ map: face, metalness: .7, roughness: .35 }), 1, 1, 1, 0, .0115, 0, -Math.PI / 2, 0, 0, g);
      g.userData.scale = 1.3;
      return g;
    },
    panuelo: function () {
      var t = canvasTex(256, 256, function (x, w) {
        x.fillStyle = '#fbf7ee'; x.fillRect(0, 0, w, w); x.strokeStyle = '#c0392b'; x.lineWidth = 6; x.strokeRect(14, 14, w - 28, w - 28);
        for (var i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#c0392b' : '#2e7d4f'; x.beginPath(); x.arc(24 + i * 14.5, 24, 4, 0, 7); x.fill(); x.beginPath(); x.arc(24 + i * 14.5, w - 24, 4, 0, 7); x.fill(); }
        x.fillStyle = '#c0392b'; x.font = 'italic bold 40px Georgia'; x.fillText('L', 190, 215);
      });
      var geo = new THREE.PlaneGeometry(.26, .26, 12, 12), p = geo.attributes.position;
      for (var i = 0; i < p.count; i++) p.setZ(i, .012 * Math.sin(p.getX(i) * 30) * Math.cos(p.getY(i) * 24));
      geo.computeVertexNormals();
      var m = M(geo, new THREE.MeshStandardMaterial({ map: t, roughness: .95, side: THREE.DoubleSide }), 1, 1, 1, 0, .015, 0, -Math.PI / 2, 0, .4);
      var g = new THREE.Group(); g.add(m); return g;
    },
    anillo: function () {
      var g = new THREE.Group(), box = mat('#6e1426', .5), vel = mat('#2b0a12', .95);
      M(GB, box, .09, .045, .09, 0, .0225, 0, 0, 0, 0, g); M(GB, vel, .075, .004, .075, 0, .046, 0, 0, 0, 0, g);
      M(GB, box, .09, .045, .012, 0, .09, -.045, 0, 0, 0, g);                            // the open lid
      var gold = mat('#e0b24a', .25, { metalness: .9 });
      M(new THREE.TorusGeometry(.022, .0055, 10, 32), gold, 1, 1, 1, 0, .07, 0, 0, 0, 0, g);
      M(new THREE.OctahedronGeometry(.011), mat('#b9e3ff', .05, { metalness: .2, emissive: '#3a6a88', emissiveIntensity: .3 }), 1, 1, 1, 0, .096, 0, 0, 0, 0, g);
      g.userData.scale = 1.3;
      return g;
    },
    dibujo: function () {
      var t = canvasTex(256, 192, function (x, w, hh) {
        x.fillStyle = '#f7f1e1'; x.fillRect(0, 0, w, hh); x.lineWidth = 5; x.lineCap = 'round';
        x.strokeStyle = '#2b6cb0'; x.beginPath(); x.moveTo(10, 150); x.lineTo(246, 150); x.stroke();
        x.strokeStyle = '#b03a2e'; x.strokeRect(70, 80, 110, 70); x.beginPath(); x.moveTo(60, 84); x.lineTo(125, 34); x.lineTo(190, 84); x.stroke();
        x.strokeStyle = '#6b3f22'; x.strokeRect(112, 110, 26, 40); x.strokeStyle = '#2b6cb0'; x.strokeRect(82, 95, 20, 18); x.strokeRect(150, 95, 20, 18);
        x.strokeStyle = '#e0a800'; x.beginPath(); x.arc(215, 40, 18, 0, 7); x.stroke();
        x.strokeStyle = '#2e7d4f'; for (var i = 0; i < 8; i++) { x.beginPath(); x.moveTo(20 + i * 6, 150); x.lineTo(22 + i * 6, 136); x.stroke(); }
      });
      var g = new THREE.Group();
      M(GB, new THREE.MeshStandardMaterial({ map: t, roughness: .95 }), .26, .004, .195, 0, .002, 0, 0, 0, 0, g);
      return g;
    },
    foto: function () {
      var t = canvasTex(200, 256, function (x, w, hh) {
        var gr = x.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, '#e6d3ad'); gr.addColorStop(1, '#b89a6c'); x.fillStyle = gr; x.fillRect(0, 0, w, hh);
        x.fillStyle = '#7a5a36'; x.fillRect(30, 120, 140, 90); x.fillStyle = '#5c4026'; x.beginPath(); x.moveTo(20, 124); x.lineTo(100, 70); x.lineTo(180, 124); x.fill();
        x.fillStyle = '#3e2a17'; x.fillRect(88, 160, 26, 50); x.fillStyle = '#d9c39a'; x.fillRect(48, 140, 24, 20); x.fillRect(130, 140, 24, 20);
        x.fillStyle = 'rgba(60,40,20,.25)'; x.fillRect(0, 210, w, 46);
        x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, hh - 10);
      });
      var g = new THREE.Group(), frame = mat('#4a2e17', .45);
      var pic = M(GB, new THREE.MeshStandardMaterial({ map: t, roughness: .6 }), .15, .19, .004, 0, .12, .004, 0, 0, 0);
      var fr = new THREE.Group(); fr.add(pic);
      M(GB, frame, .19, .02, .014, 0, .225, 0, 0, 0, 0, fr); M(GB, frame, .19, .02, .014, 0, .015, 0, 0, 0, 0, fr);
      M(GB, frame, .02, .23, .014, -.085, .12, 0, 0, 0, 0, fr); M(GB, frame, .02, .23, .014, .085, .12, 0, 0, 0, 0, fr);
      M(GB, frame, .03, .16, .01, 0, .08, -.05, -.5, 0, 0, fr);                          // the stand at the back
      fr.rotation.x = -.18; g.add(fr); return g;
    },
    libro: function () {
      var g = new THREE.Group(), cov = mat('#7d1f1f', .55), paper = mat('#efe3c3', .9);
      M(GB, cov, .17, .045, .23, 0, .0225, 0, 0, 0, 0, g); M(GB, paper, .16, .037, .222, .007, .0225, 0, 0, 0, 0, g);
      M(GB, mat('#c9a14a', .3, { metalness: .6 }), .004, .03, .16, -.086, .0225, 0, 0, 0, 0, g);   // gold lines on the spine
      return g;
    }
  };

  /* ------------------------------------------------------------------ Martina, the course cat, in 3D (v3, David 2026-12-08: built in
     Blender in the style of the course drawings, lib/martina/martina-blender.glb, approved). Her clips: idle, walk, sit, jump,
     sleep, celebrate. The behaviour below (wander, jump onto furniture, nap on her cushion, be petted, celebrate) picks a clip;
     her head turns to look at you on top of the clip, and her eyes close while she purrs. Faces +Z; paws on y = 0. */
  var CAT_SCALE = .46, CAT_CLIP_SPEED = .242, CAT_WALK = .22;          // clip walk speed is in model units per second
  function Cat(url) {
    var self = this, root = this.root = new THREE.Group();
    this.J = { head: new THREE.Object3D() }; this.J.head.position.set(0, .3, .12); root.add(this.J.head);      // stand-in until loaded
    // an invisible shape round her body is what you click
    var hit = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ visible: false }));
    hit.scale.set(.2, .2, .27); hit.position.set(0, .18, 0); hit.userData.hit = { kind: 'cat' }; root.add(hit); this.meshes = [hit];
    this.goal = 'sleep'; this.walk = 0; this.purrUntil = 0; this.bounce = 0; this.lookW = 0; this.jumpT = null; this.cur = null;
    this.q = []; this.act = null; this.rest = 18; this.at = 'cushion';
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
      // closed eyes = the lids as they are in the sleep clip
      var sl = self.acts.sleep; sl.play(); self.mixer.update(0);
      self.shutPose = (self.lidBones || []).map(function (b) { return [b, b.quaternion.clone(), b.scale.clone()]; }); sl.stop();
      // which way the head looks, in its own space (she faces +Z when the root is not turned)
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
    if (name === 'jump' && this.rootBone) this.rootBone.position.copy(this.rootRest);          // the game itself carries her through the air
    // eyes closed while she purrs
    if (t < this.purrUntil && this.shutPose) this.shutPose.forEach(function (s) { s[0].quaternion.copy(s[1]); s[0].scale.copy(s[2]); });
    // she turns her head toward you (on top of the clip)
    var hb = this.headBone, want = this.look && cam && name !== 'sleep' ? 1 : 0;
    this.lookW += (want - this.lookW) * Math.min(1, (dt || 0) * 4);
    if (hb && this.headFwd && this.lookW > .01) {
      r.updateMatrixWorld(true);
      var qw = hb.getWorldQuaternion(new THREE.Quaternion()), fwd = this.headFwd.clone().applyQuaternion(qw);
      var hp = hb.getWorldPosition(new THREE.Vector3()), cp = cam.getWorldPosition(new THREE.Vector3()), to = cp.sub(hp).normalize();
      // keep it natural: at most about 60 degrees from where the clip points
      var ang = fwd.angleTo(to); if (ang > 1.05) to = fwd.clone().lerp(to, 1.05 / ang).normalize();
      var turn = new THREE.Quaternion().setFromUnitVectors(fwd, to), full = new THREE.Quaternion().slerp(turn, this.lookW);
      var nw = full.multiply(qw), pq = hb.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
      hb.quaternion.copy(pq.multiply(nw));
    }
  };
  /* where she can go: a ring of floor points round the table (clear of the family, the table, the trunk and the walls),
     and places she can jump up to. G = the game (room, trunk, player). */
  Cat.prototype.places = function (G) {
    var K = G.chest.position, kw = G.chestW, kTop = G.lidOpen ? G.chestTop * .64 : G.chestTop;
    return {
      ring: [[-2.9, 2.4], [0, 2.45], [2.9, 2.4], [3.0, .2], [2.9, -2.4], [0, -2.2], [-.9, -2.0], [-3.0, -1.95], [-3.0, .3]],
      perch: {
        cushion: { at: [-3.0, -2.35], up: [-3.45, .14, -2.95], ring: 7 },
        sideboard: { at: [-3.0, -1.75], up: [-3.7, .89, -1.8], ring: 7 },
        trunk: { at: [K.x - kw * .42, K.z + .62], up: [K.x - kw * .42, kTop, K.z + (G.lidOpen ? .2 : .02)], ring: 6 },
        chair: { at: [2.95, 1.65], up: [3.55, .47, 1.65], ring: 2 },
        window: { at: [3.3, .2], up: [4.05, 1.13, .2], ring: 3 }
      }
    };
  };
  Cat.prototype.nearestRing = function (R, x, z) { var b = 0, bd = 1e9; R.forEach(function (q, i) { var d = Math.hypot(q[0] - x, q[1] - z); if (d < bd) { bd = d; b = i; } }); return b; };
  Cat.prototype.plan = function (G) {                                                       // a short outing, then a long rest
    var P = this.places(G), R = P.ring, q = this.q, self = this, here = this.root.position;
    function walkTo(x, z) { q.push({ k: 'walk', to: [x, z] }); }
    function ringPath(fromI, toI) { var n = R.length, fw = (toI - fromI + n) % n, bw = (fromI - toI + n) % n, st = fw <= bw ? 1 : -1, i = fromI; walkTo(R[i][0], R[i][1]); while (i !== toI) { i = (i + st + n) % n; walkTo(R[i][0], R[i][1]); } }
    var cur = this.at ? P.perch[this.at] : null;
    if (cur) q.push({ k: 'jump', to: [cur.at[0], 0, cur.at[1]] });
    var startI = cur ? cur.ring : this.nearestRing(R, here.x, here.z);
    var names = ['sideboard', 'trunk', 'chair', 'window', 'floor', 'cushion'].filter(function (n) { return n !== self.at; });
    var pick = names[Math.floor(Math.random() * names.length)];
    if (this.forceNext) { pick = this.forceNext; this.forceNext = null; }
    if (pick === 'floor') { var fi = Math.floor(Math.random() * R.length); ringPath(startI, fi); q.push({ k: 'do', g: Math.random() < .5 ? 'wash' : 'sit', d: 6 + Math.random() * 5, look: true }); this.atNext = null; }
    else {
      var pp = P.perch[pick]; ringPath(startI, pp.ring);
      if (q.length >= 2 && q[q.length - 2].k === 'walk') { var l1 = q[q.length - 1].to, l0 = q[q.length - 2].to; if (l0 && Math.hypot(l0[0] - pp.at[0], l0[1] - pp.at[1]) < Math.hypot(l0[0] - l1[0], l0[1] - l1[1])) q.pop(); }   // no walking past and back
      walkTo(pp.at[0], pp.at[1]); q.push({ k: 'jump', to: pp.up, perch: pick });
      if (pick === 'cushion') q.push({ k: 'do', g: 'sleep', d: 40 + Math.random() * 30 });
      else q.push({ k: 'do', g: Math.random() < .5 ? 'wash' : 'sit', d: 8 + Math.random() * 6, look: true });
    }
  };
  Cat.prototype.faceTo = function (x, z, dt, rate) {
    var r = this.root, want = Math.atan2(x - r.position.x, z - r.position.z), d = want - r.rotation.y;
    while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
    r.rotation.y += d * Math.min(1, dt * (rate || 6)); return Math.abs(d);
  };
  Cat.prototype.update = function (dt, t, G) {
    var r = this.root, self = this, cam = G.cam; this.now = t; this.jumpT = null;
    if (this.party) {                                                                         // a celebration: hops in place, facing you
      var e = t - this.party; var pl = G.pos; this.faceTo(pl.x, pl.z, dt, 8); this.goal = e < 2.4 ? 'celebrate' : 'sit';
      this.bounce = 0; this.look = e >= 2.4; this.walk = 0;
      if (e > 5) { this.party = 0; this.bounce = 0; }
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
      var dx = a.to[0] - r.position.x, dz = a.to[1] - r.position.z, dist = Math.hypot(dx, dz);
      var pl2 = G.pos, ahead = Math.hypot(r.position.x + dx / (dist || 1) * .35 - pl2.x, r.position.z + dz / (dist || 1) * .35 - pl2.z);
      a.wait = ahead < .55;                                                                   // never walks into you: she waits
      this.goal = 'stand';
      if (!a.wait) {
        var turn = this.faceTo(a.to[0], a.to[1], dt, 7), sp = CAT_WALK * dt * (turn > .9 ? .3 : 1);
        if (dist <= sp) { r.position.x = a.to[0]; r.position.z = a.to[1]; this.act = null; }
        else { r.position.x += dx / dist * sp; r.position.z += dz / dist * sp; }
        this.phase += sp / .19 * Math.PI;
      } else { this.goal = 'sit'; this.look = true; this.faceTo(pl2.x, pl2.z, dt, 3); }
    } else if (a && a.k === 'jump') {                                                         // crouch, arc, land
      var e2 = t - a.t0, D = .6, to = new THREE.Vector3(a.to[0], a.to[1], a.to[2]);
      this.jumpT = e2 < .4 ? e2 / .4 * 10 / 30 : e2 < .4 + D ? (11 + (e2 - .4) / D * 16) / 30 : Math.min(38, 27 + (e2 - .4 - D) / .3 * 11) / 30;   // the clip's crouch, flight, landing
      if (e2 < .4) { this.goal = 'crouch'; this.faceTo(to.x, to.z, dt, 10); }
      else if (e2 < .4 + D) { this.goal = 'air'; this.fast = true; var u = (e2 - .4) / D, top = Math.max(a.from.y, to.y) + .28;
        r.position.x = a.from.x + (to.x - a.from.x) * u; r.position.z = a.from.z + (to.z - a.from.z) * u;
        r.position.y = (1 - u) * (1 - u) * a.from.y + 2 * u * (1 - u) * (top * 2 - (a.from.y + to.y) / 2) + u * u * to.y; }
      else if (e2 < .4 + D + .3) { this.fast = false; r.position.copy(to); this.goal = 'crouch'; }
      else { this.act = null; this.at = a.perch || null; if (a.perch) { var c = G.room || { x: 0, z: 0 }; a.faceCenter = true; } }
    } else if (a && a.k === 'do') {
      this.goal = a.g; this.look = !!a.look && a.g !== 'wash';
      if (this.at && this.at !== 'cushion') this.faceTo(0, .5, dt, 2);
      if (t > a.until) { this.act = null; if (!this.q.length) this.rest = a.g === 'sleep' ? 0 : 10 + Math.random() * 12; }   // short outings, long rests
    }
    this.apply(t, cam, dt);
  };
  Cat.prototype.hopDown = function (G, t) {                                                 // the lid opened under her: she hops down to the floor
    var pp = this.places(G).perch.trunk; this.q = []; this.at = null; this.petUntil = 0;
    this.act = { k: 'jump', to: [pp.at[0], 0, pp.at[1]], t0: t, from: this.root.position.clone() }; this.rest = 8;
  };
  Cat.prototype.pet = function (t) { this.petUntil = t + 5; this.purrUntil = t + 2.6; if (this.act && this.act.k === 'walk') { this.q.unshift(this.act); this.act = null; } };
  Cat.prototype.celebrate = function (t) { this.party = t; if (this.act && this.act.k === 'walk') { this.q.unshift(this.act); this.act = null; } };

  /* ------------------------------------------------------------------ people */
  var MIXERS = [];
  function Person(gltf, p) {
    var m = this.model = gltf.scene; this.p = p; this.root = new THREE.Group(); this.root.add(m);
    m.traverse(function (x) { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; x.frustumCulled = false; } });
    this.mixer = new THREE.AnimationMixer(m); MIXERS.push(this.mixer);
    var clips = {}; gltf.animations.forEach(function (c) { clips[c.name] = c; }); this.clips = clips;
    var self = this; this.bones = {};
    m.traverse(function (b) { if (!b.isBone && !/Bip0/.test(b.name)) return; var n = b.name; if (/[ _]Pelvis$/.test(n)) self.bones.pelvis = b; else if (/[ _]Head$/.test(n)) self.bones.head = b; else if (/[ _]L[ _]Hand$/.test(n)) self.bones.lh = b; else if (/[ _]R[ _]Hand$/.test(n)) self.bones.rh = b; });
    this.idle = this.mixer.clipAction(clips.sit_idle); this.talk = clips.sit_talk ? this.mixer.clipAction(clips.sit_talk) : null;
    this.idle.play(); this.idle.time = Math.random() * 3; this.cur = this.idle;
  }
  Person.prototype.speak = function (on) {
    var to = on && this.talk ? this.talk : this.idle; if (to === this.cur) return;
    to.reset(); to.enabled = true; to.setEffectiveWeight(1); to.play(); this.cur.crossFadeTo(to, .4, false); this.cur = to;
  };

  /* ------------------------------------------------------------------ the game */
  function Game(root, cfgPath, base) {
    if (/[?&]qfdebug/.test(location.search)) window.__qf = this;                              // test hook for checking the game in a browser
    this.rootEl = root; this.cfgPath = cfgPath; this.base = base; this.key = 'quienfue:' + cfgPath;
    this.keys = {}; this.yaw = 0; this.pitch = -.12; this.pos = null; this.held = null; this.people = {}; this.objs = {};
    this.build();
  }
  var G = Game.prototype;

  G.build = function () {
    var self = this, box = this.box = h('div', 'qf', null, this.rootEl);
    var head = h('div', 'qf-head', null, box);
    this.titleEl = h('div', 'qf-title', 'El baúl de los recuerdos · ¿Quién fue?<small>Loading…</small>', head);
    var btns = h('div', 'qf-btns', null, head);
    var mu = h('button', 'qf-hb', muted ? '&#128263; Sound off' : '&#128264; Sound on', btns); mu.type = 'button';
    mu.onclick = function () { muted = !muted; mu.innerHTML = muted ? '&#128263; Sound off' : '&#128264; Sound on'; try { localStorage.setItem('dg-muted', muted ? '1' : '0'); } catch (e) {} if (MASTER) MASTER.gain.value = muted ? 0 : 1; if (self.au) self.au.muted = muted; if (self.purrAu) self.purrAu.muted = muted; self.stage.focus(); };
    if (document.fullscreenEnabled && box.requestFullscreen) { var fs = h('button', 'qf-hb', '&#x26F6; Full screen', btns); fs.type = 'button'; fs.onclick = function () { if (document.fullscreenElement) document.exitFullscreen(); else box.requestFullscreen().catch(function () {}); }; }
    var so = h('button', 'qf-hb', '&#8635; Start over', btns); so.type = 'button'; so.onclick = function () { self.confirmRestart(); };
    this.stage = h('div', 'qf-stage', null, box); this.stage.tabIndex = 0; this.stage.setAttribute('aria-label', 'The dining room. Use W A S D or the arrow keys to walk.');
    this.loadEl = h('div', 'qf-load', 'Setting the table…', this.stage);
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

  /* ---------- the room */
  G.start3d = function () {
    var self = this;
    GB = new THREE.BoxGeometry(1, 1, 1); GC = new THREE.CylinderGeometry(1, 1, 1, 28);
    var r = this.r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.1;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.stage.insertBefore(r.domElement, this.stage.firstChild);
    var S = this.scene = new THREE.Scene(); S.background = new THREE.Color('#2b1d12');
    this.cam = new THREE.PerspectiveCamera(62, 16 / 9, .05, 60); S.add(this.cam);
    this.sizeStage(); window.addEventListener('resize', function () { self.sizeStage(); }); document.addEventListener('fullscreenchange', function () { setTimeout(function () { self.sizeStage(); }, 60); });
    // light: warm afternoon sun through the window on the right wall, soft fill from the room
    S.add(new THREE.HemisphereLight('#fff1d8', '#6a5038', 1.5));
    var sun = this.sun = new THREE.DirectionalLight('#ffe2b0', 2.1); sun.position.set(6, 5.5, 1.5); sun.target.position.set(-.5, 0, -.3); S.add(sun); S.add(sun.target);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); var sc = sun.shadow.camera; sc.left = -5; sc.right = 5; sc.top = 5; sc.bottom = -5; sc.near = 1; sc.far = 16; sun.shadow.bias = -.0005; sun.shadow.normalBias = .02;
    var lamp = new THREE.PointLight('#ffcf8a', 9, 8, 1.5); lamp.position.set(-.3, 2.5, .8); S.add(lamp);
    var RW = this.RW = 4, RD = this.RD = 3.5, RH = 3.2;
    var TL = new THREE.TextureLoader(), C = DIR + 'lib/comedor/tex/';
    function tex(f, rx, ry, srgb) { var t = TL.load(C + f); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
    var floorM = new THREE.MeshStandardMaterial({ map: tex('plank_flooring_02_diff_1k.jpg', 3, 3, true), normalMap: tex('plank_flooring_02_nor_gl_1k.jpg', 3, 3), roughness: .75, color: '#d9b48a' });
    var fl = M(new THREE.PlaneGeometry(RW * 2, RD * 2), floorM, 1, 1, 1, 0, 0, 0, -Math.PI / 2, 0, 0, S); fl.castShadow = false;
    var wallM = function (w) { return new THREE.MeshStandardMaterial({ map: tex('beige_wall_001_diff_1k.jpg', w / 2.2, RH / 2.2, true), normalMap: tex('beige_wall_001_nor_gl_1k.jpg', w / 2.2, RH / 2.2), roughness: .95, color: '#f3dcc0' }); };
    function wall(w, x, z, ry) { var m = M(new THREE.PlaneGeometry(w, RH), wallM(w), 1, 1, 1, x, RH / 2, z, 0, ry, 0, S); m.castShadow = false; return m; }
    wall(RW * 2, 0, -RD, 0); wall(RW * 2, 0, RD, Math.PI); wall(RD * 2, -RW, 0, Math.PI / 2);
    // the right wall has a real opening for the window (no glass painted over the plaster)
    var WIN = this.WIN = { z: .2, y: 1.75, W: 1.0, H: 1.25, D: .24 };
    var sh = new THREE.Shape(); sh.moveTo(-RD, 0); sh.lineTo(RD, 0); sh.lineTo(RD, RH); sh.lineTo(-RD, RH); sh.lineTo(-RD, 0);
    var hole = new THREE.Path(), hx0 = WIN.z - WIN.W / 2, hx1 = WIN.z + WIN.W / 2, hy0 = WIN.y - WIN.H / 2, hy1 = WIN.y + WIN.H / 2;
    hole.moveTo(hx0, hy0); hole.lineTo(hx0, hy1); hole.lineTo(hx1, hy1); hole.lineTo(hx1, hy0); hole.lineTo(hx0, hy0); sh.holes.push(hole);
    var rwM = new THREE.MeshStandardMaterial({ map: tex('beige_wall_001_diff_1k.jpg', 1 / 2.2, 1 / 2.2, true), normalMap: tex('beige_wall_001_nor_gl_1k.jpg', 1 / 2.2, 1 / 2.2), roughness: .95, color: '#f3dcc0' });
    var rw = M(new THREE.ShapeGeometry(sh), rwM, 1, 1, 1, RW, 0, 0, 0, -Math.PI / 2, 0, S); rw.castShadow = false;
    var ceil = M(new THREE.PlaneGeometry(RW * 2, RD * 2), mat('#e9dcc6', .95), 1, 1, 1, 0, RH, 0, Math.PI / 2, 0, 0, S); ceil.castShadow = false;
    // dark wooden beams (vigas) across the ceiling, a skirting board and a painted band (guardapolvo) round the walls
    var beam = mat('#4a2e1a', .8);
    for (var i = -3; i <= 3; i++) M(GB, beam, .16, .2, RD * 2, i * 1.15, RH - .1, 0, 0, 0, 0, S).castShadow = false;
    var band = mat('#8c3b26', .85), skirt = mat('#3d2716', .7);
    [[RW * 2, 0, -RD + .01, 0], [RW * 2, 0, RD - .01, 0], [RD * 2, -RW + .01, 0, 1], [RD * 2, RW - .01, 0, 1]].forEach(function (q) {
      var sx = q[3] ? .02 : q[0], sz = q[3] ? q[0] : .02;
      M(GB, band, sx, .9, sz, q[1], .45, q[2], 0, 0, 0, S).castShadow = false;
      M(GB, skirt, q[3] ? .04 : sx, .12, q[3] ? sz : .04, q[1], .06, q[2], 0, 0, 0, S).castShadow = false;
      M(GB, mat('#e2b96b', .5), q[3] ? .03 : sx, .03, q[3] ? sz : .03, q[1], .9, q[2], 0, 0, 0, S).castShadow = false;
    });
    this.window(S); this.decor(S);
    // the crosshair, overlays
    h('div', 'qf-cross', null, this.stage);
    this.objEl = h('div', 'qf-obj', '', this.stage); this.progEl = h('div', 'qf-prog', '', this.stage);
    this.helpEl = h('div', 'qf-help', '', this.stage); this.showHelp(true);
    this.panel = h('div', 'qf-panel', null, this.stage); this.chooseEl = h('div', 'qf-choose', null, this.stage);
    this.tip = h('div', 'qf-tip', '', this.stage); this.focusEl = h('div', 'qf-focus', 'Click the room to use the keys again', this.stage);
    this.labelLayer = h('div', '', null, this.stage); this.labelLayer.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:1';
    this.ray = new THREE.Raycaster(); this.mouse = null;
    this.controls();
    this.pos = new THREE.Vector3(-2.4, 1.55, 2.5); this.yaw = -.3; this.pitch = -.16;   // the door: front left corner, the trunk ahead, the family on the right
    var last = null; this.onScreen = true;
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { self.onScreen = es[0].isIntersecting; }).observe(this.stage);
    function loop(t) { if (last == null) last = t; var dt = Math.min(.05, (t - last) / 1000); last = t; if (self.onScreen) self.frame(dt, t / 1000); requestAnimationFrame(loop); }
    requestAnimationFrame(loop);
  };
  G.window = function (S) {
    // a window set into the right wall: a recess (the wall's thickness), glass at the back of it, a wooden frame and a sill.
    // The view (bright sky and street, or a picture from the config) is only drawn behind the opening.
    var self = this, Wn = this.WIN, W = Wn.W, H = Wn.H, D = Wn.D, grp = new THREE.Group(); grp.position.set(this.RW, Wn.y, Wn.z); grp.rotation.y = -Math.PI / 2; S.add(grp);
    var view = canvasTex(256, 320, function (c, w, hh) {
      var g = c.createLinearGradient(0, 0, 0, hh * .7); g.addColorStop(0, '#8cc8f2'); g.addColorStop(1, '#e3f1fb'); c.fillStyle = g; c.fillRect(0, 0, w, hh);
      c.fillStyle = '#e9c79a'; c.fillRect(0, hh * .55, w, hh * .45); c.fillStyle = '#d2a774'; c.fillRect(0, hh * .55, w * .4, hh * .2); c.fillStyle = '#f2e2c4'; c.fillRect(w * .4, hh * .5, w * .6, hh * .25);
      c.fillStyle = '#c9b38e'; c.fillRect(0, hh * .8, w, hh * .2);
    });
    var vm = new THREE.MeshBasicMaterial({ map: view, toneMapped: false });
    if (this.cfg.window) { var t = new THREE.TextureLoader().load(this.base + this.cfg.window); t.colorSpace = THREE.SRGBColorSpace; vm.map = t; }
    var pane = new THREE.Mesh(new THREE.PlaneGeometry(W, H), vm); pane.position.z = -D; grp.add(pane);       // faces into the room only
    var rev = mat('#e6cfae', .95), fr = mat('#5a3a22', .6);
    // the reveal: four plaster faces lining the opening, from the wall surface back to the glass
    M(GB, rev, W, .02, D, 0, H / 2 + .01, -D / 2, 0, 0, 0, grp).castShadow = false; M(GB, rev, W, .02, D, 0, -H / 2 - .01, -D / 2, 0, 0, 0, grp).castShadow = false;
    M(GB, rev, .02, H, D, -W / 2 - .01, 0, -D / 2, 0, 0, 0, grp).castShadow = false; M(GB, rev, .02, H, D, W / 2 + .01, 0, -D / 2, 0, 0, 0, grp).castShadow = false;
    // the window frame at the glass, with a cross of glazing bars
    var fz = -D + .03;
    M(GB, fr, W, .06, .05, 0, H / 2 - .03, fz, 0, 0, 0, grp); M(GB, fr, W, .06, .05, 0, -H / 2 + .03, fz, 0, 0, 0, grp);
    M(GB, fr, .06, H, .05, -W / 2 + .03, 0, fz, 0, 0, 0, grp); M(GB, fr, .06, H, .05, W / 2 - .03, 0, fz, 0, 0, 0, grp);
    M(GB, fr, .035, H, .03, 0, 0, fz, 0, 0, 0, grp); M(GB, fr, W, .035, .03, 0, .15, fz, 0, 0, 0, grp);
    // a flat wooden trim on the wall round the opening, and a sill that runs into the recess and a little into the room
    var tw = .07;
    M(GB, fr, W + tw * 2, tw, .02, 0, H / 2 + tw / 2, .012, 0, 0, 0, grp); M(GB, fr, tw, H, .02, -W / 2 - tw / 2, 0, .012, 0, 0, 0, grp); M(GB, fr, tw, H, .02, W / 2 + tw / 2, 0, .012, 0, 0, 0, grp);
    M(GB, fr, W + .2, .045, D + .1, 0, -H / 2 - .022, -D / 2 + .05, 0, 0, 0, grp);
    var glow = new THREE.PointLight('#ffe7bd', 3, 4, 2); glow.position.set(this.RW - .7, Wn.y, Wn.z); S.add(glow);
  };
  G.decor = function (S) {
    var self = this, TL = new THREE.TextureLoader();
    // two framed paintings (public domain), sized from the picture's own proportions
    (this.cfg.paintings || []).forEach(function (pt) {
      TL.load(self.base + pt.img, function (t) {
        t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
        var w = pt.w || 1.2, hh = w * t.image.height / t.image.width, g = new THREE.Group();
        var pic = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), new THREE.MeshStandardMaterial({ map: t, roughness: .55 })); pic.position.z = .03; g.add(pic);
        var gold = mat('#a07a35', .35, { metalness: .6 }), f = .07;
        M(GB, gold, w + f * 2, f, .05, 0, hh / 2 + f / 2, .02, 0, 0, 0, g); M(GB, gold, w + f * 2, f, .05, 0, -hh / 2 - f / 2, .02, 0, 0, 0, g);
        M(GB, gold, f, hh, .05, -w / 2 - f / 2, 0, .02, 0, 0, 0, g); M(GB, gold, f, hh, .05, w / 2 + f / 2, 0, .02, 0, 0, 0, g);
        if (pt.wall === 'left') { g.position.set(-self.RW + .01, 1.85, pt.x || 0); g.rotation.y = Math.PI / 2; }
        else { g.position.set(pt.x || 0, 1.85, -self.RD + .01); }
        S.add(g);
      });
    });
    // Martina the cat asleep on a cushion in the corner (3D, see Cat above)
    var cat = this.cfg.cat, cx = -this.RW + .55, cz = -this.RD + .55;
    var cush = M(new THREE.CylinderGeometry(.36, .4, .14, 32), mat('#8e2236', .9), 1, 1, 1, cx, .07, cz, 0, 0, 0, S);
    M(new THREE.TorusGeometry(.37, .03, 8, 40), mat('#e2b96b', .6), 1, 1, 1, cx, .13, cz, Math.PI / 2, 0, 0, S);
    this.obstacles = [];
    this.obstacles.push([cx - .45, cx + .45, cz - .45, cz + .45]);
    var mc = this.cat3d = new Cat(DIR + 'lib/martina/martina-blender.glb'); mc.root.position.set(cx, .14, cz); mc.root.rotation.y = Math.atan2(-cx, -cz) + .9; S.add(mc.root);
    this.hits = mc.meshes.slice();                                                        // only her body is clickable
    // a sideboard (aparador) against the left wall with clay cups and a jug: a little life in the room
    var sb = new THREE.Group(); sb.position.set(-this.RW + .3, 0, -1.6); S.add(sb);
    var wood = mat('#5a3820', .6);
    M(GB, wood, .5, .85, 1.5, 0, .425, 0, 0, 0, 0, sb); M(GB, mat('#432914', .5), .54, .04, 1.56, 0, .87, 0, 0, 0, 0, sb);
    for (var k = 0; k < 2; k++) M(GB, mat('#4d301a', .55), .02, .6, .62, .26, .45, -.36 + k * .72, 0, 0, 0, sb);
    var clay = mat('#a4552f', .8);
    M(new THREE.CylinderGeometry(.09, .12, .28, 20), clay, 1, 1, 1, 0, 1.03, -.45, 0, 0, 0, sb);
    for (k = 0; k < 3; k++) M(new THREE.CylinderGeometry(.04, .033, .08, 16), clay, 1, 1, 1, .02, .93, .1 + k * .14, 0, 0, 0, sb);
    this.obstacles.push([-this.RW, -this.RW + .62, -2.45, -.75]);
  };

  /* ---------- loading the models */
  G.loadAll = function () {
    var self = this, L = new THREE.GLTFLoader(), cfg = this.cfg;
    function glb(url) { return new Promise(function (ok, no) { L.load(url, ok, undefined, no); }); }
    var jobs = [glb(DIR + 'lib/comedor/painted_wooden_table.glb'), glb(DIR + 'lib/comedor/painted_wooden_chair_01.glb'), glb(DIR + 'lib/comedor/treasure_chest.glb')]
      .concat(cfg.people.map(function (p) { return glb(DIR + 'lib/people/' + p.model + '.glb'); }));
    Promise.all(jobs).then(function (res) {
      self.furnish(res[0], res[1], res[2]);
      cfg.people.forEach(function (p, i) { self.seat(p, res[3 + i]); });
      self.makeObjects();
      self.loadEl.remove();
      self.restore();
      self.ready = true;
      window.QF_READY = true;
    }).catch(function (e) { self.loadEl.textContent = 'The game could not load the room.'; if (window.console) console.error(e); });
  };
  function bbox(o) { o.updateMatrixWorld(true); return new THREE.Box3().setFromObject(o); }
  G.furnish = function (tableG, chairG, chestG) {
    var S = this.scene, self = this;
    // the table: scaled to a 0.76 m dining height, 2.3 x 1.1 m; a white tablecloth with a short drop
    var T = tableG.scene, b = bbox(T), sz = b.getSize(new THREE.Vector3());
    var TOP = this.TOP = .76, TLx = 2.3, TLz = 1.1;
    T.scale.set(TLx / sz.x, TOP / sz.y, TLz / sz.z); b = bbox(T); T.position.set(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2);
    T.traverse(function (x) { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; x.material.color.set('#b89670'); } });
    S.add(T); this.table = { x0: -TLx / 2, x1: TLx / 2, z0: -TLz / 2, z1: TLz / 2 };
    var clothT = canvasTex(512, 256, function (c, w, hh) {
      c.fillStyle = '#fbf8f0'; c.fillRect(0, 0, w, hh);
      c.strokeStyle = 'rgba(190,60,60,.55)'; c.lineWidth = 3; c.strokeRect(10, 10, w - 20, hh - 20);
      for (var i = 0; i < 40; i++) { c.fillStyle = i % 3 ? 'rgba(190,60,60,.5)' : 'rgba(46,125,79,.5)'; c.beginPath(); c.arc(16 + i * 12.4, 22, 3, 0, 7); c.fill(); c.beginPath(); c.arc(16 + i * 12.4, hh - 22, 3, 0, 7); c.fill(); }
    });
    var cloth = new THREE.MeshStandardMaterial({ map: clothT, roughness: .95 }), plain = mat('#f8f4ea', .95);
    var top = M(GB, [plain, plain, cloth, plain, plain, plain], TLx + .12, .006, TLz + .12, 0, TOP + .004, 0, 0, 0, 0, S);
    M(GB, plain, TLx + .12, .07, .006, 0, TOP - .03, TLz / 2 + .06, 0, 0, 0, S); M(GB, plain, TLx + .12, .07, .006, 0, TOP - .03, -TLz / 2 - .06, 0, 0, 0, S);
    M(GB, plain, .006, .07, TLz + .12, TLx / 2 + .06, TOP - .03, 0, 0, 0, 0, S); M(GB, plain, .006, .07, TLz + .12, -TLx / 2 - .06, TOP - .03, 0, 0, 0, 0, S);
    // after-lunch things on the table: a clay jug, cups, a plate of pan dulce
    var clay = mat('#a4552f', .8), talav = mat('#f1ecdf', .4);
    M(new THREE.SphereGeometry(.09, 20, 14), clay, 1, 1.05, 1, 0, TOP + .09, 0, 0, 0, 0, S); M(new THREE.CylinderGeometry(.045, .055, .1, 18), clay, 1, 1, 1, 0, TOP + .21, 0, 0, 0, 0, S);
    M(new THREE.TorusGeometry(.05, .011, 8, 20, Math.PI * 1.2), clay, 1, 1, 1, .085, TOP + .15, 0, 0, 0, -1.2, S);   // a clay jug (jarra) with a handle
    M(new THREE.CylinderGeometry(.16, .12, .03, 28), talav, 1, 1, 1, .45, TOP + .02, -.05, 0, 0, 0, S);
    for (var i = 0; i < 3; i++) M(new THREE.SphereGeometry(.045, 14, 10), mat('#c98a4a', .8), 1, .55, 1, .41 + i * .05, TOP + .05, -.05 + (i % 2) * .05, 0, 0, 0, S);
    this.tableHit = top;
    // chairs and people come next (seat()); keep the chair model to clone
    this.chairProto = chairG.scene; this.chairProto.traverse(function (x) { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; x.material.color.set('#8a5a35'); } });
    var cb = bbox(this.chairProto), csz = cb.getSize(new THREE.Vector3());
    this.chairProto.position.set(-(cb.min.x + cb.max.x) / 2, -cb.min.y, -(cb.min.z + cb.max.z) / 2);
    this.chairSize = csz;
    var ec = this.chairProto.clone(), ecg = new THREE.Group(); ecg.add(ec); ec.rotation.y = this.CHAIR_RY || 0; ecg.position.set(3.55, 0, 1.65); ecg.rotation.y = -Math.PI / 2; S.add(ecg);   // an empty chair by the window
    this.obstacles.push([3.25, 3.85, 1.35, 1.95]);
    // the trunk against the back wall, lid hinged at the back
    var K = this.chest = new THREE.Group(), cs = chestG.scene; K.add(cs); cs.scale.setScalar(1.55);
    cs.traverse(function (x) { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } if (/lid/i.test(x.name)) self.lid = x; });
    var kb = bbox(K); K.position.set(-1.95, 0, -this.RD + .72); S.add(K);
    this.chestMats = []; cs.traverse(function (x) { if (x.isMesh) [].concat(x.material).forEach(function (mm) { if (mm.emissive && self.chestMats.indexOf(mm) < 0) self.chestMats.push(mm); }); });
    this.trunkLabel = h('div', 'qf-label trunk', 'el baúl', this.labelLayer); this.arrowEl = h('div', 'qf-arrow', '<span>&#10140;</span><b>el baúl</b>', this.stage);
    this.chestTop = kb.max.y; this.chestW = kb.max.x - kb.min.x; this.chestD = kb.max.z - kb.min.z;
    this.lidAngle = 0; this.lidOpen = false;
    K.traverse(function (x) { if (x.isMesh) { x.userData.hit = { kind: 'trunk' }; self.hits.push(x); } });
    this.obstacles.push([K.position.x - this.chestW / 2 - .05, K.position.x + this.chestW / 2 + .05, K.position.z - this.chestD / 2 - .05, K.position.z + this.chestD / 2 + .05]);
    this.obstacles.push([this.table.x0 - .78, this.table.x1 + .78, this.table.z0 - .72, this.table.z1 + .72]);
  };
  // where each person sits: hips over the chair seat, facing the table; the hands rest just inside the table edge
  G.seatSpot = function (seat) {
    var t = this.table;
    return {
      head: { x: t.x0, z: 0, ry: Math.PI / 2, nx: 1, nz: 0 },
      foot: { x: t.x1, z: 0, ry: -Math.PI / 2, nx: -1, nz: 0 },
      back1: { x: -.5, z: t.z0, ry: 0, nx: 0, nz: 1 },
      back2: { x: .5, z: t.z0, ry: 0, nx: 0, nz: 1 },
      front1: { x: -.5, z: t.z1, ry: Math.PI, nx: 0, nz: -1 },
      front2: { x: .5, z: t.z1, ry: Math.PI, nx: 0, nz: -1 }
    }[seat];
  };
  G.seat = function (p, gltf) {
    var S = this.scene, per = new Person(gltf, p), sp = this.seatSpot(p.seat);
    per.mixer.update(0); per.root.updateMatrixWorld(true);
    // measure the seated pose (character faces +Z): hips, hands
    var v = new THREE.Vector3(), hip = per.bones.pelvis.getWorldPosition(new THREE.Vector3());
    var lh = per.bones.lh.getWorldPosition(new THREE.Vector3()), rh = per.bones.rh.getWorldPosition(v.clone());
    var handZ = (lh.z + rh.z) / 2 - hip.z, handY = Math.min(lh.y, rh.y);
    var lift = Math.max(0, this.TOP + .05 - handY);                                     // children sit on a cushion so their hands reach the table
    lift = Math.min(lift, .22);
    var back = clamp(handZ - .12, .18, .6);                                               // hips this far from the table edge
    var g = new THREE.Group(); g.position.set(sp.x - sp.nx * back, 0, sp.z - sp.nz * back); g.rotation.y = sp.ry; S.add(g);
    per.root.position.set(-hip.x, lift, -hip.z); g.add(per.root);
    // the chair, centred a little behind the hips, facing the table
    var ch = new THREE.Group(), c = this.chairProto.clone(); ch.add(c); c.rotation.y = this.CHAIR_RY || 0;
    ch.position.set(0, 0, -.06); g.add(ch);
    if (lift > .02) M(new THREE.BoxGeometry(.4, lift, .4), mat('#8e2236', .9), 1, 1, 1, 0, .46 + lift / 2 - .02, -.04, 0, 0, 0, g);   // the cushion
    // a tall invisible box to click on
    var hit = new THREE.Mesh(new THREE.BoxGeometry(.6, 1.45, .7), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(0, .72, .02); g.add(hit);
    hit.userData.hit = { kind: 'person', id: p.id }; this.hits.push(hit);
    per.group = g; per.lift = lift; per.handY = handY;
    // where their objects go on the table: just inside the edge in front of them
    per.spot = new THREE.Vector3(sp.x + sp.nx * .28, this.TOP + .008, sp.z + sp.nz * .28); per.tan = new THREE.Vector3(-sp.nz, 0, sp.nx); per.ry = sp.ry; per.count = 0;
    var lab = h('div', 'qf-label', esc(p.name) + ' · ' + esc(p.word), this.labelLayer); per.label = lab;
    per.mats = []; per.model.traverse(function (x) { if (x.isMesh) [].concat(x.material).forEach(function (mm) { if (mm.emissive && per.mats.indexOf(mm) < 0) per.mats.push(mm); }); });
    this.people[p.id] = per;
  };
  var SLOTS = ['carta', 'foto', 'cuaderno', 'panuelo', 'anillo', 'moneda', 'dibujo', 'libro'];   // back row (tall things), then front row (flat things)
  G.makeObjects = function () {
    var self = this, K = this.chest;
    this.cfg.objects.forEach(function (o, i) {
      var g = MAKE[o.id] ? MAKE[o.id]() : new THREE.Group(); var s = (g.userData.scale || 1) * 1.3; g.scale.setScalar(s); g.userData.baseScale = s;
      g.traverse(function (x) { if (x.isMesh) { x.castShadow = true; x.userData.hit = { kind: 'obj', id: o.id }; self.hits.push(x); } });
      var ob = { cfg: o, g: g, home: null, where: 'trunk', tries: 0, tries2: 0 };
      // in the trunk: two rows of four, resting on the top layer of things inside
      var slot = SLOTS.indexOf(o.id); if (slot < 0) slot = i; var col = slot % 4, row = Math.floor(slot / 4), lx = (col - 1.5) * (self.chestW * .225), lz = (row - .5) * (self.chestD * .4) + .02;
      ob.home = new THREE.Vector3(K.position.x + lx, self.chestTop - .16, K.position.z + lz); ob.homeRy = (rnd(i, 3) - .5) * .8;
      g.position.copy(ob.home); g.rotation.y = ob.homeRy; self.scene.add(g);
      self.objs[o.id] = ob;
    });
    // a bed of old cloth inside the trunk for the objects to lie on
    M(GB, mat('#6b4a2e', .95), this.chestW * .86, .02, this.chestD * .7, K.position.x, this.chestTop - .17, K.position.z + .02, 0, 0, 0, this.scene).castShadow = false;
  };

  /* ---------- controls */
  G.controls = function () {
    var self = this, cv = this.r.domElement, st = this.stage;
    var KEYS = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'tl', ArrowLeft: 'tl', KeyD: 'tr', ArrowRight: 'tr' };   // A, D and the side arrows turn the view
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
    cv.addEventListener('pointerdown', function (e) { ctx(); st.focus({ preventScroll: true }); down = { x: e.clientX, y: e.clientY, moved: 0, id: e.pointerId }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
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
    this.ray.setFromCamera(ndc, this.cam); this.ray.camera = this.cam;
    var hs = this.ray.intersectObjects(this.hits, false), best = null, seen = {};
    for (var i = 0; i < hs.length; i++) {
      var d = hs[i].object.userData.hit; if (!d) continue;
      if (best && hs[i].distance > best.dist) break;                                      // nothing further can be nearer
      if (d.kind === 'obj' && this.held && this.held.cfg.id === d.id) continue;            // the thing in your hands
      if (d.kind === 'obj' && !this.objs[d.id].g.visible) continue;                       // hidden inside the closed trunk
      var c = { kind: d.kind, id: d.id, dist: hs[i].distance, point: hs[i].point };
      if (d.kind === 'person') {                                                          // the box only says 'near': the body itself must be under the pointer
        if (seen[d.id]) continue; seen[d.id] = 1;
        var body = this.ray.intersectObject(this.people[d.id].model, true);
        if (!body.length) continue;
        c.dist = body[0].distance; c.point = body[0].point;
      }
      if (!best || c.dist < best.dist) best = c;
    }
    return best;
  };
  G.mouseTarget = function () { return this.mouse ? this.pick(new THREE.Vector2(this.mouse.x, this.mouse.y)) : this.centerTarget(); };
  G.centerTarget = function () { return this.pick(new THREE.Vector2(0, 0)); };
  G.reach = function () { return Infinity; };   // clicking selects from any distance (David 2026-12-08)
  G.tipFor = function (t) {
    if (!t) return '';
    if (t.kind === 'person') { var p = this.cfgPerson(t.id); return this.held ? 'Give <i>' + esc(this.held.cfg.es) + '</i> to <i>' + esc(p.word) + '</i>' : 'Talk to <i>' + esc(p.word) + '</i>'; }
    if (t.kind === 'trunk') return this.lidOpen ? '<i>el baúl</i>' : 'Open <i>el baúl</i>';
    if (t.kind === 'obj') { var o = this.objs[t.id]; return o.where === 'trunk' ? 'Take <i>' + esc(o.cfg.es) + '</i>' : '<i>' + esc(o.cfg.es) + '</i>'; }
    if (t.kind === 'cat') return 'Pet <i>Martina</i>';
    return '';
  };
  G.cfgPerson = function (id) { for (var i = 0; i < this.cfg.people.length; i++) if (this.cfg.people[i].id === id) return this.cfg.people[i]; return null; };

  /* ---------- each frame */
  G.frame = function (dt, t) {
    var self = this;
    if (this.pos) {
      var k = this.keys, sp = 1.9 * dt, f = (k.f ? 1 : 0) - (k.b ? 1 : 0), s = 0;
      if (k.tl) this.yaw += 1.9 * dt; if (k.tr) this.yaw -= 1.9 * dt;
      if (f || s) {
        var fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw), rx = Math.cos(this.yaw), rz = -Math.sin(this.yaw), n = Math.hypot(f, s);
        this.move((fx * f + rx * s) / n * sp, (fz * f + rz * s) / n * sp);
      }
      this.cam.position.copy(this.pos);
      this.cam.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    }
    MIXERS.forEach(function (m) { m.update(dt); });
    if (this.cat3d && this.ready) this.cat3d.update(dt, t, this);
    if (this.chestMats) { var gl = this.lidOpen ? 0 : .22 + .18 * Math.sin(t * 3); this.chestMats.forEach(function (m) { m.emissive.setRGB(gl, gl * .62, gl * .2); }); }
    if (this.objs) { var shut = this.lidAngle > -.9, ok2 = this.objs; Object.keys(ok2).forEach(function (id) { var o = ok2[id]; o.g.visible = !(shut && o.where === 'trunk'); }); }   // nothing shows through a closed lid
    if (this.lid) { var goal = this.lidOpen ? -1.75 : 0; this.lidAngle += (goal - this.lidAngle) * Math.min(1, dt * 3); this.lid.rotation.x = this.lidAngle; }
    if (this.tweens) this.tweens = this.tweens.filter(function (tw) { return tw(dt); });
    if (this.held) { var g = this.held.g; g.position.set(.3, -.14 + Math.sin(t * 2.2) * .008, -.6); g.rotation.set(.75, -.45 + Math.sin(t * 1.3) * .05, 0); }
    // labels over heads
    if (this.ready) {
      var w = this.stage.clientWidth, hh = this.stage.clientHeight, v = new THREE.Vector3();
      Object.keys(this.people).forEach(function (id) {
        var p = self.people[id]; p.bones.head.getWorldPosition(v); v.y += .3;
        var d = v.distanceTo(self.cam.position); v.project(self.cam);
        var show = !self.cardEl && v.z < 1 && d < 9 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
        p.label.style.display = show ? 'block' : 'none';
        if (show) { p.label.style.left = ((v.x + 1) / 2 * w) + 'px'; p.label.style.top = ((1 - v.y) / 2 * hh) + 'px'; p.label.classList.toggle('met', !!(self.state && self.state.met.indexOf(id) >= 0)); }
      });
      // the trunk's label until it is opened; an arrow at the edge when the objective is to open it and it is off screen
      var tv = this.chest.position.clone(); tv.y = this.chestTop + .35; var tp = tv.clone().project(this.cam), onS = tp.z < 1 && Math.abs(tp.x) < .95 && Math.abs(tp.y) < .95;
      this.trunkLabel.style.display = !this.lidOpen && onS && !this.cardEl ? 'block' : 'none';
      if (onS) { this.trunkLabel.style.left = ((tp.x + 1) / 2 * w) + 'px'; this.trunkLabel.style.top = ((1 - tp.y) / 2 * hh) + 'px'; }
      var wantT = !this.lidOpen && this.state && this.state.stage === 'meet' && this.state.met.length >= this.cfg.people.length && !this.cardEl;
      if (wantT && !onS) {
        var cv2 = tv.clone().applyMatrix4(this.cam.matrixWorldInverse), ax = cv2.x, ay = -cv2.y; if (cv2.z > 0 && Math.abs(ax) < .01) ax = .01;
        var an = Math.atan2(ay, ax), cxp = w / 2 + Math.cos(an) * (w / 2 - 50), cyp = hh / 2 + Math.sin(an) * (hh / 2 - 50);
        cxp = clamp(cxp, 50, w - 50); cyp = clamp(cyp, 60, hh - 60);
        this.arrowEl.style.display = 'block'; this.arrowEl.style.left = cxp + 'px'; this.arrowEl.style.top = cyp + 'px'; this.arrowEl.firstChild.style.transform = ''; this.arrowEl.firstChild.style.rotate = (an * 180 / Math.PI) + 'deg';
      } else this.arrowEl.style.display = 'none';
      // meeting by walking up to someone
      if (this.state && this.state.stage === 'meet' && this.started && !this.speaking) {
        var near = null, nd = 1.5;                                                         // the nearest person you have not met yet
        Object.keys(this.people).forEach(function (id) {
          if (self.state.met.indexOf(id) >= 0) return;
          var g = self.people[id].group.position, d = Math.hypot(g.x - self.pos.x, g.z - self.pos.z); if (d < nd) { nd = d; near = id; }
        });
        if (near) this.meet(near);
      }
      // hover: what the mouse (or the centre dot) points at
      var tg = this.mouse ? this.mouseTarget() : this.centerTarget(), tip = this.tipFor(tg);
            this.r.domElement.classList.toggle('hot', !!tg);
      var hov = tg && tg.kind === 'person' && !this.cardEl ? tg.id : null;
      if (hov !== this.hovered) {
        if (this.hovered) this.glow(this.hovered, false);
        if (hov) this.glow(hov, true);
        this.hovered = hov;
      }
      if (this.cardEl || this.chooseEl.style.display === 'block') tip = '';
      if (tip && this.mouse && this.started) { this.tip.innerHTML = tip; this.tip.style.left = this.mouse.px + 'px'; this.tip.style.top = this.mouse.py + 'px'; this.tip.style.display = 'block'; }
      else if (tip && this.started) { this.tip.innerHTML = tip; this.tip.style.left = (w / 2) + 'px'; this.tip.style.top = (hh / 2) + 'px'; this.tip.style.display = 'block'; }
      else this.tip.style.display = 'none';
    }
    this.r.render(this.scene, this.cam);
  };
  G.glow = function (id, on) {                                                          // a warm glow and a bright label on the person under the mouse
    var p = this.people[id]; p.label.classList.toggle('hover', on);
    p.mats.forEach(function (m) { if (on) { m.userData.em = m.userData.em || m.emissive.clone(); m.emissive.set('#5a3c12'); } else if (m.userData.em) m.emissive.copy(m.userData.em); });
  };
  G.move = function (dx, dz) {
    var R = .28, self = this, p = this.pos;
    function free(x, z) {
      if (x < -self.RW + R || x > self.RW - R || z < -self.RD + R || z > self.RD - R) return false;
      for (var i = 0; i < self.obstacles.length; i++) { var o = self.obstacles[i]; if (x > o[0] - R && x < o[1] + R && z > o[2] - R && z < o[3] + R) return false; }
      return true;
    }
    if (free(p.x + dx, p.z + dz)) { p.x += dx; p.z += dz; } else if (free(p.x + dx, p.z)) p.x += dx; else if (free(p.x, p.z + dz)) p.z += dz;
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
      a.addEventListener('ended', fin); a.addEventListener('error', fin); tmo = setTimeout(fin, 9000);
      var pr = a.play(); if (pr && pr.catch) pr.catch(fin);
    });
  };
  G.say = function (whoLabel, es, enHtml, replayClip, replayWho) {
    var self = this, P = this.panel; P.innerHTML = ''; P.style.display = 'block';
    if (whoLabel) h('div', 'qf-who', esc(whoLabel), P);
    if (es) h('div', 'qf-es', esc(es), P);
    if (enHtml) (Array.isArray(enHtml) ? enHtml : [enHtml]).forEach(function (q) { var d = h('div', 'qf-en' + (q.cls ? ' ' + q.cls : ''), null, P); d.textContent = q.t != null ? q.t : q; });
    if (replayClip) { var b = h('button', 'qf-say', '&#128266; Listen again', P); b.type = 'button'; b.onclick = function () { self.voice(replayClip, replayWho); self.stage.focus({ preventScroll: true }); }; this.lastClip = [replayClip, replayWho]; }
  };
  G.hidePanel = function () { this.panel.style.display = 'none'; };
  G.replay = function () { if (this.lastClip) this.voice(this.lastClip[0], this.lastClip[1]); };
  G.showHelp = function (full) {
    var self = this, e = this.helpEl;
    e.className = 'qf-help' + (full ? '' : ' min');
    e.innerHTML = full ? '<kbd>W</kbd> <kbd>S</kbd> or <kbd>&#8593;</kbd> <kbd>&#8595;</kbd>: walk forward, back<br><kbd>A</kbd> <kbd>D</kbd> or <kbd>&#8592;</kbd> <kbd>&#8594;</kbd>: turn left, right<br>Drag the mouse: look around<br>Click a person or thing: talk, take, give<br><kbd>E</kbd>: the same for what is at the dot<br><kbd>R</kbd>: hear the last line again<button type="button">hide</button>' : '<button type="button">Help: keys</button>';
    e.querySelector('button').onclick = function () { self.showHelp(!full); self.stage.focus({ preventScroll: true }); };
  };

  /* ---------- state, saving */
  G.fresh = function () { return { stage: 'meet', met: [], placed: {}, first2: [], wrong2: {}, round: 0, reported: false }; };
  G.save = function () { try { localStorage.setItem(this.key, JSON.stringify(this.state)); } catch (e) {} };
  G.restore = function () {
    var s = null; try { s = JSON.parse(localStorage.getItem(this.key) || 'null'); } catch (e) {}
    this.state = s && s.stage ? s : this.fresh();
    var st = this.state, self = this;
    if (st.stage !== 'meet') this.lidOpen = true, this.lidAngle = -1.75;
    // objects already given in the current round go back on the table
    Object.keys(st.placed).forEach(function (oid) { self.place(oid, st.placed[oid], true); });
    this.update();
    if ((st.stage === 'r1' || st.stage === 'r2') && Object.keys(st.placed).length >= this.cfg.objects.length) { this.started = true; this.roundDone(); return; }   // saved just as a round ended
    this.card(st.stage === 'done' ? 'done' : (st.met.length || st.stage !== 'meet') ? 'resume' : 'start');
  };
  G.confirmRestart = function () {
    var self = this;
    this.cardHtml('<h3>Start over?</h3><p>This clears your progress in this game and sends you back to the start.</p>', [['Yes, start over', function () { self.reset(true); }], ['Keep playing', function () {}, 'alt']]);
  };
  G.reset = function (all) {
    var self = this;
    this.drop();
    this.state = all ? this.fresh() : (function () { var s = self.fresh(); s.stage = 'r1'; s.met = self.state.met; return s; })();
    if (all) this.lidOpen = false;
    Object.keys(this.objs).forEach(function (id) { self.toTrunk(id, true); });
    Object.keys(this.people).forEach(function (id) { self.people[id].count = 0; });
    this.save(); this.hidePanel(); this.update();
    if (all) this.card('start'); else this.go();
  };

  /* ---------- cards (start, resume, between rounds, finish) */
  G.cardHtml = function (html, buttons, cls) {
    var self = this; if (this.cardEl) this.cardEl.remove();
    var c = this.cardEl = h('div', 'qf-card' + (cls ? ' ' + cls : ''), null, this.stage), inn = h('div', 'in', html, c);
    var row = h('div', '', null, inn); row.style.cssText = 'display:flex;gap:12px;flex-wrap:wrap;margin-top:6px';
    (buttons || []).forEach(function (b) { var e = h('button', 'go' + (b[2] ? ' ' + b[2] : ''), b[0], row); e.type = 'button'; e.onclick = function () { ctx(); c.remove(); self.cardEl = null; self.started = true; self.stage.focus({ preventScroll: true }); b[1](); }; });
    this.tip.style.display = 'none';
  };
  G.card = function (kind) {
    var self = this, cfg = this.cfg;
    if (kind === 'start') this.cardHtml('<h3>' + esc(cfg.title) + '</h3><p><b>' + esc(cfg.subtitle) + '</b> Mexico, about 1890. Lunch is over and the family is still at the table, talking: the <i>sobremesa</i>. Grandma Lupe has opened the old trunk of memories.</p>' +
      '<p><b>First,</b> meet the family: click each person (or walk up to them) and listen to who they are. <b>Then</b> take the objects out of the trunk, listen to each memory and give the object to the person it belongs to.</p>' +
      '<p><kbd>W</kbd> <kbd>S</kbd> or the up and down arrows walk forward and back. <kbd>A</kbd> <kbd>D</kbd> or the left and right arrows turn. Drag the mouse to look around. Click a person to hear them; click a thing to take it; click a person to give it to them. Turn the sound on.</p>', [['Come in', function () { self.go(); }]]);
    else if (kind === 'resume') this.cardHtml('<h3>Welcome back</h3><p>Your place in the game was saved. Pick up where you left off.</p>', [['Keep playing', function () { self.go(); }], ['Start over', function () { self.reset(true); }, 'alt']]);
    else if (kind === 'done') this.finish(true);
  };
  G.go = function () {
    this.update();
    var st = this.state;
    if (st.stage === 'meet') this.say('', '', [{ t: 'Click each person at the table to meet the family. Their name and family word float over their head.' }]);
    else if (st.stage === 'r1') this.say('Round 1 · ¿Quién fue?', '', [{ t: 'Take an object from the trunk. Listen to la abuela: who is the memory about? Then click that person to give it to them.' }]);
    else if (st.stage === 'r2') this.say('Round 2 · Dilo bien', '', [{ t: 'Take an object from the trunk. Choose the right verb form, then give the object to its owner.' }]);
  };

  /* ---------- the objective line and progress */
  G.update = function () {
    var st = this.state, n = Object.keys(st.placed).length, O = this.cfg.objects.length, txt, prog;
    if (st.stage === 'meet') { txt = st.met.length < 6 ? 'Meet the family: click each person to hear who they are.' : 'You met everyone! Now open the old trunk, <b>el baúl</b>, by the back wall.'; prog = 'Met ' + st.met.length + ' of 6'; }
    else if (st.stage === 'r1' || st.stage === 'r2') {
      var r = st.stage === 'r1' ? 'Round 1 · ¿Quién fue?' : 'Round 2 · Dilo bien';
      if (this.held) txt = '<b>' + r + '</b><br>' + (st.stage === 'r2' && !this.held.chosen ? 'Choose the right verb form.' : 'Give <b>' + esc(this.held.cfg.es) + '</b> to the right person: click them.');
      else txt = '<b>' + r + '</b><br>' + (this.lidOpen ? 'Take an object from the trunk.' : 'Open the old trunk, <b>el baúl</b>, by the back wall.');
      prog = (st.stage === 'r1' ? 'Round 1: ' : 'Round 2: ') + n + ' of ' + O;
    } else { txt = '<b>¡Muy bien!</b> Every memory found its owner.'; prog = 'Done'; }
    this.objEl.innerHTML = txt; this.progEl.textContent = prog;
  };

  /* ---------- what a click or E does */
  G.act = function (t) {
    if (!this.ready || this.cardEl || !this.started) return;
    if (!t) return;
        if (t.kind === 'cat') return this.pet();
    if (t.kind === 'trunk') return this.openTrunk();
    if (t.kind === 'obj') return this.take(t.id);
    if (t.kind === 'person') return this.held ? this.give(t.id) : this.talkTo(t.id);
  };
  G.flash = function (msg) { var f = this.focusEl, self = this; f.textContent = msg; f.style.display = 'block'; clearTimeout(this.flT); this.flT = setTimeout(function () { f.textContent = 'Click the room to use the keys again'; f.style.display = 'none'; }, 1600); };
  G.meet = function (id) {
    var p = this.cfgPerson(id), st = this.state, self = this;
    if (st.met.indexOf(id) < 0) { st.met.push(id); this.save(); }
    this.say(p.word, p.intro.es, st.stage === 'meet' ? [{ t: st.met.length < 6 ? 'Met ' + st.met.length + ' of 6. Click the next person.' : 'You met the whole family! Now open the old trunk by the back wall.' }] : null, p.intro.clip, id);
    this.voice(p.intro.clip, id);
    this.update();
  };
  G.talkTo = function (id) {
    if (this.state.stage === 'meet' || this.state.stage === 'done') return this.meet(id);
    var p = this.cfgPerson(id); this.say(p.word, p.intro.es, [{ t: this.lidOpen ? 'Take an object from the trunk first, then bring it here.' : 'Open the trunk first.' }], p.intro.clip, id); this.voice(p.intro.clip, id);
  };
  G.catSound = function (trill) {
    if (this.purrAu) { try { this.purrAu.pause(); } catch (e) {} }
    var f = trill ? (this.cfg.cat.trill || 'audio/martina/trino.mp3') : this.cfg.cat.purr;
    var a = this.purrAu = new Audio(this.base + f); a.muted = muted; var pr = a.play(); if (pr && pr.catch) pr.catch(function () {});
  };
  G.hearts = function (n) {
    var self = this, v = this.cat3d.J.head.getWorldPosition(new THREE.Vector3()); v.y += .15; v.project(this.cam);
    var w = this.stage.clientWidth, hh = this.stage.clientHeight;
    for (var i = 0; i < n; i++) (function (i) { setTimeout(function () { var e = h('div', 'qf-hearts', '&#10084;', self.stage); e.style.left = ((v.x + 1) / 2 * w + (i % 5 - 2) * 16) + 'px'; e.style.top = ((1 - v.y) / 2 * hh) + 'px'; setTimeout(function () { e.remove(); }, 1700); }, i * 160); })(i);
  };
  G.pet = function () {                                                                  // a click on Martina: she wakes, stretches, purrs (or trills)
    ctx(); this.cat3d.pet(performance.now() / 1000); this.catSound(Math.random() < .3); this.hearts(5);
  };
  G.celebrate = function () {                                                            // end of a round: Martina hops, hearts and confetti
    var self = this; this.cat3d.celebrate(performance.now() / 1000); this.catSound(true); this.hearts(8);
    var cols = ['#f5cf4a', '#c0392b', '#2e7d4f', '#2f6f73', '#e2b96b', '#e0436b'], w = this.stage.clientWidth, hh = this.stage.clientHeight;
    var cv3 = this.cat3d.J.head.getWorldPosition(new THREE.Vector3()).project(this.cam), cpx = clamp((cv3.x + 1) / 2 * w, 30, w - 30), cpy = clamp((1 - cv3.y) / 2 * hh, 30, hh - 30);
    for (var i = 0; i < 60; i++) {
      var c = h('div', 'qf-conf', null, this.stage), an = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 160; c.style.left = cpx + 'px'; c.style.top = cpy + 'px'; c.style.background = cols[i % cols.length];
      c.animate([{ transform: 'translate(0,0) rotate(0deg)', opacity: 1 }, { transform: 'translate(' + (Math.cos(an) * sp) + 'px,' + (Math.sin(an) * sp * .6 - 40) + 'px) rotate(' + (200 + Math.random() * 300) + 'deg)', opacity: 1, offset: .45 }, { transform: 'translate(' + (Math.cos(an) * sp * 1.2) + 'px,' + (Math.sin(an) * sp * .6 + 140) + 'px) rotate(' + (500 + Math.random() * 400) + 'deg)', opacity: 0 }], { duration: 1500 + Math.random() * 700, delay: Math.random() * 250, easing: 'ease-out', fill: 'forwards' });
      (function (c) { setTimeout(function () { c.remove(); }, 2900); })(c);
    }
  };
  G.openTrunk = function () {
    var st = this.state;
    if (!this.lidOpen) { this.lidOpen = true; creak(); if (this.cat3d && this.cat3d.at === 'trunk') this.cat3d.hopDown(this, performance.now() / 1000); }
    if (st.stage === 'meet') { st.stage = 'r1'; this.save(); this.say('Round 1 · ¿Quién fue?', '', [{ t: 'The trunk is open! Take an object and listen to its memory: who is it about? Then give the object to that person. Careful: listen to WHO is speaking, too!' }]); }
    this.update();
  };
  G.take = function (id) {
    var o = this.objs[id], st = this.state, self = this;
    if (o.where !== 'trunk') { this.say('', o.cfg.memory, [{ t: 'This memory has found its owner.' }], o.cfg.clip, this.memWho(o)); return; }
    if (!this.lidOpen) return this.openTrunk();
    if (st.stage === 'meet') this.openTrunk();
    if (this.held) this.drop();
    pop();
    o.where = 'hand'; this.held = o; o.chosen = st.stage !== 'r2'; o.wrong = 0; o.wrongGive = 0;
    this.scene.remove(o.g); this.cam.add(o.g); o.g.scale.setScalar(o.g.userData.baseScale * .62);
    if (st.stage === 'r1') {
      this.say('A memory', '', [{ t: 'Listen: who is this memory about? Click that person to give them ' + o.cfg.es + ' (' + o.cfg.en + ').' }], o.cfg.clip, this.memWho(o));
      this.voice(o.cfg.clip, this.memWho(o));
    } else this.choose(o);
    this.update();
  };
  G.memWho = function (o) { return (o && o.cfg && o.cfg.speaker) || null; };
  G.narrator = function () { for (var i = 0; i < this.cfg.people.length; i++) if (this.cfg.people[i].narrator) return this.cfg.people[i].id; return null; };
  G.drop = function () { if (!this.held) return; var id = this.held.cfg.id; this.held = null; this.chooseEl.style.display = 'none'; if (this.verbEl) this.verbEl.style.display = 'none'; this.toTrunk(id, true); };
  G.toTrunk = function (id, now) {
    var o = this.objs[id]; if (o.g.parent) o.g.parent.remove(o.g); this.scene.add(o.g);
    o.where = 'trunk'; o.g.scale.setScalar(o.g.userData.baseScale); o.g.position.copy(o.home); o.g.rotation.set(0, o.homeRy, 0);
  };
  // round 2: the memory in writing with the verb missing, three forms to choose from
  G.choose = function (o) {
    var self = this, C = this.chooseEl, st = this.state; C.innerHTML = ''; C.style.display = 'block'; this.hidePanel();
    h('div', 'k', 'Round 2 · Dilo bien · ' + esc(o.cfg.es), C);
    var parts = o.cfg.blank.split('___'), s = h('div', 's', null, C);
    s.appendChild(document.createTextNode(parts[0])); var gap = h('span', 'gap', '&nbsp;', s); s.appendChild(document.createTextNode(parts[1] || ''));
    var row = h('div', 'opts', null, C), fb = h('div', 'fb', '', C);
    shuffle(o.cfg.options).forEach(function (opt) {
      var b = h('button', '', esc(opt), row); b.type = 'button';
      b.onclick = function () {
        if (b.classList.contains('no')) return;
        if (opt === o.cfg.options[0]) {
          if (!st.wrong2[o.cfg.id] && st.first2.indexOf(o.cfg.id) < 0) st.first2.push(o.cfg.id);
          self.save(); chime(); gap.textContent = opt; o.chosen = true;
          setTimeout(function () {
            C.style.display = 'none'; if (self.verbEl) self.verbEl.style.display = 'none';
            self.say('A memory', o.cfg.memory, [{ t: 'Right! Now give ' + o.cfg.es + ' to its owner: click them.', cls: 'good' }], o.cfg.clip, self.memWho(o));
            self.voice(o.cfg.clip, self.memWho(o)); self.update(); self.stage.focus({ preventScroll: true });
          }, window.QF_FAST ? 0 : 700);
        } else {
          o.wrong++; st.wrong2[o.cfg.id] = true; self.save(); soft(); b.classList.add('no');
          fb.className = 'fb' + (o.wrong >= 2 ? ' hint' : ''); fb.textContent = o.wrong >= 2 ? 'Try again. Hint: ' + o.cfg.hint : 'Try again.';
          if (o.wrong === 2) self.verbPanel(o);
        }
      };
    });
    var V = this.cfg.verbs && this.cfg.verbs[o.cfg.verb];
    if (V) { var ib = h('button', 'info', '&#128214; See all the preterite forms of&nbsp;<b>' + esc(V.title || V.label) + '</b>', C); ib.type = 'button'; ib.onclick = function () { self.verbPanel(o); }; }
    var cancel = h('button', 'qf-say', 'Put it back', C); cancel.type = 'button'; cancel.style.marginTop = '12px'; cancel.onclick = function () { self.drop(); self.update(); self.stage.focus({ preventScroll: true }); };
  };
  // the reference card: every form of the verb in the past, changed letters in colour (marked [like this] in the config)
  G.verbPanel = function (o) {
    var self = this, V = this.cfg.verbs && this.cfg.verbs[o.cfg.verb]; if (!V) return;
    var P = this.verbEl || (this.verbEl = h('div', 'qf-verb', null, this.stage)); P.innerHTML = '';
    h('h4', '', esc(V.title) + ' · in the past (pretérito)', P);
    var tb = h('table', '', null, P), pers = this.cfg.persons || ['yo', 'tú', 'él / ella / usted', 'nosotros / nosotras', 'ellos / ellas / ustedes'];
    V.forms.forEach(function (f, i) { var tr = h('tr', '', null, tb); h('td', 'p', esc(pers[i]), tr); h('td', 'f', esc(f).replace(/\[([^\]]*)\]/g, '<em>$1</em>'), tr); });
    if (V.note) h('div', 'n', esc(V.note), P);
    var b = h('button', '', 'Close', P); b.type = 'button'; b.onclick = function () { P.style.display = 'none'; };
    P.style.display = 'block';
  };
  G.give = function (pid) {
    var o = this.held, st = this.state, self = this, p = this.cfgPerson(pid);
    if (st.stage === 'r2' && !o.chosen) { this.flash('Choose the verb form first.'); return; }
    if (o.cfg.owners.indexOf(pid) >= 0) {
      this.held = null; chime();
      st.placed[o.cfg.id] = pid; this.save();
      this.place(o.cfg.id, pid, false);
      var per = this.people[pid]; per.speak(true); setTimeout(function () { if (self.talker !== per || !self.speaking) per.speak(false); }, 1800);
      var n = Object.keys(st.placed).length, O = this.cfg.objects.length;
      this.say(p.word + ' · ' + o.cfg.es, o.cfg.memory, [{ t: 'Yes! ' + (n < O ? n + ' of ' + O + ' memories found their owner.' : 'All ' + O + ' memories found their owner!'), cls: 'good' }], o.cfg.clip, this.memWho(o));
      this.update();
      if (n >= O) setTimeout(function () { self.roundDone(); }, window.QF_FAST ? 0 : 1800);
    } else {
      o.wrongGive = (o.wrongGive || 0) + 1; soft();
      var lines = [{ t: 'Not that person. Listen again!', cls: 'bad' }];
      if (o.wrongGive >= 2) lines.push({ t: 'Hint: ' + o.cfg.hint, cls: 'hint' });
      this.say(p.word, st.stage === 'r2' ? o.cfg.memory : '', lines, o.cfg.clip, this.memWho(o));
    }
  };
  G.place = function (oid, pid, now) {
    var o = this.objs[oid], per = this.people[pid], self = this;
    var k = per.count++, off = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .26;
    var to = per.spot.clone().addScaledVector(per.tan, off), ry = per.ry + (rnd(k, 5) - .5) * .4;
    o.where = 'table';
    var g = o.g, from = new THREE.Vector3(); g.getWorldPosition(from);
    if (g.parent) g.parent.remove(g); this.scene.add(g); g.scale.setScalar(g.userData.baseScale);
    if (now) { g.position.copy(to); g.rotation.set(0, ry, 0); return; }
    var T = 0, D = .7; g.position.copy(from);
    (this.tweens = this.tweens || []).push(function (dt) { T += dt; var u = Math.min(1, T / D), e = u * u * (3 - 2 * u); g.position.lerpVectors(from, to, e); g.position.y += Math.sin(u * Math.PI) * .25; g.rotation.set(0, ry * e, 0); return u < 1; });
  };
  G.roundDone = function () {
    var self = this, st = this.state;
    this.celebrate();
    if (st.stage === 'r1') {
      try { document.dispatchEvent(new CustomEvent('martina:celebrate')); } catch (e) {}
      this.cardHtml('<h3>Round 1 done!</h3><p>Every memory found its owner. You listened for the family word and the verb ending.</p><p><b>Round 2 · Dilo bien.</b> The objects go back into the trunk. This time each memory is written with the verb missing: choose the right form, then give the object to its owner again.</p>',
        [['Start Round 2', function () {
          st.stage = 'r2'; st.placed = {}; st.first2 = []; st.wrong2 = {}; self.save();
          Object.keys(self.objs).forEach(function (id) { self.toTrunk(id, true); });
          Object.keys(self.people).forEach(function (id) { self.people[id].count = 0; });
          self.go(); self.update();
        }]]);
    } else if (st.stage === 'r2') { st.stage = 'done'; this.save(); this.update(); this.finish(false); }
  };
  G.finish = function (resumed) {
    var self = this, st = this.state, n = st.first2.length, O = this.cfg.objects.length;
    var list = this.cfg.objects.map(function (o) { return '<li>' + esc(o.memory) + '</li>'; }).join('');
    this.hidePanel();
    this.cardHtml('<h3>¡Muy bien!</h3><p style="font-family:Garamond,Georgia,serif;font-size:19px;font-style:italic;margin-top:0">El cuaderno de los recuerdos</p><ol>' + list + '</ol><p>You chose ' + n + ' of ' + O + ' verb forms right on the first try.</p>',
      [['&#8635; Play again', function () { self.reset(false); }], ['Look at the table', function () {}, 'alt']], 'qf-sketch');
    if (!st.reported) {
      st.reported = true; this.save();
      try { window.dispatchEvent(new CustomEvent('mw-game', { detail: { name: this.cfg.title || 'El baúl de los recuerdos', done: true, summary: 'Matched 8 memories to the family; chose ' + n + ' of ' + O + ' verb forms on the first try' } })); } catch (e) {}
    }
  };

  /* ---------- a test helper: stand in front of something and face it (used by the browser test, harmless otherwise) */
  G.goTo = function (kind, id) {
    var tp;
    if (kind === 'person') { var g = this.people[id].group, sp = this.seatSpot(this.cfgPerson(id).seat); tp = new THREE.Vector3(g.position.x - sp.nx * 0.95, 0, g.position.z - sp.nz * 0.95); if (sp.nx === 0) tp.x += (g.position.x < 0 ? -1 : 1) * .3; }
    else if (kind === 'trunk' || kind === 'obj') tp = new THREE.Vector3(this.chest.position.x, 0, this.chest.position.z + 1.25);
    else if (kind === 'cat') { var cp = this.cat3d.root.position, dl = Math.hypot(cp.x, cp.z) || 1; tp = new THREE.Vector3(cp.x - cp.x / dl * 1.3, 0, cp.z - cp.z / dl * 1.3); }
    var aim = kind === 'person' ? this.people[id].bones.head.getWorldPosition(new THREE.Vector3()) : kind === 'obj' ? this.objs[id].g.getWorldPosition(new THREE.Vector3()) : kind === 'trunk' ? this.chest.position.clone().setY(.4) : this.cat3d.J.head.getWorldPosition(new THREE.Vector3());
    this.pos.set(tp.x, 1.55, tp.z);
    var dx = aim.x - tp.x, dz = aim.z - tp.z, dy = aim.y - 1.55;
    this.yaw = Math.atan2(-dx, -dz); this.pitch = Math.atan2(dy, Math.hypot(dx, dz));
    this.cam.position.copy(this.pos); this.cam.rotation.set(this.pitch, this.yaw, 0, 'YXZ'); this.cam.updateMatrixWorld(true);
  };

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
    [].forEach.call(document.querySelectorAll('.quienfue'), function (el) {
      if (el._qf) return;
      var base = el.getAttribute('data-base') || (DIR + 's2/');
      if (base && !/\/$/.test(base)) base += '/';
      el._qf = new Game(el, el.getAttribute('data-cfg') || 'm01/quienfue-m01.json', base);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
