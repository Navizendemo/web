// Payment gateway (Razorpay). Settings live in config.js.
//
// Flow: the page asks your server for an order, opens the Razorpay window,
// then sends the result back to your server to verify the signature.
// To use another gateway, add a function to `providers` that returns a promise
// resolving to { paymentId }, and return its name from `activeProvider()`.
(function () {
  'use strict';

  const config = window.SITE_CONFIG;
  const payment = config.payment;

  function postJson(url, body) {
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then((response) => {
      if (!response.ok) throw new Error('Server error (' + response.status + '). Please try again.');
      return response.json();
    });
  }

  function loadRazorpayScript() {
    return new Promise((resolve, reject) => {
      if (window.Razorpay) return resolve();
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = resolve;
      script.onerror = () => reject(new Error('Could not load the payment window. Check your internet connection and try again.'));
      document.head.appendChild(script);
    });
  }

  const providers = {
    // Fake payment for testing the page. No money moves.
    demo() {
      return new Promise((resolve) => {
        setTimeout(() => resolve({ paymentId: 'SIM' + Date.now().toString(36).toUpperCase().slice(-7) }), 900);
      });
    },

    razorpay(lead, ref) {
      const helpLine = 'If money was deducted, call ' + config.phone + ' and quote ' + ref + '.';

      return postJson(payment.createOrderUrl, { ref, amount: config.fee * 100, currency: 'INR', lead })
        .then((order) => {
          if (!order || !order.orderId) throw new Error('Could not start the payment. Please try again.');
          return loadRazorpayScript().then(() => order);
        })
        .then((order) => new Promise((resolve, reject) => {
          let verifying = false;
          let lastError = '';

          const checkout = new window.Razorpay({
            key: payment.razorpayKey,
            order_id: order.orderId,
            amount: config.fee * 100,
            currency: 'INR',
            name: config.brandName,
            description: 'Scholarship Test · ' + lead.test_date + ' · ' + (lead.test_mode || ''),
            prefill: { name: lead.name, email: lead.email, contact: lead.mobile },
            notes: { ref, test_date: lead.test_date, test_mode: lead.test_mode || '', class: lead['class'] || '' },
            theme: { color: '#243f95' },

            // Paid in the popup: confirm the signature on the server before trusting it
            handler(result) {
              verifying = true;
              postJson(payment.verifyUrl, {
                orderId: result.razorpay_order_id,
                paymentId: result.razorpay_payment_id,
                signature: result.razorpay_signature,
                ref
              })
                .then((check) => {
                  if (check && check.verified) resolve({ paymentId: result.razorpay_payment_id });
                  else reject(new Error('We could not verify your payment. ' + helpLine));
                })
                .catch(() => reject(new Error('We could not confirm your payment. ' + helpLine)));
            },

            modal: {
              ondismiss() {
                if (!verifying) reject(new Error(lastError || 'Payment was cancelled. You have not been charged.'));
              }
            }
          });

          // The popup lets the student retry, so only remember the message here
          checkout.on('payment.failed', (result) => {
            lastError = (result && result.error && result.error.description) || 'Payment failed.';
          });
          checkout.open();
        }));
    }
  };

  function activeProvider() {
    if (payment.razorpayKey) return 'razorpay';
    if (payment.demo) return 'demo';
    return null;
  }

  window.Payment = {
    provider: activeProvider,
    isDemo: () => activeProvider() === 'demo',
    start(lead, ref) {
      const name = activeProvider();
      if (!name) {
        return Promise.reject(new Error('Online payment is not set up on this page yet. Please call ' + config.phone + ' to complete your registration.'));
      }
      return providers[name](lead, ref);
    }
  };
})();
