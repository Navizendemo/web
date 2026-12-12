/* Navizen Quest landing page: test dates, countdown, campaign source and registration number.
   The form itself (validation + redirect to thank-you.html) is handled by script.js via
   <form data-lead-form data-redirect="thank-you.html">. No payment: this page only captures leads.
   TODO: send the lead to your CRM in script.js ("TODO: send `data`") before the redirect happens. */
(function () {
  'use strict';

  /* ===== EDIT THESE ===== */
  var CFG = { testHourLocal: 10 };       // test start time (24h) for the countdown and date list

  var $ = function (id) { return document.getElementById(id); };
  var pad = function (n) { return n < 10 ? '0' + n : '' + n; };

  /* Next 4 Sundays in the date dropdown */
  var days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var mons = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function nextSunday(from) {
    var d = new Date(from);
    d.setHours(CFG.testHourLocal, 0, 0, 0);
    d.setDate(d.getDate() + (7 - d.getDay()) % 7);
    if (d <= from) d.setDate(d.getDate() + 7);
    return d;
  }
  var first = nextSunday(new Date());
  for (var i = 0; i < 4; i++) {
    var d = new Date(first);
    d.setDate(first.getDate() + 7 * i);
    var label = days[d.getDay()] + ', ' + d.getDate() + ' ' + mons[d.getMonth()] + ' ' + d.getFullYear();
    var opt = document.createElement('option');
    opt.value = label;
    opt.textContent = label + ' • ' + CFG.testHourLocal + ':00 AM';
    $('dt').appendChild(opt);
  }

  /* Countdown */
  var box = document.querySelector('[data-countdown]');
  function tick() {
    var diff = first - new Date();
    if (diff < 0) { first = nextSunday(new Date()); diff = first - new Date(); }
    var s = Math.floor(diff / 1000);
    box.querySelector('[data-d]').textContent = pad(Math.floor(s / 86400));
    box.querySelector('[data-h]').textContent = pad(Math.floor(s % 86400 / 3600));
    box.querySelector('[data-m]').textContent = pad(Math.floor(s % 3600 / 60));
    box.querySelector('[data-s]').textContent = pad(s % 60);
  }
  tick();
  setInterval(tick, 1000);

  /* Keep campaign source (utm / ref) with the lead: index.html?utm_source=...&utm_campaign=... */
  try {
    var q = new URLSearchParams(location.search);
    var parts = ['utm_source', 'utm_medium', 'utm_campaign', 'ref']
      .map(function (k) { return q.get(k) ? k + '=' + q.get(k) : ''; })
      .filter(Boolean);
    if (parts.length) $('src').value = parts.join('&');
  } catch (e) { /* ignore */ }

  /* Give every lead a registration number. script.js fires this event just before redirecting,
     and the same object is what it saves for the thank-you page. */
  document.addEventListener('lead:submitted', function (e) {
    e.detail.ref = 'NQ-' + Date.now().toString(36).toUpperCase().slice(-6);
  });
})();
