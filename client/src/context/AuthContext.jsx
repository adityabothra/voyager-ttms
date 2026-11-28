import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

const DEMO_ACCOUNTS = {
  customer: {
    Username: 'customer@ttms.com',
    Password: 'password123',
    Role: 'customer',
    Name: 'Rahul Sharma',
    Badge: 'Customer / Traveler'
  },
  aditya: {
    Username: 'aditya@ttms.com',
    Password: 'password123',
    Role: 'customer',
    Name: 'Aditya Bothra',
    Badge: 'Aditya Bothra (Student Account)'
  },
  agent: {
    Username: 'agent@ttms.com',
    Password: 'password123',
    Role: 'agent',
    Name: 'Priya Sharma',
    Badge: 'Travel Agent'
  },
  admin: {
    Username: 'admin@ttms.com',
    Password: 'password123',
    Role: 'admin',
    Name: 'Chief Administrator',
    Badge: 'Administrator'
  },
  guide: {
    Username: 'guide@ttms.com',
    Password: 'password123',
    Role: 'guide',
    Name: 'Rahul Verma',
    Badge: 'Tour Guide'
  },
  driver: {
    Username: 'driver@ttms.com',
    Password: 'password123',
    Role: 'driver',
    Name: 'Vikram Singh',
    Badge: 'Transport Driver'
  },
  partner: {
    Username: 'partner@ttms.com',
    Password: 'password123',
    Role: 'partner',
    Name: 'Rajesh Mukherjee',
    Badge: 'Hotel/Transport Partner'
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('ttms_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    // Default to generic sample traveler
    return {
      User_ID: 'USR-CUST-01',
      Username: 'customer@ttms.com',
      Role: 'customer',
      Profile_Details: {
        Name: 'Rahul Sharma',
        Email: 'customer@ttms.com',
        Phone: '+91 98200 12345',
        Address: '42 Park View Road, Sector 5, Kolkata 700091',
        Passport_ID: 'P9820194',
        National_ID: 'GOVT-ID-8812-4412',
        Travel_Preferences: {
          Meal_Type: 'Vegetarian',
          Seat_Preference: 'Window',
          Travel_Pace: 'Moderate',
          Preferred_Language: 'English'
        },
        Saved_Travelers: [
          { Name: 'Rahul Sharma', Age: 26, Gender: 'Male', Relationship: 'Self', ID_Proof: 'P9820194' },
          { Name: 'Pooja Sharma', Age: 25, Gender: 'Female', Relationship: 'Spouse', ID_Proof: 'P9820195' }
        ],
        Status: 'Active'
      }
    };
  });

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Sync to localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem('ttms_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('ttms_user');
    }
  }, [user]);

  // Fetch notifications whenever user or role changes
  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/notifications?userId=${user.User_ID}&role=${user.Role}`);
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000);
    return () => clearInterval(interval);
  }, [user]);

  // Switch role directly (demo helper for rapid testing of all PDF perspectives)
  const switchRole = async (roleKey) => {
    const creds = DEMO_ACCOUNTS[roleKey];
    if (!creds) return;
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: creds.Username, password: creds.Password })
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUser(data.user);
        return { success: true };
      } else {
        alert(data.error || 'Failed to switch role');
        return { success: false, error: data.error };
      }
    } catch (err) {
      console.error('Role switch error:', err);
      return { success: false, error: err.message };
    }
  };

  // Standard Login
  const login = async (username, password) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUser(data.user);
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Login failed' };
      }
    } catch (err) {
      return { success: false, error: 'Network error or server unavailable' };
    }
  };

  // Register
  const register = async (formData) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUser(data.user);
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Registration failed' };
      }
    } catch (err) {
      return { success: false, error: 'Network error' };
    }
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      setUser,
      login,
      register,
      logout,
      switchRole,
      notifications,
      unreadCount,
      fetchNotifications,
      demoAccounts: DEMO_ACCOUNTS
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
