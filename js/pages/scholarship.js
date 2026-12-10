/* Scholarship page: config, test dates, countdown and the paid registration flow.
   Flow: form → (script.js fires `lead:submitted`) → review & pay → confirmation.
   Edit CFG below. Replace the payment simulation in the #payBtn handler with your gateway. */
(function () {
  'use strict';

  /* ===== EDIT THESE ===== */
  var CFG = {
    fee: 500,            // test fee in ₹, incl. GST
    testHourLocal: 10    // test start time (24h) used for the countdown and date list
  };

  var $ = function (id) { return document.getElementById(id); };
  var money = function (n) { return '₹' + Number(n).toLocaleString('en-IN'); };
  var pad = function (n) { return n < 10 ? '0' + n : '' + n; };

  /* ---- Fee shown in the chip and the facts row ---- */
  $('fFee').textContent = money(CFG.fee);
  $('chipFee').textContent = '🎓 Test fee ' + money(CFG.fee);

  /* ---- Next 4 Sundays in the date dropdown ---- */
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
  var select = $('dt');
  for (var i = 0; i < 4; i++) {
    var d = new Date(first);
    d.setDate(first.getDate() + 7 * i);
    var label = days[d.getDay()] + ', ' + d.getDate() + ' ' + mons[d.getMonth()] + ' ' + d.getFullYear();
    var opt = document.createElement('option');
    opt.value = label;
    opt.textContent = label + ' • ' + CFG.testHourLocal + ':00 AM';
    select.appendChild(opt);
  }

  /* ---- Countdown ---- */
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

  /* ---- Keep campaign source (utm / ref) with the lead ---- */
  try {
    var q = new URLSearchParams(location.search);
    var parts = ['utm_source', 'utm_medium', 'utm_campaign', 'ref']
      .map(function (k) { return q.get(k) ? k + '=' + q.get(k) : ''; })
      .filter(Boolean);
    if (parts.length) $('src').value = 'scholarship-page?' + parts.join('&');
  } catch (e) { /* ignore */ }

  /* ---- Step 2: payment · Step 3: confirmation ---- */
  var card = $('register');
  var lead = null, REG = null;
  function pane(which) {
    $('payPane').hidden = which !== 'pay';
    $('okPane').hidden = which !== 'ok';
  }

  document.addEventListener('lead:submitted', function (e) {
    lead = e.detail;
    REG = 'NP-' + Date.now().toString(36).toUpperCase().slice(-6);
    // TODO (backend): save the lead NOW with status "payment pending" so counsellors can follow up on abandoned payments.
    $('pName').textContent = lead.name + ' • ' + lead.class;
    $('pDate').textContent = lead.test_date;
    $('pEmail').textContent = lead.email;
    $('pFee').textContent = money(CFG.fee);
    $('pAmt').textContent = money(CFG.fee);
    $('payBtnAmt').textContent = money(CFG.fee);
    var btn = $('payBtn');
    btn.disabled = false;
    btn.querySelector('[data-label]').textContent = 'Pay';
    pane('pay');
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  $('editBtn').addEventListener('click', function (e) {
    e.preventDefault();
    card.classList.remove('is-submitted');
  });

  function paid(paymentId) {
    $('okRef').textContent = REG;
    $('okName').textContent = lead.name + ' • ' + lead.class;
    $('okDate').textContent = lead.test_date;
    $('okPay').textContent = paymentId;
    $('okEmail').textContent = lead.email;
    var msg = 'I just registered for the Navizen Prime Scholarship Test (Reg. ' + REG + '). Register here: ' + location.href.split('?')[0];
    $('okWa').href = 'https://wa.me/?text=' + encodeURIComponent(msg);
    // TODO (backend): on verified payment, mark the lead "paid", create the student login and email the credentials.
    pane('ok');
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });

    // Go to the dedicated thank-you page: a unique URL for every paid lead (use it as your conversion goal).
    try {
      sessionStorage.setItem('np_lead', JSON.stringify({
        name: lead.name, parent_name: lead.parent_name, email: lead.email, mobile: lead.mobile,
        class: lead.class, program: lead.program, city: lead.city, state: lead.state,
        test_date: lead.test_date, source: lead.source, ref: REG, payment_id: paymentId, amount: CFG.fee
      }));
    } catch (e) { /* storage blocked: thank-you page falls back to the ref in the URL */ }
    setTimeout(function () {
      window.location.href = 'thank-you-scholarship.html?ref=' + encodeURIComponent(REG);
    }, 1200);
  }

  $('payBtn').addEventListener('click', function () {
    var btn = this;
    btn.disabled = true;
    btn.querySelector('[data-label]').textContent = 'Processing…';
    /* ===== PAYMENT GATEWAY GOES HERE =====
       1. POST lead + REG to your server → create an order for CFG.fee (Razorpay / PayU / Cashfree / CCAvenue).
       2. Open the gateway checkout with the returned order id.
       3. In the gateway success handler, VERIFY the signature on your server, then call paid(paymentId).
       The line below only SIMULATES a successful payment so the flow can be previewed. */
    setTimeout(function () { paid('SIM' + Date.now().toString(36).toUpperCase().slice(-7)); }, 1000);
  });
})();
