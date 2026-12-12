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
  Array.prototype.forEach.call(items, function (it) {                                  // fill spare height with the banner's edge colour
    var img = it.querySelector('img'), bg = it.getAttribute('data-bg');
    function paint(c) { it.style.setProperty('--slide-bg', c); }
    if (bg) return paint(bg);
    if (!img) return;
    function sample() {
      try {
        var cv = document.createElement('canvas'); cv.width = cv.height = 8;
        var cx = cv.getContext('2d'); cx.drawImage(img, 0, 0, 8, 8);
        var a = cx.getImageData(0, 0, 1, 1).data, b = cx.getImageData(0, 7, 1, 1).data;   // top-left + bottom-left pixels
        if (a[3] < 200 || b[3] < 200) return;                                              // transparent banner → stay white
        paint('rgb(' + Math.round((a[0] + b[0]) / 2) + ',' + Math.round((a[1] + b[1]) / 2) + ',' + Math.round((a[2] + b[2]) / 2) + ')');
      } catch (e) { /* file:// or cross-origin image: keep white */ }
    }
    if (img.complete && img.naturalWidth) sample(); else img.addEventListener('load', sample);
  });
  document.addEventListener('visibilitychange', function () {                         // pause in a background tab
    var c = bootstrap.Carousel.getOrCreateInstance(hc); document.hidden ? c.pause() : c.cycle();
  });
})();

/* ==========================================================================
   NaviZen Prime – shared theme script (vanilla JS, needs Bootstrap bundle)
   One file for the whole site: home page, inner pages, scholarship page,
   Navizen Quest campaign and the thank-you pages.
   Each module runs only if its markup exists on the page:
     1 Mobile menu · 2 Scroll reveal · 3 Count-up · 4 Library filter · 5 Lead forms (+ thank-you redirect)
     6 Test registration (#register: paid scholarship flow OR free Navizen Quest) · 7 Hero banner carousel
     8 Home page · 9 Thank-you pages · 10 Open tab from URL #hash
   Optional config – define BEFORE this file:
     window.NP_CONFIG = { fee:500, endpoint:'/api/leads', payHandler:function(data,fee){...} }
   Lead form contract:
     <form data-lead-form data-redirect="thank-you.html" data-lead-source="contact-page" data-success-template="Thanks {name}">
     Listen for the lead:  document.addEventListener('lead:submitted', e => e.detail)
   ========================================================================== */
(function () {
  'use strict';
  if (document.body.classList.contains('home')) return;   // home page has its own module block at the bottom
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var CFG = window.NP_CONFIG = Object.assign({
    fee: 500,                 // scholarship test fee (incl. GST), in rupees
    testHour: 10,             // test starts 10:00 on Sundays (local time)
    sundays: 4,               // how many upcoming Sundays to offer
    endpoint: '',             // POST target for lead / registration JSON ('' = log to console only)
    payHandler: null,         // function(data, fee) -> Promise<{paymentId}>  (plug your gateway here)
    demoPayment: true,        // true = simulated payment (no money moves). Set false once payHandler is set
    paidThankYou: 'thank-you-scholarship.html',
    whatsapp: '917377737790'
  }, window.NP_CONFIG || {});

  /* ── helpers ─────────────────────────────────────────────── */
  function post(payload) {
    if (!CFG.endpoint) { console.info('[NP] lead payload (set NP_CONFIG.endpoint to send):', payload); return Promise.resolve(); }
    return fetch(CFG.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .catch(function (e) { console.error('[NP] submit failed', e); });
  }
  function rupees(n) { return '₹' + Number(n).toLocaleString('en-IN'); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function formData(form) { var d = {}; new FormData(form).forEach(function (v, k) { d[k] = v; }); return d; }
  function fill(tpl, data) { return String(tpl).replace(/\{(\w+)\}/g, function (_, k) { return data[k] || ''; }); }
  function digitsOnly(root) {
    $$('input[data-digits], input[type="tel"]', root).forEach(function (i) {
      i.addEventListener('input', function () { i.value = i.value.replace(/\D/g, '').slice(0, i.maxLength > 0 ? i.maxLength : 15); });
    });
  }
  function remember(lead) { try { sessionStorage.setItem('np_lead', JSON.stringify(lead)); } catch (e) { /* storage blocked: page still works */ } }
  function go(url, source, ref) {
    window.location.href = url + (url.indexOf('?') < 0 ? '?' : '&') + 'source=' + encodeURIComponent(source || '') + (ref ? '&ref=' + encodeURIComponent(ref) : '');
  }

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
    var sel = '.sec-head,.card,.fact-tile,.step,.mission-box,.accordion-item,.cta-box,.stats .col-6,.toolbar,.table-wrap,.note-box,.file-row,.centre-card,.program-block';
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12 });
    $$(sel).forEach(function (el) {
      if (el.closest('.form-card') || el.closest('.page-hero-sec') || el.closest('.ty-card') || el.closest('[hidden]')) return;   // never hide the hero / forms / thank-you card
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
      if (label) label.textContent = n + ' of ' + items.length + ' shown';
      if (empty) empty.style.display = n ? 'none' : 'block';
    }
    if (q) q.addEventListener('input', run);
    sels.forEach(function (s) { s.addEventListener('change', run); });
    run();
  });

  /* ── 5 Lead forms: any form[data-lead-form] outside #register ──
        validates → shows success message → (optional) redirects to a thank-you page ── */
  $$('[data-lead-form]').forEach(function (form) {
    if (form.closest('#register')) return;
    digitsOnly(form);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault(); form.classList.add('was-validated');
      if (!form.checkValidity()) { var bad = $(':invalid', form); if (bad) bad.focus(); return; }
      var data = formData(form);
      data.source = form.getAttribute('data-lead-source') || data.source || '';
      var card = form.closest('.js-lead-card') || form.parentElement;
      var msg = $('[data-success-message]', card), tpl = form.getAttribute('data-success-template');
      if (msg && tpl) msg.textContent = fill(tpl, data);
      card.classList.add('sent', 'is-submitted');
      post(data);
      document.dispatchEvent(new CustomEvent('lead:submitted', { detail: data }));
      var redirect = form.getAttribute('data-redirect');
      if (redirect) { remember(data); go(redirect, data.source, data.ref); }
    });
    form.addEventListener('reset', function () {
      form.classList.remove('was-validated');
      var card = form.closest('.js-lead-card'); if (card) card.classList.remove('sent', 'is-submitted');
    });
  });

  /* ── 6 Test registration: #register
        • with #payPane  → scholarship test: details → review & pay → confirmation → thank-you page
        • without it     → free Navizen Quest: details → thank-you page (form[data-redirect]) ── */
  (function registration() {
    var card = $('#register'); if (!card) return;
    var form = $('form', card), dt = $('#dt'), payPane = $('#payPane'), okPane = $('#okPane');
    var days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], mons = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    // fee placeholders
    $$('[data-fee],#fFee,#pFee,#pAmt,#payBtnAmt').forEach(function (n) { n.textContent = rupees(CFG.fee); });
    var chip = $('#chipFee'); if (chip) chip.textContent = '🎓 Test fee ' + rupees(CFG.fee);
    $$('[data-demo]').forEach(function (n) { n.hidden = !CFG.demoPayment; });

    // upcoming Sundays
    function nextSunday(from) {
      var d = new Date(from); d.setHours(CFG.testHour, 0, 0, 0);
      d.setDate(d.getDate() + (7 - d.getDay()) % 7);
      if (d <= from) d.setDate(d.getDate() + 7);
      return d;
    }
    var first = nextSunday(new Date());
    if (dt) for (var i = 0; i < CFG.sundays; i++) {
      var d = new Date(first); d.setDate(first.getDate() + 7 * i);
      var label = days[d.getDay()] + ', ' + d.getDate() + ' ' + mons[d.getMonth()] + ' ' + d.getFullYear();
      var o = document.createElement('option'); o.value = label; o.textContent = label + ' • ' + CFG.testHour + ':00 AM'; dt.appendChild(o);
    }

    // countdown to the next test
    var cd = $('[data-countdown]');
    function tick() {
      if (!cd) return;
      var diff = first - new Date();
      if (diff < 0) { first = nextSunday(new Date()); diff = first - new Date(); }
      var s = Math.floor(diff / 1000), v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
      Object.keys(v).forEach(function (k) { var el = $('[data-' + k + ']', cd); if (el) el.textContent = pad(v[k]); });
    }
    tick(); setInterval(tick, 1000);

    // keep campaign source (utm / ref) with the lead
    var src = $('#src');
    if (src) try {
      var q = new URLSearchParams(location.search);
      var parts = ['utm_source', 'utm_medium', 'utm_campaign', 'ref'].map(function (k) { return q.get(k) ? k + '=' + q.get(k) : ''; }).filter(Boolean);
      if (parts.length) src.value = (src.value ? src.value + '?' : '') + parts.join('&');
    } catch (e) { /* ignore */ }

    $$('input[type="tel"]', card).forEach(function (m) { m.addEventListener('input', function () { m.value = m.value.replace(/\D/g, '').slice(0, 10); }); });

    var lead = null, REG = null;
    function show(p) { if (payPane) payPane.hidden = (p !== 'pay'); if (okPane) okPane.hidden = (p !== 'ok'); }
    function top() { card.scrollIntoView({ behavior: 'smooth', block: 'center' }); }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault(); form.classList.add('was-validated');
      if (!form.checkValidity()) { var bad = $(':invalid', form); if (bad) bad.focus(); return; }
      lead = formData(form);
      lead.source = form.getAttribute('data-lead-source') || lead.source || 'scholarship-page';

      if (!payPane) {                                              // ── free registration (Navizen Quest) ──
        lead.ref = (form.getAttribute('data-ref-prefix') || 'NQ') + '-' + Date.now().toString(36).toUpperCase().slice(-6);
        post(Object.assign({ stage: 'registered' }, lead));
        document.dispatchEvent(new CustomEvent('lead:submitted', { detail: lead }));
        card.classList.add('sent', 'is-submitted');
        var redirect = form.getAttribute('data-redirect');
        if (redirect) { remember(lead); go(redirect, lead.source, lead.ref); }
        return;
      }
      /* ── paid scholarship test: step 2 ── */
      REG = 'NP-' + Date.now().toString(36).toUpperCase().slice(-6);
      post(Object.assign({ stage: 'registered', ref: REG, fee: CFG.fee }, lead));   // save now so abandoned payments can be followed up
      document.dispatchEvent(new CustomEvent('lead:submitted', { detail: lead }));
      $('#pName').textContent = lead.name + (lead['class'] ? ' • ' + lead['class'] : '');
      $('#pDate').textContent = lead.test_date; $('#pEmail').textContent = lead.email;
      var pb = $('#payBtn'); pb.disabled = false; $('[data-label]', pb).textContent = 'Pay';
      show('pay'); card.classList.add('sent', 'is-submitted'); top();
    });

    var edit = $('#editBtn');
    if (edit) edit.addEventListener('click', function (e) { e.preventDefault(); card.classList.remove('sent', 'is-submitted'); top(); });

    function paid(paymentId) {
      post(Object.assign({ stage: 'paid', ref: REG, paymentId: paymentId, fee: CFG.fee }, lead));
      $('#okRef').textContent = REG;
      $('#okName').textContent = lead.name + (lead['class'] ? ' • ' + lead['class'] : '');
      $('#okDate').textContent = lead.test_date; $('#okPay').textContent = paymentId; $('#okEmail').textContent = lead.email;
      var wa = $('#okWa');
      if (wa) wa.href = 'https://wa.me/?text=' + encodeURIComponent('I just registered for the Navizen Prime Scholarship Test (Reg. ' + REG + '). Register here: ' + location.href.split('?')[0]);
      show('ok'); top();
      remember({ name: lead.name, parent_name: lead.parent_name, email: lead.email, mobile: lead.mobile, 'class': lead['class'], program: lead.program,
                 city: lead.city, state: lead.state, test_date: lead.test_date, source: lead.source, ref: REG, payment_id: paymentId, amount: CFG.fee });
      setTimeout(function () { window.location.href = CFG.paidThankYou + '?ref=' + encodeURIComponent(REG); }, 1200);
    }

    var payBtn = $('#payBtn');
    if (payBtn) payBtn.addEventListener('click', function () {
      var btn = this, lbl = $('[data-label]', btn); btn.disabled = true; lbl.textContent = 'Processing…';
      var run = (!CFG.demoPayment && typeof CFG.payHandler === 'function')
        ? Promise.resolve(CFG.payHandler(lead, CFG.fee))
        : new Promise(function (r) { setTimeout(function () { r({ paymentId: 'SIM' + Date.now().toString(36).toUpperCase().slice(-7) }); }, 900); });
      run.then(function (res) { paid((res && res.paymentId) || '—'); })
         .catch(function () { lbl.textContent = 'Pay'; btn.disabled = false; alert('Payment could not be completed. Please try again.'); });
    });

    // mobile sticky bar hides while the form is on screen
    var bar = $('.sticky-register');
    if (bar && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { bar.classList.toggle('is-hidden', es[0].isIntersecting); }, { threshold: .15 }).observe(card);
    }
  })();

  /* ── 9 Thank-you pages: <body class="thank-you-page" data-conversion="…"> ──
        fills [data-ty="name"] etc. from the saved lead and fires ONE conversion event into dataLayer ── */
  (function thankYou() {
    if (!document.body.classList.contains('thank-you-page')) return;
    var params = new URLSearchParams(location.search), lead = {};
    try { lead = JSON.parse(sessionStorage.getItem('np_lead') || '{}'); } catch (e) { lead = {}; }
    if (!lead.ref && params.get('ref')) lead.ref = params.get('ref');
    if (!lead.source && params.get('source')) lead.source = params.get('source');
    $$('[data-ty]').forEach(function (el) {
      var v = lead[el.getAttribute('data-ty')];
      if (v) el.textContent = v; else if (el.hasAttribute('data-ty-optional')) { var row = el.closest('[data-ty-row]'); if (row) row.hidden = true; }
    });
    var first = (lead.name || '').split(' ')[0];
    $$('[data-ty-first]').forEach(function (el) { if (first) el.textContent = ', ' + first; });
    var wa = $('#tyWa');
    if (wa) {
      var base = location.origin + location.pathname.replace(/[^/]*$/, '') + (wa.getAttribute('data-share-page') || 'index.html');
      var msg = (wa.getAttribute('data-share-text') || 'I just registered with Navizen Prime') + (lead.ref ? ' (Reg. ' + lead.ref + ')' : '') + '. Register here: ' + base;
      wa.href = 'https://wa.me/?text=' + encodeURIComponent(msg);
    }
    var conversion = document.body.getAttribute('data-conversion'), key = 'np_tracked_' + (lead.ref || conversion), already = false;
    try { already = sessionStorage.getItem(key) === '1'; } catch (e) { /* ignore */ }
    if (conversion && !already) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: conversion, lead_source: lead.source || '', lead_ref: lead.ref || '', value: lead.amount || 0, currency: 'INR' });
      try { sessionStorage.setItem(key, '1'); } catch (e) { /* ignore */ }
    }
  })();

  /* ── 10 Open the tab named in the URL (#neet, #syl-jee …) ── */
  (function hashTabs() {
    if (!location.hash || !window.bootstrap) return;
    var id = location.hash.slice(1);
    var t = $('[data-bs-target="#' + id + '"]') || $('[data-bs-target="#p-' + id + '"]') || $('[data-bs-target="#syl-' + id + '"]');
    if (t) window.bootstrap.Tab.getOrCreateInstance(t).show();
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
      var redirect=form.getAttribute('data-redirect');                              /* thank-you page: <form data-redirect="thank-you.html"> */
      if(redirect){
        data.source=form.getAttribute('data-lead-source')||data.source||'';
        try{sessionStorage.setItem('np_lead',JSON.stringify(data))}catch(err){}
        document.dispatchEvent(new CustomEvent('lead:submitted',{detail:data}));
        window.location.href=redirect+(redirect.indexOf('?')<0?'?':'&')+'source='+encodeURIComponent(data.source);
      }
    });
  });
})();
