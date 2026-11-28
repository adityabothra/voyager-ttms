const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { initializeDatabase } = require('./db');

const authRoutes = require('./routes/auth');
const packageRoutes = require('./routes/packages');
const bookingRoutes = require('./routes/bookings');
const hotelTransportRoutes = require('./routes/hotels_transport');
const staffRoutes = require('./routes/staff');
const paymentRoutes = require('./routes/payments');
const notificationRoutes = require('./routes/notifications');
const reportRoutes = require('./routes/reports');
const downloadRoutes = require('./routes/downloads');

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize Database Stores and Seed Data
initializeDatabase();

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/packages', packageRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/inventory', hotelTransportRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/download', downloadRoutes);

// Health & System Info
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    system: 'Voyager TTMS - Tour & Travel Management System',
    version: '1.0.0 Enterprise',
    timestamp: new Date().toISOString()
  });
});

// Serve frontend static build if built
const clientDistPath = path.join(__dirname, '../client/dist');
app.use(express.static(clientDistPath));

// Catch-all route to serve frontend or fallback
app.use((req, res) => {
  const indexPath = path.join(clientDistPath, 'index.html');
  if (fs.existsSync(indexPath)) {
    return res.sendFile(indexPath);
  }
  res.status(200).send(`
    <html>
      <head><title>Voyager TTMS API Server</title></head>
      <body style="font-family:sans-serif; text-align:center; padding:50px;">
        <h2>Voyager TTMS - Tour & Travel Management System API is Running</h2>
        <p>Enterprise Tour & Travel Management System</p>
        <p>Client build is compiling or accessible via Vite dev server.</p>
        <a href="/api/health" style="color: blue;">Check API Health</a>
      </body>
    </html>
  `);
});

// Start Server
app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(` Voyager TTMS - Tour & Travel Management System Server `);
  console.log(` Listening on http://localhost:${PORT} or http://127.0.0.1:${PORT} `);
  console.log(`=======================================================`);
});
