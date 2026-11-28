const express = require('express');
const router = express.Router();
const { readStore, writeStore, addNotification } = require('../db');

// 1.9 Notifications and Alerts
router.get('/', (req, res) => {
  const { userId, role } = req.query;
  let notifications = readStore('notifications.json');

  if (userId) {
    notifications = notifications.filter(n => n.User_ID === userId || n.Role === role);
  } else if (role) {
    notifications = notifications.filter(n => n.Role === role);
  }

  const unreadCount = notifications.filter(n => !n.Read).length;

  res.json({
    total: notifications.length,
    unreadCount,
    notifications
  });
});

// Mark notification as read
router.put('/:id/read', (req, res) => {
  const notifications = readStore('notifications.json');
  const notif = notifications.find(n => n.Notification_ID === req.params.id);

  if (notif) {
    notif.Read = true;
    writeStore('notifications.json', notifications);
  }

  res.json({ success: true, notif });
});

// Mark all as read
router.put('/mark-all-read', (req, res) => {
  const { userId, role } = req.body;
  const notifications = readStore('notifications.json');

  notifications.forEach(n => {
    if (!userId || n.User_ID === userId || n.Role === role) {
      n.Read = true;
    }
  });

  writeStore('notifications.json', notifications);
  res.json({ success: true, message: 'All marked as read' });
});

// Send custom notification / advisory alert (Admin)
router.post('/send', (req, res) => {
  const { userId, role, title, message, type, channels } = req.body;
  if (!title || !message) {
    return res.status(400).json({ error: 'Title and message are required.' });
  }

  const notif = addNotification(
    userId || 'BROADCAST',
    role || 'all',
    title,
    message,
    type || 'travel_advisory',
    channels || ['in-app', 'email', 'sms']
  );

  res.status(201).json({ success: true, notification: notif });
});

module.exports = router;
