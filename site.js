/* SD Advisory — shared behaviour. No dependencies. Loaded with defer on every page.
   Everything here is progressive enhancement: with JavaScript off, all content is visible and forms still submit. */
(function () {
  'use strict';

  var NAV_OFFSET = 72; // compact nav height + breathing room, used when scrolling to anchors

  /* ---------------- Mobile navigation ---------------- */
  var toggle = document.querySelector('nav .nav-toggle');
  var menu = document.getElementById('nav-menu');
  if (toggle && menu) {
    var fit = function () { menu.style.setProperty('--menu-h', Math.max(160, window.innerHeight - Math.round(menu.parentNode.getBoundingClientRect().bottom)) + 'px'); }; // the phone menu ends at the bottom of the screen
    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (open) fit();
      menu.classList.toggle('open', open);
    };
    toggle.addEventListener('click', function () { setOpen(toggle.getAttribute('aria-expanded') !== 'true'); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setOpen(false); toggle.focus(); }
    });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 1080) setOpen(false); else if (menu.classList.contains('open')) fit(); });
  }

  /* ---------------- Header: compact, solid state once the page scrolls ---------------- */
  var navEl = document.querySelector('nav');
  if (navEl) {
    var onScroll = function () { navEl.classList.toggle('is-scrolled', (window.pageYOffset || document.documentElement.scrollTop) > 12); };
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------------- Motion preferences: stop the hero's travelling signal for reduced-motion users ---------------- */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) document.querySelectorAll('svg.net').forEach(function (svg) { if (svg.pauseAnimations) svg.pauseAnimations(); });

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

    var ink = document.createElement('span'); ink.className = 'tab-ink'; ink.setAttribute('aria-hidden', 'true'); list.appendChild(ink); root.classList.add('has-ink');
    var cur = -1, calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function mark() { // the white pill sits behind the active tab
      var t = tabs[cur]; if (!t || !t.offsetWidth) return;
      ink.style.width = t.offsetWidth + 'px'; ink.style.transform = 'translateX(' + t.offsetLeft + 'px)';
    }
    function select(i, focusTab, scroll, quiet) {
      var from = cur; cur = i; if (!quiet) ink.classList.add('is-live');
      panels.forEach(function (p, k) {
        var on = k === i; p.hidden = !on;
        tabs[k].setAttribute('aria-selected', on ? 'true' : 'false'); tabs[k].tabIndex = on ? 0 : -1;
        tabs[k].classList.toggle('is-active', on);
      });
      mark();
      if (!quiet && from !== i) {
        var np = panels[i]; np.style.setProperty('--tx', (i > from ? 22 : -22) + 'px'); np.classList.remove('tab-in'); void np.offsetWidth; np.classList.add('tab-in');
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
    function reset() { ink.classList.remove('is-live'); mark(); }
    window.addEventListener('resize', reset); if (document.fonts && document.fonts.ready) document.fonts.ready.then(reset);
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
