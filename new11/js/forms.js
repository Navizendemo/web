// Forms: enquiry forms, scholarship test registration (with payment) and thank-you pages.
(function () {
  'use strict';

  const config = window.SITE_CONFIG;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const isHome = document.body.classList.contains('home');

  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  // ---------- helpers ----------

  function sendToServer(payload) {
    if (!config.leadEndpoint) {
      console.info('Lead data (set leadEndpoint in config.js to send it):', payload);
      return Promise.resolve();
    }
    return fetch(config.leadEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).catch((error) => console.error('Could not send form data', error));
  }

  const formatRupees = (amount) => '₹' + Number(amount).toLocaleString('en-IN');
  const twoDigits = (n) => String(n).padStart(2, '0');
  const shortRef = () => Date.now().toString(36).toUpperCase().slice(-6);
  const readForm = (form) => Object.fromEntries(new FormData(form).entries());

  // "Thanks {name}" -> "Thanks Riya"
  function fillTemplate(template, data) {
    return String(template).replace(/\{(\w+)\}/g, (_, key) => {
      const value = data[key] || '';
      return key === 'counselling_mode' ? value.toLowerCase() : value;
    });
  }

  function onlyDigits(root) {
    $$('input[data-digits], input[type="tel"], input[name="mobile"]', root).forEach((input) => {
      input.addEventListener('input', () => {
        const limit = input.maxLength > 0 ? input.maxLength : 15;
        input.value = input.value.replace(/\D/g, '').slice(0, limit);
      });
    });
  }

  // Keep the lead in session storage so the thank-you page can show it
  function rememberLead(lead) {
    try {
      sessionStorage.setItem('np_lead', JSON.stringify(lead));
    } catch (error) {
      // storage blocked, the page still works
    }
  }

  function goTo(url, source, ref) {
    const separator = url.includes('?') ? '&' : '?';
    let target = url + separator + 'source=' + encodeURIComponent(source || '');
    if (ref) target += '&ref=' + encodeURIComponent(ref);
    window.location.href = target;
  }

  function validate(form) {
    form.classList.add('was-validated');
    if (form.checkValidity()) return true;
    const firstError = $(':invalid', form);
    if (firstError) firstError.focus();
    return false;
  }

  function announceLead(lead) {
    document.dispatchEvent(new CustomEvent('lead:submitted', { detail: lead }));
  }

  // ---------- enquiry forms: form[data-lead-form] ----------

  function initLeadForms() {
    $$('[data-lead-form]').forEach((form) => {
      if (form.closest('#register')) return;          // handled by the registration flow below
      onlyDigits(form);

      form.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!validate(form)) return;

        const data = readForm(form);
        data.source = form.getAttribute('data-lead-source') || data.source || '';

        const card = form.closest('.js-lead-card, .lead-bar') || form.parentElement;
        const message = $('[data-success-message]', card);
        const template = form.getAttribute('data-success-template');
        if (message && template) message.textContent = fillTemplate(template, data);
        else if (message && isHome) message.textContent = 'Our counsellor will call you shortly.';
        card.classList.add('sent', 'is-submitted');

        sendToServer(data);
        announceLead(data);

        const redirect = form.getAttribute('data-redirect');
        if (redirect) {
          rememberLead(data);
          goTo(redirect, data.source, data.ref);
        }
      });

      form.addEventListener('reset', () => {
        form.classList.remove('was-validated');
        const card = form.closest('.js-lead-card');
        if (card) card.classList.remove('sent', 'is-submitted');
      });
    });
  }

  // ---------- test registration: #register ----------
  // With #payPane: details -> review and pay -> confirmation -> thank-you page (scholarship test).
  // Without it: details -> thank-you page (free Navizen Quest).

  function parseTestDate(text) {
    const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(text || '').trim());
    if (!match) return null;
    const date = new Date(+match[1], +match[2] - 1, +match[3], config.testHour, 0, 0, 0);
    return isNaN(date) ? null : date;
  }

  function fillText(attribute, text) {
    $$('[' + attribute + ']').forEach((el) => { el.textContent = text; });
  }

  function showTestDate(testAt, dateSelect) {
    const short = MONTHS[testAt.getMonth()].slice(0, 3);
    const label = DAYS[testAt.getDay()].slice(0, 3) + ', ' + testAt.getDate() + ' ' + short + ' ' + testAt.getFullYear();
    const hour = testAt.getHours();
    const clock = (hour % 12 || 12) + ':00 ' + (hour < 12 ? 'AM' : 'PM');

    if (dateSelect) {
      dateSelect.innerHTML = '';
      const option = document.createElement('option');
      option.value = label;
      option.textContent = label;
      option.selected = true;
      dateSelect.appendChild(option);
      dateSelect.value = label;
    }

    fillText('data-td-mon', short.toUpperCase());
    fillText('data-td-day', String(testAt.getDate()));
    fillText('data-td-year', String(testAt.getFullYear()));
    fillText('data-td-full', DAYS[testAt.getDay()] + ', ' + testAt.getDate() + ' ' + MONTHS[testAt.getMonth()] + ' ' + testAt.getFullYear());
    fillText('data-td-time', 'Starts ' + clock);
    fillText('data-td-short', testAt.getDate() + ' ' + short + ' ' + testAt.getFullYear());
  }

  function startCountdown(testAt) {
    const box = $('[data-countdown]');
    if (!box || !testAt) return;

    function update() {
      const seconds = Math.floor(Math.max(0, testAt - new Date()) / 1000);
      const parts = {
        d: Math.floor(seconds / 86400),
        h: Math.floor((seconds % 86400) / 3600),
        m: Math.floor((seconds % 3600) / 60),
        s: seconds % 60
      };
      Object.keys(parts).forEach((key) => {
        const el = $('[data-' + key + ']', box);
        if (el) el.textContent = twoDigits(parts[key]);
      });
    }
    update();
    setInterval(update, 1000);
  }

  function initRegistration() {
    const card = $('#register');
    if (!card) return;

    const form = $('form', card);
    const payPane = $('#payPane');
    const okPane = $('#okPane');
    let lead = null;
    let ref = '';

    // Fee shown in the page
    $$('[data-fee], #fFee, #pFee, #pAmt, #payBtnAmt').forEach((el) => { el.textContent = formatRupees(config.fee); });
    const feeChip = $('#chipFee');
    if (feeChip) feeChip.textContent = '🎓 Test fee ' + formatRupees(config.fee);

    // The demo notice only appears while payment runs in demo mode
    const demo = window.Payment.isDemo();
    $$('[data-demo]').forEach((el) => { el.hidden = !demo; });

    // Test date: one date for the whole site, or <div id="register" data-test-date="2026-12-27"> per page
    const testAt = parseTestDate(card.getAttribute('data-test-date')) || parseTestDate(config.testDate);
    if (testAt) showTestDate(testAt, $('#dt'));
    else console.error('Invalid testDate in config.js. Use YYYY-MM-DD.');
    startCountdown(testAt);

    // Keep campaign tags (utm, ref) with the lead
    const sourceField = $('#src');
    if (sourceField) {
      const query = new URLSearchParams(location.search);
      const tags = ['utm_source', 'utm_medium', 'utm_campaign', 'ref']
        .filter((key) => query.get(key))
        .map((key) => key + '=' + query.get(key));
      if (tags.length) sourceField.value = (sourceField.value ? sourceField.value + '?' : '') + tags.join('&');
    }

    // Offline test mode shows a note about the centre
    const modeNote = $('#modeNote');
    const modeSelect = $('#tm');
    function updateModeNote() {
      if (modeNote && modeSelect) modeNote.hidden = !/^offline/i.test(modeSelect.value);
    }
    if (modeSelect) modeSelect.addEventListener('change', updateModeNote);
    updateModeNote();

    onlyDigits(card);

    const showPane = (name) => {
      if (payPane) payPane.hidden = name !== 'pay';
      if (okPane) okPane.hidden = name !== 'ok';
    };
    const scrollToCard = () => card.scrollIntoView({ behavior: 'smooth', block: 'center' });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!validate(form)) return;

      lead = readForm(form);
      lead.source = form.getAttribute('data-lead-source') || lead.source || 'scholarship-page';
      if (testAt) lead.test_date_iso = config.testDate;

      // Free registration (Navizen Quest)
      if (!payPane) {
        lead.ref = (form.getAttribute('data-ref-prefix') || 'NQ') + '-' + shortRef();
        sendToServer(Object.assign({ stage: 'registered' }, lead));
        announceLead(lead);
        card.classList.add('sent', 'is-submitted');

        const redirect = form.getAttribute('data-redirect');
        if (redirect) {
          rememberLead(lead);
          goTo(redirect, lead.source, lead.ref);
        }
        return;
      }

      // Paid scholarship test: save the lead first so abandoned payments can be followed up
      ref = 'NP-' + shortRef();
      sendToServer(Object.assign({ stage: 'registered', ref, fee: config.fee }, lead));
      announceLead(lead);

      $('#pName').textContent = lead.name + (lead['class'] ? ' • ' + lead['class'] : '');
      $('#pDate').textContent = lead.test_date;
      $('#pMode').textContent = lead.test_mode || '—';
      $('#pEmail').textContent = lead.email;

      const error = $('#payErr');
      if (error) error.hidden = true;
      const button = $('#payBtn');
      button.disabled = false;
      $('[data-label]', button).textContent = 'Pay';

      showPane('pay');
      card.classList.add('sent', 'is-submitted');
      scrollToCard();
    });

    const editButton = $('#editBtn');
    if (editButton) {
      editButton.addEventListener('click', (event) => {
        event.preventDefault();
        card.classList.remove('sent', 'is-submitted');
        scrollToCard();
      });
    }

    function showPayError(message) {
      const el = $('#payErr');
      if (!el) return;
      el.textContent = message || '';
      el.hidden = !message;
    }

    function onPaid(paymentId) {
      sendToServer(Object.assign({ stage: 'paid', ref, paymentId, fee: config.fee }, lead));

      $('#okRef').textContent = ref;
      $('#okName').textContent = lead.name + (lead['class'] ? ' • ' + lead['class'] : '');
      $('#okDate').textContent = lead.test_date;
      $('#okMode').textContent = lead.test_mode || '—';
      $('#okPay').textContent = paymentId;
      $('#okEmail').textContent = lead.email;

      const whatsapp = $('#okWa');
      if (whatsapp) {
        const text = 'I just registered for the Navizen Prime Scholarship Test (Reg. ' + ref + '). Register here: ' + location.href.split('?')[0];
        whatsapp.href = 'https://wa.me/?text=' + encodeURIComponent(text);
      }

      showPane('ok');
      scrollToCard();

      rememberLead({
        name: lead.name, parent_name: lead.parent_name, email: lead.email, mobile: lead.mobile,
        'class': lead['class'], program: lead.program, city: lead.city, state: lead.state,
        test_date: lead.test_date, test_mode: lead.test_mode, source: lead.source,
        ref, payment_id: paymentId, amount: config.fee
      });

      setTimeout(() => {
        window.location.href = config.paidThankYou + '?ref=' + encodeURIComponent(ref);
      }, 1200);
    }

    const payButton = $('#payBtn');
    if (payButton) {
      payButton.addEventListener('click', () => {
        const label = $('[data-label]', payButton);
        showPayError('');
        payButton.disabled = true;
        label.textContent = 'Processing…';

        window.Payment.start(lead, ref)
          .then((result) => onPaid((result && result.paymentId) || '—'))
          .catch((error) => {
            label.textContent = 'Pay';
            payButton.disabled = false;
            showPayError((error && error.message) || 'Payment could not be completed. Please try again.');
          });
      });
    }

    // On mobile the sticky register bar hides while the form is on screen
    const stickyBar = $('.sticky-register');
    if (stickyBar && 'IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        stickyBar.classList.toggle('is-hidden', entries[0].isIntersecting);
      }, { threshold: 0.15 }).observe(card);
    }
  }

  // ---------- thank-you pages: <body class="thank-you-page" data-conversion="..."> ----------

  function initThankYou() {
    if (!document.body.classList.contains('thank-you-page')) return;

    const params = new URLSearchParams(location.search);
    let lead = {};
    try {
      lead = JSON.parse(sessionStorage.getItem('np_lead') || '{}');
    } catch (error) {
      lead = {};
    }
    if (!lead.ref && params.get('ref')) lead.ref = params.get('ref');
    if (!lead.source && params.get('source')) lead.source = params.get('source');

    $$('[data-ty]').forEach((el) => {
      const value = lead[el.getAttribute('data-ty')];
      if (value) {
        el.textContent = value;
      } else if (el.hasAttribute('data-ty-optional')) {
        const row = el.closest('[data-ty-row]');
        if (row) row.hidden = true;
      }
    });

    const firstName = (lead.name || '').split(' ')[0];
    $$('[data-ty-first]').forEach((el) => { if (firstName) el.textContent = ', ' + firstName; });

    const whatsapp = $('#tyWa');
    if (whatsapp) {
      const page = whatsapp.getAttribute('data-share-page') || 'index.html';
      const base = location.origin + location.pathname.replace(/[^/]*$/, '') + page;
      const intro = whatsapp.getAttribute('data-share-text') || 'I just registered with Navizen Prime';
      const text = intro + (lead.ref ? ' (Reg. ' + lead.ref + ')' : '') + '. Register here: ' + base;
      whatsapp.href = 'https://wa.me/?text=' + encodeURIComponent(text);
    }

    // Send one conversion event to Google Tag Manager, never twice for the same lead
    const conversion = document.body.getAttribute('data-conversion');
    const key = 'np_tracked_' + (lead.ref || conversion);
    let alreadySent = false;
    try {
      alreadySent = sessionStorage.getItem(key) === '1';
    } catch (error) {
      // ignore
    }
    if (conversion && !alreadySent) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: conversion,
        lead_source: lead.source || '',
        lead_ref: lead.ref || '',
        value: lead.amount || 0,
        currency: 'INR'
      });
      try {
        sessionStorage.setItem(key, '1');
      } catch (error) {
        // ignore
      }
    }
  }

  initLeadForms();
  initRegistration();
  initThankYou();
})();
