const express = require('express');
const router = express.Router();
const { readStore, writeStore, logAudit } = require('../db');

// 1.8 Billing and Payment Management

// Validate coupon
router.post('/coupons/validate', (req, res) => {
  const { code, amount } = req.body;
  if (!code) {
    return res.status(400).json({ valid: false, error: 'Coupon code is required.' });
  }

  const coupons = readStore('coupons.json');
  const coupon = coupons.find(c => c.Code.toUpperCase() === code.trim().toUpperCase());

  if (!coupon) {
    return res.status(404).json({ valid: false, error: 'Invalid coupon code.' });
  }

  const orderAmount = Number(amount) || 0;
  if (orderAmount < coupon.Min_Amount) {
    return res.status(400).json({
      valid: false,
      error: `Coupon ${coupon.Code} requires a minimum booking amount of ₹${coupon.Min_Amount.toLocaleString()}.`
    });
  }

  let discount = 0;
  if (coupon.Discount_Type === 'percentage') {
    discount = Math.min((orderAmount * coupon.Value) / 100, coupon.Max_Discount);
  } else {
    discount = coupon.Value;
  }

  res.json({
    valid: true,
    code: coupon.Code,
    discountAmount: discount,
    description: coupon.Description
  });
});

// List all coupons
router.get('/coupons', (req, res) => {
  const coupons = readStore('coupons.json');
  res.json(coupons);
});

// Get Itemized Invoice / Receipt by Booking ID
router.get('/invoice/:bookingId', (req, res) => {
  const bookings = readStore('bookings.json');
  const booking = bookings.find(b => b.Booking_ID === req.params.bookingId);

  if (!booking) {
    return res.status(404).json({ error: 'Booking record not found for invoice.' });
  }

  const payments = readStore('payments.json');
  const payment = payments.find(p => p.Booking_ID === booking.Booking_ID);

  res.json({
    invoiceNumber: payment ? payment.Invoice_Number : `INV-${booking.Booking_ID}`,
    bookingId: booking.Booking_ID,
    customerName: booking.Customer_Name,
    customerEmail: booking.Customer_Email,
    customerPhone: booking.Customer_Phone,
    packageTitle: booking.Package_Title,
    travelDates: booking.Travel_Dates,
    travelers: booking.Travelers,
    pricing: booking.Pricing,
    paymentStatus: booking.Payment_Status,
    paymentMethod: payment ? payment.Method : 'Online UPI / Card',
    transactionRef: payment ? payment.Transaction_Ref : 'TXN-DIRECT',
    issuedAt: booking.Created_At
  });
});

// List all payment transactions (Admin)
router.get('/transactions', (req, res) => {
  const payments = readStore('payments.json');
  res.json(payments);
});

module.exports = router;
