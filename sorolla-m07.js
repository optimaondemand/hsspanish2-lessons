/* sorolla-m07.js v1 (first draft, 2026-12-09): "Un paseo por el cuadro · El tren de la cortesía", the Módulo 7 game of
   Spanish 2 S2 (Lesson 7.03, the conditional + polite requests). Approved idea mix (David): Idea 1 + Idea 2.
   ROUND 1 · Un paseo por el cuadro (3D). You stand in front of Joaquín Sorolla's "Paseo a orillas del mar" (1909); walk
     up to it and it opens into a wide Valencia beach: sand, the shore, waves, a parasol, boats. A situation card appears
     ("Hace mucho calor. ¿Qué harías?", read aloud). Walk or click to the spot where you would do it (8 labeled spots;
     a gentle hint on a wrong spot), then choose the sentence from three ("Me bañaría en el mar."). "See all the conditional forms"
     shows the conditional; it opens by itself after a 2nd wrong choice. Lucas says the right sentence.
   ROUND 2 · El tren de la cortesía (2D). An old railway map of Spain. At each station (Valencia, Barcelona, Madrid,
     Salamanca, Sevilla) someone speaks; you build a polite request from word tiles (usted with strangers). Each right
     request: Lucas says it, the person answers, and the next stretch of track draws itself.
   Martina (3D, lib/martina) naps on a towel, wanders the sand, can be petted, and celebrates at the end of Round 1;
   the page's Martina celebrates at the end of each round ('martina:celebrate', then 'mw-game' at the finish).
   Controls: W S or up/down arrows walk forward and back, A D or left/right arrows turn; drag the mouse to look; a click
   selects from any distance; E does the same for what is at the dot; R repeats the last line.
   3D: three.js r158 (MIT) lib/three.min.js + lib/gltf-loader.js. People: Microsoft Rocketbox (MIT), lib/people/.
   Sand (aerial_beach_01): Poly Haven (CC0), lib/playa/. Table and chair: Poly Haven (CC0), lib/comedor/. Boats, parasols, easel, stand,
   waves, sky: drawn here in code. Code for Martina copied from quienfue.js (M1).
   Markup: <div class="sorolla" data-cfg="m07/sorolla-m07.json"></div> (optional data-base = the s2/ folder; by default
   found from this script's location). Test hook: ?srdebug -> window.__sr. Practice only. */
(function () {
  'use strict';
  var SRC = (document.currentScript && document.currentScript.src) || '';
  var DIR = SRC ? SRC.replace(/[^\/]*$/, '') : '../../';
  var THREE;

  var CSS = [
    '.sr{font-family:"Segoe UI",Lato,Arial,sans-serif;color:#3b2a1a;border:2px solid #8a6a43;border-radius:6px;background:#f6eedb;margin:18px 0;overflow:hidden;user-select:none}',
    '.sr-head{display:flex;align-items:center;gap:12px;padding:8px 14px;background:linear-gradient(#fbf5e4,#efe2c2);border-bottom:2px solid #8a6a43;flex-wrap:wrap}',
    '.sr-title{font-family:Garamond,"Palatino Linotype","Book Antiqua",Georgia,serif;font-size:26px;color:#7a2e1c;line-height:1.05;font-weight:bold}',
    '.sr-title small{display:block;font-family:"Segoe UI",Arial,sans-serif;font-weight:600;font-size:13px;color:#6b5d4a;letter-spacing:.04em}',
    '.sr-btns{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}',
    '.sr-hb{font:600 14px "Segoe UI",Arial,sans-serif;border:2px solid #8a6a43;background:#fff8e6;color:#3b2a1a;border-radius:6px;padding:4px 10px;cursor:pointer}',
    '.sr-hb:hover{background:#fdeec8}',
    '.sr-stage{position:relative;background:#9cc7df;overflow:hidden;outline:none}',
    '.sr-stage:focus-visible{box-shadow:inset 0 0 0 3px #e2b96b}',
    '.sr-stage canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}',
    '.sr-stage canvas.hot{cursor:pointer}.sr-stage canvas.drag{cursor:grabbing}',
    '.sr-sit{position:absolute;z-index:3;left:12px;top:12px;max-width:60%;background:rgba(255,250,238,.95);border:2px solid #a5482b;color:#3b2a1a;padding:8px 14px 10px;border-radius:10px;box-shadow:0 3px 12px rgba(0,0,0,.3);display:none}',
    '.sr-sit .k{font:700 11.5px "Segoe UI";letter-spacing:.14em;text-transform:uppercase;color:#a5482b}',
    '.sr-sit .es{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:27px;line-height:1.2;color:#3b2a1a;margin:2px 0}',
    '.sr-sit .en{font-size:14.5px;color:#5b4a36}',
    '.sr-sit .say,.sr-say{border:0;background:#f3cf7a;color:#2b1d10;border-radius:16px;height:30px;padding:0 12px;cursor:pointer;font:700 14px "Segoe UI",Arial,sans-serif;margin:6px 8px 0 0}',
    '.sr-sit .say:hover,.sr-say:hover{background:#ffe3a0}',
    '.sr-sit .tog{font:600 12.5px "Segoe UI";border:0;background:none;color:#7a2e1c;text-decoration:underline;cursor:pointer;padding:0}',
    '.sr-prog{position:absolute;z-index:3;right:12px;top:12px;background:rgba(43,29,18,.86);color:#f3cf7a;font:700 15px "Segoe UI",Arial,sans-serif;padding:6px 12px;border-radius:14px}',
    '.sr-help{position:absolute;z-index:2;right:12px;top:52px;background:rgba(255,248,230,.92);color:#3b2a1a;font:13.5px/1.5 "Segoe UI",Arial,sans-serif;padding:6px 10px;border-radius:8px;border:1px solid #c9b58a;max-width:290px}',
    '.sr-help kbd,.sr-card kbd{font:700 12px "Segoe UI",Arial,sans-serif;border:1px solid #b9a77f;border-bottom-width:2px;border-radius:4px;padding:0 4px;background:#fff}',
    '.sr-help button{font:600 12px "Segoe UI";border:0;background:none;color:#7a2e1c;cursor:pointer;padding:0 0 0 6px;text-decoration:underline}',
    '.sr-panel{position:absolute;z-index:3;left:50%;bottom:14px;transform:translateX(-50%);width:min(700px,64%);background:rgba(30,20,12,.9);color:#fff;border-radius:12px;padding:10px 16px 12px;box-shadow:0 6px 20px rgba(0,0,0,.4);display:none}',
    '.sr-who{font:700 12px "Segoe UI",Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#f3cf7a}',
    '.sr-es{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:27px;line-height:1.25;color:#fff}',
    '.sr-en{font-size:16px;line-height:1.4;color:#e9dcc0;margin-top:3px}',
    '.sr-en.hint{color:#ffe08a;font-weight:600}.sr-en.bad{color:#ffb4a2;font-weight:700}.sr-en.good{color:#a8e6a1;font-weight:700}',
    '.sr-choose{position:absolute;z-index:5;left:50%;top:50%;transform:translate(-50%,-55%);width:min(660px,88%);background:#fbf6ea;border:2px solid #8a6a43;border-radius:10px;padding:16px 20px;box-shadow:0 10px 30px rgba(0,0,0,.45);display:none;text-align:center}',
    '.sr-choose .k{font:700 12px "Segoe UI";letter-spacing:.14em;text-transform:uppercase;color:#a5482b}',
    '.sr-choose .s{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:27px;line-height:1.3;color:#3b2a1a;margin:6px 0 4px}',
    '.sr-choose .q{font-size:15px;color:#5b4a36;margin-bottom:10px}',
    '.sr-choose .opts{display:flex;flex-direction:column;gap:10px;align-items:center}',
    '.sr-choose .opts button{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:25px;min-width:380px;padding:6px 16px;border:2px solid #2f6f73;background:#fff;color:#1f4f52;border-radius:10px;cursor:pointer}',
    '.sr-choose .opts button:hover{background:#e6f2f1}',
    '.sr-choose .opts button.no{border-color:#b9a77f;color:#9b8c70;background:#f1ead8;cursor:default;text-decoration:line-through}',
    '.sr-choose .opts button.yes{border-color:#2A9D5C;background:#e3f3e8;color:#1a5c36;font-weight:bold}',
    '.sr-choose .fb{min-height:24px;margin-top:10px;font:600 16px "Segoe UI",Arial,sans-serif;color:#9b2c1c}',
    '.sr-choose .fb.hint{color:#6b4a00}.sr-choose .fb.good{color:#1a6b3d}',
    '.sr-info{font:700 15px "Segoe UI",Arial,sans-serif;border:2px solid #8a6a43;background:#fff8e6;color:#3b2a1a;border-radius:16px;padding:5px 14px;cursor:pointer;margin:12px 8px 0 0}',
    '.sr-info:hover{background:#fdeec8}',
    '.sr-label{position:absolute;transform:translate(-50%,-100%);pointer-events:none;background:#fff8e6;border:2px solid #2f6f73;color:#1f4f52;font:700 15px "Segoe UI",Arial,sans-serif;padding:1px 10px 2px;border-radius:12px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.25);text-align:center;line-height:1.15}',
    '.sr-label small{display:block;font:600 11.5px "Segoe UI",Arial,sans-serif;color:#5b4a36}',
    '.sr-label.hover{background:#ffe9a8;border-color:#a5482b;color:#5e2214;transform:translate(-50%,-100%) scale(1.15);box-shadow:0 0 0 3px rgba(255,233,168,.6),0 3px 10px rgba(0,0,0,.35)}',
    '.sr-label.done{border-color:#2A9D5C}',
    '.sr-label.pulse{animation:srpulse 1.1s ease-in-out infinite;background:#a5482b;color:#fff;border-color:#fff8e6}.sr-label.pulse small{color:#ffe9c9}',
    '@keyframes srpulse{0%,100%{transform:translate(-50%,-100%) scale(1)}50%{transform:translate(-50%,-100%) scale(1.14)}}',
    '.sr-tip{position:absolute;z-index:4;transform:translate(14px,8px);pointer-events:none;background:rgba(30,20,12,.88);color:#fff;font:600 14px "Segoe UI",Arial,sans-serif;padding:3px 9px;border-radius:8px;white-space:nowrap;display:none}',
    '.sr-tip i{font-style:normal;color:#f3cf7a}',
    '.sr-cross{position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:rgba(255,255,255,.85);box-shadow:0 0 0 2px rgba(0,0,0,.35);pointer-events:none}',
    '.sr-focus{position:absolute;left:50%;top:58px;transform:translateX(-50%);background:#a5482b;color:#fff;font:700 15px "Segoe UI",Arial,sans-serif;padding:6px 14px;border-radius:16px;display:none;pointer-events:none;z-index:4}',
    '.sr-card{position:absolute;z-index:8;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(30,20,12,.55)}',
    '.sr-card .in{width:min(640px,88%);background:#fbf6ea;border:2px solid #8a6a43;border-radius:10px;padding:20px 26px;box-shadow:0 10px 30px rgba(0,0,0,.45);max-height:92%;overflow:auto}',
    '.sr-card h3{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:32px;color:#7a2e1c;margin:0 0 4px}',
    '.sr-card p{font-size:16px;line-height:1.5;margin:8px 0}',
    '.sr-card .go{font:700 18px "Segoe UI",Arial,sans-serif;background:#7a2e1c;color:#fff;border:0;border-radius:999px;padding:10px 26px;cursor:pointer;margin-top:8px;box-shadow:0 0 0 3px #fff,0 0 0 5px #b8892e}',
    '.sr-card .go:hover{background:#5e2214}.sr-card .go.alt{background:#fff;color:#3b2a1a;box-shadow:0 0 0 2px #8a6a43}',
    '.sr-sketch .in{background:#fbf3dc;background-image:repeating-linear-gradient(transparent 0 33px,rgba(107,81,55,.18) 33px 34px);border:1px solid #c9b58a}',
    '.sr-sketch ol{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:20px;line-height:32px;margin:6px 0 10px;padding-left:28px}',
    '.sr-hearts{position:absolute;pointer-events:none;font-size:26px;color:#e0436b;animation:srheart 1.6s ease-out forwards;z-index:6}',
    '@keyframes srheart{0%{transform:translate(-50%,0) scale(.6);opacity:1}100%{transform:translate(-50%,-90px) scale(1.25);opacity:0}}',
    '.sr-conf{position:absolute;top:-16px;width:9px;height:14px;z-index:9;pointer-events:none;border-radius:2px}',
    '.sr-verb{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:7;width:min(520px,84%);background:#fbf3dc;background-image:repeating-linear-gradient(transparent 0 33px,rgba(107,81,55,.16) 33px 34px);border:1px solid #c9b58a;border-radius:8px;padding:14px 22px 16px;box-shadow:0 12px 34px rgba(0,0,0,.5);display:none}',
    '.sr-verb h4{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:27px;color:#7a2e1c;margin:0 0 6px}',
    '.sr-verb table{border-collapse:collapse;width:100%;font-size:19px}',
    '.sr-verb td{padding:4px 8px;border-bottom:1px solid rgba(107,81,55,.25)}',
    '.sr-verb td.p{color:#6b5d4a;font-size:16px;width:46%}',
    '.sr-verb td.f{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:24px;color:#3b2a1a}',
    '.sr-verb td.f em{font-style:normal;color:#c0392b;font-weight:bold;background:rgba(255,224,138,.6);border-radius:3px;padding:0 1px}',
    '.sr-verb .n{font-size:16px;color:#3b2a1a;margin:10px 0 4px}',
    '.sr-verb button{font:700 15px "Segoe UI",Arial,sans-serif;background:#7a2e1c;color:#fff;border:0;border-radius:999px;padding:7px 22px;cursor:pointer;margin-top:6px}',
    '.sr-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#3b2a1a;font-size:18px;text-align:center;padding:20px;background:#f6eedb}',
    /* round 2: the map */
    '.sr-map{position:absolute;inset:0;z-index:4;display:none;background:#e8dcc0;background-image:radial-gradient(ellipse at 30% 20%,rgba(255,255,255,.5),transparent 60%)}',
    '.sr-mapbox{position:absolute;left:10px;top:50px;bottom:10px;width:calc(56% - 10px);box-sizing:border-box;display:flex;align-items:flex-start;justify-content:center;padding:8px;background:rgba(251,246,234,.55);border:2px solid #8a6a43;border-radius:10px;box-shadow:0 6px 18px rgba(0,0,0,.18)}',   /* 2026-12-11: same top, bottom and frame as the station column */
    '.sr-mapin{position:relative;box-shadow:0 4px 16px rgba(0,0,0,.35);border:6px solid #fff;background:#fff}',
    '.sr-mapin img{display:block;width:100%;height:100%;filter:sepia(.15)}',
    '.sr-mapin svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}',
    '.sr-scene{position:absolute;right:10px;top:50px;bottom:10px;width:calc(44% - 20px);box-sizing:border-box;background:#fbf6ea;border:2px solid #8a6a43;border-radius:10px;padding:12px 16px;overflow:auto;box-shadow:0 6px 18px rgba(0,0,0,.25)}',
    '.sr-scene .k{font:700 12px "Segoe UI";letter-spacing:.14em;text-transform:uppercase;color:#a5482b}',
    '.sr-scene h4{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:28px;margin:2px 0 6px;color:#3b2a1a}',
    '.sr-scene h4 .ic{font-size:30px;margin-right:6px}',
    '.sr-scene .line{background:#fff;border:1px solid #d9c9a6;border-radius:8px;padding:6px 10px;margin:6px 0}',
    '.sr-scene .line b{display:block;font:700 12px "Segoe UI";letter-spacing:.06em;text-transform:uppercase;color:#7a2e1c}',
    '.sr-scene .line .es{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:22px}',
    '.sr-scene .line .gl{font-size:13.5px;color:#6b5d4a}',
    '.sr-scene .task{font-size:16.5px;font-weight:600;margin:8px 0;color:#1f4f52}',
    '.sr-built{min-height:48px;border:2px dashed #2f6f73;border-radius:8px;background:#fff;padding:6px;display:flex;flex-wrap:wrap;gap:6px;align-items:center}',
    '.sr-built.ok{border-style:solid;border-color:#2A9D5C;background:#e9f6ee}',
    '.sr-built .ph{color:#9b8c70;font-size:14px;padding-left:4px}',
    '.sr-tiles{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}',
    '.sr-tile{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:21px;border:2px solid #8a6a43;border-bottom-width:4px;background:#fffaf0;color:#3b2a1a;border-radius:8px;padding:2px 10px;cursor:pointer}',
    '.sr-tile:hover{background:#fdeec8}.sr-tile.used{visibility:hidden}.sr-tile{touch-action:none}.sr-built .sr-tile{cursor:grab}.sr-tile.dragging{opacity:.3}',
    '.sr-ghost{position:fixed;z-index:99999;pointer-events:none;transform:translate(-50%,-60%) rotate(-3deg);box-shadow:0 6px 16px rgba(0,0,0,.25);opacity:.95}',
    '.sr-stpic{display:block;width:100%;height:100%;object-fit:cover;border-radius:6px}',
    '.sr-narrow .sr-mapbox{width:calc(42% - 10px)}.sr-narrow .sr-scene{width:calc(58% - 20px);padding:8px 12px;top:44px}.sr-narrow .sr-mapbox{top:44px}',
    '.sr-narrow .sr-scene h4{font-size:21px;margin:0 0 2px}.sr-narrow .sr-scene h4 .ic{font-size:21px}.sr-narrow .sr-scene .line{padding:3px 8px;margin:4px 0}.sr-narrow .sr-scene .task{margin:4px 0;font-size:15px}',
    '.sr-narrow .sr-tile{font-size:17.5px;padding:1px 7px;border-bottom-width:3px}.sr-narrow .sr-tiles{gap:4px;margin:5px 0}.sr-narrow .sr-built{min-height:38px;padding:3px;gap:4px}.sr-narrow .sr-row{margin-top:2px}.sr-narrow .sr-row button{padding:4px 14px;font-size:14px}',
    '.sr-narrow .sr-scene .es{font-size:19px}.sr-narrow .sr-prog{top:8px}',
    '.sr-pics{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px;border-top:1px dashed #d9c9a6;padding-top:8px}.sr-pics>div{position:relative;height:120px;border-radius:6px;overflow:hidden;background:#e9dfc9}',
    '.sr-pics .lb{position:absolute;left:0;right:0;bottom:0;padding:2px 6px;font:600 12.5px "Segoe UI";color:#fff;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.65))}',
    '.sr-pics .cf img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 1.2s}.sr-pics .cf img.on{opacity:1}',
    '.sr-mont{margin-top:12px;border-top:1px dashed #d9c9a6;padding-top:8px}.sr-mont .mk{font:700 12px "Segoe UI";letter-spacing:.12em;text-transform:uppercase;color:#2f6f73;margin-bottom:6px}',
    '.sr-mont .g{display:grid;grid-template-columns:1fr 1fr;gap:6px}.sr-mont figure{margin:0;position:relative;overflow:hidden;border-radius:6px;aspect-ratio:4/3;background:#e9dfc9}',
    '.sr-mont img{width:100%;height:100%;object-fit:cover;display:block;animation:srkb 14s ease-in-out infinite alternate}.sr-mont figure:nth-child(2n) img{animation-direction:alternate-reverse}',
    '@keyframes srkb{from{transform:scale(1) translate(0,0)}to{transform:scale(1.12) translate(-3%,-2%)}}',
    '.sr-mont figcaption{position:absolute;left:0;right:0;bottom:0;padding:3px 6px;font:600 13px "Segoe UI";color:#fff;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.65))}',
    '.sr-mont .cr{font:12px/1.35 "Segoe UI";color:#6b5d4a;margin-top:6px}',
    '.sr-cred{font:12px/1.4 "Segoe UI",Arial,sans-serif;color:#6b5d4a;padding:4px 12px 6px;background:#fbf5e4;border-top:1px solid #e2d2ad}',
    '.sr-ins{width:4px;align-self:stretch;min-height:34px;background:#2f6f73;border-radius:2px;box-shadow:0 0 6px #2f6f73}',
    '.sr-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}',
    '.sr-row button{font:700 15px "Segoe UI";border-radius:999px;padding:6px 16px;cursor:pointer;border:2px solid #7a2e1c;background:#7a2e1c;color:#fff}',
    '.sr-row button.alt{background:#fff;color:#3b2a1a;border-color:#8a6a43}',
    '.sr-fb{min-height:22px;margin-top:8px;font:600 15.5px "Segoe UI";color:#9b2c1c}.sr-fb.good{color:#1a6b3d}.sr-fb.hint{color:#6b4a00}',
    '.sr-stn{font-family:"Segoe UI",Arial,sans-serif;font-weight:700;fill:#3b2a1a;paint-order:stroke;stroke:#fff8e6;stroke-width:8px}',
    '.sr:fullscreen,.sr.sr-fsim{display:flex;flex-direction:column;width:100vw;height:100vh;margin:0;border:0;border-radius:0}',
    '.sr:fullscreen .sr-stage,.sr.sr-fsim .sr-stage{flex:none}',
    '.sr-scene{display:flex;flex-direction:column}.sr-scene>*{flex:none}.sr-scene>.sr-pics{flex:1 1 auto;min-height:90px;max-height:340px}.sr-pics>div{height:auto!important;min-height:80px}',
    '.sr:fullscreen .sr-scene>.sr-pics,.sr.sr-fsim .sr-scene>.sr-pics{max-height:46vh}',
    '.sr-fb:empty{min-height:0;margin:0}.sr-narrow .sr-scene>.sr-pics{min-height:40px}.sr-narrow .sr-pics>div{min-height:36px!important}.sr-narrow .sr-scene .gl{font-size:13px;line-height:1.25}.sr-narrow .sr-scene .k{margin:0}.sr-narrow .sr-scene .cr{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
  ].join('\n');
  function addCSS() { if (document.getElementById('sr-css')) return; var s = document.createElement('style'); s.id = 'sr-css'; s.textContent = CSS; document.head.appendChild(s); }
  function h(tag, cls, html, p) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (p) p.appendChild(e); return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim(); }

  /* ---------- sounds made in the browser (chime, a soft "not quite", the sea) */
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
  function pop() { tone(880, 0, .12, 'sine', .08); }
  function whistle() { tone(880, 0, .5, 'sine', .07); tone(1046, .05, .45, 'sine', .05); tone(880, .6, .7, 'sine', .07); tone(1046, .65, .6, 'sine', .05); }
  var SEA = null;
  function sea(on) {                                                     // a soft surf: filtered noise that swells and falls
    var a = ctx(); if (!a) return;
    if (on && !SEA) {
      var len = a.sampleRate * 2, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0), last = 0;
      for (var i = 0; i < len; i++) { last = (last + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
      var src = a.createBufferSource(); src.buffer = buf; src.loop = true;
      var f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
      var g = a.createGain(); g.gain.value = .0;
      var lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = .13; lg.gain.value = .035; lfo.connect(lg); lg.connect(g.gain);
      var base = a.createConstantSource ? a.createConstantSource() : null; if (base) { base.offset.value = .045; base.connect(g.gain); base.start(); }
      src.connect(f); f.connect(g); g.connect(MASTER); src.start(); lfo.start();
      SEA = { src: src, lfo: lfo, base: base, g: g };
    } else if (!on && SEA) { try { SEA.src.stop(); SEA.lfo.stop(); if (SEA.base) SEA.base.stop(); } catch (e) {} SEA = null; }
  }

  /* ---------- small model kit */
  var MAT = {}, GB, GC;
  function mat(c, r, extra) { var k = c + '|' + r + (extra ? JSON.stringify(extra) : ''); if (MAT[k]) return MAT[k]; var o = { color: c, roughness: r == null ? .7 : r, metalness: 0 }; if (extra) for (var e in extra) o[e] = extra[e]; return (MAT[k] = new THREE.MeshStandardMaterial(o)); }
  function M(geo, m, sx, sy, sz, x, y, z, rx, ry, rz, p) { var o = new THREE.Mesh(geo, m); o.scale.set(sx, sy, sz); o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); o.castShadow = true; o.receiveShadow = true; if (p) p.add(o); return o; }
  function canvasTex(w, hh, draw) { var c = document.createElement('canvas'); c.width = w; c.height = hh; draw(c.getContext('2d'), w, hh); var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
  function bbox(o) { o.updateMatrixWorld(true); return new THREE.Box3().setFromObject(o); }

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

  /* Martina on the beach: a ring of sand points, and places she can hop up to (her towel, the empty beach chair, the boat). */
  Cat.prototype.places = function (G) { return G.catPlaces; };
  Cat.prototype.plan = function (G) {
    var P = this.places(G), R = P.ring, q = this.q, self = this, here = this.root.position;
    function walkTo(x, z) { q.push({ k: 'walk', to: [x, z] }); }
    function ringPath(fromI, toI) { var n = R.length, fw = (toI - fromI + n) % n, bw = (fromI - toI + n) % n, st = fw <= bw ? 1 : -1, i = fromI; walkTo(R[i][0], R[i][1]); while (i !== toI) { i = (i + st + n) % n; walkTo(R[i][0], R[i][1]); } }
    var cur = this.at ? P.perch[this.at] : null;
    if (cur) q.push({ k: 'jump', to: [cur.at[0], 0, cur.at[1]] });
    var startI = cur ? cur.ring : this.nearestRing(R, here.x, here.z);
    var names = Object.keys(P.perch).concat(['floor', 'floor']).filter(function (n) { return n !== self.at; });
    var pick = names[Math.floor(Math.random() * names.length)];
    if (pick === 'floor') { var fi = Math.floor(Math.random() * R.length); ringPath(startI, fi); q.push({ k: 'do', g: Math.random() < .5 ? 'wash' : 'sit', d: 6 + Math.random() * 5, look: true }); }
    else {
      var pp = P.perch[pick]; ringPath(startI, pp.ring);
      walkTo(pp.at[0], pp.at[1]); q.push({ k: 'jump', to: pp.up, perch: pick });
      if (pick === 'cushion') q.push({ k: 'do', g: 'sleep', d: 35 + Math.random() * 25 });
      else q.push({ k: 'do', g: Math.random() < .5 ? 'wash' : 'sit', d: 8 + Math.random() * 6, look: true });
    }
  };

  /* ---------- people (seated Rocketbox models) */
  var MIXERS = [];
  function Person(gltf) {
    var m = this.model = gltf.scene; this.root = new THREE.Group(); this.root.add(m);
    m.traverse(function (x) { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; x.frustumCulled = false; } });
    this.mixer = new THREE.AnimationMixer(m); MIXERS.push(this.mixer);
    var clips = {}; gltf.animations.forEach(function (c) { clips[c.name] = c; });
    var self = this; this.bones = {};
    m.traverse(function (b) { var n = b.name; if (/[ _]Pelvis$/.test(n)) self.bones.pelvis = b; else if (/[ _]Head$/.test(n)) self.bones.head = b; });
    var a = this.mixer.clipAction(clips.sit_talk || clips.sit_idle || clips.idle); if (a) { a.play(); a.time = Math.random() * 3; }
  }

  /* ---------- the game */
  function Game(root, cfgPath, base) {
    if (/[?&]srdebug/.test(location.search)) window.__sr = this;
    this.rootEl = root; this.cfgPath = cfgPath; this.base = base; this.key = 'sorolla:' + cfgPath;
    this.keys = {}; this.yaw = 0; this.pitch = -.08; this.pos = null; this.spots = {}; this.hits = []; this.obstacles = [];
    this.build();
  }
  var G = Game.prototype;

  G.build = function () {
    var self = this, box = this.box = h('div', 'sr', null, this.rootEl);
    var head = h('div', 'sr-head', null, box);
    this.titleEl = h('div', 'sr-title', 'Un paseo por el cuadro<small>Loading…</small>', head);
    var btns = h('div', 'sr-btns', null, head);
    var mu = h('button', 'sr-hb', muted ? '&#128263; Sound off' : '&#128264; Sound on', btns); mu.type = 'button';
    mu.onclick = function () { muted = !muted; mu.innerHTML = muted ? '&#128263; Sound off' : '&#128264; Sound on'; try { localStorage.setItem('dg-muted', muted ? '1' : '0'); } catch (e) {} if (MASTER) MASTER.gain.value = muted ? 0 : 1; if (self.au) self.au.muted = muted; if (self.mus) self.mus.muted = muted; if (self.purrAu) self.purrAu.muted = muted; self.stage.focus(); };
    if (document.fullscreenEnabled && box.requestFullscreen) { var fs = h('button', 'sr-hb', '&#x26F6; Full screen', btns); fs.type = 'button'; fs.onclick = function () { if (document.fullscreenElement) document.exitFullscreen(); else box.requestFullscreen().catch(function () {}); }; }
    var mb = this.musicBtn = h('button', 'sr-hb', '&#127925; M&uacute;sica: on', btns); mb.type = 'button'; this.musicOn = true;
    try { if (localStorage.getItem('sr-music') === '0') { this.musicOn = false; mb.innerHTML = '&#127925; M&uacute;sica: off'; } } catch (e) {}
    mb.onclick = function () { self.musicOn = !self.musicOn; mb.innerHTML = '&#127925; M&uacute;sica: ' + (self.musicOn ? 'on' : 'off'); try { localStorage.setItem('sr-music', self.musicOn ? '1' : '0'); } catch (e) {} self.music(self.musicOn && self.started); };
    var so = h('button', 'sr-hb', '&#8635; Start over', btns); so.type = 'button'; so.onclick = function () { self.confirmRestart(); };
    this.stage = h('div', 'sr-stage', null, box);
    this.credEl = h('div', 'sr-cred', 'Music: original pasodoble generated with ElevenLabs for this course (2026-12-11). Train sound: ElevenLabs. Sea: three.js water normals (MIT). Wood, linen, sand: Poly Haven (CC0). People: Microsoft Rocketbox (MIT).', box); this.stage.tabIndex = 0; this.stage.setAttribute('aria-label', 'A beach in Valencia. Use W A S D or the arrow keys to walk.');
    this.loadEl = h('div', 'sr-load', 'Opening the painting…', this.stage);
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
    var full = document.fullscreenElement === this.box || this.box.classList.contains('sr-fsim');   // sr-fsim: a test hook that imitates full screen
    var w = this.stage.clientWidth || 900, hh = Math.round(w * 9 / 16);
    if (full) { var hd = this.box.querySelector('.sr-head'), cr = this.credEl; hh = Math.max(300, this.box.clientHeight - (hd ? hd.offsetHeight : 0) - (cr ? cr.offsetHeight : 0)); }
    this.stage.style.height = hh + 'px';
    this.stage.classList.toggle('sr-narrow', w < 1000);   // a compact station column when the game sits inside the lesson
    if (this.r) { this.r.setSize(w, hh, false); this.cam.aspect = w / hh; this.cam.updateProjectionMatrix(); }
    if (this.mapBox) this.layoutMap();
  };

  /* ---------- the beach */
  G.start3d = function () {
    var self = this;
    GB = new THREE.BoxGeometry(1, 1, 1); GC = new THREE.CylinderGeometry(1, 1, 1, 28);
    var r = this.r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.stage.insertBefore(r.domElement, this.stage.firstChild);
    var S = this.scene = new THREE.Scene();
    S.fog = new THREE.Fog('#d8e6ec', 45, 190);
    this.cam = new THREE.PerspectiveCamera(60, 16 / 9, .05, 4000); S.add(this.cam);
    this.sizeStage(); window.addEventListener('resize', function () { self.sizeStage(); }); document.addEventListener('fullscreenchange', function () { setTimeout(function () { self.sizeStage(); }, 60); });
    // Mediterranean light: a high bright sun, a blue sky above and warm sand below
    S.add(new THREE.HemisphereLight('#dff0ff', '#e8cfa0', 1.5));
    var sun = new THREE.DirectionalLight('#fff3dc', 2.6); sun.position.set(14, 22, 10); sun.target.position.set(0, 0, 4); S.add(sun); S.add(sun.target);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); var sc = sun.shadow.camera; sc.left = -20; sc.right = 20; sc.top = 16; sc.bottom = -16; sc.near = 1; sc.far = 70; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
    // sky: a big dome with a soft gradient and a few painterly clouds
    var sky = canvasTex(64, 512, function (c, w, hh) { var g = c.createLinearGradient(0, 0, 0, hh); g.addColorStop(0, '#6fa6cf'); g.addColorStop(.42, '#a9cfe6'); g.addColorStop(.5, '#e9f2f3'); g.addColorStop(1, '#e9f2f3'); c.fillStyle = g; c.fillRect(0, 0, w, hh); });
    var dome = new THREE.Mesh(new THREE.SphereGeometry(3000, 32, 16), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide, fog: false })); S.add(dome);
    // sand
    var TL = new THREE.TextureLoader(), C = DIR + 'lib/playa/tex/';
    function tex(f, rx, ry, srgb) { var t = TL.load(C + f); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
    var sandM = new THREE.MeshStandardMaterial({ map: tex('aerial_beach_01_diff_1k.jpg', 14, 8, true), normalMap: tex('aerial_beach_01_nor_gl_1k.jpg', 14, 8), roughness: .95, color: '#ffd9a0' });
    var sand = M(new THREE.PlaneGeometry(90, 50), sandM, 1, 1, 1, 0, 0, 21, -Math.PI / 2, 0, 0, S); sand.castShadow = false;
    // the beach goes on along the coast to the Grao in one direction and to the Malvarrosa in the other
    var sandM2 = new THREE.MeshStandardMaterial({ map: tex('aerial_beach_01_diff_1k.jpg', 109, 6, true), roughness: .95, color: '#ffd9a0' });
    M(new THREE.PlaneGeometry(700, 36), sandM2, 1, 1, 1, 0, -.02, 14, -Math.PI / 2, 0, 0, S).castShadow = false;
    // 2026-12-11 (David: 'very poor boat and wave texture'): a real sea. Wet sand band, a normal-mapped Mediterranean that
    // reflects the sky (three.js waternormals, MIT), turquoise near the shore to deep blue, white flecks of light, and waves
    // that roll up the sand as a thin sheet of water with a lace of foam, then slide back.
    var wetT = canvasTex(16, 256, function (c, w, hh) { var g = c.createLinearGradient(0, 0, 0, hh); g.addColorStop(0, 'rgba(120,92,58,0)'); g.addColorStop(.6, 'rgba(118,90,58,.45)'); g.addColorStop(1, 'rgba(110,86,56,.55)'); c.fillStyle = g; c.fillRect(0, 0, w, hh); });
    var wet = this.wet = M(new THREE.PlaneGeometry(90, 1), new THREE.MeshStandardMaterial({ map: wetT, transparent: true, roughness: .3, depthWrite: false }), 1, 1, 1, 0, .006, -.6, -Math.PI / 2, 0, Math.PI, S); wet.castShadow = false;
    // an environment map made from the sky, so the water reflects it
    var envS = new THREE.Scene(); envS.add(new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide })));
    var pm = new THREE.PMREMGenerator(r); var envRT = pm.fromScene(envS, 0.02); pm.dispose(); this.envMap = envRT.texture;
    var sg = new THREE.PlaneGeometry(600, 90, 220, 60); sg.rotateX(-Math.PI / 2); sg.translate(0, 0, -47.2);
    this.seaGeo = sg; this.seaBase = sg.attributes.position.array.slice();
    var cols = new Float32Array(sg.attributes.position.count * 3), cA = new THREE.Color('#8fd6c9'), cB = new THREE.Color('#3aa6b9'), cC = new THREE.Color('#2b6fa3'), cD = new THREE.Color('#284f86'), cc = new THREE.Color();
    for (var vi = 0; vi < sg.attributes.position.count; vi++) {
      var dz0 = -2.2 - this.seaBase[vi * 3 + 2];                                   // metres out from the shore
      if (dz0 < 2.5) cc.copy(cA).lerp(cB, Math.max(0, dz0) / 2.5); else if (dz0 < 14) cc.copy(cB).lerp(cC, (dz0 - 2.5) / 11.5); else cc.copy(cC).lerp(cD, Math.min(1, (dz0 - 14) / 40));
      cols[vi * 3] = cc.r; cols[vi * 3 + 1] = cc.g; cols[vi * 3 + 2] = cc.b;
    }
    sg.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    var wn = TL.load(C + 'waternormals.jpg'); wn.wrapS = wn.wrapT = THREE.RepeatWrapping; wn.repeat.set(26, 12); wn.anisotropy = 8;
    var seaM = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: .1, metalness: 0, normalMap: wn, normalScale: new THREE.Vector2(.55, .55), envMap: this.envMap, envMapIntensity: .9, transparent: true, opacity: .95 });
    var seaU = this.seaU = { uT: { value: 0 } };
    seaM.onBeforeCompile = function (sh) {                                          // two normal layers drifting in different directions
      sh.uniforms.uT = seaU.uT;
      sh.fragmentShader = 'uniform float uT;\n' + sh.fragmentShader.replace('vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;',
        'vec3 mapN = normalize( ( texture2D( normalMap, vNormalMapUv + vec2( uT * .010, uT * .006 ) ).xyz * 2.0 - 1.0 ) + ( texture2D( normalMap, vNormalMapUv * 1.9 + vec2( -uT * .008, uT * .011 ) ).xyz * 2.0 - 1.0 ) );');
    };
    var seaMesh = new THREE.Mesh(sg, seaM); seaMesh.receiveShadow = true; seaMesh.position.y = .045; S.add(seaMesh); this.seaMesh = seaMesh;   // high enough that the sand under the water never shows in a trough
    // white flecks of light on the water (two sparkle layers drifting past each other, like Sorolla's dabs of white)
    var spT = canvasTex(512, 512, function (c, w, hh) { c.clearRect(0, 0, w, hh); for (var i = 0; i < 420; i++) { var x = Math.random() * w, y = Math.random() * hh, rr = .6 + Math.random() * 1.8, a = .35 + Math.random() * .65; var g = c.createRadialGradient(x, y, 0, x, y, rr * 2.4); g.addColorStop(0, 'rgba(255,255,250,' + a + ')'); g.addColorStop(1, 'rgba(255,255,250,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rr * 3.2, rr * 1.1, 0, 0, 7); c.fill(); } });
    spT.wrapS = spT.wrapT = THREE.RepeatWrapping; spT.repeat.set(14, 6);
    this.sparks = [0, 1].map(function (k) {
      var t2 = spT.clone(); t2.needsUpdate = true; t2.repeat.set(k ? 19 : 14, k ? 8 : 6);
      var m = M(new THREE.PlaneGeometry(200, 60), new THREE.MeshBasicMaterial({ map: t2, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false }), 1, 1, 1, 0, .2 + k * .01, -33, -Math.PI / 2, 0, 0, S);
      m.castShadow = m.receiveShadow = false; return m;
    });
    // the swash: a thin sheet of water that runs up the sand with each wave, with a lace of foam at its edge
    var swT = canvasTex(32, 256, function (c, w, hh) { var g = c.createLinearGradient(0, 0, 0, hh); g.addColorStop(0, 'rgba(150,215,205,0)'); g.addColorStop(.3, 'rgba(150,215,205,.4)'); g.addColorStop(.75, 'rgba(120,195,198,.55)'); g.addColorStop(1, 'rgba(120,195,198,0)'); c.fillStyle = g; c.fillRect(0, 0, w, hh); });
    var lace = function (dense) { return canvasTex(1024, 96, function (c, w, hh) { c.clearRect(0, 0, w, hh);
      c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 3; c.beginPath(); for (var x = 0; x <= w; x += 8) { var y = hh * .22 + Math.sin(x * .05) * 4 + Math.sin(x * .013) * 6; if (!x) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke();
      for (var i = 0; i < dense; i++) { var x2 = Math.random() * w, y2 = hh * .2 + Math.pow(Math.random(), 1.6) * hh * .75; c.fillStyle = 'rgba(255,255,255,' + (.25 + Math.random() * .6) + ')'; c.beginPath(); c.ellipse(x2, y2, 2 + Math.random() * 9, 1 + Math.random() * 3, 0, 0, 7); c.fill(); }
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5; for (var j = 0; j < 40; j++) { var x3 = Math.random() * w, y3 = hh * .3 + Math.random() * hh * .55; c.beginPath(); c.arc(x3, y3, 4 + Math.random() * 10, 0, Math.PI * (1 + Math.random())); c.stroke(); } }); };
    this.swash = [0, 1, 2].map(function (k) {
      var sw = M(new THREE.PlaneGeometry(90, 2.4), new THREE.MeshStandardMaterial({ map: swT, transparent: true, roughness: .08, envMap: self.envMap, envMapIntensity: .6, depthWrite: false }), 1, 1, 1, 0, .012 + k * .002, -2, -Math.PI / 2, 0, Math.PI, S);
      var lt = lace(900); lt.wrapS = THREE.RepeatWrapping; lt.repeat.set(6, 1); lt.offset.x = k * .37;
      var fo = M(new THREE.PlaneGeometry(90, .9), new THREE.MeshBasicMaterial({ map: lt, transparent: true, opacity: .9, depthWrite: false }), 1, 1, 1, 0, .02 + k * .002, -2, -Math.PI / 2, 0, Math.PI, S);
      sw.castShadow = sw.receiveShadow = fo.castShadow = fo.receiveShadow = false; return { sheet: sw, foam: fo, ph: k / 3 };
    });
    // a long line of foam where the small waves break, a few metres out
    var brT = lace(1400); brT.wrapS = THREE.RepeatWrapping; brT.repeat.set(5, 1);
    this.breaker = M(new THREE.PlaneGeometry(200, 1.2), new THREE.MeshBasicMaterial({ map: brT, transparent: true, opacity: .7, depthWrite: false }), 1, 1, 1, 0, .16, -4.2, -Math.PI / 2, 0, 0, S); this.breaker.castShadow = this.breaker.receiveShadow = false;
    this.foam = this.swash[0].foam;
    this.skyline(S);
    // a far headland and the Valencia shore on the horizon (soft shapes)
    var hill = mat('#9aa9a4', 1); M(new THREE.SphereGeometry(1, 16, 10), hill, 30, 4, 8, -70, -1, -85, 0, 0, 0, S).castShadow = false;
    // overlays
    h('div', 'sr-cross', null, this.stage);
    this.sitEl = h('div', 'sr-sit', '', this.stage); this.progEl = h('div', 'sr-prog', '', this.stage);
    this.helpEl = h('div', 'sr-help', '', this.stage); this.showHelp(true);
    this.panel = h('div', 'sr-panel', null, this.stage); this.chooseEl = h('div', 'sr-choose', null, this.stage);
    this.tip = h('div', 'sr-tip', '', this.stage); this.focusEl = h('div', 'sr-focus', 'Click the beach to use the keys again', this.stage);
    this.labelLayer = h('div', '', null, this.stage); this.labelLayer.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:1';
    this.ray = new THREE.Raycaster(); this.mouse = null;
    this.controls();
    this.pos = new THREE.Vector3(0, 1.6, 15.5); this.yaw = 0; this.pitch = -.06;
    var last = null; this.onScreen = true;
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { self.onScreen = es[0].isIntersecting; }).observe(this.stage);
    function loop(t) { if (last == null) last = t; var dt = Math.min(.05, (t - last) / 1000); last = t; if (self.onScreen && !self.onMap) self.frame(dt, t / 1000); requestAnimationFrame(loop); }
    requestAnimationFrame(loop);
  };

  /* the things on the beach; each spot has a big invisible shape to click and a label */
  G.addSpot = function (id, group, hitSize, labelY) {
    var self = this, sc = this.cfg.spots.filter(function (s) { return s.id === id; })[0];
    var hit = new THREE.Mesh(new THREE.CylinderGeometry(hitSize[0], hitSize[0], hitSize[1], 16), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(group.position.x, hitSize[1] / 2, group.position.z); hit.userData.hit = { kind: 'spot', id: id }; this.scene.add(hit); this.hits.push(hit);
    var mats = []; group.traverse(function (x) { if (x.isMesh) [].concat(x.material).forEach(function (m) { if (m.emissive && mats.indexOf(m) < 0) mats.push(m); }); });
    // a ring on the sand that glows softly, so every spot is easy to see from afar
    var ring = M(new THREE.RingGeometry(hitSize[0] * .9, hitSize[0] * 1.02, 48), new THREE.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, opacity: .55, depthWrite: false }), 1, 1, 1, group.position.x, .04, group.position.z, -Math.PI / 2, 0, 0, this.scene);
    ring.castShadow = false; ring.receiveShadow = false;
    var lab = h('div', 'sr-label', esc(sc.es) + '<small>' + esc(sc.en) + '</small>', this.labelLayer);
    this.spots[id] = { cfg: sc, g: group, hit: hit, mats: mats, ring: ring, label: lab, labelY: labelY || 2.2 };
  };
  G.props = function (tableG, chairG) {
    var S = this.scene, self = this, wood = mat('#8a5a35', .8), white = mat('#f6f1e4', .8), navy = mat('#2e4e7a', .7);
    function grp(x, z, ry) { var g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry || 0; S.add(g); return g; }
    function obstacle(x, z, w, d) { self.obstacles.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2]); }
    var chair = chairG.scene, cb = bbox(chair), csz = cb.getSize(new THREE.Vector3()); chair.position.set(-(cb.min.x + cb.max.x) / 2, -cb.min.y, -(cb.min.z + cb.max.z) / 2);
    chair.traverse(function (x) { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; x.material = x.material.clone(); x.material.color.set('#a67b52'); } });
    function chairAt(p, x, z, ry) { var g = new THREE.Group(), c = chair.clone(); g.add(c); g.position.set(x, 0, z); g.rotation.y = ry || 0; p.add(g); return g; }
    // 1 · el mar (2026-12-11: was "la orilla"; the answer is "Me bañaría en el mar", so the spot is the sea itself): a red and
    // white buoy bobbing a few metres out marks it, and clicking anywhere on the water counts too
    var mar = grp(-2.5, -4.6); this.buoy = mar;
    var bw = mat('#f4efe4', .5), br = mat('#c0392b', .5);
    M(new THREE.SphereGeometry(.32, 20, 14), br, 1, .8, 1, 0, .1, 0, 0, 0, 0, mar); M(GC, bw, .2, .35, .2, 0, .4, 0, 0, 0, 0, mar); M(GC, br, .2, .12, .2, 0, .63, 0, 0, 0, 0, mar);
    M(new THREE.TorusGeometry(.5, .06, 8, 28), mat('#e8732c', .6), 1, 1, 1, 1.3, .04, .6, Math.PI / 2, 0, 0, mar);   // a life ring floating beside it
    this.addSpot('mar', mar, [2.2, 1.4], 1.5);
    var ms = this.spots.mar; ms.ring.position.y = .2; ms.hit.position.y = .5;
    if (this.seaMesh) { this.seaMesh.userData.hit = { kind: 'spot', id: 'mar' }; this.hits.push(this.seaMesh); }
    // 2 · el abanico: an empty beach chair with an open fan on it, under the open parasol, beside the ladies
    var ab = grp(-8.6, 6.2, .5); chairAt(ab, 0, 0, Math.PI);
    var fanT = canvasTex(256, 128, function (c, w, hh) { c.fillStyle = '#b8323a'; c.beginPath(); c.moveTo(w / 2, hh); c.arc(w / 2, hh, hh * .98, Math.PI, 0); c.fill(); c.strokeStyle = '#f5d78a'; c.lineWidth = 3; for (var i = 0; i <= 12; i++) { var a = Math.PI + i * Math.PI / 12; c.beginPath(); c.moveTo(w / 2, hh); c.lineTo(w / 2 + Math.cos(a) * hh, hh + Math.sin(a) * hh); c.stroke(); } c.fillStyle = '#f5d78a'; for (var j = 0; j < 9; j++) { c.beginPath(); c.arc(w / 2 + Math.cos(Math.PI + (j + .5) * Math.PI / 9) * hh * .7, hh + Math.sin(Math.PI + (j + .5) * Math.PI / 9) * hh * .7, 6, 0, 7); c.fill(); } });
    var fan = M(new THREE.PlaneGeometry(.5, .25), new THREE.MeshStandardMaterial({ map: fanT, transparent: true, side: THREE.DoubleSide, roughness: .7 }), 1.3, 1.3, 1.3, 0, .52, .02, -1.2, 0, 0, ab);
    obstacle(-8.6, 6.2, .8, .8); this.addSpot('abanico', ab, [.9, 1.6], 1.6);
    // the open parasol and two ladies in the shade (a nod to the painting's walk by the sea)
    var par = grp(-10, 5.4); this.parasol(par, true, '#f4efe2'); obstacle(-10, 5.4, .3, .3);
    this.ladySeats = [[-10.6, 5.9, -.5], [-9.6, 4.6, .9]];
    // 3 · las tarjetas postales: a small wooden stand with postcards
    var po = grp(8.5, 10.2, -.5); M(GB, wood, 1.1, .9, .5, 0, .45, 0, 0, 0, 0, po); M(GB, wood, 1.1, .9, .06, 0, 1.3, -.22, -.15, 0, 0, po);
    var cols = ['#e8b04a', '#5b9bc4', '#d9694a', '#7fb37a', '#f2e3b8', '#c98bb1'];
    for (var i = 0; i < 6; i++) {
      var pc = canvasTex(64, 44, (function (k) { return function (c, w, hh) { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, hh); c.fillStyle = cols[k]; c.fillRect(3, 3, w - 6, hh * .55); c.fillStyle = '#3f8fb0'; c.fillRect(3, hh * .55, w - 6, hh * .2); c.fillStyle = '#e8d2a0'; c.fillRect(3, hh * .75, w - 6, hh * .2); }; })(i));
      M(new THREE.PlaneGeometry(.24, .16), new THREE.MeshStandardMaterial({ map: pc, roughness: .8 }), 1, 1, 1, -.38 + (i % 3) * .38, 1.12 + Math.floor(i / 3) * .3, -.18, -.15, 0, 0, po);
    }
    var sign = canvasTex(256, 64, function (c, w, hh) { c.fillStyle = '#7a2e1c'; c.fillRect(0, 0, w, hh); c.fillStyle = '#fff3d6'; c.font = 'bold 30px Georgia'; c.textAlign = 'center'; c.fillText('POSTALES', w / 2, 43); });
    M(new THREE.PlaneGeometry(1, .25), new THREE.MeshStandardMaterial({ map: sign }), 1, 1, 1, 0, 1.9, -.2, 0, 0, 0, po);
    obstacle(8.5, 10.2, 1.3, .9); this.addSpot('postales', po, [1.1, 2.2], 2.4);
    // 4 · el barco de los pescadores: a fishing boat pulled up on the sand, baskets and a net beside it
    var bo = grp(10.5, 3.2, .35); this.boat(bo, '#3d6f8e', false, { oars: true, band: '#d9a441' }); bo.rotation.z = .09; bo.position.y = .03; M(GC, mat('#b08850', .9), .3, .3, .3, 1.6, .15, .8, 0, 0, 0, bo); M(GC, mat('#b08850', .9), .25, .28, .25, 1.9, .14, .1, 0, 0, 0, bo);
    obstacle(10.5, 3.2, 4.2, 2); this.addSpot('pescadores', bo, [2.4, 2], 2.2);
    // 5 · la mesa: a table with plates near the beach, two chairs
    var me = grp(-11.5, 10.5); var T = tableG.scene, tb = bbox(T), tsz = tb.getSize(new THREE.Vector3());
    T.scale.set(1.3 / tsz.x, .76 / tsz.y, .9 / tsz.z); tb = bbox(T); T.position.set(-(tb.min.x + tb.max.x) / 2, -tb.min.y, -(tb.min.z + tb.max.z) / 2);
    T.traverse(function (x) { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } }); me.add(T);
    M(GB, white, 1.42, .01, 1.02, 0, .768, 0, 0, 0, 0, me);
    for (var p2 = 0; p2 < 2; p2++) { M(new THREE.CylinderGeometry(.13, .1, .02, 24), white, 1, 1, 1, -.3 + p2 * .6, .785, .15, 0, 0, 0, me); M(new THREE.SphereGeometry(.06, 12, 8), mat('#d49a5a', .6), 1.6, .5, .8, -.3 + p2 * .6, .81, .15, 0, 0, 0, me); }
    M(GC, mat('#3a6b3a', .3, { transparent: true, opacity: .8 }), .05, .28, .05, 0, .92, -.15, 0, 0, 0, me);
    chairAt(me, 0, .75, Math.PI); chairAt(me, 0, -.75, 0);
    // 2026-12-11 (David: make it clear this is where you would eat): a checked cloth, fried fish on the plates, bread, a jug and glasses
    var cloth2 = canvasTex(128, 128, function (c, w, hh) { c.fillStyle = '#fbf7ee'; c.fillRect(0, 0, w, hh); c.fillStyle = 'rgba(190,55,50,.55)'; for (var k = 0; k < 8; k++) { c.fillRect(k * 16, 0, 8, hh); c.fillRect(0, k * 16, w, 8); } });
    M(GB, new THREE.MeshStandardMaterial({ map: cloth2, roughness: .9 }), 1.46, .012, 1.06, 0, .772, 0, 0, 0, 0, me);
    for (var f3 = 0; f3 < 2; f3++) {                                                           // a whole grilled fish on each plate
      var fx = -.3 + f3 * .6, fishM = mat('#c79a5b', .55);
      M(new THREE.SphereGeometry(.06, 14, 10), fishM, 1.9, .45, .7, fx, .81, .15, 0, 0, 0, me);
      M(new THREE.ConeGeometry(.04, .07, 3), fishM, 1, 1, .35, fx + .13, .81, .15, 0, 0, -Math.PI / 2, me);
      M(new THREE.SphereGeometry(.012, 8, 6), mat('#222', .4), 1, 1, 1, fx - .08, .825, .165, 0, 0, 0, me);
      M(new THREE.SphereGeometry(.025, 10, 8), mat('#e8d04a', .5), 1, .6, 1, fx - .02, .812, .05, 0, 0, 0, me);   // a slice of lemon
    }
    M(new THREE.SphereGeometry(.09, 14, 10), mat('#c98b45', .8), 1.6, .7, .8, 0, .81, -.22, 0, .4, 0, me);       // a loaf of bread
    M(new THREE.CylinderGeometry(.06, .075, .2, 18), mat('#e3e9ec', .15, { transparent: true, opacity: .75 }), 1, 1, 1, .42, .88, -.25, 0, 0, 0, me);   // a jug of water
    M(new THREE.TorusGeometry(.04, .01, 6, 12, Math.PI), mat('#e3e9ec', .2), 1, 1, 1, .49, .9, -.25, 0, 0, Math.PI / 2, me);
    [[-.45, -.25], [.25, .3]].forEach(function (q) { M(new THREE.CylinderGeometry(.03, .025, .08, 12), mat('#dfe8ec', .1, { transparent: true, opacity: .6 }), 1, 1, 1, q[0], .82, q[1], 0, 0, 0, me); });
    obstacle(-11.5, 10.5, 1.8, 2.4); this.addSpot('mesa', me, [1.3, 1.8], 1.7);
    // 6 · el caballete: an easel with a canvas facing the sea (the canvas shows waves)
    var ca = grp(3.2, 6.8, Math.PI); var leg = mat('#7a5230', .8);
    M(GB, leg, .05, 1.7, .05, -.35, .85, .1, -.12, 0, .12, ca); M(GB, leg, .05, 1.7, .05, .35, .85, .1, -.12, 0, -.12, ca); M(GB, leg, .05, 1.7, .05, 0, .8, -.35, .35, 0, 0, ca);
    var cv = canvasTex(256, 192, function (c, w, hh) { c.fillStyle = '#fbf7ec'; c.fillRect(0, 0, w, hh); c.fillStyle = '#7fb6d6'; c.fillRect(10, 10, w - 20, 80); c.fillStyle = '#3f8fb0'; c.fillRect(10, 90, w - 20, 40); c.strokeStyle = '#fff'; c.lineWidth = 4; for (var k = 0; k < 4; k++) { c.beginPath(); c.moveTo(20, 100 + k * 9); c.bezierCurveTo(80, 90 + k * 9, 160, 112 + k * 9, w - 20, 98 + k * 9); c.stroke(); } c.fillStyle = '#e6cf9c'; c.fillRect(10, 130, w - 20, hh - 140); });
    M(GB, [white, white, white, white, new THREE.MeshStandardMaterial({ map: cv, roughness: .9 }), white], .9, .68, .03, 0, 1.25, .16, -.12, 0, 0, ca);
    M(GB, leg, .95, .04, .08, 0, .88, .18, 0, 0, 0, ca);
    obstacle(3.2, 6.8, .9, .9); this.addSpot('caballete', ca, [.9, 2.2], 2.3);
    // 7 · la sombrilla (2026-12-11: open and standing in the sand, blue and white, with its shadow)
    var so = grp(-4.6, 9.6, .8); this.parasol(so, true, '#2f6f9f'); so.rotation.z = .06; obstacle(-4.6, 9.6, .3, .3);
    this.addSpot('sombrilla', so, [1.5, 2.6], 2.8);
    // 8 · el barco de vela: a sailboat bobbing in the shallow water
    var ve = grp(4.5, -5.6, -.4); this.boat(ve, '#f2e9d8', true, { band: '#2f5f8f' }); this.sailboat = ve;
    this.addSpot('vela', ve, [2.2, 4.5], 4.6);
    // more Sorolla boats far out at sea, their big sails catching the light
    this.farBoats = [];
    [[-18, -22, .2, '#d9a441', '#b8352a'], [16, -30, -.5, '#efe6d3', '#2f5f8f'], [-4, -40, .1, '#3d6f8e', '#efe6d3']].forEach(function (q) { var b = grp(q[0], q[1], q[2]); self.boat(b, q[3], true, { band: q[4], sailColor: '#fff6e8' }); self.farBoats.push(b); });
    // Martina's striped towel near the start
    var towT = canvasTex(128, 256, function (c, w, hh) { for (var k = 0; k < 8; k++) { c.fillStyle = k % 2 ? '#f6f1e4' : '#2f6f73'; c.fillRect(0, k * hh / 8, w, hh / 8); } });
    var tow = M(new THREE.PlaneGeometry(.9, 1.6), new THREE.MeshStandardMaterial({ map: towT, roughness: 1 }), 1, 1, 1, 2.6, .012, 12, -Math.PI / 2, 0, .3, S); tow.castShadow = false;
    this.catPlaces = {
      ring: [[2.2, 11.2], [-1, 9], [-4, 7.5], [-6.5, 8.5], [-7, 3.5], [-3, 2.2], [1.5, 3], [6.5, 5.5], [6.5, 9], [4.5, 12]],
      perch: { cushion: { at: [2.2, 11.4], up: [2.6, .02, 12], ring: 0 }, chair: { at: [-8.6, 7.2], up: [-8.6, .47, 6.3], ring: 3 }, boat: { at: [8.6, 4.4], up: [9.3, .62, 3.7], ring: 7 } }
    };
  };
  G.parasol = function (g, open, color) {
    var pole = mat('#6b4a2e', .7); M(GC, pole, .025, 2.3, .025, 0, 1.15, 0, 0, 0, 0, g);
    var cloth = new THREE.MeshStandardMaterial({ color: color, roughness: .9, side: THREE.DoubleSide });
    if (open) {
      var stripeT = canvasTex(256, 64, function (c, w, hh) { for (var k = 0; k < 16; k++) { c.fillStyle = k % 2 ? '#f4efe2' : (color && color !== '#f4efe2' ? color : '#c94f3d'); c.fillRect(k * w / 16, 0, w / 16, hh); } });
      cloth = new THREE.MeshStandardMaterial({ map: stripeT, roughness: .9, side: THREE.DoubleSide });
      M(new THREE.ConeGeometry(1.5, .5, 16, 1, true), cloth, 1, 1, 1, 0, 2.3, 0, 0, 0, 0, g);
    } else M(new THREE.ConeGeometry(.16, 1.5, 12, 1, true), cloth, 1, 1, 1, 0, 1.55, 0, Math.PI, 0, 0, g);
  };
  /* Valencia's skyline about 1909 (David 2026-12-11: "a Valencian should recognise it"), seen inland from the beach at real
     scale, about 1.3 km away, with only a light haze: El Miguelete (octagonal Gothic bell tower, 51 m, plain shaft, belfry with
     tall pointed openings, balustrade with pinnacles, the open espadaña on top); the cathedral's octagonal Gothic cimborrio with
     tall windows; Santa Catalina's tiered hexagonal baroque tower; blue-and-white glazed-tile domes (Escuelas Pías, the
     Desamparados basilica, San Juan del Hospital, Santos Juanes); the Torres de Serranos and the crenellated Lonja; a dense old
     town of 3 to 5 storey houses with window rows and tile roofs; palms; the huerta between the city and the sea. All drawn in
     code with detailed procedural textures (no photos), no modern buildings. Up the coast to the north, the Grao harbour. */
  G.skyline = function (S) {
    var self = this, R = 1909;
    function rnd() { R = (R * 9301 + 49297) % 233280; return R / 233280; }
    var HZ = new THREE.Color('#cfdde6');
    function M2(c, r, extra) { var o = { color: c, roughness: r == null ? .9 : r, metalness: 0, fog: false }; if (extra) for (var k in extra) o[k] = extra[k]; var m = new THREE.MeshStandardMaterial(o); m.color.lerp(HZ, .13); return m; }
    function tex(w, h, draw, rx, ry) { var t = canvasTex(w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx || 1, ry || 1); return t; }
    // ----- textures (procedural)
    var ashlar = function (base, rx, ry) { return tex(256, 256, function (c, w, h) { c.fillStyle = base; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(80,60,40,.28)'; c.lineWidth = 2;
      for (var y = 0; y < h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); for (var x = (y / 16 % 2) * 20; x < w; x += 40) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 16); c.stroke(); } }
      for (var k = 0; k < 900; k++) { c.fillStyle = 'rgba(' + (90 + rnd() * 60 | 0) + ',' + (70 + rnd() * 40 | 0) + ',40,' + (.04 + rnd() * .06) + ')'; c.fillRect(rnd() * w, rnd() * h, 3 + rnd() * 8, 2 + rnd() * 5); } }, rx, ry); };
    var stoneT = ashlar('#d8c39c', 2, 6), stoneT2 = ashlar('#ccb48a', 1, 2);
    // the belfry: one tall pointed Gothic opening per face (the texture repeats once per side of the octagon)
    var belfryT = tex(128, 256, function (c, w, h) { c.fillStyle = '#d4bd94'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(90,70,45,.35)'; for (var y = 0; y < h; y += 14) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      c.fillStyle = '#2a2220'; c.beginPath(); c.moveTo(34, 236); c.lineTo(34, 92); c.quadraticCurveTo(36, 40, 64, 22); c.quadraticCurveTo(92, 40, 94, 92); c.lineTo(94, 236); c.closePath(); c.fill();
      c.strokeStyle = '#bfa77e'; c.lineWidth = 4; c.beginPath(); c.moveTo(64, 236); c.lineTo(64, 70); c.stroke();     // mullion
      c.fillStyle = '#e2cfa8'; c.fillRect(0, 0, 8, h); c.fillRect(w - 8, 0, 8, h); }, 8, 1);                   // buttress edges
    // the cimborrio: a tall pointed window per face, Gothic tracery
    var cimT = tex(128, 192, function (c, w, h) { c.fillStyle = '#d6c099'; c.fillRect(0, 0, w, h); c.fillStyle = '#3a3330'; c.beginPath(); c.moveTo(30, 176); c.lineTo(30, 70); c.quadraticCurveTo(32, 26, 64, 14); c.quadraticCurveTo(96, 26, 98, 70); c.lineTo(98, 176); c.closePath(); c.fill();
      c.strokeStyle = '#c9b089'; c.lineWidth = 3; c.beginPath(); c.moveTo(64, 176); c.lineTo(64, 60); c.moveTo(47, 176); c.lineTo(47, 80); c.moveTo(81, 176); c.lineTo(81, 80); c.stroke(); c.beginPath(); c.arc(64, 48, 14, 0, 7); c.stroke();
      c.fillStyle = '#e4d2ad'; c.fillRect(0, 0, 7, h); c.fillRect(w - 7, 0, 7, h); }, 8, 1);
    // glazed tile domes: blue scales, white ribs (gajos), as on Valencian church domes
    function domeT(blue, ribs) { return tex(512, 256, function (c, w, h) { c.fillStyle = blue; c.fillRect(0, 0, w, h);
      for (var y = 0; y < h; y += 10) for (var x = (y / 10 % 2) * 6; x < w; x += 12) { c.fillStyle = ['#1f5aa6', '#2a6bbb', '#3b7fcc', '#174a8e'][(x / 12 + y / 10) % 4 | 0]; c.beginPath(); c.arc(x + 6, y, 6, 0, Math.PI); c.fill(); }
      c.fillStyle = '#f2f0ea'; for (var k = 0; k < ribs; k++) c.fillRect(k * w / ribs - 5, 0, 10, h);
      c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(0, h * .55, w, 4); }, 1, 1); }
    var tileBlue = domeT('#245fae', 8), tileBlue2 = domeT('#2f6fb8', 12);
    var roofT = tex(128, 128, function (c, w, h) { c.fillStyle = '#b8643f'; c.fillRect(0, 0, w, h); for (var y = 0; y < h; y += 8) for (var x = (y / 8 % 2) * 4; x < w; x += 8) { c.fillStyle = ['#a95634', '#c06d45', '#9d4f31', '#b5603b'][(x + y) / 8 % 4 | 0]; c.fillRect(x, y, 7, 7); } }, 3, 3);
    function facadeT(wall, shutter) { return tex(128, 192, function (c, w, h) { c.fillStyle = wall; c.fillRect(0, 0, w, h);
      for (var f = 0; f < 3; f++) for (var k = 0; k < 3; k++) { var x = 18 + k * 38, y = 22 + f * 46; c.fillStyle = '#4a3a2e'; c.fillRect(x, y, 10, 22); c.fillStyle = shutter; c.fillRect(x - 3, y, 3, 22); c.fillRect(x + 10, y, 3, 22); if (f < 2) { c.fillStyle = '#3a3a3a'; c.fillRect(x - 4, y + 22, 18, 2); } }
      c.fillStyle = '#5a4030'; c.fillRect(54, h - 30, 18, 30); c.fillStyle = 'rgba(0,0,0,.1)'; c.fillRect(0, h - 14, w, 14);
      c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(0, 4, w, 5); }, 1, 1); }
    var facades = [facadeT('#efe7d6', '#3f6f4f'), facadeT('#e3c789', '#3f6f4f'), facadeT('#e9dcc2', '#7a4a2a'), facadeT('#d9b97e', '#365f78')];
    var stone = M2('#ffffff', .9, { map: stoneT }), stoneB = M2('#ffffff', .9, { map: stoneT2 }), roof = M2('#ffffff', .85, { map: roofT }), gold = M2('#c9a24a', .45);
    var city = this.city = new THREE.Group(); city.position.set(0, 0, 0); S.add(city);
    var CZ = 380;                                                      // the old town's centre: brought closer than in life (about 2.5 km) so it reads from the beach
    function P(x, z) { return [x, CZ + z]; }
    // ----- the huerta (green and ochre fields) between the beach and the city, and a ground plane under the town
    var huertaT = tex(256, 256, function (c, w, h) { c.fillStyle = '#a8ad6c'; c.fillRect(0, 0, w, h); for (var i = 0; i < 40; i++) { c.fillStyle = ['#a9b26a', '#9aa85e', '#c2b77a', '#b3b06d', '#8f9f58'][i % 5]; c.fillRect(rnd() * w - 40, rnd() * h - 30, 60 + rnd() * 90, 40 + rnd() * 60); } }, 30, 20);
    var land = M(new THREE.PlaneGeometry(4000, 2600), M2('#ffffff', 1, { map: huertaT }), 1, 1, 1, 0, -.05, 1330, -Math.PI / 2, 0, 0, S); land.castShadow = false; land.material.depthWrite = true; land.receiveShadow = false;
    // ----- the old town fabric: instanced houses with window rows and tile roofs
    var houses = [];
    for (var i = 0; i < 1100; i++) {
      var x = -360 + rnd() * 720, z = -170 + rnd() * 340;
      if (Math.hypot(x / 360, z / 170) > 1) continue;                                 // roughly the old walled town's oval
      var w = 8 + rnd() * 7, d = 8 + rnd() * 6, hgt = (7 + rnd() * 6 + (Math.hypot(x / 360, z / 170) < .5 ? 3 : 0)) * (z < -110 ? .8 : 1);   // 2 to 4 storeys, lower at the edge
      houses.push([x, z, w, d, hgt, rnd() * .25 - .12]);
    }
    var hgB = new THREE.BoxGeometry(1, 1, 1), hgR = new THREE.ConeGeometry(.75, 1, 4); hgR.rotateY(Math.PI / 4);
    var walls = facades.map(function (t) { return new THREE.InstancedMesh(hgB, M2('#ffffff', .95, { map: t }), houses.length); });
    var roofs = new THREE.InstancedMesh(hgR, roof, houses.length), mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pv = new THREE.Vector3(), cnt = [0, 0, 0, 0];
    houses.forEach(function (hh, k) {
      var f = k % 4, p = P(hh[0], hh[1]); q.setFromEuler(new THREE.Euler(0, hh[5], 0));
      pv.set(p[0], hh[4] / 2, p[1]); sc.set(hh[2], hh[4], hh[3]); mtx.compose(pv, q, sc); walls[f].setMatrixAt(cnt[f]++, mtx);
      pv.set(p[0], hh[4] + 1.6, p[1]); sc.set(hh[2] * 1.02, 3.2, hh[3] * 1.02); mtx.compose(pv, q, sc); roofs.setMatrixAt(k, mtx);
    });
    walls.forEach(function (m, f) { m.count = cnt[f]; m.instanceMatrix.needsUpdate = true; city.add(m); }); roofs.instanceMatrix.needsUpdate = true; city.add(roofs);
    function mesh(geo, mat, x, y, z, ry) { var o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); if (ry) o.rotation.y = ry; city.add(o); return o; }
    // ----- the cathedral: nave with tile roof, apse, the octagonal Gothic cimborrio with tall windows
    var cat = P(20, 10);
    mesh(new THREE.BoxGeometry(34, 22, 96), stone, cat[0], 11, cat[1]);
    var nr = mesh(new THREE.CylinderGeometry(19.5, 19.5, 96, 3, 1), roof, cat[0], 22 + 5, cat[1]); nr.rotation.set(Math.PI / 2, 0, 0); nr.scale.set(1, 1, .45);
    mesh(new THREE.CylinderGeometry(17, 17, 22, 12, 1, false, 0, Math.PI), stone, cat[0], 11, cat[1] + 48, -Math.PI / 2);
    var cimM = M2('#ffffff', .9, { map: cimT }), cz = cat[1] - 6;
    mesh(new THREE.CylinderGeometry(11, 11, 6, 8), stone, cat[0], 25, cz, Math.PI / 8);
    mesh(new THREE.CylinderGeometry(10, 10, 19, 8), cimM, cat[0], 37.5, cz, Math.PI / 8);
    mesh(new THREE.CylinderGeometry(10.6, 10.6, 1.6, 8), stoneB, cat[0], 47.8, cz, Math.PI / 8);
    for (var k2 = 0; k2 < 8; k2++) { var a2 = k2 / 8 * Math.PI * 2; mesh(new THREE.ConeGeometry(.8, 5, 4), stone, cat[0] + Math.cos(a2) * 10.3, 50.5, cz + Math.sin(a2) * 10.3); }   // pinnacles
    mesh(new THREE.ConeGeometry(10.5, 7, 8), roof, cat[0], 52, cz, Math.PI / 8);
    // the baroque main door (Puerta de los Hierros) as a concave stone front facing the square
    mesh(new THREE.BoxGeometry(22, 30, 3), stoneB, cat[0], 15, cat[1] - 49.5);
    // ----- El Miguelete: octagonal, 51 m, about 15 m across, at the cathedral's corner
    var mg = P(-4, -42), mig = new THREE.Group(); mig.position.set(mg[0], 0, mg[1]); mig.scale.setScalar(1.35); city.add(mig);
    function mm(geo, mat, y, ry) { var o = new THREE.Mesh(geo, mat); o.position.y = y; o.rotation.y = ry == null ? Math.PI / 8 : ry; mig.add(o); return o; }
    mm(new THREE.CylinderGeometry(7.6, 7.8, 38, 8), stone, 19);                                          // the plain shaft
    mm(new THREE.CylinderGeometry(7.9, 7.9, .9, 8), stoneB, 38.4);                                        // string course
    mm(new THREE.CylinderGeometry(7.6, 7.6, 10, 8), M2('#ffffff', .9, { map: belfryT }), 43.8);          // the belfry with tall pointed openings
    mm(new THREE.CylinderGeometry(8.1, 8.1, 1, 8), stoneB, 49.2);                                         // cornice
    for (var b = 0; b < 8; b++) { var ab = b / 8 * Math.PI * 2; for (var s5 = -1; s5 <= 1; s5++) { var o5 = new THREE.Mesh(new THREE.BoxGeometry(.5, 1.4, .5), stoneB); o5.position.set(Math.cos(ab) * 7.7 + Math.cos(ab + Math.PI / 2) * s5 * 2, 50.4, Math.sin(ab) * 7.7 + Math.sin(ab + Math.PI / 2) * s5 * 2); mig.add(o5); }   // balustrade
      var pin = new THREE.Mesh(new THREE.ConeGeometry(.55, 3.4, 4), stoneB); pin.position.set(Math.cos(ab + Math.PI / 8) * 8.1, 51.4, Math.sin(ab + Math.PI / 8) * 8.1); mig.add(pin); }
    mm(new THREE.CylinderGeometry(7.7, 7.7, .5, 8), stoneB, 51.1);
    // the espadaña on top: an open iron-and-stone belfry frame with its bell
    var esp = new THREE.Group(); esp.position.y = 51.4; mig.add(esp);
    [[-1.6, 0], [1.6, 0]].forEach(function (pp) { var pst = new THREE.Mesh(new THREE.BoxGeometry(.6, 5.5, .6), stoneB); pst.position.set(pp[0], 2.75, 0); esp.add(pst); });
    var arch = new THREE.Mesh(new THREE.TorusGeometry(1.6, .3, 6, 12, Math.PI), stoneB); arch.position.y = 5.5; esp.add(arch);
    var bell = new THREE.Mesh(new THREE.CylinderGeometry(.5, .9, 1.3, 10), M2('#6f5a3a', .5)); bell.position.y = 4.3; esp.add(bell);
    var cross = new THREE.Mesh(new THREE.BoxGeometry(.25, 1.6, .25), gold); cross.position.y = 7.8; esp.add(cross);
    // ----- Santa Catalina: hexagonal baroque tower in tiers, with its pointed cap
    var sc0 = P(-92, -70), stc = new THREE.Group(); stc.position.set(sc0[0], 0, sc0[1]); stc.scale.setScalar(1.35); city.add(stc);
    [[4.6, 4.8, 24, 12], [4.9, 4.9, 1, 24.5], [4.2, 4.4, 9, 29.5], [4.6, 4.6, .9, 34.4], [3.5, 3.7, 7, 38.3], [3.9, 3.9, .8, 42.2], [2.6, 2.8, 5, 45]].forEach(function (t, i) {
      var o6 = new THREE.Mesh(new THREE.CylinderGeometry(t[0], t[1], t[2], 6), i % 2 ? stoneB : (i === 2 || i === 4 ? M2('#ffffff', .9, { map: belfryT.clone() }) : stone)); o6.position.y = t[3]; stc.add(o6);
      if (o6.material.map && o6.material.map !== stoneT) { o6.material.map.repeat.set(6, 1); o6.material.map.needsUpdate = true; } });
    var cap = new THREE.Mesh(new THREE.ConeGeometry(2.8, 8, 6), M2('#ffffff', .4, { map: tileBlue2 })); cap.position.y = 51.5; stc.add(cap);
    var ball = new THREE.Mesh(new THREE.SphereGeometry(.6, 8, 6), gold); ball.position.y = 56; stc.add(ball);
    // ----- blue-and-white tiled domes on drums with lanterns
    function dome(x, z, r, drumH, base, t) {
      var p = P(x, z);
      mesh(new THREE.CylinderGeometry(r * 1.04, r * 1.06, drumH, 16), stone, p[0], base + drumH / 2, p[1]);
      var dm = mesh(new THREE.SphereGeometry(r, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M2('#ffffff', .35, { map: t }), p[0], base + drumH, p[1]); dm.scale.y = 1.15;
      mesh(new THREE.CylinderGeometry(r * .2, r * .22, r * .5, 8), stoneB, p[0], base + drumH + r * 1.15 + r * .22, p[1]);
      mesh(new THREE.SphereGeometry(r * .17, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), M2('#ffffff', .35, { map: t }), p[0], base + drumH + r * 1.15 + r * .47, p[1]);
      mesh(new THREE.BoxGeometry(.3, r * .3, .3), gold, p[0], base + drumH + r * 1.15 + r * .75, p[1]);
    }
    dome(-46, -18, 14, 9, 20, tileBlue);          // the Escuelas Pías: the big round dome
    dome(52, -46, 10, 7, 18, tileBlue2);           // the Desamparados basilica, beside the cathedral
    dome(-150, -40, 8.5, 6, 15, tileBlue);          // Santos Juanes, by the market
    dome(118, 30, 7.5, 5, 14, tileBlue2);           // San Juan del Hospital
    dome(-230, 40, 6.5, 5, 15, tileBlue);         // San Nicolás
    // ----- the Torres de Serranos: two crenellated polygonal Gothic towers and the gate between, to the north
    var se = P(-215, -40), ser = new THREE.Group(); ser.position.set(se[0], 0, se[1]); ser.rotation.y = -.3; city.add(ser);
    [-11, 11].forEach(function (tx) { var tw = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 7.8, 33, 6), stone); tw.position.set(tx, 16.5, 0); ser.add(tw);
      for (var m3 = 0; m3 < 12; m3++) { var am = m3 / 12 * Math.PI * 2, mer = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2, 1), stoneB); mer.position.set(tx + Math.cos(am) * 7.4, 34, Math.sin(am) * 7.4); mer.rotation.y = -am; ser.add(mer); } });
    var gate = new THREE.Mesh(new THREE.BoxGeometry(16, 27, 12), stone); gate.position.set(0, 13.5, 0); ser.add(gate);
    for (var m4 = 0; m4 < 6; m4++) { var mer2 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2, 1.2), stoneB); mer2.position.set(-6.5 + m4 * 2.6, 28, -6); ser.add(mer2); }
    var archT = new THREE.Mesh(new THREE.PlaneGeometry(6, 11), M2('#2a2220', 1)); archT.position.set(0, 5.5, -6.05); archT.rotation.y = Math.PI; ser.add(archT);
    // ----- La Lonja: a long Gothic hall with a crenellated roofline and its square tower
    var lo = P(-120, 30), lon = new THREE.Group(); lon.position.set(lo[0], 0, lo[1]); city.add(lon);
    var hall = new THREE.Mesh(new THREE.BoxGeometry(48, 18, 30), stone); hall.position.y = 9; lon.add(hall);
    var twr = new THREE.Mesh(new THREE.BoxGeometry(10, 27, 10), stone); twr.position.set(26, 13.5, -8); lon.add(twr);
    for (var m5 = 0; m5 < 16; m5++) { var me5 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.4, 1.2), stoneB); me5.position.set(-23 + m5 * 3.05, 19.2, -15); lon.add(me5); var me6 = me5.clone(); me6.position.z = 15; lon.add(me6); }
    // ----- palms in the gardens at the edge of the town
    var trunkM = M2('#7a6248', 1), frondM = M2('#5d7f45', .9, { side: THREE.DoubleSide });
    for (var pl = 0; pl < 16; pl++) {
      var px = -320 + rnd() * 640, pz = -200 + rnd() * 60, ph = 11 + rnd() * 7, pp2 = P(px, pz);
      var tr = mesh(new THREE.CylinderGeometry(.35, .5, ph, 6), trunkM, pp2[0], ph / 2, pp2[1]);
      for (var fr = 0; fr < 7; fr++) { var fm = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 6), frondM); fm.position.set(pp2[0], ph, pp2[1]); fm.rotation.set(1.05, fr / 7 * Math.PI * 2, 0, 'YXZ'); fm.translateY(2.6); city.add(fm); }
    }
    city.traverse(function (o) { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.frustumCulled = o.isInstancedMesh ? false : o.frustumCulled; } });
    // the Grao harbour, up the coast to the north: breakwater, lighthouse, warehouses, masts and lateen sails
    var gr = new THREE.Group(); gr.position.set(140, 0, -6); S.add(gr);
    var wM = M2('#efe7d6', .95), oM = M2('#dcc08a', .95), dM = M2('#4a3020', .8), sM = M2('#fbf6ea', .95, { side: THREE.DoubleSide });
    M(GB, stoneB, 4, 1.6, 70, -14, .5, -30, 0, .25, 0, gr);
    M(new THREE.CylinderGeometry(1.2, 1.5, 12, 10), wM, 1, 1, 1, -22, 6, -62, 0, 0, 0, gr); M(new THREE.CylinderGeometry(1.5, 1.5, 1.6, 10), M2('#b8352a', .6), 1, 1, 1, -22, 12.8, -62, 0, 0, 0, gr);
    for (var wh = 0; wh < 7; wh++) { M(GB, wh % 2 ? oM : wM, 9, 6 + (wh % 3) * 1.5, 8, 6 + wh * 11, 3.4, 10 + (wh % 2) * 4, 0, 0, 0, gr); M(new THREE.ConeGeometry(6.4, 2.4, 4), roof, 1, 1, .9, 6 + wh * 11, 7.6 + (wh % 3) * 1.5, 10 + (wh % 2) * 4, 0, Math.PI / 4, 0, gr); }
    for (var m2 = 0; m2 < 16; m2++) {
      var bx = -10 + (m2 % 8) * 4, bz = -8 - Math.floor(m2 / 8) * 8 + (m2 % 3), mh = 7 + (m2 % 4);
      M(GB, dM, 1.6, .8, 5, bx, .4, bz, 0, .3, 0, gr); M(GC, dM, .1, mh, .1, bx, mh / 2, bz, 0, 0, 0, gr);
      if (m2 % 3 !== 1) { var sh2 = new THREE.Shape(); sh2.moveTo(0, 0); sh2.lineTo(0, mh * .9); sh2.lineTo(-mh * .7, mh * .05); sh2.lineTo(0, 0); M(new THREE.ShapeGeometry(sh2), sM, 1, 1, 1, bx + .1, 1, bz, 0, Math.PI / 2 + .3 + (m2 % 2) * .4, 0, gr); }
    }
    gr.traverse(function (o) { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
  };
  // the height of the sea at (x, z): the same swells move the water and the boats (they fade out near the sand)
  G.waveH = function (x, z, t) {
    var damp = Math.max(.12, Math.min(1, (-2.2 - z) / 7));
    return (Math.sin(x * .35 + t * 1.3) * .07 + Math.sin(z * .5 + t * 1.7) * .09 + Math.sin((x + z) * .9 + t * 2.3) * .03) * damp;
  };
  /* a Valencian fishing boat (barca de vela latina), as in Sorolla's beaches: a double-ended hull with a curved sheer and a
     little rocker, painted strakes over real wood grain (Poly Haven planks, CC0), a gunwale rail, thwarts, a stem post, and a
     raked mast with a long yard carrying a triangular lateen sail of linen (Poly Haven rough linen, CC0) that bellies in the wind.
     The group's origin is the bottom of the keel; length runs along z, the bow at +z. */
  G.boat = function (g, color, sail, opts) {
    opts = opts || {};
    var L = opts.len || 4.4, B = opts.beam || 1.65, H = .74, n = 28, m = 14, C = DIR + 'lib/playa/tex/';
    function hb(u) { return B / 2 * Math.pow(Math.max(0, Math.sin(Math.PI * u)), u > .5 ? .62 : .5); }
    function sheer(u) { var e = 2 * u - 1; return H + .26 * e * e + (u > .5 ? .16 * Math.pow(e, 6) : .08 * Math.pow(-e, 6)); }
    function keel(u) { return .2 * Math.pow(Math.abs(2 * u - 1), 3); }
    var pos = [], uv = [], idx = [];
    for (var i = 0; i <= n; i++) {
      var u = i / n, z = (u - .5) * L, b = hb(u), sy = sheer(u), ky = keel(u);
      for (var j = 0; j <= m; j++) {
        var a = j / m * Math.PI, f = 1 - Math.pow(Math.sin(a), .55);              // f: 0 at the keel, 1 at the gunwale
        pos.push(-Math.cos(a) * b, ky + (sy - ky) * f, z);
        uv.push(u, f);
      }
    }
    for (var i2 = 0; i2 < n; i2++) for (var j2 = 0; j2 < m; j2++) { var p0 = i2 * (m + 1) + j2, p1 = p0 + m + 1; idx.push(p0, p1, p0 + 1, p1, p1 + 1, p0 + 1); }
    var hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); hg.setIndex(idx); hg.computeVertexNormals();
    // the paint: antifouling below the waterline, a white waterline stripe, the boat's colour, a bright band, a dark wood cap
    var band = opts.band || (color === '#f2e9d8' ? '#2f5f8f' : '#b8352a');
    var paintC = document.createElement('canvas'); paintC.width = 1024; paintC.height = 256;
    var pt = new THREE.CanvasTexture(paintC); pt.colorSpace = THREE.SRGBColorSpace; pt.anisotropy = 8;
    function paint(img) {
      var c = paintC.getContext('2d'), w = 1024, hh = 256; c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      function bandAt(v0, v1, col) { c.fillStyle = col; c.fillRect(0, hh * (1 - v1), w, hh * (v1 - v0)); }
      bandAt(0, .2, '#6a2a1e'); bandAt(.2, .25, '#fbf8f0'); bandAt(.25, .7, color); bandAt(.7, .74, '#fbf8f0'); bandAt(.74, .9, band); bandAt(.9, 1, '#3e2818');
      if (img) { c.globalCompositeOperation = 'multiply'; c.globalAlpha = .28; for (var x = 0; x < w; x += 256) c.drawImage(img, x, 0, 256, hh); c.globalCompositeOperation = 'source-over'; }
      c.globalAlpha = .45; c.strokeStyle = '#2a1a10'; c.lineWidth = 1.5;                     // plank seams
      for (var k = 1; k < 13; k++) { var y = hh * (1 - k / 13); c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      c.globalAlpha = .18; c.fillStyle = '#fff'; for (var s2 = 0; s2 < 140; s2++) c.fillRect(Math.random() * w, hh * (.1 + Math.random() * .8), 2 + Math.random() * 14, 1 + Math.random() * 2);   // worn paint
      c.globalAlpha = 1; pt.needsUpdate = true;
    }
    paint(null);
    var im = new Image(); im.onload = function () { paint(im); }; im.src = C + 'weathered_planks_diff_1k.jpg';
    var hullM = new THREE.MeshStandardMaterial({ map: pt, roughness: .62, metalness: 0, envMap: this.envMap || null, envMapIntensity: .25, side: THREE.BackSide });
    var woodT = new THREE.TextureLoader().load(C + 'weathered_planks_diff_1k.jpg'); woodT.colorSpace = THREE.SRGBColorSpace; woodT.wrapS = woodT.wrapT = THREE.RepeatWrapping; woodT.repeat.set(2, 1);
    var inM = new THREE.MeshStandardMaterial({ map: woodT, color: '#c9a77a', roughness: .85, metalness: 0, side: THREE.FrontSide });
    var hull = new THREE.Mesh(hg, hullM), inner = new THREE.Mesh(hg, inM);
    hull.castShadow = inner.castShadow = true; hull.receiveShadow = inner.receiveShadow = true; g.add(hull); g.add(inner);
    // a floor of boards inside, the gunwale rails, thwarts, the stem post and a short keel strip
    var dark = new THREE.MeshStandardMaterial({ color: '#4a3020', roughness: .8, metalness: 0 }), lightW = new THREE.MeshStandardMaterial({ map: woodT, color: '#b38a5a', roughness: .85, metalness: 0 });
    M(GB, lightW, B * .62, .03, L * .62, 0, .2, 0, 0, 0, 0, g);
    [-1, 1].forEach(function (sd) {
      var pts = []; for (var i3 = 1; i3 < n; i3++) { var u3 = i3 / n; pts.push(new THREE.Vector3(sd * hb(u3), sheer(u3) + .015, (u3 - .5) * L)); }
      var rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, .035, 6, false), dark); rail.castShadow = true; g.add(rail);
    });
    [-.18, .16].forEach(function (zz) { var u4 = zz + .5; M(GB, lightW, hb(u4) * 2 - .06, .05, .2, 0, sheer(u4) - .16, zz * L, 0, 0, 0, g); });
    M(GB, dark, .08, .55, .1, 0, sheer(1) - .05, L / 2 - .02, -.35, 0, 0, g);           // the stem post at the bow
    M(GB, dark, .07, .07, L * .8, 0, .02, 0, 0, 0, 0, g);                                 // keel strip
    if (opts.oars) { M(GC, lightW, .025, 2.6, .025, .45, H + .02, -.2, Math.PI / 2, 0, -.12, g); M(GC, lightW, .025, 2.6, .025, -.4, H + .02, .3, Math.PI / 2, 0, .1, g); }
    if (sail) {
      var mz = L * .14, mastH = 3.6;
      M(GC, dark, .05, mastH, .05, 0, H + mastH / 2 - .1, mz, .06, 0, 0, g);             // mast, raked a little forward
      var A = new THREE.Vector3(.08, H + .55, L / 2 + .35), Bp = new THREE.Vector3(.08, H + mastH + 1.15, -L / 2 + .25), Cl = new THREE.Vector3(.08, H + .35, -L / 2 + .45);
      var yd = new THREE.Vector3().subVectors(Bp, A), ym = new THREE.Mesh(new THREE.CylinderGeometry(.03, .045, yd.length(), 8), dark);   // the long yard
      ym.position.copy(A).add(Bp).multiplyScalar(.5); ym.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), yd.clone().normalize()); ym.castShadow = true; g.add(ym);
      var S1 = 16, T1 = 12, sp = [], su = [], si = [];
      for (var i5 = 0; i5 <= S1; i5++) for (var j5 = 0; j5 <= T1; j5++) {
        var s5 = i5 / S1, t5 = j5 / T1, top = new THREE.Vector3().lerpVectors(A, Bp, s5), P = top.lerp(Cl, t5);
        var belly = .55 * Math.sin(Math.PI * s5) * Math.sin(Math.PI * Math.min(1, t5 * 1.1)) * (1 - t5 * .5);
        sp.push(P.x + belly, P.y, P.z); su.push(s5, t5);
      }
      for (var i6 = 0; i6 < S1; i6++) for (var j6 = 0; j6 < T1; j6++) { var q0 = i6 * (T1 + 1) + j6, q1 = q0 + T1 + 1; si.push(q0, q1, q0 + 1, q1, q1 + 1, q0 + 1); }
      var sgeo = new THREE.BufferGeometry(); sgeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sgeo.setAttribute('uv', new THREE.Float32BufferAttribute(su, 2)); sgeo.setIndex(si); sgeo.computeVertexNormals();
      var linN = new THREE.TextureLoader().load(C + 'rough_linen_nor_gl_1k.jpg'); linN.wrapS = linN.wrapT = THREE.RepeatWrapping; linN.repeat.set(3, 3);
      var seamT = canvasTex(256, 256, function (c, w, hh) { c.fillStyle = '#fbf5e6'; c.fillRect(0, 0, w, hh); c.strokeStyle = 'rgba(120,100,70,.45)'; c.lineWidth = 2; for (var k5 = 1; k5 < 9; k5++) { c.beginPath(); c.moveTo(k5 * w / 9, 0); c.lineTo(k5 * w / 9, hh); c.stroke(); } c.fillStyle = 'rgba(150,120,80,.12)'; for (var s6 = 0; s6 < 30; s6++) { c.beginPath(); c.ellipse(Math.random() * w, Math.random() * hh, 6 + Math.random() * 20, 4 + Math.random() * 12, 0, 0, 7); c.fill(); } });
      var sailM = new THREE.MeshStandardMaterial({ map: seamT, color: opts.sailColor || '#ffffff', normalMap: linN, normalScale: new THREE.Vector2(.6, .6), roughness: .95, metalness: 0, side: THREE.DoubleSide, emissive: '#1d1a14' });
      var sm = new THREE.Mesh(sgeo, sailM); sm.castShadow = true; sm.receiveShadow = true; g.add(sm);
      var sheetPts = [Cl.clone(), new THREE.Vector3(0, H + .05, -L / 2 + .7)]; var shd = new THREE.Vector3().subVectors(sheetPts[1], sheetPts[0]);
      var sheet = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, shd.length(), 4), dark); sheet.position.copy(sheetPts[0]).add(sheetPts[1]).multiplyScalar(.5); sheet.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), shd.normalize()); g.add(sheet);
    }
    g.userData.boat = { L: L };
    return g;
  };
  G.floatBoat = function (bo, t, draft) {                                                  // keep a boat on the water, rocking with the swell
    var x = bo.position.x, z = bo.position.z, h0 = this.waveH(x, z, t), e = .6;
    var dx = (this.waveH(x + e, z, t) - this.waveH(x - e, z, t)) / (2 * e), dz = (this.waveH(x, z + e, t) - this.waveH(x, z - e, t)) / (2 * e);
    var ry = bo.userData.ry0 == null ? (bo.userData.ry0 = bo.rotation.y) : bo.userData.ry0, cs = Math.cos(ry), sn = Math.sin(ry);
    var along = dz * cs + dx * sn, across = dx * cs - dz * sn;                           // slope along the boat and across it
    bo.position.y = .045 + h0 - draft;
    bo.rotation.set(-Math.atan(along) * 1.4, ry, Math.atan(across) * 1.6 + Math.sin(t * .9 + x) * .015, 'YXZ');
  };
  G.boatOld = function (g, color, sail) {
    // a simple wooden hull (a lathe shape cut in half, stretched), a mast and a big lateen sail like Sorolla's Valencia boats
    var pts = []; for (var i = 0; i <= 10; i++) pts.push(new THREE.Vector2(Math.sin(i / 10 * Math.PI / 2) * .9 + .05, i / 10 * .7));
    var hull = new THREE.Mesh(new THREE.LatheGeometry(pts, 24, 0, Math.PI), new THREE.MeshStandardMaterial({ color: color, roughness: .7, side: THREE.DoubleSide }));
    hull.rotation.set(Math.PI, 0, Math.PI / 2); hull.scale.set(1, 2.1, 1); hull.position.y = .72; hull.castShadow = true; hull.receiveShadow = true; g.add(hull);
    M(GB, mat('#5a3a25', .8), .1, .06, 3.9, 0, .72, 0, 0, 0, 0, g); M(GB, mat('#c49a5a', .8), 1.4, .04, .12, 0, .5, .4, 0, 0, 0, g);
    if (sail) {
      M(GC, mat('#5a3a25', .8), .05, 3.6, .05, 0, 2.4, .4, 0, 0, 0, g);
      var sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0, 3.1); sh.lineTo(-2.4, .2); sh.lineTo(0, 0);
      var sm = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshStandardMaterial({ color: '#fbf6ea', roughness: .9, side: THREE.DoubleSide, emissive: '#222' }));
      sm.position.set(.04, .9, .4); sm.rotation.y = Math.PI / 2; sm.castShadow = true; g.add(sm);
    }
  };
  /* the painting at the start: you walk up to it and it opens */
  G.painting = function () {
    var self = this, S = this.scene, P = this.paint = new THREE.Group(); P.position.set(0, 0, 11.2); S.add(P);
    var frameM = mat('#b8892e', .45, { metalness: .3 });
    function make(tex, ar) {
      var H = 2.3, W = H * ar;
      var cm = new THREE.MeshBasicMaterial({ map: tex, transparent: true, fog: false });
      var canvas = new THREE.Mesh(new THREE.PlaneGeometry(W, H), cm); canvas.position.y = 1.55; P.add(canvas);
      [[W + .24, .12, 0, H / 2 + .06], [W + .24, .12, 0, -H / 2 - .06], [.12, H, -W / 2 - .06, 0], [.12, H, W / 2 + .06, 0]].forEach(function (q) { M(GB, frameM, q[0], q[1], .08, q[2], 1.55 + q[3], -.01, 0, 0, 0, P); });
      M(GB, mat('#6b4a2e', .8), .06, 1.5, .06, -W / 2 + .2, .5, -.1, 0, 0, 0, P); M(GB, mat('#6b4a2e', .8), .06, 1.5, .06, W / 2 - .2, .5, -.1, 0, 0, 0, P);
      P.traverse(function (x) { if (x.material) { x.material = x.material.clone(); x.material.transparent = true; } });
    }
    new THREE.TextureLoader().load(this.base + this.cfg.painting.img, function (t) { t.colorSpace = THREE.SRGBColorSpace; make(t, t.image.width / t.image.height); }, undefined, function () {
      make(canvasTex(512, 500, function (c, w, hh) { var g = c.createLinearGradient(0, 0, 0, hh); g.addColorStop(0, '#9cc7df'); g.addColorStop(.6, '#3f8fb0'); g.addColorStop(.61, '#e8d2a0'); g.addColorStop(1, '#e8d2a0'); c.fillStyle = g; c.fillRect(0, 0, w, hh); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(w * .45, hh * .55, 40, 120, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(w * .6, hh * .58, 36, 110, 0, 0, 7); c.fill(); c.font = 'italic 24px Georgia'; c.fillStyle = '#3b2a1a'; c.fillText('Sorolla, Paseo a orillas del mar', 20, hh - 20); }), 1.02);
    });
    this.paintFade = 1;
  };

  /* ---------- loading the models */
  G.loadAll = function () {
    var self = this, L = new THREE.GLTFLoader();
    function glb(url) { return new Promise(function (ok, no) { L.load(url, ok, undefined, no); }); }
    Promise.all([glb(DIR + 'lib/comedor/painted_wooden_table.glb'), glb(DIR + 'lib/comedor/painted_wooden_chair_01.glb'), glb(DIR + 'lib/people/rb-abuela.glb'), glb(DIR + 'lib/people/rb-tia.glb'),
      glb(DIR + 'lib/people/m06-pedro.glb').catch(function () { return null; }), glb(DIR + 'lib/people/m06-pedro.glb').catch(function () { return null; }), glb(DIR + 'lib/people/m06-pedro.glb').catch(function () { return null; })]).then(function (res) {
      self.props(res[0], res[1]);
      self.seatLady(res[2], self.ladySeats[0], res[1]); self.seatLady(res[3], self.ladySeats[1], res[1]);
      self.fishermen(res.slice(4));
      self.painting();
      self.cat3d = new Cat(DIR + 'lib/martina/martina-blender.glb'); self.cat3d.root.position.set(2.6, .02, 12); self.cat3d.root.rotation.y = 2.4; self.scene.add(self.cat3d.root);
      self.cat3d.meshes.forEach(function (m) { self.hits.push(m); });
      self.loadEl.remove();
      self.restore();
      self.ready = true; window.SR_READY = true;
    }).catch(function (e) { self.loadEl.textContent = 'The game could not load the beach.'; if (window.console) console.error(e); });
  };
  /* the fishermen by their boat (David 2026-12-11: "it would be helpful if there were pescadores to talk to"): three standing
     men (Rocketbox, MIT) beside the beached boat, as in Sorolla's beaches: straw hats, no ponchos, a red faja (sash) at the
     waist, a net spread on the sand and over the gunwale. Clicking them counts as the spot "los pescadores". */
  G.fishermen = function (gl) {
    var self = this, sp = this.spots.pescadores, places = [[8.9, 2.0, 1.1], [9.6, 4.9, 2.6], [12.2, 1.6, -.6]];
    gl.forEach(function (g, i) {
      if (!g) return;
      var per = new Person(g); per.mixer.update(0);
      per.model.traverse(function (x) {
        if (!x.isMesh) return; var mt = [].concat(x.material);
        // 2026-12-11: the Joaquín/Manuel models had body faces removed under their ponchos (hollow once hidden), so all three are
        // the full-bodied Pedro model, varied: shirt tint and hat; every material solid and double-sided
        var tint = [null, '#c9d6e6', '#e9e2d2'][i];
        x.material = mt.map(function (m) { var c = m.clone(); c.metalness = 0; c.side = THREE.DoubleSide; c.transparent = false; c.depthWrite = true; if (c.map && c.alphaTest === 0 && /opacity/.test(c.name)) c.alphaTest = .5;
          if (c.name === 'hat' && i) { c.map = null; c.color.set(i === 1 ? '#dcc58c' : '#b39260'); c.roughness = .9; }
          if (/body/.test(c.name) && tint) c.color.set(tint);
          return c; });
        if (x.material.length === 1) x.material = x.material[0];
        x.userData.hit = { kind: 'spot', id: 'pescadores' }; self.hits.push(x);
      });
      var gr = new THREE.Group(); gr.position.set(places[i][0], 0, places[i][1]); gr.rotation.y = places[i][2]; gr.add(per.root); self.scene.add(gr);
      gr.updateMatrixWorld(true); var bb = new THREE.Box3().setFromObject(per.model); per.root.position.y -= bb.min.y;   // feet on the sand
      gr.updateMatrixWorld(true);
      var pel = per.bones.pelvis ? per.bones.pelvis.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(places[i][0], 1, places[i][1]);
      // 2026-12-11 (David: "the hats need to be centred on their heads"): the model's own hat is hidden and a straw boater is fitted
      // to each man's skull (found from the head's own skinned vertices: its centre and the top of the head), level, sitting just
      // above the ears, and attached to the head bone so it follows the head as he moves.
      (function fitHat() {
        // (the glTF loader splits each person into one skinned mesh per material: body, head, hair; read them all)
        var hatMeshes = [], parts = [], head = per.bones.head; if (!head) return;
        per.model.traverse(function (x) { if (x.isSkinnedMesh) { if ([].concat(x.material).some(function (m) { return m.name === 'hat'; })) hatMeshes.push(x); else parts.push(x); } });
        var v = new THREE.Vector3(), top = -1e9, cx = 0, cz = 0, n = 0, pts = [];
        parts.forEach(function (body) {
          var sk = body.skeleton, hi = sk.bones.indexOf(head), pos = body.geometry.attributes.position, si = body.geometry.attributes.skinIndex, sw = body.geometry.attributes.skinWeight;
          if (hi < 0 || !si) return; body.updateMatrixWorld(true); sk.update();
          for (var k = 0; k < pos.count; k++) {
            var wgt = 0; for (var c = 0; c < 4; c++) if (si.getComponent(k, c) === hi) wgt += sw.getComponent(k, c);
            if (wgt < .9) continue;
            v.fromBufferAttribute(pos, k); body.applyBoneTransform(k, v); v.applyMatrix4(body.matrixWorld); pts.push(v.clone()); if (v.y > top) top = v.y;
          }
        });
        hatMeshes.forEach(function (hm) { hm.visible = false; });             // the model's own hat (it sat off the head) is hidden in any case
        if (!pts.length) return;
        pts.forEach(function (p) { if (p.y > top - .09) { cx += p.x; cz += p.z; n++; } }); cx /= n; cz /= n;      // the centre of the crown of the head
        var hat = new THREE.Group(), straw = new THREE.MeshStandardMaterial({ color: ['#d9c38a', '#dcc58c', '#b39260'][i], roughness: .9, metalness: 0, side: THREE.DoubleSide }), band = new THREE.MeshStandardMaterial({ color: '#2b2622', roughness: .8, metalness: 0 });
        var crown = new THREE.Mesh(new THREE.CylinderGeometry(.105, .11, .085, 24), straw); crown.position.y = .042; hat.add(crown);
        var topD = new THREE.Mesh(new THREE.CircleGeometry(.105, 24), straw); topD.rotation.x = -Math.PI / 2; topD.position.y = .085; hat.add(topD);
        var brim = new THREE.Mesh(new THREE.RingGeometry(.1, .2, 32), straw); brim.rotation.x = -Math.PI / 2; brim.position.y = .004; hat.add(brim);
        var bnd = new THREE.Mesh(new THREE.CylinderGeometry(.112, .112, .022, 24, 1, true), band); bnd.position.y = .016; hat.add(bnd);
        hat.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.userData.hit = { kind: 'spot', id: 'pescadores' }; self.hits.push(o); } });
        hat.position.set(cx, top - .085, cz);   // the crown covers the top of the head; the brim sits just above the ears self.scene.add(hat); hat.updateMatrixWorld(true);
        head.attach(hat);                                                       // keeps where it sits now, then follows the head
      })();
      if (false) { var sash = new THREE.Mesh(new THREE.TorusGeometry(.17, .045, 8, 24), mat('#b8352a', .8)); sash.rotation.x = Math.PI / 2; sash.scale.set(1, .72, 1); sash.position.set(pel.x - gr.position.x, pel.y + .08, pel.z - gr.position.z); sash.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), -gr.rotation.y); gr.add(sash); }
      self.obstacles.push([places[i][0] - .35, places[i][0] + .35, places[i][1] - .35, places[i][1] + .35]);
    });
    // a fishing net spread on the sand beside the boat, and one hung over the side
    var netT = canvasTex(256, 256, function (c, w, hh) { c.clearRect(0, 0, w, hh); c.strokeStyle = 'rgba(92,72,48,.85)'; c.lineWidth = 2; for (var k = -w; k < w * 2; k += 14) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + hh, hh); c.stroke(); c.beginPath(); c.moveTo(k, hh); c.lineTo(k + hh, 0); c.stroke(); } });
    var netM = new THREE.MeshStandardMaterial({ map: netT, transparent: true, roughness: 1, side: THREE.DoubleSide, depthWrite: false });
    M(new THREE.PlaneGeometry(2.4, 1.6), netM, 1, 1, 1, 8.6, .015, 3.4, -Math.PI / 2, 0, .4, this.scene).castShadow = false;
    [[8.4, 3.0], [8.9, 3.9]].forEach(function (q) { M(new THREE.SphereGeometry(.07, 10, 8), mat('#d9b25a', .6), 1, 1, 1, q[0], .06, q[1], 0, 0, 0, self.scene); });   // cork floats
  };
  G.seatLady = function (gltf, seat, chairG) {
    var per = new Person(gltf); per.mixer.update(0); per.root.updateMatrixWorld(true);
    per.model.traverse(function (x) { if (x.isMesh) [].concat(x.material).forEach(function (m) { m.metalness = 0; m.side = THREE.DoubleSide; }); });   // no dark, shiny faces; no see-through clothes
    var hip = per.bones.pelvis ? per.bones.pelvis.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3();
    var g = new THREE.Group(); g.position.set(seat[0], 0, seat[1]); g.rotation.y = seat[2]; this.scene.add(g);
    per.root.position.set(-hip.x, 0, -hip.z + .05); g.add(per.root);
    var c = chairG.scene.clone(); c.position.z -= .02; g.add(c);
    this.obstacles.push([seat[0] - .45, seat[0] + .45, seat[1] - .45, seat[1] + .45]);
  };

  /* ---------- controls (as in quienfue.js) */
  G.controls = function () {
    var self = this, cv = this.r.domElement, st = this.stage;
    var KEYS = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'tl', ArrowLeft: 'tl', KeyD: 'tr', ArrowRight: 'tr' };
    st.addEventListener('keydown', function (e) {
      if (e.target !== st || self.onMap) return;
      if (KEYS[e.code]) { self.keys[KEYS[e.code]] = true; e.preventDefault(); return; }
      if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (!e.repeat) self.act(self.centerTarget()); return; }
      if (e.code === 'KeyR') { e.preventDefault(); self.replay(); }
    });
    st.addEventListener('keyup', function (e) { if (KEYS[e.code]) self.keys[KEYS[e.code]] = false; });
    st.addEventListener('blur', function () { self.keys = {}; setTimeout(function () { if (self.started && !self.onMap && !st.contains(document.activeElement)) self.focusEl.style.display = 'block'; }, 150); });
    st.addEventListener('focus', function () { self.focusEl.style.display = 'none'; });
    var down = null;
    cv.addEventListener('pointerdown', function (e) { ctx(); st.focus({ preventScroll: true }); down = { x: e.clientX, y: e.clientY, moved: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener('pointermove', function (e) {
      var b = cv.getBoundingClientRect(); self.mouse = { x: (e.clientX - b.left) / b.width * 2 - 1, y: -(e.clientY - b.top) / b.height * 2 + 1, px: e.clientX - b.left, py: e.clientY - b.top };
      if (down && (e.buttons & 1)) {
        var dx = e.clientX - down.x, dy = e.clientY - down.y; down.moved += Math.abs(dx) + Math.abs(dy); down.x = e.clientX; down.y = e.clientY;
        if (down.moved > 5) { cv.classList.add('drag'); self.yaw -= dx * .0052; self.pitch = clamp(self.pitch - dy * .0045, -1.1, .8); }
      }
    });
    cv.addEventListener('pointerup', function () { var click = down && down.moved <= 5; down = null; cv.classList.remove('drag'); if (click) self.act(self.mouseTarget()); });
    cv.addEventListener('pointerleave', function () { self.mouse = null; self.tip.style.display = 'none'; });
  };
  G.pick = function (ndc) {
    this.ray.setFromCamera(ndc, this.cam);
    var hs = this.ray.intersectObjects(this.hits, false);
    for (var i = 0; i < hs.length; i++) { var d = hs[i].object.userData.hit; if (d) return { kind: d.kind, id: d.id, dist: hs[i].distance }; }
    return null;
  };
  G.mouseTarget = function () { return this.mouse ? this.pick(new THREE.Vector2(this.mouse.x, this.mouse.y)) : this.centerTarget(); };
  G.centerTarget = function () { return this.pick(new THREE.Vector2(0, 0)); };
  G.tipFor = function (t) {
    if (!t) return '';
    if (t.kind === 'spot') return 'Go to <i>' + esc(this.spots[t.id].cfg.es) + '</i>';
    if (t.kind === 'cat') return 'Pet <i>Martina</i>';
    return '';
  };

  /* ---------- each frame */
  G.frame = function (dt, t) {
    var self = this;
    if (this.pos) {
      var k = this.keys, sp = 2.6 * dt, f = (k.f ? 1 : 0) - (k.b ? 1 : 0);
      if (k.tl) this.yaw += 1.9 * dt; if (k.tr) this.yaw -= 1.9 * dt;
      if (f && !this.choosing) this.move(-Math.sin(this.yaw) * f * sp, -Math.cos(this.yaw) * f * sp);
      this.cam.position.copy(this.pos); this.cam.position.y += Math.sin(t * 7) * (f ? .012 : 0);
      this.cam.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    }
    // the sea moves; waves run up the sand as a thin sheet with foam at the edge, then slide back; flecks of light drift
    if (this.seaGeo && !(this.lowQ && (this.fr = (this.fr || 0) + 1) % 2)) {
      var p = this.seaGeo.attributes.position, b = this.seaBase;
      for (var i = 0; i < p.count; i++) p.array[i * 3 + 1] = this.waveH(b[i * 3], b[i * 3 + 2], t);
      p.needsUpdate = true; this.seaGeo.computeVertexNormals();
    }
    if (this.seaU) this.seaU.uT.value = t;
    if (this.swash) {
      var reachMax = -2;
      this.swash.forEach(function (w, k) {
        var ph = ((t / 6.5) + w.ph) % 1, up = ph < .42 ? Math.sin(ph / .42 * Math.PI / 2) : 1 - (ph - .42) / .58, ease = up * up * (3 - 2 * up);
        var front = -2.4 + ease * (1.6 + (k === 1 ? .5 : k === 2 ? -.3 : 0));               // the leading edge, from the waterline up the sand
        w.sheet.position.z = front - 1.2; w.foam.position.z = front - .25;
        var fade = ph < .42 ? 1 : Math.max(0, 1 - (ph - .42) / .5); w.sheet.material.opacity = .9 * fade; w.foam.material.opacity = .95 * fade;
        w.foam.material.map.offset.x += dt * .004 * (k % 2 ? -1 : 1); reachMax = Math.max(reachMax, front);
      });
      var wTop = Math.min(-.3, reachMax + .5), wBot = -2.15; this.wet.scale.y = Math.max(.1, wTop - wBot); this.wet.position.z = (wTop + wBot) / 2;   // wet sand only on land, up to where the waves reached
      this.breaker.material.opacity = .45 + .3 * Math.sin(t * 1.1); this.breaker.position.z = -4.3 + Math.sin(t * .7) * .25; this.breaker.material.map.offset.x = t * .003;
    }
    if (this.sparks && !this.lowQ) { this.sparks[0].material.map.offset.set(t * .004, t * .002); this.sparks[1].material.map.offset.set(-t * .003, t * .0035); this.sparks[0].material.opacity = .35 + .2 * Math.sin(t * 3.1); this.sparks[1].material.opacity = .35 + .2 * Math.sin(t * 2.3 + 1); }
    if (this.sailboat) this.floatBoat(this.sailboat, t, .14);
    if (this.farBoats) this.farBoats.forEach(function (bo, i) { self.floatBoat(bo, t + i, .14); bo.position.x += Math.sin(t * .1 + i) * .004; });
    // laptops that struggle: after a few seconds under ~40 frames a second, lighter water (no flecks, the swell every other frame)
    if (!this.qDone) { this.qN = (this.qN || 0) + 1; this.qT = (this.qT || 0) + dt; if (this.qT > 4) { this.qDone = true; if (this.qN / this.qT < 40) { this.lowQ = true; this.sparks.forEach(function (m) { m.visible = false; }); this.r.setPixelRatio(1); this.sizeStage(); } } }
    MIXERS.forEach(function (m) { m.update(dt); });
    if (this.cat3d && this.ready) this.cat3d.update(dt, t, this);
    // the painting opens as you come near: it fades into the beach behind it
    if (this.paint) {
      var dz = this.pos.z - this.paint.position.z, near = Math.hypot(this.pos.x - this.paint.position.x, dz);
      var want = (this.state && this.state.opened) || near < 2.6 ? 0 : 1;
      if (this.started && near < 2.6 && this.state && !this.state.opened) { this.state.opened = true; this.save(); this.openPainting(); }
      this.paintFade += (want - this.paintFade) * Math.min(1, dt * 1.6);
      var pf = this.paintFade; this.paint.visible = pf > .02; this.paint.traverse(function (x) { if (x.material) x.material.opacity = pf; });
    }
    // spot labels, glow on the spot under the mouse
    if (this.ready) {
      var w = this.stage.clientWidth, hh = this.stage.clientHeight, v = new THREE.Vector3(), st = this.state;
      var tg = this.started ? (this.mouse ? this.mouseTarget() : this.centerTarget()) : null, hov = tg && tg.kind === 'spot' ? tg.id : null;
      var want2 = st && st.stage === 'r1' ? this.cfg.situations[st.order[st.i]] : null;
      Object.keys(this.spots).forEach(function (id) {
        var s = self.spots[id]; v.copy(s.g.position); v.y = s.labelY; var d = v.distanceTo(self.cam.position); v.project(self.cam);
        var show = self.started && !self.cardEl && st && st.stage === 'r1' && st.opened && v.z < 1 && d < 45 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
        s.label.style.display = show ? 'block' : 'none';
        if (show) { s.label.style.left = ((v.x + 1) / 2 * w) + 'px'; s.label.style.top = ((1 - v.y) / 2 * hh) + 'px'; }
        s.label.classList.toggle('hover', hov === id);
        s.label.classList.toggle('pulse', !!(want2 && self.wrongSpots >= 2 && want2.spot === id));
        var gl = hov === id ? .35 : (want2 && self.wrongSpots >= 2 && want2.spot === id ? .2 + .2 * Math.sin(t * 5) : 0);
        s.mats.forEach(function (m) { if (!m.userData.em) m.userData.em = m.emissive.clone(); if (gl) m.emissive.setRGB(gl, gl * .75, gl * .3); else m.emissive.copy(m.userData.em); });
        s.ring.material.opacity = .35 + .25 * Math.sin(t * 2.2 + s.g.position.x) + (hov === id ? .3 : 0);
        s.ring.visible = !!(st && st.opened && st.stage === 'r1');
      });
      this.r.domElement.classList.toggle('hot', !!tg);
      var tip = this.cardEl || this.choosing ? '' : this.tipFor(tg);
      if (tip && this.mouse) { this.tip.innerHTML = tip; this.tip.style.left = this.mouse.px + 'px'; this.tip.style.top = this.mouse.py + 'px'; this.tip.style.display = 'block'; }
      else if (tip) { this.tip.innerHTML = tip; this.tip.style.left = (w / 2) + 'px'; this.tip.style.top = (hh / 2) + 'px'; this.tip.style.display = 'block'; }
      else this.tip.style.display = 'none';
    }
    this.r.render(this.scene, this.cam);
  };
  G.move = function (dx, dz) {
    var R = .3, self = this, p = this.pos;
    function free(x, z) {
      if (x < -18 || x > 18 || z < -1.6 || z > 17) return false;
      for (var i = 0; i < self.obstacles.length; i++) { var o = self.obstacles[i]; if (x > o[0] - R && x < o[1] + R && z > o[2] - R && z < o[3] + R) return false; }
      return true;
    }
    if (free(p.x + dx, p.z + dz)) { p.x += dx; p.z += dz; } else if (free(p.x + dx, p.z)) p.x += dx; else if (free(p.x, p.z + dz)) p.z += dz;
  };

  /* ---------- voices, panels */
  // the music: an original pasodoble for banda (ElevenLabs, 2026-12-11), looping softly under the voices
  G.music = function (on) {
    try {
      if (!this.mus) { this.mus = new Audio(this.base + 'audio/game/sorolla/musica.mp3'); this.mus.loop = true; this.mus.volume = .25; this.mus.addEventListener('error', function () {}); }
      this.mus.muted = muted;
      if (on) { var pr = this.mus.play(); if (pr && pr.catch) pr.catch(function () {}); } else this.mus.pause();
    } catch (e) {}
  };
  // the train sets off: a steam whistle and chugging (ElevenLabs, 2026-12-11); the old synthesized whistle if the file is missing
  G.choo = function () { try { var a = new Audio(this.base + 'audio/game/sorolla/tren.mp3'); a.muted = muted; a.volume = .85; var pr = a.play(); if (pr && pr.catch) pr.catch(function () { whistle(); }); a.addEventListener('error', function () { whistle(); }); } catch (e) { whistle(); } };
  G.duck = function (down) { var self = this; if (this.mus) { var m = this.mus, to = down ? .07 : .25; clearInterval(this.duckT); this.duckT = setInterval(function () { m.volume = Math.max(0, Math.min(1, m.volume + (to - m.volume) * .3)); if (Math.abs(m.volume - to) < .01) { m.volume = to; clearInterval(self.duckT); } }, 60); } };
  G.voice = function (clip) {
    var self = this; ctx();
    if (this.au) { try { this.au.pause(); } catch (e) {} }
    var a = this.au = new Audio(this.base + this.cfg.audioBase + clip); a.muted = muted; this.lastClip = clip;
    return new Promise(function (res) {
      var done = false, tmo; self.duck(true); function fin() { if (done) return; done = true; clearTimeout(tmo); self.duck(false); res(); }
      a.addEventListener('ended', fin); a.addEventListener('error', fin); tmo = setTimeout(fin, 9000);
      var pr = a.play(); if (pr && pr.catch) pr.catch(fin);
    });
  };
  G.replay = function () { if (this.lastClip) this.voice(this.lastClip); };
  G.say = function (who, es, lines, clip) {
    var self = this, P = this.panel; P.innerHTML = ''; P.style.display = 'block';
    if (who) h('div', 'sr-who', esc(who), P);
    if (es) h('div', 'sr-es', esc(es), P);
    (lines || []).forEach(function (q) { var d = h('div', 'sr-en' + (q.cls ? ' ' + q.cls : ''), null, P); d.textContent = q.t; });
    if (clip) { var b = h('button', 'sr-say', '&#128266; Listen again', P); b.type = 'button'; b.onclick = function () { self.voice(clip); self.stage.focus({ preventScroll: true }); }; }
  };
  G.hidePanel = function () { this.panel.style.display = 'none'; };
  G.flash = function (msg) { var f = this.focusEl; f.textContent = msg; f.style.display = 'block'; clearTimeout(this.flT); this.flT = setTimeout(function () { f.textContent = 'Click the beach to use the keys again'; f.style.display = 'none'; }, 1800); };
  G.showHelp = function (full) {
    var self = this, e = this.helpEl;
    e.innerHTML = full ? '<kbd>W</kbd> <kbd>S</kbd> or <kbd>&#8593;</kbd> <kbd>&#8595;</kbd>: walk forward, back<br><kbd>A</kbd> <kbd>D</kbd> or <kbd>&#8592;</kbd> <kbd>&#8594;</kbd>: turn left, right<br>Drag the mouse: look around<br>Click a place: go there (from anywhere)<br><kbd>E</kbd>: the same for what is at the dot<br><kbd>R</kbd>: hear the last line again<button type="button">hide</button>' : '<button type="button">Help: keys</button>';
    e.querySelector('button').onclick = function () { self.showHelp(!full); self.stage.focus({ preventScroll: true }); };
  };

  /* ---------- state */
  G.fresh = function () { return { stage: 'r1', opened: false, order: shuffle(this.cfg.situations.map(function (s, i) { return i; })), i: 0, first1: 0, r2: 0, first2: 0, reported: false }; };
  G.save = function () { try { localStorage.setItem(this.key, JSON.stringify(this.state)); } catch (e) {} };
  G.restore = function () {
    var s = null; try { s = JSON.parse(localStorage.getItem(this.key) || 'null'); } catch (e) {}
    this.state = s && s.stage && s.order && s.order.length === this.cfg.situations.length ? s : this.fresh();
    if (this.state.opened) this.paintFade = 0;
    this.update();
    var st = this.state;
    if (st.stage === 'done') this.finish(true);
    else if (st.stage === 'r2') this.cardHtml('<h3>Welcome back</h3><p>You are on the train: Round 2, <i>El tren de la cortesía</i>.</p>', [['Keep playing', function () { self2.startMap(); }], ['Start over', function () { self2.reset(); }, 'alt']]);
    else if (st.i > 0 || st.opened) this.cardHtml('<h3>Welcome back</h3><p>Your place in the game was saved. Pick up where you left off.</p>', [['Keep playing', function () { self2.go(); }], ['Start over', function () { self2.reset(); }, 'alt']]);
    else this.card();
    var self2 = this;
  };
  G.confirmRestart = function () { var self = this; this.cardHtml('<h3>Start over?</h3><p>This clears your progress in this game and sends you back to the painting.</p>', [['Yes, start over', function () { self.reset(); }], ['Keep playing', function () {}, 'alt']]); };
  G.reset = function () {
    this.state = this.fresh(); this.save(); this.paintFade = 1; this.pos.set(0, 1.6, 15.5); this.yaw = 0; this.pitch = -.06; this.wrongSpots = 0;
    this.chooseEl.style.display = 'none'; this.choosing = false; if (this.verbEl) this.verbEl.style.display = 'none'; this.hidePanel(); this.sitEl.style.display = 'none';
    if (this.onMap) this.leaveMap();
    this.update(); this.card();
  };
  G.cardHtml = function (html, buttons, cls) {
    var self = this; if (this.cardEl) this.cardEl.remove();
    var c = this.cardEl = h('div', 'sr-card' + (cls ? ' ' + cls : ''), null, this.stage), inn = h('div', 'in', html, c);
    var row = h('div', '', null, inn); row.style.cssText = 'display:flex;gap:12px;flex-wrap:wrap;margin-top:6px';
    (buttons || []).forEach(function (b) { var e = h('button', 'go' + (b[2] ? ' ' + b[2] : ''), b[0], row); e.type = 'button'; e.onclick = function () { ctx(); c.remove(); self.cardEl = null; self.started = true; self.stage.focus({ preventScroll: true }); b[1](); }; });
    this.tip.style.display = 'none';
  };
  G.card = function () {
    var self = this;
    this.cardHtml('<h3>Un paseo por el cuadro</h3><p><b>Valencia, a summer day in 1909.</b> In front of you is Joaquín Sorolla\'s painting <i>Paseo a orillas del mar</i> (A walk by the sea). Walk up to it and step into the beach.</p>' +
      '<p><b>Round 1.</b> A card tells you a situation: <i>Hace mucho calor. ¿Qué harías?</i> Go to the place where you would do it (click it from anywhere, or walk there), then choose the right sentence. <b>Round 2</b> is a train trip across Spain.</p>' +
      '<p><kbd>W</kbd> <kbd>S</kbd> or the up and down arrows walk forward and back. <kbd>A</kbd> <kbd>D</kbd> or the left and right arrows turn. Drag the mouse to look around. Turn the sound on.</p>', [['Walk to the painting', function () { self.go(); }]]);
  };
  G.go = function () {
    sea(true); this.update(); this.music(this.musicOn);
    if (!this.state.opened) { this.say('', '', [{ t: 'Walk forward (W or the up arrow) to the painting. When you are close, it opens.' }]); return; }
    this.showSit();
  };
  G.openPainting = function () {
    var self = this; chime(); this.say('', '', [{ t: '¡Bienvenidos a la playa de Valencia! The painting has opened into the beach. Look around: eight places have a label.', cls: 'good' }]);
    setTimeout(function () { if (self.state.stage === 'r1') self.showSit(); }, window.SR_FAST ? 0 : 1800);
  };
  G.update = function () {
    var st = this.state; if (!st) return;
    this.progEl.textContent = st.stage === 'r1' ? 'Round 1: ' + st.i + ' of ' + this.cfg.situations.length : st.stage === 'r2' ? 'Round 2: ' + st.r2 + ' of ' + this.cfg.stations.length : 'Done';
  };

  /* ---------- round 1 */
  G.showSit = function () {
    var self = this, st = this.state; if (st.stage !== 'r1' || st.i >= st.order.length) return;
    var s = this.cfg.situations[st.order[st.i]], E = this.sitEl; this.wrongSpots = 0; this.hidePanel();
    E.innerHTML = '<div class="k">Situación ' + (st.i + 1) + ' de ' + st.order.length + '</div><div class="es">' + esc(s.card) + '</div><div class="en" style="display:none">' + esc(s.en) + '</div>';
    var b = h('button', 'say', '&#128266; Listen', E); b.type = 'button'; b.onclick = function () { self.voice(s.clip); self.stage.focus({ preventScroll: true }); };
    var tg = h('button', 'tog', 'Show English', E); tg.type = 'button'; tg.onclick = function () { var en = E.querySelector('.en'); var on = en.style.display === 'none'; en.style.display = on ? 'block' : 'none'; tg.textContent = on ? 'Hide English' : 'Show English'; self.stage.focus({ preventScroll: true }); };
    h('div', 'en', 'Go to the place where you would do it.', E).style.cssText = 'font-weight:600;color:#2f6f73;margin-top:4px';
    E.style.display = 'block'; this.voice(s.clip); this.update();
  };
  G.act = function (t) {
    if (!this.ready || this.cardEl || !this.started || this.choosing || !t) return;
    if (t.kind === 'cat') return this.pet();
    if (t.kind === 'spot') return this.trySpot(t.id);
  };
  G.trySpot = function (id) {
    var st = this.state; if (st.stage !== 'r1') return;
    if (!st.opened) { this.flash('Walk up to the painting first.'); return; }
    var s = this.cfg.situations[st.order[st.i]], sp = this.spots[id];
    if (id !== s.spot) {
      this.wrongSpots = (this.wrongSpots || 0) + 1; soft();
      var lines = [{ t: 'Hmm, ' + sp.cfg.es + ' (' + sp.cfg.en + ')? Think again.', cls: 'bad' }, { t: 'Hint: ' + s.spotHint, cls: 'hint' }];
      if (this.wrongSpots >= 2) lines.push({ t: 'The right place is pulsing now.', cls: 'hint' });
      this.say(sp.cfg.es, '', lines); return;
    }
    // the right spot: walk a little toward it and choose the sentence
    pop(); this.hidePanel(); this.faceSpot(id); this.choose(s);
  };
  G.faceSpot = function (id) {
    var g = this.spots[id].g.position, dx = g.x - this.pos.x, dz = g.z - this.pos.z, d = Math.hypot(dx, dz);
    if (d > 4) { var k = (d - 3.2) / d, tx = this.pos.x + dx * k, tz = this.pos.z + dz * k, from = this.pos.clone(), T = 0, self = this; tz = clamp(tz, -1.4, 16.5);
      this.tw = function () {}; var steps = 0, run = function () { T += .04; var u = Math.min(1, T); self.pos.x = from.x + (tx - from.x) * u; self.pos.z = from.z + (tz - from.z) * u; if (u < 1 && steps++ < 60) requestAnimationFrame(run); }; requestAnimationFrame(run); }
    this.yaw = Math.atan2(-dx, -dz); this.pitch = -.12;
  };
  G.choose = function (s) {
    var self = this, C = this.chooseEl, st = this.state, wrong = 0; this.choosing = true; C.innerHTML = ''; C.style.display = 'block';
    h('div', 'k', 'Situación ' + (st.i + 1) + ' · ' + esc(this.spots[s.spot].cfg.es), C);
    h('div', 's', esc(s.card), C); h('div', 'q', 'Right place! Now choose what you would do.', C);
    if (s.gloss) h('div', 'q', '<i>' + esc(s.gloss) + '</i>', C);                       // a new word in the sentences (e.g. debajo de = under)
    var row = h('div', 'opts', null, C), fb = h('div', 'fb', '', C);
    shuffle(s.options).forEach(function (o) {
      var b = h('button', '', esc(o[0]), row); b.type = 'button';
      b.onclick = function () {
        if (b.classList.contains('no') || self.chosenOk) return;
        if (o[0] === s.options[0][0]) {
          self.chosenOk = true; b.classList.add('yes'); chime(); if (!wrong) st.first1++;
          fb.className = 'fb good'; fb.textContent = '¡Muy bien! Lucas says it:'; self.save();
          self.voice(s.lucas).then(function () {
            setTimeout(function () { self.chosenOk = false; C.style.display = 'none'; self.choosing = false; if (self.verbEl) self.verbEl.style.display = 'none';
              self.say('Lucas', o[0], [{ t: 'That is what you would do. ' + (st.i + 1 < st.order.length ? 'Next situation!' : 'That was the last one!'), cls: 'good' }], s.lucas);
              st.i++; self.save(); self.update(); self.stage.focus({ preventScroll: true });
              if (st.i >= st.order.length) setTimeout(function () { self.round1Done(); }, window.SR_FAST ? 0 : 1600); else setTimeout(function () { self.showSit(); }, window.SR_FAST ? 0 : 1600);
            }, window.SR_FAST ? 0 : 500);
          });
        } else {
          wrong++; soft(); b.classList.add('no');
          fb.className = 'fb' + (wrong >= 2 ? ' hint' : ''); fb.textContent = (wrong >= 2 ? 'Try again. ' : 'Not quite. ') + o[1];
          if (wrong === 2) self.verbPanel(s.verb);
        }
      };
    });
    var V = this.cfg.verbs[s.verb];
    if (V) { var ib = h('button', 'sr-info', '&#128214; See all the conditional forms of&nbsp;<b>' + esc(V.title) + '</b>', C); ib.type = 'button'; ib.onclick = function () { self.verbPanel(s.verb); }; }
  };
  G.verbPanel = function (verb) {
    var V = this.cfg.verbs[verb]; if (!V) return;
    var P = this.verbEl || (this.verbEl = h('div', 'sr-verb', null, this.stage)); P.innerHTML = '';
    h('h4', '', esc(V.title) + ' · what I would do (condicional)', P);
    var tb = h('table', '', null, P), pers = this.cfg.persons;
    V.forms.forEach(function (f, i) { var tr = h('tr', '', null, tb); h('td', 'p', esc(pers[i]), tr); h('td', 'f', esc(f).replace(/\[([^\]]*)\]/g, '<em>$1</em>'), tr); });
    if (V.note) h('div', 'n', esc(V.note), P);
    var b = h('button', '', 'Close', P); b.type = 'button'; b.onclick = function () { P.style.display = 'none'; };
    P.style.display = 'block';
  };
  G.catSound = function (trill) {
    if (this.purrAu) { try { this.purrAu.pause(); } catch (e) {} }
    var a = this.purrAu = new Audio(this.base + (trill ? this.cfg.cat.trill : this.cfg.cat.purr)); a.muted = muted; var pr = a.play(); if (pr && pr.catch) pr.catch(function () {});
  };
  G.hearts = function (n) {
    var self = this, v = this.cat3d.J.head.getWorldPosition(new THREE.Vector3()); v.y += .15; v.project(this.cam);
    var w = this.stage.clientWidth, hh = this.stage.clientHeight;
    for (var i = 0; i < n; i++) (function (i) { setTimeout(function () { var e = h('div', 'sr-hearts', '&#10084;', self.stage); e.style.left = ((v.x + 1) / 2 * w + (i % 5 - 2) * 16) + 'px'; e.style.top = ((1 - v.y) / 2 * hh) + 'px'; setTimeout(function () { e.remove(); }, 1700); }, i * 160); })(i);
  };
  G.pet = function () { ctx(); this.cat3d.pet(performance.now() / 1000); this.catSound(Math.random() < .3); this.hearts(5); };
  G.confetti = function (cx, cy) {
    var cols = ['#f5cf4a', '#c0392b', '#2e7d4f', '#2f6f73', '#e2b96b', '#e0436b'], w = this.stage.clientWidth, hh = this.stage.clientHeight;
    cx = cx == null ? w / 2 : cx; cy = cy == null ? hh / 3 : cy;
    for (var i = 0; i < 60; i++) {
      var c = h('div', 'sr-conf', null, this.stage), an = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 160; c.style.left = cx + 'px'; c.style.top = cy + 'px'; c.style.background = cols[i % cols.length];
      c.animate([{ transform: 'translate(0,0) rotate(0deg)', opacity: 1 }, { transform: 'translate(' + (Math.cos(an) * sp) + 'px,' + (Math.sin(an) * sp * .6 - 40) + 'px) rotate(' + (200 + Math.random() * 300) + 'deg)', opacity: 1, offset: .45 }, { transform: 'translate(' + (Math.cos(an) * sp * 1.2) + 'px,' + (Math.sin(an) * sp * .6 + 140) + 'px) rotate(' + (500 + Math.random() * 400) + 'deg)', opacity: 0 }], { duration: 1500 + Math.random() * 700, delay: Math.random() * 250, easing: 'ease-out', fill: 'forwards' });
      (function (c) { setTimeout(function () { c.remove(); }, 2900); })(c);
    }
  };
  G.round1Done = function () {
    var self = this, st = this.state;
    // Martina comes to you and celebrates: she hops in front of you, hearts and confetti
    var t = performance.now() / 1000, c = this.cat3d, fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw);
    c.q = []; c.act = null; c.at = null; c.root.position.set(clamp(this.pos.x + fx * 2.2, -17, 17), .02, clamp(this.pos.z + fz * 2.2, -1, 16.5)); c.celebrate(t);
    this.catSound(true); this.hearts(8);
    var v = c.root.position.clone(); v.y += .4; v.project(this.cam); this.confetti((v.x + 1) / 2 * this.stage.clientWidth, (1 - v.y) / 2 * this.stage.clientHeight);
    try { document.dispatchEvent(new CustomEvent('martina:celebrate')); } catch (e) {}
    this.sitEl.style.display = 'none';
    setTimeout(function () {
      self.cardHtml('<h3>Round 1 done!</h3><p>You chose ' + st.first1 + ' of ' + st.order.length + ' sentences right on the first try. You said what you <b>would</b> do: <i>me bañaría, haría, pondría, saldría</i>.</p>' +
        '<p><b>Round 2 · El tren de la cortesía.</b> Now you take the train across Spain. At each station, someone speaks to you: build a polite request from the word tiles. They are strangers, so use <b>usted</b>: <i>¿Me podría...?</i> or <i>Me gustaría...</i></p>',
        [['Start Round 2', function () { st.stage = 'r2'; st.r2 = 0; self.save(); self.update(); self.startMap(); }]]);
    }, window.SR_FAST ? 0 : 2600);
  };

  /* ---------- round 2: the railway map */
  G.startMap = function (noScene) {
    var self = this, st = this.state; sea(false); this.onMap = true; this.sitEl.style.display = 'none'; this.hidePanel();
    if (!this.mapEl) {
      var E = this.mapEl = h('div', 'sr-map', null, this.stage);
      var box = this.mapBox = h('div', 'sr-mapbox', null, E), inn = this.mapIn = h('div', 'sr-mapin', null, box);
      var img = this.mapImg = h('img', '', null, inn); img.alt = 'An old railway map of Spain'; img.draggable = false;
      this.svgNS = 'http://www.w3.org/2000/svg';
      var svg = this.svg = document.createElementNS(this.svgNS, 'svg'); svg.setAttribute('viewBox', '0 0 1000 800'); inn.appendChild(svg);
      this.sceneEl = h('div', 'sr-scene', null, E);
      img.onload = function () { self.mapAR = img.naturalWidth / img.naturalHeight; self.svg.setAttribute('viewBox', '0 0 1000 ' + Math.round(1000 / self.mapAR)); self.layoutMap(); self.drawMap(); };
      img.onerror = function () { self.mapAR = 1.25; self.svg.setAttribute('viewBox', '0 0 1000 800'); img.style.visibility = 'hidden'; inn.style.background = '#efe3c6'; self.layoutMap(); self.drawMap(); };
      img.src = this.base + this.cfg.map.img;
    }
    this.mapEl.style.display = 'block'; this.progEl.style.zIndex = 6; this.update(); this.layoutMap();
    if (this.mapAR) this.drawMap();
    if (!noScene) this.scene2(); else this.sceneEl.innerHTML = '<div class="k">El tren de la cortesía</div><h4><span class="ic">🚂</span>¡Buen viaje!</h4><p style="font-size:16px">You crossed Spain from Valencia to Sevilla, asking politely at every station.</p>';
  };
  G.leaveMap = function () { this.onMap = false; if (this.mapEl) this.mapEl.style.display = 'none'; };
  G.layoutMap = function () {
    if (!this.mapBox || !this.mapAR) return;
    var bw = this.mapBox.clientWidth - 16 - 12, bh = this.mapBox.clientHeight - 16 - 12, w = bw, hh = w / this.mapAR;   // inside the padding and the white map border
    if (hh > bh) { hh = bh; w = hh * this.mapAR; }
    this.mapIn.style.width = w + 'px'; this.mapIn.style.height = hh + 'px';
  };
  G.svgEl = function (tag, attrs, p) { var e = document.createElementNS(this.svgNS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); (p || this.svg).appendChild(e); return e; };
  G.drawMap = function () {
    var self = this, S = this.cfg.stations, st = this.state, svg = this.svg; while (svg.firstChild) svg.removeChild(svg.firstChild);
    var H = 1000 / this.mapAR, sx = function (s) { return s.x * 1000; }, sy = function (s) { return s.y * H; };
    // the stretches already travelled
    for (var i = 0; i < Math.min(st.r2, S.length - 1); i++) this.svgEl('line', { x1: sx(S[i]), y1: sy(S[i]), x2: sx(S[i + 1]), y2: sy(S[i + 1]), stroke: '#7a2e1c', 'stroke-width': 9, 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke', 'stroke-dasharray': '1 0' });
    this.trackLayer = this.svgEl('g', {});
    S.forEach(function (s, i) {
      var done = i < st.r2, cur = i === Math.min(st.r2, S.length - 1);
      self.svgEl('circle', { cx: sx(s), cy: sy(s), r: cur ? 22 : 15, fill: done ? '#2A9D5C' : cur ? '#a5482b' : '#fff8e6', stroke: '#3b2a1a', 'stroke-width': 3, 'vector-effect': 'non-scaling-stroke' });
      var t = self.svgEl('text', { x: sx(s) + 26, y: sy(s) + 10, 'class': 'sr-stn', 'font-size': 34 }); t.textContent = s.name;
    });
    var at = S[Math.min(st.r2, S.length - 1)];
    this.train = this.svgEl('text', { x: sx(at) - 34, y: sy(at) - 26, 'font-size': 60 }); this.train.textContent = '🚂';
  };
  G.scene2 = function () {
    var self = this, st = this.state, S = this.cfg.stations;
    if (st.r2 >= S.length) return this.finishTrip();
    var s = S[st.r2], E = this.sceneEl, built = [], wrong = 0; E.innerHTML = '';
    h('div', 'k', 'Estación ' + (st.r2 + 1) + ' de ' + S.length + ' · ' + esc(s.name), E);
    h('h4', '', '<span class="ic">' + s.icon + '</span>' + esc(s.place), E);
    var l1 = h('div', 'line', '<b>' + esc(s.who) + ' <span style="text-transform:none;font-weight:600;color:#6b5d4a">(' + esc(s.whoEn) + ')</span></b><span class="es">' + esc(s.hola.es) + '</span>' + (s.hola.gloss ? '<div class="gl">' + esc(s.hola.gloss) + '</div>' : ''), E);
    var hb = h('button', 'sr-say', '&#128266; Listen', l1); hb.type = 'button'; hb.onclick = function () { self.voice(s.hola.clip); };
    // the scene: Lucas with the person at this station (an illustration; hidden until the picture exists)
    var pic = h('img', 'sr-stpic', null, E); pic.alt = 'Lucas ' + (s.place || ''); pic.onerror = function () { pic.style.display = 'none'; if (pic.parentNode && pic.parentNode !== E) pic.parentNode.style.display = 'none'; }; pic.src = this.base + 'm07/img/estaciones/' + s.id + '.jpg';
    h('div', 'task', '✎ ' + esc(s.task), E);
    // 2026-12-11 (David: drag and click the words to their place at will, left to right): click a word to add it at the end;
    // drag a word from the bank to any place in the line, or drag words in the line left and right; a bar shows where it lands;
    // click a word in the line (or drag it out) to send it back; with a word in the line focused, the arrow keys move it.
    var PH = '<span class="ph">Click the words, or drag them into place…</span>';
    var line = h('div', 'sr-built', PH, E);
    var tray = h('div', 'sr-tiles', null, E);
    var row = h('div', 'sr-row', null, E), chk = h('button', '', 'Check', row), clr = h('button', 'alt', 'Clear', row), fb = h('div', 'sr-fb', '', E);
    chk.type = clr.type = 'button';
    var drag = null, ins = null;
    function locked() { return line.classList.contains('ok'); }
    // 2026-12-11 (David): the conversation first, the pictures below and small: the scene (Lucas at this station) and ONE photo
    // at a time of the place you are going to (the next city; at the last station, Sevilla), crossfading, with its caption
    clearInterval(this.montT);
    var dest = S[Math.min(st.r2 + 1, S.length - 1)], ph = (this.cfg.photos || {})[dest.id];
    var pics = h('div', 'sr-pics', null, E), pb = h('div', '', null, pics); pb.appendChild(pic); h('div', 'lb', esc(s.place || ''), pb);
    if (ph && ph.length) {
      var cf = h('div', 'cf', null, pics), lab = h('div', 'lb', '', cf), ims = ph.map(function (p, k) { var im = h('img', k ? '' : 'on', null, cf); im.alt = p.es; im.src = self.base + 'm07/img/ciudades/' + p.file; return im; }), ci = 0;
      cf.insertBefore(lab, null);
      var showP = function () { ims.forEach(function (im, k) { im.classList.toggle('on', k === ci); }); lab.textContent = (st.r2 + 1 < S.length ? 'Next stop: ' : '') + dest.name + ' · ' + ph[ci].es; };
      showP(); this.montT = setInterval(function () { if (!document.body.contains(cf)) { clearInterval(self.montT); return; } ci = (ci + 1) % ims.length; showP(); }, 3500);
      var cr = h('div', 'cr', 'Photos (Wikimedia Commons): ' + ph.map(function (p) { return esc(p.credit); }).join(' · '), E); cr.title = cr.textContent; cr.style.cssText = 'font:11.5px/1.35 "Segoe UI";color:#6b5d4a;margin-top:4px';
    } else pics.style.gridTemplateColumns = '1fr';
    var drag = null, ins = null;
    function locked() { return line.classList.contains('ok'); }
    function redraw(focusK) {
      line.innerHTML = built.length ? '' : PH;
      built.forEach(function (tb, k) {
        var b = h('button', 'sr-tile', esc(tb.t), line); b.type = 'button'; b.dataset.k = k; b.title = 'Drag to move · click to send back';
        b.addEventListener('pointerdown', function (ev) { if (!locked()) begin(ev, { from: 'line', k: k, el: b }); });
        b.addEventListener('keydown', function (ev) {
          if (locked()) return; var to = ev.key === 'ArrowLeft' ? k - 1 : ev.key === 'ArrowRight' ? k + 1 : -1;
          if (to >= 0 && to < built.length) { ev.preventDefault(); var x = built.splice(k, 1)[0]; built.splice(to, 0, x); redraw(to); fb.textContent = ''; }
        });
        if (focusK === k) setTimeout(function () { b.focus(); }, 0);
      });
    }
    function back(k) { var tb = built.splice(k, 1)[0]; tb.el.classList.remove('used'); redraw(); fb.textContent = ''; }
    function insIndex(x, y) {                                                   // where a word dropped at (x, y) goes in the line
      var els = [].slice.call(line.querySelectorAll('.sr-tile')).filter(function (e) { return !e.classList.contains('dragging'); });
      for (var i = 0; i < els.length; i++) { var r = els[i].getBoundingClientRect(); if (y < r.top - 4) return i; if (y <= r.bottom + 4 && x < r.left + r.width / 2) return i; }
      return els.length;
    }
    function overLine(x, y) { var r = line.getBoundingClientRect(); return x >= r.left - 10 && x <= r.right + 10 && y >= r.top - 14 && y <= r.bottom + 14; }
    function showIns(x, y) {
      if (ins) ins.remove(); ins = null; if (!overLine(x, y)) return;
      var els = [].slice.call(line.querySelectorAll('.sr-tile')).filter(function (e) { return !e.classList.contains('dragging'); }), i = insIndex(x, y);
      ins = document.createElement('span'); ins.className = 'sr-ins'; var ph = line.querySelector('.ph'); if (ph) ph.remove();
      if (i < els.length) line.insertBefore(ins, els[i]); else line.appendChild(ins);
    }
    function begin(ev, src) {
      ev.preventDefault(); var sx = ev.clientX, sy = ev.clientY, moved = false, ghost = null;
      function mv(e) {
        if (!moved && Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 6) { moved = true; ghost = src.el.cloneNode(true); ghost.className = 'sr-tile sr-ghost'; document.body.appendChild(ghost); src.el.classList.add('dragging'); }
        if (moved) { ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px'; showIns(e.clientX, e.clientY); }
      }
      function up(e) {
        document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up);
        if (ghost) ghost.remove(); if (ins) { ins.remove(); ins = null; } src.el.classList.remove('dragging');
        if (!moved) { if (src.from === 'line') back(src.k); else add(src, built.length); return; }
        var on = overLine(e.clientX, e.clientY), i = on ? insIndex(e.clientX, e.clientY) : -1;
        if (src.from === 'line') {
          if (!on) return back(src.k);
          var x = built.splice(src.k, 1)[0]; built.splice(Math.min(i, built.length), 0, x); redraw(); fb.textContent = '';
        } else if (on) add(src, i);
        else redraw();
      }
      document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
    }
    function add(src, i) { if (src.el.classList.contains('used') || locked()) return; built.splice(i, 0, { t: src.t, el: src.el }); src.el.classList.add('used'); pop(); redraw(); fb.textContent = ''; }
    shuffle(s.tiles.concat(s.extras || [])).forEach(function (t) {
      var b = h('button', 'sr-tile', esc(t), tray); b.type = 'button';
      b.addEventListener('pointerdown', function (ev) { if (!b.classList.contains('used') && !locked()) begin(ev, { from: 'bank', t: t, el: b }); });
      b.addEventListener('keydown', function (ev) { if ((ev.key === 'Enter' || ev.key === ' ') && !b.classList.contains('used') && !locked()) { ev.preventDefault(); add({ t: t, el: b }, built.length); } });
    });
    clr.onclick = function () { if (locked()) return; built.forEach(function (tb) { tb.el.classList.remove('used'); }); built.length = 0; redraw(); fb.textContent = ''; };
    chk.onclick = function () {
      if (line.classList.contains('ok')) return;
      var said = norm(built.map(function (b) { return b.t; }).join(' ')), ok = s.accept.some(function (a) { return norm(a) === said; });
      if (ok) {
        line.classList.add('ok'); chime(); if (!wrong) st.first2++; fb.className = 'sr-fb good'; fb.textContent = '¡Muy bien! Very polite. Listen:'; chk.style.display = clr.style.display = 'none'; tray.style.display = 'none';
        var lu = h('div', 'line', '<b>Lucas</b><span class="es">' + esc(s.accept[0]) + '</span>', E);
        self.voice(s.lucas).then(function () {
          var l2 = h('div', 'line', '<b>' + esc(s.who) + '</b><span class="es">' + esc(s.reply.es) + '</span>' + (s.reply.gloss ? '<div class="gl">' + esc(s.reply.gloss) + '</div>' : ''), E);
          return self.voice(s.reply.clip);
        }).then(function () {
          st.r2++; self.save(); self.update();
          var nb = h('button', '', st.r2 < S.length ? '🚂 To ' + esc(S[st.r2].name) + '!' : '¡Buen viaje!', h('div', 'sr-row', null, E)); nb.type = 'button';
          nb.style.cssText = 'font:700 16px "Segoe UI";border-radius:999px;padding:8px 20px;cursor:pointer;border:0;background:#2f6f73;color:#fff';
          nb.onclick = function () { if (st.r2 < S.length) self.travel(st.r2 - 1, st.r2); else self.finishTrip(); };
          E.scrollTop = E.scrollHeight;
        });
        return;
      }
      wrong++; soft(); fb.className = 'sr-fb' + (wrong >= 2 ? ' hint' : '');
      var words = said.split(' '), msg = 'Not yet: read the task again.';
      if (words.indexOf('podrias') >= 0) msg = 'This is a stranger: use usted, podría.';
      else if (words.indexOf('quiero') >= 0 || words.indexOf('trae') >= 0) msg = 'Too direct! Ask politely with podría or me gustaría.';
      else if (words.indexOf('gusta') >= 0) msg = 'Say what you WOULD like: me gustaría.';
      else if (words.indexOf('compraria') >= 0) msg = 'Use the polite pattern: me gustaría + the infinitive (comprar).';
      else if (words.indexOf('es') >= 0) msg = 'To say where something is, use estar: está.';
      else if (words[0] !== 'me' && words.indexOf('me') < 0) msg = 'Who is it for? Start with Me.';
      else if (built.length < s.tiles.length) msg = 'Not yet: some words are still missing.';
      else msg = 'The words are right, but check the order.';
      if (wrong >= 3) msg += ' The sentence begins: ' + s.accept[0].split(' ').slice(0, 2).join(' ') + '...';
      fb.textContent = msg;
    };
    this.voice(s.hola.clip);
  };
  G.travel = function (a, b) {
    var self = this, S = this.cfg.stations, A = S[a], B = S[b], H = 1000 / this.mapAR, line = this.svgEl('line', { x1: A.x * 1000, y1: A.y * H, x2: A.x * 1000, y2: A.y * H, stroke: '#7a2e1c', 'stroke-width': 9, 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke' });
    var T = 0, D = window.SR_FAST ? .05 : 2.2; this.choo(); this.sceneEl.innerHTML = '<div class="k">On the train</div><h4><span class="ic">🚂</span>' + esc(A.name) + ' → ' + esc(B.name) + '</h4><p style="font-size:16px">The track draws itself as you travel. ¡Buen viaje!</p>';
    var last = performance.now();
    function step(now) {
      T += (now - last) / 1000; last = now; var u = Math.min(1, T / D), e = u * u * (3 - 2 * u), x = A.x + (B.x - A.x) * e, y = A.y + (B.y - A.y) * e;
      line.setAttribute('x2', x * 1000); line.setAttribute('y2', y * H); self.train.setAttribute('x', x * 1000 - 34); self.train.setAttribute('y', y * H - 26);
      self.svg.appendChild(self.train);
      if (u < 1) requestAnimationFrame(step); else { self.drawMap(); self.scene2(); }
    }
    requestAnimationFrame(step);
  };
  G.finishTrip = function () {
    var self = this, st = this.state; this.confetti(); chime();
    try { document.dispatchEvent(new CustomEvent('martina:celebrate')); } catch (e) {}
    st.stage = 'done'; this.save(); this.update(); this.finish(false);
  };
  G.finish = function (resumed) {
    var self = this, st = this.state;
    var l1 = this.cfg.situations.map(function (s) { return '<li>' + esc(s.options[0][0]) + '</li>'; }).join(''), l2 = this.cfg.stations.map(function (s) { return '<li>' + esc(s.name) + ': ' + esc(s.accept[0]) + '</li>'; }).join('');
    if (!this.onMap) this.startMap(true);
    this.cardHtml('<h3>¡Buen viaje!</h3><p style="font-family:Garamond,Georgia,serif;font-size:19px;font-style:italic;margin-top:0">Lo que haría yo · El tren de la cortesía</p><p><b>On the beach, you would…</b></p><ol>' + l1 + '</ol><p><b>On the train, you asked politely:</b></p><ol>' + l2 + '</ol>' +
      '<p>First try: ' + st.first1 + ' of ' + this.cfg.situations.length + ' sentences on the beach, ' + st.first2 + ' of ' + this.cfg.stations.length + ' requests on the train.</p>',
      [['&#8635; Play again', function () { self.reset(); }], ['Look at the map', function () {}, 'alt']], 'sr-sketch');
    if (!st.reported) {
      st.reported = true; this.save();
      try { window.dispatchEvent(new CustomEvent('mw-game', { detail: { name: this.cfg.title + ' · ' + this.cfg.subtitle, done: true, summary: 'Chose ' + st.first1 + ' of 8 conditional sentences and built ' + st.first2 + ' of 5 polite requests on the first try' } })); } catch (e) {}
    }
  };
  G.startMapView = function () { this.startMap(); };

  /* ---------- a test helper: stand in front of a spot and face it */
  G.goTo = function (id) {
    var g = this.spots[id].g.position, tx = g.x, tz = clamp(g.z + 3, -1.4, 16.5);
    this.pos.set(tx, 1.6, tz); this.yaw = Math.atan2(-(g.x - tx), -(g.z - tz)); this.pitch = -.2;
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
    [].forEach.call(document.querySelectorAll('.sorolla'), function (el) {
      if (el._sr) return;
      var base = el.getAttribute('data-base') || (DIR + 's2/');
      if (base && !/\/$/.test(base)) base += '/';
      el._sr = new Game(el, el.getAttribute('data-cfg') || 'm07/sorolla-m07.json', base);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
