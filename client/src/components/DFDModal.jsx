import React, { useState } from 'react';
import { 
  Layers, Database, FileText, CheckCircle2, AlertCircle, X, 
  ExternalLink, UserCheck, ShieldCheck, ArrowRight, BookOpen, 
  ChevronRight, Compass, Sparkles
} from 'lucide-react';

export default function DFDModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('dfd0');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-brand-900 via-brand-800 to-brand-950 p-6 text-white flex justify-between items-start">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="bg-brand-500/30 text-brand-200 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-brand-400/30 flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> System Architecture & DFD Reference
              </span>
              <span className="bg-emerald-500/20 text-emerald-300 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-emerald-400/30">
                SRS Specification
              </span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight">Tour & Travel Management System (TTMS)</h2>
            <p className="text-slate-300 text-sm mt-1">
              Software Requirements Specification • Architectural Data Flow Diagrams (Levels 0–3)
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-xl transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 gap-2 overflow-x-auto text-sm font-medium">
          <button
            onClick={() => setActiveTab('dfd0')}
            className={`py-3.5 px-4 border-b-2 transition whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'dfd0' ? 'border-brand-600 text-brand-600 font-semibold' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-4 h-4" /> Level 0 DFD (Context)
          </button>
          <button
            onClick={() => setActiveTab('dfd1')}
            className={`py-3.5 px-4 border-b-2 transition whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'dfd1' ? 'border-brand-600 text-brand-600 font-semibold' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-4 h-4" /> Level 1 DFD (Decomposition)
          </button>
          <button
            onClick={() => setActiveTab('dfd2')}
            className={`py-3.5 px-4 border-b-2 transition whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'dfd2' ? 'border-brand-600 text-brand-600 font-semibold' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-4 h-4" /> Level 2 DFD (Booking)
          </button>
          <button
            onClick={() => setActiveTab('dfd3')}
            className={`py-3.5 px-4 border-b-2 transition whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'dfd3' ? 'border-brand-600 text-brand-600 font-semibold' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-4 h-4" /> Level 3 DFD (Atomic Verification)
          </button>
          <button
            onClick={() => setActiveTab('dictionary')}
            className={`py-3.5 px-4 border-b-2 transition whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'dictionary' ? 'border-brand-600 text-brand-600 font-semibold' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Database className="w-4 h-4" /> Data Dictionary (D1-D6)
          </button>
          <button
            onClick={() => setActiveTab('specs')}
            className={`py-3.5 px-4 border-b-2 transition whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'specs' ? 'border-brand-600 text-brand-600 font-semibold' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-4 h-4" /> Requirements 1.1 - 1.10
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 text-slate-700 text-sm space-y-6">
          
          {/* LEVEL 0 DFD */}
          {activeTab === 'dfd0' && (
            <div className="space-y-6">
              <div className="bg-brand-50 border border-brand-200 rounded-xl p-4">
                <h3 className="font-bold text-brand-900 text-base flex items-center gap-2">
                  <Layers className="w-5 h-5 text-brand-600" /> Level 0 Context Diagram (Process 0: TTMS)
                </h3>
                <p className="text-slate-600 text-xs mt-1">
                  Represents the Tour & Travel Management System as a single high-level central engine interacting with external entities and persistent data stores.
                </p>
              </div>

              {/* Visual Flow diagram representation */}
              <div className="border border-slate-200 rounded-xl p-6 bg-slate-50/50">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                  
                  {/* Left Entities */}
                  <div className="space-y-4">
                    <div className="bg-white border-2 border-brand-300 p-3 rounded-lg shadow-sm">
                      <div className="font-bold text-slate-900 flex items-center justify-between">
                        <span>Customer</span>
                        <span className="text-xs text-brand-600 bg-brand-50 px-2 py-0.5 rounded">Entity</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1 space-y-0.5">
                        <p className="text-emerald-700">➔ Login, search, booking, payment info</p>
                        <p className="text-blue-700">← a/c access, search results, booking records, payment status</p>
                      </div>
                    </div>

                    <div className="bg-white border-2 border-brand-300 p-3 rounded-lg shadow-sm">
                      <div className="font-bold text-slate-900 flex items-center justify-between">
                        <span>Travel Agent</span>
                        <span className="text-xs text-brand-600 bg-brand-50 px-2 py-0.5 rounded">Entity</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1 space-y-0.5">
                        <p className="text-emerald-700">➔ Packages availability/booking requests, report request</p>
                        <p className="text-blue-700">← booking summary, sales report, package details</p>
                      </div>
                    </div>

                    <div className="bg-white border-2 border-brand-300 p-3 rounded-lg shadow-sm">
                      <div className="font-bold text-slate-900 flex items-center justify-between">
                        <span>Administrator</span>
                        <span className="text-xs text-brand-600 bg-brand-50 px-2 py-0.5 rounded">Entity</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1 space-y-0.5">
                        <p className="text-emerald-700">➔ Staff/user details add/modify, reports data</p>
                        <p className="text-blue-700">← Staff/user records, modification status, reports</p>
                      </div>
                    </div>
                  </div>

                  {/* Central Process */}
                  <div className="flex flex-col items-center justify-center p-6 bg-gradient-to-br from-brand-600 to-brand-800 rounded-2xl text-white shadow-xl text-center">
                    <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mb-3">
                      <Compass className="w-7 h-7 text-white animate-spin-slow" />
                    </div>
                    <span className="text-xs font-mono bg-white/20 px-2.5 py-0.5 rounded mb-1">Process 0</span>
                    <h4 className="font-extrabold text-lg">TTMS</h4>
                    <p className="text-xs text-brand-100 mt-1 max-w-[200px]">
                      Tour & Travel Management System Core Engine
                    </p>
                    <div className="mt-4 pt-3 border-t border-brand-500/40 w-full text-xs text-brand-200">
                      Connected to D1, D2, D3, D4, D5, D6 Data Stores
                    </div>
                  </div>

                  {/* Right Entities */}
                  <div className="space-y-4">
                    <div className="bg-white border-2 border-slate-300 p-3 rounded-lg shadow-sm">
                      <div className="font-bold text-slate-900 flex items-center justify-between">
                        <span>Tour Guide & Driver</span>
                        <span className="text-xs text-slate-600 bg-slate-100 px-2 py-0.5 rounded">Entities</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1 space-y-0.5">
                        <p className="text-emerald-700">➔ Availability & itinerary detail requests</p>
                        <p className="text-blue-700">← Trip assignments, passenger manifest</p>
                      </div>
                    </div>

                    <div className="bg-white border-2 border-slate-300 p-3 rounded-lg shadow-sm">
                      <div className="font-bold text-slate-900 flex items-center justify-between">
                        <span>Hotel / Transport Partner</span>
                        <span className="text-xs text-slate-600 bg-slate-100 px-2 py-0.5 rounded">Partner</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1 space-y-0.5">
                        <p className="text-emerald-700">➔ Availability/reservation details</p>
                        <p className="text-blue-700">← Reservation allocations, customer details</p>
                      </div>
                    </div>

                    <div className="bg-white border-2 border-slate-300 p-3 rounded-lg shadow-sm">
                      <div className="font-bold text-slate-900 flex items-center justify-between">
                        <span>Payment & Notification</span>
                        <span className="text-xs text-slate-600 bg-slate-100 px-2 py-0.5 rounded">Services</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1 space-y-0.5">
                        <p className="text-emerald-700">➔ Payment gateway capture & settlement</p>
                        <p className="text-blue-700">← Email/SMS delivery alerts to travelers</p>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          )}

          {/* LEVEL 1 DFD */}
          {activeTab === 'dfd1' && (
            <div className="space-y-6">
              <div className="bg-brand-50 border border-brand-200 rounded-xl p-4">
                <h3 className="font-bold text-brand-900 text-base flex items-center gap-2">
                  <Layers className="w-5 h-5 text-brand-600" /> Level 1 DFD: Functional Decomposition
                </h3>
                <p className="text-slate-600 text-xs mt-1">
                  Decomposes the system into 6 core processes interacting with Master Data Stores D1 through D6.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm hover:border-brand-500 transition">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs font-bold text-brand-600 bg-brand-50 px-2 py-0.5 rounded">Process 0.1</span>
                    <span className="text-xs text-slate-500">Store: D1 User Master</span>
                  </div>
                  <h4 className="font-bold text-slate-900">User Management</h4>
                  <p className="text-xs text-slate-600 mt-1">
                    Registration, login authentication, role-based access tokens, customer profile details update.
                  </p>
                </div>

                <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm hover:border-brand-500 transition">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs font-bold text-brand-600 bg-brand-50 px-2 py-0.5 rounded">Process 0.2</span>
                    <span className="text-xs text-slate-500">Store: D2 Package Master</span>
                  </div>
                  <h4 className="font-bold text-slate-900">Package Management</h4>
                  <p className="text-xs text-slate-600 mt-1">
                    Add, modify, publish tour packages, manage itinerary dates, seat capacities, and price tiers.
                  </p>
                </div>

                <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm hover:border-brand-500 transition">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs font-bold text-brand-600 bg-brand-50 px-2 py-0.5 rounded">Process 0.3</span>
                    <span className="text-xs text-slate-500">Store: D3 Booking Master</span>
                  </div>
                  <h4 className="font-bold text-slate-900">Booking & Reservation</h4>
                  <p className="text-xs text-slate-600 mt-1">
                    Process search criteria, check seat availability, create booking records, and generate e-tickets.
                  </p>
                </div>

                <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm hover:border-brand-500 transition">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs font-bold text-brand-600 bg-brand-50 px-2 py-0.5 rounded">Process 0.4</span>
                    <span className="text-xs text-slate-500">Store: D4 Hotel & Transport</span>
                  </div>
                  <h4 className="font-bold text-slate-900">Hotel & Transport</h4>
                  <p className="text-xs text-slate-600 mt-1">
                    Room availability check, vehicle fleet allocation, and driver trip assignment scheduling.
                  </p>
                </div>

                <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm hover:border-brand-500 transition">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs font-bold text-brand-600 bg-brand-50 px-2 py-0.5 rounded">Process 0.5</span>
                    <span className="text-xs text-slate-500">Store: D5 Payment Master</span>
                  </div>
                  <h4 className="font-bold text-slate-900">Billing & Payment</h4>
                  <p className="text-xs text-slate-600 mt-1">
                    Tax invoicing, promo coupons, payment gateway settlement, and refund processing on cancellation.
                  </p>
                </div>

                <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm hover:border-brand-500 transition">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs font-bold text-brand-600 bg-brand-50 px-2 py-0.5 rounded">Process 0.6</span>
                    <span className="text-xs text-slate-500">Store: D6 Audit & Log</span>
                  </div>
                  <h4 className="font-bold text-slate-900">Report & Notification</h4>
                  <p className="text-xs text-slate-600 mt-1">
                    Executive sales reports, occupancy analytics, SMS/email alerts, and security audit log tracking.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* LEVEL 2 DFD */}
          {activeTab === 'dfd2' && (
            <div className="space-y-6">
              <div className="bg-brand-50 border border-brand-200 rounded-xl p-4">
                <h3 className="font-bold text-brand-900 text-base flex items-center gap-2">
                  <Layers className="w-5 h-5 text-brand-600" /> Level 2 DFD: Booking & Reservation Flow
                </h3>
                <p className="text-slate-600 text-xs mt-1">
                  Breaks down Process 0.3 into Check Availability, Create Booking, and Manage Reservation.
                </p>
              </div>

              <div className="space-y-4">
                <div className="border-l-4 border-blue-500 bg-white p-4 rounded-r-xl shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-sm">0.3.1 Check Availability</span>
                    <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono">D2 Package Master</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    Customer queries destination, travel dates, and traveler count. Queries D2 Package Master to confirm seat availability and active status before initiating booking.
                  </p>
                </div>

                <div className="border-l-4 border-emerald-500 bg-white p-4 rounded-r-xl shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-sm">0.3.2 Create Booking</span>
                    <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono">D3 Booking Master</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    Validates traveler identity, locks requested seats in D2, creates confirmed booking record in D3, issues Booking ID, and sends confirmed booking data to reservation management.
                  </p>
                </div>

                <div className="border-l-4 border-amber-500 bg-white p-4 rounded-r-xl shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-sm">0.3.3 Manage Reservation</span>
                    <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono">D4 Hotel & Transport Master</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    Coordinates hotel room and transport fleet reservations for the confirmed tour. Handles modification and cancellation requests with refund and inventory restoration.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* LEVEL 3 DFD */}
          {activeTab === 'dfd3' && (
            <div className="space-y-6">
              <div className="bg-brand-50 border border-brand-200 rounded-xl p-4">
                <h3 className="font-bold text-brand-900 text-base flex items-center gap-2">
                  <Layers className="w-5 h-5 text-brand-600" /> Level 3 DFD: Atomic Booking Verification & E-Ticket
                </h3>
                <p className="text-slate-600 text-xs mt-1">
                  Micro-level atomic processes under Process 0.3.2 (Create Booking) detailed in Page 9 of the PDF.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white border-2 border-slate-200 rounded-xl p-5 shadow-sm text-center">
                  <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold mx-auto mb-3">
                    1
                  </div>
                  <span className="text-xs font-mono text-slate-500 block">0.3.2.1</span>
                  <h4 className="font-bold text-slate-900 mt-1">Verify Details</h4>
                  <p className="text-xs text-slate-500 mt-2">
                    Validates customer identity, traveler manifest, valid ID proofs, and package constraints against D3 Booking Database.
                  </p>
                </div>

                <div className="bg-white border-2 border-slate-200 rounded-xl p-5 shadow-sm text-center">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold mx-auto mb-3">
                    2
                  </div>
                  <span className="text-xs font-mono text-slate-500 block">0.3.2.2</span>
                  <h4 className="font-bold text-slate-900 mt-1">Confirm Booking</h4>
                  <p className="text-xs text-slate-500 mt-2">
                    Writes verified booking record to D3 database, locks package inventory, and triggers payment and reservation requests.
                  </p>
                </div>

                <div className="bg-white border-2 border-slate-200 rounded-xl p-5 shadow-sm text-center">
                  <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center font-bold mx-auto mb-3">
                    3
                  </div>
                  <span className="text-xs font-mono text-slate-500 block">0.3.2.3</span>
                  <h4 className="font-bold text-slate-900 mt-1">Generate E-Ticket</h4>
                  <p className="text-xs text-slate-500 mt-2">
                    Issues digital E-Ticket with cryptographic QR code, booking reference, hotel voucher, and passenger manifest to customer.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* DATA DICTIONARY */}
          {activeTab === 'dictionary' && (
            <div className="space-y-6">
              <div className="bg-brand-50 border border-brand-200 rounded-xl p-4">
                <h3 className="font-bold text-brand-900 text-base flex items-center gap-2">
                  <Database className="w-5 h-5 text-brand-600" /> Data Dictionary (Stores D1 to D6)
                </h3>
                <p className="text-slate-600 text-xs mt-1">
                  System Data Dictionary specifications for Data Stores D1 through D6.
                </p>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-700 font-semibold uppercase tracking-wider">
                    <tr>
                      <th className="p-3">Store Name</th>
                      <th className="p-3">ID</th>
                      <th className="p-3">Composition</th>
                      <th className="p-3">Source & Destination</th>
                      <th className="p-3">Format</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-semibold text-slate-900">Customer Database</td>
                      <td className="p-3 font-mono text-brand-600">D1</td>
                      <td className="p-3 font-mono text-slate-600">&#123;Customer_ID, Name, Email, Phone, Password, Profile_Details&#125;</td>
                      <td className="p-3 text-slate-500">Process 0 TTMS / 0.1 User Mgmt</td>
                      <td className="p-3">Text / Number</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-semibold text-slate-900">Package Master</td>
                      <td className="p-3 font-mono text-brand-600">D2</td>
                      <td className="p-3 font-mono text-slate-600">&#123;Package_ID, Destination, Price, Availability, Dates&#125;</td>
                      <td className="p-3 text-slate-500">Process 0.2 Package Mgmt / 0.3.1</td>
                      <td className="p-3">Text / Number / Date</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-semibold text-slate-900">Booking Master / Database</td>
                      <td className="p-3 font-mono text-brand-600">D3</td>
                      <td className="p-3 font-mono text-slate-600">&#123;Booking_ID, Customer_ID, Package_ID, Travel_Dates, Status, E_Ticket&#125;</td>
                      <td className="p-3 text-slate-500">Process 0.3 Booking & Reservation / 0.3.2</td>
                      <td className="p-3">Text / Number / Date</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-semibold text-slate-900">Hotel & Transport Master</td>
                      <td className="p-3 font-mono text-brand-600">D4</td>
                      <td className="p-3 font-mono text-slate-600">&#123;Hotel_ID, Room_Type, Transport_ID, Reservation_Status, Driver_ID&#125;</td>
                      <td className="p-3 text-slate-500">Process 0.4 Hotel & Transport / 0.3.3</td>
                      <td className="p-3">Text / Number</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-semibold text-slate-900">Payment Master</td>
                      <td className="p-3 font-mono text-brand-600">D5</td>
                      <td className="p-3 font-mono text-slate-600">&#123;Payment_ID, Booking_ID, Amount, Method, Status, Invoice, Receipt&#125;</td>
                      <td className="p-3 text-slate-500">Process 0.5 Billing & Payment</td>
                      <td className="p-3">Text / Number</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-semibold text-slate-900">Audit & Notification Log</td>
                      <td className="p-3 font-mono text-brand-600">D6</td>
                      <td className="p-3 font-mono text-slate-600">&#123;Entry_ID, Type, Recipient, Timestamp, Action, Details&#125;</td>
                      <td className="p-3 text-slate-500">Process 0.6 Report & Notification</td>
                      <td className="p-3">Text / Date</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* FUNCTIONAL REQUIREMENTS */}
          {activeTab === 'specs' && (
            <div className="space-y-4">
              <div className="bg-brand-50 border border-brand-200 rounded-xl p-4">
                <h3 className="font-bold text-brand-900 text-base flex items-center gap-2">
                  <FileText className="w-5 h-5 text-brand-600" /> Functional Requirements 1.1 - 1.10
                </h3>
                <p className="text-slate-600 text-xs mt-1">
                  Fully implemented across TTMS frontend and backend.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-slate-200 rounded-xl p-4 bg-white">
                  <h5 className="font-bold text-slate-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 1.1 User Authentication
                  </h5>
                  <p className="text-xs text-slate-600 mt-1">
                    Role-based access (Customer, Agent, Admin, Guide, Driver, Partner), lockout after failed attempts, session management.
                  </p>
                </div>

                <div className="border border-slate-200 rounded-xl p-4 bg-white">
                  <h5 className="font-bold text-slate-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 1.2 Customer Account
                  </h5>
                  <p className="text-xs text-slate-600 mt-1">
                    Profiles, passport/ID documents, travel preferences, saved co-traveler records.
                  </p>
                </div>

                <div className="border border-slate-200 rounded-xl p-4 bg-white">
                  <h5 className="font-bold text-slate-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 1.3 Tour Package Management
                  </h5>
                  <p className="text-xs text-slate-600 mt-1">
                    Create, modify, publish, remove tour packages with full itinerary and seat inventory.
                  </p>
                </div>

                <div className="border border-slate-200 rounded-xl p-4 bg-white">
                  <h5 className="font-bold text-slate-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 1.4 Search & Recommendation
                  </h5>
                  <p className="text-xs text-slate-600 mt-1">
                    Multi-criteria filtering (destination, budget, duration, rating, date) and recommendation engine.
                  </p>
                </div>

                <div className="border border-slate-200 rounded-xl p-4 bg-white">
                  <h5 className="font-bold text-slate-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 1.5 Booking & Reservation
                  </h5>
                  <p className="text-xs text-slate-600 mt-1">
                    Seat locking, traveler details verification, e-ticket generation, cancellation and refund handling.
                  </p>
                </div>

                <div className="border border-slate-200 rounded-xl p-4 bg-white">
                  <h5 className="font-bold text-slate-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 1.6 Hotel & Transport
                  </h5>
                  <p className="text-xs text-slate-600 mt-1">
                    Hotel room types & availability, vehicle fleet assignment, driver dispatch without scheduling conflicts.
                  </p>
                </div>

                <div className="border border-slate-200 rounded-xl p-4 bg-white">
                  <h5 className="font-bold text-slate-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 1.7 Tour Guide & Staff
                  </h5>
                  <p className="text-xs text-slate-600 mt-1">
                    Guide profiles, languages, specializations, tour manifest, driver trip updates.
                  </p>
                </div>

                <div className="border border-slate-200 rounded-xl p-4 bg-white">
                  <h5 className="font-bold text-slate-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 1.8 Billing & Payment
                  </h5>
                  <p className="text-xs text-slate-600 mt-1">
                    Itemized tax invoice, GST calculation, promo coupons (ADITYA2026), payment gateway simulation, refunds.
                  </p>
                </div>

                <div className="border border-slate-200 rounded-xl p-4 bg-white">
                  <h5 className="font-bold text-slate-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 1.9 Notifications & Alerts
                  </h5>
                  <p className="text-xs text-slate-600 mt-1">
                    On-screen alert center, simulated SMS & Email notifications for bookings, receipts, and advisories.
                  </p>
                </div>

                <div className="border border-slate-200 rounded-xl p-4 bg-white">
                  <h5 className="font-bold text-slate-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 1.10 Reports & Data Management
                  </h5>
                  <p className="text-xs text-slate-600 mt-1">
                    Sales reports, occupancy analytics, package performance, D6 audit logs, CSV exports.
                  </p>
                </div>
              </div>

              {/* References box */}
              <div className="border-t border-slate-200 pt-4 mt-4 text-xs text-slate-500">
                <span className="font-bold text-slate-700">Academic References:</span> Pressman & Maxim (2020), Sommerville (2015), DeMarco (1979 - DFD Notation), IEEE Std 830-1998 SRS.
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="border-t border-slate-200 p-4 bg-slate-50 flex justify-between items-center text-xs text-slate-500">
          <span>Enterprise Tour & Travel Management System • Data Dictionary D1–D6</span>
          <button 
            onClick={onClose}
            className="px-4 py-2 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 transition"
          >
            Close Inspector
          </button>
        </div>

      </div>
    </div>
  );
}
