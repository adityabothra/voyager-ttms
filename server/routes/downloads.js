const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const { readStore } = require('../db');

const ZIP_PATH = path.join(__dirname, '../../voyager-ttms-project.zip');

// 1. Download Complete Source Code ZIP
router.get('/source', (req, res) => {
  const fullPath = path.resolve(__dirname, '../../voyager-ttms-project.zip');
  if (fs.existsSync(fullPath)) {
    const stat = fs.statSync(fullPath);
    res.writeHead(200, {
      'Content-Type': 'application/zip',
      'Content-Disposition': 'attachment; filename="voyager-ttms-project.zip"',
      'Content-Length': stat.size
    });
    const filestream = fs.createReadStream(fullPath);
    return filestream.pipe(res);
  }
  res.status(404).json({ error: 'Source archive not found.' });
});

// 2. Download Complete Database JSON Dump
router.get('/database', (req, res) => {
  const dump = {
    generatedAt: new Date().toISOString(),
    system: 'Voyager TTMS Database Master Dump',
    stores: {
      users: readStore('users.json'),
      packages: readStore('packages.json'),
      bookings: readStore('bookings.json'),
      hotels: readStore('hotels.json'),
      transports: readStore('transports.json'),
      staff: readStore('staff.json'),
      payments: readStore('payments.json'),
      coupons: readStore('coupons.json'),
      audit_logs: readStore('audit_logs.json'),
      notifications: readStore('notifications.json')
    }
  };

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', 'attachment; filename="ttms-database-dump.json"');
  res.send(JSON.stringify(dump, null, 2));
});

// 3. Download Standalone Offline E-Ticket HTML
router.get('/ticket/:bookingId', (req, res) => {
  const bookings = readStore('bookings.json');
  const b = bookings.find(item => item.Booking_ID === req.params.bookingId);

  if (!b) {
    return res.status(404).send('Booking not found');
  }

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>E-Ticket Boarding Pass - ${b.Booking_ID}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f8fafc; color: #1e293b; padding: 30px; }
    .ticket { max-width: 800px; margin: 0 auto; background: #fff; border: 2px solid #0f172a; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.1); }
    .header { background: #0f172a; color: #fff; padding: 24px; display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0284c7; }
    .header h1 { margin: 0; font-size: 22px; letter-spacing: 1px; color: #38bdf8; }
    .header p { margin: 4px 0 0; font-size: 12px; color: #94a3b8; }
    .body { padding: 24px; display: grid; grid-template-columns: 3fr 1fr; gap: 24px; }
    .tour-title { font-size: 20px; font-weight: 800; color: #0f172a; margin-bottom: 12px; }
    .meta-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; background: #f1f5f9; padding: 12px; border-radius: 8px; font-size: 12px; margin-bottom: 16px; }
    .label { font-size: 10px; text-transform: uppercase; color: #64748b; font-weight: 700; display: block; }
    .val { font-size: 13px; font-weight: 700; color: #0f172a; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 12px; }
    th, td { border: 1px solid #cbd5e1; padding: 8px 12px; text-align: left; }
    th { background: #f8fafc; font-weight: 700; color: #475569; }
    .voucher-box { border: 1px solid #cbd5e1; background: #f8fafc; padding: 12px; border-radius: 8px; margin-top: 14px; font-size: 12px; }
    .stub { background: #f8fafc; border-left: 2px dashed #cbd5e1; padding: 20px; text-align: center; display: flex; flex-direction: column; justify-content: space-between; }
    .qr { width: 120px; height: 120px; margin: 10px auto; border: 2px solid #0f172a; background: #e2e8f0; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 10px; border-radius: 8px; }
    .barcode { background: #0f172a; color: #fff; letter-spacing: 5px; font-family: monospace; font-size: 10px; padding: 6px; border-radius: 4px; margin-top: 10px; }
    .footer { background: #f1f5f9; padding: 12px 24px; font-size: 11px; color: #64748b; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; }
    @media print { body { background: #fff; padding: 0; } .ticket { box-shadow: none; border-color: #000; } }
  </style>
</head>
<body>
  <div class="ticket">
    <div class="header">
      <div>
        <h1>VOYAGER TTMS BOARDING PASS</h1>
        <p>Tour & Travel Management System • Automated Reservation Protocol</p>
      </div>
      <div style="text-align: right;">
        <span class="label">TICKET NUMBER</span>
        <span style="font-size: 16px; font-weight: bold; color: #fbbf24;">${b.E_Ticket?.Ticket_ID || 'TCK-2026-CONFIRMED'}</span>
        <p style="margin: 2px 0 0; font-size: 11px; color: #94a3b8;">Booking: ${b.Booking_ID}</p>
      </div>
    </div>
    <div class="body">
      <div>
        <div class="tour-title">${b.Package_Title}</div>
        <div class="meta-grid">
          <div><span class="label">Departure Date</span><span class="val">${b.Travel_Dates.Start_Date}</span></div>
          <div><span class="label">Return Date</span><span class="val">${b.Travel_Dates.End_Date}</span></div>
          <div><span class="label">Duration</span><span class="val">${b.Travel_Dates.Duration}</span></div>
        </div>
        <span class="label">Verified Traveler Manifest</span>
        <table>
          <thead>
            <tr><th>Passenger</th><th>Age/Gender</th><th>Seat</th><th>ID Proof</th></tr>
          </thead>
          <tbody>
            ${b.Travelers.map(t => `<tr><td><strong>${t.Name}</strong></td><td>${t.Age} / ${t.Gender}</td><td style="color:#0284c7;font-weight:bold;">${t.Seat_No}</td><td>${t.ID_Proof}</td></tr>`).join('')}
          </tbody>
        </table>
        <div class="voucher-box">
          <span class="label">Hotel Voucher & Chauffeur</span>
          <div><strong>Hotel:</strong> ${b.Hotel_Reservation?.Hotel_Name} (${b.Hotel_Reservation?.Room_Type})</div>
          <div><strong>Chauffeur:</strong> ${b.Transport_Reservation?.Driver_Name} • ${b.Transport_Reservation?.Vehicle_Name} (${b.Transport_Reservation?.Vehicle_Number})</div>
          <div><strong>Emergency Care:</strong> +91 98300 11223 (24/7 Helpline)</div>
        </div>
      </div>
      <div class="stub">
        <div>
          <span class="label">GATE PASS</span>
          <div style="font-weight: bold; font-size: 14px; margin-top: 4px;">${b.Booking_ID}</div>
        </div>
        <div class="qr">[ QR CODE VALIDATED ]</div>
        <div>
          <div class="barcode">||| | |||| || | ||||| ||</div>
          <p style="font-size: 9px; color: #64748b; margin-top: 6px;">Report 2 Hours Prior</p>
        </div>
      </div>
    </div>
    <div class="footer">
      <span>Official Electronic Ticket & Accommodation Voucher</span>
      <span>Voyager Travel Systems • Status: Confirmed</span>
    </div>
  </div>
  <script>window.onload = function() { window.print(); }</script>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html');
  res.setHeader('Content-Disposition', `attachment; filename="ETicket-${b.Booking_ID}.html"`);
  res.send(html);
});

// 4. Download Standalone Offline Tax Invoice HTML
router.get('/invoice/:bookingId', (req, res) => {
  const bookings = readStore('bookings.json');
  const b = bookings.find(item => item.Booking_ID === req.params.bookingId);

  if (!b) {
    return res.status(404).send('Booking not found');
  }

  const pricing = b.Pricing || {};

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Tax Invoice - ${b.Booking_ID}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f8fafc; color: #1e293b; padding: 40px; }
    .invoice { max-width: 750px; margin: 0 auto; background: #fff; padding: 36px; border: 1px solid #e2e8f0; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); }
    .header { display: flex; justify-content: space-between; border-bottom: 2px solid #0f172a; padding-bottom: 20px; }
    h1 { margin: 0; font-size: 26px; color: #0f172a; }
    .sub { font-size: 12px; color: #64748b; margin: 4px 0 0; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 24px 0; font-size: 12px; }
    .box { background: #f8fafc; padding: 14px; border-radius: 8px; border: 1px solid #e2e8f0; }
    table { width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 13px; }
    th, td { padding: 12px; border-bottom: 1px solid #e2e8f0; }
    th { background: #f1f5f9; text-align: left; font-size: 11px; text-transform: uppercase; color: #475569; }
    .totals { width: 280px; margin-left: auto; font-size: 13px; }
    .totals div { display: flex; justify-content: space-between; padding: 4px 0; }
    .grand { font-size: 16px; font-weight: 800; border-top: 2px solid #0f172a; padding-top: 8px; margin-top: 6px; color: #0284c7; }
    .footer { border-top: 1px solid #e2e8f0; padding-top: 16px; margin-top: 30px; font-size: 11px; color: #94a3b8; display: flex; justify-content: space-between; }
  </style>
</head>
<body>
  <div class="invoice">
    <div class="header">
      <div>
        <h1>VOYAGER TRAVELS</h1>
        <p class="sub">Suite 500, Central Travel Plaza, Sector V</p>
        <p class="sub">GSTIN: 19AAACT0026P1Z8 • contact@voyagerttms.com</p>
      </div>
      <div style="text-align: right;">
        <span style="font-size: 12px; font-weight: bold; color: #64748b; text-transform: uppercase;">TAX INVOICE</span>
        <div style="font-size: 18px; font-weight: 800; color: #0f172a; font-family: monospace;">INV-2026-${b.Booking_ID.slice(-4)}</div>
        <p class="sub">Date: ${new Date(b.Created_At).toLocaleDateString()}</p>
      </div>
    </div>
    <div class="grid">
      <div class="box">
        <strong>Billed To:</strong><br>
        ${b.Customer_Name}<br>
        ${b.Customer_Email}<br>
        ${b.Customer_Phone}
      </div>
      <div class="box">
        <strong>Booking Details:</strong><br>
        Ref: <strong>${b.Booking_ID}</strong><br>
        Tour: ${b.Package_Title}<br>
        Departure: ${b.Travel_Dates.Start_Date}
      </div>
    </div>
    <table>
      <thead>
        <tr><th>Description</th><th style="text-align:center;">Qty</th><th style="text-align:right;">Unit Price</th><th style="text-align:right;">Amount</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>${b.Package_Title}</strong><br><small style="color:#64748b;">Full tour package fare including accommodation and sightseeing</small></td>
          <td style="text-align:center;">${pricing.Travelers_Count || 1}</td>
          <td style="text-align:right;">₹${(pricing.Base_Fare_Per_Person || 0).toLocaleString()}</td>
          <td style="text-align:right;">₹${(pricing.Subtotal || 0).toLocaleString()}</td>
        </tr>
      </tbody>
    </table>
    <div class="totals">
      <div><span>Subtotal:</span><span>₹${(pricing.Subtotal || 0).toLocaleString()}</span></div>
      ${pricing.Discount_Amount > 0 ? `<div style="color:#16a34a;font-weight:600;"><span>Discount (${pricing.Discount_Code}):</span><span>-₹${pricing.Discount_Amount.toLocaleString()}</span></div>` : ''}
      <div><span>Taxable Amount:</span><span>₹${(pricing.Taxable_Amount || 0).toLocaleString()}</span></div>
      <div><span>CGST (2.5%):</span><span>₹${((pricing.GST_Tax_5_Percent || 0) / 2).toFixed(2)}</span></div>
      <div><span>SGST (2.5%):</span><span>₹${((pricing.GST_Tax_5_Percent || 0) / 2).toFixed(2)}</span></div>
      <div class="grand"><span>Total Paid:</span><span>₹${(pricing.Total_Amount || 0).toLocaleString()}</span></div>
    </div>
    <div class="footer">
      <span>Payment Status: ${b.Payment_Status || 'Completed'} (Ref: ${b.Payment_ID})</span>
      <span>Computer Generated Tax Invoice</span>
    </div>
  </div>
  <script>window.onload = function() { window.print(); }</script>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html');
  res.setHeader('Content-Disposition', `attachment; filename="Invoice-${b.Booking_ID}.html"`);
  res.send(html);
});

module.exports = router;
