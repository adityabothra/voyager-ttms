import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  BarChart3, Package, Users, Hotel, Truck, ShieldCheck, 
  FileText, Plus, Trash2, Edit2, Check, X, RefreshCw, 
  TrendingUp, Download, Eye, Sparkles 
} from 'lucide-react';

export default function AdminDashboard({ onViewTicket, onViewInvoice }) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('analytics'); // analytics | packages | bookings | inventory | staff | audit
  
  const [analytics, setAnalytics] = useState(null);
  const [packages, setPackages] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [transports, setTransports] = useState([]);
  const [staff, setStaff] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  // New Package Modal State
  const [isNewPkgModalOpen, setIsNewPkgModalOpen] = useState(false);
  const [newPkgTitle, setNewPkgTitle] = useState('');
  const [newPkgDest, setNewPkgDest] = useState('');
  const [newPkgCategory, setNewPkgCategory] = useState('Hill Station & Nature');
  const [newPkgDuration, setNewPkgDuration] = useState('5 Days / 4 Nights');
  const [newPkgPrice, setNewPkgPrice] = useState(25000);
  const [newPkgSeats, setNewPkgSeats] = useState(20);
  const [newPkgImg, setNewPkgImg] = useState('');

  // Fetch all management data
  const loadData = async () => {
    setLoading(true);
    try {
      const [anRes, pkRes, bkRes, htRes, trRes, stRes, auRes] = await Promise.all([
        fetch('/api/reports/analytics').then(r => r.json()),
        fetch('/api/packages?all=true').then(r => r.json()),
        fetch('/api/bookings').then(r => r.json()),
        fetch('/api/inventory/hotels').then(r => r.json()),
        fetch('/api/inventory/transports').then(r => r.json()),
        fetch('/api/staff').then(r => r.json()),
        fetch('/api/reports/audit-logs').then(r => r.json())
      ]);

      setAnalytics(anRes);
      setPackages(pkRes.packages || []);
      setBookings(bkRes.bookings || []);
      setHotels(htRes || []);
      setTransports(trRes || []);
      setStaff(stRes || []);
      setAuditLogs(auRes.logs || []);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Create Package
  const handleCreatePackage = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        Title: newPkgTitle,
        Destination: newPkgDest,
        Category: newPkgCategory,
        Duration: newPkgDuration,
        Price: Number(newPkgPrice),
        Discount_Price: Number(newPkgPrice),
        Total_Seats: Number(newPkgSeats),
        Image_Url: newPkgImg || 'https://images.unsplash.com/photo-1506461883276-594a12b11cf3?auto=format&fit=crop&w=1000&q=80',
        Available_Dates: ['2026-11-20', '2026-12-05', '2026-12-25'],
        Inclusions: ['Deluxe Accommodation', 'Daily Breakfast & Dinner', 'Private Sightseeing Transfers'],
        Exclusions: ['Personal shopping', 'Airfare']
      };

      const res = await fetch('/api/packages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setIsNewPkgModalOpen(false);
        setNewPkgTitle('');
        setNewPkgDest('');
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Package
  const handleDeletePackage = async (id) => {
    if (!confirm('Are you sure you want to remove this package?')) return;
    try {
      await fetch(`/api/packages/${id}`, { method: 'DELETE' });
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  // Toggle publish
  const togglePublish = async (pkg) => {
    const newStatus = pkg.Status === 'Published' ? 'Draft' : 'Published';
    try {
      await fetch(`/api/packages/${pkg.Package_ID}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ Status: newStatus })
      });
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  // Export Analytics to CSV
  const handleExportCSV = () => {
    if (!analytics?.packagePerformance) return;
    const headers = ['Package ID,Title,Destination,Category,Price,Total Seats,Available Seats,Occupancy %,Revenue'];
    const rows = analytics.packagePerformance.map(p =>
      `"${p.packageId}","${p.title}","${p.destination}","${p.category}",${p.price},${p.totalSeats},${p.availableSeats},${p.occupancyRate}%,${p.totalRevenue}`
    );
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'TTMS_Performance_Report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-16">
      
      {/* Top Banner */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs text-amber-300 font-semibold">Enterprise Operations Center</span>
          </div>
          <h1 className="text-2xl font-black">
            Voyager TTMS Executive Console
          </h1>
          <p className="text-xs text-slate-300 mt-0.5">
            Logged in as <strong className="text-white">{user?.Profile_Details?.Name || user?.Username}</strong> ({user?.Role.toUpperCase()})
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl transition text-xs flex items-center gap-1.5"
            title="Refresh Live Metrics"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Sync</span>
          </button>

          <button
            onClick={() => setIsNewPkgModalOpen(true)}
            className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow"
          >
            <Plus className="w-4 h-4" />
            <span>Create Tour Package</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      {analytics && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Bookings</div>
            <div className="text-2xl font-black text-slate-900 mt-1">{analytics.kpis.totalBookings}</div>
            <div className="text-[11px] text-emerald-600 font-semibold mt-1">
              {analytics.kpis.confirmedBookings} Confirmed • {analytics.kpis.cancelledBookings} Cancelled
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Revenue</div>
            <div className="text-2xl font-black text-slate-900 mt-1">₹{analytics.kpis.totalRevenue.toLocaleString()}</div>
            <div className="text-[11px] text-slate-500 font-semibold mt-1">
              Net Settled: ₹{analytics.kpis.netRevenue.toLocaleString()}
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Occupancy Rate</div>
            <div className="text-2xl font-black text-brand-600 mt-1">{analytics.kpis.overallOccupancyRate}%</div>
            <div className="text-[11px] text-slate-500 font-semibold mt-1">
              Across all live package seat allocations
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Active Passengers</div>
            <div className="text-2xl font-black text-slate-900 mt-1">{analytics.kpis.totalTravelers}</div>
            <div className="text-[11px] text-slate-500 font-semibold mt-1">
              Confirmed tour travelers
            </div>
          </div>
        </div>
      )}

      {/* Nav Tabs */}
      <div className="flex border-b border-slate-200 bg-white rounded-xl p-1 gap-1 overflow-x-auto shadow-sm text-xs font-bold">
        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2.5 rounded-lg transition whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'analytics' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <BarChart3 className="w-4 h-4" /> Reports & Analytics
        </button>

        <button
          onClick={() => setActiveTab('packages')}
          className={`px-4 py-2.5 rounded-lg transition whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'packages' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Package className="w-4 h-4" /> Tour Packages
        </button>

        <button
          onClick={() => setActiveTab('bookings')}
          className={`px-4 py-2.5 rounded-lg transition whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'bookings' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FileText className="w-4 h-4" /> Bookings
        </button>

        <button
          onClick={() => setActiveTab('inventory')}
          className={`px-4 py-2.5 rounded-lg transition whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'inventory' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Hotel className="w-4 h-4" /> Hotels & Fleet
        </button>

        <button
          onClick={() => setActiveTab('staff')}
          className={`px-4 py-2.5 rounded-lg transition whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'staff' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Users className="w-4 h-4" /> Staff & Guides
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`px-4 py-2.5 rounded-lg transition whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'audit' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ShieldCheck className="w-4 h-4" /> Activity Logs
        </button>
      </div>

      {/* TAB CONTENT: ANALYTICS */}
      {activeTab === 'analytics' && analytics && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">Package Performance Leaderboard</h3>
            <button
              onClick={handleExportCSV}
              className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-700 font-semibold uppercase">
                <tr>
                  <th className="p-3">Tour Package</th>
                  <th className="p-3">Destination</th>
                  <th className="p-3">Category</th>
                  <th className="p-3 text-center">Occupancy</th>
                  <th className="p-3 text-center">Passengers</th>
                  <th className="p-3 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {analytics.packagePerformance?.map((p) => (
                  <tr key={p.packageId} className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-slate-900">{p.title}</td>
                    <td className="p-3 text-slate-600">{p.destination}</td>
                    <td className="p-3">
                      <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[11px]">
                        {p.category}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <div className="inline-flex items-center gap-1.5">
                        <div className="w-16 bg-slate-200 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-brand-600 h-full rounded-full"
                            style={{ width: `${p.occupancyRate}%` }}
                          />
                        </div>
                        <span className="font-mono font-bold text-[11px]">{p.occupancyRate}%</span>
                      </div>
                    </td>
                    <td className="p-3 text-center font-bold text-slate-800">{p.passengers}</td>
                    <td className="p-3 text-right font-extrabold text-slate-900">
                      ₹{p.totalRevenue.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT: PACKAGE CATALOG */}
      {activeTab === 'packages' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">
              Tour Package Catalog
            </h3>
            <span className="text-xs text-slate-500 font-mono">{packages.length} Packages</span>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-700 font-semibold uppercase">
                <tr>
                  <th className="p-3">ID / Title</th>
                  <th className="p-3">Destination</th>
                  <th className="p-3">Price</th>
                  <th className="p-3 text-center">Seats (Rem/Total)</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {packages.map((p) => (
                  <tr key={p.Package_ID} className="hover:bg-slate-50">
                    <td className="p-3">
                      <div className="font-mono text-[10px] text-slate-400">{p.Package_ID}</div>
                      <div className="font-bold text-slate-900">{p.Title}</div>
                    </td>
                    <td className="p-3 text-slate-600">{p.Destination}</td>
                    <td className="p-3 font-bold text-slate-900">
                      ₹{(p.Discount_Price || p.Price).toLocaleString()}
                    </td>
                    <td className="p-3 text-center font-mono">
                      <span className="font-bold text-brand-600">{p.Available_Seats}</span> / {p.Total_Seats}
                    </td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => togglePublish(p)}
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          p.Status === 'Published'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {p.Status}
                      </button>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => handleDeletePackage(p.Package_ID)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded transition"
                        title="Delete Package"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT: BOOKINGS */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">
              All Customer Bookings
            </h3>
            <span className="text-xs text-slate-500 font-mono">{bookings.length} Bookings</span>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-700 font-semibold uppercase">
                <tr>
                  <th className="p-3">Booking ID</th>
                  <th className="p-3">Customer</th>
                  <th className="p-3">Tour Package</th>
                  <th className="p-3">Dates</th>
                  <th className="p-3 text-right">Amount</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-right">Pass / Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {bookings.map((b) => (
                  <tr key={b.Booking_ID} className="hover:bg-slate-50">
                    <td className="p-3 font-mono font-bold text-brand-700">{b.Booking_ID}</td>
                    <td className="p-3">
                      <div className="font-bold text-slate-900">{b.Customer_Name}</div>
                      <div className="text-[11px] text-slate-400">{b.Customer_Email}</div>
                    </td>
                    <td className="p-3 text-slate-700 max-w-[200px] truncate">{b.Package_Title}</td>
                    <td className="p-3 text-slate-500 font-mono">{b.Travel_Dates.Start_Date}</td>
                    <td className="p-3 text-right font-extrabold text-slate-900">
                      ₹{b.Pricing?.Total_Amount?.toLocaleString()}
                    </td>
                    <td className="p-3 text-center">
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        b.Status === 'Confirmed' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {b.Status}
                      </span>
                    </td>
                    <td className="p-3 text-right space-x-1">
                      <button
                        onClick={() => onViewTicket(b)}
                        className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded text-[11px] font-semibold"
                      >
                        Ticket
                      </button>
                      <button
                        onClick={() => onViewInvoice(b)}
                        className="px-2 py-1 border border-slate-300 text-slate-700 hover:bg-slate-100 rounded text-[11px] font-semibold"
                      >
                        Invoice
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT: INVENTORY (HOTEL & TRANSPORT) */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          {/* Hotels */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Hotel className="w-4 h-4 text-brand-600" />
              Hotel Inventory
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {hotels.map((h) => (
                <div key={h.Hotel_ID} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-mono text-[10px] text-slate-400">{h.Hotel_ID}</span>
                      <h5 className="font-bold text-slate-900 text-sm">{h.Name}</h5>
                      <p className="text-xs text-slate-500">{h.Destination}</p>
                    </div>
                    <span className="bg-amber-50 text-amber-800 text-xs font-bold px-2 py-0.5 rounded border border-amber-200">
                      {h.Star_Rating}★ Luxury
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    {h.Room_Types?.map((r, i) => (
                      <div key={i} className="flex justify-between p-2 bg-slate-50 rounded-lg">
                        <span className="font-medium text-slate-700">{r.Type}</span>
                        <div className="space-x-3">
                          <span className="font-mono font-bold text-slate-900">₹{r.Rate}/nt</span>
                          <span className="text-emerald-700 font-semibold">{r.Available_Rooms} rooms</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Transport */}
          <div className="space-y-3 pt-4 border-t border-slate-200">
            <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Truck className="w-4 h-4 text-brand-600" />
              Transport Fleet
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {transports.map((t) => (
                <div key={t.Transport_ID} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-mono text-[10px] text-slate-400">{t.Transport_ID}</span>
                      <h5 className="font-bold text-slate-900 text-sm">{t.Type}</h5>
                      <p className="text-xs text-slate-500">Route: {t.Origin} ➔ {t.Destination}</p>
                    </div>
                    <span className="font-mono text-xs font-bold bg-slate-100 text-slate-800 px-2 py-0.5 rounded">
                      {t.Vehicle_Number}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs text-slate-600 pt-2 border-t border-slate-100">
                    <span>Assigned Driver: <strong>{t.Driver_Name}</strong></span>
                    <span className="text-emerald-700 font-semibold">{t.Availability}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: STAFF & GUIDES */}
      {activeTab === 'staff' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">
              Tour Guide & Chauffeur Directory
            </h3>
            <span className="text-xs text-slate-500 font-mono">{staff.length} Active Staff</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {staff.map((s) => (
              <div key={s.Staff_ID} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="font-mono text-[10px] text-slate-400">{s.Staff_ID}</span>
                    <h5 className="font-bold text-slate-900 text-sm">{s.Name}</h5>
                    <span className="inline-block mt-0.5 text-[10px] uppercase font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded">
                      {s.Role}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    {s.Availability}
                  </span>
                </div>

                <div className="text-xs text-slate-600 space-y-1">
                  {s.Languages && (
                    <p>Languages: <strong className="text-slate-800">{s.Languages.join(', ')}</strong></p>
                  )}
                  {s.Specialization && (
                    <p>Expertise: <strong className="text-slate-800">{s.Specialization}</strong></p>
                  )}
                  {s.License_No && (
                    <p>License: <span className="font-mono text-slate-800">{s.License_No}</span></p>
                  )}
                  <p>Contact: <span className="font-mono text-slate-800">{s.Phone}</span></p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT: AUDIT LOGS */}
      {activeTab === 'audit' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">
              Activity & Security Logs
            </h3>
            <span className="text-xs text-slate-500 font-mono">{auditLogs.length} Logged Entries</span>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-100 text-slate-700 uppercase font-sans font-semibold">
                <tr>
                  <th className="p-3">Entry ID</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Action</th>
                  <th className="p-3">Details</th>
                  <th className="p-3">User</th>
                  <th className="p-3 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-[11px]">
                {auditLogs.map((log) => (
                  <tr key={log.Entry_ID} className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-brand-600">{log.Entry_ID}</td>
                    <td className="p-3 font-sans font-medium text-slate-700">{log.Type}</td>
                    <td className="p-3 text-purple-700 font-bold">{log.Action}</td>
                    <td className="p-3 font-sans text-slate-600 max-w-xs truncate">{log.Details}</td>
                    <td className="p-3 text-slate-500">{log.User_ID}</td>
                    <td className="p-3 text-right text-slate-400">
                      {new Date(log.Timestamp).toLocaleTimeString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE PACKAGE MODAL */}
      {isNewPkgModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 space-y-4 border border-slate-100 animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Create New Tour Package</h3>
              </div>
              <button
                onClick={() => setIsNewPkgModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePackage} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Package Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sikkim & Darjeeling Himalayan Vista"
                  value={newPkgTitle}
                  onChange={(e) => setNewPkgTitle(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Destination</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Gangtok & Darjeeling"
                    value={newPkgDest}
                    onChange={(e) => setNewPkgDest(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={newPkgCategory}
                    onChange={(e) => setNewPkgCategory(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white"
                  >
                    <option value="Hill Station & Nature">Hill Station & Nature</option>
                    <option value="Heritage & Culture">Heritage & Culture</option>
                    <option value="Backwaters & Wellness">Backwaters & Wellness</option>
                    <option value="Beach & Leisure">Beach & Leisure</option>
                    <option value="Adventure & Mountains">Adventure & Mountains</option>
                    <option value="Spiritual & Pilgrimage">Spiritual & Pilgrimage</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Duration</label>
                  <input
                    type="text"
                    required
                    value={newPkgDuration}
                    onChange={(e) => setNewPkgDuration(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Fare (₹ INR)</label>
                  <input
                    type="number"
                    required
                    value={newPkgPrice}
                    onChange={(e) => setNewPkgPrice(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Seat Capacity</label>
                  <input
                    type="number"
                    required
                    value={newPkgSeats}
                    onChange={(e) => setNewPkgSeats(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Banner Image URL</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={newPkgImg}
                  onChange={(e) => setNewPkgImg(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewPkgModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl font-semibold hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold transition shadow"
                >
                  Publish Package
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
