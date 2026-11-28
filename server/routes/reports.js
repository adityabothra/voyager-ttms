const express = require('express');
const router = express.Router();
const { readStore } = require('../db');

// 1.10 Reports and Data Management: Key Business Analytics
router.get('/analytics', (req, res) => {
  const bookings = readStore('bookings.json');
  const packages = readStore('packages.json');
  const users = readStore('users.json');
  const payments = readStore('payments.json');

  const totalBookings = bookings.length;
  const confirmedBookings = bookings.filter(b => b.Status === 'Confirmed').length;
  const cancelledBookings = bookings.filter(b => b.Status === 'Cancelled').length;

  const totalRevenue = bookings
    .filter(b => b.Status === 'Confirmed')
    .reduce((sum, b) => sum + (b.Pricing.Total_Amount || 0), 0);

  const totalRefunded = bookings
    .filter(b => b.Status === 'Cancelled' && b.Cancellation_Details)
    .reduce((sum, b) => sum + (b.Cancellation_Details.Refund_Amount || 0), 0);

  const totalTravelers = bookings
    .filter(b => b.Status === 'Confirmed')
    .reduce((sum, b) => sum + (b.Travelers ? b.Travelers.length : 0), 0);

  // Occupancy rate calculation across all packages
  const totalCapacity = packages.reduce((sum, p) => sum + (p.Total_Seats || 0), 0);
  const remainingSeats = packages.reduce((sum, p) => sum + (p.Available_Seats || 0), 0);
  const bookedSeats = totalCapacity - remainingSeats;
  const overallOccupancyRate = totalCapacity > 0 ? Number(((bookedSeats / totalCapacity) * 100).toFixed(1)) : 0;

  // Revenue by Category
  const categoryStats = {};
  packages.forEach(p => {
    categoryStats[p.Category] = {
      category: p.Category,
      count: 0,
      revenue: 0,
      bookings: 0
    };
  });

  bookings.forEach(b => {
    const pkg = packages.find(p => p.Package_ID === b.Package_ID);
    if (pkg && categoryStats[pkg.Category]) {
      categoryStats[pkg.Category].bookings += 1;
      if (b.Status === 'Confirmed') {
        categoryStats[pkg.Category].revenue += b.Pricing.Total_Amount || 0;
      }
    }
  });

  // Package Performance Leaderboard
  const packagePerformance = packages.map(p => {
    const pkgBookings = bookings.filter(b => b.Package_ID === p.Package_ID && b.Status === 'Confirmed');
    const revenue = pkgBookings.reduce((sum, b) => sum + b.Pricing.Total_Amount, 0);
    const passengers = pkgBookings.reduce((sum, b) => sum + b.Travelers.length, 0);
    const occupancy = p.Total_Seats ? Number((((p.Total_Seats - p.Available_Seats) / p.Total_Seats) * 100).toFixed(1)) : 0;

    return {
      packageId: p.Package_ID,
      title: p.Title,
      destination: p.Destination,
      category: p.Category,
      price: p.Discount_Price || p.Price,
      rating: p.Rating,
      totalSeats: p.Total_Seats,
      availableSeats: p.Available_Seats,
      occupancyRate: occupancy,
      confirmedBookings: pkgBookings.length,
      passengers,
      totalRevenue: revenue
    };
  }).sort((a, b) => b.totalRevenue - a.totalRevenue);

  res.json({
    kpis: {
      totalBookings,
      confirmedBookings,
      cancelledBookings,
      totalRevenue,
      netRevenue: totalRevenue - totalRefunded,
      totalRefunded,
      totalTravelers,
      totalPackages: packages.length,
      totalCustomers: users.filter(u => u.Role === 'customer').length,
      overallOccupancyRate
    },
    categoryBreakdown: Object.values(categoryStats),
    packagePerformance,
    recentTransactions: payments.slice(0, 10)
  });
});

// Audit Logs (Data Store D6)
router.get('/audit-logs', (req, res) => {
  const { type, limit } = req.query;
  let logs = readStore('audit_logs.json');

  if (type) {
    logs = logs.filter(l => l.Type.toLowerCase().includes(type.toLowerCase()));
  }

  res.json({
    total: logs.length,
    logs: logs.slice(0, Number(limit) || 50)
  });
});

// System Architecture, DFD & Data Dictionary Reference
router.get('/specification', (req, res) => {
  res.json({
    projectTitle: 'Tour & Travel Management System (TTMS)',
    submittedBy: {
      name: 'Aditya Bothra',
      rollNo: '13030524034',
      institution: 'Techno Main Salt Lake'
    },
    dfdLevels: [
      {
        level: 'Level 0 DFD',
        title: 'Context Diagram',
        description: 'Represents overall TTMS system with external entities: Customer, Travel Agent, Administrator, Tour Guide, Driver, Hotel/Transport Partner, Payment Gateway, and Notification Service.',
        processes: ['Process 0: TTMS Core Engine'],
        dataStores: ['D1 Customer Database', 'D2 Package Master', 'D3 Booking Database', 'D4 Hotel & Transport Master', 'D5 Payment Master', 'D6 Audit & Notification Log']
      },
      {
        level: 'Level 1 DFD',
        title: 'Functional Decomposition',
        description: 'Breaks down TTMS into core operational modules.',
        processes: [
          '0.1 User Management & Authentication',
          '0.2 Package Management (Catalog, Pricing, Availability)',
          '0.3 Booking & Reservation Management',
          '0.4 Hotel & Transport Management',
          '0.5 Billing & Payment Processing',
          '0.6 Report Generation & Notification Dispatch'
        ]
      },
      {
        level: 'Level 2 DFD',
        title: 'Booking & Reservation Sub-processes',
        description: 'Details booking execution and reservation lifecycle.',
        processes: [
          '0.3.1 Check Availability (Package Master D2)',
          '0.3.2 Create Booking (Booking Master D3)',
          '0.3.3 Manage Reservation / Cancellation (Hotel & Transport Master D4)'
        ]
      },
      {
        level: 'Level 3 DFD',
        title: 'Booking Validation and Ticket Issuance',
        description: 'Detailed atomic steps inside Create Booking process.',
        processes: [
          '0.3.2.1 Verify Details (Customer & Package Data Validation)',
          '0.3.2.2 Confirm Booking (Booking Database Commit & Status Update)',
          '0.3.2.3 Generate E-Ticket (Generate Digital Boarding Pass & QR Voucher)'
        ]
      }
    ],
    dataDictionary: [
      { name: 'Customer Database', type: 'Data Store D1', composition: '{Customer_ID, Name, Email, Phone, Password, Profile_Details, Documents}' },
      { name: 'Package Master', type: 'Data Store D2', composition: '{Package_ID, Destination, Price, Availability, Dates, Inclusions, Itinerary}' },
      { name: 'Booking Master / Database', type: 'Data Store D3', composition: '{Booking_ID, Customer_ID, Package_ID, Travel_Dates, Status, E_Ticket, Travelers}' },
      { name: 'Hotel & Transport Master', type: 'Data Store D4', composition: '{Hotel_ID, Room_Type, Transport_ID, Reservation_Status, Vehicle_ID, Driver_ID}' },
      { name: 'Payment Master', type: 'Data Store D5', composition: '{Payment_ID, Booking_ID, Amount, Method, Status, Invoice, Receipt}' },
      { name: 'Audit & Notification Log', type: 'Data Store D6', composition: '{Entry_ID, Type, Recipient, Timestamp, Action, Details, IP}' }
    ]
  });
});

module.exports = router;
