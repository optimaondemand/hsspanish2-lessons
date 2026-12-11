/* zapateo3d.js v1 (2026-12-11): the 3D party for Round 1 of "La fiesta del zapateo" (Spanish 2 S2, Módulo 8, Lesson 8.03).
   David (2026-12-11): reproduce Landaluze's "El zapateo" (Cuba, 1880s, public domain) as a 3D scene the student can walk around
   in, and make the guests react to what they receive (the güiro is played, the flower is worn, the drink gets a sip, the plates
   are stacked...). fiesta-m08.js keeps all the language (asks, answers, scoring, panel); this file only draws the party.
   API:  var z = new Zapateo3D({ base: <s2/ folder>, cfg: <fiesta-m08.json> });
         z.mount(container)   put the scene (canvas + name tags) into a container; z.labels[who] = the name tag (data-who)
         z.onPick = fn(who)   a click on a guest;  z.whoAt(x, y) = the guest under a screen point (for drag and drop)
         z.react(who, obj, also, instant)  the guest receives a thing;  z.shake(who)  a polite "no";  z.sync(list)  restore;
         z.reset()  everything back on the table;  z.finale()  Martina dances in the yard.
   Scene: veranda (posts, slatted roof, red-earth floor), yard with a board fence, a thatched bohío, banana plants, royal palms,
   hazy blue hills, as in the painting. People: Microsoft Rocketbox (MIT) via lib/people (m06-* standing, rb-* seated), recoloured
   here to the painting's clothes. Textures: Poly Haven (CC0), lib/m08/tex/. Sounds: ElevenLabs sound effects (s2/audio/juego/m08-3d/).
   Martina: lib/martina (3D). three.js r158 (MIT) lib/three.min.js + lib/gltf-loader.js. */
(function () {
  'use strict';
  var SRC = (document.currentScript && document.currentScript.src) || '';
  var DIR = SRC ? SRC.replace(/[^\/]*$/, '') : '../../';
  var THREE;

  var CSS = [
    '.z3wrap{position:relative;width:100%;height:540px;background:#cfc2a6;overflow:hidden;outline:none;user-select:none}',
    '.z3wrap:fullscreen{width:100vw;height:100vh}',
    '.z3wrap canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}',
    '.z3wrap canvas.hot{cursor:pointer}',
    '.z3-l{position:absolute;transform:translate(-50%,-100%);background:#fff8e6;border:2px solid #8a6a43;color:#3b2a1a;font:700 14px "Segoe UI",Arial,sans-serif;padding:1px 9px;border-radius:12px;white-space:nowrap;z-index:2;cursor:pointer}',
    '.z3-l:hover,.z3-l.over{background:#ffe9a8;border-color:#a5482b;color:#5e2214}',
    '.z3-l.asking{border-color:#2f6f73;background:#e6f2f1;color:#1f4f52;animation:z3p 1.3s ease-in-out infinite}@keyframes z3p{50%{box-shadow:0 0 0 6px rgba(47,111,115,.35)}}',
    '.z3-l .got{position:absolute;right:-16px;top:-14px;width:30px;height:30px;border-radius:50%;border:3px solid #2A9D5C;background:#fff center/cover;box-shadow:0 1px 4px rgba(0,0,0,.4)}',
    '.z3-l.cat{border-color:#c9a227;background:#fff8e1;color:#7a5a00;font-size:13px;cursor:pointer;pointer-events:auto;z-index:8}',   // above the question panel, so she can always be petted
    '.z3-help{position:absolute;z-index:3;left:8px;bottom:8px;background:rgba(255,248,230,.92);font:13px/1.45 "Segoe UI",Arial,sans-serif;padding:4px 9px;border-radius:8px;border:1px solid #c9b58a;max-width:70%}',
    '.z3-help kbd{font:700 11px "Segoe UI";border:1px solid #b9a77f;border-bottom-width:2px;border-radius:4px;padding:0 4px;background:#fff}',
    '.z3-btns{position:absolute;z-index:3;right:8px;top:8px;display:flex;gap:6px}',
    '.z3-btns button{font:600 13px "Segoe UI",Arial;border:1px solid #8a6a43;background:rgba(255,248,230,.95);color:#3b2a1a;border-radius:6px;padding:3px 9px;cursor:pointer}',
    '.z3-paint{position:absolute;z-index:4;inset:0;background:rgba(30,20,12,.82);display:none;align-items:center;justify-content:center;flex-direction:column;cursor:pointer}',
    '.z3-paint.on{display:flex}.z3-paint img{max-width:92%;max-height:84%;border:6px solid #c9a46a;box-shadow:0 8px 24px rgba(0,0,0,.5)}',
    '.z3-paint p{color:#f3e6cc;font:italic 14px Georgia,serif;margin:8px}',
    '.z3-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font:18px "Segoe UI",Arial;background:#8a7a5c;z-index:5;text-align:center;padding:20px}',
    '.z3-hearts{position:absolute;pointer-events:none;font-size:24px;color:#e0436b;animation:z3h 1.6s ease-out forwards;z-index:4}',
    '@keyframes z3h{0%{transform:translate(-50%,0) scale(.6);opacity:1}100%{transform:translate(-50%,-90px) scale(1.25);opacity:0}}',
    '.z3-cred{position:absolute;z-index:3;right:8px;bottom:6px;font:italic 11px Georgia,serif;color:#3b2a1a;background:rgba(255,248,230,.85);padding:1px 6px;border-radius:4px;max-width:46%;text-align:right}',
    '.z3-note{position:absolute;pointer-events:none;font-size:22px;z-index:4;animation:z3h 1.4s ease-out forwards}',
    '.z3-l.prop{background:#fff3c4;border-color:#c9a227;color:#5a4300;font-size:13px}.z3-l.prop:hover{background:#ffe08a}',
    '.z3-held{position:absolute;z-index:4;left:8px;top:8px;background:rgba(255,248,230,.95);border:2px solid #c9a227;border-radius:10px;padding:3px 10px;font:700 14px "Segoe UI",Arial;color:#5a4300;display:none}'
  ].join('\n');

  // the guests, placed as in the painting (x to the right, z toward you; you start inside the veranda looking out at the yard)
  // face = degrees of turn (0 = facing you). The m06 people stand; the rb people sit (they get a chair).
  var PEOPLE = {
    rafael:  { model: 'm06-pedro',    pos: [-3.05, -2.25], face: 38,   lean: 1, hat: 1 },   // hat: 1 = the model's own hat is replaced by one fitted to the skull
    pepe:    { model: 'm06-pedro',    pos: [-1.15, .05],   face: 78,   jacket: [236, 230, 214], scarf: 0xb8432c, dance: 1, hat: 1 },   // white shirt as in the painting
    lola:    { model: 'm06-rosa',     pos: [.95, -.75],    face: -62,  skirt: '#f2ede2', shawl: '#3d54a8', dance: 2 },
    caridad: { model: 'm06-carmen',   pos: [2.55, -1.55],  face: -38,  skirt: '#c99a3c', shawl: '#b8432c', hide: ['hat'] },
    tomas:   { model: 'rb-tio',       pos: [2.25, .95],    face: -98,  seated: 1, guitar: 1, scarf: 0xb8432c },
    chucho:  { model: 'm06-pedro',    pos: [3.5, -.45],    face: -80,  hide: ['hat'], jacket: [196, 178, 150], skin: 1 },
    anselmo: { model: 'rb-bisabuelo', pos: [3.65, 1.35],   face: -104, seated: 1, hat: 1 }
  };
  var EXTRAS = [
    { model: 'm06-rosa',   pos: [3.2, -2.35], face: -42, skirt: '#ece5d6', shawl: '#9a6a44' },
    { model: 'm06-carmen', pos: [3.95, -1.85], face: -55, skirt: '#e4ddcf', shawl: '#5d6f8a', hide: ['hat'] }
  ];
  var TABLE = { pos: [-2.7, 2.35], top: .78 };
  var SIDE = { pos: [1.75, -2.25], top: .7 };     // the little table near Caridad where the plates are stacked
  var START = { pos: [0, 1.62, 5.4], yaw: 0, pitch: -.12 };

  function h(tag, cls, html, p) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (p) p.appendChild(e); return e; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  var muted = false; try { muted = localStorage.getItem('dg-muted') === '1'; } catch (e) {}

  /* ------------------------------------------------------------------ Martina in 3D (from huasos-m06.js) */
  function Cat(url) {
    var self = this, root = this.root = new THREE.Group();
    this.goal = 'sit'; this.until = 0; this.cur = null;
    new THREE.GLTFLoader().load(url, function (g) {
      var m = g.scene; m.scale.setScalar(.46);
      m.traverse(function (x) { if (x.isMesh) { x.castShadow = true; x.frustumCulled = false; [].concat(x.material).forEach(function (mm) { if (mm && 'metalness' in mm) mm.metalness = 0; }); } });
      root.add(m); self.mixer = new THREE.AnimationMixer(m); self.acts = {};
      g.animations.forEach(function (c) { self.acts[c.name] = self.mixer.clipAction(c); });
      self.ready = true;
    }, undefined, function () {});
  }
  Cat.prototype.update = function (dt, t) {
    if (!this.ready) return;
    if (this.until && t > this.until) { this.goal = 'sit'; this.until = 0; }
    var name = this.acts[this.goal] ? this.goal : 'idle';
    if (name !== this.cur) { var a = this.acts[name], prev = this.cur ? this.acts[this.cur] : null; a.reset(); a.setLoop(THREE.LoopRepeat); a.play(); if (prev) prev.crossFadeTo(a, .35, false); this.cur = name; }
    this.mixer.update(dt);
  };

  /* ------------------------------------------------------------------ textures drawn in code */
  function canvasTex(w, hgt, draw, rep) {
    var c = document.createElement('canvas'); c.width = w; c.height = hgt; draw(c.getContext('2d'), w, hgt);
    var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t;
  }
  function fabric(hex) {   // a plain cloth with a fine weave, in one colour
    return canvasTex(256, 256, function (g, w, hh) {
      g.fillStyle = hex; g.fillRect(0, 0, w, hh);
      for (var i = 0; i < 2600; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.06)'; g.fillRect(Math.random() * w, Math.random() * hh, 3, 1); }
      for (var y = 0; y < hh; y += 4) { g.fillStyle = 'rgba(0,0,0,.035)'; g.fillRect(0, y, w, 1); }
    }, [3, 3]);
  }
  function leafTex() {   // a banana leaf: bright green with a pale midrib and torn edges (alpha)
    return canvasTex(256, 64, function (g, w, hh) {
      g.clearRect(0, 0, w, hh);
      var grd = g.createLinearGradient(0, 0, 0, hh); grd.addColorStop(0, '#4f7d2c'); grd.addColorStop(.5, '#6f9a3a'); grd.addColorStop(1, '#4a7428');
      g.fillStyle = grd; g.beginPath(); g.moveTo(0, hh / 2);
      for (var x = 0; x <= w; x += 4) g.lineTo(x, hh / 2 - Math.sin(Math.PI * x / w) * hh * .46 + (Math.random() < .12 ? Math.random() * 10 : 0));
      for (x = w; x >= 0; x -= 4) g.lineTo(x, hh / 2 + Math.sin(Math.PI * x / w) * hh * .46 - (Math.random() < .12 ? Math.random() * 10 : 0));
      g.closePath(); g.fill();
      g.strokeStyle = 'rgba(40,70,20,.35)'; g.lineWidth = 1; for (x = 8; x < w; x += 6) { g.beginPath(); g.moveTo(x, hh / 2); g.lineTo(x + 10, 4); g.moveTo(x, hh / 2); g.lineTo(x + 10, hh - 4); g.stroke(); }
      g.fillStyle = '#c9d48a'; g.fillRect(0, hh / 2 - 1.5, w, 3);
    });
  }
  function frondTex() {   // a palm frond: a midrib with many narrow leaflets (alpha)
    return canvasTex(256, 64, function (g, w, hh) {
      g.clearRect(0, 0, w, hh); g.strokeStyle = '#5c7a33'; g.lineWidth = 2;
      for (var x = 6; x < w; x += 5) { var L = Math.sin(Math.PI * x / w) * hh * .48; g.beginPath(); g.moveTo(x, hh / 2); g.lineTo(x + 9, hh / 2 - L); g.moveTo(x, hh / 2); g.lineTo(x + 9, hh / 2 + L); g.stroke(); }
      g.strokeStyle = '#6b5a35'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, hh / 2); g.lineTo(w, hh / 2); g.stroke();
    });
  }
  // repaint a model texture in place (e.g. a darker skin tone), keeping all its detail
  function recolor(mat, fn, aniso) {
    var t = mat && mat.map; if (!t || !t.image) return;
    var img = t.image, c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    var g = c.getContext('2d'); g.drawImage(img, 0, 0); var d = g.getImageData(0, 0, c.width, c.height), a = d.data;
    for (var i = 0; i < a.length; i += 4) fn(a, i);
    g.putImageData(d, 0, 0);
    var nt = new THREE.CanvasTexture(c); nt.flipY = t.flipY; nt.colorSpace = t.colorSpace; nt.wrapS = t.wrapS; nt.wrapT = t.wrapT; nt.anisotropy = aniso || 1;
    mat.map = nt; mat.needsUpdate = true;
  }
  function jacketTo(rgb) {   // repaint the navy jacket of m06-pedro in another colour, keeping its folds
    return function (a, i) { var r = a[i], g = a[i + 1], b = a[i + 2]; if (b > r + 12 && b >= g && Math.max(r, g, b) < 170) { var l = (r + g + b) / 3 / 90; l = Math.min(1.15, .55 + l * .55); a[i] = rgb[0] * l; a[i + 1] = rgb[1] * l; a[i + 2] = rgb[2] * l; } };
  }
  function deepenSkin(a, i) {
    var r = a[i], g = a[i + 1], b = a[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (r > 95 && g > 40 && b > 20 && r > g && r > b && r - g > 12 && mx - mn > 15) { a[i] = r * .47; a[i + 1] = g * .37; a[i + 2] = b * .31; }
  }

  /* ------------------------------------------------------------------ small 3D props, drawn in code */
  function M(c, o) { o = o || {}; o.color = c; if (o.roughness == null) o.roughness = .8; o.metalness = 0; return new THREE.MeshStandardMaterial(o); }
  function makeProp(k) {
    var g = new THREE.Group(), m;
    if (k === 'guiro') {
      var pts = []; for (var i = 0; i <= 12; i++) { var t = i / 12; pts.push(new THREE.Vector2(.045 + .03 * Math.sin(Math.PI * t), (t - .5) * .36)); }
      m = new THREE.Mesh(new THREE.LatheGeometry(pts, 16), M(0xb58b4c, { roughness: .6 })); m.rotation.z = Math.PI / 2; g.add(m);
      for (i = 0; i < 9; i++) { var gr = new THREE.Mesh(new THREE.TorusGeometry(.072, .004, 4, 16), M(0x7a5a2e)); gr.rotation.y = Math.PI / 2; gr.position.x = -.09 + i * .022; g.add(gr); }
      g.userData.stick = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .2, 6), M(0x5a4030));
    } else if (k === 'flor') {
      var pet = M(0xd8273a, { roughness: .5 });
      for (i = 0; i < 5; i++) { m = new THREE.Mesh(new THREE.SphereGeometry(.034, 10, 8), pet); m.scale.set(1, .32, .62); var a = i / 5 * Math.PI * 2; m.position.set(Math.cos(a) * .03, 0, Math.sin(a) * .03); m.rotation.y = -a; g.add(m); }
      m = new THREE.Mesh(new THREE.SphereGeometry(.012, 8, 6), M(0xf2d24a)); m.position.y = .01; g.add(m);
      m = new THREE.Mesh(new THREE.CylinderGeometry(.003, .003, .1, 5), M(0x4e7a2c)); m.position.set(0, -.04, .04); m.rotation.x = 1.2; g.add(m);
    } else if (k === 'bebida') {
      m = new THREE.Mesh(new THREE.CylinderGeometry(.038, .032, .1, 18), M(0xa65a32, { roughness: .9 })); m.position.y = .05; g.add(m);           // a clay cup
      m = new THREE.Mesh(new THREE.CylinderGeometry(.034, .034, .005, 18), M(0x6a3a1c, { roughness: .3 })); m.position.y = .092; g.add(m);       // the drink
      m = new THREE.Mesh(new THREE.TorusGeometry(.024, .006, 6, 12, Math.PI), M(0xa65a32)); m.position.set(.045, .05, 0); m.rotation.z = -Math.PI / 2; g.add(m);
    } else if (k === 'plato') {
      g.userData.plates = [];
      for (i = 0; i < 4; i++) { var p = plate(); p.position.y = i * .016; g.add(p); g.userData.plates.push(p); }
    } else if (k === 'maracas') {
      [-1, 1].forEach(function (s) {
        var mg = new THREE.Group();
        var ball = new THREE.Mesh(new THREE.SphereGeometry(.05, 14, 10), M(s < 0 ? 0xc8442c : 0xe0b54a, { roughness: .5 })); ball.position.y = .12; ball.scale.y = 1.15; mg.add(ball);
        var band = new THREE.Mesh(new THREE.TorusGeometry(.048, .006, 6, 16), M(0x2f6f73)); band.position.y = .12; band.rotation.x = Math.PI / 2; mg.add(band);
        var hd = new THREE.Mesh(new THREE.CylinderGeometry(.01, .013, .12, 8), M(0x7a5634)); hd.position.y = .03; mg.add(hd);
        mg.position.x = s * .06; mg.rotation.z = s * .5; g.add(mg); (g.userData.pair = g.userData.pair || []).push(mg);
      });
    } else if (k === 'pastel') {
      g.add(plate());
      m = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .05, 24), M(0xf2e2c4, { roughness: .7 })); m.position.y = .035; g.add(m);
      m = new THREE.Mesh(new THREE.CylinderGeometry(.101, .101, .012, 24), M(0xd9707c, { roughness: .6 })); m.position.y = .05; g.add(m);
      m = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .012, 24), M(0xfbf3e2)); m.position.y = .066; g.add(m);
      for (i = 0; i < 6; i++) { var b2 = new THREE.Mesh(new THREE.SphereGeometry(.012, 8, 6), M(0xc8243c)); var a2 = i / 6 * 6.283; b2.position.set(Math.cos(a2) * .07, .078, Math.sin(a2) * .07); g.add(b2); }
    } else if (k === 'vaso') {
      g.userData.pair = [];
      [-1, 1].forEach(function (s) {
        var vg = new THREE.Group();
        var gl = new THREE.Mesh(new THREE.CylinderGeometry(.03, .025, .1, 16, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xe8f2f2, roughness: .05, metalness: 0, transmission: .0, transparent: true, opacity: .7, side: THREE.DoubleSide }));
        gl.position.y = .05; vg.add(gl);
        var dr = new THREE.Mesh(new THREE.CylinderGeometry(.027, .024, .06, 16), M(0xf0a830, { roughness: .2, emissive: 0x5a3000 })); dr.position.y = .033; vg.add(dr);
        vg.position.x = s * .07; g.add(vg); g.userData.pair.push(vg);
      });
    } else if (k === 'cuatro') {
      g.add(guitarMesh(.55));
    } else if (k === 'guitarra') {
      g.add(guitarMesh(.85));
    } else if (k === 'tambor') {   // a pair of bongós joined by a wooden bridge
      var shell = M(0x8a5a32, { roughness: .55 }), skin = M(0xe8d9b8, { roughness: .8 });
      [[-.1, .13], [.1, .11]].forEach(function (d) { var dr = new THREE.Mesh(new THREE.CylinderGeometry(d[1], d[1] * .85, .2, 20), shell); dr.position.set(d[0], .1, 0); g.add(dr);
        var sk = new THREE.Mesh(new THREE.CylinderGeometry(d[1] * 1.02, d[1] * 1.02, .012, 20), skin); sk.position.set(d[0], .205, 0); g.add(sk);
        var rim = new THREE.Mesh(new THREE.TorusGeometry(d[1] * 1.02, .008, 6, 20), M(0x3a2a1a)); rim.rotation.x = Math.PI / 2; rim.position.set(d[0], .2, 0); g.add(rim); });
      var br = new THREE.Mesh(new THREE.BoxGeometry(.08, .05, .06), shell); br.position.set(0, .12, 0); g.add(br);
    }
    g.traverse(function (x) { if (x.isMesh) x.castShadow = true; });
    return g;
  }
  function plate() {
    var g = new THREE.Group();
    var m = new THREE.Mesh(new THREE.CylinderGeometry(.11, .085, .014, 28), M(0xf4f0e6, { roughness: .35 })); g.add(m);
    var r = new THREE.Mesh(new THREE.TorusGeometry(.104, .004, 6, 28), M(0x2f5c9a, { roughness: .4 })); r.rotation.x = Math.PI / 2; r.position.y = .007; g.add(r);
    return g;
  }
  function guitarMesh(sc) {   // a small Cuban guitar / cuatro: a figure-eight body, a neck and a head
    var g = new THREE.Group(), wood = M(0xb07a3e, { roughness: .45 }), dark = M(0x4a2e1a, { roughness: .5 });
    var sh = new THREE.Shape(); sh.absellipse(0, 0, .19, .17, 0, Math.PI * 2, false); var hole = new THREE.Path(); hole.absellipse(0, .05, .045, .045, 0, Math.PI * 2, true); sh.holes.push(hole);
    var b1 = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .09, bevelEnabled: true, bevelSize: .01, bevelThickness: .01, bevelSegments: 2 }), wood);
    var sh2 = new THREE.Shape(); sh2.absellipse(0, .22, .14, .13, 0, Math.PI * 2, false);
    var b2 = new THREE.Mesh(new THREE.ExtrudeGeometry(sh2, { depth: .09, bevelEnabled: true, bevelSize: .01, bevelThickness: .01, bevelSegments: 2 }), wood);
    var bk = new THREE.Mesh(new THREE.CircleGeometry(.05, 18), dark); bk.position.set(0, .05, .1);
    var nk = new THREE.Mesh(new THREE.BoxGeometry(.05, .5, .03), dark); nk.position.set(0, .55, .06);
    var hd = new THREE.Mesh(new THREE.BoxGeometry(.07, .12, .03), dark); hd.position.set(0, .86, .05);
    g.add(b1, b2, bk, nk, hd); g.scale.setScalar(sc || 1);
    g.traverse(function (x) { if (x.isMesh) x.castShadow = true; });
    return g;
  }
  function chair() {   // a country chair with a rush seat, as Tomás's in the painting
    var g = new THREE.Group(), w = M(0x7a5232, { roughness: .8 }), rush = M(0xc9a25e, { roughness: 1 });
    [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]].forEach(function (p, i) { var hgt = p[1] < 0 ? 1.0 : .46; var l = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, hgt, 8), w); l.position.set(p[0], hgt / 2, p[1]); g.add(l); });
    var s = new THREE.Mesh(new THREE.BoxGeometry(.44, .04, .44), rush); s.position.y = .46; g.add(s);
    [.68, .86].forEach(function (y) { var r = new THREE.Mesh(new THREE.BoxGeometry(.42, .05, .025), w); r.position.set(0, y, -.2); g.add(r); });
    g.traverse(function (x) { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } });
    return g;
  }
  function strawHat() {
    var g = new THREE.Group(), s = M(0xd9c08a, { roughness: .9 });
    var brim = new THREE.Mesh(new THREE.CylinderGeometry(.24, .25, .012, 28), s); g.add(brim);
    var crown = new THREE.Mesh(new THREE.CylinderGeometry(.095, .11, .1, 22), s); crown.position.y = .055; g.add(crown);
    var band = new THREE.Mesh(new THREE.CylinderGeometry(.111, .111, .022, 22), M(0x3b2a1a)); band.position.y = .02; g.add(band);
    g.traverse(function (x) { if (x.isMesh) x.castShadow = true; });
    return g;
  }
  // a straw hat fitted to the skull: the centre of the crown and the top of the head are read from the head's own skinned
  // vertices (all the pieces of the body), any hat the model brings is hidden, and the hat is attached to the head bone
  function fitHat(P, m) {
    var head = P.bones['Bip01 Head']; if (!head) return;
    if (P.mixer) P.mixer.update(0); var root = P.g || m; root.updateMatrixWorld(true);
    var parts = [], v = new THREE.Vector3(), pts = [], top = -1e9;
    m.traverse(function (x) { if (!x.isSkinnedMesh) return; if ([].concat(x.material).some(function (mm) { return mm && /hat/i.test(mm.name || ''); })) x.visible = false; else parts.push(x); });
    parts.forEach(function (body) {
      var sk = body.skeleton, hi = sk.bones.indexOf(head), pos = body.geometry.attributes.position, si = body.geometry.attributes.skinIndex, sw = body.geometry.attributes.skinWeight;
      if (hi < 0 || !si) return; sk.update();
      for (var k = 0; k < pos.count; k++) {
        var wgt = 0; for (var c = 0; c < 4; c++) if (si.getComponent(k, c) === hi) wgt += sw.getComponent(k, c);
        if (wgt < .9) continue;
        v.fromBufferAttribute(pos, k); body.applyBoneTransform(k, v); v.applyMatrix4(body.matrixWorld); pts.push(v.clone()); if (v.y > top) top = v.y;
      }
    });
    if (!pts.length) return;
    var cx = 0, cz = 0, n = 0; pts.forEach(function (p) { if (p.y > top - .09) { cx += p.x; cz += p.z; n++; } }); cx /= n; cz /= n;
    var hat = strawHat(), sc = root.parent || root; sc.add(hat);
    hat.position.set(cx, top - .095, cz); hat.updateMatrixWorld(true);   // the crown covers the top of the head; the brim sits just above the ears
    head.attach(hat); P.hat = hat;
  }
  function neckerchief(col) {
    var g = new THREE.Group(), m = M(col, { roughness: .9 });
    var t = new THREE.Mesh(new THREE.TorusGeometry(.075, .02, 8, 20), m); t.rotation.x = Math.PI / 2; t.scale.set(1, 1.15, 1); g.add(t);
    var k = new THREE.Mesh(new THREE.ConeGeometry(.06, .1, 3), m); k.position.set(0, -.06, .07); k.rotation.x = Math.PI; g.add(k);
    return g;
  }

  /* ------------------------------------------------------------------ the scene */
  function Z(opts) {
    var self = this;
    this.base = opts.base; this.cfg = opts.cfg; this.onPick = null; this.mode = opts.mode || 'party'; this.onProp = null;
    if (!document.getElementById('z3-css')) { var s = document.createElement('style'); s.id = 'z3-css'; s.textContent = CSS; document.head.appendChild(s); }
    var w = this.wrap = h('div', 'z3wrap'); w.tabIndex = 0;
    this.loadEl = h('div', 'z3-load', 'Loading the party in Cuba…', w);
    this.labels = {};
    Object.keys(this.cfg.people).forEach(function (k) {
      var L = h('div', 'z3-l', '', w); L.textContent = self.cfg.people[k].name; L.dataset.who = k; L.style.display = 'none';
      L.addEventListener('click', function () { if (self.onPick) self.onPick(k); });
      self.labels[k] = L;
    });
    this.catLabel = h('div', 'z3-l cat', 'Martina', w); this.catLabel.style.display = 'none'; this.catLabel.onclick = function () { self.petCat(); };
    var help = h('div', 'z3-help', '<kbd>W</kbd><kbd>S</kbd> walk · <kbd>A</kbd><kbd>D</kbd> turn · drag the picture to look · click a guest', w);
    h('div', 'z3-cred', 'After Landaluze, <i>El zapateo</i> (public domain). People: Microsoft Rocketbox (MIT). Textures: Poly Haven (CC0). Sounds and music: ElevenLabs, made for this course.', w);
    var bt = h('div', 'z3-btns', null, w);
    var bm = this.bMus = h('button', '', '🎵 Música: on', bt), bp = h('button', '', '🖼 The painting', bt), bf = h('button', '', '⛶ Full screen', bt);
    this.musOn = true; this.mus = new Audio(this.base + 'audio/game/zapateo/musica.mp3'); this.mus.loop = true; this.mus.volume = .25; this.mus.onerror = function () { bm.style.display = 'none'; };
    bm.onclick = function () { self.musOn = !self.musOn; bm.textContent = '🎵 Música: ' + (self.musOn ? 'on' : 'off'); self.music(self.musOn); };
    var pv = h('div', 'z3-paint', '<img alt="Landaluze, El zapateo"><p></p>', w);
    pv.querySelector('img').src = this.base + this.cfg.painting.img; pv.querySelector('p').textContent = this.cfg.painting.credit + ' Click to go back to the party.';
    bp.onclick = function () { pv.classList.add('on'); }; pv.onclick = function () { pv.classList.remove('on'); };
    bf.onclick = function () { var t = self.fsTarget || w; if (document.fullscreenElement) document.exitFullscreen(); else if (t.requestFullscreen) { var p = t.requestFullscreen(); if (p && p.catch) p.catch(function () {}); } };
    document.addEventListener('fullscreenchange', function () { setTimeout(function () { self.resize(); }, 60); });
    this.given = {}; this.fx = []; this.follows = []; this.adds = {};
    load(function (ok) { if (!ok) { self.loadEl.textContent = 'The 3D party could not load in this browser.'; return; } try { self.build(); } catch (e) { self.loadEl.textContent = 'The 3D party could not load (' + e.message + ').'; if (window.console) console.error(e); } });
  }

  // lively Cuban son under the party (ElevenLabs, made for the course): loops quietly, ducks under the guests' voices
  Z.prototype.music = function (on) {
    var m = this.mus; if (!m) return; try { muted = localStorage.getItem('dg-muted') === '1'; } catch (e) {}
    if (on && this.musOn && !muted) { var p = m.play(); if (p && p.catch) p.catch(function () {}); } else m.pause();
  };
  Z.prototype.duck = function (voice) {
    var m = this.mus; if (!m || !voice) return; var tok = (this._duckTok = (this._duckTok || 0) + 1), self = this; m.volume = .1;
    // the music only gets quieter while someone speaks, and always comes back: on end, pause, error, abort, or after 12 s at most (David 2026-12-11)
    var evs = ['ended', 'pause', 'error'], armed = false;
    var arm = function () { if (armed) return; armed = true; voice.addEventListener('ended', up); voice.addEventListener('pause', up); };   // listen for the end only once this clip is really playing
    var up = function () { evs.forEach(function (e) { voice.removeEventListener(e, up); }); voice.removeEventListener('playing', arm); clearTimeout(t); if (self._duckTok === tok) m.volume = (self.banding ? .55 : .25); };
    voice.addEventListener('playing', arm); voice.addEventListener('error', up); var t = setTimeout(up, 12000);
  };
  Z.prototype.mount = function (container) { container.appendChild(this.wrap); var self = this; setTimeout(function () { self.resize(); }, 0); };

  Z.prototype.build = function () {
    var self = this, w = this.wrap, base = this.base;
    var r = this.r = new THREE.WebGLRenderer({ antialias: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.25; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    var ANISO = this.aniso = Math.min(16, r.capabilities.getMaxAnisotropy ? r.capabilities.getMaxAnisotropy() : 8);
    w.insertBefore(r.domElement, w.firstChild); this.cv = r.domElement;
    var S = this.S = new THREE.Scene(); var HAZE = new THREE.Color(0xe6e3d6); S.fog = new THREE.Fog(0xe6e3d6, 40, 140);
    this.cam = new THREE.PerspectiveCamera(58, 1, .05, 400);
    // a warm Caribbean afternoon: a bright sky, the sun high over the yard, the veranda in soft shade
    S.add(new THREE.HemisphereLight(0xf6f0e2, 0xb08060, 1.55));
    S.add(new THREE.AmbientLight(0xffe8d0, .35));
    var sunDir = new THREE.Vector3(-13, 8.5, -4);   // a lower afternoon sun from the yard, so it reaches in under the roof as in the painting
    var sun = this.sun = new THREE.DirectionalLight(0xfff0d0, 2.6); sun.position.copy(sunDir); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; sun.shadow.radius = 3;
    var sc = sun.shadow.camera; sc.left = sc.bottom = -15; sc.right = sc.top = 15; sc.far = 60; S.add(sun);
    var TL = new THREE.TextureLoader();
    function tex(name, rep, srgb, cb) { TL.load(DIR + 'lib/m08/tex/' + name, function (t) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; cb(t); }, undefined, function () {}); }
    function pbr(name, rep, color, rough) {   // a material that takes a Poly Haven colour + normal map when they arrive
      var m = new THREE.MeshStandardMaterial({ color: color || 0xffffff, roughness: rough == null ? .9 : rough, metalness: 0 });
      tex(name + '_diff.jpg', rep, true, function (t) { m.map = t; m.needsUpdate = true; });
      tex(name + '_nor_gl.jpg', rep, false, function (t) { m.normalMap = t; m.normalScale.set(.6, .6); m.needsUpdate = true; });
      return m;
    }
    // the sky, pale as in the painting
    var skyDir = sunDir.clone().normalize();
    var sky = new THREE.Mesh(new THREE.SphereGeometry(190, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color(0x9fbad2) }, mid: { value: new THREE.Color(0xd8e0e2) }, hor: { value: HAZE }, sunD: { value: skyDir } },
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 top, mid, hor, sunD; varying vec3 vP; void main(){ float h = max(vP.y,0.0); vec3 c = mix(hor, mid, smoothstep(0.0,0.15,h)); c = mix(c, top, smoothstep(0.15,0.8,h)); float g = max(dot(vP,sunD),0.0); c += vec3(1.0,.95,.85)*(pow(g,10.0)*.25); gl_FragColor = vec4(c,1.0); }' }));
    sky.renderOrder = -2; S.add(sky);
    // hazy blue hills behind the yard (the painting's far ridge)
    function noise1(seed, n) { var s0 = seed, rr = function () { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647; }, v = []; for (var i = 0; i <= n; i++) v.push(rr()); v[n] = v[0];
      return function (x) { x = ((x % 1) + 1) % 1 * n; var i = Math.floor(x), f = x - i, t = (1 - Math.cos(f * Math.PI)) / 2; return v[i] * (1 - t) + v[i + 1] * t; }; }
    function hills(R, base0, amp, seed, col, haze) {
      var n1 = noise1(seed, 7), n2 = noise1(seed + 5, 19), N = 300, pos = [], idx = [], cols = [], cc = new THREE.Color(col), c = new THREE.Color();
      var a0 = Math.PI * .55, a1 = Math.PI * 1.45;
      for (var i = 0; i <= N; i++) { var u = i / N, th = a0 + (a1 - a0) * u, hgt = base0 + amp * (n1(u * 2.3) + .4 * n2(u * 5)) / 1.4;
        pos.push(Math.sin(th) * R, -4, Math.cos(th) * R, Math.sin(th) * R, hgt, Math.cos(th) * R);
        c.copy(cc).lerp(HAZE, haze + .25); cols.push(c.r, c.g, c.b); c.copy(cc).multiplyScalar(1.05).lerp(HAZE, haze); cols.push(c.r, c.g, c.b); }
      for (i = 0; i < N; i++) { var k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
      var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.setIndex(idx);
      var m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false })); m.renderOrder = -1; S.add(m);
    }
    hills(170, 10, 20, 11, 0x7f8fa8, .35); hills(140, 4, 12, 23, 0x6f8a78, .3);
    // the yard: dry earth (Poly Haven dry_ground_01), with soft greener patches
    var yard = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), pbr('dry_ground_01', [60, 60], 0xe8dcc0)); yard.rotation.x = -Math.PI / 2; yard.position.y = -.18; yard.receiveShadow = true; S.add(yard);
    var grassM = new THREE.MeshStandardMaterial({ color: 0x7d9a4a, roughness: 1, metalness: 0, transparent: true, opacity: .55, depthWrite: false });
    [[-8, -6, 4], [6, -10, 5], [-12, -14, 6], [10, -18, 7], [-3, -12, 3]].forEach(function (p) { var m = new THREE.Mesh(new THREE.CircleGeometry(p[2], 24), grassM); m.rotation.x = -Math.PI / 2; m.position.set(p[0], -.17, p[1]); S.add(m); });
    // the veranda: a red-earth floor (Poly Haven clay_floor_001), posts, a beam, a slatted roof, a back wall with a door
    var FL = { x0: -5.6, x1: 5.6, z0: -2.85, z1: 6.4 };
    var floor = new THREE.Mesh(new THREE.BoxGeometry(FL.x1 - FL.x0, .2, FL.z1 - FL.z0), pbr('clay_floor_001', [4, 4], 0xf3b98f, .95));
    floor.position.set(0, -.1, (FL.z0 + FL.z1) / 2); floor.receiveShadow = true; S.add(floor);
    var woodM = pbr('rough_wood', [1, 3], 0xa07a56), roofM = pbr('roof_planks', [3, 3], 0xffffff);
    roofM.emissive = new THREE.Color(0x4a2e1a); roofM.emissiveIntensity = .55;   // the underside of the roof, lit by the bright yard as in the painting
    [-3.3, .6, 4.45].forEach(function (x) { var p = new THREE.Mesh(new THREE.BoxGeometry(.18, 3.2, .18), woodM); p.position.set(x, 1.6, FL.z0 + .1); p.castShadow = true; p.receiveShadow = true; S.add(p); });
    var beam = new THREE.Mesh(new THREE.BoxGeometry(FL.x1 - FL.x0 + .4, .22, .2), woodM); beam.position.set(0, 3.15, FL.z0 + .1); beam.castShadow = true; S.add(beam);
    // the roof slopes up toward the house; slats run from front to back, as in the painting
    var roof = new THREE.Mesh(new THREE.PlaneGeometry(FL.x1 - FL.x0 + .6, FL.z1 - FL.z0 + .6), roofM);
    var ang = Math.atan2(.9, FL.z1 - FL.z0); roof.rotation.x = Math.PI / 2 - ang; roof.position.set(0, 3.25 + .45, (FL.z0 + FL.z1) / 2); roof.castShadow = true; roof.receiveShadow = true;
    roofM.side = THREE.DoubleSide; S.add(roof);
    for (var rx = FL.x0; rx <= FL.x1 + .01; rx += .7) { var raf = new THREE.Mesh(new THREE.BoxGeometry(.08, .12, FL.z1 - FL.z0 + .4), woodM); raf.rotation.x = -ang; raf.position.set(rx, 3.2 + .45, (FL.z0 + FL.z1) / 2); raf.castShadow = true; S.add(raf); }
    var plaster = pbr('clay_plaster', [3, 1], 0xf0e6d2);
    var back = new THREE.Mesh(new THREE.BoxGeometry(FL.x1 - FL.x0, 4.2, .2), plaster); back.position.set(0, 2.0, FL.z1); back.receiveShadow = true; S.add(back);
    var door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.2, .05), M(0x5a3a22)); door.position.set(1.6, 1.1, FL.z1 - .11); S.add(door);
    var left = new THREE.Mesh(new THREE.BoxGeometry(.2, 4.2, 3.4), plaster); left.position.set(FL.x0, 2.0, FL.z1 - 1.7); left.receiveShadow = true; S.add(left);
    // the painting itself, framed on the side wall (the scene it comes from)
    TL.load(base + this.cfg.painting.img, function (t) {
      t.colorSpace = THREE.SRGBColorSpace; var W = 1.5, H = W * (self.cfg.painting.ratio || .85);
      var fr = new THREE.Mesh(new THREE.BoxGeometry(W + .16, H + .16, .06), M(0x8a6232, { roughness: .5 }));
      var pic = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: t, roughness: .7, metalness: 0 })); pic.position.z = .035; fr.add(pic);
      fr.rotation.y = Math.PI / 2; fr.position.set(FL.x0 + .14, 1.75, FL.z1 - 1.7); S.add(fr);
    });
    // the board fence round the yard (Poly Haven weathered_plank_siding)
    var fenceM = pbr('weathered_plank_siding', [1, 1], 0xfff4e0); fenceM.emissive = new THREE.Color(0x3a3024); fenceM.emissiveIntensity = .5;
    function fence(x0, z0, x1, z1) {
      var L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / .16), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(x1 - x0, z1 - z0) + Math.PI / 2);
      var im = new THREE.InstancedMesh(new THREE.BoxGeometry(.15, 1.7, .03), fenceM, n), m4 = new THREE.Matrix4(), s0 = 1;
      for (var i = 0; i < n; i++) { var t = (i + .5) / n, hgt = 1.55 + ((i * 7919) % 13) / 60; m4.compose(new THREE.Vector3(x0 + (x1 - x0) * t, -.18 + hgt / 2, z0 + (z1 - z0) * t), q, new THREE.Vector3(1, hgt / 1.7, 1)); im.setMatrixAt(i, m4); }
      im.castShadow = true; im.receiveShadow = true; S.add(im);
    }
    fence(-16, -9.5, 16, -9.5); fence(-16, -9.5, -16, -2.9); fence(16, -9.5, 16, -2.9);
    // the thatched bohío at the left, as in the painting: clay walls, a hipped palm-thatch roof (Poly Haven thatch_roof_angled)
    var hut = new THREE.Group(); hut.position.set(-9.5, -.18, -6.2);
    var walls = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.3, 3.8), pbr('clay_plaster', [2, 1], 0xf2eadc)); walls.position.y = 1.15; walls.castShadow = walls.receiveShadow = true; hut.add(walls);
    var th = new THREE.Mesh(new THREE.ConeGeometry(3.9, 2.6, 4, 1), pbr('thatch_roof_angled', [3, 2], 0xc9b48a)); th.rotation.y = Math.PI / 4; th.scale.set(1.2, 1, 1); th.position.y = 2.3 + 1.25; th.castShadow = true; hut.add(th);
    var hd = new THREE.Mesh(new THREE.BoxGeometry(.9, 1.7, .05), M(0x4a3422)); hd.position.set(1.0, .85, 1.92); hut.add(hd);
    S.add(hut);
    // banana plants (the big leaves in the painting) and royal palms far off
    var lt = leafTex(), lm = new THREE.MeshStandardMaterial({ map: lt, transparent: true, alphaTest: .4, side: THREE.DoubleSide, roughness: .8, metalness: 0 });
    var stemM = M(0x7b8a4a, { roughness: .9 });
    function banana(x, z, s) {
      var g = new THREE.Group(); g.position.set(x, -.18, z); g.scale.setScalar(s);
      var st = new THREE.Mesh(new THREE.CylinderGeometry(.12, .2, 2.4, 10), stemM); st.position.y = 1.2; st.castShadow = true; g.add(st);
      for (var i = 0; i < 8; i++) {
        var geo = new THREE.PlaneGeometry(2.2, .55, 12, 1), p = geo.attributes.position;
        for (var k = 0; k < p.count; k++) { var u = (p.getX(k) + 1.1) / 2.2; p.setY(k, p.getY(k) - u * u * .9 + 0 * u); p.setZ(k, Math.sin(u * 3) * .05); }
        geo.translate(1.1, 0, 0); geo.computeVertexNormals();
        var lf = new THREE.Mesh(geo, lm); lf.position.y = 2.3 + (i % 3) * .12; lf.rotation.set(0, i * .8 + Math.random() * .3, .55 + Math.random() * .3); lf.castShadow = true; g.add(lf);
      }
      S.add(g);
    }
    banana(-7.4, -5.0, 1.1); banana(-6.2, -7.8, 1.25); banana(-4.6, -9.0, .95); banana(-11.5, -8.6, 1.15); banana(6.5, -8.6, 1.0);
    var fm = new THREE.MeshStandardMaterial({ map: frondTex(), transparent: true, alphaTest: .35, side: THREE.DoubleSide, roughness: .9, metalness: 0 }), barkM = pbr('palm_tree_bark', [1, 6], 0xd8d2c4);
    function palm(x, z, ht) {
      var g = new THREE.Group(); g.position.set(x, -.18, z);
      var tr = new THREE.Mesh(new THREE.CylinderGeometry(.22, .32, ht, 12), barkM); tr.position.y = ht / 2; tr.castShadow = true; g.add(tr);
      var cs = new THREE.Mesh(new THREE.CylinderGeometry(.2, .22, 1.4, 10), M(0x6f8a3a)); cs.position.y = ht + .6; g.add(cs);
      for (var i = 0; i < 12; i++) { var geo = new THREE.PlaneGeometry(3.4, .8, 10, 1), p = geo.attributes.position; for (var k = 0; k < p.count; k++) { var u = (p.getX(k) + 1.7) / 3.4; p.setY(k, p.getY(k) - u * u * 1.4); } geo.translate(1.7, 0, 0);
        var fr = new THREE.Mesh(geo, fm); fr.position.y = ht + 1.2; fr.rotation.set(0, i / 12 * 6.283, .35 + (i % 3) * .12); g.add(fr); }
      S.add(g);
    }
    palm(7, -16, 12); palm(12.5, -22, 14); palm(-17, -21, 13); palm(-4, -26, 15); palm(19, -14, 11);
    // green bushes along the fence (the painting's hedge)
    var bushM = [0x5f7a3a, 0x6d8642, 0x56703a].map(function (c) { return M(c, { roughness: 1 }); }), bG = new THREE.SphereGeometry(1, 10, 8);
    for (var bi = 0; bi < 26; bi++) { var bx = -14 + bi * 1.2 + Math.sin(bi * 3.1) * .4; if (bx > -11.6 && bx < -7.4) continue; var b = new THREE.Mesh(bG, bushM[bi % 3]); var bs = .55 + (bi * 37 % 10) / 22; b.scale.set(bs * 1.3, bs, bs); b.position.set(bx, -.18 + bs * .6, -9.1); b.castShadow = true; S.add(b); }
    // the table with the things to pass, and the little table by Caridad
    function table(pos, top, wdt, dpt) {
      var g = new THREE.Group(); g.position.set(pos[0], 0, pos[1]);
      var tp = new THREE.Mesh(new THREE.BoxGeometry(wdt, .05, dpt), pbr('rough_wood', [1, 1], 0xb08a62)); tp.position.y = top; tp.castShadow = tp.receiveShadow = true; g.add(tp);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) { var l = new THREE.Mesh(new THREE.BoxGeometry(.06, top, .06), woodM); l.position.set(s[0] * (wdt / 2 - .06), top / 2, s[1] * (dpt / 2 - .06)); l.castShadow = true; g.add(l); });
      S.add(g); return g;
    }
    table(TABLE.pos, TABLE.top, 1.5, .8); table(SIDE.pos, SIDE.top, .6, .5);
    var cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .55), new THREE.MeshStandardMaterial({ map: fabric('#efe6d2'), roughness: 1, metalness: 0 })); cloth.rotation.x = -Math.PI / 2; cloth.position.set(TABLE.pos[0], TABLE.top + .027, TABLE.pos[1]); S.add(cloth);
    // the things on the table, each in its own spot
    var slots = [[-.55, -.2], [-.2, -.22], [.15, -.2], [.5, -.2], [-.5, .18], [-.12, .2], [.25, .2], [.58, .16]];
    this.props = {}; this.home = {};
    (this.mode === 'orchestra' ? [] : (this.cfg.tray1 || [])).forEach(function (k, i) {
      var p = makeProp(k); var sl = slots[i % slots.length];
      var hp = new THREE.Vector3(TABLE.pos[0] + sl[0], TABLE.top + .03, TABLE.pos[1] + sl[1]); if (k === 'cuatro') { p.rotation.set(-Math.PI / 2 + .2, 0, .4); hp.y += .05; }
      p.position.copy(hp); S.add(p); self.props[k] = p; self.home[k] = { pos: hp.clone(), rot: p.rotation.clone() };
      p.traverse(function (x) { if (x.isMesh) x.userData.prop = k; });
    });
    // the people
    this.people = {}; this.hits = []; var L = new THREE.GLTFLoader(), people = this.people;
    function person(id, spec, extra) {
      var P = { id: id, spec: spec, g: new THREE.Group(), headY: spec.seated ? 1.42 : 1.86, extra: !!extra };
      P.g.position.set(spec.pos[0], 0, spec.pos[1]); P.g.rotation.y = spec.face * Math.PI / 180; S.add(P.g); P.baseRot = P.g.rotation.y;
      if (spec.seated) { var ch = chair(); ch.position.z = -.12; P.g.add(ch); }
      if (!extra) {
        var hit = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, spec.seated ? 1.45 : 1.9, 10), new THREE.MeshBasicMaterial({ visible: false }));
        hit.position.y = spec.seated ? .72 : .95; hit.userData.who = id; P.g.add(hit); self.hits.push(hit);
        people[id] = P;
      }
      L.load(DIR + 'lib/people/' + spec.model + '.glb', function (gl) {
        var m = gl.scene; P.model = m;
        m.traverse(function (x) {
          if (!x.isMesh) return; x.castShadow = true; x.frustumCulled = false;
          [].concat(x.material).forEach(function (mm) {
            if (!mm) return; if ('metalness' in mm) mm.metalness = 0; if (mm.map) mm.map.anisotropy = ANISO; mm.side = THREE.DoubleSide;
            var nm = (mm.name || '').toLowerCase();
            if ((spec.hide || []).some(function (h0) { return nm === h0 || nm.indexOf(h0) === 0; })) x.visible = false;
            if (nm === 'skirt' && spec.skirt) { mm.map = fabric(spec.skirt); mm.color.set(0xffffff); mm.needsUpdate = true; }
            if (nm === 'shawl' && spec.shawl) { mm.map = fabric(spec.shawl); mm.color.set(0xffffff); mm.needsUpdate = true; }
            if (spec.jacket && /_body$/.test(nm)) recolor(mm, jacketTo(spec.jacket), ANISO);
            if (spec.skin && /_(head|body)$/.test(nm)) recolor(mm, deepenSkin, ANISO);
          });
        });
        P.g.add(m); P.mixer = new THREE.AnimationMixer(m); P.acts = {};
        gl.animations.forEach(function (c) { P.acts[c.name] = P.mixer.clipAction(c); });
        var idle = P.acts.idle || P.acts.sit_idle || P.acts[Object.keys(P.acts)[0]]; if (idle) { idle.play(); idle.time = Math.random() * 4; } P.cur = idle;
        P.bones = {}; m.traverse(function (x) { if (x.isBone || /^Bip01/.test(x.name)) P.bones[x.name.replace(/_/g, ' ')] = x; });
        if (spec.scarf) self.follow(neckerchief(spec.scarf), P, 'Bip01 Neck', [0, -.02, .01], { keep: true });
        if (spec.hat) fitHat(P, m);   // David 2026-12-11: the hat sits on the skull and moves with the head (as the Sorolla fishermen)
        if (spec.guitar && self.mode !== 'orchestra') { var gt = guitarMesh(.85); P.guitar = gt; S.add(gt); self.follow(gt, P, 'Bip01 Pelvis', [.08, .2, .26], { keep: true, rot: [-.35, 0, .9], char: true }); }
      }, undefined, function (e) { if (window.console) console.warn('model', spec.model, e); });
      return P;
    }
    Object.keys(PEOPLE).forEach(function (k) { if (self.cfg.people[k]) person(k, PEOPLE[k]); });
    this.extras = EXTRAS.map(function (e, i) { return person('extra' + i, e, true); });
    // asking / hover rings on the floor
    this.ring = new THREE.Mesh(new THREE.RingGeometry(.42, .52, 40), new THREE.MeshBasicMaterial({ color: 0x2f6f73, transparent: true, opacity: .75, depthWrite: false })); this.ring.rotation.x = -Math.PI / 2; this.ring.visible = false; S.add(this.ring);
    this.ring2 = new THREE.Mesh(new THREE.RingGeometry(.42, .52, 40), new THREE.MeshBasicMaterial({ color: 0xe2a72c, transparent: true, opacity: .85, depthWrite: false })); this.ring2.rotation.x = -Math.PI / 2; this.ring2.visible = false; S.add(this.ring2);
    // Martina
    var cat = this.cat = new Cat(DIR + 'lib/martina/martina-blender.glb'); cat.root.position.set(-.4, 0, 2.7); cat.root.rotation.y = .3; S.add(cat.root);
    // the player
    this.pos = new THREE.Vector3().fromArray(START.pos); this.yaw = START.yaw; this.pitch = START.pitch; this.keys = {};
    this.controls(); this.clock = new THREE.Clock(); this.t = 0;
    window.addEventListener('resize', function () { self.resize(); });
    this.loadEl.remove(); this.ready = true; this.resize();
    if (this.pending) { var p0 = this.pending; this.pending = null; this.sync(p0); }
    if (this.pendingO) { var o0 = this.pendingO; this.pendingO = null; this.orchestra(o0[0], o0[1]); }
    var loop = function () { requestAnimationFrame(loop); self.frame(); }; loop();
  };

  Z.prototype.resize = function () {
    if (!this.r) return; var w = this.wrap.clientWidth, hh = this.wrap.clientHeight; if (!w || !hh) return;
    this.r.setSize(w, hh, false); this.cam.aspect = w / hh; this.cam.updateProjectionMatrix(); this.lastW = w;
  };

  Z.prototype.controls = function () {
    var self = this, w = this.wrap, cv = this.cv, down = null;
    w.addEventListener('keydown', function (e) { var k = e.key.toLowerCase(); if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].indexOf(k) >= 0) { self.keys[k] = true; e.preventDefault(); } });
    w.addEventListener('keyup', function (e) { self.keys[e.key.toLowerCase()] = false; });
    w.addEventListener('blur', function () { self.keys = {}; });
    cv.addEventListener('pointerdown', function (e) { w.focus({ preventScroll: true }); down = { x: e.clientX, y: e.clientY, moved: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener('pointermove', function (e) {
      self.mouse = { x: e.clientX, y: e.clientY };
      if (down) { var dx = e.clientX - down.x, dy = e.clientY - down.y; down.moved += Math.abs(dx) + Math.abs(dy); down.x = e.clientX; down.y = e.clientY;
        if (down.moved > 5) { self.yaw -= dx * .005; self.pitch = clamp(self.pitch - dy * .004, -.8, .5); } }
    });
    cv.addEventListener('pointerup', function (e) { var click = down && down.moved <= 5; down = null; if (click && self.catAt(e.clientX, e.clientY)) { self.petCat(); return; } if (click && self.onProp) { var pk = self.propAt(e.clientX, e.clientY); if (pk) { self.onProp(pk); return; } } if (click) { var who = self.whoAt(e.clientX, e.clientY); if (who && self.onPick) self.onPick(who); } });
    cv.addEventListener('pointerleave', function () { self.mouse = null; });
  };
  // Martina can be petted (David 2026-12-11): a click on her (or her name tag) makes her hop up, purr and send hearts.
  // It never counts as giving an instrument, whatever the student is holding.
  Z.prototype.catAt = function (cx, cy) {
    if (!this.ready || !this.cat || !this.cat.ready) return false; var b = this.cv.getBoundingClientRect();
    var box = new THREE.Box3().setFromObject(this.cat.root); if (box.isEmpty()) return false;
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, cam = this.cam, behind = false;
    [box.min.x, box.max.x].forEach(function (x) { [box.min.y, box.max.y].forEach(function (y) { [box.min.z, box.max.z].forEach(function (z) {
      var v = new THREE.Vector3(x, y, z).project(cam); if (v.z > 1) behind = true;
      var px = b.left + (v.x + 1) / 2 * b.width, py = b.top + (1 - v.y) / 2 * b.height; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }); }); });
    return !behind && cx >= x0 - 6 && cx <= x1 + 6 && cy >= y0 - 6 && cy <= y1 + 6;
  };
  Z.prototype.petCat = function () {
    if (!this.cat || this.dancing || (this.petUntil && this.t < this.petUntil)) return;   // a short rest between pets
    this.petUntil = this.t + 3; this.cat.goal = 'celebrate'; this.cat.until = this.t + 2.2;
    var v = this.cat.root.position.clone().setY(.6).project(this.cam), w = this.wrap;
    for (var i = 0; i < 4; i++) { var e = h('div', 'z3-hearts', '♥', w); e.style.left = ((v.x + 1) / 2 * w.clientWidth + (i - 1.5) * 18) + 'px'; e.style.top = ((1 - v.y) / 2 * w.clientHeight) + 'px'; e.style.animationDelay = (i * .12) + 's'; (function (n) { setTimeout(function () { n.remove(); }, 2200); })(e); }
    try { if (localStorage.getItem('dg-muted') !== '1') { var a = new Audio(this.base + 'audio/martina/ronroneo.mp3'); a.volume = .7; var p = a.play(); if (p && p.catch) p.catch(function () {}); } } catch (x) {}
  };
  Z.prototype.whoAt = function (cx, cy) {
    if (!this.ready) return null; var b = this.cv.getBoundingClientRect(); if (cx < b.left || cx > b.right || cy < b.top || cy > b.bottom) return null;
    var v = new THREE.Vector2((cx - b.left) / b.width * 2 - 1, -(cy - b.top) / b.height * 2 + 1), rc = new THREE.Raycaster(); rc.setFromCamera(v, this.cam);
    var hit = rc.intersectObjects(this.hits, false)[0]; return hit ? hit.object.userData.who : null;
  };

  /* ---- props that ride on a bone: position = the bone's world position + an offset in the character's frame */
  Z.prototype.follow = function (obj, P, bone, off, o) {
    o = o || {}; if (!obj.parent) this.S.add(obj);
    this.follows = this.follows.filter(function (f) { return f.obj !== obj; });
    this.follows.push({ obj: obj, P: P, bone: bone, off: new THREE.Vector3().fromArray(off), rot: o.rot || [0, 0, 0], keep: o.keep, upright: o.upright, char: o.char, blend: o.blend ? { from: obj.position.clone(), t0: this.t, dur: o.blend } : null });
  };
  Z.prototype.unfollow = function (obj) { this.follows = this.follows.filter(function (f) { return f.obj !== obj; }); };
  Z.prototype.updateFollows = function () {
    var self = this, v = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler();
    this.follows.forEach(function (f) {
      var b = f.P.bones && f.P.bones[f.bone]; if (!b) return;
      b.getWorldPosition(v); var yaw = f.P.g.rotation.y;
      var off = f.off.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
      var target = v.add(off);
      if (f.blend) { var k = ease((self.t - f.blend.t0) / f.blend.dur); if (k >= 1) f.blend = null; else { var arc = Math.sin(k * Math.PI) * .35; target = f.blend.from.clone().lerp(target, k); target.y += arc; } }
      f.obj.position.copy(target);
      e.set(f.rot[0], yaw + f.rot[1], f.rot[2], 'YXZ'); f.obj.quaternion.setFromEuler(e);
    });
  };

  /* ---- extra bone turns on top of the animation (arms raised to drink, a head shake...), axes in the character's frame:
     +X = the character's left, +Y = up, +Z = forward. Turning an upper arm about X by a negative angle lifts it forward. */
  Z.prototype.pose = function (P, list, dur) { P.pose = { list: list, t0: this.t, dur: dur || 0 }; };
  Z.prototype.applyPose = function (P) {
    var ps = P.pose; if (!ps || !P.bones) return;
    var el = this.t - ps.t0; if (ps.dur && el > ps.dur) { P.pose = null; return; }
    var env = ps.dur ? Math.min(ease(el / .45), ease((ps.dur - el) / .45)) : ease(el / .45);
    var charQ = new THREE.Quaternion(); P.g.getWorldQuaternion(charQ);
    var pq = new THREE.Quaternion(), ax = new THREE.Vector3(), rq = new THREE.Quaternion(), t = this.t;
    ps.list.forEach(function (it) {
      var b = P.bones[it[0]]; if (!b || !b.parent) return;
      var ang = (typeof it[2] === 'function' ? it[2](el, t) : it[2]) * env;
      b.parent.updateWorldMatrix(true, false); b.parent.getWorldQuaternion(pq);
      ax.fromArray(it[1]).applyQuaternion(charQ).applyQuaternion(pq.invert()).normalize();
      rq.setFromAxisAngle(ax, ang); b.quaternion.premultiply(rq); b.updateMatrixWorld(true);
    });
  };

  /* ---- sounds */
  Z.prototype.sound = function (name, vol, loops) {
    if (muted) return; var self = this, n = 0;
    var go = function () { var a = new Audio(self.base + 'audio/juego/m08-3d/' + name + '.mp3'); a.volume = vol == null ? .9 : vol; var p = a.play(); if (p && p.catch) p.catch(function () {}); n++; if (loops && n < loops) a.onended = go; };
    go();
  };
  Z.prototype.notes = function (P, sym) {
    var v = P.g.position.clone().setY(P.headY + .1).project(this.cam), w = this.wrap;
    for (var i = 0; i < 3; i++) { var e = h('div', 'z3-note', sym || '♪', w); e.style.left = ((v.x + 1) / 2 * w.clientWidth + (i - 1) * 22) + 'px'; e.style.top = ((1 - v.y) / 2 * w.clientHeight) + 'px'; e.style.animationDelay = i * .25 + 's'; setTimeout(function (x) { x.remove(); }.bind(null, e), 2200); }
  };

  /* ---- the reactions, one per thing (David: the güiro is played, the flower is worn, the drink gets a sip, the plates are stacked) */
  var UA = [1, 0, 0];   // about the character's left-right axis
  Z.prototype.react = function (who, obj, also, instant) {
    if (!this.ready) { (this.pending = this.pending || []).push({ who: who, obj: obj, also: also }); return; }
    var self = this, P = this.people[who], p = this.props[obj]; if (!P || !p) return;
    this.given[obj] = who;
    var fly = instant ? 0 : .8;
    if (obj === 'guiro') {          // Chucho plays the güiro: gourd in the left hand, the scraper in the right, scraping in rhythm
      this.follow(p, P, 'Bip01 L Hand', [-.13, .0, .04], { rot: [0, 0, .15], blend: fly });
      var st = p.userData.stick; this.S.add(st); st.position.copy(p.position); this.follow(st, P, 'Bip01 R Hand', [.05, .0, .05], { rot: [0, 0, 1.4], blend: fly });
      if (!instant) setTimeout(function () {
        self.pose(P, [['Bip01 L UpperArm', UA, -1.0], ['Bip01 L UpperArm', [0, 1, 0], -.6], ['Bip01 L Forearm', UA, -.5],
                      ['Bip01 R UpperArm', UA, -1.0], ['Bip01 R UpperArm', [0, 1, 0], .6], ['Bip01 R Forearm', UA, -.5], ['Bip01 R Forearm', [0, 1, 0], function (e) { return .3 * Math.sin(e * 9.5); }]], 4.6);
        self.sound('guiro', .9, 2); self.notes(P);
      }, fly * 1000);
    } else if (obj === 'flor') {    // Lola puts the flower in her hair, and it stays there
      this.follow(p, P, 'Bip01 Head', [.08, .12, -.01], { rot: [0, 0, .5], blend: fly ? 1.1 : 0, keep: true });
      if (!instant) { this.pose(P, [['Bip01 R UpperArm', UA, -1.4], ['Bip01 R Forearm', UA, -1.7]], 2.0); setTimeout(function () { self.notes(P, '✿'); }, 900); }
    } else if (obj === 'bebida') {  // don Anselmo takes a sip
      this.follow(p, P, 'Bip01 R Hand', [0, -.02, .06], { blend: fly });
      if (!instant) setTimeout(function () {
        self.pose(P, [['Bip01 R UpperArm', UA, -.85], ['Bip01 R Forearm', UA, -1.55], ['Bip01 Head', UA, .18]], 3.2);
        setTimeout(function () { self.sound('sorbo', .9); }, 900);
      }, fly * 1000);
    } else if (obj === 'plato') {   // the plates go to Caridad's little table and are stacked neatly, one by one
      var pl = p.userData.plates, base = new THREE.Vector3(SIDE.pos[0], SIDE.top + .03, SIDE.pos[1]);
      this.unfollow(p); p.position.set(0, 0, 0); p.rotation.set(0, 0, 0);
      pl.forEach(function (q, i) {
        var from = self.home.plato.pos.clone().add(new THREE.Vector3(0, i * .016, 0)), to = base.clone().add(new THREE.Vector3(0, i * .018, 0));
        self.S.attach(q);
        if (instant) { q.position.copy(to); return; }
        q.position.copy(from); self.fx.push({ obj: q, from: from, to: to, t0: self.t + i * .55, dur: .55, arc: .5 });
      });
      if (!instant) { this.sound('platos', .9); this.pose(P, [['Bip01 Head', UA, .3]], 1.4); }
    } else if (obj === 'maracas') { // Tomás shakes the maracas (he puts his guitar down against the chair)
      var pr = p.userData.pair; this.S.attach(pr[0]); this.S.attach(pr[1]);
      this.follow(pr[0], P, 'Bip01 L Hand', [0, .0, .04], { rot: [-.4, 0, 0], blend: fly });
      this.follow(pr[1], P, 'Bip01 R Hand', [0, .0, .04], { rot: [-.4, 0, 0], blend: fly });
      if (P.guitar) { this.unfollow(P.guitar); var gp = P.g.position.clone().add(new THREE.Vector3(.35, .0, .1).applyAxisAngle(new THREE.Vector3(0, 1, 0), P.g.rotation.y)); P.guitar.position.set(gp.x, .45, gp.z); P.guitar.rotation.set(-.25, P.g.rotation.y + 1.2, 0); }
      if (!instant) setTimeout(function () {
        var sh = function (e) { return -1.2 + .35 * Math.sin(e * 15); };
        self.pose(P, [['Bip01 L UpperArm', UA, -.6], ['Bip01 L Forearm', UA, sh], ['Bip01 R UpperArm', UA, -.6], ['Bip01 R Forearm', UA, function (e) { return -1.2 + .35 * Math.sin(e * 15 + 1.6); }]], 3.6);
        self.sound('maracas', .9, 3); self.notes(P);
      }, fly * 1000);
    } else if (obj === 'pastel') {  // Rafael takes the cake and bows his thanks
      this.follow(p, P, 'Bip01 L Hand', [0, .02, .1], { blend: fly });
      if (!instant) setTimeout(function () { self.pose(P, [['Bip01 L UpperArm', UA, -.5], ['Bip01 L Forearm', UA, -1.2], ['Bip01 Spine1', UA, .22], ['Bip01 Head', UA, .2]], 2.4); }, fly * 1000);
    } else if (obj === 'vaso') {    // Pepe and Lola take the glasses and drink a toast
      var vv = p.userData.pair, other = this.people[(also && also[0]) || 'lola'];
      this.S.attach(vv[0]); this.S.attach(vv[1]);
      this.follow(vv[0], P, 'Bip01 R Hand', [0, -.02, .05], { blend: fly });
      if (other) this.follow(vv[1], other, 'Bip01 R Hand', [0, -.02, .05], { blend: fly });
      if (!instant) setTimeout(function () {
        var up = [['Bip01 R UpperArm', UA, -1.35], ['Bip01 R Forearm', UA, -.6]];
        self.pose(P, up, 2.6); if (other) self.pose(other, up, 2.6);
        setTimeout(function () { self.sound('brindis', .9); }, 700);
      }, fly * 1000);
    }
  };
  Z.prototype.shake = function (who) {   // a polite "no": a small shake of the head
    var P = this.people[who]; if (!P || !this.ready) return;
    this.pose(P, [['Bip01 Head', [0, 1, 0], function (e) { return .38 * Math.sin(e * 13); }]], 1.1);
  };
  Z.prototype.sync = function (list) {   // put things where they belong after a reload (no animation)
    if (!this.ready) { this.pending = list.slice(); return; }
    var self = this; list.forEach(function (x) { if (!self.given[x.obj]) self.react(x.who, x.obj, x.also, true); });
  };
  Z.prototype.reset = function () {
    if (!this.ready) { this.pending = []; return; }
    var self = this;
    Object.keys(this.props).forEach(function (k) {
      var p = self.props[k], hm = self.home[k];
      if (p.userData.stick) { self.unfollow(p.userData.stick); if (p.userData.stick.parent) p.userData.stick.parent.remove(p.userData.stick); }
      (p.userData.pair || []).forEach(function (x, i) { self.unfollow(x); p.add(x); x.position.set((i ? 1 : -1) * (k === 'vaso' ? .07 : .06), 0, 0); x.rotation.set(0, 0, k === 'maracas' ? (i ? .5 : -.5) : 0); });
      (p.userData.plates || []).forEach(function (x, i) { p.add(x); x.position.set(0, i * .016, 0); x.rotation.set(0, 0, 0); });
      self.unfollow(p); p.position.copy(hm.pos); p.rotation.copy(hm.rot);
    });
    this.fx = []; this.given = {};
    var tm = this.people.tomas; if (tm && tm.guitar) this.follow(tm.guitar, tm, 'Bip01 Pelvis', [.08, .2, .26], { keep: true, rot: [-.35, 0, .9] });
    Object.keys(this.people).forEach(function (k) { self.people[k].pose = null; });
    this.cat.goal = 'sit'; this.cat.until = 0; this.dancing = false; this.cat.root.position.set(-.4, 0, 2.7);
  };

  /* ---- Round 2 · La orquesta del patio (David 2026-12-11: "the patio orchestra should be animated as well in 3D").
     The instruments lie in the yard; click one to pick it up (it rides at the bottom of your view), then click the musician.
     Once given, the musician keeps playing it. z.orchestra(items, placed)  z.carry(k)  z.give(who, k)  z.band() */
  var YARD = { guiro: [-2.4, -4.4, .5], maracas: [3.1, -5.0, -.4], cuatro: [-5.2, -3.9, 1.2], tambor: [5.3, -4.1, 0], guitarra: [.9, -6.3, -.8] };
  Z.prototype.orchestra = function (items, placed) {
    if (!this.ready) { this.pendingO = [items, placed]; return; }
    var self = this; this.items2 = items; this.held = null;
    if (!this.heldEl) this.heldEl = h('div', 'z3-held', '', this.wrap);
    this.r2 = this.r2 || {};
    items.forEach(function (it) {
      var k = it.obj, p = self.r2[k];
      if (!p) {
        p = makeProp(k); var y = YARD[k] || [0, -5, 0];
        p.position.set(y[0], -.18 + (k === 'tambor' ? 0 : .03), y[1]);
        if (k === 'cuatro' || k === 'guitarra') p.rotation.set(-Math.PI / 2, 0, y[2]); else p.rotation.y = y[2];
        if (k === 'guiro' || k === 'maracas') p.scale.setScalar(1.6);
        self.S.add(p); self.r2[k] = p; p.userData.home = { pos: p.position.clone(), rot: p.rotation.clone(), sc: p.scale.x };
        p.traverse(function (x) { if (x.isMesh) x.userData.prop = k; });
        var L = h('div', 'z3-l prop', '', self.wrap); L.textContent = self.cfg.objects[k] ? self.cfg.objects[k].name : k; L.dataset.prop = k;
        L.addEventListener('click', function () { if (self.onProp) self.onProp(k); }); p.userData.label = L;
      }
      if (placed.indexOf(it.who) >= 0) self.give(it.who, k, true);
    });
  };
  Z.prototype.propAt = function (cx, cy) {
    if (!this.ready || !this.r2) return null; var b = this.cv.getBoundingClientRect(); if (cx < b.left || cx > b.right || cy < b.top || cy > b.bottom) return null;
    var v = new THREE.Vector2((cx - b.left) / b.width * 2 - 1, -(cy - b.top) / b.height * 2 + 1), rc = new THREE.Raycaster(); rc.setFromCamera(v, this.cam);
    var self = this, list = []; Object.keys(this.r2).forEach(function (k) { if (!self.r2[k].userData.given && self.held !== k) list.push(self.r2[k]); });
    var hit = rc.intersectObjects(list, true)[0]; return hit ? hit.object.userData.prop : null;
  };
  Z.prototype.carry = function (k) {
    var self = this;
    if (this.held && this.held !== k) this.putBack(this.held);
    this.held = k; var p = this.r2[k]; this.unfollow(p); p.scale.setScalar(1);
    this.heldEl.style.display = 'block'; this.heldEl.textContent = '✋ ' + (this.cfg.objects[k] ? this.cfg.objects[k].name : k);
    this.sound('maracas', .25);
  };
  Z.prototype.putBack = function (k) { var p = this.r2[k], hm = p.userData.home; p.position.copy(hm.pos); p.rotation.copy(hm.rot); p.scale.setScalar(hm.sc); if (this.held === k) { this.held = null; this.heldEl.style.display = 'none'; } };
  var PLAY = {
    guiro:    { hand: [['Bip01 L Hand', [-.13, 0, .04], [0, 0, .15]]], pose: [['Bip01 L UpperArm', UA, -1.0], ['Bip01 L UpperArm', [0, 1, 0], -.6], ['Bip01 L Forearm', UA, -.5], ['Bip01 R UpperArm', UA, -1.0], ['Bip01 R UpperArm', [0, 1, 0], .6], ['Bip01 R Forearm', UA, -.5], ['Bip01 R Forearm', [0, 1, 0], function (e) { return .3 * Math.sin(e * 9.5); }]], sfx: 'guiro' },
    maracas:  { pose: [['Bip01 L UpperArm', UA, -.7], ['Bip01 L Forearm', UA, function (e) { return -1.2 + .35 * Math.sin(e * 15); }], ['Bip01 R UpperArm', UA, -.7], ['Bip01 R Forearm', UA, function (e) { return -1.2 + .35 * Math.sin(e * 15 + 1.6); }]], sfx: 'maracas' },
    cuatro:   { body: ['Bip01 Spine1', [.06, -.02, .2], [-.25, 0, .95]], pose: [['Bip01 L UpperArm', UA, -.75], ['Bip01 L UpperArm', [0, 1, 0], -.5], ['Bip01 L Forearm', UA, -1.3], ['Bip01 R UpperArm', UA, -.35], ['Bip01 R Forearm', UA, function (e) { return -1.05 + .28 * Math.sin(e * 11); }]], sfx: 'rasgueo' },
    guitarra: { body: ['Bip01 Pelvis', [.08, .2, .26], [-.35, 0, .9]], pose: [['Bip01 L UpperArm', UA, -.55], ['Bip01 L Forearm', UA, -1.2], ['Bip01 R Forearm', UA, function (e) { return -.9 + .25 * Math.sin(e * 10); }]], sfx: 'rasgueo' },
    tambor:   { body: ['Bip01 Pelvis', [0, .12, .34], [0, 0, 0]], pose: [['Bip01 L UpperArm', UA, -.45], ['Bip01 L Forearm', UA, function (e) { return -.9 + .3 * Math.max(0, Math.sin(e * 12)); }], ['Bip01 R UpperArm', UA, -.45], ['Bip01 R Forearm', UA, function (e) { return -.9 + .3 * Math.max(0, Math.sin(e * 12 + 2.1)); }]], sfx: 'bongo' }
  };
  Z.prototype.give = function (who, k, instant) {
    var P = this.people[who], p = this.r2[k], pl = PLAY[k]; if (!P || !p || !pl) return;
    if (this.held === k) { this.held = null; this.heldEl.style.display = 'none'; }
    p.userData.given = who; p.scale.setScalar(1); if (p.userData.label) p.userData.label.style.display = 'none';
    var self = this, fly = instant ? 0 : .8;
    if (k === 'guiro') { this.follow(p, P, pl.hand[0][0], pl.hand[0][1], { rot: pl.hand[0][2], blend: fly }); var st = p.userData.stick; this.S.add(st); this.follow(st, P, 'Bip01 R Hand', [.05, 0, .05], { rot: [0, 0, 1.4], blend: fly }); }
    else if (k === 'maracas') { var pr = p.userData.pair; this.S.attach(pr[0]); this.S.attach(pr[1]); this.follow(pr[0], P, 'Bip01 L Hand', [0, 0, .04], { rot: [-.4, 0, 0], blend: fly }); this.follow(pr[1], P, 'Bip01 R Hand', [0, 0, .04], { rot: [-.4, 0, 0], blend: fly }); }
    else this.follow(p, P, pl.body[0], pl.body[1], { rot: pl.body[2], blend: fly, char: true });
    setTimeout(function () { self.pose(P, pl.pose, 0); P.playing = k; if (!instant) { self.sound(pl.sfx, .8, 2); self.notes(P); } }, fly * 1000);
    P.spec.dance = 0;
  };
  Z.prototype.frameOrchestra = function () {
    var self = this, w = this.wrap.clientWidth, hh = this.wrap.clientHeight;
    if (this.held) {   // the instrument you carry rides at the bottom of your view
      var p = this.r2[this.held], fw = new THREE.Vector3(0, 0, -1).applyQuaternion(this.cam.quaternion), rt = new THREE.Vector3(1, 0, 0).applyQuaternion(this.cam.quaternion), up = new THREE.Vector3(0, 1, 0).applyQuaternion(this.cam.quaternion);
      p.position.copy(this.cam.position).addScaledVector(fw, .75).addScaledVector(rt, .28).addScaledVector(up, -.3);
      p.rotation.set(this.pitch, this.yaw + .6, this.held === 'cuatro' || this.held === 'guitarra' ? .9 : 0, 'YXZ');
    }
    Object.keys(this.r2 || {}).forEach(function (k) {
      var p = self.r2[k], L = p.userData.label; if (!L) return;
      if (p.userData.given || self.held === k) { L.style.display = 'none'; return; }
      var v = p.position.clone().setY(p.position.y + .55).project(self.cam);
      if (v.z > 1 || Math.abs(v.x) > 1.1 || Math.abs(v.y) > 1.1) L.style.display = 'none'; else { L.style.display = ''; L.style.left = ((v.x + 1) / 2 * w) + 'px'; L.style.top = ((1 - v.y) / 2 * hh) + 'px'; }
    });
    if (this.banding && this.t - (this.lastBandSfx || 0) > 7) { this.lastBandSfx = this.t; var ks = ['guiro', 'maracas', 'rasgueo', 'bongo']; this.sound(ks[Math.floor(this.t) % 4], .35); }
  };
  Z.prototype.band = function () {   // every musician plays, the son swells, Martina dances
    if (!this.ready) return; this.banding = true; this.musOn = true; this.music(true); if (this.mus) this.mus.volume = .55;
    var self = this; Object.keys(this.people).forEach(function (k) { var P = self.people[k]; if (P.playing) self.notes(P); });
    this.finale();
  };
  Z.prototype.finale = function () {   // Martina dances in the middle of the floor, the dancers dance on
    if (!this.ready) return; var self = this;
    this.dancing = true; this.dance0 = this.t; this.cat.goal = 'celebrate'; this.cat.until = this.t + 30;
    this.sound('maracas', .6, 2);
    var v = this.cat.root.position.clone().setY(.6).project(this.cam), w = this.wrap;
    for (var i = 0; i < 5; i++) { var e = h('div', 'z3-hearts', '♥', w); e.style.left = ((v.x + 1) / 2 * w.clientWidth + (i - 2) * 18) + 'px'; e.style.top = ((1 - v.y) / 2 * w.clientHeight) + 'px'; e.style.animationDelay = i * .15 + 's'; setTimeout(function (x) { x.remove(); }.bind(null, e), 2400); }
    try { var a = new Audio(this.base + 'audio/martina/fiesta-m08.mp3'); a.volume = .8; if (!muted) { var p = a.play(); if (p && p.catch) p.catch(function () {}); } } catch (x) {}
  };

  Z.prototype.frame = function () {
    if (!this.wrap.isConnected) { this.clock.getDelta(); if (this.mus && !this.mus.paused) this.mus.pause(); return; }        // not on the page (Round 2): sleep, music off
    if (this.wrap.clientWidth !== this.lastW) this.resize();
    var dt = Math.min(this.clock.getDelta(), .05), K = this.keys, self = this; this.t += dt;
    var turn = (K.a || K.arrowleft ? 1 : 0) - (K.d || K.arrowright ? 1 : 0), go = (K.w || K.arrowup ? 1 : 0) - (K.s || K.arrowdown ? 1 : 0);
    this.yaw += turn * 1.6 * dt;
    if (go) {
      var nx = this.pos.x - Math.sin(this.yaw) * go * 2.4 * dt, nz = this.pos.z - Math.cos(this.yaw) * go * 2.4 * dt;
      var blocked = Object.keys(this.people).concat(this.extras.map(function (e) { return e.id; })).some(function (k) { var P = self.people[k] || self.extras[+k.slice(5)]; return P && Math.hypot(P.g.position.x - nx, P.g.position.z - nz) < .55; })
        || (Math.abs(nx - TABLE.pos[0]) < 1.05 && Math.abs(nz - TABLE.pos[1]) < .7);
      if (!blocked) { this.pos.x = clamp(nx, -5.2, 5.2); this.pos.z = clamp(nz, -2.5, 6.0); }
    }
    this.cam.position.copy(this.pos); this.cam.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    // the dancers: the zapateo step (a quick stamping bounce and a sway), stronger at the finale
    var all = Object.keys(this.people).map(function (k) { return self.people[k]; }).concat(this.extras);
    all.forEach(function (P) {
      if (P.mixer) P.mixer.update(dt);
      var d = P.spec.dance;
      if (d) {
        var amp = self.dancing ? 1.4 : 1, ph = d === 1 ? 0 : 1.3;
        P.g.position.y = Math.abs(Math.sin(self.t * 5.2 + ph)) * .035 * amp;
        P.g.rotation.y = P.baseRot + Math.sin(self.t * 1.3 + ph) * .22 * amp;
        if (P.bones && !P.pose) {
          if (d === 1) self.applyPoseList(P, [['Bip01 L UpperArm', UA, .45], ['Bip01 R UpperArm', UA, .45], ['Bip01 L Forearm', [0, 1, 0], .9], ['Bip01 R Forearm', [0, 1, 0], -.9], ['Bip01 Spine1', UA, .12]]);   // hands behind his back
          else self.applyPoseList(P, [['Bip01 L UpperArm', [0, 0, 1], .5], ['Bip01 R UpperArm', [0, 0, 1], -.5], ['Bip01 L Forearm', UA, -.4], ['Bip01 R Forearm', UA, -.4]]);                        // holding out her skirt
        }
      }
      if (P.spec.lean && !P.pose) P.g.rotation.z = -.04;
      self.applyPose(P);
    });
    this.updateFollows();
    if (this.mode === 'orchestra') this.frameOrchestra();
    // flying things (the plates to Caridad's table)
    this.fx = this.fx.filter(function (f) {
      var k = (self.t - f.t0) / f.dur; if (k < 0) return true;
      var e = ease(k); f.obj.position.copy(f.from).lerp(f.to, e); f.obj.position.y += Math.sin(Math.min(k, 1) * Math.PI) * f.arc;
      return k < 1;
    });
    // Martina: sits by the table; at the finale she dances in a circle in the middle of the floor
    if (this.dancing) { var a = (this.t - this.dance0) * .9; this.cat.root.position.set(Math.sin(a) * .9, Math.abs(Math.sin(this.t * 6)) * .06, 1.2 + Math.cos(a) * .6); this.cat.root.rotation.y = a + Math.PI / 2; }
    this.cat.update(dt, this.t);
    // name tags over the heads; rings for the guest who asks and the one under the mouse
    var w = this.wrap.clientWidth, hh = this.wrap.clientHeight, hov = this.mouse ? this.whoAt(this.mouse.x, this.mouse.y) : null, asking = null, over = null;
    this.cv.classList.toggle('hot', !!hov || (this.mouse && this.catAt(this.mouse.x, this.mouse.y)) || (this.mode === 'orchestra' && this.mouse && !!this.propAt(this.mouse.x, this.mouse.y)));
    Object.keys(this.people).forEach(function (k) {
      var P = self.people[k], L = self.labels[k]; if (!L) return;
      var v = P.g.position.clone().setY(P.headY + .32).project(self.cam);
      if (v.z > 1 || Math.abs(v.x) > 1.15 || Math.abs(v.y) > 1.15) { L.style.display = 'none'; } else { L.style.display = ''; L.style.left = ((v.x + 1) / 2 * w) + 'px'; L.style.top = ((1 - v.y) / 2 * hh) + 'px'; }
      if (L.classList.contains('asking')) asking = P; if (L.classList.contains('over') || hov === k) over = P;
    });
    [[this.ring, asking], [this.ring2, over]].forEach(function (rp) { var R = rp[0], P = rp[1]; R.visible = !!P; if (P) { R.position.set(P.g.position.x, .015, P.g.position.z); R.material.opacity = .55 + .3 * Math.sin(self.t * 4); } });
    var cv2 = this.cat.root.position.clone().setY(.75).project(this.cam), CL = this.catLabel;
    if (cv2.z > 1 || Math.abs(cv2.x) > 1.1) CL.style.display = 'none'; else { CL.style.display = ''; CL.style.left = ((cv2.x + 1) / 2 * w) + 'px'; CL.style.top = ((1 - cv2.y) / 2 * hh) + 'px'; }
    // quality fallback on slow laptops
    this.fpsN = (this.fpsN || 0) + 1; this.fpsT = (this.fpsT || 0) + dt;
    if (this.fpsT > 4) { var fps = this.fpsN / this.fpsT; this.fps = fps; this.fpsN = this.fpsT = 0;
      if (fps < 38 && !this.lowQ) { this.lowQ = true; this.r.setPixelRatio(1); this.sun.shadow.mapSize.set(1024, 1024); if (this.sun.shadow.map) { this.sun.shadow.map.dispose(); this.sun.shadow.map = null; } this.resize(); } }
    this.r.render(this.S, this.cam);
  };
  Z.prototype.applyPoseList = function (P, list) { var save = P.pose; P.pose = { list: list, t0: -1e9, dur: 0 }; this.applyPose(P); P.pose = save; };

  // three.js + the loader, once per page
  var waiting = null;
  function script(src) { return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
  function load(cb) {
    if (THREE && THREE.GLTFLoader) { cb(true); return; }
    if (window.THREE && window.THREE.GLTFLoader) { THREE = window.THREE; cb(true); return; }
    if (waiting) { waiting.push(cb); return; } waiting = [cb];
    var p = window.THREE ? Promise.resolve() : script(DIR + 'lib/three.min.js');
    p.then(function () { THREE = window.THREE; return THREE.GLTFLoader ? null : script(DIR + 'lib/gltf-loader.js'); })
      .then(function () { var w = waiting; waiting = null; w.forEach(function (f) { f(!!(THREE && THREE.GLTFLoader)); }); })
      .catch(function () { var w = waiting; waiting = null; w.forEach(function (f) { f(false); }); });
  }
  function webgl() { try { var c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } }
  window.Zapateo3D = Z; window.Zapateo3D.supported = webgl;
})();
