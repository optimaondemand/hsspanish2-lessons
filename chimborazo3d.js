/* chimborazo3d.js · "La subida al Chimborazo" in 3D (Spanish 2 S2, Módulo 9, Lesson 9.03). Built 2026-12-11 (David: "make it spatial,
   where the student can actually climb the mountain").
   The student walks into Weitsch's painting (1806) and climbs the real Chimborazo: the terrain is the mountain's own elevation
   (SRTM, public domain, via the Mapzen/AWS Terrain Tiles), 15 x 15 km around the summit, and the trail is a least-effort route from
   4,000 m on the south side to the 6,263 m summit. The climb has six stations, one tense per station (present, preterite, imperfect,
   scene + event, future, conditional). At each station Sofía (17, from Riobamba) says three sentences of her story, each with one
   verb missing; the student chooses the right form (same items, audio, hints and 📖 forms panel as the 2D game, from
   chimborazo-m09.json). A finished station opens the next stretch of trail (the rope drops, the mist clears). Vegetation changes
   with height (páramo grass, chuquiragua, vicuñas, then scree, the Whymper refuge, then snow); the student climbs through the
   clouds; at about 5,875 m a plaque marks where Humboldt, Bonpland and Montúfar turned back in 1802. At the summit Martina, in
   her explorer hat, celebrates, with Cotopaxi, Tungurahua, El Altar and Carihuairazo over the clouds.
   Controls: W / ↑ climb, S / ↓ go back down, A D / ← → turn, drag to look, Shift = faster. Clicking Sofía opens her question.
   Loaded by chimborazo-m09.js when WebGL is available (otherwise the 2D game runs). Data: s2/m09/chimborazo-3d.json (trail,
   stations), lib/m09/chimborazo-dem.bin (heights), lib/m09/tex/ (Poly Haven CC0 textures). People: Microsoft Rocketbox (MIT).
   Events: 'martina:celebrate' (document) at each finished station and the summit; 'mw-game' (window) once at the summit.
   Progress: localStorage 'chimborazo3d:' + cfg.id. Debug: ?cbdebug -> window.__cb3. */
(function () {
  'use strict';
  var SRC = (document.currentScript && document.currentScript.src) || '';
  var DIR = SRC ? SRC.replace(/[^\/]*$/, '') : '../../';
  var THREE;
  var EYE = 1.7, SPEED = 12.6, MUTE_KEY = 'cb3-muted', MUS_KEY = 'cb3-music';

  var CSS = [
    '.c3{font-family:"Segoe UI",Lato,Arial,sans-serif;color:#3b2a1a;border:2px solid #8a6a43;border-radius:6px;background:#f6eedb;margin:18px 0;overflow:hidden;user-select:none}',
    '.c3-head{display:flex;align-items:center;gap:10px;padding:8px 14px;background:linear-gradient(#fbf5e4,#efe2c2);border-bottom:2px solid #8a6a43;flex-wrap:wrap}',
    '.c3-title{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:26px;color:#7a2e1c;line-height:1.05;font-weight:bold}',
    '.c3-title small{display:block;font-family:"Segoe UI",Arial,sans-serif;font-weight:600;font-size:13px;color:#6b5d4a;letter-spacing:.04em}',
    '.c3-head .sp{flex:1}.c3-head button{font:600 14px "Segoe UI",Arial;background:#fffaf0;border:1px solid #b9a37c;border-radius:999px;padding:5px 12px;cursor:pointer;color:#3b2a1a}',
    '.c3-stage{position:relative;aspect-ratio:16/9;min-height:440px;background:#9fb6cc;outline:none}',
    '.c3-stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:grab}',
    '.c3-stage:fullscreen{aspect-ratio:auto}',
    '.c3-alt{position:absolute;left:12px;top:10px;background:rgba(20,30,45,.72);color:#fff;border-radius:10px;padding:6px 12px;pointer-events:none}',
    '.c3-alt b{display:block;font:800 26px "Segoe UI",Arial;letter-spacing:.02em}.c3-alt small{font-size:12px;opacity:.85}',
    '.c3-bands{position:absolute;left:12px;top:78px;display:flex;flex-direction:column-reverse;gap:4px;pointer-events:none}',
    '.c3-bands span{font:700 12.5px "Segoe UI",Arial;background:rgba(255,250,240,.85);border:1px solid #b9a37c;border-radius:6px;padding:2px 8px;color:#3b2a1a}',
    '.c3-bands span.on{background:#fff2c2;border-color:#b27a12;box-shadow:0 0 0 2px rgba(226,194,122,.7)}.c3-bands span.done{border-color:#2A9D5C;color:#1d6b3a}.c3-bands span.done:after{content:" \\2713"}',
    '.c3-keys{position:absolute;left:12px;bottom:10px;background:rgba(255,250,240,.88);border-radius:8px;padding:4px 10px;font-size:12.5px;pointer-events:none}',
    '.c3-keys kbd{font:700 11px "Segoe UI";border:1px solid #9a8a6a;border-bottom-width:2px;border-radius:4px;padding:0 4px;background:#fff}',
    '.c3-near{position:absolute;left:50%;top:14px;transform:translateX(-50%);background:rgba(255,250,240,.94);border:2px solid #e2c27a;border-radius:10px;padding:6px 14px;font:600 15px "Segoe UI";display:none;pointer-events:none;text-align:center}',
    '.c3-toast{position:absolute;left:50%;bottom:16%;transform:translateX(-50%);background:#fffaf0;border:2px solid #e2c27a;border-radius:12px;padding:10px 18px;font-size:18px;font-weight:bold;box-shadow:0 4px 14px rgba(0,0,0,.25);display:none;max-width:70%;text-align:center}',
    '.c3-panel{position:absolute;right:12px;top:12px;bottom:12px;width:min(400px,44%);overflow:auto;background:#fbf6ea;border:1px solid #d9c9a6;border-top:5px solid #2f6f73;border-radius:8px;padding:12px 14px;box-shadow:0 6px 18px rgba(0,0,0,.25);display:none}',
    '.c3-panel.on{display:block}',
    '.c3-kick{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#a5482b;font-weight:bold}',
    '.c3-h{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:25px;margin:2px 0 4px}',
    '.c3-tip{font-size:15px;color:#4b3f30;background:#fff;border-left:4px solid #2f6f73;padding:6px 10px;margin:6px 0 8px}',
    '.c3-who{font-family:"Caveat","Segoe Print",cursive;font-size:23px;color:#a5482b;margin:4px 0 0}',
    '.c3-s{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:22px;line-height:1.45;background:#fffdf7;border:1px solid #d9c9a6;border-radius:4px;padding:8px 10px;margin:4px 0 10px}',
    '.c3-en{font-size:16.5px;line-height:1.4;color:#5c5246;font-style:italic;margin:-6px 2px 10px}.c3-toast small{display:block;font-size:15px;font-weight:600;font-style:italic;color:#5c5246;margin-top:3px}',
    '.c3-gap{display:inline-block;min-width:84px;border-bottom:3px solid #b27a12;text-align:center;font-weight:bold;color:#2f6f73}',
    '.c3-opts{display:flex;flex-wrap:wrap;gap:8px}',
    '.c3-opts button,.c3-btn{font:inherit;font-size:19px;background:#fff;border:1px solid #d9c9a6;border-bottom:3px solid #c9b58a;border-radius:8px;padding:7px 15px;cursor:pointer;color:#3b2a1a}',
    '.c3-opts button:hover{border-color:#2f6f73}.c3-opts button.no{background:#fbe9e4;border-color:#c0392b;text-decoration:line-through}',
    '.c3-opts button.yes{background:#e3f3e8;border-color:#2A9D5C;font-weight:bold}.c3-btn.main{background:#2f6f73;color:#fff;border-color:#245a5d;font-weight:bold}',
    '.c3-fb{min-height:24px;font-size:16.5px;margin:8px 0 4px}',
    '.c3-formsbtn{font:inherit;font-size:14.5px;background:#eef5f4;border:1px solid #2f6f73;color:#2f6f73;border-radius:999px;padding:4px 12px;cursor:pointer;margin-top:4px}',
    '.c3-forms{display:none;margin-top:8px;background:#fffaf0;border:1px solid #d9c9a6;border-left:6px solid #2f6f73;border-radius:6px;padding:8px 12px}',
    '.c3-forms.show{display:block}.c3-forms h4{font-family:Garamond,Georgia,serif;font-size:19px;margin:0 0 6px}',
    '.c3-forms table{border-collapse:collapse;font-size:17px;background:#fff}.c3-forms td{padding:3px 10px;border-bottom:1px solid #eadfc4}',
    '.c3-forms td:first-child{color:#6b5d4a;font-size:14.5px}.c3-forms td b{color:#a5482b}.c3-forms p{margin:6px 0 0;font-size:14.5px}',
    '.c3-prog{font-size:13px;color:#6b5d4a;margin-top:8px}',
    '.c3-card{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(30,25,20,.55);z-index:5}',
    '.c3-card .in{width:min(720px,90%);max-height:92%;overflow:auto;background:#fbf6ea;border:2px solid #8a6a43;border-radius:10px;padding:16px 22px;box-shadow:0 10px 30px rgba(0,0,0,.4);display:flex;gap:16px}',
    '.c3-card img{width:44%;object-fit:cover;border:6px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.3)}',
    '.c3-card h3{font-family:Garamond,Georgia,serif;font-size:28px;margin:0 0 6px;color:#7a2e1c}.c3-card p,.c3-card li{font-size:15.5px;line-height:1.5;margin:4px 0}',
    '.c3-card ul{padding-left:18px;margin:6px 0}',
    '.c3-paint{position:absolute;inset:0;background:#2a2118 center/contain no-repeat;z-index:4;pointer-events:none;transition:opacity 2.6s ease,transform 2.6s ease,filter 2.6s ease}',
    '.c3-paint.go{opacity:0;transform:scale(1.18);filter:blur(6px)}',
    '.c3-credit{font-size:11.5px;color:#6b5d4a;font-style:italic;padding:5px 12px;border-top:1px solid #d9c9a6;background:#f6eedb}',
    '.c3-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:600 18px "Segoe UI";color:#fff;background:#5d7891;z-index:6}'
  ].join('');

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function fmtM(m) { return Math.round(m).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' m'; }

  /* ------------------------------------------------------------------ Martina (3D), adapted from selva.js */
  var CAT_SCALE = .46, CAT_CLIP_SPEED = .242;
  function Cat(url) {
    var self = this, root = this.root = new THREE.Group();
    var hit = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), new THREE.MeshBasicMaterial({ visible: false }));
    hit.scale.set(.25, .25, .32); hit.position.set(0, .18, 0); hit.userData.hit = { kind: 'cat' }; root.add(hit); this.meshes = [hit];
    this.goal = 'sit'; this.walk = 0; this.speed = 1; this.cur = null; this.party = 0; this.dance = 0;
    new THREE.GLTFLoader().load(url, function (g) {
      var m = self.model = g.scene; m.scale.setScalar(CAT_SCALE);
      m.traverse(function (x) {
        if (x.isMesh) { x.frustumCulled = false; if (x.material) { x.material.metalness = 0; } }
        if (x.isBone && x.name.replace(/[^A-Za-z]/g, '') === 'head') self.headBone = x;
      });
      root.add(m);
      self.mixer = new THREE.AnimationMixer(m); self.acts = {};
      g.animations.forEach(function (c) { self.acts[c.name] = self.mixer.clipAction(c); });
      // explorer hat for Módulo 9 (a small pith helmet on her head)
      if (self.headBone) {
        var hat = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: 0xd8c79a, roughness: .9, metalness: 0 });
        var dome = new THREE.Mesh(new THREE.SphereGeometry(.22, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat);
        var brim = new THREE.Mesh(new THREE.CylinderGeometry(.34, .36, .03, 24), mat);
        var band = new THREE.Mesh(new THREE.CylinderGeometry(.225, .225, .05, 24), new THREE.MeshStandardMaterial({ color: 0x6b4a2a, roughness: .9 }));
        band.position.y = .02; hat.add(dome); hat.add(brim); hat.add(band);
        hat.scale.setScalar(1 / CAT_SCALE * .55); hat.position.set(0, .28 / CAT_SCALE * .55, .02);
        self.headBone.add(hat); self.hat = hat;
      }
      self.ready = true;
    });
  }
  Cat.prototype.play = function (name) {
    var A = this.acts; if (!A || !A[name] || name === this.cur) return;
    var a = A[name], prev = this.cur ? A[this.cur] : null; a.reset(); a.setLoop(THREE.LoopRepeat); a.play();
    if (prev) prev.crossFadeTo(a, .3, false); this.cur = name;
  };
  Cat.prototype.update = function (dt, t, G) {
    if (!this.ready) return;
    var r = this.root;
    if (this.dance) {
      var e = t - this.dance, cyc = e % 4.2;
      this.play('celebrate'); r.position.y = G.groundAt(r.position.x, r.position.z) + Math.abs(Math.sin(e * 3.4)) * .25;
      if (cyc < 1.1) r.rotation.y += dt * Math.PI * 2 / 1.1; else this.faceTo(G.cam.position.x, G.cam.position.z, dt, 4);
    } else if (this.party && t - this.party < 2.6) {
      this.play('celebrate'); this.faceTo(G.cam.position.x, G.cam.position.z, dt, 6);
    } else {
      this.party = 0;
      var tg = G.catTarget(), dx = tg.x - r.position.x, dz = tg.z - r.position.z, d = Math.hypot(dx, dz);
      if (d > 30) { r.position.set(tg.x, G.groundAt(tg.x, tg.z), tg.z); d = 0; }
      var moving = d > 1.2;
      if (moving) {
        this.speed = clamp(d * 1.4, 1, 14);
        this.faceTo(tg.x, tg.z, dt, 7);
        var sp = Math.min(d, this.speed * dt); r.position.x += dx / d * sp; r.position.z += dz / d * sp;
        this.play('walk'); if (this.acts.walk) this.acts.walk.setEffectiveTimeScale(Math.min(5, this.speed / (CAT_CLIP_SPEED * CAT_SCALE) * .35));
      } else { this.play('sit'); this.faceTo(G.cam.position.x, G.cam.position.z, dt, 3); }
      r.position.y = G.groundAt(r.position.x, r.position.z);
    }
    this.mixer.update(dt);
  };
  Cat.prototype.faceTo = function (x, z, dt, rate) {
    var r = this.root, want = Math.atan2(x - r.position.x, z - r.position.z), d = want - r.rotation.y;
    while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; r.rotation.y += d * Math.min(1, dt * rate);
  };

  /* ------------------------------------------------------------------ the game */
  function Game(root, cfgPath, pageBase, fail) {
    this.root = root; this.base = pageBase; this.fail = fail; var self = this;
    root.classList.add('c3'); root.innerHTML = '';
    if (!document.getElementById('c3-css')) { var st = el('style'); st.id = 'c3-css'; st.textContent = CSS; document.head.appendChild(st); }
    this.audio = new Audio(); this.muted = false; this.musicOn = true;
    try { this.muted = localStorage.getItem(MUTE_KEY) === '1'; this.musicOn = localStorage.getItem(MUS_KEY) !== '0'; } catch (e) {}
    Promise.all([
      fetch(pageBase + cfgPath).then(function (r) { if (!r.ok) throw new Error('cfg'); return r.json(); }),
      fetch(pageBase + 'm09/chimborazo-3d.json').then(function (r) { if (!r.ok) throw new Error('trail'); return r.json(); }),
      fetch(DIR + 'lib/m09/chimborazo-dem.bin').then(function (r) { if (!r.ok) throw new Error('dem'); return r.arrayBuffer(); })
    ]).then(function (res) {
      self.cfg = res[0]; self.T = res[1]; self.dem = new Uint16Array(res[2]);
      self.build();
    }).catch(function (e) { if (window.console) console.error('chimborazo3d', e); if (fail) fail(); });
  }
  var G = Game.prototype;

  G.items = function () { var out = []; this.cfg.bands.forEach(function (b, bi) { b.items.forEach(function (it, ii) { out.push({ b: bi, i: ii, it: it }); }); }); return out; };
  G.key = function () { return 'chimborazo3d:' + (this.cfg.id || 'x'); };
  G.load = function () { try { var s = JSON.parse(localStorage.getItem(this.key()) || 'null'); if (s && typeof s.k === 'number') return s; } catch (e) {} return null; };
  G.save = function () { try { localStorage.setItem(this.key(), JSON.stringify(this.st)); } catch (e) {} };
  G.fresh = function () { return { k: 0, first: 0, passed: false, done: false, reported: false, started: false }; };

  /* heights: the same triangles as the terrain mesh (PlaneGeometry: a=(0,0) b=(0,1) c=(1,1) d=(1,0); faces abd, bcd) */
  G.elevAt = function (x, z) {   // metres above sea level
    var T = this.T, N = T.grid, c = T.cell, half = (N - 1) * c / 2;
    var fx = clamp((x + half) / c, 0, N - 1.0001), fz = clamp((z + half) / c, 0, N - 1.0001);
    var ix = Math.floor(fx), iz = Math.floor(fz), u = fx - ix, v = fz - iz, D = this.dem;
    var ha = D[iz * N + ix], hb = D[(iz + 1) * N + ix], hc = D[(iz + 1) * N + ix + 1], hd = D[iz * N + ix + 1];
    return u + v <= 1 ? ha + (hd - ha) * u + (hb - ha) * v : hc + (hb - hc) * (1 - u) + (hd - hc) * (1 - v);
  };
  G.groundAt = function (x, z) { return (this.elevAt(x, z) - this.T.base) / this.T.scale; };
  G.trailPt = function (p) {
    var tr = this.T.trail, n = tr.length; p = clamp(p, 0, n - 1);
    var i = Math.min(n - 2, Math.floor(p)), f = p - i, a = tr[i], b = tr[i + 1];
    var x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f;
    return new THREE.Vector3(x, this.groundAt(x, z), z);
  };
  G.trailDir = function (p) { var a = this.trailPt(p - 2), b = this.trailPt(p + 2); return Math.atan2(-(b.x - a.x), -(b.z - a.z)); };
  G.stationIdx = function (b) { var keys = ['pres', 'pret', 'imp', 'mix', 'fut', 'cond']; return this.T.stations[keys[b]]; };

  G.build = function () {
    var self = this, c = this.cfg, r = this.root;
    var head = el('div', 'c3-head'); r.appendChild(head);
    var tt = el('div', 'c3-title'); tt.innerHTML = esc(c.title) + '<small>Spanish 2 · Módulo 9 · Lesson 9.03 · Ecuador, 6.263 m</small>'; head.appendChild(tt);
    head.appendChild(el('div', 'sp'));
    var bS = el('button'); bS.type = 'button'; head.appendChild(bS); this.bSound = bS;
    var bM = el('button'); bM.type = 'button'; head.appendChild(bM); this.bMusic = bM;
    var bF = el('button', null, '⛶ Full screen'); bF.type = 'button'; head.appendChild(bF);
    var bR = el('button', null, '↻ Start over'); bR.type = 'button'; head.appendChild(bR);
    var stg = this.stage = el('div', 'c3-stage'); stg.tabIndex = 0; r.appendChild(stg);
    r.appendChild(el('div', 'c3-credit', 'Mountain: the real Chimborazo, from SRTM elevation data (NASA, public domain). Painting: ' + c.credit +
      ' Textures: Poly Haven (CC0). People: Microsoft Rocketbox (MIT). Music and wind: original, generated with ElevenLabs for this course.'));
    var ld = el('div', 'c3-load', 'Loading the mountain…'); stg.appendChild(ld); this.loading = ld;
    this.refreshButtons();
    bS.onclick = function () { self.muted = !self.muted; try { localStorage.setItem(MUTE_KEY, self.muted ? '1' : '0'); } catch (e) {} self.refreshButtons(); self.applyAudio(); };
    bM.onclick = function () { self.musicOn = !self.musicOn; try { localStorage.setItem(MUS_KEY, self.musicOn ? '1' : '0'); } catch (e) {} self.refreshButtons(); self.applyAudio(); };
    bF.onclick = function () { if (document.fullscreenElement) document.exitFullscreen(); else if (stg.requestFullscreen) stg.requestFullscreen(); };
    bR.onclick = function () { self.reset(); };

    // three.js
    var R = this.R = new THREE.WebGLRenderer({ antialias: true });
    this.pr = Math.min(window.devicePixelRatio || 1, 1.6); R.setPixelRatio(this.pr);
    R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.0;
    stg.appendChild(R.domElement); this.cv = R.domElement;
    var S = this.S = new THREE.Scene();
    var cam = this.cam = new THREE.PerspectiveCamera(62, 16 / 9, .1, 9000);
    S.fog = new THREE.Fog('#cfe0f0', 400, 2200);
    this.sun = new THREE.Vector3(.45, .78, -.42).normalize();
    var hemi = new THREE.HemisphereLight(0xe4f0ff, 0x8d7a60, .85); S.add(hemi); S.add(new THREE.AmbientLight(0xffffff, .3));
    var dl = new THREE.DirectionalLight(0xfff6e6, 2.6); dl.position.copy(this.sun).multiplyScalar(100); S.add(dl); S.add(dl.target); this.dl = dl;

    var TL = new THREE.TextureLoader(), tex = function (f, srgb, rep) {
      var t = TL.load(DIR + 'lib/m09/tex/' + f); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = R.capabilities.getMaxAnisotropy ? Math.min(8, R.capabilities.getMaxAnisotropy()) : 1; return t;
    };
    this.texG = tex('grass_diff_1k.jpg', true); this.texR = tex('aerial_rocks_02_diff_1k.jpg', true); this.texS = tex('snow_02_diff_1k.jpg', true);

    this.makeSky(); this.makeTerrain(); this.makeTrail(); this.makeClouds(); this.makeVolcanoes(); this.makePlants(); this.makeVicunas();
    this.makeRefuge(); this.makeStations(); this.makePlaque(); this.makeSummit();

    // Sofía and Martina
    this.cat = new Cat(DIR + 'lib/martina/martina-blender.glb'); S.add(this.cat.root);
    this.loadSofia();

    // HUD
    var alt = this.altEl = el('div', 'c3-alt'); alt.innerHTML = '<small>Altitude</small><b>4.000 m</b>'; stg.appendChild(alt);
    var bands = this.bandsEl = el('div', 'c3-bands'); stg.appendChild(bands);
    this.bandTags = c.bands.map(function (b, i) { var s = el('span', null, b.name + ' · ' + fmtM(self.T.trailAlt[self.stationIdx(i)])); bands.appendChild(s); return s; });
    var keys = el('div', 'c3-keys'); keys.innerHTML = '<kbd>W</kbd><kbd>↑</kbd> climb · <kbd>S</kbd> down · <kbd>A</kbd><kbd>D</kbd> turn · drag to look · <kbd>Shift</kbd> faster'; stg.appendChild(keys);
    this.nearEl = el('div', 'c3-near'); stg.appendChild(this.nearEl);
    this.toastEl = el('div', 'c3-toast'); stg.appendChild(this.toastEl);
    this.panel = el('div', 'c3-panel'); stg.appendChild(this.panel);
    this.paint = el('div', 'c3-paint'); this.paint.style.backgroundImage = 'url("' + c.image + '")'; stg.appendChild(this.paint);

    this.controls();
    this.st = this.load() || this.fresh();
    this.p = 0; this.yaw = 0; this.pitch = 0; this.lastLook = -9; this.keys = {};
    this.placeAtProgress(true);
    this.resize(); var ro = window.ResizeObserver ? new ResizeObserver(function () { self.resize(); }) : null; if (ro) ro.observe(stg); else window.addEventListener('resize', function () { self.resize(); });
    this.clock = new THREE.Clock(); this.t = 0; this.fpsAcc = [0, 0]; this.tuned = false;
    var loop = function () { self.frame(); self.raf = requestAnimationFrame(loop); }; loop();
    this.loading.remove();
    if (/[?&]cbdebug/.test(location.search)) window.__cb3 = this;
    this.startCard();
  };

  G.refreshButtons = function () { this.bSound.textContent = this.muted ? '🔇 Sound off' : '🔈 Sound on'; this.bMusic.textContent = '🎵 Música: ' + (this.musicOn ? 'on' : 'off'); };
  G.applyAudio = function () {
    var self = this;
    if (!this.mus) {   // a random starting point each visit, so students don't always hear the same opening; loops
      var mu = this.mus = new Audio(this.base + 'audio/game/chimborazo/musica.mp3?v=20261211c'); mu.loop = true; mu.volume = .25;
      mu.addEventListener('loadedmetadata', function () { if (isFinite(mu.duration) && mu.duration > 30 && !mu._offset) { mu._offset = true; try { mu.currentTime = Math.random() * (mu.duration - 20); } catch (e) {} } });
    }
    if (!this.wind) { this.wind = new Audio(this.base + 'audio/game/chimborazo/viento.mp3?v=20261211c'); this.wind.loop = true; this.wind.volume = .05; }
    var go = this.st && this.st.started;
    [this.mus, this.wind, this.audio].forEach(function (a) { a.muted = self.muted; });
    if (go && this.musicOn && !this.muted) { var p = this.mus.play(); if (p && p.catch) p.catch(function () {}); } else this.mus.pause();
    if (go && !this.muted) { var q = this.wind.play(); if (q && q.catch) q.catch(function () {}); } else this.wind.pause();
  };
  G.say = function (src, then) {
    var a = this.audio, self = this, done = false;
    function fin() { if (done) return; done = true; self.speaking = false; if (then) then(); }
    this.speaking = true;
    try { a.pause(); a.src = src; a.currentTime = 0; a.muted = this.muted; a.onended = fin; var pr = a.play(); if (pr && pr.catch) pr.catch(function () { setTimeout(fin, 1200); }); } catch (e) { setTimeout(fin, 1200); }
    setTimeout(fin, 9000);
  };

  /* ---------- scenery */
  G.makeSky = function () {
    var g = new THREE.SphereGeometry(8000, 32, 16);
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { uHigh: { value: 0 }, uSun: { value: this.sun } },
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'uniform float uHigh; uniform vec3 uSun; varying vec3 vD; void main(){ float h = clamp(vD.y,-.2,1.);' +
        ' vec3 hor = mix(vec3(.72,.85,.97), vec3(.66,.82,.98), uHigh); vec3 zen = mix(vec3(.16,.42,.86), vec3(.08,.27,.74), uHigh);' +
        ' vec3 c = mix(hor, zen, pow(max(h,0.),.55)); if (h < 0.) c = mix(hor, vec3(.86,.89,.93), clamp(-h*5.,0.,1.));' +
        ' float s = max(dot(vD, uSun), 0.); c += vec3(1.,.97,.88)*(pow(s,900.)*2.2 + pow(s,60.)*.35 + pow(s,8.)*.10);' +
        ' gl_FragColor = vec4(c,1.); }'
    });
    this.sky = new THREE.Mesh(g, this.skyMat); this.S.add(this.sky);
  };

  G.makeTerrain = function () {
    var T = this.T, N = T.grid, cell = T.cell, W = (N - 1) * cell, D = this.dem;
    var geo = new THREE.PlaneGeometry(W, W, N - 1, N - 1); geo.rotateX(-Math.PI / 2);
    var pos = geo.attributes.position;
    for (var i = 0; i < pos.count; i++) pos.setY(i, (D[i] - T.base) / T.scale);
    geo.computeVertexNormals();
    var fogU = this.S.fog;
    this.terrMat = new THREE.ShaderMaterial({
      uniforms: {
        tG: { value: this.texG }, tR: { value: this.texR }, tS: { value: this.texS }, uSun: { value: this.sun },
        fogColor: { value: fogU.color }, fogNear: { value: fogU.near }, fogFar: { value: fogU.far }
      },
      vertexShader: 'varying vec3 vW; varying vec3 vN; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*viewMatrix*w; }',
      fragmentShader: [
        'uniform sampler2D tG, tR, tS; uniform vec3 uSun, fogColor; uniform float fogNear, fogFar; varying vec3 vW; varying vec3 vN;',
        'vec3 tri(sampler2D t, vec3 p, vec3 w, float sc){ return texture2D(t, p.yz*sc).rgb*w.x + texture2D(t, p.xz*sc).rgb*w.y + texture2D(t, p.xy*sc).rgb*w.z; }',
        'void main(){',
        '  vec3 n = normalize(vN); float alt = vW.y*8.0 + 3500.0;',
        '  vec3 w = pow(abs(n), vec3(4.0)); w /= (w.x + w.y + w.z);',
        '  float big = texture2D(tR, vW.xz*.0035).r; float mid = texture2D(tG, vW.xz*.013).g;',
        '  vec3 g = tri(tG, vW, w, .09); g = mix(g, g*vec3(1.28,1.08,.55), .75); g = mix(g, g*vec3(.85,.95,.75), mid);',
        '  vec3 r = tri(tR, vW, w, .07); float lr = dot(r, vec3(.33)); r = mix(vec3(lr), r, .35)*vec3(1.02,.86,.76);',
        '  vec3 r2 = tri(tR, vW, w, .02); float l2 = dot(r2, vec3(.33)); r2 = mix(vec3(l2), r2, .25)*vec3(.80,.74,.72);',
        '  vec3 s = tri(tS, vW, w, .06)*1.06;',
        '  float slope = 1.0 - n.y;',
        '  float toRock = smoothstep(4420.0, 4720.0, alt + (big-.5)*380.0); toRock = max(toRock, smoothstep(.55,.8,slope)*.8);',
        '  float toSnow = smoothstep(4920.0, 5180.0, alt + (big-.5)*420.0) * (1.0 - smoothstep(.62,.86,slope));',
        '  vec3 col = mix(g, mix(r, r2, smoothstep(4800.,5200.,alt)), toRock); col = mix(col, s, toSnow);',
        '  float dif = max(dot(n, uSun), 0.0); vec3 lit = col*(vec3(.34,.40,.52) + vec3(1.08,1.02,.92)*dif*1.25);',
        '  lit = mix(lit, lit*1.12 + vec3(.03,.04,.06), toSnow);',
        '  vec3 V = normalize(cameraPosition - vW); vec3 H = normalize(V + uSun); float sp = pow(max(dot(n, H), 0.), 60.);',
        '  float sparkle = step(.985, fract(sin(dot(floor(vW*6.0), vec3(12.9898,78.233,37.719)))*43758.5453));',
        '  lit += toSnow * (sp*.35 + sparkle*sp*6.0) * vec3(1.0,.98,.92);',
        '  float d = length(vW - cameraPosition); float f = smoothstep(fogNear, fogFar, d); lit = mix(lit, fogColor, f);',
        '  gl_FragColor = vec4(lit, 1.0);',
        '  #include <tonemapping_fragment>',
        '  #include <colorspace_fragment>',
        '}'].join('\n')
    });
    this.terrain = new THREE.Mesh(geo, this.terrMat); this.S.add(this.terrain);
    // a wide low floor under the edges (hidden by fog and clouds)
    var floor = new THREE.Mesh(new THREE.CircleGeometry(9000, 48), new THREE.MeshBasicMaterial({ color: 0x9a9a72 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -30; this.S.add(floor);
  };

  G.makeTrail = function () {
    var tr = this.T.trail, alt = this.T.trailAlt, n = tr.length, w = .85, pos = [], col = [], idx = [];
    for (var i = 0; i < n; i++) {
      var a = tr[Math.max(0, i - 1)], b = tr[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1;
      var nx = -dz / L * w, nz = dx / L * w, x = tr[i][0], z = tr[i][1];
      var y1 = this.groundAt(x + nx, z + nz) + .07, y2 = this.groundAt(x - nx, z - nz) + .07;
      pos.push(x + nx, y1, z + nz, x - nx, y2, z - nz);
      var snow = clamp((alt[i] - 4950) / 250, 0, 1), cc = [.52 + .3 * snow, .42 + .38 * snow, .32 + .5 * snow];
      col.push(cc[0], cc[1], cc[2], cc[0], cc[1], cc[2]);
      if (i < n - 1) { var k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    g.computeVertexNormals();
    var m = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    this.S.add(new THREE.Mesh(g, m));
  };

  G.makeClouds = function () {
    var cv = document.createElement('canvas'); cv.width = cv.height = 512; var c = cv.getContext('2d'), R = rng(41);
    c.clearRect(0, 0, 512, 512);
    for (var i = 0; i < 260; i++) {
      var x = R() * 512, y = R() * 512, r = 20 + R() * 70, g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g;
      for (var ox = -512; ox <= 512; ox += 512) for (var oy = -512; oy <= 512; oy += 512) { c.beginPath(); c.arc(x + ox, y + oy, r, 0, 7); c.fill(); }
    }
    var t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(14, 14); t.colorSpace = THREE.SRGBColorSpace;
    this.cloudY = (4650 - this.T.base) / this.T.scale;
    var mk = function (y, op) {
      var m = new THREE.Mesh(new THREE.PlaneGeometry(12000, 12000), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: op, depthWrite: false, fog: false, side: THREE.DoubleSide }));
      m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = 2; return m;
    };
    this.cloudA = mk(this.cloudY, .95); this.cloudB = mk(this.cloudY - 6, .8); this.S.add(this.cloudA); this.S.add(this.cloudB);
    this.cloudTex = t;
    // high, wispy cirrus: long feathery streaks on two thin layers far overhead, drifting slowly
    var cc = document.createElement('canvas'); cc.width = 1024; cc.height = 1024; var x2 = cc.getContext('2d'), R2 = rng(808);
    x2.clearRect(0, 0, 1024, 1024); x2.lineCap = 'round';
    for (var w = 0; w < 70; w++) {
      var sx = R2() * 1024, sy = R2() * 1024, len = 160 + R2() * 420, ang = -.25 + R2() * .18, curve = (R2() - .5) * 60, thick = 6 + R2() * 18;
      for (var st = 0; st < 26; st++) {
        var u = st / 25, px = sx + Math.cos(ang) * len * u, py = sy + Math.sin(ang) * len * u + Math.sin(u * 3.1) * curve;
        var rr = thick * (1 - Math.abs(u - .45) * 1.3); if (rr < 1) continue;
        for (var ox = -1024; ox <= 1024; ox += 1024) for (var oy = -1024; oy <= 1024; oy += 1024) {
          var gg = x2.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, rr * 2.2); gg.addColorStop(0, 'rgba(255,255,255,.16)'); gg.addColorStop(1, 'rgba(255,255,255,0)');
          x2.fillStyle = gg; x2.beginPath(); x2.ellipse(px + ox, py + oy, rr * 2.6, rr * .7, ang, 0, 7); x2.fill();
        }
      }
      // feathery hooks
      for (var h2 = 0; h2 < 8; h2++) { var hx = sx + Math.cos(ang) * len * R2(), hy = sy + Math.sin(ang) * len * R2(); x2.strokeStyle = 'rgba(255,255,255,.10)'; x2.lineWidth = 2 + R2() * 3; x2.beginPath(); x2.moveTo(hx, hy); x2.quadraticCurveTo(hx + 20, hy - 25, hx + 45 + R2() * 30, hy - 30 - R2() * 30); x2.stroke(); }
    }
    var ct = new THREE.CanvasTexture(cc); ct.wrapS = ct.wrapT = THREE.RepeatWrapping; ct.colorSpace = THREE.SRGBColorSpace; ct.repeat.set(3, 3);
    var ct2 = ct.clone(); ct2.needsUpdate = true; ct2.repeat.set(5, 5); ct2.rotation = .7;
    var mkC = function (tex, y, op) { var m = new THREE.Mesh(new THREE.PlaneGeometry(16000, 16000), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: op, depthWrite: false, fog: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = 1; return m; };
    this.cirrusA = mkC(ct, 900, .9); this.cirrusB = mkC(ct2, 1250, .6); this.S.add(this.cirrusA); this.S.add(this.cirrusB);
    this.cirrusTex = [ct, ct2];
  };

  G.makeVolcanoes = function () {
    var self = this, R = rng(77);
    // name, bearing (deg from north), distance placed (units), height above the clouds (units), base radius
    [['Carihuairazo', 28, 1500, 95, 260], ['Cotopaxi', 12, 3600, 120, 300], ['Tungurahua', 103, 3200, 85, 230], ['El Altar', 118, 3400, 95, 320]].forEach(function (v) {
      var prof = [], steps = 14;
      for (var i = 0; i <= steps; i++) { var u = i / steps; prof.push(new THREE.Vector2(Math.max(.5, v[4] * Math.pow(1 - u, 1.25) * (v[0] === 'Cotopaxi' ? 1 : .95 + R() * .1)), u * (v[3] + 40))); }
      var g = new THREE.LatheGeometry(prof, 28), pos = g.attributes.position, cols = [];
      for (var k = 0; k < pos.count; k++) {
        var y = pos.getY(k), a = Math.atan2(pos.getZ(k), pos.getX(k)); pos.setY(k, y + Math.sin(a * 5 + v[1]) * 1.5 * (y / (v[3] + 40)));
        var snow = y > (v[3] + 40) * (v[0] === 'Tungurahua' ? .8 : .62) + Math.sin(a * 7) * 4;
        if (snow) cols.push(.95, .97, 1); else cols.push(.42, .44, .5);
      }
      g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.computeVertexNormals();
      var m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, fog: false }));
      var br = v[1] * Math.PI / 180; m.position.set(Math.sin(br) * v[2], self.cloudY - 40, -Math.cos(br) * v[2]);
      self.S.add(m);
    });
  };

  G.makePlants = function () {
    var self = this, tr = this.T.trail, alt = this.T.trailAlt, R = rng(9);
    // pajonal: tussocks of straw-coloured grass (a cluster of thin cones)
    // a tussock: 14 thin blades fanning out from one base, straw-gold at the tips
    var bp = [], bc = [], BR = rng(3);
    for (var bl = 0; bl < 14; bl++) {
      var ang = bl / 14 * 6.283 + BR() * .4, lean = .25 + BR() * .45, h = .55 + BR() * .45, wv = .045;
      var tx = Math.cos(ang) * lean * h, tz = Math.sin(ang) * lean * h, px2 = -Math.sin(ang) * wv, pz2 = Math.cos(ang) * wv;
      bp.push(px2, 0, pz2, -px2, 0, -pz2, tx, h, tz);
      bc.push(.48, .44, .24, .48, .44, .24, .93, .82, .52);
    }
    var tuft = new THREE.BufferGeometry(); tuft.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); tuft.setAttribute('color', new THREE.Float32BufferAttribute(bc, 3)); tuft.computeVertexNormals();
    var tm = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    var NT = 2600, im = new THREE.InstancedMesh(tuft, tm, NT), M = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), e = new THREE.Euler();
    var cnt = 0;
    for (var i = 0; i < NT * 3 && cnt < NT; i++) {
      var k = Math.floor(R() * tr.length); if (alt[k] > 4560 - R() * 120) continue;
      var off = (R() - .5) * 2 * (2 + R() * 70); if (Math.abs(off) < 1.6) continue;
      var a = tr[Math.max(0, k - 1)], b = tr[Math.min(tr.length - 1, k + 1)], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1;
      var x = tr[k][0] - dz / L * off + (R() - .5) * 3, z = tr[k][1] + dx / L * off + (R() - .5) * 3;
      for (var j = 0; j < 3 && cnt < NT; j++) {
        var jx = x + (R() - .5) * .9, jz = z + (R() - .5) * .9;
        p.set(jx, self.groundAt(jx, jz) - .03, jz); e.set((R() - .5) * .15, R() * 6, (R() - .5) * .15); q.setFromEuler(e);
        var sc = .7 + R() * .8; s.set(sc, sc * (.8 + R() * .6), sc); M.compose(p, q, s); im.setMatrixAt(cnt++, M);
      }
    }
    im.count = cnt; this.S.add(im); this.tufts = im;
    // chuquiragua (the "flower of the Andean explorer"): small dark-green bushes with orange tips
    var bush = new THREE.IcosahedronGeometry(.35, 0), bm = new THREE.MeshLambertMaterial({ color: 0x3f5a2e });
    var fl = new THREE.SphereGeometry(.09, 6, 4), fm = new THREE.MeshLambertMaterial({ color: 0xf08a24, emissive: 0x3a1600 });
    var NB = 220, ib = new THREE.InstancedMesh(bush, bm, NB), iF = new THREE.InstancedMesh(fl, fm, NB * 3), cb = 0, cf = 0;
    for (var t = 0; t < NB * 4 && cb < NB; t++) {
      var k2 = Math.floor(R() * tr.length); if (alt[k2] > 4450 || alt[k2] < 4000) continue;
      var off2 = (R() < .5 ? -1 : 1) * (2.2 + R() * 25), a2 = tr[Math.max(0, k2 - 1)], b2 = tr[Math.min(tr.length - 1, k2 + 1)], dx2 = b2[0] - a2[0], dz2 = b2[1] - a2[1], L2 = Math.hypot(dx2, dz2) || 1;
      var x2 = tr[k2][0] - dz2 / L2 * off2, z2 = tr[k2][1] + dx2 / L2 * off2, y2 = self.groundAt(x2, z2);
      p.set(x2, y2 + .2, z2); q.identity(); var bs = .8 + R() * .6; s.set(bs, bs * .8, bs); M.compose(p, q, s); ib.setMatrixAt(cb++, M);
      for (var f = 0; f < 3; f++) { p.set(x2 + (R() - .5) * .5 * bs, y2 + .42 * bs, z2 + (R() - .5) * .5 * bs); s.set(1, 1, 1); M.compose(p, q, s); iF.setMatrixAt(cf++, M); }
    }
    ib.count = cb; iF.count = cf; this.S.add(ib); this.S.add(iF);
    // boulders on the scree (arenal) and below the snow
    var rk = new THREE.IcosahedronGeometry(1, 0), rm = new THREE.MeshLambertMaterial({ color: 0x9a8f88 });
    var NR = 520, ir = new THREE.InstancedMesh(rk, rm, NR), cr = 0;
    for (var u = 0; u < NR * 4 && cr < NR; u++) {
      var k3 = Math.floor(R() * tr.length); if (alt[k3] < 4500 || alt[k3] > 5300) continue;
      var off3 = (R() < .5 ? -1 : 1) * (1.8 + R() * 40), a3 = tr[Math.max(0, k3 - 1)], b3 = tr[Math.min(tr.length - 1, k3 + 1)], dx3 = b3[0] - a3[0], dz3 = b3[1] - a3[1], L3 = Math.hypot(dx3, dz3) || 1;
      var x3 = tr[k3][0] - dz3 / L3 * off3, z3 = tr[k3][1] + dx3 / L3 * off3;
      p.set(x3, self.groundAt(x3, z3) + .1, z3); e.set(R() * 3, R() * 3, R() * 3); q.setFromEuler(e); var rs = .25 + Math.pow(R(), 2) * 1.6; s.set(rs, rs * (.5 + R() * .5), rs * (.7 + R() * .5));
      M.compose(p, q, s); ir.setMatrixAt(cr++, M);
    }
    ir.count = cr; this.S.add(ir);
  };

  G.makeVicunas = function () {
    // vicuñas of the Chimborazo reserve: slender tan bodies with white bellies, long necks, grazing in a small herd
    var self = this, R = rng(5), tr = this.T.trail, k0 = Math.round(this.T.stations.pres + (this.T.stations.pret - this.T.stations.pres) * .45);
    var tan = new THREE.MeshLambertMaterial({ color: 0xb9874c }), wht = new THREE.MeshLambertMaterial({ color: 0xf1ead8 }), drk = new THREE.MeshLambertMaterial({ color: 0x3a2a1c });
    this.vicunas = [];
    for (var i = 0; i < 7; i++) {
      var g = new THREE.Group();
      var body = new THREE.Mesh(new THREE.CapsuleGeometry(.22, .62, 4, 10), tan); body.rotation.z = Math.PI / 2; body.position.y = .82; g.add(body);
      var belly = new THREE.Mesh(new THREE.CapsuleGeometry(.17, .5, 4, 8), wht); belly.rotation.z = Math.PI / 2; belly.position.y = .72; g.add(belly);
      var neckG = new THREE.Group(); neckG.position.set(.42, .92, 0); g.add(neckG);
      var neck = new THREE.Mesh(new THREE.CylinderGeometry(.07, .1, .62, 8), tan); neck.position.set(.08, .3, 0); neck.rotation.z = -.25; neckG.add(neck);
      var head = new THREE.Mesh(new THREE.CapsuleGeometry(.08, .16, 4, 8), tan); head.rotation.z = Math.PI / 2 - .3; head.position.set(.22, .62, 0); neckG.add(head);
      var ear1 = new THREE.Mesh(new THREE.ConeGeometry(.03, .1, 5), tan); ear1.position.set(.15, .74, .05); neckG.add(ear1);
      var ear2 = ear1.clone(); ear2.position.z = -.05; neckG.add(ear2);
      [[.28, .09], [.28, -.09], [-.3, .09], [-.3, -.09]].forEach(function (l) { var leg = new THREE.Mesh(new THREE.CylinderGeometry(.035, .03, .7, 6), tan); leg.position.set(l[0], .36, l[1]); g.add(leg);
        var hoof = new THREE.Mesh(new THREE.CylinderGeometry(.035, .04, .05, 6), drk); hoof.position.set(l[0], .02, l[1]); g.add(hoof); });
      var k = k0 + Math.round((R() - .5) * 30), side = (i % 2 ? 1 : -1), off = side * (9 + R() * 16);
      var a = tr[k - 1], b = tr[k + 1], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1;
      var x = tr[k][0] - dz / L * off + (R() - .5) * 6, z = tr[k][1] + dx / L * off + (R() - .5) * 6;
      var vr = R() * 6.28; g.position.set(x, this.footprint(x, z, vr, .7, .3)[0], z); g.rotation.y = vr; g.scale.setScalar(.95 + R() * .2);
      this.S.add(g); this.vicunas.push({ g: g, neck: neckG, ph: R() * 6.28 });
    }
  };

  // ground heights under a rectangle (w x d) turned by rot: min and max over a grid of samples
  G.footprint = function (x, z, rot, w, d) {
    var c = Math.cos(rot), sn = Math.sin(rot), lo = 1e9, hi = -1e9;
    for (var i = -2; i <= 2; i++) for (var j = -2; j <= 2; j++) {
      var lx = i / 2 * w / 2, lz = j / 2 * d / 2, gx = x + lx * c + lz * sn, gz = z - lx * sn + lz * c, h = this.groundAt(gx, gz);
      if (h < lo) lo = h; if (h > hi) hi = h;
    }
    return [lo, hi];
  };
  G.hut = function (x, z, rot) {
    var g = new THREE.Group(), f = this.footprint(x, z, rot, 6.4, 4.6), lo = f[0], hi = f[1];
    var stone = new THREE.MeshLambertMaterial({ color: 0xb4aca2 }), base = new THREE.MeshLambertMaterial({ color: 0x8e867d }), roof = new THREE.MeshLambertMaterial({ color: 0xa33a2c }), wood = new THREE.MeshLambertMaterial({ color: 0x5a3a22 });
    // a stone plinth from below the lowest ground point up to the floor, so no corner hangs over the slope
    var ph = hi - lo + 1.2, plinth = new THREE.Mesh(new THREE.BoxGeometry(6.2, ph, 4.3), base); plinth.position.y = -ph / 2 + .25; g.add(plinth);
    var w = new THREE.Mesh(new THREE.BoxGeometry(5.5, 2.4, 3.6), stone); w.position.y = 1.2 + .25; g.add(w);
    var shape = new THREE.Shape(); shape.moveTo(-3, 0); shape.lineTo(3, 0); shape.lineTo(0, 1.5); shape.lineTo(-3, 0);
    var rf = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 4.2, bevelEnabled: false }), roof); rf.position.set(0, 2.65, -2.1); g.add(rf);
    var door = new THREE.Mesh(new THREE.BoxGeometry(.9, 1.7, .1), wood); door.position.set(0, 1.1, 1.81); g.add(door);
    for (var i = -1; i <= 1; i += 2) { var win = new THREE.Mesh(new THREE.BoxGeometry(.7, .6, .1), new THREE.MeshLambertMaterial({ color: 0x2b3440 })); win.position.set(i * 1.7, 1.75, 1.81); g.add(win); }
    g.position.set(x, hi, z); g.rotation.y = rot; this.S.add(g); return g;
  };
  G.makeRefuge = function () {
    var tr = this.T.trail, alt = this.T.trailAlt, self = this;
    this.refuges = [];
    [[4850, 'Refugio Carrel · 4.850 m'], [5000, 'Refugio Whymper · 5.000 m']].forEach(function (r, j) {
      var k = 0; while (k < alt.length - 1 && alt[k] < r[0]) k++;
      var best = null;
      for (var dk = -12; dk <= 12; dk += 3) for (var side = -1; side <= 1; side += 2) for (var off = 7; off <= 18; off += 2.5) {
        var kk = clamp(k + dk, 2, tr.length - 3), a = tr[kk - 2], b = tr[kk + 2], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1;
        var x = tr[kk][0] - dz / L * off * side, z = tr[kk][1] + dx / L * off * side, rot = Math.atan2(dx, dz), f = self.footprint(x, z, rot, 6.4, 4.6), sc = f[1] - f[0] + Math.abs(dk) * .02;
        if (!best || sc < best.sc) best = { sc: sc, x: x, z: z, rot: rot, k: kk };
      }
      self.hut(best.x, best.z, best.rot); self.refuges.push({ k: best.k, name: r[1], drop: best.sc });
    });
  };

  G.cairn = function (x, z, flagCol) {
    var g = new THREE.Group(), y = this.footprint(x, z, 0, 1.2, 1.2)[0], m = new THREE.MeshLambertMaterial({ color: 0x77706a }), R = rng(Math.round(x * 13 + z * 7));
    var h = 0; for (var i = 0; i < 5; i++) { var s = .55 - i * .08; var st = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), m); st.scale.y = .6; st.rotation.y = R() * 3; st.position.y = h + s * .5; h += s * .9; g.add(st); }
    var pole = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 2.2, 6), new THREE.MeshLambertMaterial({ color: 0x5a3a22 })); pole.position.y = h + 1; g.add(pole);
    var fl = new THREE.Mesh(new THREE.PlaneGeometry(.8, .5), new THREE.MeshLambertMaterial({ color: flagCol, side: THREE.DoubleSide })); fl.position.set(.42, h + 1.85, 0); g.add(fl);
    g.position.set(x, y - .1, z); this.S.add(g); return { g: g, flag: fl };
  };
  G.makeStations = function () {
    var self = this, tr = this.T.trail;
    var cols = [0xc0392b, 0xe67e22, 0xf1c40f, 0x27ae60, 0x2980b9, 0x8e44ad];
    this.stations = []; this.gates = [];
    this.cfg.bands.forEach(function (b, i) {
      var k = self.stationIdx(i), a = tr[k - 2], bb = tr[k + 2], dx = bb[0] - a[0], dz = bb[1] - a[1], L = Math.hypot(dx, dz) || 1;
      var side = i % 2 ? 1 : -1, cx = tr[k][0] - dz / L * 2.6 * side, cz = tr[k][1] + dx / L * 2.6 * side;
      var c = self.cairn(cx, cz, cols[i]);
      var sx = tr[k][0] - dz / L * 1.6 * -side + dx / L * 1.2, sz = tr[k][1] + dx / L * 1.6 * -side + dz / L * 1.2;
      self.stations.push({ k: k, cairn: c, sofia: new THREE.Vector3(sx, self.groundAt(sx, sz), sz) });
      // the gate just above the station: two posts, a red rope, and a bank of mist
      var gk = k + 4, ga = tr[gk - 1], gb = tr[gk + 1], gdx = gb[0] - ga[0], gdz = gb[1] - ga[1], gl = Math.hypot(gdx, gdz) || 1, nx = -gdz / gl, nz = gdx / gl;
      var grp = new THREE.Group(), wood = new THREE.MeshLambertMaterial({ color: 0x5a3a22 }), ends = [];
      [-1.6, 1.6].forEach(function (o) { var x = tr[gk][0] + nx * o, z = tr[gk][1] + nz * o, y = self.groundAt(x, z); var post = new THREE.Mesh(new THREE.CylinderGeometry(.07, .08, 1.3, 6), wood); post.position.set(x, y + .65, z); grp.add(post); ends.push(new THREE.Vector3(x, y + 1.05, z)); });
      var mid = ends[0].clone().lerp(ends[1], .5); mid.y -= .18;
      var curve = new THREE.QuadraticBezierCurve3(ends[0], mid, ends[1]);
      var rope = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, .035, 5, false), new THREE.MeshLambertMaterial({ color: 0xb3261e })); grp.add(rope);
      var mist = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), new THREE.MeshBasicMaterial({ map: self.cloudTex, transparent: true, opacity: .85, depthWrite: false, color: 0xf4f6f8 }));
      var mp = self.trailPt(gk + 3); mist.position.set(mp.x, mp.y + 3, mp.z); mist.rotation.y = Math.atan2(gdx, gdz); grp.add(mist);
      self.S.add(grp); self.gates.push({ k: gk, grp: grp, rope: rope, mist: mist, open: 0 });
    });
  };
  G.makePlaque = function () {
    var k = this.T.stations.plaque, tr = this.T.trail, a = tr[k - 2], b = tr[k + 2], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1;
    var x = tr[k][0] - dz / L * 2.2, z = tr[k][1] + dx / L * 2.2, y = this.footprint(x, z, Math.atan2(dx, dz) + Math.PI / 2, 1.4, .6)[0] - .05, g = new THREE.Group();
    var stone = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.6, .35), new THREE.MeshLambertMaterial({ color: 0x9a938b })); stone.position.y = .2; g.add(stone);
    var cv = document.createElement('canvas'); cv.width = 512; cv.height = 320; var c = cv.getContext('2d');
    var gr = c.createLinearGradient(0, 0, 512, 320); gr.addColorStop(0, '#d9b45a'); gr.addColorStop(1, '#a9822f'); c.fillStyle = gr; c.fillRect(0, 0, 512, 320);
    c.strokeStyle = '#6b4f1a'; c.lineWidth = 10; c.strokeRect(12, 12, 488, 296); c.fillStyle = '#4a3410'; c.textAlign = 'center';
    c.font = 'bold 44px Georgia'; c.fillText('Humboldt · Bonpland', 256, 92); c.fillText('Montúfar', 256, 146);
    c.font = 'bold 70px Georgia'; c.fillText('1802', 256, 228); c.font = 'bold 34px Georgia'; c.fillText('5.875 m', 256, 282);
    var pt = new THREE.CanvasTexture(cv); pt.colorSpace = THREE.SRGBColorSpace;
    var plate = new THREE.Mesh(new THREE.PlaneGeometry(.95, .6), new THREE.MeshLambertMaterial({ map: pt })); plate.position.set(0, .6, .18); g.add(plate);
    var pole = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 2.4, 6), new THREE.MeshLambertMaterial({ color: 0x5a3a22 })); pole.position.set(.75, 1.2, 0); g.add(pole);
    var fl = new THREE.Mesh(new THREE.PlaneGeometry(.9, .55), new THREE.MeshLambertMaterial({ color: 0x8c2f39, side: THREE.DoubleSide })); fl.position.set(1.2, 2.1, 0); g.add(fl);
    g.position.set(x, y, z); g.rotation.y = Math.atan2(dx, dz) + Math.PI / 2; this.S.add(g); this.plaque = g; this.plaqueFlag = fl;
  };
  G.makeSummit = function () {   // the flag of Ecuador (2:1, yellow-blue-red 2:1:1, coat of arms; public domain), waving
    var p = this.trailPt(this.T.trail.length - 1), g = new THREE.Group();
    var pole = new THREE.Mesh(new THREE.CylinderGeometry(.045, .055, 4.2, 10), new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: .45, metalness: .5 })); pole.position.y = 2.1; g.add(pole);
    var knob = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 8), new THREE.MeshStandardMaterial({ color: 0xc9a24a, roughness: .4, metalness: .6 })); knob.position.y = 4.25; g.add(knob);
    var tex = new THREE.TextureLoader().load(DIR + 'lib/m09/tex/flag-ecuador.png'); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    var geo = new THREE.PlaneGeometry(2.4, 1.2, 32, 12); geo.translate(1.2, 0, 0);
    var cloth = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: .62, side: THREE.DoubleSide, fog: false, toneMapped: false }));
    cloth.position.set(.05, 3.45, 0); g.add(cloth);
    this.flagCloth = cloth; this.flagRest = geo.attributes.position.array.slice();
    var x = p.x + 6, z = p.z + 4; g.position.set(x, this.footprint(x, z, 0, .4, .4)[0] - .1, z); g.rotation.y = -.6; this.S.add(g); this.summitFlag = g;
  };


  /* ---------- Sofía: Rocketbox Female_Adult_07 (m06-carmen.glb) dressed as a young woman from the Chimborazo highlands:
     black anaco skirt, red shawl, no hat */
  G.loadSofia = function () {
    var self = this;
    new THREE.GLTFLoader().load(DIR + 'lib/people/m06-carmen.glb', function (g) {
      var m = g.scene; m.traverse(function (x) {
        if (!x.isMesh) return; x.frustumCulled = false;
        var mats = Array.isArray(x.material) ? x.material : [x.material];
        mats.forEach(function (mt) {
          mt.metalness = 0; mt.side = THREE.DoubleSide; mt.transparent = false; mt.depthWrite = true;
          var n = (mt.name || '').toLowerCase();
          if (n === 'skirt') { mt.map = null; mt.color.set(0x1b1b24); mt.roughness = .95; }
          else if (n === 'shawl') { mt.map = null; mt.color.set(0xb0182d); mt.roughness = .95; }
          else if (n === 'hat') { x.visible = false; }
          else if (/body/.test(n)) { mt.color.set(0xffffff); }
          mt.needsUpdate = true;
        });
      });
      var holder = self.sofia = new THREE.Group(); holder.add(m); self.S.add(holder);
      var hit = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, 1.8, 8), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = .9; hit.userData.hit = { kind: 'sofia' }; holder.add(hit); self.sofiaHit = hit;
      self.sMixer = new THREE.AnimationMixer(m); self.sActs = {};
      g.animations.forEach(function (c) { self.sActs[c.name] = self.sMixer.clipAction(c); });
      if (self.sActs.idle) self.sActs.idle.play(); self.sCur = 'idle';
      self.sofiaMats = []; m.traverse(function (x) { if (x.isMesh) (Array.isArray(x.material) ? x.material : [x.material]).forEach(function (mt) { self.sofiaMats.push(mt); }); });
      self.placeSofia(true);
      // 2026-12-11 (David): no hat; the model's own hat stays hidden
    });
  };
  G.sofiaClip = function (name) {
    if (!this.sActs || !this.sActs[name] || this.sCur === name) return;
    var a = this.sActs[name], p = this.sActs[this.sCur]; a.reset().play(); if (p) p.crossFadeTo(a, .4, false); this.sCur = name;
  };
  G.curBand = function () { var all = this.items(); return this.st.k >= all.length ? this.cfg.bands.length : all[this.st.k].b; };
  G.placeSofia = function (instant) {
    if (!this.sofia) return;
    var b = Math.min(this.curBand(), this.stations.length - 1), s = this.stations[b];
    var target = s.sofia;
    if (this.st.done || this.curBand() >= this.stations.length) {   // at the summit: beside you, not on top of you
      var n = this.T.trail.length, e = this.trailPt(n - 1), q = this.trailPt(n - 6), dx = e.x - q.x, dz = e.z - q.z, L = Math.hypot(dx, dz) || 1;
      var sx = e.x - dz / L * 3 + dx / L * 1.5, sz = e.z + dx / L * 3 + dz / L * 1.5; target = new THREE.Vector3(sx, 0, sz);
    }
    this.sofia.position.copy(target);
    this.sofia.position.y = this.groundAt(target.x, target.z);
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
      if (!down) return; var dx = e.clientX - down.x, dy = e.clientY - down.y; down.m += Math.abs(dx) + Math.abs(dy); down.x = e.clientX; down.y = e.clientY;
      self.yaw -= dx * .0045; self.pitch = clamp(self.pitch - dy * .0035, -.9, .8); self.lastLook = self.t;
    });
    cv.addEventListener('pointerup', function (e) {
      var wasClick = down && down.m < 6; down = null; if (!wasClick) return;
      var b = cv.getBoundingClientRect(), ndc = new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1);
      var ray = new THREE.Raycaster(); ray.setFromCamera(ndc, self.cam);
      var targets = []; if (self.sofiaHit) targets.push(self.sofiaHit); self.cat.meshes.forEach(function (m) { targets.push(m); });
      var hit = ray.intersectObjects(targets, false)[0];
      if (!hit) return;
      if (hit.object.userData.hit.kind === 'cat') { self.cat.party = self.t; return; }
      if (hit.object.userData.hit.kind === 'sofia') { var b2 = self.curBand(); if (b2 < self.cfg.bands.length && Math.abs(self.p - self.stations[b2].k) < 14) self.openStation(); }
    });
  };
  G.resize = function () {
    var b = this.stage.getBoundingClientRect(); if (!b.width) return;
    this.R.setSize(b.width, b.height, false); this.cam.aspect = b.width / b.height; this.cam.updateProjectionMatrix();
  };

  /* ---------- progress */
  G.maxP = function () {
    var b = this.curBand(); if (b >= this.cfg.bands.length) return this.T.trail.length - 1;
    return this.stations[b].k + 1.5;
  };
  G.placeAtProgress = function (instant) {
    var b = this.curBand();
    this.p = b >= this.cfg.bands.length ? this.T.trail.length - 3 : Math.max(0, this.stations[b].k - (this.st.k === 0 && !this.st.started ? this.stations[0].k : 10));
    this.yaw = this.trailDir(this.p); this.pitch = .05;
    this.passedPlaque = !!this.st.passed || this.st.done || this.p > this.T.stations.plaque;
    this.gates.forEach(function (g, i) { var open = i < b; g.open = open ? 1 : 0; g.rope.visible = !open; g.mist.visible = !open; });
    this.bandTags.forEach(function (t, i) { t.classList.toggle('done', i < b); t.classList.toggle('on', i === b); });
    var cp = this.trailPt(Math.max(0, this.p - 2.5)); this.cat.root.position.copy(cp);
    this.placeSofia(instant);
    this.cat.dance = this.st.done ? this.t || 1 : 0; if (this.st.done) this.placeDancer();
  };
  G.placeDancer = function () {   // Martina dances a few steps in front of you at the summit
    var cp = this.trailPt(this.p), x = cp.x - Math.sin(this.yaw) * 3.2, z = cp.z - Math.cos(this.yaw) * 3.2;
    this.cat.root.position.set(x, this.groundAt(x, z), z);
  };
  G.catTarget = function () { return this.trailPt(Math.max(0, this.p - 2.6)); };

  G.startCard = function () {
    var self = this, c = this.cfg, card = el('div', 'c3-card'), inn = el('div', 'in'); card.appendChild(inn);
    var img = el('img'); img.src = c.image; img.alt = 'Weitsch, Humboldt and Bonpland at the foot of Chimborazo (1806)'; inn.appendChild(img);
    var tx = el('div'); inn.appendChild(tx);
    var resumed = this.st.k > 0 || this.st.done;
    tx.innerHTML = '<h3>' + esc(c.title) + '</h3><p>In 1802 Alexander von Humboldt, Aimé Bonpland and Carlos Montúfar climbed Chimborazo, the highest mountain in Ecuador. ' +
      'Weitsch painted them at its foot. Now <b>you</b> climb it, with <b>Sofía</b>, 17, from Riobamba.</p><ul>' +
      '<li><b>Walk up the trail</b>: <b>W</b> or <b>↑</b> climbs, <b>S</b> goes down, <b>A D</b> or drag the mouse to look around.</li>' +
      '<li>At each of the <b>six stations</b> (one tense each), Sofía tells you three sentences with one verb missing. <b>Choose the right form</b> and the rope drops: the next stretch of trail opens.</li>' +
      '<li>Stuck? Open the <b>📖 forms table</b>. After a second wrong answer it opens by itself.</li>' +
      '<li>Near the top you pass the point where Humboldt and his friends turned back. Can you reach the summit, 6.263 m?</li></ul>';
    var go = el('button', 'c3-btn main', resumed ? (this.st.done ? '🏔 Back to the summit' : '▶ Keep climbing') : '▶ Walk into the painting'); go.type = 'button'; tx.appendChild(go);
    this.stage.appendChild(card); this.cardOn = true;
    go.onclick = function () {
      card.remove(); self.cardOn = false; self.st.started = true; self.save(); self.applyAudio(); self.stage.focus({ preventScroll: true });
      self.paint.classList.add('go'); setTimeout(function () { self.paint.style.display = 'none'; }, 2700);
      if (!resumed) { self.say(self.base + c.intro.audio.replace(/^\.\.\//, ''), null); self.sofiaClip('talk'); setTimeout(function () { self.sofiaClip('idle'); }, 3500); self.toast('Sofía: ' + c.intro.text, 5200, c.intro.en); }
    };
  };

  G.toast = function (txt, ms, en) { var t = this.toastEl; t.textContent = txt; if (en) t.appendChild(el('small', null, en)); t.style.display = 'block'; clearTimeout(this._tt); this._tt = setTimeout(function () { t.style.display = 'none'; }, ms || 2600); };

  G.openStation = function () {
    if (this.panelOpen || this.st.done) return;
    var all = this.items(); if (this.st.k >= all.length) return;
    this.panelOpen = true; this.panel.classList.add('on'); this.ask();
    if (this.sofia) {   // turn to face Sofía, keeping her left of the question panel
      var cp = this.trailPt(this.p), sp = this.sofia.position;
      this.faceYaw = Math.atan2(-(sp.x - cp.x), -(sp.z - cp.z)) - .38; this.facePitch = -.1;
    }
  };
  G.closePanel = function () { this.panelOpen = false; this.panel.classList.remove('on'); this.panel.innerHTML = ''; };

  G.ask = function () {
    var c = this.cfg, all = this.items(), x = all[this.st.k], band = c.bands[x.b], it = x.it, self = this, p = this.panel, tries = 0;
    p.innerHTML = '';
    p.appendChild(el('div', 'c3-kick', 'Station ' + (x.b + 1) + ' of ' + c.bands.length + ' · ' + fmtM(this.T.trailAlt[this.stationIdx(x.b)])));
    p.appendChild(el('div', 'c3-h', band.name));
    p.appendChild(el('div', 'c3-tip', band.tip));
    p.appendChild(el('div', 'c3-who', 'Sofía'));
    var s = el('div', 'c3-s'); s.lang = 'es'; var parts = it.s.split('___');
    s.appendChild(document.createTextNode(parts[0])); var gap = el('span', 'c3-gap', '?'); s.appendChild(gap); s.appendChild(document.createTextNode(parts[1] || '')); p.appendChild(s);
    if (it.en) p.appendChild(el('div', 'c3-en', it.en));
    var opts = el('div', 'c3-opts'); p.appendChild(opts);
    var fb = el('div', 'c3-fb'); fb.setAttribute('aria-live', 'polite'); p.appendChild(fb);
    var forms = null;
    if (it.forms) {
      var fbtn = el('button', 'c3-formsbtn'); fbtn.type = 'button'; fbtn.textContent = c.ui.forms.replace('{tense}', it.forms.tense || '').replace('  ', ' ') + ' ' + it.forms.verb; p.appendChild(fbtn);
      forms = el('div', 'c3-forms'); forms.appendChild(el('h4', null, it.forms.title));
      var tb = el('table'); it.forms.rows.forEach(function (row) { var tr = el('tr'), a = el('td', null, row[0]), b2 = el('td'); b2.innerHTML = row[1]; tr.appendChild(a); tr.appendChild(b2); tb.appendChild(tr); });
      forms.appendChild(tb); forms.appendChild(el('p', null, it.forms.note)); p.appendChild(forms);
      fbtn.addEventListener('click', function () { forms.classList.toggle('show'); });
    }
    it.options.forEach(function (o) {
      var b = el('button', null, o); b.type = 'button'; b.lang = 'es'; opts.appendChild(b);
      b.addEventListener('click', function () {
        if (b.classList.contains('no') || opts.dataset.done) return;
        if (o === it.answer) {
          opts.dataset.done = '1'; b.classList.add('yes'); gap.textContent = o;
          if (tries === 0) self.st.first++;
          fb.textContent = c.ui.right + ' “' + it.full + '”';
          self.st.k++; self.save(); self.sofiaClip('talk');
          self.say(self.base + it.audio.replace(/^\.\.\//, ''), function () { self.sofiaClip('idle'); setTimeout(function () { self.afterRight(x); }, 450); });
        } else {
          b.classList.add('no'); tries++;
          fb.textContent = tries >= 2 ? (c.ui.hint + ' ' + band.tip) : c.ui.wrong;
          if (tries >= 2 && forms) forms.classList.add('show');
          if (tries >= 2) self.cat.party = self.t;
        }
      });
    });
    p.appendChild(el('div', 'c3-prog', 'Sentence ' + (x.i + 1) + ' of ' + band.items.length + ' at this station · step ' + (this.st.k + 1) + ' of ' + all.length));
  };

  G.afterRight = function (prev) {
    var all = this.items(), self = this, c = this.cfg;
    if (this.st.k < all.length && all[this.st.k].b === prev.b) { this.ask(); return; }
    // a station is complete: celebrate, open the gate, Sofía goes ahead
    this.closePanel();
    this.cat.party = this.t; try { document.dispatchEvent(new CustomEvent('martina:celebrate')); } catch (e) {}
    var gate = this.gates[prev.b]; gate.opening = this.t;
    this.bandTags.forEach(function (t, i) { t.classList.toggle('done', i <= prev.b); t.classList.toggle('on', i === prev.b + 1); });
    if (this.st.k >= all.length) { this.toast(c.ui.bandDone.replace('On to the next one.', 'Now climb to the summit!'), 3200); this.sofiaAhead = this.t; return; }
    this.toast(c.ui.bandDone + ' (' + c.bands[prev.b + 1].name + ', ' + fmtM(this.T.trailAlt[this.stationIdx(prev.b + 1)]) + ')', 3000);
    this.sofiaAhead = this.t;
  };

  G.finish = function () {
    if (this.st.done) return;
    var c = this.cfg, self = this, n = this.items().length;
    this.st.done = true; this.save();
    this.placeDancer(); this.cat.dance = this.t; try { document.dispatchEvent(new CustomEvent('martina:celebrate')); } catch (e) {}
    this.say(this.base + c.summit.audio.replace(/^\.\.\//, ''));
    this.toast('🏔 ' + c.summit.text, 6200, c.summit.en);
    if (!this.st.reported) { this.st.reported = true; this.save(); try { window.dispatchEvent(new CustomEvent('mw-game', { detail: { name: c.title, done: true, summary: 'Climbed Chimborazo to the summit (6.263 m): ' + this.st.first + ' of ' + n + ' verb forms right on the first try' } })); } catch (e) {} }
    var p = this.panel; p.innerHTML = ''; this.panelOpen = true; p.classList.add('on');
    p.appendChild(el('div', 'c3-kick', '6.263 m · ¡La cumbre!'));
    p.appendChild(el('div', 'c3-h', '¡La cumbre del Chimborazo!'));
    p.appendChild(el('p', null, c.ui.done));
    p.appendChild(el('p', null, 'Right on the first try: ' + this.st.first + ' of ' + n + '.'));
    p.appendChild(el('p', null, 'Look around: Cotopaxi to the north, Tungurahua and El Altar to the east, Carihuairazo right beside you, all above the clouds. The summit of Chimborazo is the point on Earth farthest from its centre.'));
    var look = el('button', 'c3-btn', 'Look around'); look.type = 'button'; p.appendChild(look);
    var again = el('button', 'c3-btn', c.ui.again); again.type = 'button'; again.style.marginLeft = '8px'; p.appendChild(again);
    look.onclick = function () { self.closePanel(); self.stage.focus({ preventScroll: true }); };
    again.onclick = function () { self.reset(); };
  };

  G.reset = function () {
    this.closePanel(); this.st = this.fresh(); this.save(); this.passedPlaque = false;
    this.gates.forEach(function (g) { g.opening = 0; g.rope.position.y = 0; g.rope.visible = true; g.mist.visible = true; g.mist.material.opacity = .85; });
    this.cat.dance = 0; this.placeAtProgress(true); this.paint.style.display = ''; this.paint.classList.remove('go');
    if (this.mus) this.mus.pause(); if (this.wind) this.wind.pause();
    var old = this.stage.querySelector('.c3-card'); if (old) old.remove();
    this.startCard();
  };

  /* ---------- the frame */
  G.frame = function () {
    var dt = Math.min(.05, this.clock.getDelta()), t = (this.t += dt), self = this;
    // movement along the trail
    if (!this.cardOn && !this.panelOpen) {
      var K = this.keys, fwd = (K.w || K.arrowup ? 1 : 0) - (K.s || K.arrowdown ? 1 : 0), turn = (K.a || K.arrowleft ? 1 : 0) - (K.d || K.arrowright ? 1 : 0);
      if (turn) { this.yaw += turn * dt * 1.8; this.lastLook = t; }
      if (fwd) {
        var sp = SPEED * (K.shift ? 2.2 : 1), np = clamp(this.p + fwd * sp * dt, 0, this.maxP());
        if (np === this.maxP() && fwd > 0 && this.curBand() < this.cfg.bands.length && !this.st.done) this.nudge = t;
        this.p = np;
        if (t - this.lastLook > 1.2) {   // turn gently with the switchbacks
          var want = this.trailDir(this.p + (fwd < 0 ? 0 : 0)) + (fwd < 0 ? Math.PI : 0), d = want - this.yaw;
          while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; this.yaw += d * Math.min(1, dt * 2.2);
          this.pitch += (.04 - this.pitch) * Math.min(1, dt * 1.5);
        }
      }
      this.moving = !!fwd;
    } else this.moving = false;
    if (this.panelOpen && this.faceYaw != null) {
      var fd = this.faceYaw - this.yaw; while (fd > Math.PI) fd -= Math.PI * 2; while (fd < -Math.PI) fd += Math.PI * 2;
      this.yaw += fd * Math.min(1, dt * 3); this.pitch += (this.facePitch - this.pitch) * Math.min(1, dt * 3);
      if (Math.abs(fd) < .01) this.faceYaw = null;
    }
    // near a station: open it
    var b = this.curBand();
    if (!this.cardOn && !this.st.done && b < this.cfg.bands.length) {
      var dk = this.stations[b].k - this.p;
      if (Math.abs(dk) < 3.2 && !this.panelOpen && !this.sofiaAhead) this.openStation();
      this.nearEl.style.display = this.panelOpen ? 'none' : 'block';
      this.nearEl.textContent = dk > 3 ? '⬆ ' + this.cfg.bands[b].name + ': Sofía is waiting ' + Math.round(dk * 8) + ' m up the trail' : '';
      if (!this.nearEl.textContent) this.nearEl.style.display = 'none';
    } else this.nearEl.style.display = 'none';
    if (this.st.k >= this.items().length && !this.st.done && this.p > this.T.trail.length - 4) this.finish();
    // the 1802 plaque
    if (!this.passedPlaque && this.p >= this.T.stations.plaque && b >= 4) {
      this.passedPlaque = true; this.st.passed = true; this.save();
      this.toast('⚑ ' + this.cfg.turnBack.text, 6200, this.cfg.turnBack.en); this.say(this.base + this.cfg.turnBack.audio.replace(/^\.\.\//, ''));
    }
    // camera
    var pt = this.trailPt(this.p), bob = this.moving ? Math.sin(t * 7.5) * .05 : 0;
    this.cam.position.set(pt.x, pt.y + EYE + bob, pt.z);
    var cp = Math.cos(this.pitch); this.cam.lookAt(pt.x - Math.sin(this.yaw) * cp, pt.y + EYE + bob + Math.sin(this.pitch), pt.z - Math.cos(this.yaw) * cp);
    // altitude: HUD, sky, fog, wind
    var altM = this.elevAt(pt.x, pt.z), hi = clamp((altM - 4000) / 2262, 0, 1);
    if (Math.abs(altM - (this._lastAlt || 0)) > 2) { this._lastAlt = altM; this.altEl.querySelector('b').textContent = fmtM(altM); }
    this.skyMat.uniforms.uHigh.value = hi; this.sky.position.copy(this.cam.position);
    var below = this.cam.position.y < this.cloudY;
    var fn = below ? 380 : 900, ff = below ? 2000 : 6500;
    this.S.fog.near = fn; this.S.fog.far = ff; this.terrMat.uniforms.fogNear.value = fn; this.terrMat.uniforms.fogFar.value = ff;
    this.S.fog.color.set(below ? '#cfe0f0' : '#dcebf8');
    this.cloudTex.offset.x = t * .0015; this.cloudTex.offset.y = t * .0008;
    var under = this.cloudY - this.cam.position.y, cop = clamp(1 - (under - 4) / 30, 0, 1);   // the cloud sea: only once you are near it or above it
    this.cloudA.visible = this.cloudB.visible = cop > .01; this.cloudA.material.opacity = .95 * cop; this.cloudB.material.opacity = .8 * cop;
    if (this.cirrusTex) { this.cirrusTex[0].offset.x = t * .0016; this.cirrusTex[0].offset.y = t * .0004; this.cirrusTex[1].offset.x = t * .0011; this.cirrusTex[1].offset.y = -t * .0006;
      this.cirrusA.position.x = this.cirrusB.position.x = this.cam.position.x; this.cirrusA.position.z = this.cirrusB.position.z = this.cam.position.z; }
    if (this.wind) this.wind.volume = clamp(.04 + hi * .5, 0, .6) * (this.speaking ? .5 : 1);
    if (this.mus) this.mus.volume = this.speaking ? .07 : .25;
    this.dl.position.set(pt.x + this.sun.x * 200, pt.y + this.sun.y * 200, pt.z + this.sun.z * 200); this.dl.target.position.copy(pt);
    // gates opening
    this.gates.forEach(function (g) {
      if (!g.opening) return; var e = t - g.opening;
      g.rope.position.y = -Math.min(1.2, e * 1.5); g.mist.material.opacity = Math.max(0, .85 - e * .45);
      if (e > 2) { g.rope.visible = false; g.mist.visible = false; g.opening = 0; }
    });
    // Sofía goes ahead to the next station (fades out, then in)
    if (this.sofia) {
      if (this.sofiaAhead) {
        var e2 = t - this.sofiaAhead, op = e2 < 1 ? 1 - e2 : e2 < 1.6 ? 0 : Math.min(1, e2 - 1.6);
        this.sofiaMats.forEach(function (m) { m.transparent = op < 1; m.opacity = op; });
        if (e2 >= 1 && !this._moved) { this._moved = true; this.placeSofia(); }
        if (e2 > 2.7) { this.sofiaAhead = 0; this._moved = false; this.sofiaMats.forEach(function (m) { m.transparent = false; m.opacity = 1; }); }
      }
      var sd = Math.atan2(this.cam.position.x - this.sofia.position.x, this.cam.position.z - this.sofia.position.z), dd = sd - this.sofia.rotation.y;
      while (dd > Math.PI) dd -= Math.PI * 2; while (dd < -Math.PI) dd += Math.PI * 2; this.sofia.rotation.y += dd * Math.min(1, dt * 3);
      if (this.sMixer) this.sMixer.update(dt);
    }
    this.cat.update(dt, t, this);
    // vicuñas graze
    if (this.vicunas) this.vicunas.forEach(function (v) { var s2 = Math.sin(t * .7 + v.ph); v.neck.rotation.z = -.9 + Math.max(0, s2) * .95; });
    // summit flag flutters
    if (this.flagCloth && this.cam.position.distanceTo(this.summitFlag.position) < 300) {   // the cloth ripples away from the pole
      var fa = this.flagCloth.geometry.attributes.position, fr = this.flagRest;
      for (var vi = 0; vi < fa.count; vi++) { var vx = fr[vi * 3], vy = fr[vi * 3 + 1], k = vx / 2.4;
        fa.array[vi * 3 + 2] = Math.sin(vx * 2.6 - t * 5.2 + vy * .6) * .16 * k + Math.sin(vx * 5.1 - t * 8.3) * .04 * k;
        fa.array[vi * 3 + 1] = vy - k * k * .05 * (1 + Math.sin(t * 1.3)); }
      fa.needsUpdate = true; this.flagCloth.geometry.computeVertexNormals();
    }
    if (this.nudge && t - this.nudge < .1 && !this.panelOpen && b < this.cfg.bands.length) { var dk2 = this.stations[b].k - this.p; if (dk2 > -3 && dk2 < 4) {} else if (!this._nt || t - this._nt > 3) { this._nt = t; this.toast('The rope is closed: answer Sofía first.', 1800); } }
    this.R.render(this.S, this.cam);
    // quality: after a few seconds, lower the resolution on slow computers
    if (!this.tuned) { this.fpsAcc[0] += dt; this.fpsAcc[1]++; if (this.fpsAcc[0] > 4) { this.tuned = true; var fps = this.fpsAcc[1] / this.fpsAcc[0]; this.fps = fps; if (fps < 35) { this.R.setPixelRatio(1); if (this.tufts) this.tufts.count = Math.floor(this.tufts.count / 2); this.resize(); } } }
  };

  /* ---------- test helpers */
  G.goStation = function (b) { this.p = this.stations[b].k - 2; this.yaw = this.trailDir(this.p); };
  G.answer = function (right) {
    var all = this.items(), it = all[this.st.k].it, want = right ? it.answer : it.options.filter(function (o) { return o !== it.answer; })[0];
    var bt = [].filter.call(this.panel.querySelectorAll('.c3-opts button'), function (x) { return x.textContent === want; })[0]; if (bt) bt.click(); return !!bt;
  };

  // load three.js once, then start
  var waiting = null;
  function script(src) { return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
  function loadThree(cb) {
    if (waiting) { waiting.push(cb); return; } waiting = [cb];
    var p = window.THREE ? Promise.resolve() : script(DIR + 'lib/three.min.js');
    p.then(function () { THREE = window.THREE; return THREE.GLTFLoader ? null : script(DIR + 'lib/gltf-loader.js'); })
      .then(function () { var w = waiting; waiting = null; w.forEach(function (f) { f(!!(THREE && THREE.GLTFLoader)); }); })
      .catch(function () { var w = waiting; waiting = null; w.forEach(function (f) { f(false); }); });
  }
  window.Chimborazo3D = {
    start: function (elm, cfgPath, pageBase, fail) {
      loadThree(function (ok) { if (!ok) { if (fail) fail(); return; } try { elm._cb3 = new Game(elm, cfgPath, pageBase, fail); } catch (e) { if (window.console) console.error(e); if (fail) fail(); } });
    }
  };
})();
