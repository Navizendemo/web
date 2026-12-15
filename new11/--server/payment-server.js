// Small Razorpay backend for the scholarship page.
//
//   cd server
//   npm install
//   cp .env.example .env     (then fill in your keys)
//   npm start
//
// The secret key stays here on the server. The browser only ever sees the public key id.
require('dotenv').config();

const crypto = require('crypto');
const express = require('express');
const Razorpay = require('razorpay');

const app = express();
app.use(express.json());
// If the website is hosted on a different domain than this server, also add the `cors` package.

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// The price is decided here, never by the browser. Keep it equal to `fee` in js/config.js.
const FEE_RUPEES = Number(process.env.FEE_RUPEES || 300);

// Step 1: the page asks for an order, we create it with Razorpay
app.post('/api/payment/order', async (req, res) => {
  try {
    const { ref, lead = {} } = req.body;

    const order = await razorpay.orders.create({
      amount: FEE_RUPEES * 100,            // Razorpay uses paise
      currency: 'INR',
      receipt: String(ref).slice(0, 40),
      notes: {
        ref,
        name: lead.name,
        email: lead.email,
        mobile: lead.mobile,
        test_date: lead.test_date,
        test_mode: lead.test_mode
      }
    });

    // TODO: save the registration (lead + order.id, status "pending") in your database
    res.json({ orderId: order.id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'order_failed' });
  }
});

// Step 2: after payment the page sends the signature, we check it before trusting the payment
app.post('/api/payment/verify', (req, res) => {
  const { orderId, paymentId, signature } = req.body;
  if (!orderId || !paymentId || !signature) return res.json({ verified: false });

  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(orderId + '|' + paymentId)
    .digest('hex');

  const verified =
    expected.length === signature.length &&
    crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));

  if (verified) {
    // TODO: mark the registration as PAID, create the test login and email the credentials
  }
  res.json({ verified });
});

app.listen(process.env.PORT || 3000, () => console.log('Payment server running'));
