// Site settings. Edit this file only; the other scripts read from it.
window.SITE_CONFIG = {
  brandName: 'Navizen Prime',
  phone: '7377-7377-90',
  whatsapp: '917377737790',

  // Scholarship test
  fee: 300,                        // in rupees, shown on the page (the server must charge the same amount)
  testDate: '2027-01-17',          // YYYY-MM-DD, updates the date and countdown on every page
  testHour: 10,                    // start time, 24-hour clock

  // Where lead and registration data is posted as JSON. Leave empty to only log it in the console.
  leadEndpoint: '',

  // Page opened after a successful payment
  paidThankYou: 'thank-you-scholarship.html',

  // Payment: see README.md, "Going live with payments"
  payment: {
    demo: true,                    // true = fake payment, no money moves. Set to false before launch.
    razorpayKey: '',               // public key id (rzp_test_... or rzp_live_...)
    createOrderUrl: '/api/payment/order',
    verifyUrl: '/api/payment/verify'
  }
};
