const express = require('express');
const router = express.Router();
const { readStore, writeStore, logAudit } = require('../db');

// --- HOTELS MANAGEMENT (1.6) ---
router.get('/hotels', (req, res) => {
  const hotels = readStore('hotels.json');
  res.json(hotels);
});

router.post('/hotels', (req, res) => {
  const { Name, Destination, Star_Rating, Room_Types, Address, Contact, Amenities, Image } = req.body;
  if (!Name || !Destination) {
    return res.status(400).json({ error: 'Hotel Name and Destination are required.' });
  }

  const hotels = readStore('hotels.json');
  const newHotel = {
    Hotel_ID: `HTL-${Destination.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-4)}`,
    Name,
    Destination,
    Star_Rating: Number(Star_Rating) || 4,
    Room_Types: Room_Types || [{ Type: 'Standard Deluxe', Rate: 3500, Available_Rooms: 10 }],
    Address: Address || 'Central Hub',
    Contact: Contact || '+91 98000 00000',
    Amenities: Amenities || ['Wi-Fi', 'Breakfast', 'Room Service'],
    Image: Image || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80'
  };

  hotels.unshift(newHotel);
  writeStore('hotels.json', hotels);
  logAudit('Hotel Inventory', 'ADMIN', 'Hotel Database D4', 'CREATE_HOTEL', `Added hotel ${Name}`, req.ip);
  res.status(201).json({ success: true, hotel: newHotel });
});

router.put('/hotels/:id/rooms', (req, res) => {
  const { roomTypeIndex, availableRooms, rate } = req.body;
  const hotels = readStore('hotels.json');
  const hotel = hotels.find(h => h.Hotel_ID === req.params.id);

  if (!hotel) {
    return res.status(404).json({ error: 'Hotel not found.' });
  }

  if (hotel.Room_Types[roomTypeIndex]) {
    if (availableRooms !== undefined) hotel.Room_Types[roomTypeIndex].Available_Rooms = Number(availableRooms);
    if (rate !== undefined) hotel.Room_Types[roomTypeIndex].Rate = Number(rate);
  }

  writeStore('hotels.json', hotels);
  res.json({ success: true, hotel });
});

// --- TRANSPORT FLEET MANAGEMENT (1.6) ---
router.get('/transports', (req, res) => {
  const transports = readStore('transports.json');
  res.json(transports);
});

router.post('/transports', (req, res) => {
  const { Type, Vehicle_Number, Capacity, Origin, Destination, Rate_Per_Day, Driver_Name, Driver_Phone } = req.body;
  if (!Type || !Vehicle_Number) {
    return res.status(400).json({ error: 'Vehicle Type and Number are required.' });
  }

  const transports = readStore('transports.json');
  const newTransport = {
    Transport_ID: `TR-${Date.now().toString().slice(-4)}`,
    Type,
    Vehicle_Number,
    Capacity: Number(Capacity) || 6,
    Origin: Origin || 'Hub',
    Destination: Destination || 'Circuit',
    Rate_Per_Day: Number(Rate_Per_Day) || 3500,
    Assigned_Driver_ID: 'STF-DR-201',
    Driver_Name: Driver_Name || 'Assigned Chauffeur',
    Driver_Phone: Driver_Phone || '+91 98000 00000',
    Availability: 'Available',
    Status: 'Active'
  };

  transports.unshift(newTransport);
  writeStore('transports.json', transports);
  logAudit('Transport Fleet', 'ADMIN', 'Hotel & Transport Master D4', 'CREATE_VEHICLE', `Added vehicle ${Vehicle_Number}`, req.ip);
  res.status(201).json({ success: true, transport: newTransport });
});

// Partner Portal: Get all active hotel & transport bookings
router.get('/partner/reservations', (req, res) => {
  const bookings = readStore('bookings.json');
  const hotelReservations = bookings.map(b => ({
    Booking_ID: b.Booking_ID,
    Customer_Name: b.Customer_Name,
    Customer_Phone: b.Customer_Phone,
    Travel_Dates: b.Travel_Dates,
    Hotel: b.Hotel_Reservation,
    Transport: b.Transport_Reservation,
    Status: b.Status
  }));

  res.json(hotelReservations);
});

module.exports = router;
