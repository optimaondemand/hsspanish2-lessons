/* cuaderno-m09.js · "El cuaderno completo" (Spanish 2 S2, Módulo 9, Lesson 9.07: the review game). FIRST DRAFT 2026-12-09.
   The eight module paintings of the semester lie open as the pages of one sketchbook. Sentence cards come one at a time; the
   student drags a card (or clicks it, then a page) to the module that taught it. On the right page the student decides whether the
   verb in [brackets] is right, and fixes it if it is not (choose from three; "📖 See all the (tense) forms" opens after a 2nd wrong answer).
   A full page gets its stamp; when every card is placed, the ninth page opens: "Mi historia", the student's own page (it shows
   the four parts written in Lesson 9.04 if this browser saved them).
   Markup: <div class="cuaderno-completo" data-cfg="m09/cuaderno-m09.json"></div> (relative to the s2/ folder; data-base overrides)
   Events: 'martina:celebrate' at each full page; 'mw-game' (window) at the end. Debug: ?ccdebug -> window.__cc. Plain-text feedback. */
(function () {
  'use strict';
  var CSS = '' +
    '.cc{font-family:Lato,"Segoe UI",Arial,sans-serif;color:#3b2a1a;margin:12px 0}' +
    '.cc-top{display:flex;gap:16px;align-items:stretch;margin-bottom:14px;flex-wrap:wrap}' +
    '.cc-tray{flex:1 1 380px;background:#5a3a25;border-radius:8px;padding:14px;color:#f3e6cc;position:relative}' +
    '.cc-tray small{display:block;font-size:13px;opacity:.85;margin-bottom:8px}' +
    '.cc-card{background:#fffdf7;color:#3b2a1a;border:1px solid #d9c9a6;border-radius:4px;padding:12px 16px;font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:23px;' +
    'box-shadow:2px 4px 0 rgba(0,0,0,.25);cursor:grab;transform:rotate(-1deg);user-select:none}' +
    '.cc-card.sel{outline:4px solid #e2c27a}.cc-card .v{background:#fff3cf;border-bottom:2px solid #b27a12;padding:0 3px;font-weight:bold}' +
    '.cc-side{flex:1 1 300px;background:#fbf6ea;border:1px solid #d9c9a6;border-top:5px solid #2f6f73;border-radius:6px;padding:12px 14px;min-height:120px}' +
    '.cc-fb{font-size:17px;min-height:24px;margin:4px 0}.cc-q{font-weight:bold;margin:4px 0 8px}' +
    '.cc-btns{display:flex;flex-wrap:wrap;gap:8px}.cc-btns button{font:inherit;font-size:18px;background:#fff;border:1px solid #d9c9a6;border-bottom:3px solid #c9b58a;border-radius:8px;padding:6px 14px;cursor:pointer;color:#3b2a1a}' +
    '.cc-btns button.no{background:#fbe9e4;border-color:#c0392b;text-decoration:line-through}' +
    '.cc-formsbtn{font:inherit;font-size:15px;background:#eef5f4;border:1px solid #2f6f73;color:#2f6f73;border-radius:999px;padding:4px 12px;cursor:pointer;margin-top:8px}' +
    '.cc-forms{display:none;margin-top:8px;background:#fffaf0;border:1px solid #d9c9a6;border-left:6px solid #2f6f73;border-radius:6px;padding:8px 12px}' +
    '.cc-forms.show{display:block}.cc-forms h4{font-family:Garamond,Georgia,serif;font-size:19px;margin:0 0 4px}.cc-forms table{border-collapse:collapse;font-size:17px;background:#fff}' +
    '.cc-forms td{padding:3px 10px;border-bottom:1px solid #eadfc4}.cc-forms td:first-child{color:#6b5d4a;font-size:14px}.cc-forms td b{color:#a5482b}.cc-forms p{margin:4px 0 0;font-size:14px}' +
    '.cc-book{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;background:#e9dfc9;padding:14px;border-radius:6px;box-shadow:inset 0 0 0 2px #d8c8a4}' +
    '@media (max-width:860px){.cc-book{grid-template-columns:repeat(2,minmax(0,1fr))}}' +
    '.cc-page{background:#fbf6ea;border:1px solid #d9c9a6;border-radius:3px;padding:8px 8px 10px;min-height:230px;position:relative;cursor:pointer;transition:box-shadow .2s,transform .2s;box-shadow:2px 3px 0 rgba(107,81,55,.18)}' +
    '.cc-page img{display:block;width:100%;height:96px;object-fit:cover;border:4px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,.25)}' +
    '.cc-page h5{font-family:Garamond,Georgia,serif;font-size:16px;margin:6px 0 2px;line-height:1.2}' +
    '.cc-page .g{display:none;font-size:12.5px;color:#2f6f73;font-weight:bold}.cc-page.showg .g{display:block}' +
    '.cc-page ul{list-style:none;margin:6px 0 0;padding:0;font-size:14px;line-height:1.35}.cc-page li{margin:3px 0;padding-left:14px;position:relative}' +
    '.cc-page li:before{content:"\\270E";position:absolute;left:0;color:#a5482b;font-size:11px}' +
    '.cc-page.over,.cc-page:hover{box-shadow:0 0 0 3px #2f6f73;transform:translateY(-2px)}.cc-page.bad{animation:ccshake .4s}' +
    '@keyframes ccshake{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}' +
    '.cc-page .stamp{display:none;position:absolute;right:8px;top:8px;background:#2A9D5C;color:#fff;border-radius:999px;font-weight:bold;font-size:13px;padding:2px 9px;transform:rotate(8deg)}' +
    '.cc-page.full .stamp{display:block}' +
    '.cc-last{display:none;margin-top:16px;background:#fffdf7;border:2px dashed #b27a12;border-radius:6px;padding:16px 20px}' +
    '.cc-last.show{display:block}.cc-last h4{font-family:Garamond,Georgia,serif;font-size:28px;margin:0 0 6px}' +
    '.cc-last img{float:right;width:200px;margin:0 0 8px 14px;border:5px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.3)}' +
    '.cc-last .mine{font-family:Garamond,Georgia,serif;font-size:20px;line-height:1.6;white-space:pre-wrap;background:#fff;border:1px solid #eadfc4;padding:10px 14px;margin-top:8px}' +
    '.cc-prog{font-size:13px;opacity:.85;margin-top:8px}.cc-credit{font-size:11.5px;color:#6b5d4a;font-style:italic;margin-top:6px}';

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // card text: the verb sits in [brackets]
  function fill(node, text, form) {
    node.textContent = '';
    var m = text.match(/^(.*)\[(.+?)\](.*)$/);
    if (!m) { node.textContent = text; return; }
    node.appendChild(document.createTextNode(m[1])); node.appendChild(el('span', 'v', form || m[2])); node.appendChild(document.createTextNode(m[3]));
  }
  function plainCard(text, form) { var m = text.match(/^(.*)\[(.+?)\](.*)$/); return m ? m[1] + (form || m[2]) + m[3] : text; }

  function Game(root, cfgPath, base) {
    this.root = root; root.classList.add('cc'); var self = this;
    fetch(base + cfgPath).then(function (r) { if (!r.ok) throw new Error('cfg ' + r.status); return r.json(); })
      .then(function (c) { self.cfg = c; self.build(); })
      .catch(function (e) { root.textContent = 'The game could not load (' + e.message + ').'; });
  }

  Game.prototype.build = function () {
    var c = this.cfg, r = this.root, self = this;
    if (!document.getElementById('cc-css')) { var st = el('style'); st.id = 'cc-css'; st.textContent = CSS; document.head.appendChild(st); }
    r.innerHTML = '';
    var top = el('div', 'cc-top'); r.appendChild(top);
    var tray = el('div', 'cc-tray'); top.appendChild(tray); tray.appendChild(el('small', null, c.ui.drag));
    this.cardEl = el('div', 'cc-card'); this.cardEl.draggable = true; this.cardEl.lang = 'es'; tray.appendChild(this.cardEl);
    this.prog = el('div', 'cc-prog'); tray.appendChild(this.prog);
    this.side = el('div', 'cc-side'); top.appendChild(this.side);
    var book = el('div', 'cc-book'); r.appendChild(book);
    this.pages = {};
    c.pages.forEach(function (p) {
      var pg = el('div', 'cc-page'); pg.tabIndex = 0; pg.setAttribute('role', 'button'); pg.setAttribute('aria-label', 'Page: ' + p.title);
      var im = el('img'); im.src = p.img; im.alt = 'The painting of ' + p.title; pg.appendChild(im);
      pg.appendChild(el('h5', null, p.title)); pg.appendChild(el('div', 'g', p.grammar)); pg.appendChild(el('span', 'stamp', '✓ ' + c.ui.pageDone));
      var ul = el('ul'); pg.appendChild(ul); book.appendChild(pg);
      self.pages[p.mod] = { el: pg, ul: ul, need: c.cards.filter(function (k) { return k.mod === p.mod; }).length, have: 0 };
      pg.addEventListener('dragover', function (e) { e.preventDefault(); pg.classList.add('over'); });
      pg.addEventListener('dragleave', function () { pg.classList.remove('over'); });
      pg.addEventListener('drop', function (e) { e.preventDefault(); pg.classList.remove('over'); self.drop(p.mod); });
      pg.addEventListener('click', function () { if (self.selected) self.drop(p.mod); });
      pg.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && self.selected) { e.preventDefault(); self.drop(p.mod); } });
    });
    this.cardEl.addEventListener('dragstart', function (e) { try { e.dataTransfer.setData('text/plain', 'card'); } catch (x) {} self.selected = true; });
    this.cardEl.addEventListener('click', function () { if (self.locked) return; self.selected = !self.selected; self.cardEl.classList.toggle('sel', self.selected); });
    this.last = el('div', 'cc-last'); r.appendChild(this.last);
    r.appendChild(el('div', 'cc-credit', c.credit));
    this.deck = shuffle(c.cards.slice()); this.k = 0; this.first = 0;
    this.show();
    if (/[?&]ccdebug/.test(location.search)) window.__cc = this;
  };

  Game.prototype.show = function () {
    var c = this.cfg, card = this.deck[this.k];
    this.selected = false; this.locked = false; this.cardEl.classList.remove('sel'); this.wrongDrops = 0; this.tries = 0;
    fill(this.cardEl, card.text);
    this.prog.textContent = 'Card ' + (this.k + 1) + ' of ' + this.deck.length;
    this.side.innerHTML = ''; this.side.appendChild(el('div', 'cc-q', 'Which module taught this?'));
    this.fb = el('div', 'cc-fb'); this.fb.setAttribute('aria-live', 'polite'); this.side.appendChild(this.fb);
  };

  Game.prototype.drop = function (mod) {
    if (this.locked) return;
    var card = this.deck[this.k], c = this.cfg, pg = this.pages[mod];
    this.selected = false; this.cardEl.classList.remove('sel');
    if (mod !== card.mod) {
      this.wrongDrops++; pg.el.classList.remove('bad'); void pg.el.offsetWidth; pg.el.classList.add('bad');
      this.fb.textContent = c.ui.wrongPage + ' ' + (card.ok ? card.hint : 'Which tense is it, or which family of verbs?');
      if (this.wrongDrops >= 2) { var right = this.pages[card.mod].el; right.classList.add('showg'); this.fb.textContent += ' Look at the grammar notes under the page titles.'; }
      return;
    }
    this.locked = true;
    this.askVerb(card);
  };

  Game.prototype.formsPanel = function (card) {
    if (!card.forms) return null;
    var c = this.cfg, wrap = el('div'), b = el('button', 'cc-formsbtn'); b.type = 'button'; b.textContent = c.ui.forms.replace('{tense}', card.forms.tense || '').replace('  ', ' ') + ' ' + card.forms.verb; wrap.appendChild(b);
    var f = el('div', 'cc-forms'); f.appendChild(el('h4', null, card.forms.title));
    var tb = el('table'); card.forms.rows.forEach(function (row) { var tr = el('tr'); tr.appendChild(el('td', null, row[0])); var td = el('td'); td.innerHTML = row[1]; tr.appendChild(td); tb.appendChild(tr); });
    f.appendChild(tb); f.appendChild(el('p', null, card.forms.note)); wrap.appendChild(f);
    b.addEventListener('click', function () { f.classList.toggle('show'); });
    wrap.open = function () { f.classList.add('show'); };
    return wrap;
  };

  Game.prototype.askVerb = function (card) {
    var c = this.cfg, s = this.side, self = this;
    s.innerHTML = ''; s.appendChild(el('div', 'cc-q', c.ui.askVerb));
    var bt = el('div', 'cc-btns'); s.appendChild(bt);
    var fb = el('div', 'cc-fb'); fb.setAttribute('aria-live', 'polite'); s.appendChild(fb);
    var fp = this.formsPanel(card); if (fp) s.appendChild(fp);
    [['yes', c.ui.yes], ['no', c.ui.no]].forEach(function (x) {
      var b = el('button', null, x[1]); b.type = 'button'; bt.appendChild(b);
      b.addEventListener('click', function () {
        var saysRight = x[0] === 'yes';
        if (saysRight && card.ok) return self.place(card, null);
        if (!saysRight && !card.ok) return self.fix(card);
        self.tries++; b.classList.add('no');
        fb.textContent = card.ok ? c.ui.notWrong + ' ' + card.hint : c.ui.isWrong + ' ' + card.hint;
        if (self.tries >= 2 && fp) fp.open();
      });
    });
  };

  Game.prototype.fix = function (card) {
    var c = this.cfg, s = this.side, self = this;
    s.innerHTML = ''; s.appendChild(el('div', 'cc-q', c.ui.choose));
    var bt = el('div', 'cc-btns'); s.appendChild(bt);
    var fb = el('div', 'cc-fb'); fb.setAttribute('aria-live', 'polite'); s.appendChild(fb);
    var fp = this.formsPanel(card); if (fp) s.appendChild(fp);
    shuffle(card.fix.slice()).forEach(function (o) {
      var b = el('button', null, o); b.type = 'button'; b.lang = 'es'; bt.appendChild(b);
      b.addEventListener('click', function () {
        if (b.classList.contains('no')) return;
        if (o === card.right) return self.place(card, o);
        self.tries++; b.classList.add('no'); fb.textContent = 'Not quite. ' + card.hint;
        if (self.tries >= 2 && fp) fp.open();
      });
    });
  };

  Game.prototype.place = function (card, form) {
    var c = this.cfg, pg = this.pages[card.mod], self = this;
    if (this.tries === 0 && this.wrongDrops === 0) this.first++;
    fill(this.cardEl, card.text, form);
    pg.ul.appendChild(el('li', null, plainCard(card.text, form))); pg.have++;
    this.side.innerHTML = ''; var ok = el('div', 'cc-fb', '¡Muy bien! ' + plainCard(card.text, form)); this.side.appendChild(ok);
    if (pg.have >= pg.need) { pg.el.classList.add('full'); try { document.dispatchEvent(new CustomEvent('martina:celebrate')); } catch (e) {} }
    setTimeout(function () { self.k++; if (self.k >= self.deck.length) self.finish(); else self.show(); }, 1300);
  };

  Game.prototype.saved = function () {   // the four parts of Mi historia, if Lesson 9.04 was done in this browser (my-work.js storage)
    var out = [], ids = this.cfg.last.savedFrom || [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i); if (!/^mywork:.*9-04/.test(k)) continue;
        var st = JSON.parse(localStorage.getItem(k)) || {}, items = st.items || {};
        ids.forEach(function (id) { Object.keys(items).forEach(function (key) { if (key.indexOf(id) >= 0 && items[key].value) out.push(items[key].value.trim()); }); });
      }
    } catch (e) {}
    return out;
  };

  Game.prototype.finish = function () {
    var c = this.cfg, L = this.last, n = this.deck.length;
    this.cardEl.textContent = c.ui.done; this.cardEl.draggable = false; this.locked = true; this.prog.textContent = '';
    this.side.innerHTML = ''; this.side.appendChild(el('div', 'cc-q', c.ui.done));
    this.side.appendChild(el('p', null, 'Right on the first try: ' + this.first + ' of ' + n + ' cards.'));
    L.innerHTML = ''; var im = el('img'); im.src = c.last.img; im.alt = 'Chimborazo, the painting of Módulo 9'; L.appendChild(im);
    L.appendChild(el('h4', null, c.last.title)); L.appendChild(el('p', null, c.last.text));
    var mine = this.saved();
    if (mine.length) { L.appendChild(el('p', null, 'This is what you wrote in Lesson 9.04:')); L.appendChild(el('div', 'mine', mine.join('\n'))); }
    else L.appendChild(el('p', null, 'Your page is still blank. Write your story in Lesson 9.04, then record it in Lesson 9.06.'));
    L.classList.add('show');
    try { document.dispatchEvent(new CustomEvent('martina:celebrate')); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent('mw-game', { detail: { name: c.title, done: true, summary: 'Placed all ' + n + ' cards; ' + this.first + ' right on the first try' } })); } catch (e) {}
  };

  // 2026-12-11: the game is now 3D (cuaderno3d.js, "Sé el guía del museo"). This 2D sketchbook (the old card game) stays only as the
  // fallback if cuaderno3d.js cannot load (?cc2d forces it); without WebGL, cuaderno3d.js runs the guide game flat.
  var SRC = (document.currentScript && document.currentScript.src) || '';
  var DIR = SRC ? SRC.replace(/[^\/]*$/, '') : '../../';
  function webgl() { try { var c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } }
  function boot() {
    [].forEach.call(document.querySelectorAll('.cuaderno-completo'), function (e) {
      if (e._cc) return; e._cc = true;
      var cfg = e.getAttribute('data-cfg') || 'm09/cuaderno-m09.json', base = e.getAttribute('data-base') || '../';
      var flat = function () { e.innerHTML = ''; e.className = 'cuaderno-completo'; e._cc = new Game(e, cfg, base); };
      if (/[?&]cc2d/.test(location.search)) { flat(); return; }
      // 2026-12-11 (guide): without WebGL the guide game runs flat (Cuaderno3D.flat); the old 2D sketchbook only if that file fails
      var gl = webgl(), go = function () { if (gl) window.Cuaderno3D.start(e, cfg, base, flat); else window.Cuaderno3D.flat(e, cfg, base, flat); };
      if (window.Cuaderno3D) go();
      else { var s = document.createElement('script'); s.src = DIR + 'cuaderno3d.js?v=20261211s'; s.onload = go; s.onerror = flat; document.head.appendChild(s); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
