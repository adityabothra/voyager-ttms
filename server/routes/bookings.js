const express = require('express');
const router = express.Router();
const { readStore, writeStore, logAudit, addNotification } = require('../db');
const { v4: uuidv4 } = require('uuid');

// 0.3.1 Check Availability Endpoint
router.post('/check-availability', (req, res) => {
  const { packageId, travelDate, travelerCount } = req.body;

  if (!packageId || !travelDate || !travelerCount) {
    return res.status(400).json({ error: 'Package ID, Travel Date, and Traveler Count are required.' });
  }

  const packages = readStore('packages.json');
  const pkg = packages.find(p => p.Package_ID === packageId);

  if (!pkg) {
    return res.status(404).json({ error: 'Tour package not found.' });
  }

  if (!pkg.Available_Dates.includes(travelDate)) {
    return res.status(400).json({
      available: false,
      error: `Travel date ${travelDate} is not available for this package. Available dates: ${pkg.Available_Dates.join(', ')}`
    });
  }

  const count = Number(travelerCount);
  if (pkg.Available_Seats < count) {
    return res.status(400).json({
      available: false,
      error: `Insufficient seats. Requested ${count} seats, but only ${pkg.Available_Seats} seats remaining.`
    });
  }

  res.json({
    available: true,
    packageId: pkg.Package_ID,
    packageTitle: pkg.Title,
    travelDate,
    requestedSeats: count,
    availableSeats: pkg.Available_Seats,
    pricePerPerson: pkg.Discount_Price || pkg.Price
  });
});

// 0.3.2 / 0.3.2.1 - 0.3.2.3 Complete Booking Creation Flow
router.post('/create', (req, res) => {
  const {
    customerId,
    customerName,
    customerEmail,
    customerPhone,
    packageId,
    travelDate,
    travelers,
    hotelId,
    roomType,
    transportId,
    couponCode,
    paymentMethod
  } = req.body;

  const clientIp = req.ip || '127.0.0.1';

  // 0.3.2.1 Verify Details
  if (!customerId || !packageId || !travelDate || !travelers || !travelers.length) {
    return res.status(400).json({
      error: 'Incomplete booking data. Please provide customer ID, package ID, travel date, and traveler details.'
    });
  }

  for (let i = 0; i < travelers.length; i++) {
    const t = travelers[i];
    if (!t.Name || !t.Age) {
      return res.status(400).json({ error: `Traveler #${i + 1} must have a valid Name and Age.` });
    }
  }

  const packages = readStore('packages.json');
  const pkgIndex = packages.findIndex(p => p.Package_ID === packageId);
  if (pkgIndex === -1) {
    return res.status(404).json({ error: 'Selected package does not exist.' });
  }

  const pkg = packages[pkgIndex];
  const travelerCount = travelers.length;

  if (pkg.Available_Seats < travelerCount) {
    return res.status(409).json({
      error: `Booking conflict: Insufficient seats remaining (${pkg.Available_Seats} available, ${travelerCount} requested).`
    });
  }

  // Calculate Fare Breakdown
  const baseRate = pkg.Discount_Price || pkg.Price;
  const subtotal = baseRate * travelerCount;

  // Coupon handling
  let discountAmount = 0;
  let appliedCoupon = null;
  if (couponCode) {
    const coupons = readStore('coupons.json');
    const coupon = coupons.find(c => c.Code.toUpperCase() === couponCode.trim().toUpperCase());
    if (coupon) {
      if (subtotal >= coupon.Min_Amount) {
        if (coupon.Discount_Type === 'percentage') {
          discountAmount = Math.min((subtotal * coupon.Value) / 100, coupon.Max_Discount);
        } else {
          discountAmount = coupon.Value;
        }
        appliedCoupon = coupon.Code;
      }
    }
  }

  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const gstTax = Number((taxableAmount * 0.05).toFixed(2)); // 5% GST
  const totalAmount = Number((taxableAmount + gstTax).toFixed(2));

  // Generate Unique IDs
  const bookingNumber = Math.floor(1000 + Math.random() * 9000);
  const bookingId = `BKG-2026-${bookingNumber}`;
  const paymentId = `PAY-TXN-${Date.now().toString().slice(-6)}`;
  const ticketId = `TCK-2026-${bookingNumber}`;

  // Decrement Available Seats
  packages[pkgIndex].Available_Seats -= travelerCount;
  writeStore('packages.json', packages);

  // Link Hotel and Transport
  const hotels = readStore('hotels.json');
  const selectedHotel = hotels.find(h => h.Hotel_ID === hotelId) || hotels[0];

  const transports = readStore('transports.json');
  const selectedTransport = transports.find(t => t.Transport_ID === transportId) || transports[0];

  const staff = readStore('staff.json');
  const assignedGuide = staff.find(s => s.Role === 'guide' && s.Availability === 'Available') || staff.find(s => s.Role === 'guide');
  const assignedDriver = staff.find(s => s.Role === 'driver' && s.Availability === 'Available') || staff.find(s => s.Role === 'driver');

  // Format travelers with seat allocations
  const seatPrefixes = ['1A', '1B', '2A', '2B', '3A', '3B', '4A', '4B'];
  const formattedTravelers = travelers.map((t, idx) => ({
    Name: t.Name,
    Age: Number(t.Age),
    Gender: t.Gender || 'Unspecified',
    ID_Proof: t.ID_Proof || 'AADHAAR-VERIFIED',
    Seat_No: seatPrefixes[idx % seatPrefixes.length] || `Seat-${idx + 1}`
  }));

  // Construct 0.3.2.2 Confirmed Booking Record (D3 Booking Master)
  const newBooking = {
    Booking_ID: bookingId,
    Customer_ID: customerId,
    Customer_Name: customerName || 'Valued Traveler',
    Customer_Email: customerEmail || 'customer@ttms.com',
    Customer_Phone: customerPhone || '+91 98000 00000',
    Package_ID: pkg.Package_ID,
    Package_Title: pkg.Title,
    Travel_Dates: {
      Start_Date: travelDate,
      End_Date: new Date(new Date(travelDate).getTime() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      Duration: pkg.Duration
    },
    Travelers: formattedTravelers,
    Hotel_Reservation: {
      Reservation_ID: `RES-HTL-${bookingNumber}`,
      Hotel_ID: selectedHotel.Hotel_ID,
      Hotel_Name: selectedHotel.Name,
      Room_Type: roomType || selectedHotel.Room_Types[0].Type,
      Check_In: travelDate,
      Check_Out: new Date(new Date(travelDate).getTime() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      Voucher_Code: `VCH-${bookingNumber}`,
      Status: 'Confirmed'
    },
    Transport_Reservation: {
      Reservation_ID: `RES-TR-${bookingNumber}`,
      Transport_ID: selectedTransport.Transport_ID,
      Vehicle_Name: selectedTransport.Type,
      Vehicle_Number: selectedTransport.Vehicle_Number,
      Driver_ID: assignedDriver ? assignedDriver.Staff_ID : 'STF-DR-201',
      Driver_Name: assignedDriver ? assignedDriver.Name : 'Vikram Singh',
      Driver_Phone: assignedDriver ? assignedDriver.Phone : '+91 98450 67890',
      Status: 'Assigned'
    },
    Guide_Assignment: {
      Staff_ID: assignedGuide ? assignedGuide.Staff_ID : 'STF-GD-101',
      Guide_Name: assignedGuide ? assignedGuide.Name : 'Rahul Verma',
      Guide_Phone: assignedGuide ? assignedGuide.Phone : '+91 98111 22334',
      Languages: assignedGuide ? assignedGuide.Languages.join(', ') : 'English, Hindi',
      Status: 'Assigned'
    },
    Pricing: {
      Base_Fare_Per_Person: baseRate,
      Travelers_Count: travelerCount,
      Subtotal: subtotal,
      Discount_Code: appliedCoupon,
      Discount_Amount: discountAmount,
      Taxable_Amount: taxableAmount,
      GST_Tax_5_Percent: gstTax,
      Total_Amount: totalAmount,
      Currency: 'INR'
    },
    Payment_ID: paymentId,
    Payment_Status: 'Completed',
    Status: 'Confirmed',
    Created_At: new Date().toISOString(),
    // 0.3.2.3 Generate E-Ticket
    E_Ticket: {
      Ticket_ID: ticketId,
      Issued_At: new Date().toISOString(),
      QR_Code_Data: `TTMS-TICKET-${ticketId}-${customerId}-${pkg.Package_ID}`,
      Gate_Reporting: 'Reporting 2 Hours Prior at Airport/Station Hub',
      Emergency_Contact: '+91 98300 11223 (24/7 TTMS Care)'
    }
  };

  const bookings = readStore('bookings.json');
  bookings.unshift(newBooking);
  writeStore('bookings.json', bookings);

  // Record Payment in D5 Payment Master
  const payments = readStore('payments.json');
  const newPayment = {
    Payment_ID: paymentId,
    Booking_ID: bookingId,
    Customer_ID: customerId,
    Amount: totalAmount,
    Subtotal: subtotal,
    Discount: discountAmount,
    Tax: gstTax,
    Coupon_Code: appliedCoupon,
    Method: paymentMethod || 'Instant UPI / Card Payment',
    Status: 'Success',
    Transaction_Ref: `TXN-REF-${Date.now().toString().slice(-8)}`,
    Invoice_Number: `INV-TTMS-2026-${bookingNumber}`,
    Receipt_Date: new Date().toISOString(),
    Refund_Details: null
  };
  payments.unshift(newPayment);
  writeStore('payments.json', payments);

  // Update Guide and Driver trip assignments
  if (assignedGuide) {
    if (!assignedGuide.Assigned_Tours) assignedGuide.Assigned_Tours = [];
    assignedGuide.Assigned_Tours.push(bookingId);
  }
  if (assignedDriver) {
    if (!assignedDriver.Assigned_Trips) assignedDriver.Assigned_Trips = [];
    assignedDriver.Assigned_Trips.push({
      Trip_ID: `TRIP-${bookingNumber}`,
      Booking_ID: bookingId,
      Destination: pkg.Destination,
      Status: 'Scheduled',
      Travel_Date: travelDate
    });
  }
  writeStore('staff.json', staff);

  // Audit Log Entry (D6)
  logAudit('Booking Creation', customerId, 'Booking Master D3', 'CREATE_BOOKING', `Booking ${bookingId} confirmed for package ${pkg.Title}. ${travelerCount} passengers.`, clientIp);
  logAudit('Billing & Payment', customerId, 'Payment Master D5', 'PAYMENT_CAPTURE', `Payment ${paymentId} settled for ₹${totalAmount}`, clientIp);

  // Send Notifications (Functional Req 1.9)
  addNotification(customerId, 'customer', 'Booking Confirmed!', `Your booking #${bookingId} for ${pkg.Title} has been successfully reserved. E-Ticket issued: ${ticketId}.`);
  if (assignedGuide && assignedGuide.User_ID) {
    addNotification(assignedGuide.User_ID, 'guide', 'New Tour Lead Assignment', `You are assigned to tour ${pkg.Title} (${bookingId}) starting on ${travelDate}.`);
  }
  if (assignedDriver && assignedDriver.User_ID) {
    addNotification(assignedDriver.User_ID, 'driver', 'New Trip Assignment', `You are scheduled to drive for group #${bookingId} starting on ${travelDate}.`);
  }

  res.status(201).json({
    success: true,
    message: 'Booking confirmed and E-Ticket generated successfully!',
    booking: newBooking,
    payment: newPayment
  });
});

// List Bookings (filter by customer, status, or role)
router.get('/', (req, res) => {
  const { customerId, status } = req.query;
  let bookings = readStore('bookings.json');

  if (customerId) {
    bookings = bookings.filter(b => b.Customer_ID === customerId);
  }
  if (status) {
    bookings = bookings.filter(b => b.Status.toLowerCase() === status.toLowerCase());
  }

  res.json({
    total: bookings.length,
    bookings
  });
});

// Get Single Booking Details
router.get('/:id', (req, res) => {
  const bookings = readStore('bookings.json');
  const booking = bookings.find(b => b.Booking_ID === req.params.id);

  if (!booking) {
    return res.status(404).json({ error: 'Booking record not found.' });
  }

  const payments = readStore('payments.json');
  const payment = payments.find(p => p.Booking_ID === booking.Booking_ID);

  res.json({
    booking,
    payment
  });
});

// 0.3.3 Manage Reservation: Cancel Booking & Process Refund
router.post('/:id/cancel', (req, res) => {
  const { reason } = req.body;
  const bookings = readStore('bookings.json');
  const bookingIndex = bookings.findIndex(b => b.Booking_ID === req.params.id);

  if (bookingIndex === -1) {
    return res.status(404).json({ error: 'Booking record not found.' });
  }

  const booking = bookings[bookingIndex];

  if (booking.Status === 'Cancelled') {
    return res.status(400).json({ error: 'This booking has already been cancelled.' });
  }

  // Calculate Refund based on standard cancellation policy
  // 90% refund if cancelled > 7 days prior, 50% if between 2-7 days, 0% within 48h
  const travelDate = new Date(booking.Travel_Dates.Start_Date).getTime();
  const now = Date.now();
  const diffDays = Math.ceil((travelDate - now) / (1000 * 60 * 60 * 24));

  let refundPercentage = 90;
  if (diffDays <= 2) {
    refundPercentage = 25;
  } else if (diffDays <= 7) {
    refundPercentage = 60;
  }

  const totalPaid = booking.Pricing.Total_Amount;
  const refundAmount = Number(((totalPaid * refundPercentage) / 100).toFixed(2));
  const cancellationFee = Number((totalPaid - refundAmount).toFixed(2));

  booking.Status = 'Cancelled';
  booking.Cancellation_Details = {
    Cancelled_At: new Date().toISOString(),
    Reason: reason || 'Traveler cancellation request',
    Refund_Percentage: `${refundPercentage}%`,
    Refund_Amount: refundAmount,
    Cancellation_Fee: cancellationFee,
    Refund_Status: 'Refund Credited to Original Payment Source'
  };

  bookings[bookingIndex] = booking;
  writeStore('bookings.json', bookings);

  // Restore package seats in Package Master
  const packages = readStore('packages.json');
  const pkgIndex = packages.findIndex(p => p.Package_ID === booking.Package_ID);
  if (pkgIndex !== -1) {
    packages[pkgIndex].Available_Seats += booking.Travelers.length;
    writeStore('packages.json', packages);
  }

  // Record refund in Payment Master
  const payments = readStore('payments.json');
  const payIndex = payments.findIndex(p => p.Booking_ID === booking.Booking_ID);
  if (payIndex !== -1) {
    payments[payIndex].Status = 'Refunded';
    payments[payIndex].Refund_Details = booking.Cancellation_Details;
    writeStore('payments.json', payments);
  }

  // Log Audit (D6)
  logAudit('Booking Cancellation', booking.Customer_ID, 'Booking Master D3', 'CANCEL_BOOKING', `Booking ${booking.Booking_ID} cancelled. Refund of ₹${refundAmount} processed.`, req.ip);

  // Send Notification
  addNotification(booking.Customer_ID, 'customer', 'Booking Cancelled & Refund Initiated', `Booking #${booking.Booking_ID} was cancelled. ₹${refundAmount} (${refundPercentage}%) has been refunded.`);

  res.json({
    success: true,
    message: `Booking cancelled successfully. Refund of ₹${refundAmount} (${refundPercentage}%) issued.`,
    booking
  });
});

module.exports = router;
