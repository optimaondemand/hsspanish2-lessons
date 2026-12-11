/* fiesta-m08.js v1 (first draft, 2026-12-09): "La fiesta del zapateo", the Módulo 8 game of Spanish 2 S2 (Lesson 8.03).
   Design approved by David (Idea 1 + Idea 3):
   Round 1 · ¿Me lo pasas? Landaluze's El zapateo (public domain) is the party. A guest asks for something in their own voice
     (¿Me pasas el güiro?); the student drags the thing from the table to that guest (or clicks the thing, then the guest),
     then chooses the answer from three (Sí, te lo paso. / Sí, se lo paso. for usted or for two people who say nos).
   Round 2 · La orquesta del patio. A patio in Cuba; the instruments are scattered. Each musician asks with a memorized phrase
     and a request (Dime dónde está el güiro. ¿Me lo das?); the student drags the instrument to the musician, then builds the
     answer from word tiles. When every musician has an instrument, the band plays a short AI-made son.
   "📖 See all the double object pronouns" panel on every answer; it opens by itself after the 2nd wrong answer.
   ALL content (text, audio, boxes, panel) is in the JSON config: s2/m08/fiesta-m08.json (built by build_m08_game.py).
   Markup: <div class="fiesta" data-cfg="m08/fiesta-m08.json"></div> (path relative to the s2/ folder; data-base overrides).
   Events: 'martina:celebrate' (document) after Round 1; one 'mw-game' (window) at the finish (Martina + All Your Work).
   Progress: localStorage 'fiesta-m08:' + config path (round reached). Test hook: ?fzdebug puts the game in window.__fz.
   Practice only. Feedback is plain text.
   v2 (2026-12-11, David): the painting is now a 3D party (zapateo3d.js, loaded here) for the guests' intro and Round 1:
   walk round Landaluze's veranda; the guests react to what they receive. Without WebGL it falls back to the flat painting.
   v3 (2026-12-11, David): Round 1 is now Landaluze's painting brought to life (gozadera style): the framed painting dissolves into
   a living video loop (ElevenLabs Veo, from the painting); the guests are click areas; each right pass plays that guest's reaction
   clip (s2/m08/video/), then the dance goes on. Round 2 (La orquesta del patio) is the 3D patio (zapateo3d.js, mode 'orchestra'):
   pick the instruments up in the yard, give them to the musicians, build the answer from tiles you can drag; the band plays. */
(function () {
  'use strict';
  var SRC = (document.currentScript && document.currentScript.src) || '';
  var DIR = SRC ? SRC.replace(/[^\/]*$/, '') : '../../';
  var CSS = [
    '.fz{font-family:"Segoe UI",Lato,Arial,sans-serif;color:#3b2a1a;border:2px solid #8a6a43;border-radius:6px;background:#f6eedb;margin:18px 0;user-select:none}',
    '.fz-head{display:flex;align-items:center;gap:12px;padding:8px 14px;background:#5a3a25;color:#f3e6cc;border-bottom:3px dashed rgba(243,230,204,.35);flex-wrap:wrap;border-radius:4px 4px 0 0}',
    '.fz-title{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:27px;font-weight:bold;line-height:1.05}',
    '.fz-title small{display:block;font-family:"Segoe UI",Arial,sans-serif;font-weight:600;font-size:13px;opacity:.85;letter-spacing:.04em}',
    '.fz-prog{margin-left:auto;background:#e2c27a;color:#3b2a1a;font:700 14px "Segoe UI",Arial;padding:4px 12px;border-radius:14px}',
    '.fz-hb{font:600 14px "Segoe UI",Arial;border:1px solid #e2c27a;background:#fff8e6;color:#3b2a1a;border-radius:6px;padding:4px 10px;cursor:pointer}',
    '.fz-body{padding:10px 14px 14px}',
    '.fz-body h3{font-family:Garamond,Georgia,serif;font-size:25px;margin:0 0 4px;color:#7a2e1c}.fz-body h3 small{font:600 15px "Segoe UI",Arial;color:#6b5d4a;margin-left:8px}',
    '.fz-body p.lead{margin:2px 0 8px;font-size:17px;line-height:1.45}',
    '.fz-row{display:flex;gap:14px;align-items:flex-start}',
    '.fz-scene{position:relative;flex:1 1 64%;border:1px solid #b89b6a;box-shadow:2px 3px 0 rgba(107,81,55,.18);background:#efe2c2;overflow:hidden}',
    '.fz-scene img.bg{display:block;width:100%;height:auto;pointer-events:none}',
    '.fz-scene.fz3d{flex:1 1 auto;width:100%;background:#cfc2a6}',
    '.fz-row.z3row{flex-direction:column}.fz-row.z3row .fz-side{width:100%;min-width:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);gap:4px 14px;align-items:start}',
    '.fz-row.z3row .fz-side>.fz-ask{grid-row:span 4}.fz-row.z3row .fz-side>.fz-big{justify-self:start}',
    '.fz-scene .cap{position:absolute;left:6px;bottom:4px;font:italic 12px Georgia,serif;background:rgba(251,246,234,.88);padding:1px 6px;border-radius:3px;pointer-events:none}',
    '.fz-scene .cap.top{top:4px;bottom:auto;right:6px;left:auto}',
    '.fz-hot{position:absolute;border:3px solid transparent;border-radius:12px;cursor:pointer;transition:border-color .15s,background .15s}',
    '.fz-hot:hover,.fz-hot.over{border-color:#e2a72c;background:rgba(255,236,170,.22)}',
    '.fz-hot.asking{border-color:#2f6f73;animation:fzp 1.3s ease-in-out infinite}@keyframes fzp{50%{box-shadow:0 0 0 6px rgba(47,111,115,.35)}}',
    '.fz-hot .nm{position:absolute;left:50%;bottom:-2px;transform:translate(-50%,100%);white-space:nowrap;font:700 13px "Segoe UI",Arial;background:rgba(255,250,236,.95);border:1px solid #b89b6a;border-radius:4px;padding:0 6px;opacity:0;transition:opacity .15s;pointer-events:none;z-index:3}',
    '.fz-hot:hover .nm,.fz-hot.over .nm,.fz-hot.asking .nm,.fz-show .fz-hot .nm{opacity:1}',
    '.fz-hot .got{position:absolute;right:-8px;top:-8px;width:40px;height:40px;border-radius:50%;border:3px solid #2A9D5C;background:#fff center/cover;box-shadow:0 1px 4px rgba(0,0,0,.4)}',
    '.fz-side{flex:1 1 36%;min-width:270px}',
    '.fz-ask{background:#fffdf7;border:1px solid #c9b58a;border-top:6px solid #2f6f73;box-shadow:3px 4px 0 rgba(107,81,55,.2);padding:10px 12px;margin-bottom:10px}',
    '.fz-ask .who{display:flex;gap:10px;align-items:center}.fz-ask .who img{width:62px;height:62px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 2px #8a6a43}',
    '.fz-ask .who b{font-family:Garamond,Georgia,serif;font-size:22px;display:block}.fz-ask .who span{font-size:14px;color:#6b5d4a}',
    '.fz-ask .es{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:24px;line-height:1.25;margin:8px 0 2px}',
    '.fz-ask .gl{font-size:15px;color:#2f6f73;font-weight:600}',
    '.fz-say{font:600 16px "Segoe UI",Arial;background:#2f6f73;color:#fff;border:0;border-radius:18px;padding:6px 14px;cursor:pointer;margin:6px 6px 0 0}',
    '.fz-say:hover{background:#245a5d}.fz-say.alt{background:#fff;color:#2f6f73;border:1px solid #2f6f73}',
    '.fz-tray{display:flex;flex-wrap:wrap;gap:8px;background:#fbf6ea;border:1px dashed #b89b6a;border-radius:8px;padding:8px;margin:6px 0}',
    '.fz-tray h4{width:100%;margin:0;font:700 12px "Segoe UI",Arial;letter-spacing:.08em;text-transform:uppercase;color:#6b5d4a}',
    '.fz-obj{width:84px;text-align:center;cursor:grab;touch-action:none}',
    '.fz-obj i{display:block;width:76px;height:76px;margin:0 auto;border-radius:12px;background:#fbf3df center/86% no-repeat;border:2px solid #c9a46a;box-shadow:inset 0 0 0 3px #fffaf0,2px 3px 4px rgba(0,0,0,.2)}',
    '.fz-obj b{display:block;font:600 14px "Segoe UI",Arial;margin-top:3px;line-height:1.15}',
    '.fz-obj.sel i{box-shadow:0 0 0 4px #e2a72c,2px 3px 4px rgba(0,0,0,.25)}.fz-obj.gone{visibility:hidden}',
    '.fz-scene .fz-obj{position:absolute;transform:translate(-50%,-50%);z-index:2}',
    '.fz-scene .fz-obj b{background:rgba(255,250,236,.92);border-radius:4px;padding:0 4px}',
    '.fz-ghost{position:fixed;z-index:9999;pointer-events:none;width:76px;height:76px;border-radius:12px;background:#fbf3df center/86% no-repeat;border:3px solid #fff;box-shadow:0 0 0 2px #e2a72c,0 6px 14px rgba(0,0,0,.35);transform:translate(-50%,-50%)}',
    '.fz-mus{position:absolute;transform:translate(-50%,-50%);text-align:center;cursor:pointer;z-index:1}',
    '.fz-mus img.face{width:78px;height:78px;border-radius:50%;border:4px solid #fff;box-shadow:0 0 0 2px #8a6a43,0 3px 6px rgba(0,0,0,.35)}',
    '.fz-mus b{display:block;font:700 14px "Segoe UI",Arial;background:rgba(255,250,236,.95);border:1px solid #b89b6a;border-radius:4px;padding:0 5px;white-space:nowrap}',
    '.fz-mus.asking img.face{box-shadow:0 0 0 4px #2f6f73;animation:fzp 1.3s ease-in-out infinite}.fz-mus.over img.face{box-shadow:0 0 0 5px #e2a72c}',
    '.fz-mus .got{position:absolute;right:-10px;top:-6px;width:42px;height:42px;border-radius:50%;border:3px solid #2A9D5C;background:#fff center/cover}',
    '.fz-mus.play img.face{animation:fzb .5s ease-in-out infinite alternate}@keyframes fzb{to{transform:translateY(-6px) rotate(3deg)}}',
    '.fz-opts{display:flex;flex-direction:column;gap:6px;margin:8px 0}',
    '.fz-opts button{font:600 21px Garamond,Georgia,serif;text-align:left;padding:6px 14px;border:2px solid #8a6a43;background:#fff;border-radius:8px;cursor:pointer;color:#3b2a1a}',
    '.fz-opts button:hover{background:#fdeec8}.fz-opts button.no{border-color:#b33;background:#fbe9e7;color:#8a2a1f;text-decoration:line-through}.fz-opts button.yes{border-color:#2A9D5C;background:#e6f5ec}',
    '.fz-line{min-height:46px;background:#fff;border:2px solid #8a6a43;border-radius:8px;padding:6px 8px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0 4px}',
    '.fz-line:empty:before{content:"Click the tiles in order…";color:#9a8b74;font-style:italic;font-size:15px}',
    '.fz-tiles{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}',
    '.fz-tile{font:600 21px Garamond,Georgia,serif;padding:4px 12px;background:#fff8e6;border:1px solid #c9a46a;border-bottom:3px solid #c7922c;border-radius:6px;cursor:pointer;color:#3b2a1a}',
    '.fz-tile:hover{background:#fdeec8}.fz-tile.used{visibility:hidden}',
    '.fz-fb{min-height:24px;font-size:16px;font-weight:600;margin:6px 0}.fz-fb.ok{color:#1f7a45}.fz-fb.bad{color:#9a3412}',
    '.fz-info{font:600 15px "Segoe UI",Arial;background:#eef5f4;border:1px solid #2f6f73;color:#2f6f73;border-radius:999px;padding:4px 12px;cursor:pointer;margin-top:4px}',
    '.fz-panel{display:none;margin-top:8px;background:#fffaf0;border:1px solid #d9c9a6;border-left:6px solid #2f6f73;border-radius:6px;padding:8px 12px}',
    '.fz-panel.show{display:block}.fz-panel h4{font-family:Garamond,Georgia,serif;font-size:20px;margin:0 0 4px}',
    '.fz-panel table{border-collapse:collapse;font-size:17px;background:#fff}.fz-panel td{padding:4px 10px;border-bottom:1px solid #eadfc4}.fz-panel td:first-child{color:#6b5d4a;font-size:14px}.fz-panel em{color:#a5482b;font-style:normal;font-weight:bold}.fz-panel p{font-size:15px;margin:6px 0 0}',
    '.fz-help{background:#fffaf0;border:1px solid #d9c9a6;border-left:6px solid #c9a227;border-radius:6px;padding:7px 10px;margin:0 0 8px;font-size:14.5px;line-height:1.4}',
    '.fz-help summary{cursor:pointer;font:800 12px "Segoe UI",Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#8a6a1a}.fz-help[open] summary{margin-bottom:3px}',
    '.fz-ask .fz-answers{margin-top:8px}.fz-ask .fz-answers:empty{display:none}.fz-ask .fz-fb:empty{display:none}',
    '.fz-help ol{margin:0;padding-left:18px}.fz-help li{margin:1px 0}',
    '.fz-help .fill{display:none;margin-top:6px;padding:6px 8px;background:#fff3c4;border-radius:5px;font-size:15.5px}.fz-help.filled .fill{display:block}',
    '.fz-big{display:inline-block;font:700 18px "Segoe UI",Arial;background:#a5482b;color:#fff;border:0;border-radius:999px;padding:10px 24px;cursor:pointer;border-bottom:3px solid #6e2e1b;margin:6px 8px 0 0}',
    '.fz-big:hover{background:#8e3c23}',
    '.fz-end{background:#fffdf7;border:1px solid #c9b58a;padding:14px 18px;margin-top:10px;text-align:center}',
    '.fz-end h4{font-family:Garamond,Georgia,serif;font-size:28px;margin:0;color:#1A6B3D}',
    '.fz-music{font-size:13px;color:#6b5d4a;font-style:italic;margin-top:4px}',
    '.fiesta:fullscreen{background:#f6eedb;overflow:auto;padding:0;width:100vw;height:100vh;box-sizing:border-box}',
    '.fiesta.fz-sim{background:#f6eedb;overflow:auto;padding:0;width:var(--simw);height:var(--simh);box-sizing:border-box;position:fixed;left:0;top:0;z-index:99999}',   // ?fzfs=W,H: a test copy of the full-screen layout
    '.fiesta:fullscreen .fz{margin:0;border:0;border-radius:0;min-height:100vh}',
    '.fiesta.fz-sim .fz{margin:0;border:0;border-radius:0;min-height:var(--simh)}',
    '.fiesta:fullscreen .fz-body{padding:6px 12px 10px}.fiesta:fullscreen .fz-body>p.lead{font-size:15px;margin:0 0 4px}',
    '.fiesta.fz-sim .fz-body{padding:6px 12px 10px}.fiesta.fz-sim .fz-body>p.lead{font-size:15px;margin:0 0 4px}',
    '.fiesta:fullscreen .fz-row.z3row{flex-direction:row;align-items:flex-start}',
    '.fiesta.fz-sim .fz-row.z3row{flex-direction:row;align-items:flex-start}',
    '.fiesta:fullscreen .fz-row.z3row>.fz-scene.fz3d{flex:1 1 70%;min-width:0}',
    '.fiesta.fz-sim .fz-row.z3row>.fz-scene.fz3d{flex:1 1 70%;min-width:0}',
    '.fiesta:fullscreen .fz-row.z3row>.fz-side{flex:0 0 29%;min-width:280px;display:block;max-height:calc(100vh - 110px);overflow:auto}',
    '.fiesta.fz-sim .fz-row.z3row>.fz-side{flex:0 0 29%;min-width:280px;display:block;max-height:calc(var(--simh) - 110px);overflow:auto}',
    '.fiesta:fullscreen .fzv-in{width:min(100%,calc((100vh - 120px) * 16 / 9));margin:0 auto}',
    '.fiesta.fz-sim .fzv-in{width:min(100%,calc((var(--simh) - 120px) * 16 / 9));margin:0 auto}',
    '.fiesta:fullscreen .z3wrap{height:calc(100vh - 165px)}',
    '.fiesta.fz-sim .z3wrap{height:calc(var(--simh) - 165px)}',
    '.fiesta:fullscreen .fz-side.answering .fz-tray{display:none}',
    '.fiesta.fz-sim .fz-side.answering .fz-tray{display:none}',
    '.fiesta:fullscreen .fz-help{font-size:13px;padding:5px 8px}.fiesta:fullscreen .fz-help.filled ol{display:none}',
    '.fiesta.fz-sim .fz-help{font-size:13px;padding:5px 8px}.fiesta.fz-sim .fz-help.filled ol{display:none}',
    '.fiesta:fullscreen .fz-obj i{width:60px;height:60px}.fiesta.fz-sim .fz-obj i{width:60px;height:60px}',
    '.fz-ov{position:absolute;bottom:42px;z-index:6;width:min(410px,48%);max-height:calc(100% - 96px);overflow:auto;background:rgba(251,243,223,.94);border:1px solid #c9a46a;border-radius:10px;box-shadow:0 4px 16px rgba(0,0,0,.35);padding:8px 11px;font-size:15px;box-sizing:border-box;transition:left .3s,right .3s}',
    '.fz-ov.L{left:10px;right:auto}.fz-ov.R{right:10px;left:auto}',
    '.z3wrap .fz-side.fz-ov{display:block;width:min(410px,48%);min-width:0;max-height:calc(100% - 96px);flex:none}',
    '.fz-ov .fz-ask{margin:0 0 6px;border:0;background:transparent;box-shadow:none;padding:0}',
    '.fz-ov .fz-ask .who img{width:40px;height:40px}.fz-ov .fz-ask .es{font-size:19px;margin:4px 0}.fz-ov .fz-ask .gl{font-size:13px}',
    '.fz-ov .fz-help{margin:0}.fz-ov .fz-ask .who span{display:none}.fz-ov .fz-ask .fz-say{padding:4px 10px;font-size:13.5px}.fz-ov .fz-tile{font-size:16px;padding:3px 9px}',
    '.fiesta:fullscreen .fz-row.z3row>.fz-scene.fz3d,.fiesta.fz-sim .fz-row.z3row>.fz-scene.fz3d{flex:1 1 100%}',
    '.tb{display:inline-block;margin-left:5px;padding:0 6px;border-radius:8px;font:700 11px/16px "Segoe UI",Arial,sans-serif;color:#fff;vertical-align:1px;letter-spacing:.02em}',
    '.tb.tu{background:#2e7d32}.tb.ud{background:#1f5fa8}.tb.uds{background:#173f73}',
    '.fz-ask .gl.two{font-size:14px;color:#173f73;font-weight:600;margin:3px 0}',
    '.fzv{position:relative;width:100%;background:#2b1d12;border-radius:4px;overflow:hidden;user-select:none}',
    '.fzv:fullscreen{width:100vw;height:100vh;display:flex;align-items:center;justify-content:center;border-radius:0}',
    '.fzv-in{position:relative;width:100%;aspect-ratio:16/9}.fzv:fullscreen .fzv-in{width:min(100vw,177.78vh)}',
    '.fzv-in>img.wide,.fzv-in>video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}',
    '.fzv-in>img.wide{opacity:0;transition:opacity 1.6s ease}.fzv-in>video.lp{opacity:0;transition:opacity .6s ease}',
    '.fzv-in>video.rx{opacity:0;transition:opacity .45s ease}.fzv-in>video.rx.on{opacity:1}',
    '.fz-hot .glow{position:absolute;left:-30%;right:-30%;top:-14%;bottom:-14%;border-radius:50%;pointer-events:none;opacity:0;transition:opacity .5s;border:3px solid rgba(255,214,110,.95);box-shadow:0 0 22px 10px rgba(255,196,70,.75),inset 0 0 26px 12px rgba(255,214,120,.55);background:radial-gradient(ellipse closest-side,rgba(255,232,160,.30) 0%,rgba(255,210,110,.16) 60%,rgba(255,200,90,0) 100%);animation:fzglow 1.4s ease-in-out infinite}',
    '@keyframes fzglow{50%{transform:scale(1.06);filter:brightness(1.25)}}',
    '.fzv .fz-hot.asking,.fzv .fz-hot.react{border-color:transparent;animation:none}.fz-hot.asking .glow,.fz-hot.react .glow{opacity:1}.fz-hot.react .nm{opacity:1}',
    '.fzv-props{position:absolute;inset:0;z-index:3;pointer-events:none}',
    '.fzv .fz-hot .got,.z3-l .got{display:none}',   // David 2026-12-11: no item photo badges on the guests; the props and reactions show the item
    '.fzv-prop.fade{opacity:0!important;transition:opacity .8s ease}',
    '.fzv-prop{position:absolute;width:8%;aspect-ratio:1;transform:translate(-50%,-50%);transition:left .95s cubic-bezier(.4,0,.2,1),top .95s cubic-bezier(.4,0,.2,1);filter:drop-shadow(0 0 2px #fff6dc) drop-shadow(0 0 1px #fff6dc) drop-shadow(0 2px 3px rgba(40,20,0,.55))}',
    '.fzv-prop svg{width:100%;height:100%;display:block;overflow:visible}',
    '.fzv-prop.held.guiro svg{animation:fzscr .35s ease-in-out infinite alternate}@keyframes fzscr{from{transform:rotate(-14deg) translateX(-2%)}to{transform:rotate(-8deg) translateX(4%)}}',
    '.fzv-prop.held.maracas svg .m1{animation:fzmar .18s ease-in-out infinite alternate;transform-origin:30% 90%}.fzv-prop.held.maracas svg .m2{animation:fzmar .18s ease-in-out infinite alternate-reverse;transform-origin:70% 90%}@keyframes fzmar{from{transform:rotate(-12deg)}to{transform:rotate(12deg)}}',
    '.fzv-prop.held.plates svg{animation:fzbob 1.1s ease-in-out infinite alternate}@keyframes fzbob{to{transform:translateY(-4%)}}',
    '.fzv-prop.held.quiet svg,.fzv-prop.held.quiet svg *{animation-duration:2.4s}',
    '.fzv-prop .pl{opacity:0;transition:opacity .25s,transform .35s;transform:translateY(-30%)}.fzv-prop .pl.on{opacity:1;transform:none}',
    '.fzv-in>video.iv{inset:auto;opacity:0;transition:opacity .45s ease;z-index:1;-webkit-mask-image:radial-gradient(ellipse closest-side at 50% 50%,#000 72%,transparent 100%);mask-image:radial-gradient(ellipse closest-side at 50% 50%,#000 72%,transparent 100%)}.fzv-in>video.iv.on{opacity:1}',
    '.fzv.go .fzv-in>img.wide{opacity:1}.fzv.live .fzv-in>video.lp{opacity:1}',
    '.fzv-frame{position:absolute;top:50%;left:50%;height:86%;aspect-ratio:900/766;transform:translate(-50%,-50%);padding:1.2%;background:linear-gradient(135deg,#8a6a2a,#e2c27a 30%,#7a5a1a 55%,#d9b15f 80%,#6b4a12);box-shadow:0 10px 30px rgba(0,0,0,.6);transition:transform 2.2s cubic-bezier(.6,0,.3,1),opacity 1.4s ease 1s;z-index:3}',
    '.fzv-frame img{width:100%;height:100%;display:block;filter:sepia(.15) contrast(.97)}',
    '.fzv.go .fzv-frame{transform:translate(-50%,-50%) scale(1.42);opacity:0;pointer-events:none}',
    '.fzv-plate{position:absolute;left:50%;bottom:2.5%;transform:translateX(-50%);background:#f3e6cc;color:#3b2a1a;font:600 13px Georgia,serif;padding:3px 12px;border-radius:3px;box-shadow:0 2px 6px rgba(0,0,0,.4);transition:opacity .8s;z-index:4;white-space:nowrap}',
    '.fzv-go{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:5;box-shadow:0 4px 16px rgba(0,0,0,.5)}',
    '.fzv.go .fzv-plate,.fzv.go .fzv-go{opacity:0;pointer-events:none}',
    '.fzv-hots{position:absolute;inset:0;z-index:2;pointer-events:none}.fzv.live .fzv-hots{pointer-events:auto}',
    '.fzv:not(.live) .fzv-hots,.fzv:not(.go) .fzv-cap{visibility:hidden}',
    '.fzv-hots .fz-hot{border-width:3px}.fzv-hots .fz-hot .nm{font-size:14px}',
    '.fz-hot.shake .nm{opacity:1;background:#fbe9e7;border-color:#b33;animation:fzs .5s ease-in-out}@keyframes fzs{20%,60%{transform:translate(-56%,100%)}40%,80%{transform:translate(-44%,100%)}}',
    '.fzv-btns{position:absolute;z-index:6;right:8px;top:8px;display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}',
    '.fzv-btns button{font:600 13px "Segoe UI",Arial;border:1px solid #8a6a43;background:rgba(255,248,230,.95);color:#3b2a1a;border-radius:6px;padding:3px 9px;cursor:pointer}',
    '.fzv-cap{position:absolute;left:6px;top:6px;z-index:2;font:italic 11px Georgia,serif;background:rgba(251,246,234,.85);padding:1px 6px;border-radius:3px;pointer-events:none;max-width:70%}',
    '.fz-line.tgt{border-color:#2f6f73;background:#f3fbfa}.fz-line .fz-tile{cursor:grab;touch-action:none}.fz-tiles .fz-tile{touch-action:none}',
    '.fz-mark{width:4px;align-self:stretch;background:#2f6f73;border-radius:2px;margin:0 -2px}',
    '.fz-tile.dragging{opacity:.35}.fz-tghost{position:fixed;z-index:9999;pointer-events:none;transform:translate(-50%,-50%);box-shadow:0 4px 10px rgba(0,0,0,.3)}',
    '@media (max-width:820px){.fz-row{flex-direction:column}.fz-side{min-width:0;width:100%}}'
  ].join('\n');

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function txt(tag, cls, t) { var e = document.createElement(tag); if (cls) e.className = cls; e.textContent = t; return e; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function norm(s) { return (s || '').replace(/\s+/g, ' ').trim(); }


  // ---- the living painting (Round 1): the framed painting dissolves into the video loop; guests are click areas
  var VID = { dir: 'm08/video/', loop: 'loop.mp4', poster: 'poster.jpg', music: 'audio/game/zapateo/musica.mp3', W: 1280, H: 720,
    // a reaction is either a full-frame clip { full: 'x.mp4' } that fades in over the loop, or a small INSET clip { inset: 'x.mp4', rect: [x, y, w, h] }
    // (video pixels) composited over the loop at that rectangle with a feathered edge. fiesta-m08.json may override any of them: "video": { "clips": { ... } }.
    // David 2026-12-11: the video model distorted the background guests, so Chucho, Tomás and Caridad get a painted PROP instead of a video:
    // { prop: 'guiro'|'maracas'|'plates', at: [x, y] (video pixels, where their hands are), sfx: name in s2/audio/juego/m08-3d/ }. The dance loop keeps playing.
    clips: { chucho: { prop: 'guiro', at: [1046, 414], sfx: 'guiro' }, lola: { full: 'flor.mp4' }, anselmo: { full: 'bebida.mp4' }, caridad: { prop: 'plates', at: [934, 402], sfx: 'platos' },
             tomas: { prop: 'maracas', at: [902, 512], sfx: 'maracas' }, rafael: { full: 'pastel.mp4' }, pepe: { full: 'vasos.mp4' } },
    // click areas in video pixels (1280 x 720), each covering the figure's range of motion across the dance loop (checked frame by frame)
    areas: [['rafael', 285, 290, 395, 565], ['pepe', 455, 270, 700, 625], ['lola', 660, 265, 855, 600], ['tomas', 800, 385, 1010, 670],
            ['caridad', 895, 300, 975, 520], ['anselmo', 990, 390, 1085, 660], ['chucho', 1005, 330, 1090, 445]] };

  // the tray shows the SAME object the student then sees in the scene (David 2026-12-11): the four video reactions use a cut-out from
  // their own clip (s2/m08/img/tray/), the painted props use the same artwork the game draws, Round 2's instruments use drawings of the 3D models
  var INSTR_SVG = {
    cuatro: '<svg viewBox="0 0 100 100"><g transform="rotate(35 50 50)"><rect x="46" y="6" width="8" height="44" rx="2" fill="#4a2e1a"/><rect x="43" y="2" width="14" height="12" rx="2" fill="#4a2e1a"/>' +
      '<ellipse cx="50" cy="56" rx="17" ry="15" fill="#b07a3e" stroke="#5a3a1a" stroke-width="2"/><ellipse cx="50" cy="76" rx="22" ry="19" fill="#b07a3e" stroke="#5a3a1a" stroke-width="2"/><circle cx="50" cy="64" r="6" fill="#3a2414"/></g></svg>',
    guitarra: '<svg viewBox="0 0 100 100"><g transform="rotate(35 50 50)"><rect x="46.5" y="2" width="7" height="46" rx="2" fill="#4a2e1a"/><rect x="43" y="0" width="14" height="10" rx="2" fill="#4a2e1a"/>' +
      '<ellipse cx="50" cy="55" rx="19" ry="16" fill="#c08a4a" stroke="#5a3a1a" stroke-width="2"/><ellipse cx="50" cy="78" rx="25" ry="21" fill="#c08a4a" stroke="#5a3a1a" stroke-width="2"/><circle cx="50" cy="63" r="7" fill="#3a2414"/><rect x="40" y="84" width="20" height="4" fill="#4a2e1a"/></g></svg>',
    tambor: '<svg viewBox="0 0 100 100"><rect x="14" y="40" width="34" height="44" rx="6" fill="#8a5a32" stroke="#3a2a1a" stroke-width="2.5"/><ellipse cx="31" cy="40" rx="17" ry="7" fill="#e8d9b8" stroke="#3a2a1a" stroke-width="2.5"/>' +
      '<rect x="56" y="46" width="30" height="38" rx="6" fill="#8a5a32" stroke="#3a2a1a" stroke-width="2.5"/><ellipse cx="71" cy="46" rx="15" ry="6" fill="#e8d9b8" stroke="#3a2a1a" stroke-width="2.5"/><rect x="46" y="58" width="12" height="8" fill="#6a4426"/></svg>'
  };
  var TRAY_PNG = { pastel: 'pastel', vaso: 'vaso', bebida: 'bebida', flor: 'flor' }, PROP_OF = { guiro: 'guiro', maracas: 'maracas', plato: 'plates' };
  function svgUrl(svg) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')); }
  function canVideo() { try { var v = document.createElement('video'); return !!(v.canPlayType && v.canPlayType('video/mp4')); } catch (e) { return false; } }
  function muted() { try { return localStorage.getItem('dg-muted') === '1'; } catch (e) { return false; } }
  function VStage(g) {
    var self = this, c = g.cfg; this.g = g; this.live = false; this.onHot = null;
    var e = this.el = el('div', 'fzv'), inn = el('div', 'fzv-in'); e.appendChild(inn); this.inn = inn;
    var wide = el('img', 'wide'); wide.src = g.u(VID.dir + VID.poster); wide.alt = ''; inn.appendChild(wide);
    var lp = this.lp = document.createElement('video'); lp.className = 'lp'; lp.muted = true; lp.loop = true; lp.playsInline = true; lp.setAttribute('playsinline', ''); lp.preload = 'auto'; lp.src = g.u(VID.dir + VID.loop); lp.poster = g.u(VID.dir + VID.poster); inn.appendChild(lp);
    var rx = this.rx = document.createElement('video'); rx.className = 'rx'; rx.muted = true; rx.playsInline = true; rx.setAttribute('playsinline', ''); rx.preload = 'auto'; inn.appendChild(rx);
    var iv = this.iv = document.createElement('video'); iv.className = 'iv'; iv.muted = true; iv.playsInline = true; iv.setAttribute('playsinline', ''); iv.preload = 'auto'; inn.appendChild(iv);
    this.clips = {}; Object.keys(VID.clips).forEach(function (k) { self.clips[k] = VID.clips[k]; });
    if (c.video && c.video.clips) Object.keys(c.video.clips).forEach(function (k) { self.clips[k] = c.video.clips[k]; });
    this.props = el('div', 'fzv-props'); inn.appendChild(this.props); this.held = {};
    var hots = el('div', 'fzv-hots'); inn.appendChild(hots); this.hots = {};
    VID.areas.forEach(function (a) {
      var k = a[0], p = c.people[k]; if (!p) return;
      var h = el('div', 'fz-hot'); h.dataset.who = k;
      h.style.left = (a[1] / VID.W * 100) + '%'; h.style.top = (a[2] / VID.H * 100) + '%'; h.style.width = ((a[3] - a[1]) / VID.W * 100) + '%'; h.style.height = ((a[4] - a[2]) / VID.H * 100) + '%';
      h.appendChild(el('span', 'glow')); h.appendChild(txt('span', 'nm', p.name));
      h.onclick = function () { if (self.onHot) self.onHot(k, h); };
      hots.appendChild(h); self.hots[k] = h;
    });
    var fr = el('div', 'fzv-frame'), fi = el('img'); fi.src = g.u(c.painting.img); fi.alt = 'Víctor Patricio de Landaluze, El zapateo'; fr.appendChild(fi); inn.appendChild(fr);
    inn.appendChild(txt('div', 'fzv-plate', 'V. P. de Landaluze · El zapateo · Cuba, 1800s'));
    var go = txt('button', 'fz-big fzv-go', '▶ Bring the painting to life'); inn.appendChild(go); go.onclick = function () { self.wake(); };
    inn.appendChild(txt('span', 'fzv-cap', 'After V. P. de Landaluze, El zapateo (public domain). Brought to life with ElevenLabs (Veo) for this course. Music: ElevenLabs.'));
    var bt = el('div', 'fzv-btns'); e.appendChild(bt);
    this.musOn = true;
    var bm = txt('button', '', '🎵 Música: on'), bs = txt('button', '', muted() ? '🔇 Sound: off' : '🔊 Sound: on'), bp = txt('button', '', '🖼 The painting'), bf = txt('button', '', '⛶ Full screen');
    bt.appendChild(bm); bt.appendChild(bs); bt.appendChild(bp); bt.appendChild(bf);
    this.bgm = new Audio(g.u(VID.music)); this.bgm.loop = true; this.bgm.volume = .25; this.bgm.onerror = function () { bm.style.display = 'none'; };
    bm.onclick = function () { self.musOn = !self.musOn; bm.textContent = '🎵 Música: ' + (self.musOn ? 'on' : 'off'); self.music(); };
    bs.onclick = function () { var m = !muted(); try { localStorage.setItem('dg-muted', m ? '1' : '0'); } catch (x) {} bs.textContent = m ? '🔇 Sound: off' : '🔊 Sound: on'; g.audio.muted = m; self.music(); };
    bp.onclick = function () { self.sleep(); };
    bf.onclick = function () { g.toggleFS(); };
  }
  VStage.prototype.wake = function () {
    var self = this, e = this.el; if (this.live) return;
    this.asleep = false; e.classList.add('go'); this.music(true);
    setTimeout(function () { try { self.lp.currentTime = 0; } catch (x) {} var p = self.lp.play(); if (p && p.catch) p.catch(function () {}); e.classList.add('live'); self.live = true; if (self.onWake) self.onWake(); }, 2300);
  };
  VStage.prototype.sleep = function () { this.asleep = true; this.el.classList.remove('go', 'live'); this.live = false; this.lp.pause(); [this.rx, this.iv].forEach(function (v) { v.classList.remove('on'); v.pause(); }); this.bgm.pause(); };
  VStage.prototype.music = function (start) {
    if (start) this.started = true;
    if (this.started && this.musOn && !muted() && !this.asleep) { var p = this.bgm.play(); if (p && p.catch) p.catch(function () {}); } else this.bgm.pause();
  };
  VStage.prototype.duck = function (voice) {
    var m = this.bgm; if (!m || !voice) return; var tok = (this._duckTok = (this._duckTok || 0) + 1), self = this; m.volume = .1;
    // the music only gets quieter while someone speaks, and always comes back: on end, pause, error, abort, or after 12 s at most (David 2026-12-11)
    var evs = ['ended', 'pause', 'error'], armed = false;
    var arm = function () { if (armed) return; armed = true; voice.addEventListener('ended', up); voice.addEventListener('pause', up); };   // listen for the end only once this clip is really playing
    var up = function () { evs.forEach(function (e) { voice.removeEventListener(e, up); }); voice.removeEventListener('playing', arm); clearTimeout(t); if (self._duckTok === tok) m.volume = .25; };
    voice.addEventListener('playing', arm); voice.addEventListener('error', up); var t = setTimeout(up, 12000);
  };
  VStage.prototype.mount = function (into) {
    into.appendChild(this.el);
    if (this.live) { var p = this.lp.play(); if (p && p.catch) p.catch(function () {}); }
    this.music();
    var self = this; Object.keys(this.hots).forEach(function (k) { var h = self.hots[k]; h.classList.remove('asking', 'over', 'shake'); [].slice.call(h.querySelectorAll('.got')).forEach(function (x) { x.remove(); }); });
  };
  // painted props (no photos): a güiro with its scraper, two maracas, a stack of four plates
  var PROP_SVG = {
    guiro: '<svg viewBox="0 0 100 100"><g transform="rotate(-12 50 50)"><ellipse cx="50" cy="52" rx="44" ry="17" fill="#b5803f" stroke="#5a3a1a" stroke-width="3"/>' +
      '<ellipse cx="44" cy="46" rx="28" ry="6" fill="#d9a865" opacity=".55"/>' +
      [22, 32, 42, 52, 62, 72].map(function (x) { return '<path d="M' + x + ' 38 q3 14 0 28" stroke="#6b4421" stroke-width="2.4" fill="none"/>'; }).join('') +
      '<line x1="30" y1="22" x2="86" y2="34" stroke="#4a2e14" stroke-width="5" stroke-linecap="round"/></g></svg>',
    maracas: '<svg viewBox="0 0 100 100"><g class="m1"><line x1="34" y1="92" x2="30" y2="56" stroke="#6b4421" stroke-width="7" stroke-linecap="round"/><ellipse cx="29" cy="38" rx="20" ry="23" fill="#c8442c" stroke="#5a2a14" stroke-width="3"/><path d="M14 36 q15 8 30 0" stroke="#f0c050" stroke-width="4" fill="none"/></g>' +
      '<g class="m2"><line x1="66" y1="92" x2="70" y2="56" stroke="#6b4421" stroke-width="7" stroke-linecap="round"/><ellipse cx="71" cy="38" rx="20" ry="23" fill="#e0b54a" stroke="#6a4a14" stroke-width="3"/><path d="M56 36 q15 8 30 0" stroke="#2f6f73" stroke-width="4" fill="none"/></g></svg>',
    plates: '<svg viewBox="0 0 100 100">' + [0, 1, 2, 3].map(function (i) { var y = 74 - i * 9; return '<g class="pl p' + i + '"><ellipse cx="50" cy="' + (y + 3) + '" rx="42" ry="11" fill="#cfc6b4"/><ellipse cx="50" cy="' + y + '" rx="42" ry="11" fill="#f6f1e6" stroke="#2f5c9a" stroke-width="3"/><ellipse cx="50" cy="' + y + '" rx="24" ry="5.5" fill="#ece5d6"/></g>'; }).join('') + '</svg>'
  };
  VStage.prototype.sfx = function (name, loops) {
    if (muted()) return; var self = this, k = 0; var go = function () { var a = new Audio(self.g.u('audio/juego/m08-3d/' + name + '.mp3')); a.volume = .9; var p = a.play(); if (p && p.catch) p.catch(function () {}); if (++k < (loops || 1)) a.onended = go; }; go();
  };
  VStage.prototype.glow = function (who, ms) {
    var h = this.hots[who]; if (!h) return; h.classList.add('react'); clearTimeout(h._gt); h._gt = setTimeout(function () { h.classList.remove('react'); }, ms || 4500);
  };
  VStage.prototype.prop = function (who, cfg, fromEl, instant) {
    var self = this, d = this.held[who]; if (d) d.remove();
    d = this.held[who] = el('div', 'fzv-prop ' + cfg.prop, PROP_SVG[cfg.prop]);
    var tx = cfg.at[0] / VID.W * 100, ty = cfg.at[1] / VID.H * 100;
    if (cfg.prop === 'plates') d.style.width = '8.6%';
    var R = this.inn.getBoundingClientRect(), sx = tx, sy = 112;
    if (fromEl && R.width) { var r = fromEl.getBoundingClientRect(); sx = (r.left + r.width / 2 - R.left) / R.width * 100; sy = (r.top + r.height / 2 - R.top) / R.height * 100; }
    var pls = [].slice.call(d.querySelectorAll('.pl'));
    if (instant) { d.style.left = tx + '%'; d.style.top = ty + '%'; d.classList.add('held', 'quiet'); pls.forEach(function (p) { p.classList.add('on'); }); this.props.appendChild(d); return; }
    d.style.left = sx + '%'; d.style.top = sy + '%'; this.props.appendChild(d);
    if (pls.length) pls[0].classList.add('on');
    void d.offsetWidth; d.style.left = tx + '%'; d.style.top = ty + '%';
    setTimeout(function () {
      d.classList.add('held'); self.sfx(cfg.sfx, cfg.prop === 'plates' ? 1 : 2);
      pls.forEach(function (p, i) { setTimeout(function () { p.classList.add('on'); }, i * 550); });
      // David 2026-12-11: nothing stays on the painting. After about 3 s of playing, the prop fades away and is removed
      setTimeout(function () { d.classList.add('fade'); setTimeout(function () { d.remove(); if (self.held[who] === d) delete self.held[who]; }, 820); }, 3000);
    }, 950);
  };
  VStage.prototype.restore = function () { };   // props are never restored from progress: they fade after their moment
  VStage.prototype.clearProps = function () { var self = this; Object.keys(this.held).forEach(function (k) { self.held[k].remove(); }); this.held = {}; };
  VStage.prototype.react = function (who, fromEl) {
    var cfg = this.clips[who]; if (!cfg) return; if (typeof cfg === 'string') cfg = { full: cfg };
    this.glow(who, cfg.prop ? 4600 : 8600);
    if (cfg.prop) { this.prop(who, cfg, fromEl); return; }
    var v = cfg.inset ? this.iv : this.rx, file = cfg.inset || cfg.full; if (!file) return;
    if (cfg.inset) { var r = cfg.rect || [0, 0, VID.W, VID.H]; v.style.left = (r[0] / VID.W * 100) + '%'; v.style.top = (r[1] / VID.H * 100) + '%'; v.style.width = (r[2] / VID.W * 100) + '%'; v.style.height = (r[3] / VID.H * 100) + '%'; }
    v.src = this.g.u(VID.dir + file); try { v.currentTime = 0; } catch (x) {}
    var p = v.play(); if (p && p.catch) p.catch(function () {});
    v.onplaying = function () { v.classList.add('on'); };
    v.onended = function () { v.classList.remove('on'); };
  };
  VStage.prototype.shake = function (who) { var h = this.hots[who]; if (!h) return; h.classList.remove('shake'); void h.offsetWidth; h.classList.add('shake'); setTimeout(function () { h.classList.remove('shake'); }, 900); };

  function Game(root) {
    this.root = root;
    var base = root.getAttribute('data-base') || (DIR + 's2/');
    this.base = base;
    this.path = root.getAttribute('data-cfg');
    this.key = 'fiesta-m08:' + this.path;
    this.audio = new Audio();
    this.music = new Audio();
    var self = this;
    fetch(base + this.path).then(function (r) { return r.json(); }).then(function (c) { self.cfg = c; self.start(); })
      .catch(function () { root.textContent = 'The game could not load. Please reload the page.'; });
  }
  Game.prototype.u = function (p) { return this.base + p; };
  Game.prototype.icon = function (k) {
    if (TRAY_PNG[k]) return this.u('m08/img/tray/' + TRAY_PNG[k] + '.png');
    if (PROP_OF[k] && PROP_SVG[PROP_OF[k]]) return svgUrl(PROP_SVG[PROP_OF[k]]);
    if (INSTR_SVG[k]) return svgUrl(INSTR_SVG[k]);
    return this.u(this.cfg.objects[k].img);
  };
  // ⛶ Full screen takes the whole game (picture, tray, answers), so nothing falls outside it (David 2026-12-11)
  Game.prototype.toggleFS = function () { var t = this.root; if (document.fullscreenElement) { if (document.exitFullscreen) document.exitFullscreen(); } else if (t.requestFullscreen) { var p = t.requestFullscreen(); if (p && p.catch) p.catch(function () {}); } };
  Game.prototype.play = function (p) {
    try { this.audio.pause(); this.audio.muted = muted(); this.audio.src = this.u(p); this.audio.currentTime = 0; if (this.vs && !this.vs.asleep && this.vs.started) this.vs.duck(this.audio); else if (this.z3) this.z3.duck(this.audio); var q = this.audio.play(); if (q && q.catch) q.catch(function () {}); } catch (e) {}
  };
  Game.prototype.save = function (v) { try { localStorage.setItem(this.key, JSON.stringify(v)); } catch (e) {} };
  Game.prototype.load = function () { try { return JSON.parse(localStorage.getItem(this.key) || '{}'); } catch (e) { return {}; } };

  Game.prototype.frame = function (sub, prog) {
    var c = this.cfg, r = this.root;
    if (this.z3 && this.z3.wrap) [].slice.call(this.z3.wrap.querySelectorAll('.fz-ov')).forEach(function (x) { x.remove(); });
    r.innerHTML = '';
    var w = el('div', 'fz');
    var h = el('div', 'fz-head');
    h.appendChild(el('div', 'fz-title', c.title + '<small>' + sub + '</small>'));
    this.progEl = txt('span', 'fz-prog', prog || '');
    h.appendChild(this.progEl);
    var again = txt('button', 'fz-hb', '↺ Start again');
    var self = this;
    again.onclick = function () { self.save({}); self.music.pause(); if (self.vs) { self.vs.sleep(); self.vs.clearProps(); } if (self.z3) { self.z3.music(false); } self.intro(); };
    h.appendChild(again);
    w.appendChild(h);
    var b = el('div', 'fz-body');
    w.appendChild(b);
    r.appendChild(w);
    return b;
  };

  Game.prototype.panel = function (box) {
    var p = this.cfg.panel;
    var btn = el('button', 'fz-info', '📖 See ' + p.title.toLowerCase());
    var pn = el('div', 'fz-panel', '<h4></h4>' + p.html);
    pn.querySelector('h4').textContent = p.title;
    btn.onclick = function () { pn.classList.toggle('show'); };
    box.appendChild(btn); box.appendChild(pn);
    return pn;
  };

  Game.prototype.start = function () {
    var self = this;
    if (!this.vs && !/[?&]fz2d/.test(location.search) && canVideo()) this.vs = new VStage(this);   // the living painting (Round 1)
    var st = this.load();
    if (st.done) this.with3d(function () { self.finish(true); }); else if (st.round === 2) this.with3d(function () { self.round2(); }); else this.intro();
  };

  // ---- the 3D patio for Round 2 (zapateo3d.js, mode 'orchestra'), loaded once when Round 2 starts; the flat patio is the fallback
  Game.prototype.with3d = function (cb) {
    var self = this; if (this.z3tried) { cb(); return; } this.z3tried = true;
    var go = function () { if (!/[?&]fz2d/.test(location.search) && window.Zapateo3D && window.Zapateo3D.supported()) { try { self.z3 = new window.Zapateo3D({ base: self.base, cfg: self.cfg, mode: 'orchestra' }); self.z3.fsTarget = self.root; } catch (e) { self.z3 = null; } } cb(); };
    if (window.Zapateo3D) go(); else { var sc = document.createElement('script'); sc.src = DIR + 'zapateo3d.js?v=20261211h1'; sc.onload = go; sc.onerror = go; document.head.appendChild(sc); }
  };

  // ---- the painting with the guests (shared by the intro and Round 1)

  // tú / usted badges under every name tag (David 2026-12-11); two people asking with nos show "ustedes · 2 personas"
  Game.prototype.badges = function (tags, it) {
    var c = this.cfg, two = it && ((it.also && it.also.length) || /\bnos\b/i.test(it.ask)) ? [it.who].concat(it.also || []) : [];
    Object.keys(tags).forEach(function (k) {
      var host = tags[k]; if (!host) return; host = host.querySelector('.nm') || host;
      var b = host.querySelector('.tb'); if (!b) { b = el('span', 'tb'); host.appendChild(b); }
      var p = c.people[k] || {}, pl = two.indexOf(k) >= 0;
      b.className = 'tb ' + (pl ? 'uds' : p.usted ? 'ud' : 'tu');
      b.textContent = pl ? 'ustedes · 2 personas' : p.usted ? 'usted' : 'tú';
    });
  };
  Game.prototype.painting = function (into, onHot) {
    var c = this.cfg, self = this;
    if (this.vs) {   // the living painting: the click areas over the guests are the targets (data-who)
      var s3 = el('div', 'fz-scene fz3d'); into.appendChild(s3); into.classList.add('z3row');
      this.vs.mount(s3); this.vs.onHot = function (k, h0) { onHot(k, h0); };
      this.hots = this.vs.hots; this.badges(this.hots, null);
      return s3;
    }
    var sc = el('div', 'fz-scene');
    var bg = el('img', 'bg'); bg.src = this.u(c.painting.img); bg.alt = 'Landaluze, El zapateo: a country dance on a porch'; sc.appendChild(bg);
    this.hots = {};
    Object.keys(c.people).forEach(function (k) {
      var p = c.people[k], b = p.box;
      var h = el('div', 'fz-hot');
      h.style.left = (b[0] * 100) + '%'; h.style.top = (b[1] * 100) + '%'; h.style.width = (b[2] * 100) + '%'; h.style.height = (b[3] * 100) + '%';
      h.dataset.who = k;
      var nm = txt('span', 'nm', p.name);
      if (b[0] + b[2] > 0.9) { nm.style.left = 'auto'; nm.style.right = '0'; nm.style.transform = 'translateY(100%)'; }
      h.appendChild(nm);
      h.onclick = function () { onHot(k, h); };
      sc.appendChild(h);
      self.hots[k] = h;
    });
    sc.appendChild(txt('span', 'cap', c.painting.credit));
    into.appendChild(sc); this.badges(this.hots, null);
    return sc;
  };

  Game.prototype.intro = function () {
    var c = this.cfg, self = this;
    var b = this.frame('Lesson 8.03 · Meet the guests', 'Meet the guests');
    b.appendChild(el('h3', '', 'Meet the guests <small>Click each person in the painting</small>'));
    b.appendChild(el('p', 'lead', 'This is a party in Cuba, painted by Landaluze. Click each person to hear who they are. ' +
      'Notice who speaks as <b>tú</b> and who as <b>usted</b>: an older man and a guest you don\'t know say usted. When you are ready, start Round 1.' +
      (this.vs ? ' First press <b>▶ Bring the painting to life</b>.' : '')));
    var row = el('div', 'fz-row');
    var met = {};
    var side = el('div', 'fz-side');
    var card = el('div', 'fz-ask', '<div class="who"><img alt=""><div><b></b><span></span></div></div><div class="es"></div>');
    card.style.visibility = 'hidden';
    var sc = this.painting(row, function (k) {
      var p = c.people[k];
      met[k] = 1;
      card.style.visibility = 'visible';
      card.querySelector('img').src = self.u(p.face);
      card.querySelector('b').textContent = p.name;
      card.querySelector('span').textContent = p.role;
      card.querySelector('.es').textContent = p.intro;
      self.play(p.intro_audio);
      cnt.textContent = 'Guests met: ' + Object.keys(met).length + ' of ' + Object.keys(c.people).length;
    });
    sc.classList.add('fz-show');
    side.appendChild(card);
    var cnt = txt('p', 'lead', 'Guests met: 0 of ' + Object.keys(c.people).length);
    side.appendChild(cnt);
    var go = txt('button', 'fz-big', 'Start Round 1 ▶');
    go.onclick = function () { self.round1(0); };
    side.appendChild(go);
    row.appendChild(side);
    b.appendChild(row);
  };

  // ---- drag (or click) an object onto a target
  Game.prototype.dragify = function (node, obj, onDrop) {
    var self = this;
    node.addEventListener('pointerdown', function (e) {
      if (node.classList.contains('gone')) return;
      e.preventDefault();
      var g = el('div', 'fz-ghost'); g.style.backgroundImage = 'url("' + self.icon(obj) + '")';
      g.style.left = e.clientX + 'px'; g.style.top = e.clientY + 'px';
      (document.fullscreenElement || document.body).appendChild(g);
      var moved = false, sx = e.clientX, sy = e.clientY, over = null;
      function target(x, y) {
        var t = document.elementFromPoint(x, y);
        if (!t || !t.closest) return null;
        var w = t.closest('[data-who]'); if (w) return w;
        if (self.z3 && t.closest('.z3wrap')) { var k = self.z3.whoAt(x, y); return k ? self.z3.labels[k] : null; }
        return null;
      }
      function mv(ev) {
        if (Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 6) moved = true;
        g.style.left = ev.clientX + 'px'; g.style.top = ev.clientY + 'px';
        var t = target(ev.clientX, ev.clientY);
        if (over && over !== t) over.classList.remove('over');
        if (t) t.classList.add('over');
        over = t;
      }
      function up(ev) {
        document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up);
        g.remove();
        if (over) over.classList.remove('over');
        if (!moved) { self.select(node, obj); return; }
        var t = target(ev.clientX, ev.clientY);
        if (t) onDrop(t.dataset.who); else self.select(node, obj);
      }
      document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up);
    });
  };
  Game.prototype.select = function (node, obj) {
    if (this.sel) this.sel.node.classList.remove('sel');
    this.sel = { node: node, obj: obj };
    node.classList.add('sel');
    this.say('Now click the person who asks for it.', '');
  };
  Game.prototype.say = function (t, cls) { if (this.fb) { this.fb.textContent = t; this.fb.className = 'fz-fb ' + (cls || ''); } };

  Game.prototype.objNode = function (k) {
    var o = this.cfg.objects[k];
    var n = el('div', 'fz-obj', '<i></i><b></b>');
    n.querySelector('i').style.backgroundImage = 'url("' + this.icon(k) + '")';
    n.querySelector('b').textContent = o.name;
    n.dataset.obj = k;
    return n;
  };


  // ---- the pronoun helper (David 2026-12-11): the steps are always visible; after a first wrong answer it fills them in for this guest
  var NOUN = { guiro: 'ms', flor: 'fs', bebida: 'fs', plato: 'mp', maracas: 'fp', pastel: 'ms', vaso: 'mp', cuatro: 'ms', tambor: 'ms', guitarra: 'fs' };
  var GN = { ms: ['masculine singular', 'lo'], fs: ['feminine singular', 'la'], mp: ['masculine plural', 'los'], fp: ['feminine plural', 'las'] };
  Game.prototype.helper = function (it) {
    var c = this.cfg, p = c.people[it.who], gn = GN[NOUN[it.obj]] || ['', ''], two = (it.also && it.also.length) || /\bnos\b/i.test(it.ask);
    var ans = (Array.isArray(it.answer) ? it.answer.join(' ') : String(it.answer)).toLowerCase().split(/[\s,.]+/);
    var io = ans.indexOf('se') >= 0 ? 'se' : ans.indexOf('te') >= 0 ? 'te' : ((p.usted || two) ? 'se' : 'te');
    var dop = ['lo', 'la', 'los', 'las'].filter(function (x) { return ans.indexOf(x) >= 0; })[0]; if (dop) gn = [gn[0], dop];
    var who = two ? p.name + ' y ' + (it.also && it.also[0] ? c.people[it.also[0]].name : 'Lola') + ' (they ask with nos)' : p.name + (io === 'se' ? ' (usted)' : ' (a friend: tú)');
    var h = el('details', 'fz-help', '<summary>Pronoun helper</summary><ol>' +
      '<li><b>The thing:</b> masculine or feminine, singular or plural? <i>lo · la · los · las</i> (direct object pronoun)</li>' +
      '<li><b>The person:</b> a friend (tú) → <i>te</i>; usted or two people → <i>se</i> (indirect object pronoun). Listen to the verb (<i>pasas</i> = tú, <i>pasa</i> = usted) or look at the badge under the guest.</li>' +
      '<li><b>Together, indirect first:</b> <i>te lo · se la · se las</i> + the verb</li></ol><div class="fill"></div>');
    h.querySelector('.fill').innerHTML = '<b>' + c.objects[it.obj].name + '</b> · ' + gn[0] + ' → <b>' + gn[1] + '</b><br><b>' + who + '</b> → <b>' + io + '</b><br>Together: <b>' + io + ' ' + gn[1] + '</b> + the verb';
    h.fill = function () { h.classList.add('filled'); h.open = true; };
    return h;
  };

  // ---- Round 1
  Game.prototype.round1 = function (i) {
    var c = this.cfg, self = this, items = c.round1;
    if (i === 0) { this.first1 = 0; this.save({ round: 1 }); if (this.vs) this.vs.clearProps(); }
    if (i >= items.length) return this.end1();
    var it = items[i], p = c.people[it.who];
    var b = this.frame('Round 1 · ¿Me lo pasas?', 'Round 1 · ' + (i + 1) + ' of ' + items.length);
    b.appendChild(el('h3', '', 'Round 1 · ¿Me lo pasas? <small>Listen, pass the thing, then answer</small>'));
    b.appendChild(el('p', 'lead', 'Listen to the guest. <b>Drag</b> the thing from the table to the guest (or click the thing, then the guest). Then choose your answer: look at the <b>thing</b> (lo, la, los, las), then the <b>person</b> (te or se), indirect first.' +
      (this.vs ? ' Watch what the guest does with it!' : '')));
    var row = el('div', 'fz-row');
    var stage = 'drop', tries = 0;
    this.sel = null;
    var side = el('div', 'fz-side');
    var ask = el('div', 'fz-ask', '<div class="who"><img alt=""><div><b></b><span></span></div></div><div class="es"></div>');
    ask.querySelector('img').src = this.u(p.face);
    ask.querySelector('b').textContent = p.name;
    ask.querySelector('span').textContent = p.role;
    var es = ask.querySelector('.es'); es.textContent = '🔊 …';
    if (it.gloss) ask.appendChild(txt('div', 'gl two', '👥 ' + it.gloss));
    var again = txt('button', 'fz-say', '🔊 Listen again'); again.onclick = function () { self.play(it.ask_audio); };
    var show = txt('button', 'fz-say alt', 'Show the words'); show.onclick = function () { es.textContent = it.ask; show.remove(); };
    ask.appendChild(again); ask.appendChild(show);
    side.appendChild(ask);
    var help = this.helper(it);
    var tray = el('div', 'fz-tray', '<h4>La mesa · the table</h4>');
    var done = this.load().gone || [];
    c.tray1.forEach(function (k) {
      var n = self.objNode(k);
      if (done.indexOf(k) >= 0) n.classList.add('gone');
      tray.appendChild(n);
      self.dragify(n, k, function (who) { drop(k, who, n); });
    });
    side.appendChild(tray);
    side.appendChild(help);   // David 2026-12-11: the answers sit right under the question; the helper comes after, folded
    var ans = el('div', 'fz-answers');
    ask.appendChild(ans);
    this.fb = txt('div', 'fz-fb', '');
    ask.appendChild(this.fb);
    var sc = this.painting(row, function (who) {
      if (stage === 'drop' && self.sel) drop(self.sel.obj, who, self.sel.node);
      else if (stage === 'drop') self.say('First choose a thing on the table, then click the guest.', '');
    });
    this.hots[it.who].classList.add('asking');
    (it.also || []).forEach(function (k) { if (self.hots[k]) self.hots[k].classList.add('asking'); });   // Pepe asks for himself and Lola: both glow
    this.badges(this.hots, it);
    if (this.vs) {   // things already passed: a small picture on the guest's area
      (this.load().gone || []).forEach(function (o) { var r = items.filter(function (x) { return x.obj === o; })[0]; if (!r || !self.hots[r.who]) return; if (!self.vs.held[r.who]) self.vs.restore(r.who); var gg = el('span', 'got'); gg.style.backgroundImage = 'url("' + self.icon(o) + '")'; self.hots[r.who].appendChild(gg); });
      if (!this.vs.live) this.vs.onWake = function () { self.play(it.ask_audio); };
    }
    row.appendChild(side);
    b.appendChild(row);
    if (!this.vs || this.vs.live) setTimeout(function () { self.play(it.ask_audio); }, 300);

    function drop(obj, who, node) {
      if (stage !== 'drop') return;
      if (self.sel) { self.sel.node.classList.remove('sel'); self.sel = null; }
      var okWho = who === it.who || (it.also || []).indexOf(who) >= 0;
      if (obj !== it.obj) { self.say('That is ' + c.objects[obj].name + '. Listen again: what does ' + p.name + ' ask for?', 'bad'); return; }
      if (!okWho) { if (self.vs) self.vs.shake(who); self.say('That is ' + c.people[who].name + '. Who is asking? Look for the glowing frame with the name.', 'bad'); return; }
      node.classList.add('gone');
      var st = self.load(); st.round = 1; st.gone = (st.gone || []).concat([obj]); self.save(st);
      var g = el('span', 'got'); g.style.backgroundImage = 'url("' + self.icon(obj) + '")'; self.hots[it.who].appendChild(g);
      if (self.vs) { self.vs.react(it.who, node); (it.also || []).forEach(function (k) { self.vs.glow(k, 8600); }); }
      stage = 'answer';
      setTimeout(function () { side.classList.add('answering'); }, 1100);   // full screen: the table folds away so the answers fit
      es.textContent = it.ask; show.remove();
      self.say('Yes! Now answer ' + p.name + ':', 'ok');
      var opts = el('div', 'fz-opts');
      var pn;
      shuffle(it.options).forEach(function (o) {
        var bt = txt('button', '', o);
        bt.onclick = function () {
          if (stage !== 'answer') return;
          if (o === it.answer) {
            bt.classList.add('yes'); stage = 'done';
            if (tries === 0) self.first1++;
            self.say('¡Sí! ' + it.why, 'ok');
            self.play(p.thanks_audio);
            var nx = txt('button', 'fz-big', i + 1 < items.length ? 'Next guest ▶' : 'Finish Round 1 ▶');
            nx.onclick = function () { self.round1(i + 1); };
            ans.appendChild(nx);
          } else {
            bt.classList.add('no'); tries++; help.fill();
            self.say(tries >= 2 ? 'Not yet. Look at the double object pronouns below: who gets the thing, and is it el, la, los or las?'
              : (p.usted ? 'Not quite. Listen: ' + p.name + ' says pasa, not pasas. That is usted.' : 'Not quite. Who gets the thing, and is it el, la, los or las?'), 'bad');
            if (tries >= 2 && pn) pn.classList.add('show');
          }
        };
        opts.appendChild(bt);
      });
      ans.appendChild(opts);
      pn = self.panel(ans);
    }
  };

  Game.prototype.end1 = function () {
    var c = this.cfg, self = this;
    this.save({ round: 2 });
    try { document.dispatchEvent(new CustomEvent('martina:celebrate')); } catch (e) {}
    var b = this.frame('Round 1 done', 'Round 1 ✓');
    if (this.vs) { var row3 = el('div', 'fz-row'); this.painting(row3, function () {}); b.appendChild(row3); }
    var e = el('div', 'fz-end', '<h4>¡Muy bien! Every guest has what they asked for.</h4>' +
      '<p>You answered ' + (this.first1 || 0) + ' of ' + c.round1.length + ' on the first try. Now the band meets in the patio, and the instruments are everywhere.</p>');
    var go = txt('button', 'fz-big', 'Start Round 2 ▶'); go.onclick = function () { if (self.vs) self.vs.sleep(); self.with3d(function () { self.round2(); }); };
    e.appendChild(go);
    b.appendChild(e);
  };

  // ---- word tiles you can click or drag into place, and drag left or right to reorder (as in 7.03's train)
  Game.prototype.tileBuilder = function (words, onChange) {
    var wrap = el('div', ''), line = el('div', 'fz-line'), bank = el('div', 'fz-tiles'), self = this;
    wrap.appendChild(line); wrap.appendChild(bank);
    function placed(w, src) { var u = txt('button', 'fz-tile', w); u._src = src; hook(u, true); return u; }
    function back(u) { if (u._src) u._src.classList.remove('used'); u.remove(); }
    function index(x) { var ch = [].slice.call(line.children).filter(function (c) { return !c.classList.contains('fz-mark') && !c.classList.contains('dragging'); }); for (var i = 0; i < ch.length; i++) { var r = ch[i].getBoundingClientRect(); if (x < r.left + r.width / 2) return ch[i]; } return null; }
    function hook(t, inLine) {
      t.addEventListener('pointerdown', function (e) {
        if (self.tilesLocked || t.classList.contains('used')) return; e.preventDefault();
        var sx = e.clientX, sy = e.clientY, moved = false, ghost = null, mark = el('span', 'fz-mark');
        function over(ev) { var r = line.getBoundingClientRect(); return ev.clientX >= r.left - 10 && ev.clientX <= r.right + 10 && ev.clientY >= r.top - 14 && ev.clientY <= r.bottom + 14; }
        function mv(ev) {
          if (!moved && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 6) { moved = true; ghost = txt('div', 'fz-tile fz-tghost', t.textContent); (document.fullscreenElement || document.body).appendChild(ghost); t.classList.add('dragging'); }
          if (!moved) return; ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px';
          if (over(ev)) { line.classList.add('tgt'); var b4 = index(ev.clientX); if (b4) line.insertBefore(mark, b4); else line.appendChild(mark); } else { line.classList.remove('tgt'); mark.remove(); }
        }
        function up(ev) {
          document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up);
          t.classList.remove('dragging'); line.classList.remove('tgt'); if (ghost) ghost.remove();
          if (!moved) { mark.remove(); if (inLine) back(t); else { t.classList.add('used'); line.appendChild(placed(t.textContent, t)); } onChange(); return; }
          if (over(ev)) { var node = inLine ? t : placed(t.textContent, t); if (!inLine) t.classList.add('used'); if (mark.parentNode) line.insertBefore(node, mark); else line.appendChild(node); }
          else if (inLine) back(t);
          mark.remove(); onChange();
        }
        document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up);
      });
    }
    shuffle(words).forEach(function (w) { var t = txt('button', 'fz-tile', w); hook(t, false); bank.appendChild(t); });
    wrap.value = function () { return norm([].map.call(line.querySelectorAll('.fz-tile'), function (x) { return x.textContent; }).join(' ')); };
    return wrap;
  };

  // ---- Round 2 · La orquesta del patio: in the 3D patio (pick the instrument up in the yard, give it to the musician), or the flat patio
  Game.prototype.round2 = function () {
    var c = this.cfg, self = this;
    var st = this.load(); st.round = 2; this.save(st);
    var placed = st.placed || [];
    var items = c.round2;
    var idx = 0; while (idx < items.length && placed.indexOf(items[idx].who) >= 0) idx++;
    if (idx >= items.length) return this.finish();
    var it = items[idx], p = c.people[it.who];
    var b = this.frame('Round 2 · La orquesta del patio', 'Round 2 · ' + (idx + 1) + ' of ' + items.length);
    b.appendChild(el('h3', '', 'Round 2 · La orquesta del patio <small>Bring the instrument, then build your answer</small>'));
    b.appendChild(el('p', 'lead', this.z3
      ? 'Listen to the musician. The instruments are lying in the yard: <b>walk out</b> (W or ↑, drag the picture to look) and <b>click an instrument</b> to pick it up, then <b>click the musician</b> who asked. Then build your answer from the word tiles: click them or drag them into place.'
      : 'Listen to the musician. <b>Drag</b> the instrument to the musician (or click it, then the musician). Then build your answer from the word tiles: click them or drag them into place.'));
    var row = el('div', 'fz-row');
    var mus = {}, stage = 'drop', tries = 0;
    this.sel = null; this.held = null; this.tilesLocked = false;
    if (this.z3) {
      var s3 = el('div', 'fz-scene fz3d'); row.appendChild(s3); row.classList.add('z3row');
      this.z3.mount(s3); this.z3.music(true); this.z3.orchestra(items, placed);
      mus = this.z3.labels;
      Object.keys(mus).forEach(function (k) { mus[k].classList.remove('asking', 'over'); [].slice.call(mus[k].querySelectorAll('.got')).forEach(function (x) { x.remove(); }); });
      items.forEach(function (m) { if (placed.indexOf(m.who) >= 0) { var g = el('span', 'got'); g.style.backgroundImage = 'url("' + self.icon(m.obj) + '")'; mus[m.who].appendChild(g); } });
      this.z3.onProp = function (k) { if (stage !== 'drop') return; self.z3.carry(k); self.held = k; self.say('You have ' + c.objects[k].name + '. Now click the musician who asked for it.', ''); };
      this.z3.onPick = function (who) {
        if (stage !== 'drop') return;
        if (!self.held) { self.say('First find the instrument in the yard and click it to pick it up.', ''); return; }
        drop(self.held, who, null);
      };
    } else {
      var sc = el('div', 'fz-scene');
      var bg = el('img', 'bg'); bg.src = this.u(c.patio.img); bg.alt = 'A sunny patio in Cuba with arches, plants and a fountain'; sc.appendChild(bg);
      items.forEach(function (m) {
        var pp = c.people[m.who], s = c.spots[m.who];
        var n = el('div', 'fz-mus', '<img class="face" alt=""><b></b>');
        n.style.left = (s[0] * 100) + '%'; n.style.top = (s[1] * 100) + '%';
        n.querySelector('img').src = self.u(pp.face);
        n.querySelector('b').textContent = pp.name + (m.who === 'tomas' ? ' (y Lola)' : '');
        n.dataset.who = m.who;
        if (placed.indexOf(m.who) >= 0) { var g = el('span', 'got'); g.style.backgroundImage = 'url("' + self.icon(m.obj) + '")'; n.appendChild(g); }
        n.onclick = function () { if (stage === 'drop' && self.sel) drop(self.sel.obj, m.who, self.sel.node); };
        sc.appendChild(n); mus[m.who] = n;
      });
      items.forEach(function (m) {
        if (placed.indexOf(m.who) >= 0) return;
        var n = self.objNode(m.obj), s = c.scatter[m.obj];
        n.style.left = (s[0] * 100) + '%'; n.style.top = (s[1] * 100) + '%';
        sc.appendChild(n);
        self.dragify(n, m.obj, function (who) { drop(m.obj, who, n); });
      });
      sc.appendChild(txt('span', 'cap top', c.patio.credit));
      row.appendChild(sc);
    }
    mus[it.who].classList.add('asking');
    (it.also || []).forEach(function (k) { if (mus[k]) mus[k].classList.add('asking'); });
    this.badges(mus, it);
    var side = el('div', 'fz-side');
    var ask = el('div', 'fz-ask', '<div class="who"><img alt=""><div><b></b><span></span></div></div><div class="es"></div><div class="gl"></div>');
    ask.querySelector('img').src = this.u(p.face);
    ask.querySelector('b').textContent = p.name;
    ask.querySelector('span').textContent = p.role;
    var es = ask.querySelector('.es'); es.textContent = it.ask;
    var gl = ask.querySelector('.gl'); if (it.also && it.also.length) { gl.className = 'gl two'; gl.textContent = it.gloss ? '👥 ' + it.gloss : ''; } else gl.textContent = it.gloss ? 'New phrase: ' + it.gloss + ' You learn it in Lesson 8.04.' : '';
    var again = txt('button', 'fz-say', '🔊 Listen again'); again.onclick = function () { self.play(it.ask_audio); };
    ask.appendChild(again);
    side.appendChild(ask);
    var ans = el('div', 'fz-answers');
    ask.appendChild(ans);
    this.fb = txt('div', 'fz-fb', '');
    ask.appendChild(this.fb);
    var help = this.helper(it); side.appendChild(help);
    b.appendChild(row);
    if (this.z3 && this.z3.wrap) {
      // David 2026-12-11: in the 3D patio the question and the sentence building happen inside the picture, on a parchment
      // panel on the side away from the musician who is asking; clicks and drags on the panel never move the camera
      [].slice.call(this.z3.wrap.querySelectorAll('.fz-ov')).forEach(function (x) { x.remove(); });   // the patio is reused: take away the last musician's panel
      side.classList.add('fz-ov', 'R'); this.z3.wrap.appendChild(side);
      ['pointerdown', 'wheel', 'dblclick'].forEach(function (ev) { side.addEventListener(ev, function (e) { e.stopPropagation(); }); });
      var place = function () {
        if (!side.isConnected) { clearInterval(pt); return; }
        var L = mus[it.who], W = self.z3.wrap.getBoundingClientRect(); if (!L || !W.width) return;
        var r = L.getBoundingClientRect(), x = r.left + r.width / 2 - W.left;
        var left = x > W.width / 2; side.classList.toggle('L', left); side.classList.toggle('R', !left);
      };
      var pt = setInterval(place, 700); setTimeout(place, 60);
    } else row.appendChild(side);
    setTimeout(function () { self.play(it.ask_audio); }, 300);

    function drop(obj, who, node) {
      if (stage !== 'drop') return;
      if (self.sel) { self.sel.node.classList.remove('sel'); self.sel = null; }
      if (obj !== it.obj) { self.say('That is ' + c.objects[obj].name + '. Listen again: what does ' + p.name + ' ask for?', 'bad'); if (self.z3 && self.held) { self.z3.putBack(self.held); self.held = null; } return; }
      if (who !== it.who) { if (self.z3) self.z3.shake(who); self.say('That is ' + c.people[who].name + '. Who is asking? Look for the glowing ' + (self.z3 ? 'name tag' : 'circle') + '.', 'bad'); return; }
      if (node) node.classList.add('gone');
      if (self.z3) { self.z3.give(who, obj); self.held = null; }
      var g = el('span', 'got'); g.style.backgroundImage = 'url("' + self.icon(obj) + '")'; mus[who].appendChild(g);
      stage = 'tiles';
      self.say('Yes! Now build your answer to ' + p.name + ':', 'ok');
      var tb = self.tileBuilder(it.answer.concat(it.extra), function () {});
      var chk = txt('button', 'fz-say', 'Check my answer');
      var pn;
      chk.onclick = function () {
        if (stage !== 'tiles') return;
        var got = tb.value();
        var want = norm(it.answer.join(' '));
        if (!got) { self.say('Click or drag the tiles to build your answer first.', ''); return; }
        if (got === want) {
          stage = 'done'; self.tilesLocked = true;
          self.say('¡Sí! ' + it.why, 'ok');
          self.play(p.thanks_audio);
          var s2 = self.load(); s2.round = 2; s2.placed = (s2.placed || []).concat([it.who]); s2.first2 = (s2.first2 || 0) + (tries === 0 ? 1 : 0); self.save(s2);
          var nx = txt('button', 'fz-big', idx + 1 < items.length ? 'Next musician ▶' : '¡Que toque la orquesta! ▶');
          nx.onclick = function () { self.round2(); };
          ans.appendChild(nx);
        } else {
          tries++; help.fill();
          var w = got.split(' ');
          var msg = 'Not yet. ';
          if (/\b(le|les)\b/.test(got)) msg += 'Le and les become se before lo, la, los, las. ';
          else if (w.length > 1 && /^(lo|la|los|las)$/.test(w[1])) msg += 'The person comes first, then the thing. ';
          else msg += (p.usted ? p.name + ' speaks as usted.' : 'Who gets the instrument, and is it el or la?') + ' ';
          self.say(msg + (tries >= 2 ? 'Look at the double object pronouns below.' : 'Drag a tile to move it, or click it to take it back.'), 'bad');
          if (tries >= 2 && pn) pn.classList.add('show');
        }
      };
      ans.appendChild(tb); ans.appendChild(chk);
      pn = self.panel(ans);
    }
  };

  Game.prototype.finish = function (again) {
    var c = this.cfg, self = this;
    var st = this.load(); st.done = true; st.round = 3; this.save(st);
    var b = this.frame('¡La orquesta toca!', 'Finished ✓');
    var row = el('div', 'fz-row');
    if (this.z3) {   // the band plays in the 3D patio, the son swells, Martina dances
      var s3 = el('div', 'fz-scene fz3d'); row.appendChild(s3); row.classList.add('z3row');
      this.z3.mount(s3); this.z3.orchestra(c.round2, c.round2.map(function (m) { return m.who; }));
      Object.keys(this.z3.labels).forEach(function (k) { self.z3.labels[k].classList.remove('asking'); });
      var z = this.z3; setTimeout(function () { z.band(); }, 600);
    }
    var sc = el('div', 'fz-scene');
    if (!this.z3) { var bg = el('img', 'bg'); bg.src = this.u(c.patio.img); bg.alt = 'The patio, with the band playing'; sc.appendChild(bg); }
    if (!this.z3) c.round2.forEach(function (m) {
      var pp = c.people[m.who], s = c.spots[m.who];
      var n = el('div', 'fz-mus play', '<img class="face" alt=""><b></b>');
      n.style.left = (s[0] * 100) + '%'; n.style.top = (s[1] * 100) + '%';
      n.querySelector('img').src = self.u(pp.face); n.querySelector('b').textContent = pp.name;
      n.querySelector('img').style.animationDelay = (Math.random() * .4) + 's';
      var g = el('span', 'got'); g.style.backgroundImage = 'url("' + self.icon(m.obj) + '")'; n.appendChild(g);
      sc.appendChild(n);
    });
    if (!this.z3) { sc.appendChild(txt('span', 'cap top', c.patio.credit)); row.appendChild(sc); }
    var side = el('div', 'fz-side');
    var e = el('div', 'fz-end', '<h4>¡La orquesta toca!</h4><p>Every musician has an instrument. Listen to the band play a son!</p>');
    var pl = txt('button', 'fz-big', this.z3 ? '■ Stop the music' : '▶ Play the music');
    if (this.z3) { var z3 = this.z3; z3.musOn = true; pl.onclick = function () { z3.musOn = !z3.musOn; z3.music(z3.musOn); pl.textContent = z3.musOn ? '■ Stop the music' : '▶ Play the music'; }; }
    else pl.onclick = function () {
      if (self.music.paused) { self.audio.pause(); self.music.src = self.u(c.music.audio); var q = self.music.play(); if (q && q.catch) q.catch(function () {}); pl.textContent = '■ Stop the music'; }
      else { self.music.pause(); pl.textContent = '▶ Play the music'; }
    };
    this.music.onended = function () { pl.textContent = '▶ Play the music'; };
    e.appendChild(pl);
    e.appendChild(txt('div', 'fz-music', c.music.credit));
    var st2 = this.load();
    e.appendChild(el('p', '', 'Round 2: ' + (st2.first2 || 0) + ' of ' + c.round2.length + ' answers built on the first try.'));
    side.appendChild(e);
    row.appendChild(side);
    b.appendChild(row);
    if (!again) {
      if (!this.z3) setTimeout(function () { pl.click(); }, 400);
      try { window.dispatchEvent(new CustomEvent('mw-game', { detail: { name: c.title, done: true, summary: 'Passed 7 things to the guests and gave 5 musicians their instruments; ' + (st2.first2 || 0) + ' of 5 tile answers right on the first try' } })); } catch (x) {}
    }
  };

  function boot() {
    if (!document.getElementById('fz-css')) { var s = document.createElement('style'); s.id = 'fz-css'; s.textContent = CSS; document.head.appendChild(s); }
    [].forEach.call(document.querySelectorAll('.fiesta'), function (r) {
      if (r._fz) return; r._fz = 1; var g = new Game(r);
      if (/[?&]fzdebug/.test(location.search)) window.__fz = g;
      var fs = /[?&]fzfs=(\d+),(\d+)/.exec(location.search); if (fs) { r.classList.add('fz-sim'); r.style.setProperty('--simw', fs[1] + 'px'); r.style.setProperty('--simh', fs[2] + 'px'); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
