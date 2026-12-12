/* ── Hero banner carousel: #heroCarousel (shared; add/remove .carousel-item blocks, nothing else to edit) ── */
(function () {
  var hc = document.getElementById('heroCarousel'); if (!hc) return;
  var items = hc.querySelectorAll('.carousel-item'), foot = hc.querySelector('.banner-foot');
  if (items.length < 2) { if (foot) foot.style.display = 'none'; return; }          // 1 banner → no controls
  var dots = hc.querySelector('.carousel-indicators');
  if (dots && !dots.children.length) {                                                // dots are built from the slides
    Array.prototype.forEach.call(items, function (it, i) {
      var b = document.createElement('button'); b.type = 'button';
      b.setAttribute('data-bs-target', '#heroCarousel'); b.setAttribute('data-bs-slide-to', i);
      b.setAttribute('aria-label', 'Banner ' + (i + 1));
      if (i === 0) { b.className = 'active'; b.setAttribute('aria-current', 'true'); }
      dots.appendChild(b);
    });
  }
  hc.style.setProperty('--bn-interval', (parseInt(hc.getAttribute('data-bs-interval'), 10) || 7000) + 'ms');
  document.addEventListener('visibilitychange', function () {                         // pause in a background tab
    var c = bootstrap.Carousel.getOrCreateInstance(hc); document.hidden ? c.pause() : c.cycle();
  });
})();

/* ==========================================================================
   NaviZen Prime – shared theme script (vanilla JS, needs Bootstrap bundle)
   Modules (each runs only if its markup exists on the page):
     1 Mobile menu   2 Scroll reveal   3 Count-up numbers   4 Library filter
     5 Generic lead forms   6 Scholarship registration flow   7 Hero banner carousel · 8 Home page
   Optional config – define BEFORE this file:
     window.NP_CONFIG = { fee:500, endpoint:'/api/leads', payHandler:function(data,fee){...} }
   ========================================================================== */
(function () {
  'use strict';
  if (document.body.classList.contains('home')) return;   // home page has its own module block at the bottom
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var CFG = window.NP_CONFIG = Object.assign({
    fee: 500,                 // scholarship test fee (incl. GST), in rupees
    testHour: 10,             // test starts 10:00 on Sundays (local time)
    sundays: 6,               // how many upcoming Sundays to offer
    endpoint: '',             // POST target for lead / registration JSON ('' = log to console only)
    payHandler: null,         // function(data, fee) -> Promise<{paymentId}>  (plug your gateway here)
    demoPayment: true,        // true = simulated payment (no money moves). Set false once payHandler is set
    whatsapp: '917377737790'
  }, window.NP_CONFIG || {});

  /* ── helpers ─────────────────────────────────────────────── */
  function post(payload) {
    if (!CFG.endpoint) { console.info('[NP] lead payload (set NP_CONFIG.endpoint to send):', payload); return Promise.resolve(); }
    return fetch(CFG.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .catch(function (e) { console.error('[NP] submit failed', e); });
  }
  function rupees(n) { return '₹' + Number(n).toLocaleString('en-IN'); }

  /* ── 1 Mobile menu: close drawer first, then scroll ───────── */
  (function menu() {
    var oc = $('#mobileMenu'); if (!oc) return;
    $$('a[href]', oc).forEach(function (a) {
      a.addEventListener('click', function (e) {
        var h = a.getAttribute('href'), inst = bootstrap.Offcanvas.getOrCreateInstance(oc);
        if (h.charAt(0) === '#' && h.length > 1) {
          e.preventDefault();
          oc.addEventListener('hidden.bs.offcanvas', function () { var t = $(h); if (t) t.scrollIntoView({ behavior: 'smooth' }); }, { once: true });
        }
        inst.hide();
      });
    });
  })();

  /* ── 2 Scroll reveal ──────────────────────────────────────── */
  (function reveal() {
    if (!('IntersectionObserver' in window)) return;
    var sel = '.sec-head,.card,.fact-tile,.step,.mission-box,.accordion-item,.cta-box,.stats .col-6,.toolbar,.table-wrap,.note-box';
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12 });
    $$(sel).forEach(function (el) {
      if (el.closest('.form-card') || el.closest('.page-hero-sec')) return;       // never hide the hero / forms
      var i = Array.prototype.indexOf.call(el.parentNode.children, el) % 4;
      el.style.animationDelay = (i * 90) + 'ms'; el.classList.add('reveal'); io.observe(el);
    });
  })();

  /* ── 3 Count-up numbers: <b data-count="50000" data-suffix="+"> ── */
  (function counters() {
    var els = $$('[data-count]'); if (!els.length || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; io.unobserve(e.target);
        var el = e.target, end = +el.dataset.count, suf = el.dataset.suffix || '', t0 = null;
        (function step(t) {
          t0 = t0 || t; var p = Math.min((t - t0) / 1400, 1);
          el.innerHTML = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString('en-IN') + '<i>' + suf + '</i>';
          if (p < 1) requestAnimationFrame(step);
        })(performance.now());
      });
    }, { threshold: .4 });
    els.forEach(function (c) { io.observe(c); });
  })();

  /* ── 4 Library filter: [data-library] ─────────────────────── */
  $$('[data-library]').forEach(function (lib) {
    var items = $$('[data-item]', lib), q = $('[data-filter-search]', lib), sels = $$('[data-filter]', lib),
        label = $('[data-count-label]', lib), empty = $('[data-empty]', lib);
    function run() {
      var term = (q && q.value || '').trim().toLowerCase(), n = 0;
      items.forEach(function (it) {
        var ok = sels.every(function (s) { return !s.value || it.getAttribute('data-' + s.getAttribute('data-filter')) === s.value; });
        if (ok && term && it.textContent.toLowerCase().indexOf(term) < 0) ok = false;
        it.hidden = !ok; if (ok) n++;
      });
      if (label) label.textContent = n + (n === 1 ? ' item' : ' items');
      if (empty) empty.style.display = n ? 'none' : 'block';
    }
    if (q) q.addEventListener('input', run);
    sels.forEach(function (s) { s.addEventListener('change', run); });
    run();
  });

  /* ── 5 Generic lead form (any form[data-lead-form] outside #register) ── */
  $$('[data-lead-form]').forEach(function (form) {
    if (form.closest('#register')) return;
    var mob = form.querySelector('[name="mobile"]');
    if (mob) mob.addEventListener('input', function (e) { e.target.value = e.target.value.replace(/\D/g, ''); });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault(); form.classList.add('was-validated');
      if (!form.checkValidity()) return;
      post(Object.fromEntries(new FormData(form).entries()));
      var card = form.closest('.js-lead-card'); if (card) card.classList.add('sent');
    });
  });

  /* ── 6 Scholarship registration → review & pay → confirmation ── */
  (function scholarship() {
    var card = $('#register'); if (!card) return;
    var form = $('form', card), dt = $('#dt'), payPane = $('#payPane'), okPane = $('#okPane');
    var fmt = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

    // fee placeholders
    $$('[data-fee]').forEach(function (n) { n.textContent = rupees(CFG.fee); });

    $$('[data-demo]').forEach(function (n) { n.hidden = !CFG.demoPayment; });   // demo-mode notice

    // upcoming Sundays (skip a test that starts in less than 12 hours)
    var dates = [], d = new Date(); d.setHours(CFG.testHour, 0, 0, 0);
    d.setDate(d.getDate() + ((7 - d.getDay()) % 7));
    while (dates.length < CFG.sundays) {
      if (d.getTime() - Date.now() > 12 * 3600 * 1000) dates.push(new Date(d));
      d.setDate(d.getDate() + 7);
    }
    dates.forEach(function (x) {
      var o = document.createElement('option');
      o.value = x.toISOString(); o.textContent = fmt.format(x) + ' • ' + CFG.testHour + ':00 AM'; dt.appendChild(o);
    });

    // countdown (to selected date, else the next test)
    var cd = $('[data-countdown]');
    function tick() {
      if (!cd) return;
      var target = dt.value ? new Date(dt.value) : dates[0], ms = Math.max(0, target - new Date()), s = Math.floor(ms / 1000);
      var v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
      Object.keys(v).forEach(function (k) { var el = $('[data-' + k + ']', cd); if (el) el.textContent = String(v[k]).padStart(2, '0'); });
    }
    tick(); setInterval(tick, 1000); dt.addEventListener('change', tick);

    var mob = $('#m'); mob.addEventListener('input', function (e) { e.target.value = e.target.value.replace(/\D/g, ''); });

    var data = {};
    function show(p) { payPane.hidden = (p !== 'pay'); okPane.hidden = (p !== 'ok'); }
    function top() { card.scrollIntoView({ behavior: 'smooth', block: 'start' }); }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault(); form.classList.add('was-validated');
      if (!form.checkValidity()) { var bad = $(':invalid', form); if (bad) bad.focus(); return; }
      data = Object.fromEntries(new FormData(form).entries());
      data.test_date_label = fmt.format(new Date(data.test_date)); data.fee = CFG.fee;
      post(Object.assign({ stage: 'registered' }, data));
      $('#pName').textContent = data.name; $('#pDate').textContent = data.test_date_label; $('#pEmail').textContent = data.email;
      show('pay'); card.classList.add('sent'); top();
    });

    $('#editBtn').addEventListener('click', function (e) { e.preventDefault(); card.classList.remove('sent'); top(); });

    $('#payBtn').addEventListener('click', function () {
      var btn = this, lbl = $('[data-label]', btn); btn.disabled = true; lbl.textContent = 'Processing';
      var run = (!CFG.demoPayment && typeof CFG.payHandler === 'function')
        ? Promise.resolve(CFG.payHandler(data, CFG.fee))
        : new Promise(function (r) { setTimeout(function () { r({ paymentId: 'DEMO' + Math.random().toString(36).slice(2, 10).toUpperCase() }); }, 900); });
      run.then(function (res) {
        var ref = 'NP-' + String(Math.floor(100000 + Math.random() * 900000)), id = (res && res.paymentId) || '—';
        post(Object.assign({ stage: 'paid', ref: ref, paymentId: id }, data));
        $('#okRef').textContent = ref; $('#okName').textContent = data.name; $('#okDate').textContent = data.test_date_label;
        $('#okPay').textContent = id; $('#okEmail').textContent = data.email;
        $('#okWa').href = 'https://wa.me/?text=' + encodeURIComponent('I registered for the Navizen Prime Scholarship Test on ' + data.test_date_label + '. Ref: ' + ref);
        show('ok'); top();
      }).catch(function () {
        lbl.textContent = 'Pay'; btn.disabled = false; alert('Payment could not be completed. Please try again.');
      });
    });

    // mobile sticky bar hides while the form is on screen
    var bar = $('.sticky-register');
    if (bar && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { bar.classList.toggle('is-hidden', es[0].isIntersecting); }, { threshold: .15 }).observe(card);
    }
  })();

})();

/* ── 8 Home page (index.html, <body class="home">) ─────────────── */
(function(){
  if(!document.body.classList.contains('home'))return;
  /* Mobile menu: close the drawer first, then scroll to the section */
  var oc=document.getElementById('mobileMenu');
  oc.querySelectorAll('a[href]').forEach(function(a){
    a.addEventListener('click',function(e){
      var h=a.getAttribute('href'), inst=bootstrap.Offcanvas.getOrCreateInstance(oc);
      if(h.charAt(0)==='#'){
        e.preventDefault();
        oc.addEventListener('hidden.bs.offcanvas',function(){var t=document.querySelector(h);if(t)t.scrollIntoView({behavior:'smooth'})},{once:true});
      }
      inst.hide();
    });
  });

  /* Scroll reveal */
  var sel='.sec-head,.program,.course-card,.resource,.split,.mode-card,.step,.pillar-panel,.accordion-item,.cta-box,.trust .item,.stats .col-6';
  if('IntersectionObserver' in window){
    var ro=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');ro.unobserve(e.target)}})},{threshold:.12});
    document.querySelectorAll(sel).forEach(function(el){
      var i=Array.prototype.indexOf.call(el.parentNode.children,el)%4;
      el.style.animationDelay=(i*90)+'ms';el.classList.add('reveal');ro.observe(el);
    });
  }

  /* Count-up stats */
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    if(!e.isIntersecting)return;io.unobserve(e.target);
    var el=e.target,end=+el.dataset.count,suf=el.dataset.suffix||'',t0=null;
    (function step(t){t0=t0||t;var p=Math.min((t-t0)/1400,1);
      el.innerHTML=Math.round(end*(1-Math.pow(1-p,3)))+'<i>'+suf+'</i>';
      if(p<1)requestAnimationFrame(step)})(performance.now());
  })},{threshold:.4});
  document.querySelectorAll('[data-count]').forEach(function(c){io.observe(c)});

  /* Lead form: validation + success state. Connect your backend at the TODO. */
  document.querySelectorAll('[data-lead-form]').forEach(function(form){
    form.querySelector('[name="mobile"]').addEventListener('input',function(e){e.target.value=e.target.value.replace(/\D/g,'')});
    form.addEventListener('submit',function(ev){
      ev.preventDefault();
      form.classList.add('was-validated');
      if(!form.checkValidity())return;
      var data=Object.fromEntries(new FormData(form).entries());
      data.source=form.dataset.leadSource;
      /* TODO: send `data` to your endpoint, e.g.
         fetch('/api/leads',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}) */
      var card=form.closest('.lead-bar');
      var msg=(form.dataset.successTemplate||'').replace('{counselling_mode}',(data.counselling_mode||'').toLowerCase());
      card.querySelector('[data-success-message]').textContent=msg||'Our counsellor will call you shortly.';
      card.classList.add('sent');
    });
  });
})();
