const express = require('express');
const router = express.Router();
const { readStore, writeStore, logAudit } = require('../db');

// 1.4 Search, Browse, and Package Recommendation
router.get('/', (req, res) => {
  const { destination, minPrice, maxPrice, category, duration, date, minRating, search } = req.query;
  let packages = readStore('packages.json');

  // Filter only published for public, unless requested with admin flag
  if (req.query.all !== 'true') {
    packages = packages.filter(p => p.Status === 'Published');
  }

  // Search keyword (matches title, destination, category, itinerary)
  if (search) {
    const q = search.toLowerCase();
    packages = packages.filter(p =>
      p.Title.toLowerCase().includes(q) ||
      p.Destination.toLowerCase().includes(q) ||
      p.Category.toLowerCase().includes(q) ||
      p.Inclusions.some(inc => inc.toLowerCase().includes(q))
    );
  }

  // Destination filter
  if (destination) {
    packages = packages.filter(p =>
      p.Destination.toLowerCase().includes(destination.toLowerCase())
    );
  }

  // Category filter
  if (category && category !== 'All') {
    packages = packages.filter(p => p.Category.toLowerCase() === category.toLowerCase());
  }

  // Budget filter
  if (minPrice) {
    packages = packages.filter(p => (p.Discount_Price || p.Price) >= Number(minPrice));
  }
  if (maxPrice) {
    packages = packages.filter(p => (p.Discount_Price || p.Price) <= Number(maxPrice));
  }

  // Minimum Rating filter
  if (minRating) {
    packages = packages.filter(p => p.Rating >= Number(minRating));
  }

  // Travel date filter
  if (date) {
    packages = packages.filter(p => p.Available_Dates.includes(date));
  }

  res.json({
    total: packages.length,
    packages
  });
});

// Recommendations Endpoint
router.get('/recommendations', (req, res) => {
  const packages = readStore('packages.json').filter(p => p.Status === 'Published');
  // Return featured, top rated, and seasonal picks
  const featured = packages.filter(p => p.Featured);
  const topRated = [...packages].sort((a, b) => b.Rating - a.Rating).slice(0, 4);
  const budgetPicks = [...packages].sort((a, b) => (a.Discount_Price || a.Price) - (b.Discount_Price || b.Price)).slice(0, 3);

  res.json({
    featured,
    topRated,
    budgetPicks
  });
});

// Get package by ID (with related hotel and transport recommendations)
router.get('/:id', (req, res) => {
  const packages = readStore('packages.json');
  const pkg = packages.find(p => p.Package_ID === req.params.id);

  if (!pkg) {
    return res.status(404).json({ error: 'Tour package not found.' });
  }

  const hotels = readStore('hotels.json');
  const transports = readStore('transports.json');

  // Match hotels by destination prefix/keyword
  const matchingHotels = hotels.filter(h =>
    pkg.Destination.toLowerCase().includes(h.Destination.split(',')[0].toLowerCase().trim()) ||
    h.Destination.toLowerCase().includes(pkg.Destination.split(' ')[0].toLowerCase())
  );

  res.json({
    package: pkg,
    suggestedHotels: matchingHotels.length ? matchingHotels : hotels.slice(0, 2),
    suggestedTransports: transports.slice(0, 2)
  });
});

// 1.3 Tour Package Management: Create Package (Admin & Travel Agent)
router.post('/', (req, res) => {
  const {
    Title, Destination, Category, Duration, Price, Discount_Price,
    Available_Dates, Total_Seats, Inclusions, Exclusions, Itinerary,
    Image_Url, Gallery, Featured
  } = req.body;

  if (!Title || !Destination || !Price) {
    return res.status(400).json({ error: 'Title, Destination, and Price are required.' });
  }

  const packages = readStore('packages.json');
  const newId = `PKG-${Destination.replace(/[^a-zA-Z]/g, '').slice(0, 5).toUpperCase()}-${Date.now().toString().slice(-4)}`;

  const newPackage = {
    Package_ID: newId,
    Title,
    Destination,
    Category: Category || 'Holiday & Sightseeing',
    Duration: Duration || '5 Days / 4 Nights',
    Price: Number(Price),
    Discount_Price: Discount_Price ? Number(Discount_Price) : Number(Price),
    Rating: 5.0,
    Reviews_Count: 1,
    Available_Dates: Available_Dates && Available_Dates.length ? Available_Dates : ['2026-11-20', '2026-12-10'],
    Total_Seats: Number(Total_Seats) || 20,
    Available_Seats: Number(Total_Seats) || 20,
    Featured: Boolean(Featured),
    Status: 'Published',
    Image_Url: Image_Url || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1000&q=80',
    Gallery: Gallery && Gallery.length ? Gallery : [Image_Url || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1000&q=80'],
    Inclusions: Inclusions && Inclusions.length ? Inclusions : ['Hotel stay', 'Daily Breakfast', 'Guided sightseeing'],
    Exclusions: Exclusions && Exclusions.length ? Exclusions : ['Airfare', 'Personal expenses'],
    Itinerary: Itinerary && Itinerary.length ? Itinerary : [
      { Day: 1, Title: 'Arrival and City Check-in', Description: 'Transfer to hotel and welcome reception.', Meals: 'Dinner' }
    ]
  };

  packages.unshift(newPackage);
  writeStore('packages.json', packages);

  logAudit('Package Management', 'AGENT/ADMIN', 'Package Master D2', 'CREATE_PACKAGE', `Created package ${newPackage.Title} (${newId})`, req.ip);

  res.status(201).json({ success: true, message: 'Tour package created successfully', package: newPackage });
});

// Update Package (Admin & Travel Agent)
router.put('/:id', (req, res) => {
  const packages = readStore('packages.json');
  const index = packages.findIndex(p => p.Package_ID === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: 'Tour package not found.' });
  }

  const updated = {
    ...packages[index],
    ...req.body,
    Package_ID: packages[index].Package_ID // lock ID
  };

  packages[index] = updated;
  writeStore('packages.json', packages);

  logAudit('Package Management', 'AGENT/ADMIN', 'Package Master D2', 'UPDATE_PACKAGE', `Updated package ${updated.Title} (${updated.Package_ID})`, req.ip);

  res.json({ success: true, message: 'Package updated successfully', package: updated });
});

// Delete Package (Admin)
router.delete('/:id', (req, res) => {
  let packages = readStore('packages.json');
  const exists = packages.find(p => p.Package_ID === req.params.id);

  if (!exists) {
    return res.status(404).json({ error: 'Tour package not found.' });
  }

  packages = packages.filter(p => p.Package_ID !== req.params.id);
  writeStore('packages.json', packages);

  logAudit('Package Management', 'ADMIN', 'Package Master D2', 'DELETE_PACKAGE', `Deleted package ${exists.Title} (${exists.Package_ID})`, req.ip);

  res.json({ success: true, message: 'Package deleted successfully' });
});

// Add Review & Rating to package
router.post('/:id/reviews', (req, res) => {
  const { rating, comment, author } = req.body;
  const packages = readStore('packages.json');
  const pkg = packages.find(p => p.Package_ID === req.params.id);

  if (!pkg) {
    return res.status(404).json({ error: 'Package not found' });
  }

  const currentTotal = pkg.Rating * pkg.Reviews_Count;
  pkg.Reviews_Count += 1;
  pkg.Rating = Number(((currentTotal + Number(rating)) / pkg.Reviews_Count).toFixed(2));

  writeStore('packages.json', packages);
  res.json({ success: true, message: 'Review recorded', rating: pkg.Rating, count: pkg.Reviews_Count });
});

module.exports = router;
