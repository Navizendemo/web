/* Thank-you pages. Navizen Quest thank-you page (free registration lead).
   1. Fills the page from the lead saved by the form (sessionStorage key "np_lead").
   2. Fires ONE conversion event per lead into window.dataLayer (Google Tag Manager / GA4 / Meta pixel).
      The event name comes from <body data-conversion="…">. No personal data is pushed, only ids.
   The page URL itself is also a conversion goal: /thank-you.html?source=navizen-quest&ref=NQ-XXXXXX identifies the lead without any script. */
(function () {
  'use strict';

  var params = new URLSearchParams(location.search);
  var lead = {};
  try { lead = JSON.parse(sessionStorage.getItem('np_lead') || '{}'); } catch (e) { lead = {}; }
  if (!lead.ref && params.get('ref')) lead.ref = params.get('ref');
  if (!lead.source && params.get('source')) lead.source = params.get('source');

  /* Fill [data-ty="name"] etc. Rows marked data-ty-row hide themselves when the value is missing. */
  document.querySelectorAll('[data-ty]').forEach(function (el) {
    var value = lead[el.getAttribute('data-ty')];
    if (value) el.textContent = value;
    else if (el.hasAttribute('data-ty-optional')) el.closest('[data-ty-row]').hidden = true;
  });
  var firstName = (lead.name || '').split(' ')[0];
  document.querySelectorAll('[data-ty-first]').forEach(function (el) { if (firstName) el.textContent = ', ' + firstName; });

  /* WhatsApp share (scholarship page) */
  var wa = document.getElementById('tyWa');
  if (wa) {
    var msg = 'I just registered for the Navizen Quest scholarship test' + (lead.ref ? ' (Reg. ' + lead.ref + ')' : '') + '. Register here: ' + location.origin + location.pathname.replace(/[^/]*$/, '') + 'index.html';
    wa.href = 'https://wa.me/?text=' + encodeURIComponent(msg);
  }

  /* Conversion event: once per lead, so a page refresh is not counted twice */
  var conversion = document.body.getAttribute('data-conversion');
  var key = 'np_tracked_' + (lead.ref || conversion);
  var already = false;
  try { already = sessionStorage.getItem(key) === '1'; } catch (e) { /* ignore */ }
  if (conversion && !already) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: conversion,                       // quest_registered
      lead_source: lead.source || '',
      lead_ref: lead.ref || '',
      value: 0,                                // free registration
      currency: 'INR'
    });
    try { sessionStorage.setItem(key, '1'); } catch (e) { /* ignore */ }
  }
})();
