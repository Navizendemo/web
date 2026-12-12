/* ==========================================================================
   NAVIZEN PRIME — SITE SCRIPT
   --------------------------------------------------------------------------
   Loaded on EVERY page after bootstrap.bundle.min.js. Header/footer are plain
   HTML; this file only adds behaviour. Each feature switches itself on by
   looking for its hook in the page, so pages never need extra wiring:

     .dropdown-submenu .sub-toggle   → fly-out sub menu toggle (touch / mobile)
     #mainMenu                       → offcanvas closes when a link is chosen
     form[data-lead-form]            → validation + success state, or redirect to a thank-you page (see below)
     [data-count]                    → animated counters
     .banner-img                     → hides a banner image that fails to load
     .nav-pills / .pillar-tabs       → opens the tab named in the URL #hash

   Lead form contract (works for any form):
     <form data-lead-form data-success-template="Thanks {name}! We will call {mobile}.">
       inputs with name="…"; add data-digits to restrict to numbers
     <div class="lead-success"><span data-success-message></span></div>
     Optional thank-you redirect: data-redirect="thank-you.html" data-lead-source="home-enquiry"
     Listen for the result:  document.addEventListener('lead:submitted', e => e.detail)
   ========================================================================== */
(function () {
  'use strict';

  var $  = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- 1. Fly-out sub menus: click/tap toggles, hover is handled by CSS ---------- */
  function initSubmenus() {
    $$('.dropdown-submenu > .sub-toggle').forEach(function (toggle) {
      toggle.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();                       // keep the parent Bootstrap dropdown open
        var item = toggle.parentElement;
        var wasOpen = item.classList.contains('open');
        $$('.dropdown-submenu.open', item.parentElement).forEach(function (s) { s.classList.remove('open'); });
        item.classList.toggle('open', !wasOpen);
        toggle.setAttribute('aria-expanded', String(!wasOpen));
      });
    });
    // closing a dropdown also collapses its fly-outs
    $$('.navbar .dropdown').forEach(function (dd) {
      dd.addEventListener('hidden.bs.dropdown', function () {
        $$('.dropdown-submenu.open', dd).forEach(function (s) { s.classList.remove('open'); });
      });
    });
  }

  /* ---------- 2. Offcanvas drawer closes after choosing a real link ---------- */
  function initDrawer() {
    var drawer = $('#mainMenu');
    if (!drawer || !window.bootstrap) return;
    drawer.addEventListener('click', function (e) {
      var link = e.target.closest('a[href]');
      if (!link || link.classList.contains('dropdown-toggle') || link.classList.contains('sub-toggle')) return;
      var instance = window.bootstrap.Offcanvas.getInstance(drawer);
      if (instance) instance.hide();
    });
  }

  /* ---------- 3. Lead forms ---------- */
  function fillTemplate(template, data) {
    return template.replace(/\{(\w+)\}/g, function (_, key) { return data[key] || ''; });
  }

  function initLeadForms() {
    $$('form[data-lead-form]').forEach(function (form) {
      // numeric-only inputs
      $$('input[data-digits], input[type="tel"]', form).forEach(function (input) {
        input.addEventListener('input', function () {
          input.value = input.value.replace(/\D/g, '').slice(0, input.maxLength > 0 ? input.maxLength : 15);
        });
      });

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        form.classList.add('was-validated');                 // Bootstrap paints invalid fields
        if (!form.checkValidity()) {
          var firstBad = $(':invalid', form);
          if (firstBad) firstBad.focus();
          return;
        }

        var data = {};
        new FormData(form).forEach(function (value, key) { data[key] = value; });
        data.name   = data.name   || (form.elements.fName ? form.elements.fName.value : '');
        data.mobile = data.mobile || (form.elements.fMobile ? form.elements.fMobile.value : '');

        var card = form.closest('.js-lead-card') || form.parentElement;
        var message = $('[data-success-message]', card);
        var template = form.getAttribute('data-success-template');
        if (message && template) message.textContent = fillTemplate(template, data);
        card.classList.add('is-submitted');

        // TODO: send `data` to your CRM / backend here (fetch POST). The event lets other scripts react.
        document.dispatchEvent(new CustomEvent('lead:submitted', { detail: data }));

        // Optional: send the lead to a thank-you page (a unique URL per lead type = easy conversion tracking).
        // <form data-redirect="thank-you.html" data-lead-source="home-enquiry">
        var redirect = form.getAttribute('data-redirect');
        if (redirect) {
          data.source = form.getAttribute('data-lead-source') || data.source || '';
          try { sessionStorage.setItem('np_lead', JSON.stringify(data)); } catch (err) { /* storage blocked: page still works */ }
          window.location.href = redirect + (redirect.indexOf('?') < 0 ? '?' : '&') + 'source=' + encodeURIComponent(data.source) +
            (data.ref ? '&ref=' + encodeURIComponent(data.ref) : '');
        }
      });

      form.addEventListener('reset', function () {
        form.classList.remove('was-validated');
        var card = form.closest('.js-lead-card');
        if (card) card.classList.remove('is-submitted');
      });
    });
  }

  /* ---------- 4. Animated counters: <b data-count="5000" data-suffix="+">0</b> ---------- */
  function initCounters() {
    var counters = $$('[data-count]');
    if (!counters.length) return;

    function format(el, value) {
      el.textContent = value.toLocaleString('en-IN') + (el.getAttribute('data-suffix') || '');
    }
    function run(el) {
      var target = parseFloat(el.getAttribute('data-count')) || 0;
      var start = null, duration = 1600;
      function frame(ts) {
        if (start === null) start = ts;
        var p = Math.min((ts - start) / duration, 1);
        format(el, Math.round(target * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }

    if (!('IntersectionObserver' in window)) { counters.forEach(function (el) { format(el, parseFloat(el.getAttribute('data-count')) || 0); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { run(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: .4 });
    counters.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 5. Banner images: if a file is missing, show the coloured fallback slide ---------- */
  function initBanner() {
    $$('.banner-img').forEach(function (img) {
      img.addEventListener('error', function () { img.remove(); });
    });
  }

  /* ---------- 6. Open the tab / accordion named in the URL (#neet, #syl-jee …) ---------- */
  function initHashTabs() {
    if (!location.hash || !window.bootstrap) return;
    var id = location.hash.slice(1);
    var trigger = $('[data-bs-target="#' + id + '"]') || $('[data-bs-target="#p-' + id + '"]') || $('[data-bs-target="#syl-' + id + '"]');
    if (trigger) window.bootstrap.Tab.getOrCreateInstance(trigger).show();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initSubmenus();
    initDrawer();
    initLeadForms();
    initCounters();
    initBanner();
    initHashTabs();
  });
})();
