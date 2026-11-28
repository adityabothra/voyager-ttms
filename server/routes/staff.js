const express = require('express');
const router = express.Router();
const { readStore, writeStore, logAudit } = require('../db');

// 1.7 Tour Guide and Staff Management
router.get('/', (req, res) => {
  const { role } = req.query;
  let staff = readStore('staff.json');
  if (role) {
    staff = staff.filter(s => s.Role.toLowerCase() === role.toLowerCase());
  }
  res.json(staff);
});

// Add staff member
router.post('/', (req, res) => {
  const { Name, Role, Languages, Specialization, License_No, Vehicle_ID, Phone } = req.body;
  if (!Name || !Role) {
    return res.status(400).json({ error: 'Name and Role (guide/driver) are required.' });
  }

  const staff = readStore('staff.json');
  const isGuide = Role.toLowerCase() === 'guide';
  const prefix = isGuide ? 'STF-GD' : 'STF-DR';
  const newStaff = {
    Staff_ID: `${prefix}-${Date.now().toString().slice(-4)}`,
    User_ID: null,
    Name,
    Role: isGuide ? 'guide' : 'driver',
    Languages: Array.isArray(Languages) ? Languages : (Languages ? Languages.split(',').map(s => s.trim()) : ['English']),
    Specialization: Specialization || (isGuide ? 'Cultural & Heritage Tours' : 'Heavy & Mountain Driving'),
    License_No: isGuide ? null : (License_No || 'DL-WB-2024-9901'),
    Vehicle_ID: isGuide ? null : (Vehicle_ID || 'TR-101'),
    Rating: 5.0,
    Phone: Phone || '+91 98000 00000',
    Availability: 'Available',
    Assigned_Tours: [],
    Assigned_Trips: []
  };

  staff.unshift(newStaff);
  writeStore('staff.json', staff);

  logAudit('Staff Management', 'ADMIN', 'Staff Database D3', 'CREATE_STAFF', `Added ${Role} ${Name}`, req.ip);
  res.status(201).json({ success: true, staff: newStaff });
});

// Update availability
router.put('/:id/availability', (req, res) => {
  const { availability } = req.body;
  const staff = readStore('staff.json');
  const member = staff.find(s => s.Staff_ID === req.params.id);

  if (!member) {
    return res.status(404).json({ error: 'Staff member not found.' });
  }

  member.Availability = availability; // 'Available', 'On Tour', 'Leave'
  writeStore('staff.json', staff);

  res.json({ success: true, member });
});

// Guide Portal: Get assigned tours with full passenger details
router.get('/guide/my-tours', (req, res) => {
  const bookings = readStore('bookings.json');
  const packages = readStore('packages.json');

  // Return tours where guide is assigned
  const guideTours = bookings.map(b => {
    const pkg = packages.find(p => p.Package_ID === b.Package_ID);
    return {
      Booking_ID: b.Booking_ID,
      Package_Title: b.Package_Title,
      Destination: pkg ? pkg.Destination : 'Scenic Route',
      Travel_Dates: b.Travel_Dates,
      Status: b.Status,
      Lead_Customer: {
        Name: b.Customer_Name,
        Email: b.Customer_Email,
        Phone: b.Customer_Phone
      },
      Travelers: b.Travelers,
      Itinerary: pkg ? pkg.Itinerary : [],
      Hotel: b.Hotel_Reservation,
      Transport: b.Transport_Reservation
    };
  });

  res.json(guideTours);
});

// Driver Portal: Get assigned trips and status update
router.get('/driver/my-trips', (req, res) => {
  const bookings = readStore('bookings.json');
  const transports = readStore('transports.json');

  const driverTrips = bookings.map(b => ({
    Trip_ID: `TRIP-${b.Booking_ID.slice(-4)}`,
    Booking_ID: b.Booking_ID,
    Package_Title: b.Package_Title,
    Customer_Name: b.Customer_Name,
    Customer_Phone: b.Customer_Phone,
    Passengers_Count: b.Travelers.length,
    Travel_Dates: b.Travel_Dates,
    Vehicle: b.Transport_Reservation ? b.Transport_Reservation.Vehicle_Name : 'AC Innova',
    Vehicle_Number: b.Transport_Reservation ? b.Transport_Reservation.Vehicle_Number : 'WB-06-AZ-9988',
    Status: b.Status === 'Cancelled' ? 'Cancelled' : 'Ready / Scheduled',
    Pickup_Point: 'Reporting Location: Airport / Hub'
  }));

  res.json(driverTrips);
});

module.exports = router;
