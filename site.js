/* SD Advisory — shared behaviour. No dependencies. Loaded with defer on every page.
   Everything here is progressive enhancement: with JavaScript off, all content is visible and forms still submit. */
(function () {
  'use strict';

  var NAV_OFFSET = 80; // compact nav height + breathing room, used when scrolling to anchors

  var arr = function (x) { return Array.prototype.slice.call(x); };

  /* ---------------- Header menus ----------------
     Desktop: click or hover opens a panel; Down moves in, Escape closes, focus leaving closes.
     Phone and tablet: a drawer, with each group opening in place. */
  (function () {
    var nav = document.querySelector('nav[aria-label="Primary"]'), menu = document.getElementById('nav-menu'); if (!nav || !menu) return;
    var toggle = nav.querySelector('.nav-toggle'), items = arr(nav.querySelectorAll('.nav-item')), shade = null;
    var wide = window.matchMedia('(min-width: 1181px)'), fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    function links(it) { return arr(it.querySelectorAll('.nav-drop a')); }
    function shut(it) { it.classList.remove('is-open'); it._pin = false; it._top.setAttribute('aria-expanded', 'false'); }
    function open(it) {
      items.forEach(function (o) { if (o !== it && o.classList.contains('is-open')) shut(o); });
      it.classList.add('is-open'); it._top.setAttribute('aria-expanded', 'true');
      if (wide.matches) { // keep the panel inside the page
        var d = it._drop, box = nav.querySelector('.nav-in').getBoundingClientRect(), r = it.getBoundingClientRect(), x = 0, over = r.left + d.offsetWidth - Math.min(box.right, document.documentElement.clientWidth - 16);
        if (over > 0) x = -over; d.style.setProperty('--x', Math.round(Math.max(x, box.left - r.left)) + 'px');
      }
    }
    items.forEach(function (it) {
      var top = it._top = it.querySelector('.nav-top'), d = it._drop = it.querySelector('.nav-drop'), tm;
      top.addEventListener('click', function () { clearTimeout(tm); if (it.classList.contains('is-open') && (it._pin || !wide.matches)) shut(it); else { open(it); it._pin = true; } });
      top.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown') { e.preventDefault(); open(it); it._pin = true; links(it)[0].focus(); } });
      d.addEventListener('keydown', function (e) { var l = links(it), i = l.indexOf(document.activeElement); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); l[(i + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length].focus(); } });
      it.addEventListener('focusout', function (e) { if (wide.matches && e.relatedTarget && !it.contains(e.relatedTarget)) shut(it); });
      if (fine) {
        it.addEventListener('mouseenter', function () { if (!wide.matches) return; clearTimeout(tm); tm = setTimeout(function () { if (!it.classList.contains('is-open')) open(it); }, 110); });
        it.addEventListener('mouseleave', function () { if (!wide.matches) return; clearTimeout(tm); tm = setTimeout(function () { shut(it); }, 240); });
      }
    });
    function drawer(on) {
      toggle.setAttribute('aria-expanded', on ? 'true' : 'false'); toggle.setAttribute('aria-label', on ? 'Close menu' : 'Open menu');
      menu.classList.toggle('open', on); document.body.style.overflow = on ? 'hidden' : '';
      if (on) menu.style.setProperty('--menu-top', Math.round(nav.getBoundingClientRect().bottom) + 'px');
      if (on && !shade) { shade = document.createElement('div'); shade.className = 'nav-shade'; shade.addEventListener('click', function () { drawer(false); }); nav.parentNode.insertBefore(shade, nav); }
      if (!on && shade) { shade.remove(); shade = null; }
      if (on) items.forEach(function (it) { if (it.classList.contains('is-current')) open(it); else shut(it); });
    }
    if (toggle) toggle.addEventListener('click', function () { drawer(toggle.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) { if (!wide.matches) drawer(false); items.forEach(shut); } });
    document.addEventListener('click', function (e) { if (wide.matches && !e.target.closest('.nav-item')) items.forEach(shut); });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (!wide.matches && menu.classList.contains('open')) { drawer(false); toggle.focus(); return; }
      items.forEach(function (it) { if (it.classList.contains('is-open')) { var had = it.contains(document.activeElement); shut(it); if (had) it._top.focus(); } });
    });
    wide.addEventListener('change', function () { drawer(false); items.forEach(shut); });
  })();

  /* ---------------- AI Resilience by Design: choose AI on, degraded or off ---------------- */
  arr(document.querySelectorAll('.fw')).forEach(function (f) {
    var b = arr(f.querySelectorAll('button[data-set]'));
    b.forEach(function (x) { x.addEventListener('click', function () { f.setAttribute('data-mode', x.getAttribute('data-set')); b.forEach(function (y) { y.setAttribute('aria-pressed', y === x ? 'true' : 'false'); }); }); });
  });

  /* ---------------- Long text folds after its first paragraphs. Everything stays in the page. ---------------- */
  (function () {
    var phone = window.matchMedia('(max-width: 760px)').matches;
    function fold(box, items, keep, more, less, before) {
      var rest = items.slice(keep); if (!rest.length) return null;
      var b = document.createElement('button'), open = false; b.type = 'button'; b.className = 'fold-btn';
      function set(v, user) { open = v; rest.forEach(function (e) { e.classList.toggle('is-folded', !v); }); b.textContent = v ? less : more; b.setAttribute('aria-expanded', v ? 'true' : 'false');
        if (user && !v) { var t = box.getBoundingClientRect().top; if (t < 90) window.scrollBy(0, t - 150); } }
      b.addEventListener('click', function () { set(!open, true); });
      if (before) before.parentNode.insertBefore(b, before); else box.parentNode.insertBefore(b, box.nextSibling);
      var h = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); set(!!(h && rest.some(function (e) { return e === h || e.contains(h); })));
      window.addEventListener('beforeprint', function () { set(true); }); return { set: set, btn: b };
    }
    document.querySelectorAll('.c-body').forEach(function (c) {
      if (c.closest('[data-nofold]')) return;
      var ps = arr(c.children).filter(function (e) { return /^(P|UL|OL|H3)$/.test(e.tagName) && !e.className; }), tags = c.querySelector('.tool-tags'), stop = tags && tags.previousElementSibling && tags.previousElementSibling.tagName === 'H3' ? tags.previousElementSibling : null;
      if (stop) ps = ps.filter(function (e) { return e !== stop; }); if (c.querySelector('.faq,.who-grid,.stat-row') && ps.length < 4) return;
      var keep = phone ? 1 : 2; while (keep < ps.length && ps[keep - 1].tagName === 'H3') keep++;
      var len = ps.slice(keep).reduce(function (n, e) { return n + e.textContent.length; }, 0); if (len < (phone ? 220 : 320)) return;
      var next = stop || ps[ps.length - 1].nextElementSibling; if (!next) { next = document.createElement('span'); next.hidden = true; c.appendChild(next); }
      fold(c, ps, keep, 'Read more', 'Read less', next);
    });
    var grid = document.getElementById('blog-grid');
    if (grid) { var cards = arr(grid.querySelectorAll('.ed-card')), g = fold(grid, cards, phone ? 5 : 7, 'Show all ' + cards.length + ' articles', 'Show fewer articles');
      var fit = function () { var on = document.querySelector('.filter-btn.active'), all = !on || on.getAttribute('data-filter') === 'all'; if (g) { g.set(!all); g.btn.hidden = !all; } };
      document.querySelectorAll('.filter-btn').forEach(function (b) { b.addEventListener('click', function () { setTimeout(fit, 0); }); }); fit(); }
    document.querySelectorAll('.proj-card ul').forEach(function (u) { var k = arr(u.children); if (k.length > 3) fold(u, k, 2, 'Show details', 'Hide details'); });
  })();

  /* ---------------- In-page menu: marks the section being read ---------------- */
  (function () {
    var bar = document.querySelector('.page-nav'); if (!bar || !('IntersectionObserver' in window)) return;
    var ls = arr(bar.querySelectorAll('a')), ts = ls.map(function (a) { return document.getElementById(a.hash.slice(1)); }), list = bar.querySelector('ul');
    function mark() {
      var y = bar.getBoundingClientRect().bottom + 90, on = -1; ts.forEach(function (t, i) { if (t && t.getBoundingClientRect().top <= y) on = i; });
      if (window.innerHeight + window.pageYOffset >= document.documentElement.scrollHeight - 4) on = on < 0 ? 0 : on;
      ls.forEach(function (a, i) { if (i === on) { if (!a.hasAttribute('aria-current')) { a.setAttribute('aria-current', 'true'); if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: Math.max(0, a.offsetLeft - list.offsetLeft - 24) }); } } else a.removeAttribute('aria-current'); });
    }
    var tick = 0; window.addEventListener('scroll', function () { if (!tick) tick = requestAnimationFrame(function () { tick = 0; mark(); }); }, { passive: true }); mark();
  })();

  /* ---------------- Background music, from the footer: off until asked for, nothing downloads before that ---------------- */
  (function () {
    var b = document.querySelector('.music-btn'); if (!b) return;
    var me = document.querySelector('script[src*="site.js"]'), tune = null; b.hidden = false;
    function face() { var on = !!(tune && !tune.paused); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.lastChild.textContent = on ? 'Turn music off' : 'Turn music on'; }
    b.addEventListener('click', function () {
      if (tune && !tune.paused) { tune.pause(); return; }
      if (!tune) { tune = new Audio(new URL('audio/daylight.mp3?v=1', me.src).href); tune.loop = true; tune.volume = .7; tune.addEventListener('play', face); tune.addEventListener('pause', face); }
      tune.play().catch(face);
    });
    document.addEventListener('visibilitychange', function () { if (document.hidden && tune) tune.pause(); });
  })();

  /* ---------------- Header: compact, solid state once the page scrolls ---------------- */
  var navEl = document.querySelector('nav[aria-label="Primary"]');
  if (navEl) {
    var onScroll = function () { navEl.classList.toggle('is-scrolled', (window.pageYOffset || document.documentElement.scrollTop) > 12); };
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------------- Robot companion: turns 360 degrees beside the pointer, steps aside in menus and forms.
     Mouse and trackpad only. Nothing downloads until the page has loaded and the mouse moves. ---------------- */
  (function () {
    var b = document.querySelector('.robot-btn'); if (!b || !window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var base = (document.querySelector('script[src*="site.js"]') || {}).src || location.href, saver = navigator.connection && navigator.connection.saveData;
    var pref = null; try { pref = localStorage.getItem('sd-robot'); } catch (e) { /* storage blocked */ }
    var off = pref ? pref === 'off' : !!(saver || window.matchMedia('(prefers-reduced-motion: reduce)').matches), made = false;
    var root = document.documentElement, el = document.createElement('div'), ring = document.createElement('div'), ready = false; el.className = 'buddy'; ring.className = 'buddy-ring';
    [el, ring].forEach(function (n) { n.setAttribute('aria-hidden', 'true'); });
    function make() { if (made || off) return; made = true; var img = new Image(); img.onload = function () { ready = true; }; img.src = new URL('img/robot/companion.webp?v=3', base).href; document.body.appendChild(el); document.body.appendChild(ring); }
    var kick = false, S = 76, x = 0, y = 0, vx = 0, vy = 0, mx = 0, my = 0, live = false, hide = false, happy = false, hop = 0, spin = 0, vs = 0, calm = 0, since = 0, dir = 1, rest = 0, last = 0, raf = 0, blink = 2, f = '', sc = 1;
    function perch() { return { x: window.innerWidth - S - 22, y: window.innerHeight - S - 46 }; }
    function tick(now) {
      raf = 0; if (off) { el.classList.remove('is-on'); return; }
      var dt = Math.max(0, Math.min(.04, (now - last) / 1000 || .016)); last = now; rest += dt; blink -= dt; if (blink < -.13) blink = 2 + Math.random() * 3; hop = Math.max(0, hop - dt * 2.4);
      var home = rest > 1.3, p = home ? perch() : { x: mx + 26, y: my + 20 };
      if (!home) { if (p.x + S > window.innerWidth - 4) p.x = mx - S - 22; if (p.y + S > window.innerHeight - 40) p.y = my - S - 14; }
      var k = home ? 26 : 74, c = home ? 9.5 : 13; vx += ((p.x - x) * k - vx * c) * dt; vy += ((p.y - y) * k - vy * c) * dt; x += vx * dt; y += vy * dt;
      var gx = (mx - (x + S / 2)) / 170, gy = (my - (y + S * .32)) / 170; if (!home) { gx += vx / 700; gy += vy / 900; }
      var col = Math.round(Math.max(-1, Math.min(1, gx)) * 4) + 4, row = Math.round(Math.max(-1, Math.min(1, gy)) * 2) + 2;
      if (happy) row = 5; else if (blink < 0) row = 6;
      /* full 3D spin: speeds up with the pointer, always finishes facing forward */
      var speed = Math.hypot(vx, vy); if (Math.abs(vx) > 60 && Math.abs(spin % 360) < 1) dir = vx < 0 ? -1 : 1;
      if (speed > 330) { calm = 0; vs += (dir * Math.min(1100, 260 + speed * .8) - vs) * Math.min(1, dt * 6); }
      else { calm += dt; since += dt; if (since > 5 && !happy && Math.abs(spin % 360) < 1) { since = 0; spin += dir * 2; } }
      if (kick) { vs = dir * 1300; kick = false; since = 0; }
      if (speed > 330 || Math.abs(vs) > 520) { if (speed <= 330) vs *= Math.exp(-dt * 2.2); spin += vs * dt; since = 0; }
      else { var rem = ((spin % 360) + 360) % 360, left = dir > 0 ? (360 - rem) % 360 : -rem; if (Math.abs(left) > .5 && rem !== 0) { var sp = Math.max(240, Math.min(520, Math.abs(left) * 4)); var stp = sp * dt; spin = Math.abs(left) <= stp ? 0 : spin + (left > 0 ? stp : -stp); vs = dir * sp; } else { spin = 0; vs = 0; } }
      var fr = Math.round((((spin % 360) + 360) % 360) / 10) % 36; if (fr) { row = 7 + Math.floor(fr / 9); col = fr % 9; }
      var key = col + '/' + row; if (key !== f) { f = key; el.style.backgroundPosition = (col / 8 * 100) + '% ' + (row / 10 * 100) + '%'; }
      var tilt = Math.max(-22, Math.min(22, vx * .028)), want = hide ? .2 : happy ? 1.14 : 1; sc += (want - sc) * Math.min(1, dt * 12);
      var bob = Math.sin(now / 420) * 3 - Math.sin(Math.PI * hop) * 26;
      el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + (y + bob).toFixed(1) + 'px,0) rotate(' + tilt.toFixed(1) + 'deg) scale(' + sc.toFixed(3) + ')';
      el.classList.toggle('is-on', ready && live && !hide);
      if (live && !document.hidden && !(rest > 12 && spin === 0)) raf = requestAnimationFrame(tick);
    }
    function wake() { if (document.readyState !== 'complete') return; make(); if (!raf && !off) { last = performance.now(); raf = requestAnimationFrame(tick); } }
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return; if (!live) { live = true; x = e.clientX + 40; y = e.clientY + 60; }
      if (rest < 1.3 || Math.hypot(e.clientX - mx, e.clientY - my) > 2) rest = 0; mx = e.clientX; my = e.clientY;
      var t = e.target && e.target.closest ? e.target : null;
      hide = !!(t && t.closest('input,textarea,select,iframe,form,nav,.nav-shade,.page-nav,.tablist-wrap,.music-btn,.robot-btn')); happy = !!(t && !hide && t.closest('a,button,summary,[role=tab]'));
      wake();
    }, { passive: true });
    window.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || off || hide || !made) return; hop = 1; kick = true; ring.style.left = e.clientX + 'px'; ring.style.top = e.clientY + 'px'; ring.classList.remove('go'); void ring.offsetWidth; ring.classList.add('go'); }, { passive: true });
    root.addEventListener('mouseleave', function () { live = false; el.classList.remove('is-on'); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden && live) wake(); });
    function face() { b.lastElementChild.textContent = off ? 'Show the robot' : 'Hide the robot'; }
    b.hidden = false; face();
    b.addEventListener('click', function () { off = !off; try { localStorage.setItem('sd-robot', off ? 'off' : 'on'); } catch (e) { /* storage blocked */ } face(); if (off) el.classList.remove('is-on'); else wake(); });
  })();

  /* ---------------- Motion preferences: stop the hero's travelling signal for reduced-motion users ---------------- */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Customised animations: play in view only, with a pause button; still for reduced motion and data saver ---------------- */
  var clips = Array.prototype.slice.call(document.querySelectorAll('.clip')).filter(function (c) { return c.querySelector('video,.am'); });
  if (clips.length) {
    var want = null; try { want = localStorage.getItem('sd-motion'); } catch (e) { /* storage blocked */ }
    var moving = want ? want === 'on' : !(reduce || (navigator.connection && navigator.connection.saveData));
    var PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>', PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>';
    var apply = function (c) {
      var v = c.querySelector('video'), go = moving && c._seen;
      c.classList.toggle('is-still', !go); c.classList.toggle('is-on', !!go);
      if (v) { if (go) { var p = v.play(); if (p && p.catch) p.catch(function () { /* autoplay refused: the still picture stays */ }); } else v.pause(); }
      if (c._btn) { c._btn.innerHTML = moving ? PAUSE : PLAY + '<span>Play</span>'; c._btn.classList.toggle('go', !moving); c._btn.setAttribute('aria-label', moving ? 'Pause animations' : 'Play animations'); }
    };
    clips.forEach(function (c) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'clip-btn'; c.appendChild(b); c._btn = b;
        b.addEventListener('click', function () { moving = !moving; try { localStorage.setItem('sd-motion', moving ? 'on' : 'off'); } catch (e) { /* storage blocked */ } clips.forEach(apply); });
      c._seen = !('IntersectionObserver' in window); apply(c);
    });
    if ('IntersectionObserver' in window) {
      var watch = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target._seen = e.isIntersecting; apply(e.target); }); }, { threshold: .25 });
      clips.forEach(function (c) { watch.observe(c); });
    }
  }

  /* ---------------- Sideways card rows on phones can be reached by keyboard ---------------- */
  document.querySelectorAll('.home :is(.pillars,.engagements,.personas,.editorial)').forEach(function (r) { if (r.scrollWidth > r.clientWidth + 4 && !r.querySelector('a')) r.tabIndex = 0; });

  /* ---------------- Metric count-up (final values are already in the HTML; this only animates once, on view) ---------------- */
  var counters = document.querySelectorAll('[data-count]');
  if (counters.length && !reduce && 'IntersectionObserver' in window) {
    var run = function (el) {
      var target = parseFloat(el.getAttribute('data-count'));
      var node = el.firstChild;
      if (!node || node.nodeType !== 3 || isNaN(target)) return;
      var orig = node.nodeValue;
      var suffix = orig.replace(/^\s*[0-9.]+/, '');   // keep any text after the number in the same node (e.g. "+")
      var dec = (String(target).split('.')[1] || '').length, t0 = null, dur = 1100;
      var step = function (ts) {
        if (!t0) t0 = ts;
        var k = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        node.nodeValue = (target * e).toFixed(dec) + suffix;
        if (k < 1) requestAnimationFrame(step); else node.nodeValue = orig;   // always end on the exact original text
      };
      requestAnimationFrame(step);
    };
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { run(en.target); cio.unobserve(en.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (el) {
      cio.observe(el);
    });
  }

  /* ---------------- Reveal on scroll ---------------- */
  var items = document.querySelectorAll('.reveal');
  if (items.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); } });
      }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
      items.forEach(function (el) { io.observe(el); });
    } else {
      items.forEach(function (el) { el.classList.add('visible'); });
    }
  }

  /* ---------------- Tabs (WAI-ARIA tabs pattern) ----------------
     Markup: <div data-tabs [data-label="..."] [class="inline"]>
               <div class="tab-panel" id="x" data-tab-title="Title">…</div> … </div>
     - Deep links (#panel-id or any id inside a panel) open the right tab.
     - Left/Right/Home/End move between tabs; the tab bar is sticky under the nav on long pages. */
  var tabGroups = [];
  document.querySelectorAll('[data-tabs]').forEach(function (root, gi) {
    var panels = Array.prototype.filter.call(root.children, function (el) { return el.classList.contains('tab-panel'); });
    if (panels.length < 2) return;
    var inline = root.classList.contains('inline');
    var wrap = document.createElement('div'); wrap.className = 'tablist-wrap';
    var list = document.createElement('div'); list.className = 'tablist'; list.setAttribute('role', 'tablist');
    list.setAttribute('aria-label', root.getAttribute('data-label') || 'Page sections');
    wrap.appendChild(list); root.insertBefore(wrap, panels[0]);

    var tabs = panels.map(function (p, i) {
      if (!p.id) p.id = 'tabpanel-' + gi + '-' + i;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'tab'; b.id = 'tab-' + p.id; b.setAttribute('role', 'tab');
      b.setAttribute('aria-controls', p.id); b.textContent = p.getAttribute('data-tab-title') || ('Section ' + (i + 1));
      list.appendChild(b);
      p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', b.id); p.setAttribute('tabindex', '0');
      if (!inline && i < panels.length - 1) {
        var nx = document.createElement('div'); nx.className = 'tab-next';
        var nb = document.createElement('button'); nb.type = 'button'; nb.className = 'link-arrow';
        nb.appendChild(document.createTextNode('Next: ' + (panels[i + 1].getAttribute('data-tab-title') || 'next section') + ' '));
        var ar = document.createElement('span'); ar.className = 'arr'; ar.setAttribute('aria-hidden', 'true'); ar.textContent = '\u2192'; nb.appendChild(ar);
        nb.addEventListener('click', function () { select(i + 1, true, true); });
        nx.appendChild(nb); p.appendChild(nx);
      }
      return b;
    });

    var cur = -1, calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function select(i, focusTab, scroll, quiet) {
      var from = cur; cur = i;
      panels.forEach(function (p, k) {
        var on = k === i; p.hidden = !on;
        tabs[k].setAttribute('aria-selected', on ? 'true' : 'false'); tabs[k].tabIndex = on ? 0 : -1;
        tabs[k].classList.toggle('is-active', on);
      });
      if (!quiet && from !== i) {
        var np = panels[i]; np.classList.remove('tab-in'); void np.offsetWidth; np.classList.add('tab-in');
      }
      if (focusTab) tabs[i].focus({ preventScroll: true });
      if (!inline && !quiet) { try { history.replaceState(null, '', '#' + panels[i].id); } catch (e) { /* file:// */ } }
      if (scroll && !inline) { // keep the new panel's first line just below the sticky tab bar
        var barBottom = wrap.getBoundingClientRect().bottom;
        var pt = panels[i].getBoundingClientRect().top;
        if (pt < barBottom + 4) window.scrollTo({ top: window.pageYOffset + pt - barBottom - 4, behavior: 'auto' });
      }
      if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: Math.max(0, tabs[i].offsetLeft - 24), behavior: quiet || calm ? 'auto' : 'smooth' }); // keep active tab in view on small screens
    }
    tabs.forEach(function (b, i) {
      b.addEventListener('click', function () { select(i, false, true); });
      b.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') n = 0; else if (e.key === 'End') n = tabs.length - 1;
        if (n !== null) { e.preventDefault(); select(n, true, false); }
      });
    });
    root.classList.add('tabs-ready');
    select(0, false, false, true);
    panels.forEach(function (p) { p.addEventListener('animationend', function (e) { if (e.target === p) p.classList.remove('tab-in'); }); });
    tabGroups.push({ root: root, panels: panels, select: select, inline: inline });
  });

  function openFromHash(scrollToTarget) {
    var id = decodeURIComponent((location.hash || '').slice(1));
    if (!id) return;
    var target = document.getElementById(id);
    if (!target) return;
    if (target.matches('details.cg')) target.open = true; // a link to one control in the guide
    var hit = false;
    tabGroups.forEach(function (g) {
      g.panels.forEach(function (p, i) { if (p === target || p.contains(target)) { g.select(i, false, false, true); hit = true; } });
    });
    if (hit && scrollToTarget) setTimeout(function () {
      var r = target.getBoundingClientRect();
      window.scrollTo({ top: window.pageYOffset + r.top - NAV_OFFSET - 56, behavior: 'auto' });
    }, 30);
  }
  if (tabGroups.length) {
    openFromHash(true);
    window.addEventListener('hashchange', function () { openFromHash(true); });
    document.addEventListener('click', function (e) { // clicking a link to the hash you are already on
      var a = e.target.closest && e.target.closest('a[href*="#"]');
      if (!a) return;
      var u; try { u = new URL(a.href, location.href); } catch (err) { return; }
      if (u.pathname === location.pathname && u.hash && u.hash === location.hash) setTimeout(function () { openFromHash(true); }, 0);
    });
  }

  /* ---------------- Insights: a topic picked from the menu also works when you are already on the page ---------------- */
  window.addEventListener('hashchange', function () {
    var b = document.querySelector('.filter-btn[data-filter="' + location.hash.slice(1).replace(/[^a-z0-9-]/gi, '') + '"]');
    if (b) b.click();
  });

  /* ---------------- Article contents box: collapsed by default on small screens ---------------- */
  var toc = document.querySelector('details.toc-box');
  if (toc && window.innerWidth < 960) toc.removeAttribute('open');

  /* ---------------- Contact page: focus the first field when arriving via #send ---------------- */
  if (location.hash === '#send') {
    var first = document.querySelector('#send input[type="text"], #send input[type="email"]');
    if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 60);
  }

  /* ---------------- AJAX forms (Formspree) ----------------
     Success on any OK response without an explicit error. Server validation messages are shown inline.
     Any other failure shows an inline error and keeps the visitor on the page with their text intact. */
  document.querySelectorAll('form[data-ajax-form]').forEach(function (form) {
    var holder = form.parentNode;
    var ok = holder.querySelector('.ok'), err = holder.querySelector('.err');
    var errDefault = err ? err.innerHTML : '';
    var busy = false;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var btn = form.querySelector('button[type="submit"]'); var label = btn ? btn.textContent : '';
      busy = true; if (btn) { btn.disabled = true; btn.textContent = 'Sending\u2026'; }
      if (err) { err.style.display = 'none'; err.innerHTML = errDefault; }
      var ctrl = ('AbortController' in window) ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 20000) : null;
      var fail = function (msg) {
        busy = false; if (timer) clearTimeout(timer);
        if (btn) { btn.disabled = false; btn.textContent = label; }
        if (err) { if (msg) err.textContent = msg; err.style.display = 'block'; err.setAttribute('tabindex', '-1'); try { err.focus(); } catch (x) { /* noop */ } }
      };
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' }, signal: ctrl ? ctrl.signal : undefined })
        .then(function (r) { return r.json().catch(function () { return null; }).then(function (d) { return { r: r, d: d }; }); })
        .then(function (x) {
          var good = x.r.ok && !(x.d && (x.d.errors || x.d.error || x.d.ok === false)); // same success rule as the version already confirmed working live
          if (good) {
            busy = false; if (timer) clearTimeout(timer);
            form.style.display = 'none';
            if (ok) { ok.style.display = 'block'; ok.setAttribute('tabindex', '-1'); try { ok.focus(); } catch (y) { /* noop */ } ok.scrollIntoView({ block: 'nearest' }); }
            return;
          }
          var msg = null;
          if (x.d && x.d.errors && x.d.errors.length) msg = x.d.errors.map(function (er) { return er.message; }).join(' ');
          else if (x.d && x.d.error) msg = String(x.d.error);
          fail(msg ? 'Please check the form: ' + msg : null);
        })
        .catch(function () { fail(null); });
    });
  });
})();

/* ---------------- Enquiries: where they came from, and quote requests ----------------
   Notes the page, the first page of the visit and the site or campaign link that led here. It stays in this tab and is sent only with a form. */
(function () {
  'use strict';
  var here = location.pathname.replace(/^.*\/(?=[^\/]*$)/, '/') || '/', K = 'sd-visit', v = null;
  try { v = JSON.parse(sessionStorage.getItem(K)); } catch (e) { /* storage off */ }
  var ref = null; try { ref = document.referrer ? new URL(document.referrer) : null; } catch (e) { /* none */ }
  if (!v || typeof v !== 'object') {
    var q = new URLSearchParams(location.search), utm = ['source', 'medium', 'campaign'].map(function (k) { return (q.get('utm_' + k) || '').slice(0, 60); }).filter(Boolean).join(' / ');
    v = { first: here, from: ref && ref.host !== location.host ? ref.hostname : 'Direct or unknown', utm: utm };
    try { sessionStorage.setItem(K, JSON.stringify(v)); } catch (e) { /* storage off */ }
  }
  // booking links: add the first page of the visit and the site that brought the visitor, just before the link opens
  function book(e) {
    var a = e.target.closest && e.target.closest('a[href*="calendly.com/"]'); if (!a) return;
    var u = new URL(a.href); u.searchParams.set('utm_content', 'first page: ' + String(v.first).slice(0, 100)); u.searchParams.set('utm_term', 'came from: ' + String(v.utm || v.from).slice(0, 100)); a.href = u.href;
  }
  document.addEventListener('click', book, true); document.addEventListener('auxclick', book, true);

  document.querySelectorAll('form[action*="formspree.io"]').forEach(function (f) {
    function tag(n, val) { if (!val) return; var i = document.createElement('input'); i.type = 'hidden'; i.name = n; i.value = String(val).slice(0, 200); f.appendChild(i); }
    tag('Sent from page', here); tag('Previous page', ref && ref.host === location.host ? ref.pathname : ''); tag('First page of visit', v.first); tag('Came from', v.from); tag('Campaign', v.utm);
  });

  var form = document.querySelector('#send form'); if (!form) return;
  var OFFERS = {
    'dpdp': ['Quote for DPDP compliance for AI', 'Which AI tools do you use, what personal data do they handle, and when do you need this done?'],
    'ml': ['Quote for machine learning for IT operations', 'What would you like to predict, which tools hold the data, and roughly how far back does it go?'],
    'gov': ['Quote for AI governance', 'Which AI tools do your teams use today, and has a customer, auditor or board asked how you control them?'],
    'res': ['Quote for AI resilience review', 'Which services depend on AI, which provider or model is behind them, and what happens today if it stops?'],
    'gcc': ['Quote for GCC setup and operating model', 'What work would the centre own, have you chosen a location or model yet, and what is still undecided?'],
    'sec': ['Quote for AI security audit readiness', 'Which AI systems do you run, what can they do without approval, and has anyone asked you for an audit?']
  };
  var o = OFFERS[new URLSearchParams(location.search).get('offer')], sel = form.querySelector('select'), msg = form.querySelector('textarea'), sub = form.querySelector('[name="_subject"]'), btn = form.querySelector('button[type="submit"]'), head = document.querySelector('#send h2'), base = [sub.value, msg.placeholder, btn.textContent, head.textContent];
  if (o) sel.value = o[0];
  if (new URLSearchParams(location.search).get('topic') === 'pilot') { sel.value = 'Accelerators (SmartDesk, Co-Pilot, AI Assistant, AUDITOR-IT)'; base[1] = 'Which solution interests you, which ticket or monitoring tools do you use, and what would you like to improve?'; 
    var PILOT = {
      smartdesk: ['SmartDesk', 'Which ticket types take the most sorting, roughly how many do you get a week, and which ITSM tool do you use?'],
      copilot: ['AI Incident Co-Pilot', 'Which service has the most painful incidents, which monitoring tools do you use, and how long do incidents take to fix today?'],
      assistant: ['Enterprise AI Assistant', 'Which documents do people search most, where are they kept, and who is allowed to see them?'],
      'auditor-it': ['AUDITOR-IT', 'Which control would you like to test, which system holds the records, and roughly how many hours does the review take today?']
    }, pl = PILOT[new URLSearchParams(location.search).get('product')];
    if (pl) { base[0] = 'Pilot enquiry: ' + pl[0]; base[1] = pl[1]; base[3] = 'Ask about a pilot of ' + pl[0]; }
  }
  function sync() {
    var k = Object.keys(OFFERS).filter(function (x) { return OFFERS[x][0] === sel.value; })[0], c = k && OFFERS[k];
    head.textContent = c ? 'Request a quote' : base[3]; msg.placeholder = c ? c[1] : base[1]; btn.textContent = c ? 'Request Quote \u2192' : base[2]; sub.value = c ? 'Quote request: ' + c[0].replace('Quote for ', '') : base[0];
  }
  var TOPIC = { advise: 'AI readiness and strategy', ops: 'Intelligent IT operations (AIOps, ITSM automation)', deliver: 'Transformation and delivery (PMO, service transition, GCC)' }[new URLSearchParams(location.search).get('topic')];
  if (TOPIC) sel.value = TOPIC;
  sel.addEventListener('change', sync); sync();
  var CH = [['sd-dpdp', 'DPDP check result', 'DPDP'], ['sd-aisec', 'AI security check result', 'AI security']];
  try { Object.keys(sessionStorage).forEach(function (k) { if (k.indexOf('sd-chk:') === 0) CH.push([k, k.slice(7) + ' check result', k.slice(7)]); }); } catch (e) { /* storage off */ }
  CH.forEach(function (r) {
    var res = null; try { res = sessionStorage.getItem(r[0]); } catch (e) { /* storage off */ } if (!res) return;
    var l = document.createElement('label'), c = document.createElement('input'); l.className = 'c-attach'; c.type = 'checkbox'; c.name = r[1]; c.value = res; c.checked = true;
    l.appendChild(c); l.appendChild(document.createTextNode(' Include my ' + r[2] + ' check result: ' + res.split('.')[0])); btn.parentNode.insertBefore(l, btn);
  });
})();
