const express = require('express');
const router = express.Router();
const { readStore, writeStore, logAudit, addNotification } = require('../db');

// Track failed login attempts in memory for security lockout
const failedAttempts = {};

// 1.1 User Authentication and Management
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const clientIp = req.ip || '127.0.0.1';

  if (!username || !password) {
    return res.status(400).json({ error: 'Username/Email and Password are required.' });
  }

  // Check lockout
  const attempts = failedAttempts[username] || { count: 0, lockedUntil: null };
  if (attempts.lockedUntil && Date.now() < attempts.lockedUntil) {
    const remainingSeconds = Math.ceil((attempts.lockedUntil - Date.now()) / 1000);
    return res.status(429).json({
      error: `Account temporarily locked due to multiple incorrect login attempts. Try again in ${remainingSeconds} seconds.`
    });
  }

  const users = readStore('users.json');
  const user = users.find(u => u.Username.toLowerCase() === username.toLowerCase());

  if (!user || user.Password !== password) {
    attempts.count = (attempts.count || 0) + 1;
    if (attempts.count >= 5) {
      attempts.lockedUntil = Date.now() + 60 * 1000; // 1 min lock
      failedAttempts[username] = attempts;
      logAudit('Authentication Error', user ? user.User_ID : 'UNKNOWN', 'Security Guard', 'ACCOUNT_LOCKOUT', `User ${username} locked out after 5 failed attempts`, clientIp);
      return res.status(429).json({ error: 'Multiple incorrect login attempts. Account locked for 60 seconds.' });
    }
    failedAttempts[username] = attempts;
    logAudit('Authentication Failure', user ? user.User_ID : 'UNKNOWN', 'Security Guard', 'INVALID_CREDENTIALS', `Failed login attempt for ${username}`, clientIp);
    return res.status(401).json({ error: 'Invalid credentials. Please verify your username and password.' });
  }

  // Check inactive/blocked account
  if (user.Profile_Details && user.Profile_Details.Status === 'Blocked') {
    logAudit('Authentication Blocked', user.User_ID, 'Security Guard', 'BLOCKED_ACCOUNT', `Blocked account login attempted by ${username}`, clientIp);
    return res.status(403).json({ error: 'Your account is currently inactive or blocked. Please contact TTMS Administrator.' });
  }

  // Reset failed attempts on success
  delete failedAttempts[username];

  logAudit('User Authentication', user.User_ID, 'Customer Portal', 'LOGIN_SUCCESS', `User ${user.Profile_Details.Name} logged in as ${user.Role.toUpperCase()}`, clientIp);

  // Return session data & role
  res.json({
    success: true,
    message: 'Authentication successful',
    token: `ttms-jwt-token-${user.User_ID}-${Date.now()}`,
    user: {
      User_ID: user.User_ID,
      Username: user.Username,
      Role: user.Role,
      Profile_Details: user.Profile_Details
    }
  });
});

// Register new customer
router.post('/register', (req, res) => {
  const { username, password, name, phone, address, passportId, travelPreferences } = req.body;
  const clientIp = req.ip || '127.0.0.1';

  if (!username || !password || !name) {
    return res.status(400).json({ error: 'Name, Email/Username, and Password are required.' });
  }

  const users = readStore('users.json');
  if (users.some(u => u.Username.toLowerCase() === username.toLowerCase())) {
    return res.status(409).json({ error: 'An account with this email/username already exists.' });
  }

  const newUser = {
    User_ID: `USR-CUST-${Date.now().toString().slice(-5)}`,
    Username: username,
    Password: password,
    Role: 'customer',
    Profile_Details: {
      Name: name,
      Email: username,
      Phone: phone || '+91 98000 00000',
      Address: address || 'Kolkata, India',
      Passport_ID: passportId || '',
      Travel_Preferences: travelPreferences || {
        Meal_Type: 'Standard',
        Seat_Preference: 'Aisle',
        Travel_Pace: 'Moderate',
        Preferred_Language: 'English'
      },
      Saved_Travelers: [{ Name: name, Age: 25, Gender: 'Unspecified', Relationship: 'Self', ID_Proof: passportId || '' }],
      Status: 'Active'
    }
  };

  users.push(newUser);
  writeStore('users.json', users);

  logAudit('Customer Registration', newUser.User_ID, 'User Master D1', 'REGISTER_SUCCESS', `New user registered: ${name} (${username})`, clientIp);
  addNotification(newUser.User_ID, 'customer', 'Welcome to TTMS!', 'Thank you for creating an account with TTMS. Start exploring breathtaking packages today!');

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    user: {
      User_ID: newUser.User_ID,
      Username: newUser.Username,
      Role: newUser.Role,
      Profile_Details: newUser.Profile_Details
    }
  });
});

// Update Customer Profile (1.2 Customer Account Management)
router.put('/profile/:userId', (req, res) => {
  const { userId } = req.params;
  const { name, phone, address, passportId, travelPreferences, savedTravelers } = req.body;
  const users = readStore('users.json');
  const index = users.findIndex(u => u.User_ID === userId);

  if (index === -1) {
    return res.status(404).json({ error: 'User profile not found.' });
  }

  const user = users[index];
  user.Profile_Details = {
    ...user.Profile_Details,
    Name: name || user.Profile_Details.Name,
    Phone: phone || user.Profile_Details.Phone,
    Address: address || user.Profile_Details.Address,
    Passport_ID: passportId !== undefined ? passportId : user.Profile_Details.Passport_ID,
    Travel_Preferences: travelPreferences || user.Profile_Details.Travel_Preferences,
    Saved_Travelers: savedTravelers || user.Profile_Details.Saved_Travelers
  };

  users[index] = user;
  writeStore('users.json', users);

  logAudit('Profile Update', userId, 'Customer Database D1', 'PROFILE_UPDATE', `Profile details updated for ${user.Profile_Details.Name}`, req.ip);
  res.json({ success: true, message: 'Profile updated successfully', user });
});

// List all users for Admin
router.get('/users', (req, res) => {
  const users = readStore('users.json').map(u => ({
    User_ID: u.User_ID,
    Username: u.Username,
    Role: u.Role,
    Profile_Details: u.Profile_Details
  }));
  res.json(users);
});

module.exports = router;
