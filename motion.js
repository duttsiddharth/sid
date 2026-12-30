/* SD Advisory: moving scenes, live hero robot and cursor companion. No dependencies.
   Respects "reduce motion" system settings, data saver, and the pause button. */
(function () {
  'use strict';
  var me = document.currentScript, base = me ? me.src.replace(/motion\.js.*$/, '') : '/';
  var root = document.documentElement;
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var save = navigator.connection && navigator.connection.saveData;
  var stored = null; try { stored = localStorage.getItem('sd-motion'); } catch (e) { /* storage blocked */ }
  var off = stored ? stored === 'off' : !!(mq.matches || save);
  var hero = null, buddy = null;
  document.addEventListener('keydown', function (e) { if (e.key === 'Tab') root.classList.add('kb'); }, true);
  document.addEventListener('pointerdown', function () { root.classList.remove('kb'); }, true);

  /* ---------- show less by default: long text and long lists fold, everything stays in the page ---------- */
  var phone = window.matchMedia('(max-width: 760px)').matches;
  function fold(box, items, keep, more, less, before) {
    var rest = items.slice(keep); if (!rest.length) return null;
    var b = document.createElement('button'), open = false; b.type = 'button'; b.className = 'fold-btn';
    function set(v, user) { open = v; rest.forEach(function (e) { e.classList.toggle('is-folded', !v); }); b.textContent = v ? less : more; b.setAttribute('aria-expanded', v ? 'true' : 'false');
      if (user && !v) { var t = box.getBoundingClientRect().top; if (t < 90) window.scrollBy(0, t - 130); } }
    b.addEventListener('click', function () { set(!open, true); });
    if (before) before.parentNode.insertBefore(b, before); else box.parentNode.insertBefore(b, box.nextSibling);
    var h = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); set(!!(h && rest.some(function (e) { return e === h || e.contains(h); })));
    window.addEventListener('beforeprint', function () { set(true); }); return { set: set, btn: b };
  }
  var arr = function (x) { return Array.prototype.slice.call(x); };
  document.querySelectorAll('.c-body').forEach(function (c) {
    if (c.closest('[data-nofold]')) return;
    var ps = arr(c.children).filter(function (e) { return /^(P|UL|OL|H3)$/.test(e.tagName); }), tags = c.querySelector('.tool-tags'), stop = tags && tags.previousElementSibling && tags.previousElementSibling.tagName === 'H3' ? tags.previousElementSibling : null;
    if (stop) ps = ps.filter(function (e) { return e !== stop; }); if (c.querySelector('.faq,.who-grid,.stat-row') && ps.length < 4) return;
    var keep = phone ? 1 : 2; while (keep < ps.length && ps[keep - 1].tagName === 'H3') keep++;
    var len = ps.slice(keep).reduce(function (n, e) { return n + e.textContent.length; }, 0); if (len < (phone ? 220 : 320)) return;
    var next = stop || (ps[ps.length - 1].nextElementSibling); if (next) fold(c, ps, keep, 'Read more', 'Read less', next); else { var end = document.createElement('span'); end.hidden = true; c.appendChild(end); fold(c, ps, keep, 'Read more', 'Read less', end); }
  });
  var grid = document.getElementById('blog-grid');
  if (grid) { var cards = arr(grid.querySelectorAll('.ed-card')), g = fold(grid, cards, phone ? 5 : 8, 'Show all ' + cards.length + ' articles', 'Show fewer articles');
    var fit = function () { var on = document.querySelector('.filter-btn.active'), all = !on || on.getAttribute('data-filter') === 'all'; if (g) { g.set(!all); g.btn.hidden = !all; } };
    document.querySelectorAll('.filter-btn').forEach(function (b) { b.addEventListener('click', function () { setTimeout(fit, 0); }); }); fit(); }
  if (phone) document.querySelectorAll('main .sd-card-grid').forEach(function (g) { var k = arr(g.children); if (k.length > 5) fold(g, k, 4, 'Show all ' + k.length, 'Show fewer'); });
  document.querySelectorAll('.proj-card ul').forEach(function (u) { var k = arr(u.children); if (k.length > 3) fold(u, k, 2, 'Show details', 'Hide details'); });

  /* ---------- four pillars: hover or focus a pillar to bring its scene forward ---------- */
  var wide = window.matchMedia('(min-width: 1081px)'), jps = arr(document.querySelectorAll('.jp'));
  function pick(li) { jps.forEach(function (x) { x.classList.toggle('on', x === li); var v = x.querySelector('video'); if (v) sync(v); }); }
  jps.forEach(function (li) { li.addEventListener('pointerenter', function () { clearTimeout(pick.t); if (wide.matches) pick.t = setTimeout(function () { pick(li); }, 180); }); li.addEventListener('pointerleave', function () { clearTimeout(pick.t); }); li.addEventListener('focusin', function () { if (wide.matches) pick(li); }); });

  /* ---------- short scene videos: play only while on screen ---------- */
  var vids = Array.prototype.slice.call(document.querySelectorAll('video.loop')), seen = new Set();
  function sync(v) { var li = v.closest('.jp'); if (!off && seen.has(v) && !(li && wide.matches && !li.classList.contains('on'))) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }
  if (vids.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); sync(e.target); }); }, { rootMargin: '60px', threshold: .15 });
    vids.forEach(function (v) { v.muted = true; io.observe(v); });
  }

  /* ---------- live 3D robot on the homepage ---------- */
  var stage = document.querySelector('.stage3d');
  function loadHero() {
    if (!stage || hero || off || loadHero.busy) return; loadHero.busy = true;
    var s = document.createElement('script'); s.src = base + 'hero3d.js?v=3'; s.async = true;
    s.onload = function () { hero = window.sdHero3d && window.sdHero3d(stage); if (hero) hero.play(!off); };
    document.head.appendChild(s);
  }
  if (stage) { var go = function () { (window.requestIdleCallback || function (f) { setTimeout(f, 200); })(loadHero); }; if (document.readyState === 'complete') go(); else window.addEventListener('load', go); }

  /* ---------- cursor companion (mouse and trackpad only) ---------- */
  function startBuddy() {
    if (buddy || off || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var el = document.createElement('div'); el.className = 'buddy'; el.setAttribute('aria-hidden', 'true');
    var ring = document.createElement('div'); ring.className = 'buddy-ring'; ring.setAttribute('aria-hidden', 'true');
    var ready = false, img = new Image(); img.onload = function () { ready = true; }; img.src = base + 'img/robot/companion.webp?v=3';
    document.body.appendChild(el); document.body.appendChild(ring);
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
      if (live && !document.hidden) raf = requestAnimationFrame(tick);
    }
    function wake() { if (!raf && !off) { last = performance.now(); raf = requestAnimationFrame(tick); } }
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return; if (!live) { live = true; x = e.clientX + 40; y = e.clientY + 60; }
      if (rest < 1.3 || Math.hypot(e.clientX - mx, e.clientY - my) > 2) rest = 0; mx = e.clientX; my = e.clientY;
      var t = e.target && e.target.closest ? e.target : null;
      hide = !!(t && t.closest('.stage3d,input,textarea,select,iframe,.sdt,.motion-btn,nav[aria-label="Primary"]')); happy = !!(t && !hide && t.closest('a,button,summary,[role=tab],label'));
      wake();
    }, { passive: true });
    window.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || off) return; hop = 1; kick = true; ring.style.left = e.clientX + 'px'; ring.style.top = e.clientY + 'px'; ring.classList.remove('go'); void ring.offsetWidth; ring.classList.add('go'); }, { passive: true });
    root.addEventListener('mouseleave', function () { live = false; el.classList.remove('is-on'); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden && live) wake(); });
    buddy = { wake: wake };
  }

  /* ---------- pause / play everything ---------- */
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'motion-btn';
  btn.innerHTML = '<svg class="i-pause" viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.6" height="12" rx="1.2"/><rect x="9.4" y="2" width="3.6" height="12" rx="1.2"/></svg><svg class="i-play" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.6v10.8c0 .8.9 1.3 1.600.8l8-5.400c.6-.4.6-1.200 0-1.600l-8-5.400C4.900 1.300 4 1.800 4 2.600z"/></svg>';
  function apply() {
    root.classList.toggle('motion-off', off); btn.setAttribute('aria-label', off ? 'Play animations' : 'Pause animations'); btn.title = off ? 'Play animations' : 'Pause animations';
    vids.forEach(sync); if (hero) hero.play(!off); else if (!off && document.readyState === 'complete') loadHero(); if (!off) startBuddy();
  }
  btn.addEventListener('click', function () { off = !off; try { localStorage.setItem('sd-motion', off ? 'off' : 'on'); } catch (e) { /* storage blocked */ } if (!off) root.classList.add('motion-on'); apply(); });
  /* ---------- header menus: click or hover opens, arrows and Escape work, expands in place on phones ---------- */
  (function () {
    var items = arr(document.querySelectorAll('nav[aria-label="Primary"] .nav-item')); if (!items.length) return;
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches, fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches, desk = function () { return window.innerWidth > 1080; };
    function links(it) { return arr(it.querySelectorAll('.nav-drop a')).filter(function (a) { var s = a.closest('.nd-sub'); return !s || s.parentNode.classList.contains('is-more'); }); }
    function more(li, on) { if (on && desk()) arr(li.parentNode.querySelectorAll('.nd-more.is-more')).forEach(function (o) { if (o !== li) more(o, false); }); li.classList.toggle('is-more', on); li.querySelector('.nd-tog').setAttribute('aria-expanded', on ? 'true' : 'false'); if (!on) li._pin = false; }
    var nav = items[0].closest('nav'), sheet = document.createElement('span'); sheet.className = 'nav-sheet'; sheet.setAttribute('aria-hidden', 'true'); nav.insertBefore(sheet, nav.firstChild); nav.classList.add('has-sheet');
    if (fine) items.forEach(function (it) {   // one soft highlight per panel glides to the row under the pointer
      var cols = it.querySelector('.nd-cols'); if (!cols) return;
      var glow = document.createElement('span'); glow.className = 'nd-glow'; glow.setAttribute('aria-hidden', 'true'); cols.insertBefore(glow, cols.firstChild); cols.classList.add('has-glow');
      cols.addEventListener('mouseover', function (e) {
        var a = e.target.closest('li a'); if (!a || !cols.contains(a)) { if (!e.target.closest('.nd-tog')) glow.classList.remove('on'); return; }
        var r = a.getBoundingClientRect(), c = cols.getBoundingClientRect(), first = !glow.classList.contains('on');
        function put() { glow.style.width = r.width + 'px'; glow.style.height = r.height + 'px'; glow.style.transform = 'translate(' + (r.left - c.left) + 'px,' + (r.top - c.top) + 'px)'; }
        if (first) { glow.classList.add('jump'); put(); void glow.offsetWidth; glow.classList.add('on'); void glow.offsetWidth; glow.classList.remove('jump'); } else put();
      });
      cols.addEventListener('mouseleave', function () { glow.classList.remove('on'); });
      cols.addEventListener('click', function (e) { if (e.target.closest('.nd-tog')) glow.classList.remove('on'); });
    });
    function current() { return items.filter(function (o) { return o.classList.contains('is-open'); })[0]; }
    function hold(el, fn) { el.style.transition = 'none'; fn(); void el.offsetWidth; el.style.transition = ''; }   // apply a start position without animating to it
    function place(it) {   // large panels span the page, edge to edge with the logo and the button; small ones start under their label
      var d = it._drop; d.style.width = d.style.top = ''; d.style.setProperty('--dx', '0px'); if (!desk()) return;
      var L = nav.querySelector('.nav-logo').getBoundingClientRect().left, R = nav.querySelector('.nav-cta').getBoundingClientRect().right, r = it.getBoundingClientRect(), wide = d.classList.contains('wide');
      d.style.top = Math.round(nav.getBoundingClientRect().bottom + 6 - r.top) + 'px';
      if (wide) d.style.width = Math.round(R - L) + 'px';
      var x = r.left + d.offsetLeft, dx = wide ? L - x : Math.min(0, R - (x + d.offsetWidth)); d.style.setProperty('--dx', Math.round(dx) + 'px');
    }
    function lay() {   // sheet follows the open panel; from closed it appears in place, from another tab it glides
      var it = current(); if (!it || !desk()) { sheet.classList.remove('is-on'); return; }
      var d = it._drop, n = nav.getBoundingClientRect(), r = it.getBoundingClientRect();
      function put() { sheet.style.width = d.offsetWidth + 'px'; sheet.style.height = d.offsetHeight + 'px'; sheet.style.transform = 'translate(' + (r.left - n.left + d.offsetLeft) + 'px,' + (r.top - n.top + d.offsetTop) + 'px)'; }
      if (!sheet.classList.contains('is-on') && +getComputedStyle(sheet).opacity < .05) hold(sheet, put); else put();
      sheet.classList.add('is-on');
    }
    if ('ResizeObserver' in window) { var ro = new ResizeObserver(function () { var it = current(); if (it && desk() && sheet.classList.contains('is-on') && Math.abs(sheet.offsetHeight - it._drop.offsetHeight) > 1) sheet.style.height = it._drop.offsetHeight + 'px'; }); items.forEach(function (it) { var d = it.querySelector('.nav-drop'); if (d) ro.observe(d); }); }   // on slow screens the sheet still ends at the full height
    function follow(it) {   // the sheet grows with a submenu, frame by frame, so the text never runs past its edge
      if (!desk()) return; var end = Date.now() + 520; sheet.classList.add('follow');
      (function step() { if (it.classList.contains('is-open')) sheet.style.height = it._drop.offsetHeight + 'px'; if (Date.now() < end && it.classList.contains('is-open')) requestAnimationFrame(step); else sheet.classList.remove('follow'); })();
    }
    function drop(it, x) { it._drop.style.setProperty('--from', x + 'px'); it._drop.style.setProperty('--rise', x ? '0px' : '-8px'); it._drop.style.setProperty('--out', x ? '.045s' : '.14s'); it._drop.style.setProperty('--in', x ? '.09s' : '.04s'); }   // when gliding, old text clears before the sheet moves away
    function close(it) { arr(it.querySelectorAll('.nd-more')).forEach(function (li) { more(li, false); }); it.classList.remove('is-open'); it._pin = false; it._top.setAttribute('aria-expanded', 'false'); }
    function shut(it) { if (it.classList.contains('is-open')) drop(it, 0); close(it); lay(); }
    function open(it, pin) {
      var was = current(), dir = was && was !== it && desk() ? (items.indexOf(it) > items.indexOf(was) ? 1 : -1) : 0, d = it._drop;
      if (was !== it) {
        if (was) { drop(was, -18 * dir); close(was); }
        if (desk()) hold(d, function () { drop(it, 26 * dir); place(it); });
      }
      if (was !== it) arr(it.querySelectorAll('.nd-more.is-in')).forEach(function (li) { more(li, true); li._pin = true; });   // on a page inside the group, show where you are
      it.classList.add('is-open'); if (pin) it._pin = true; it._top.setAttribute('aria-expanded', 'true'); lay(); if (was !== it && it.querySelector('.nd-more.is-more')) follow(it);
      if (!desk() && was !== it) d.firstElementChild.scrollTop = 0;   // each section opens at its first item
      if (!desk() && was !== it) setTimeout(function () { if (it.classList.contains('is-open')) { var box = it.closest('.nav-links'); box.scrollTo({ top: box.scrollTop + it.getBoundingClientRect().top - box.getBoundingClientRect().top, behavior: calm ? 'auto' : 'smooth' }); } }, 400);
    }
    items.forEach(function (it) {
      var top = it._top = it.querySelector('.nav-top'), d = it._drop = it.querySelector('.nav-drop'), tm;
      top.setAttribute('role', 'button'); top.setAttribute('aria-expanded', 'false'); top.setAttribute('aria-controls', d.id);
      top.addEventListener('click', function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); e.stopPropagation(); clearTimeout(tm); if (it.classList.contains('is-open') && (it._pin || !desk())) shut(it); else open(it, true); });
      top.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); top.click(); } if (e.key === 'ArrowDown') { e.preventDefault(); open(it, true); links(it)[0].focus(); } });
      d.addEventListener('keydown', function (e) { var l = links(it), i = l.indexOf(document.activeElement); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); l[(i + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length].focus(); } });
      d.addEventListener('click', function (e) { if (e.target.closest('a')) shut(it); });
      arr(d.querySelectorAll('.nd-more')).forEach(function (li) {
        var b = li.querySelector('.nd-tog'), hv;
        function size() { follow(it); }
        b.addEventListener('click', function (e) { e.stopPropagation(); clearTimeout(hv); var shown = li.classList.contains('is-more'); if (shown && !li._pin && fine && desk()) li._pin = true; else { more(li, !shown); li._pin = !shown; } size(); });
        li.addEventListener('keydown', function (e) { if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; e.preventDefault(); var on = e.key === 'ArrowRight'; if (!on && li.querySelector('.nd-sub').contains(document.activeElement)) li.querySelector('a').focus(); more(li, on); li._pin = on; size(); });
        if (fine) { li.addEventListener('mouseenter', function () { if (!desk()) return; hv = setTimeout(function () { if (!li.classList.contains('is-more')) { more(li, true); size(); } }, 120); }); li.addEventListener('mouseleave', function () { clearTimeout(hv); }); }
      });
      it.addEventListener('focusout', function (e) { if (desk() && e.relatedTarget && !it.contains(e.relatedTarget)) shut(it); });
      if (fine) {
        it.addEventListener('mouseenter', function (e) {
          if (!desk()) return; clearTimeout(tm); var toPanel = e.movementY > Math.abs(e.movementX) * .5;   // heading down into the open panel, not across to this tab
          tm = setTimeout(function () { if (!it.classList.contains('is-open')) open(it, false); }, current() ? (toPanel ? 280 : 40) : 90);
        });
        it.addEventListener('mouseleave', function () { if (!desk()) return; clearTimeout(tm); tm = setTimeout(function () { shut(it); }, 280); });
      }
    });
    document.addEventListener('click', function (e) { if (desk() && !e.target.closest('.nav-item')) items.forEach(shut); });
    document.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; items.forEach(function (it) { if (it.classList.contains('is-open')) { var had = it.contains(document.activeElement); shut(it); if (had) it._top.focus(); } }); });
    var was = desk(); window.addEventListener('resize', function () { if (desk() !== was) { was = desk(); items.forEach(shut); items.forEach(place); } else { var it = current(); if (it) place(it); lay(); } });
  })();

  /* ---------- music: off until asked for, nothing downloads before that, carries on across pages in this visit ---------- */
  var here = document.currentScript, tune = null, want = false, hidden = false;
  var mus = document.createElement('button'); mus.type = 'button'; mus.className = 'motion-btn music-btn';
  mus.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.2 14.7V4.6l9-1.9v10.1" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="4.900" cy="14.900" rx="2.600" ry="2.100"/><ellipse cx="13.900" cy="13" rx="2.600" ry="2.100"/><path class="i-slash" d="M2.500 2.500l15 15" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round"/></svg>';
  function keep(k, v) { try { v === undefined ? (v = sessionStorage.getItem(k)) : sessionStorage.setItem(k, v); } catch (e) { v = null; } return v; }
  function face() { var on = !!(tune && !tune.paused); mus.classList.toggle('is-on', on); mus.setAttribute('aria-label', on ? 'Turn music off' : 'Turn music on'); mus.title = on ? 'Turn music off' : 'Turn music on'; }
  function play() {
    want = true;
    if (!tune) {
      tune = new Audio(new URL('audio/daylight.mp3?v=1', here ? here.src : location.href).href); tune.loop = true; tune.volume = .7;
      var at = parseFloat(keep('sd-music-at')); if (at > 0) tune.addEventListener('loadedmetadata', function () { tune.currentTime = at % tune.duration; }, { once: true });
      tune.addEventListener('play', face); tune.addEventListener('pause', face);
    }
    return tune.play();
  }
  function stop() { want = false; if (tune) tune.pause(); }
  mus.addEventListener('click', function () { if (tune && !tune.paused) { keep('sd-music', 'off'); stop(); } else { keep('sd-music', 'on'); play().catch(face); } });
  document.addEventListener('visibilitychange', function () { if (!tune) return; if (document.hidden) { if (!tune.paused) { hidden = true; tune.pause(); } } else if (hidden && want) { hidden = false; tune.play().catch(face); } });
  window.addEventListener('pagehide', function () { if (tune) keep('sd-music-at', String(tune.currentTime)); });
  face();
  if (keep('sd-music') === 'on') play().catch(function () {   // browser wants a tap on each page first
    face(); function go(e) { if (e.target && e.target.closest && e.target.closest('.music-btn')) return; document.removeEventListener('pointerup', go); document.removeEventListener('keydown', go); if (want && tune.paused) tune.play().catch(face); }
    document.addEventListener('pointerup', go); document.addEventListener('keydown', go);
  });
  var bar = document.querySelector('nav[aria-label="Primary"]'), tog = bar && bar.querySelector('.nav-toggle');
  if (tog && window.innerWidth <= 1080) { bar.insertBefore(btn, tog); bar.insertBefore(mus, tog); } else { var stack = document.createElement('div'); stack.className = 'fab-stack'; stack.appendChild(mus); stack.appendChild(btn); document.body.appendChild(stack); } if (stored === 'on') root.classList.add('motion-on'); apply();
})();
