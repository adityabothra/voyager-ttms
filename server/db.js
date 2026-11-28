const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helper to read JSON file safely
function readStore(filename, defaultData = []) {
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2), 'utf-8');
    return defaultData;
  }
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error(`Error reading ${filename}:`, err);
    return defaultData;
  }
}

// Helper to write JSON file safely
function writeStore(filename, data) {
  const filePath = path.join(DATA_DIR, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

// Initialize seed data
function initializeDatabase() {
  // 1. User Master & Customer Database
  if (!fs.existsSync(path.join(DATA_DIR, 'users.json'))) {
    const users = [
      {
        User_ID: 'USR-ADMIN-01',
        Username: 'admin@ttms.com',
        Password: 'password123',
        Role: 'admin',
        Profile_Details: {
          Name: 'Chief Operations Admin',
          Email: 'admin@ttms.com',
          Phone: '+91 98300 11223',
          Designation: 'System Administrator',
          Status: 'Active',
          Avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80'
        }
      },
      {
        User_ID: 'USR-AGENT-01',
        Username: 'agent@ttms.com',
        Password: 'password123',
        Role: 'agent',
        Profile_Details: {
          Name: 'Priya Sharma',
          Email: 'agent@ttms.com',
          Phone: '+91 98210 54321',
          Designation: 'Senior Travel Specialist & Itinerary Planner',
          Agency: 'Voyager Travel Corporate',
          Status: 'Active',
          Avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80'
        }
      },
      {
        User_ID: 'USR-CUST-01',
        Username: 'customer@ttms.com',
        Password: 'password123',
        Role: 'customer',
        Profile_Details: {
          Name: 'Rahul Sharma',
          Email: 'customer@ttms.com',
          Phone: '+91 98200 12345',
          Address: '42 Park Avenue, Metro City',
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
      },
      {
        User_ID: 'USR-ADITYA-01',
        Username: 'aditya@ttms.com',
        Password: 'password123',
        Role: 'customer',
        Profile_Details: {
          Name: 'Aditya Bothra',
          Email: 'aditya@ttms.com',
          Phone: '+91 98305 24034',
          Institute: 'Techno Main Salt Lake',
          Roll_No: '13030524034',
          Address: 'Salt Lake Campus, Kolkata, West Bengal 700091',
          Passport_ID: 'Z8492019',
          National_ID: 'AADHAAR-8921-4451-9012',
          Travel_Preferences: {
            Meal_Type: 'Vegetarian',
            Seat_Preference: 'Window',
            Travel_Pace: 'Moderate',
            Preferred_Language: 'English'
          },
          Saved_Travelers: [
            { Name: 'Aditya Bothra', Age: 21, Gender: 'Male', Relationship: 'Self', ID_Proof: 'AADHAAR-8921-4451-9012' }
          ],
          Status: 'Active'
        }
      },
      {
        User_ID: 'USR-GUIDE-01',
        Username: 'guide@ttms.com',
        Password: 'password123',
        Role: 'guide',
        Profile_Details: {
          Name: 'Rahul Verma',
          Email: 'guide@ttms.com',
          Phone: '+91 98111 22334',
          Staff_ID: 'STF-GD-101',
          Languages: ['English', 'Hindi', 'Bengali', 'French'],
          Specialization: 'Himalayan Heritage, Photography & High Altitude Treks',
          Rating: 4.95,
          Availability: 'Available',
          Status: 'Active',
          Avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80'
        }
      },
      {
        User_ID: 'USR-DRIVER-01',
        Username: 'driver@ttms.com',
        Password: 'password123',
        Role: 'driver',
        Profile_Details: {
          Name: 'Vikram Singh',
          Email: 'driver@ttms.com',
          Phone: '+91 98450 67890',
          Staff_ID: 'STF-DR-201',
          License_No: 'DL-IND-WB-2021-99881',
          Vehicle_Assigned: 'Toyota Innova Crysta AC (WB-06-AZ-9988)',
          Rating: 4.9,
          Availability: 'Available',
          Status: 'Active',
          Avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=250&q=80'
        }
      },
      {
        User_ID: 'USR-PARTNER-01',
        Username: 'partner@ttms.com',
        Password: 'password123',
        Role: 'partner',
        Profile_Details: {
          Name: 'Rajesh Mukherjee (Partner Manager)',
          Email: 'partner@ttms.com',
          Phone: '+91 98311 55667',
          Organization: 'Heritage Stays & Luxury Transit Partners Ltd.',
          City: 'Kolkata / Pan-India',
          Status: 'Active',
          Avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=250&q=80'
        }
      }
    ];
    writeStore('users.json', users);
  }

  // 2. Package Master
  if (!fs.existsSync(path.join(DATA_DIR, 'packages.json'))) {
    const packages = [
      {
        Package_ID: 'PKG-KASHMIR-01',
        Title: 'Kashmir: Paradise on Earth - Srinagar, Gulmarg & Pahalgam',
        Destination: 'Kashmir Valley (Srinagar, Gulmarg, Pahalgam)',
        Category: 'Hill Station & Nature',
        Duration: '6 Days / 5 Nights',
        Price: 28500,
        Discount_Price: 24999,
        Rating: 4.9,
        Reviews_Count: 128,
        Available_Dates: ['2026-11-10', '2026-11-20', '2026-12-05', '2026-12-20', '2027-01-10'],
        Total_Seats: 30,
        Available_Seats: 18,
        Featured: true,
        Status: 'Published',
        Image_Url: 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1000&q=80',
        Gallery: [
          'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1598091383021-15ddea10925d?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1566837945700-30057527ade0?auto=format&fit=crop&w=1000&q=80'
        ],
        Inclusions: [
          '5 Nights accommodation (1 night deluxe Dal Lake Houseboat, 4 nights 4-star resort)',
          'Daily Buffet Breakfast and Dinner with Kashmiri Wazwan tasting',
          'Private AC Innova Crysta throughout the journey',
          'Shikara ride on Dal Lake at sunset (1 hour)',
          'Gondola Cable Car Phase 1 ticket in Gulmarg',
          'English/Hindi speaking certified local tour guide',
          'All toll, fuel, parking, and driver allowances'
        ],
        Exclusions: [
          'Airfare / Rail tickets from home city to Srinagar',
          'Gondola Phase 2 ticket & Pony rides',
          'Personal laundry, telephone calls, and camera charges',
          'Travel insurance (available as add-on)'
        ],
        Itinerary: [
          { Day: 1, Title: 'Arrival in Srinagar & Dal Lake Shikara', Description: 'Arrive at Sheikh Ul-Alam International Airport Srinagar. Meet our representative and transfer to your traditional Luxury Houseboat. Evening magical Shikara ride on Dal Lake, visiting floating gardens and Char Chinar. Welcome Wazwan dinner.', Meals: 'Dinner' },
          { Day: 2, Title: 'Srinagar Sightseeing - Mughal Gardens & Old City', Description: 'Explore the famed Mughal Gardens: Shalimar Bagh, Nishat Bagh, and Cheshma Shahi. Later visit Jamia Masjid, Hazratbal Shrine, and local artisan handicraft shops for authentic Pashmina.', Meals: 'Breakfast, Dinner' },
          { Day: 3, Title: 'Day Excursion to Gulmarg (Meadow of Flowers)', Description: 'Drive through alpine pine forests to Gulmarg (8,690 ft). Board the world famous Gulmarg Gondola cable car up to Kongdoori. Enjoy snow sports or leisurely strolls across snow meadows.', Meals: 'Breakfast, Dinner' },
          { Day: 4, Title: 'Srinagar to Pahalgam (Valley of Shepherds)', Description: 'Journey along the saffron fields of Pampore and willow bat factories to picturesque Pahalgam. Check in to river-side hotel. Afternoon visit to Betaab Valley and Aru Valley.', Meals: 'Breakfast, Dinner' },
          { Day: 5, Title: 'Pahalgam Local Exploration & River Lidder', Description: 'Walk along the gushing Lidder River, visit Baisaran (Mini Switzerland), and immerse in pine forest trails. Free evening for cafe hopping and leisure.', Meals: 'Breakfast, Dinner' },
          { Day: 6, Title: 'Pahalgam to Srinagar Departure', Description: 'Morning breakfast followed by scenic drive back to Srinagar airport for your onward journey with unforgettable memories.', Meals: 'Breakfast' }
        ]
      },
      {
        Package_ID: 'PKG-RAJASTHAN-02',
        Title: 'Royal Rajasthan Heritage: Jaipur, Jodhpur & Udaipur Palaces',
        Destination: 'Rajasthan (Jaipur, Jodhpur, Udaipur)',
        Category: 'Heritage & Culture',
        Duration: '7 Days / 6 Nights',
        Price: 34999,
        Discount_Price: 30999,
        Rating: 4.85,
        Reviews_Count: 96,
        Available_Dates: ['2026-11-15', '2026-11-28', '2026-12-12', '2026-12-25', '2027-01-08'],
        Total_Seats: 25,
        Available_Seats: 12,
        Featured: true,
        Status: 'Published',
        Image_Url: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1000&q=80',
        Gallery: [
          'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1609137144820-7981b2e1bf36?auto=format&fit=crop&w=1000&q=80'
        ],
        Inclusions: [
          '6 Nights accommodation in authentic Heritage Haveli & 4-Star Palatial Hotels',
          'Daily royal buffet breakfast and Rajasthani specialty dinners',
          'Dedicated Chauffeur Driven AC Luxury Vehicle',
          'Monument entry tickets & guided tours for Amber Fort, City Palace, Mehrangarh Fort',
          'Exclusive Sunset Boat Cruise on Lake Pichola, Udaipur',
          'Rajasthani cultural dance and folk music performance night'
        ],
        Exclusions: [
          'Flight / Train tickets to Jaipur and from Udaipur',
          'Lunches & personal shopping',
          'Camera / Video equipment fees at monuments'
        ],
        Itinerary: [
          { Day: 1, Title: 'Arrival in Pink City Jaipur', Description: 'Warm Rajasthani welcome at Jaipur Airport/Station. Check into Heritage Haveli. Evening visit to Birla Temple and Chokhi Dhani for traditional cuisine.', Meals: 'Dinner' },
          { Day: 2, Title: 'Jaipur Fortresses & Palaces', Description: 'Full day exploring Amber Fort with jeep ride, Hawa Mahal, City Palace, and Jantar Mantar observatory.', Meals: 'Breakfast, Dinner' },
          { Day: 3, Title: 'Jaipur to Blue City Jodhpur', Description: 'Drive past Aravalli hills to Jodhpur. Visit the magnificent Umaid Bhawan Palace museum and sunset at Clock Tower bazaar.', Meals: 'Breakfast, Dinner' },
          { Day: 4, Title: 'Mehrangarh Fort & Drive to Udaipur', Description: 'Morning tour of imposing Mehrangarh Fort and Jaswant Thada. Scenic drive to Udaipur with a stop at Ranakpur Jain Temples.', Meals: 'Breakfast, Dinner' },
          { Day: 5, Title: 'City of Lakes - Udaipur Splendour', Description: 'Tour Udaipur City Palace, Jagdish Temple, Saheliyon Ki Bari, and royal vintage car museum. Sunset cruise on Lake Pichola overlooking Jag Mandir.', Meals: 'Breakfast, Dinner' },
          { Day: 6, Title: 'Sajjangarh Monsoon Palace & Artisan Village', Description: 'Ascend to Sajjangarh Monsoon Palace for panoramic Aravalli valley views. Afternoon craft workshops at Shilpgram.', Meals: 'Breakfast, Dinner' },
          { Day: 7, Title: 'Departure from Udaipur', Description: 'Leisure breakfast, souvenir shopping at Bada Bazaar, and transfer to Maharana Pratap Airport.', Meals: 'Breakfast' }
        ]
      },
      {
        Package_ID: 'PKG-KERALA-03',
        Title: 'Kerala Serenade: Munnar Tea Valleys, Thekkady & Alleppey Houseboat',
        Destination: 'Kerala (Cochin, Munnar, Thekkady, Alleppey)',
        Category: 'Backwaters & Wellness',
        Duration: '5 Days / 4 Nights',
        Price: 22400,
        Discount_Price: 19800,
        Rating: 4.92,
        Reviews_Count: 142,
        Available_Dates: ['2026-11-12', '2026-11-24', '2026-12-08', '2026-12-22', '2027-01-14'],
        Total_Seats: 20,
        Available_Seats: 8,
        Featured: true,
        Status: 'Published',
        Image_Url: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1000&q=80',
        Gallery: [
          'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=1000&q=80'
        ],
        Inclusions: [
          '3 Nights 4-star mountain & forest resort + 1 Night Private Luxury AC Alleppey Houseboat',
          'All meals on houseboat (Authentic Kerala Sadhya, fresh fish/karimeen pollichathu)',
          'Daily breakfast & dinner at resorts',
          'Spice plantation walk and tea factory tasting session',
          'Kathakali dance and Kalaripayattu martial art tickets',
          'Private AC vehicle for all transfers and sightseeing'
        ],
        Exclusions: ['Personal Ayurvedic spa treatments (can be booked on spot)', 'Lunches at resorts'],
        Itinerary: [
          { Day: 1, Title: 'Cochin Arrival & Transfer to Misty Munnar', Description: 'Drive past Cheeyappara waterfalls to Munnar tea plantations.', Meals: 'Dinner' },
          { Day: 2, Title: 'Munnar Tea Gardens & Eravikulam National Park', Description: 'Spot Nilgiri Tahr, visit Mattupetty Dam, Echo Point, and Tea Museum.', Meals: 'Breakfast, Dinner' },
          { Day: 3, Title: 'Munnar to Periyar Spice Sanctuary, Thekkady', Description: 'Scenic route to Thekkady. Boat safari on Periyar Lake and spice tour.', Meals: 'Breakfast, Dinner' },
          { Day: 4, Title: 'Board Alleppey Luxury Backwaters Houseboat', Description: 'Cruise endless emerald canals, paddy fields, and coconut groves. Candlelit Kerala dinner on deck.', Meals: 'Breakfast, Lunch, Dinner' },
          { Day: 5, Title: 'Alleppey to Cochin Departure', Description: 'Morning cruise, checkout, Fort Kochi Chinese fishing nets visit, and Cochin airport drop.', Meals: 'Breakfast' }
        ]
      },
      {
        Package_ID: 'PKG-GOA-04',
        Title: 'Goa Coastal Bliss: Heritage Latin Quarter & Private Catamaran',
        Destination: 'Goa (North & South Goa)',
        Category: 'Beach & Leisure',
        Duration: '4 Days / 3 Nights',
        Price: 16800,
        Discount_Price: 14500,
        Rating: 4.78,
        Reviews_Count: 88,
        Available_Dates: ['2026-11-18', '2026-12-02', '2026-12-16', '2026-12-30', '2027-01-18'],
        Total_Seats: 25,
        Available_Seats: 15,
        Featured: false,
        Status: 'Published',
        Image_Url: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1000&q=80',
        Gallery: [
          'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1587922546307-776227941871?auto=format&fit=crop&w=1000&q=80'
        ],
        Inclusions: [
          '3 Nights beachfront 4-star boutique resort with pool',
          'Daily buffet breakfast & 1 Goan barbecue dinner',
          'Private sunset catamaran sailing with refreshments',
          'Guided heritage walk through Fontainhas (Latin Quarter)',
          'Airport pickup and drop in private AC cab'
        ],
        Exclusions: ['Water sports at Baga/Calangute', 'Club entries and beverages'],
        Itinerary: [
          { Day: 1, Title: 'Arrival in North Goa & Beachside Relaxation', Description: 'Transfer to beachfront resort. Relax by the pool and enjoy sunset at Anjuna.', Meals: 'Dinner' },
          { Day: 2, Title: 'Old Goa Churches & Fontainhas Heritage Walk', Description: 'Basilica of Bom Jesus, Se Cathedral, colorful Portuguese lanes of Panjim.', Meals: 'Breakfast' },
          { Day: 3, Title: 'Private Catamaran Sailing & Sunset Views', Description: 'Sailing along Mandovi river into Arabian sea, dolphin spotting, barbecue dinner.', Meals: 'Breakfast, Dinner' },
          { Day: 4, Title: 'Souvenir Markets & Departure', Description: 'Visit Mapusa/Calangute flea markets and airport transfer.', Meals: 'Breakfast' }
        ]
      },
      {
        Package_ID: 'PKG-LADAKH-05',
        Title: 'Ladakh High Pass Odyssey: Leh, Nubra Valley & Pangong Tso',
        Destination: 'Ladakh (Leh, Khardung La, Nubra, Pangong)',
        Category: 'Adventure & Mountains',
        Duration: '8 Days / 7 Nights',
        Price: 42000,
        Discount_Price: 38500,
        Rating: 4.96,
        Reviews_Count: 164,
        Available_Dates: ['2026-11-05', '2026-11-18', '2026-12-01', '2027-04-15'],
        Total_Seats: 18,
        Available_Seats: 6,
        Featured: true,
        Status: 'Published',
        Image_Url: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1000&q=80',
        Gallery: [
          'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1506197603052-3cc9c3a201bd?auto=format&fit=crop&w=1000&q=80'
        ],
        Inclusions: [
          '7 Nights stay (Deluxe Leh hotel + Luxury Swiss tents at Nubra and Pangong)',
          'All inner line permits and wildlife fees',
          'Daily oxygen cylinder support in vehicle for acclimatization',
          'Breakfast & Dinner every day',
          'Customized 4x4 Mahindra Scorpio/Innova vehicle',
          'Experienced high-altitude Ladakh guide'
        ],
        Exclusions: ['Camel rides at Hunder sand dunes', 'Personal gear & thermals'],
        Itinerary: [
          { Day: 1, Title: 'Leh Arrival & Mandatory Acclimatization', Description: 'Transfer to hotel. Rest, hydration, and gentle evening walk in Leh market.', Meals: 'Dinner' },
          { Day: 2, Title: 'Sham Valley: Hall of Fame, Magnetic Hill & Sangam', Description: 'Confluence of Indus and Zanskar rivers, Gurudwara Pathar Sahib.', Meals: 'Breakfast, Dinner' },
          { Day: 3, Title: 'Leh to Nubra Valley via Khardung La (17,582 ft)', Description: 'Conquer the world’s highest motorable pass. Check in to luxury Nubra tents.', Meals: 'Breakfast, Dinner' },
          { Day: 4, Title: 'Diskit Monastery & Hunder Sand Dunes', Description: 'Giant Maitreya Buddha statue and double-humped Bactrian camel safaris.', Meals: 'Breakfast, Dinner' },
          { Day: 5, Title: 'Nubra to Pangong Tso via Shyok River route', Description: 'Arrive at the mindblowing turquoise blue Pangong Tso (14,270 ft). Stargazing night.', Meals: 'Breakfast, Dinner' },
          { Day: 6, Title: 'Pangong Tso Sunrise & Return to Leh via Chang La', Description: 'Mesmerizing sunrise colors over Tibetan border lake, cross Chang La.', Meals: 'Breakfast, Dinner' },
          { Day: 7, Title: 'Thiksey & Shey Monasteries Tour', Description: 'Mini Potala Palace of Ladakh and Sindhu Ghat exploration.', Meals: 'Breakfast, Dinner' },
          { Day: 8, Title: 'Leh Airport Departure', Description: 'Fly out over snow-capped Himalayan ranges.', Meals: 'Breakfast' }
        ]
      },
      {
        Package_ID: 'PKG-ANDAMAN-06',
        Title: 'Andaman Coral Odyssey: Port Blair & Havelock Radhanagar Beach',
        Destination: 'Andaman & Nicobar Islands (Port Blair, Havelock, Neil)',
        Category: 'Island & Marine',
        Duration: '6 Days / 5 Nights',
        Price: 38500,
        Discount_Price: 34200,
        Rating: 4.88,
        Reviews_Count: 110,
        Available_Dates: ['2026-11-14', '2026-11-26', '2026-12-10', '2026-12-24', '2027-01-15'],
        Total_Seats: 22,
        Available_Seats: 11,
        Featured: false,
        Status: 'Published',
        Image_Url: 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=1000&q=80',
        Gallery: [
          'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1000&q=80'
        ],
        Inclusions: [
          '5 Nights accommodation in 4-Star island resorts & beach cottages',
          'Premium Makruzz / Nautika High-Speed Cruise tickets',
          'Daily breakfast and dinner',
          'Cellular Jail Light & Sound show entry',
          'Snorkeling gear & session at Elephant Beach',
          'All port transfers in private AC cab'
        ],
        Exclusions: ['Scuba diving (available as add-on for ₹3,500)', 'Lunches'],
        Itinerary: [
          { Day: 1, Title: 'Port Blair Arrival & Cellular Jail Light & Sound', Description: 'Freedom struggle memorial and historical sound & light show.', Meals: 'Dinner' },
          { Day: 2, Title: 'High Speed Catamaran to Havelock Island', Description: 'Cruise across blue waters to Havelock. Evening at world famous Radhanagar Beach #7.', Meals: 'Breakfast, Dinner' },
          { Day: 3, Title: 'Elephant Beach Snorkeling & Coral Reef Exploration', Description: 'Speedboat to Elephant Beach, water activities and vibrant corals.', Meals: 'Breakfast, Dinner' },
          { Day: 4, Title: 'Havelock to Neil Island (Shaheed Dweep)', Description: 'Ferry to Neil Island, Bharatpur Beach and Natural Rock Bridge.', Meals: 'Breakfast, Dinner' },
          { Day: 5, Title: 'Return to Port Blair & Chidiya Tapu Sunset', Description: 'Scenic return cruise to Port Blair and sunset birdwatching at Chidiya Tapu.', Meals: 'Breakfast, Dinner' },
          { Day: 6, Title: 'Port Blair Airport Departure', Description: 'Checkout and transfer to Veer Savarkar Airport.', Meals: 'Breakfast' }
        ]
      },
      {
        Package_ID: 'PKG-VARANASI-07',
        Title: 'Varanasi & Ayodhya Spiritual Heritage: Ganga Aarti & Ancient Ghats',
        Destination: 'Uttar Pradesh (Varanasi, Sarnath, Ayodhya)',
        Category: 'Spiritual & Pilgrimage',
        Duration: '4 Days / 3 Nights',
        Price: 14500,
        Discount_Price: 12999,
        Rating: 4.82,
        Reviews_Count: 75,
        Available_Dates: ['2026-11-08', '2026-11-22', '2026-12-06', '2026-12-18', '2027-01-05'],
        Total_Seats: 30,
        Available_Seats: 21,
        Featured: false,
        Status: 'Published',
        Image_Url: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1000&q=80',
        Gallery: [
          'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1000&q=80'
        ],
        Inclusions: [
          '3 Nights in deluxe riverside boutique hotel',
          'Exclusive private morning & evening bajra boat rides on the Ganges',
          'VIP Darshan at Kashi Vishwanath Corridor & Ram Mandir Ayodhya',
          'Daily vegetarian Satvik breakfast and traditional dinners',
          'Private AC vehicle for Ayodhya & Sarnath day excursions'
        ],
        Exclusions: ['Personal donations and pooja offerings', 'Rail/Flight fare'],
        Itinerary: [
          { Day: 1, Title: 'Varanasi Arrival & Grand Evening Ganga Aarti', Description: 'Boat vantage point at Dashashwamedh Ghat for the divine Aarti.', Meals: 'Dinner' },
          { Day: 2, Title: 'Dawn Boat Ride, Kashi Vishwanath & Sarnath', Description: 'Subah-e-Banaras sunrise, golden temple darshan, and Buddha stupa at Sarnath.', Meals: 'Breakfast, Dinner' },
          { Day: 3, Title: 'Day Excursion to Ayodhya Ram Janmabhoomi', Description: 'Drive to sacred Ayodhya, visit Ram Mandir, Hanuman Garhi, and Sarayu River ghats.', Meals: 'Breakfast, Dinner' },
          { Day: 4, Title: 'Varanasi Silk Weavers & Departure', Description: 'Discover authentic Banarasi silk weaving workshops and airport transfer.', Meals: 'Breakfast' }
        ]
      },
      {
        Package_ID: 'PKG-SIKKIM-08',
        Title: 'Sikkim & Darjeeling Himalayan Vista: Gangtok, Pelling & Tiger Hill',
        Destination: 'East Himalayas (Gangtok, Tsomgo Lake, Pelling, Darjeeling)',
        Category: 'Mountains & Culture',
        Duration: '6 Days / 5 Nights',
        Price: 26000,
        Discount_Price: 23500,
        Rating: 4.89,
        Reviews_Count: 114,
        Available_Dates: ['2026-11-16', '2026-12-04', '2026-12-18', '2027-01-08', '2027-01-22'],
        Total_Seats: 24,
        Available_Seats: 14,
        Featured: true,
        Status: 'Published',
        Image_Url: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1000&q=80',
        Gallery: [
          'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1000&q=80'
        ],
        Inclusions: [
          '5 Nights accommodation in deluxe mountain-view hotels',
          'Tsomgo Lake & Baba Mandir permit & excursion',
          'Tiger Hill early morning Kanchenjunga sunrise tour',
          'Darjeeling Toy Train joyride ticket (UNESCO World Heritage)',
          'Daily buffet breakfast and dinner',
          'Private AC Innova Crysta throughout'
        ],
        Exclusions: ['Nathu La pass permit fee', 'Personal purchases'],
        Itinerary: [
          { Day: 1, Title: 'Bagdogra/NJP to Gangtok Drive', Description: 'Scenic journey along the Teesta River to the capital of Sikkim.', Meals: 'Dinner' },
          { Day: 2, Title: 'Tsomgo Glacial Lake & Baba Mandir', Description: 'High altitude glacial lake at 12,400 ft surrounded by snow peaks.', Meals: 'Breakfast, Dinner' },
          { Day: 3, Title: 'Gangtok Sightseeing & Scenic Transfer to Pelling', Description: 'Rumtek Monastery, Enchey, and drive to Pelling facing Mt Kanchenjunga.', Meals: 'Breakfast, Dinner' },
          { Day: 4, Title: 'Pelling Skywalk, Rabdentse Ruins & Darjeeling', Description: 'Walk on India’s first glass skywalk, historical palace ruins, drive to Queen of Hills.', Meals: 'Breakfast, Dinner' },
          { Day: 5, Title: 'Tiger Hill Sunrise, Batasia Loop & Himalayan Zoo', Description: 'Sun hitting snow-clad Kanchenjunga, Red Panda sanctuary, Happy Valley Tea Estate.', Meals: 'Breakfast, Dinner' },
          { Day: 6, Title: 'Darjeeling to Bagdogra / NJP Departure', Description: 'Toy Train photo stop and transfer to Bagdogra Airport.', Meals: 'Breakfast' }
        ]
      }
    ];
    writeStore('packages.json', packages);
  }

  // 3. Hotel Database
  if (!fs.existsSync(path.join(DATA_DIR, 'hotels.json'))) {
    const hotels = [
      {
        Hotel_ID: 'HTL-SRINAGAR-01',
        Name: 'The Grand Palace Resort & Houseboats',
        Destination: 'Srinagar, Kashmir',
        Star_Rating: 5,
        Room_Types: [
          { Type: 'Deluxe Heritage Room', Rate: 4500, Available_Rooms: 12 },
          { Type: 'Royal Dal-View Suite', Rate: 7500, Available_Rooms: 6 },
          { Type: 'Luxury Houseboat Cedar Suite', Rate: 6000, Available_Rooms: 4 }
        ],
        Address: 'Boulevard Road, Dal Lake, Srinagar, J&K',
        Contact: '+91 194 2501000',
        Amenities: ['Lake View', 'Heated Rooms', 'Houseboat Dining', 'Free High-speed Wi-Fi', 'Spa'],
        Image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80'
      },
      {
        Hotel_ID: 'HTL-JAIPUR-02',
        Name: 'Heritage Haveli & Palatial Suites',
        Destination: 'Jaipur, Rajasthan',
        Star_Rating: 5,
        Room_Types: [
          { Type: 'Maharaja Heritage Room', Rate: 4800, Available_Rooms: 15 },
          { Type: 'Royal Courtyard Suite', Rate: 8200, Available_Rooms: 8 }
        ],
        Address: 'Amer Road, Pink City, Jaipur, Rajasthan',
        Contact: '+91 141 2672000',
        Amenities: ['Swimming Pool', 'Rooftop Fort View', 'Folk Dance Stage', 'Ayurveda Spa'],
        Image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80'
      },
      {
        Hotel_ID: 'HTL-KERALA-03',
        Name: 'Spice Village & Lake Canopy Resort',
        Destination: 'Munnar & Alleppey, Kerala',
        Star_Rating: 4,
        Room_Types: [
          { Type: 'Garden Cottage', Rate: 3800, Available_Rooms: 10 },
          { Type: 'Private AC Houseboat Cabin', Rate: 6500, Available_Rooms: 5 }
        ],
        Address: 'Punnamada, Alleppey Backwaters, Kerala',
        Contact: '+91 477 2243000',
        Amenities: ['Houseboat Jetty', 'Ayurvedic Wellness Spa', 'Backwater View Dining', 'Eco Certified'],
        Image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80'
      },
      {
        Hotel_ID: 'HTL-LADAKH-04',
        Name: 'The Grand Dragon Himalayan Resort',
        Destination: 'Leh & Nubra, Ladakh',
        Star_Rating: 4,
        Room_Types: [
          { Type: 'Himalayan View Deluxe', Rate: 5200, Available_Rooms: 8 },
          { Type: 'Nubra Valley Luxury Glamping Tent', Rate: 6800, Available_Rooms: 6 }
        ],
        Address: 'Old Road Sheynam, Leh, Ladakh',
        Contact: '+91 1982 255266',
        Amenities: ['Oxygen Enrichment on Request', 'Underfloor Heating', 'Solar Powered', 'Mountain Terrace'],
        Image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=600&q=80'
      }
    ];
    writeStore('hotels.json', hotels);
  }

  // 4. Transport Database
  if (!fs.existsSync(path.join(DATA_DIR, 'transports.json'))) {
    const transports = [
      {
        Transport_ID: 'TR-101',
        Type: 'Luxury AC SUV (Toyota Innova Crysta)',
        Vehicle_Number: 'WB-06-AZ-9988',
        Capacity: 6,
        Origin: 'Srinagar Airport / City Hub',
        Destination: 'Gulmarg - Pahalgam Circuit',
        Rate_Per_Day: 3500,
        Assigned_Driver_ID: 'STF-DR-201',
        Driver_Name: 'Vikram Singh',
        Driver_Phone: '+91 98450 67890',
        Availability: 'Available',
        Status: 'Active'
      },
      {
        Transport_ID: 'TR-102',
        Type: 'Volvo 9600 Multi-Axle AC Executive Coach',
        Vehicle_Number: 'DL-01-EA-5544',
        Capacity: 35,
        Origin: 'Delhi NCR Hub',
        Destination: 'Jaipur - Agra Heritage Circuit',
        Rate_Per_Day: 14000,
        Assigned_Driver_ID: 'STF-DR-202',
        Driver_Name: 'Mohan Lal',
        Driver_Phone: '+91 98711 00223',
        Availability: 'Available',
        Status: 'Active'
      },
      {
        Transport_ID: 'TR-103',
        Type: 'Private AC Cruiser (Tempo Traveller Premium 17-Seater)',
        Vehicle_Number: 'KL-04-CB-1234',
        Capacity: 17,
        Origin: 'Cochin International Airport',
        Destination: 'Munnar - Thekkady - Alleppey',
        Rate_Per_Day: 6000,
        Assigned_Driver_ID: 'STF-DR-203',
        Driver_Name: 'Joseph Mathew',
        Driver_Phone: '+91 98470 33445',
        Availability: 'Available',
        Status: 'Active'
      },
      {
        Transport_ID: 'TR-104',
        Type: 'High Altitude 4x4 Expedition Cruiser (Mahindra Scorpio-N)',
        Vehicle_Number: 'LA-02-B-7711',
        Capacity: 5,
        Origin: 'Leh Kushok Bakula Rimpochee Airport',
        Destination: 'Khardung La - Nubra - Pangong Lake',
        Rate_Per_Day: 5000,
        Assigned_Driver_ID: 'STF-DR-204',
        Driver_Name: 'Tenzing Norbu',
        Driver_Phone: '+91 98160 55667',
        Availability: 'Available',
        Status: 'Active'
      }
    ];
    writeStore('transports.json', transports);
  }

  // 5. Staff Database (Guides & Drivers)
  if (!fs.existsSync(path.join(DATA_DIR, 'staff.json'))) {
    const staff = [
      {
        Staff_ID: 'STF-GD-101',
        User_ID: 'USR-GUIDE-01',
        Name: 'Rahul Verma',
        Role: 'guide',
        Languages: ['English', 'Hindi', 'Bengali', 'French'],
        Specialization: 'Himalayan Heritage, Botanical Trails & Photography',
        Rating: 4.95,
        Experience_Years: 8,
        Phone: '+91 98111 22334',
        Availability: 'Available',
        Assigned_Tours: ['BKG-2026-9001']
      },
      {
        Staff_ID: 'STF-GD-102',
        User_ID: null,
        Name: 'Ananya Sen',
        Role: 'guide',
        Languages: ['English', 'Bengali', 'German'],
        Specialization: 'Rajasthani Forts, Architecture & Royal Folklore',
        Rating: 4.9,
        Experience_Years: 6,
        Phone: '+91 98222 33445',
        Availability: 'Available',
        Assigned_Tours: []
      },
      {
        Staff_ID: 'STF-DR-201',
        User_ID: 'USR-DRIVER-01',
        Name: 'Vikram Singh',
        Role: 'driver',
        License_No: 'DL-IND-WB-2021-99881',
        Vehicle_ID: 'TR-101',
        Vehicle_Name: 'Toyota Innova Crysta AC (WB-06-AZ-9988)',
        Rating: 4.9,
        Phone: '+91 98450 67890',
        Availability: 'Available',
        Assigned_Trips: [
          { Trip_ID: 'TRIP-9001', Booking_ID: 'BKG-2026-9001', Destination: 'Kashmir Valley Circuit', Status: 'Scheduled', Travel_Date: '2026-11-10' }
        ]
      },
      {
        Staff_ID: 'STF-DR-202',
        User_ID: null,
        Name: 'Mohan Lal',
        Role: 'driver',
        License_No: 'DL-IND-RJ-2019-44552',
        Vehicle_ID: 'TR-102',
        Vehicle_Name: 'Volvo 9600 AC Executive Coach (DL-01-EA-5544)',
        Rating: 4.8,
        Phone: '+91 98711 00223',
        Availability: 'Available',
        Assigned_Trips: []
      }
    ];
    writeStore('staff.json', staff);
  }

  // 6. Coupons
  if (!fs.existsSync(path.join(DATA_DIR, 'coupons.json'))) {
    const coupons = [
      {
        Code: 'WELCOME10',
        Discount_Type: 'percentage',
        Value: 10,
        Max_Discount: 3000,
        Min_Amount: 10000,
        Description: '10% instant discount up to ₹3,000 on your first booking'
      },
      {
        Code: 'ADITYA2026',
        Discount_Type: 'flat',
        Value: 2000,
        Max_Discount: 2000,
        Min_Amount: 15000,
        Description: 'Special ₹2,000 festive waiver for Techno Main Salt Lake TTMS project!'
      },
      {
        Code: 'SUMMER500',
        Discount_Type: 'flat',
        Value: 500,
        Max_Discount: 500,
        Min_Amount: 5000,
        Description: 'Flat ₹500 off on all tours'
      }
    ];
    writeStore('coupons.json', coupons);
  }

  // 7. Seed Initial Booking, Payment & E-Ticket
  if (!fs.existsSync(path.join(DATA_DIR, 'bookings.json'))) {
    const seedBooking = {
      Booking_ID: 'BKG-2026-9001',
      Customer_ID: 'USR-CUST-01',
      Customer_Name: 'Aditya Bothra',
      Customer_Email: 'customer@ttms.com',
      Customer_Phone: '+91 98305 24034',
      Package_ID: 'PKG-KASHMIR-01',
      Package_Title: 'Kashmir: Paradise on Earth - Srinagar, Gulmarg & Pahalgam',
      Travel_Dates: {
        Start_Date: '2026-11-10',
        End_Date: '2026-11-15',
        Duration: '6 Days / 5 Nights'
      },
      Travelers: [
        { Name: 'Aditya Bothra', Age: 21, Gender: 'Male', ID_Proof: 'AADHAAR-8921-4451-9012', Seat_No: '1A' },
        { Name: 'Rohan Sen', Age: 22, Gender: 'Male', ID_Proof: 'AADHAAR-4412-8812-3312', Seat_No: '1B' }
      ],
      Hotel_Reservation: {
        Reservation_ID: 'RES-HTL-8801',
        Hotel_ID: 'HTL-SRINAGAR-01',
        Hotel_Name: 'The Grand Palace Resort & Houseboats',
        Room_Type: 'Royal Dal-View Suite',
        Check_In: '2026-11-10',
        Check_Out: '2026-11-15',
        Voucher_Code: 'VCH-HTL-9001',
        Status: 'Confirmed'
      },
      Transport_Reservation: {
        Reservation_ID: 'RES-TR-7701',
        Transport_ID: 'TR-101',
        Vehicle_Name: 'Luxury AC SUV (Toyota Innova Crysta)',
        Vehicle_Number: 'WB-06-AZ-9988',
        Driver_ID: 'STF-DR-201',
        Driver_Name: 'Vikram Singh',
        Driver_Phone: '+91 98450 67890',
        Status: 'Assigned'
      },
      Guide_Assignment: {
        Staff_ID: 'STF-GD-101',
        Guide_Name: 'Rahul Verma',
        Guide_Phone: '+91 98111 22334',
        Languages: 'English, Hindi, Bengali',
        Status: 'Assigned'
      },
      Pricing: {
        Base_Fare_Per_Person: 24999,
        Travelers_Count: 2,
        Subtotal: 49998,
        Discount_Code: 'ADITYA2026',
        Discount_Amount: 2000,
        Taxable_Amount: 47998,
        GST_Tax_5_Percent: 2399.9,
        Total_Amount: 50397.9,
        Currency: 'INR'
      },
      Payment_ID: 'PAY-TXN-1001',
      Payment_Status: 'Completed',
      Status: 'Confirmed', // Confirmed, Pending, Cancelled, Completed
      Created_At: '2026-10-25T14:30:00.000Z',
      E_Ticket: {
        Ticket_ID: 'TCK-2026-9001',
        Issued_At: '2026-10-25T14:32:00.000Z',
        QR_Code_Data: 'TTMS-TICKET-BKG-2026-9001-CUSTOMER-ADITYA-BOTHRA-KASHMIR',
        Gate_Reporting: 'Srinagar Terminal 1 - 09:00 AM',
        Emergency_Contact: '+91 98300 11223 (24/7 TTMS Care)'
      }
    };
    writeStore('bookings.json', [seedBooking]);

    const seedPayment = {
      Payment_ID: 'PAY-TXN-1001',
      Booking_ID: 'BKG-2026-9001',
      Customer_ID: 'USR-CUST-01',
      Amount: 50397.9,
      Subtotal: 49998,
      Discount: 2000,
      Tax: 2399.9,
      Coupon_Code: 'ADITYA2026',
      Method: 'UPI / Online Card Transfer',
      Status: 'Success',
      Transaction_Ref: 'UPI-REF-2026-981248-HDFC',
      Invoice_Number: 'INV-TTMS-2026-001',
      Receipt_Date: '2026-10-25T14:31:45.000Z',
      Refund_Details: null
    };
    writeStore('payments.json', [seedPayment]);
  }

  // 8. Notifications Log
  if (!fs.existsSync(path.join(DATA_DIR, 'notifications.json'))) {
    const notifications = [
      {
        Notification_ID: 'NOTIF-01',
        User_ID: 'USR-CUST-01',
        Role: 'customer',
        Title: 'Booking & E-Ticket Confirmed!',
        Message: 'Your booking BKG-2026-9001 for "Kashmir: Paradise on Earth" is confirmed. Your E-Ticket and Hotel Voucher are ready to print.',
        Type: 'booking_confirmation',
        Read: false,
        Timestamp: '2026-10-25T14:32:05.000Z',
        Delivery_Channels: ['in-app', 'email', 'sms']
      },
      {
        Notification_ID: 'NOTIF-02',
        User_ID: 'USR-CUST-01',
        Role: 'customer',
        Title: 'Payment Receipt Generated',
        Message: 'Payment of ₹50,397.90 for Invoice INV-TTMS-2026-001 has been credited via UPI reference UPI-REF-2026-981248-HDFC.',
        Type: 'payment_success',
        Read: true,
        Timestamp: '2026-10-25T14:31:50.000Z',
        Delivery_Channels: ['in-app', 'email']
      },
      {
        Notification_ID: 'NOTIF-03',
        User_ID: 'USR-GUIDE-01',
        Role: 'guide',
        Title: 'New Tour Assignment: Kashmir Valley',
        Message: 'You have been assigned as lead tour guide for Kashmir Paradise departing on 2026-11-10 (Booking BKG-2026-9001).',
        Type: 'tour_assignment',
        Read: false,
        Timestamp: '2026-10-25T14:33:00.000Z',
        Delivery_Channels: ['in-app', 'sms']
      },
      {
        Notification_ID: 'NOTIF-04',
        User_ID: 'USR-DRIVER-01',
        Role: 'driver',
        Title: 'Trip Route Scheduled: Srinagar Circuit',
        Message: 'You are assigned to vehicle WB-06-AZ-9988 for tourist group Aditya Bothra on 2026-11-10.',
        Type: 'trip_assignment',
        Read: false,
        Timestamp: '2026-10-25T14:33:10.000Z',
        Delivery_Channels: ['in-app', 'sms']
      }
    ];
    writeStore('notifications.json', notifications);
  }

  // 9. Audit Logs (D6 in Data Dictionary)
  if (!fs.existsSync(path.join(DATA_DIR, 'audit_logs.json'))) {
    const auditLogs = [
      {
        Entry_ID: 'AUD-001',
        Type: 'System Boot & Init',
        User_ID: 'USR-ADMIN-01',
        Recipient: 'System Core',
        Timestamp: '2026-10-25T12:00:00.000Z',
        Action: 'DATABASE_INITIALIZATION',
        Details: 'TTMS initialized with D1-D6 Data Dictionary tables per specification.',
        IP: '127.0.0.1'
      },
      {
        Entry_ID: 'AUD-002',
        Type: 'User Authentication',
        User_ID: 'USR-CUST-01',
        Recipient: 'Customer Portal',
        Timestamp: '2026-10-25T14:20:10.000Z',
        Action: 'LOGIN_SUCCESS',
        Details: 'User Aditya Bothra authenticated successfully with role [customer].',
        IP: '192.168.1.45'
      },
      {
        Entry_ID: 'AUD-003',
        Type: 'Booking & Reservation',
        User_ID: 'USR-CUST-01',
        Recipient: 'Booking Engine D3',
        Timestamp: '2026-10-25T14:32:00.000Z',
        Action: 'CREATE_BOOKING',
        Details: 'Booking BKG-2026-9001 confirmed for PKG-KASHMIR-01. 2 seats allocated.',
        IP: '192.168.1.45'
      },
      {
        Entry_ID: 'AUD-004',
        Type: 'Billing & Payment',
        User_ID: 'USR-CUST-01',
        Recipient: 'Payment Gateway D5',
        Timestamp: '2026-10-25T14:31:45.000Z',
        Action: 'PAYMENT_CAPTURE',
        Details: 'Payment PAY-TXN-1001 for ₹50,397.90 verified and settled.',
        IP: '192.168.1.45'
      }
    ];
    writeStore('audit_logs.json', auditLogs);
  }
}

// Log an audit event (Process 0.6 / Data Store D6)
function logAudit(type, userId, recipient, action, details, ip = '127.0.0.1') {
  const logs = readStore('audit_logs.json');
  const entry = {
    Entry_ID: `AUD-${Date.now().toString().slice(-6)}`,
    Type: type,
    User_ID: userId || 'ANONYMOUS',
    Recipient: recipient || 'System',
    Timestamp: new Date().toISOString(),
    Action: action,
    Details: details,
    IP: ip
  };
  logs.unshift(entry);
  // keep max 500 logs
  writeStore('audit_logs.json', logs.slice(0, 500));
  return entry;
}

// Add a notification (Process 0.6 / Process 0.9)
function addNotification(userId, role, title, message, type = 'system_alert', channels = ['in-app', 'sms', 'email']) {
  const notifs = readStore('notifications.json');
  const notif = {
    Notification_ID: `NOTIF-${uuidv4().slice(0, 8).toUpperCase()}`,
    User_ID: userId,
    Role: role,
    Title: title,
    Message: message,
    Type: type,
    Read: false,
    Timestamp: new Date().toISOString(),
    Delivery_Channels: channels
  };
  notifs.unshift(notif);
  writeStore('notifications.json', notifs);
  return notif;
}

// Export database operations
module.exports = {
  initializeDatabase,
  readStore,
  writeStore,
  logAudit,
  addNotification
};
