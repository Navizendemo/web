// Minimal Razorpay backend for the scholarship page.
// Run:  npm i express razorpay  &&  node payment-server-example.js
// Env:  RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET (the secret stays on the server ONLY), FEE_RUPEES (default 500)
const express = require('express');
const crypto = require('crypto');
const Razorpay = require('razorpay');

const app = express();
app.use(express.json());
// If the page is hosted on a different domain from this API, also enable CORS (e.g. the `cors` package).

const rzp = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
const FEE = Number(process.env.FEE_RUPEES || 500);   // the server decides the price, never the browser

// 1) Browser asks for an order → we create it with Razorpay
app.post('/api/payment/order', async (req, res) => {
  try {
    const { ref, lead = {} } = req.body;
    const order = await rzp.orders.create({
      amount: FEE * 100, currency: 'INR', receipt: String(ref).slice(0, 40),
      notes: { ref, name: lead.name, email: lead.email, mobile: lead.mobile, test_date: lead.test_date, test_mode: lead.test_mode }
    });
    // TODO: save the registration (lead + order.id, status "pending") in your database
    res.json({ orderId: order.id });
  } catch (e) { console.error(e); res.status(500).json({ error: 'order_failed' }); }
});

// 2) After the student pays, the browser sends the signature → we verify it before trusting the payment
app.post('/api/payment/verify', (req, res) => {
  const { orderId, paymentId, signature } = req.body;
  if (!orderId || !paymentId || !signature) return res.json({ verified: false });
  const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(orderId + '|' + paymentId).digest('hex');
  const ok = expected.length === signature.length && crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  if (ok) {
    // TODO: mark the registration as PAID, create the test login and email the credentials
  }
  res.json({ verified: ok });
});

app.listen(process.env.PORT || 3000, () => console.log('Payment API running'));
