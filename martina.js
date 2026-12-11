/* martina.js · Martina the cat roams the lesson page (Spanish 2 S2, David 2026-12-08: "go around the page, sleep
   on the page like a real cat, chase the student's mouse from time to time"; hearts when petted; belly up and
   loving-eyes poses; a celebration in each module's country outfit, with that country's instrument sound).
   She lives only inside our lesson page (Canvas strips scripts from its own pages).
   Behaviour: walks in from the side, wanders along the bottom of the window, sits and washes, stretches, looks at
   you with wide loving eyes, rolls belly up, curls up and sleeps; now and then, when the mouse is moving low on the
   page, she crouches, wiggles and pounces at the pointer. Click her to pet her: hearts float up, she meows or purrs
   (belly up: extra hearts and a purr). Never in the way: she ignores clicks on the page, goes to sleep while the
   student types, and is still (sleeping only) for students who ask their computer for reduced motion.
   Celebration: window.Martina.celebrate(), the 'martina:celebrate' document event, or a game's 'mw-game' window
   event: she dances in this module's outfit (data-mod) and plays its instrument.
   Two small buttons (bottom left): Martina on/off and Sound on/off, remembered on this device.
   Markup: <script src="../../martina.js" data-img="../img/guides/" data-mod="m01"></script>
           (data-audio defaults to the sibling folder audio/martina/ of data-img's img/guides/) */
(function () {
  'use strict';
  var me = document.currentScript;
  var IMG = (me && me.getAttribute('data-img')) || 'img/guides/';
  var SND = (me && me.getAttribute('data-audio')) || IMG.replace(/img\/guides\/?$/, 'audio/martina/');
  var MOD = (me && me.getAttribute('data-mod')) || '';
  var KEY = 'martina:on', SKEY = 'martina:sound';
  var on = true; try { on = localStorage.getItem(KEY) !== '0'; } catch (e) {}
  var sound = true; try { sound = localStorage.getItem(SKEY) !== '0'; } catch (e) {}
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DEMO = /martina=demo/.test(location.search) || /\/_demo\//.test(location.pathname);   // review mode: livelier
  var SP = { walk: ['martina-walk1', 'martina-walk2', 'martina-walk3', 'martina-walk4'], crouch: 'martina-agacha',
             pounce: 'martina-salta', stretch: 'martina-estira', wash: 'martina-lava', sleep: 'martina-duerme',
             joy: 'martina-bravo', sit: 'martina-consejo', belly: 'martina-panza', look: 'martina-mira',
             party: MOD ? 'martina-fiesta-' + MOD : 'martina-fiesta' };
  var K = 0.36;                        // screen size: all sprites share one scale (source px x K)

  var css = document.createElement('style');
  var BTN = 'position:fixed;bottom:8px;z-index:9001;border:1px solid #c9b48a;background:#fffaf0;color:#5f4b2a;' +
            'border-radius:16px;font:13px Lato,Arial,sans-serif;padding:4px 10px;cursor:pointer;opacity:.8';
  css.textContent =
    '#martina{position:fixed;left:0;bottom:6px;z-index:9000;pointer-events:none;will-change:transform}' +
    '#martina img{display:block;pointer-events:auto;cursor:pointer;user-select:none;-webkit-user-drag:none}' +
    '#martina.flip img{transform:scaleX(-1)}' +
    '#martina .zz{position:absolute;right:-6px;top:-18px;font:bold 18px Georgia,serif;color:#8a6d3b;opacity:0;animation:mzz 2.6s infinite}' +
    '@keyframes mzz{0%{opacity:0;transform:translate(0,6px)}30%{opacity:1}100%{opacity:0;transform:translate(10px,-14px)}}' +
    '#martina.hop{animation:mhop .5s ease}@keyframes mhop{40%{margin-bottom:22px}}' +
    '#martina.party img{animation:mparty .45s ease-in-out infinite alternate}' +
    '#martina .help{position:absolute;left:62%;top:-34px;white-space:nowrap;background:#fff8e1;border:2px solid #c9a227;border-radius:14px;padding:3px 10px;font:700 16px "Segoe UI",Arial,sans-serif;color:#7a5a00;box-shadow:0 2px 6px rgba(0,0,0,.15)}' +
    '#martina.helping img{transform-origin:50% 100%;animation:mhelp .5s ease-in-out infinite alternate}@keyframes mhelp{from{transform:translateY(0)}to{transform:translateY(-12px)}}' +
    '#martina.big img{transform-origin:50% 100%;animation:mpartybig .45s ease-in-out infinite alternate}' +
    '@keyframes mpartybig{from{transform:scale(1.55) rotate(-7deg) translateY(0)}to{transform:scale(1.55) rotate(7deg) translateY(-10px)}}' +
    '@keyframes mparty{from{transform:rotate(-7deg) translateY(0)}to{transform:rotate(7deg) translateY(-10px)}}' +
    '.mheart{position:fixed;z-index:9002;pointer-events:none;color:#e0457b;animation:mheart 1.6s ease-out forwards}' +
    '@keyframes mheart{0%{opacity:0;transform:translate(0,0) scale(.6)}15%{opacity:1}100%{opacity:0;transform:translate(var(--dx),-90px) scale(1.15)}}' +
    '#martina-btn{' + BTN + ';left:8px}#martina-snd{' + BTN + ';left:150px}#martina-btn:hover,#martina-snd:hover{opacity:1}' +
    '@media print{#martina,#martina-btn,#martina-snd{display:none}}';
  document.head.appendChild(css);

  var box = document.createElement('div'); box.id = 'martina'; box.setAttribute('aria-hidden', 'true');
  var img = document.createElement('img'); img.alt = ''; box.appendChild(img);
  var zz = document.createElement('span'); zz.className = 'zz'; zz.textContent = 'z z'; zz.style.display = 'none'; box.appendChild(zz);
  var btn = document.createElement('button'); btn.id = 'martina-btn'; btn.type = 'button';
  var sbtn = document.createElement('button'); sbtn.id = 'martina-snd'; sbtn.type = 'button';
  var x = -140, y = 0, face = 1, timer = null, raf = null, mouse = null, lastChase = Date.now(), typing = false;
  var cache = {}, friend = false;   // friend: the student has petted her, so a little trill now and then is welcome
  var player = new Audio(); player.volume = 0.55;

  function src(n) { return IMG + n + '.png'; }
  function pre(n) { if (!cache[n]) { var i = new Image(); i.src = src(n); cache[n] = i; } }
  Object.keys(SP).forEach(function (k) { [].concat(SP[k]).forEach(pre); });
  function show(n) {
    var c = cache[n]; if (c && c.naturalHeight) img.style.height = Math.round(c.naturalHeight * K) + 'px';
    img.src = src(n); zz.style.display = n === SP.sleep ? 'block' : 'none';
  }
  function play(name) {
    if (!sound || !on) return;
    try { player.pause(); player.src = SND + name + '.mp3'; player.currentTime = 0; var p = player.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  }
  function place() { box.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(-y) + 'px)'; box.classList.toggle('flip', face < 0); }
  function W() { return window.innerWidth; }
  function clear() { clearTimeout(timer); cancelAnimationFrame(raf); timer = raf = null; }
  function later(fn, ms) { clearTimeout(timer); timer = setTimeout(fn, ms); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function showing(n) { return img.src.indexOf(n + '.png') >= 0; }

  function walkTo(tx, done, speed) {          // trot along the bottom
    cancelAnimationFrame(raf); speed = speed || 90; face = tx >= x ? 1 : -1;
    var t0 = performance.now(), last = t0;
    (function step(t) {
      var dt = (t - last) / 1000; last = t;
      var d = tx - x;
      if (Math.abs(d) < 4) { x = tx; place(); if (done) done(); return; }
      x += Math.sign(d) * Math.min(Math.abs(d), speed * dt);
      show(SP.walk[Math.floor((t - t0) / 130) % 4]); place();
      raf = requestAnimationFrame(step);
    })(t0);
  }
  function sleep(ms) { show(SP.sleep); later(idle, ms); }
  function idle() {                           // choose what to do next
    if (!on) return;
    if (typing) return sleep(8000);
    var r = Math.random();
    if (r < 0.30) return walkTo(rnd(40, W() - 160), idle);
    if (r < 0.46) { show(SP.wash); return later(idle, rnd(3000, 6000)); }
    if (r < 0.56) { show(SP.stretch); return later(idle, 2200); }
    if (r < 0.66) { show(SP.sit); return later(idle, rnd(3000, 5000)); }
    if (r < 0.76) { show(SP.look); if (friend && Math.random() < 0.3) play('trino'); return later(idle, rnd(3500, 6000)); }   // loving eyes, sometimes a little trill
    if (r < 0.84) { show(SP.belly); return later(idle, rnd(6000, 10000)); }     // belly up: pet me!
    return sleep(DEMO ? rnd(5000, 9000) : rnd(20000, 45000));                    // cats sleep a lot
  }
  function chase() {                          // crouch, wiggle, pounce at the pointer
    if (!mouse || typing) return;
    clear(); lastChase = Date.now();
    var tx = Math.max(0, Math.min(W() - 120, mouse.x - 50));
    face = tx >= x ? 1 : -1; show(SP.crouch); place();
    timer = setTimeout(function () {
      walkTo(tx - face * 120, function () {
        show(SP.pounce); var x0 = x, t0 = performance.now(), dur = 520;
        (function leap(t) {
          var k = Math.min(1, (t - t0) / dur);
          x = x0 + (tx - x0) * k; y = Math.sin(k * Math.PI) * 70; place();
          if (k < 1) raf = requestAnimationFrame(leap);
          else { y = 0; place(); show(SP.joy); later(idle, 1600); }
        })(t0);
      }, 260);
    }, 900);
  }
  document.addEventListener('mousemove', function (e) {
    mouse = { x: e.clientX, y: e.clientY };
    // now and then (at most every 2 to 4 minutes), when she is awake and the mouse is low on the screen
    if (on && !still && Date.now() - lastChase > (DEMO ? rnd(10000, 18000) : rnd(120000, 240000)) &&
        e.clientY > window.innerHeight * 0.55 && !showing(SP.sleep) && !box.classList.contains('party')) chase();
  }, { passive: true });
  document.addEventListener('focusin', function (e) {
    if (e.target.matches && e.target.matches('input,textarea,[contenteditable]')) { typing = true; if (on && !still) { clear(); sleep(8000); } }
  });
  document.addEventListener('focusout', function () { typing = false; });

  function hearts() {                         // petting: little hearts float up from her
    var r = img.getBoundingClientRect();
    for (var i = 0; i < 6; i++) (function (i) {
      setTimeout(function () {
        var h = document.createElement('span'); h.className = 'mheart'; h.textContent = '♥';
        h.style.left = (r.left + r.width * (0.25 + Math.random() * 0.5)) + 'px';
        h.style.top = (r.top + r.height * 0.2) + 'px';
        h.style.setProperty('--dx', Math.round(Math.random() * 40 - 20) + 'px');
        h.style.fontSize = (16 + Math.random() * 12) + 'px';
        document.body.appendChild(h); setTimeout(function () { h.remove(); }, 1700);
      }, i * 140);
    })(i);
  }
  img.addEventListener('click', function () {  // petting: hearts, a meow or a purr, and a happy hop
    if (!on) return;
    var belly = showing(SP.belly); friend = true;
    hearts();
    if (belly) { setTimeout(hearts, 450); play('ronroneo'); } else { var q = Math.random(); play(q < 0.4 ? 'ronroneo' : q < 0.75 ? 'trino' : 'miau'); }
    clear(); show(SP.joy); box.classList.remove('hop'); void box.offsetWidth; box.classList.add('hop');
    later(idle, 1500);
  });

  function glide() { box.style.transition = 'transform .6s ease-out'; setTimeout(function () { box.style.transition = ''; }, 650); }
  function celebrate(near) {                  // a success in a game or lesson: she dances in this module's outfit
    if (!on) return; clear();
    if (x < 20 || x > W() - 200) x = Math.max(20, Math.min(W() - 200, W() * 0.5));
    y = 0;
    // near = the game that was just won (David 2026-12-10: Martina joins the piñata celebration): she comes up beside it,
    // bigger, so the student sees her dance right there; afterwards she drops back to the bottom of the window.
    var r = near && near.getBoundingClientRect ? near.getBoundingClientRect() : null;
    if (r && r.bottom > 80 && r.top < window.innerHeight) {
      x = Math.max(20, Math.min(W() - 200, r.right - 150));
      y = Math.max(0, Math.min(window.innerHeight - 260, window.innerHeight - r.bottom - 6));
      if (!still) { box.classList.add('big'); glide(); }
    } face = 1; show(cache[SP.party] && cache[SP.party].naturalWidth ? SP.party : SP.joy); place();
    play(SP.party.replace('martina-', ''));
    if (!still) box.classList.add('party');
    later(function () { if (box.classList.contains('big')) glide(); box.classList.remove('party', 'big'); y = 0; place(); show(SP.joy); later(idle, 1500); }, r ? 4600 : 3600);
  }
  // David 2026-12-11: Martina as a helper — she jumps up beside a word the student is still missing and points at it.
  function help(el, text) {
    if (!on || !el || !el.getBoundingClientRect) return; var r = el.getBoundingClientRect();
    if (r.bottom < 40 || r.top > window.innerHeight - 20) return;   // only when the word is on screen (never scroll the page)
    clear(); face = 1;
    x = Math.max(20, Math.min(W() - 200, r.left - 175));
    y = Math.max(0, Math.min(window.innerHeight - 260, window.innerHeight - r.bottom - 4));
    show(SP.joy); if (!still) glide(); place();
    var b = box.querySelector('.help'); if (!b) { b = document.createElement('div'); b.className = 'help'; box.appendChild(b); }
    b.textContent = text || '¡Aquí! \u2192'; b.style.display = '';
    if (!still) box.classList.add('helping');
    later(function () { glide(); box.classList.remove('helping'); b.style.display = 'none'; y = 0; place(); later(idle, 1500); }, 5200);
  }
  window.Martina = { help: help, celebrate: celebrate, setModule: function (m) { SP.party = 'martina-fiesta-' + m; pre(SP.party); } };
  document.addEventListener('martina:celebrate', celebrate);
  window.addEventListener('mw-game', function (e) { if (!(e && e.detail && e.detail.done === false)) celebrate(e && e.detail && e.detail.near); });   // a win only, never a time-out (2026-12-10)      // games report their finish to All Your Work with this event

  function label() { btn.textContent = on ? '🐾 Martina: on' : '🐾 Martina: off'; btn.title = on ? 'Hide Martina' : 'Bring Martina back'; }
  function slabel() { sbtn.textContent = sound ? '🔈 Sound: on' : '🔇 Sound: off'; sbtn.style.display = on ? '' : 'none'; }
  btn.addEventListener('click', function () {
    on = !on; try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {}
    label(); slabel(); box.style.display = on ? '' : 'none'; clear();
    if (on) start(); else player.pause();
  });
  sbtn.addEventListener('click', function () {
    sound = !sound; try { localStorage.setItem(SKEY, sound ? '1' : '0'); } catch (e) {}
    if (!sound) player.pause(); slabel();
  });
  function start() {
    if (still) { x = W() - 150; show(SP.sleep); place(); return; }
    x = -140; place(); later(function () { walkTo(rnd(60, W() * 0.6), idle); }, rnd(2500, 6000));
  }
  function init() {
    document.body.appendChild(box); document.body.appendChild(btn); document.body.appendChild(sbtn); label(); slabel();
    if (on) introOnce();
    if (!on) { box.style.display = 'none'; return; }
    start();
  }

  // ---- first meeting (David 2026-12-08): the first time a student opens Module 1, Martina comes right up to the
  // screen, bunts it like a real cat, and introduces herself as Lucas's friend and the student's helper. Once only
  // (remembered on this device); ?martina=intro shows it again. Sound starts only when the student clicks.
  var INTRO = me && me.getAttribute('data-intro');
  function introOnce() {
    var force = /martina=intro/.test(location.search), met = false;
    try { met = localStorage.getItem('martina:met') === '1'; } catch (e) {}
    if (!INTRO || (met && !force)) return;
    var st = document.createElement('style');
    st.textContent = '#mhola{position:fixed;inset:0;z-index:9500;background:rgba(246,238,219,.98);display:flex;align-items:center;justify-content:center;flex-direction:column;animation:mhin .6s ease}' +
      '@keyframes mhin{from{opacity:0}to{opacity:1}}' +
      '#mhola .glass{position:relative;width:min(760px,92vw);aspect-ratio:1376/768;border-radius:18px;overflow:hidden;box-shadow:0 10px 40px rgba(59,42,26,.35);background:#f8f1e1}' +
      '#mhola .glass img,#mhola .glass video{width:100%;height:100%;object-fit:cover;display:block}' +
      '#mhola .glass img{animation:mbunt 1.6s ease-in-out infinite;transform-origin:40% 90%}' +
      '@keyframes mbunt{0%,100%{transform:rotate(0) translateX(0)}30%{transform:rotate(-3deg) translateX(-10px)}60%{transform:rotate(2.5deg) translateX(8px)}}' +
      '#mhola .shine{position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.35),transparent 30%,transparent 70%,rgba(255,255,255,.18));pointer-events:none}' +
      '#mhola .mh-say{max-width:720px;margin:18px 16px 0;font:20px/1.5 Lato,Arial,sans-serif;color:#3b2a1a;text-align:center}' +
      '#mhola .mh-say b{font-family:Caveat,cursive;font-size:30px;color:#b27a12}' +
      '#mhola .mh-row{display:flex;gap:12px;margin-top:16px;flex-wrap:wrap;justify-content:center}' +
      '#mhola button{font:18px Lato,Arial,sans-serif;border-radius:999px;padding:10px 22px;cursor:pointer;border:2px solid #a5482b}' +
      '#mhola .hi{background:#a5482b;color:#fff}#mhola .go{background:#fff;color:#a5482b}';
    document.head.appendChild(st);
    var o = document.createElement('div'); o.id = 'mhola'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Meet Martina');
    o.innerHTML = '<div class="glass"><img src="' + IMG + 'martina-hola.jpg" alt="Martina the cat rubbing her cheek against your screen">' +
      '<span class="shine"></span></div>' +
      '<div class="mh-say"><b>Hi! I\u2019m Martina!</b><br>I\u2019m Lucas\u2019s friend, and I\u2019m going to be your little helper in Spanish 2. ' +
      'When you need a tip, look for me. And when you do a great job\u2026 I dance! \u00a1Vamos!</div>' +
      '<div class="mh-row"><button class="hi" type="button">\uD83D\uDD0A Say hi to Martina</button><button class="go" type="button">Let\u2019s start!</button></div>';
    document.body.appendChild(o);
    var v = document.createElement('video');            // the animated bunting clip, if it is there; the drawing stays otherwise
    v.src = IMG + 'martina-hola.mp4'; v.muted = true; v.loop = false;   // plays once: she bunts, then opens her eyes and looks at you (last frame stays)
    v.autoplay = true; v.playsInline = true; v.setAttribute('playsinline', '');
    v.addEventListener('canplay', function () { var g = o.querySelector('.glass img'); if (g) g.replaceWith(v); v.play().catch(function () {}); }, { once: true });
    var voice = new Audio(SND.replace(/martina\/?$/, 'guias/') + 'martina-intro.mp3');
    function heartsAt() { var g = o.querySelector('.glass').getBoundingClientRect(); for (var i = 0; i < 8; i++) (function (i) { setTimeout(function () {
      var h = document.createElement('span'); h.className = 'mheart'; h.textContent = '\u2665'; h.style.left = (g.left + g.width * (0.25 + Math.random() * 0.5)) + 'px';
      h.style.top = (g.top + g.height * 0.35) + 'px'; h.style.setProperty('--dx', Math.round(Math.random() * 60 - 30) + 'px'); h.style.fontSize = (20 + Math.random() * 16) + 'px';
      h.style.zIndex = 9600; document.body.appendChild(h); setTimeout(function () { h.remove(); }, 1700); }, i * 160); })(i); }
    // she talks: a lip-synced clip (martina-habla.mp4, with its own sound) replaces the picture; if it is missing,
    // her recorded voice plays instead
    var talker = document.createElement('video'), hasTalk = false;
    talker.src = IMG + 'martina-habla.mp4'; talker.preload = 'auto'; talker.playsInline = true; talker.setAttribute('playsinline', '');
    talker.addEventListener('canplay', function () { hasTalk = true; }, { once: true });
    function talk() {
      var g = o.querySelector('.glass'), cur = g.querySelector('img,video');
      if (hasTalk) { talker.muted = false; talker.currentTime = 0; if (cur !== talker) cur.replaceWith(talker); talker.play().catch(function () { voice.play().catch(function () {}); }); }
      else voice.play().catch(function () {});
    }
    o.querySelector('.hi').addEventListener('click', function () {
      heartsAt(); var purr = new Audio(SND + 'ronroneo.mp3'); purr.volume = 0.5;
      if (sound) {
        // unlock the talking clip inside this click (browsers only allow sound that a click starts), then purr first
        if (hasTalk) { talker.muted = false; var u = talker.play(); if (u && u.then) u.then(function () { talker.pause(); talker.currentTime = 0; }).catch(function () {}); }
        else { voice.play().then(function () { voice.pause(); voice.currentTime = 0; }).catch(function () {}); }
        purr.play().catch(function () {}); setTimeout(talk, 1400);
      }
    });
    function close() { try { localStorage.setItem('martina:met', '1'); } catch (e) {} voice.pause(); talker.pause(); o.remove(); }
    o.querySelector('.go').addEventListener('click', close);
    document.addEventListener('keydown', function k(e) { if (e.key === 'Escape' && document.getElementById('mhola')) { close(); document.removeEventListener('keydown', k); } });
  }
  window.addEventListener('resize', function () { if (x > W() - 120) { x = W() - 140; place(); } });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
