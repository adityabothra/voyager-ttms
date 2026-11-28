import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import NotificationModal from './components/NotificationModal';
import PackageDetailModal from './components/PackageDetailModal';
import BookingModal from './components/BookingModal';
import ETicketModal from './components/ETicketModal';
import InvoiceModal from './components/InvoiceModal';
import AuthModal from './components/AuthModal';

import ExplorePackages from './pages/ExplorePackages';
import CustomerBookings from './pages/CustomerBookings';
import CustomerProfile from './pages/CustomerProfile';
import AdminDashboard from './pages/AdminDashboard';
import GuidePortal from './pages/GuidePortal';
import DriverPortal from './pages/DriverPortal';
import PartnerPortal from './pages/PartnerPortal';

import { Compass } from 'lucide-react';

function MainApp() {
  const { user } = useAuth();
  const [currentTab, setCurrentTab] = useState('explore');

  // Modals state
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('register');
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [bookingPackage, setBookingPackage] = useState(null);
  const [bookingInitialDate, setBookingInitialDate] = useState('');
  const [viewingTicketBooking, setViewingTicketBooking] = useState(null);
  const [viewingInvoiceBooking, setViewingInvoiceBooking] = useState(null);

  // Trigger booking from card or detail modal
  const handleStartBooking = (pkg, date) => {
    setSelectedPackage(null); // close detail modal if open
    setBookingPackage(pkg);
    setBookingInitialDate(date || pkg.Available_Dates?.[0] || '');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-800">
      
      {/* Top Navbar */}
      <Navbar
        onOpenNotifications={() => setIsNotifOpen(true)}
        onOpenAuth={(mode) => {
          setAuthMode(mode || 'register');
          setIsAuthOpen(true);
        }}
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {currentTab === 'explore' && (
          <ExplorePackages
            onSelectPackage={(pkg) => setSelectedPackage(pkg)}
            onBookPackage={(pkg, date) => handleStartBooking(pkg, date)}
          />
        )}

        {currentTab === 'bookings' && (
          <CustomerBookings
            onViewTicket={(b) => setViewingTicketBooking(b)}
            onViewInvoice={(b) => setViewingInvoiceBooking(b)}
            onExplore={() => setCurrentTab('explore')}
          />
        )}

        {currentTab === 'profile' && <CustomerProfile />}

        {currentTab === 'admin' && (
          <AdminDashboard
            onViewTicket={(b) => setViewingTicketBooking(b)}
            onViewInvoice={(b) => setViewingInvoiceBooking(b)}
          />
        )}

        {currentTab === 'guide' && <GuidePortal />}
        {currentTab === 'driver' && <DriverPortal />}
        {currentTab === 'partner' && <PartnerPortal />}
      </main>

      {/* Global Modals */}
      <NotificationModal
        isOpen={isNotifOpen}
        onClose={() => setIsNotifOpen(false)}
      />

      <PackageDetailModal
        pkg={selectedPackage}
        isOpen={!!selectedPackage}
        onClose={() => setSelectedPackage(null)}
        onBook={(pkg, date) => handleStartBooking(pkg, date)}
      />

      <BookingModal
        pkg={bookingPackage}
        initialDate={bookingInitialDate}
        isOpen={!!bookingPackage}
        onClose={() => setBookingPackage(null)}
        onBookingSuccess={(booking) => {
          // Switch tab to bookings so user can see it in list
          setCurrentTab('bookings');
          // Open E-Ticket modal
          setTimeout(() => {
            setViewingTicketBooking(booking);
          }, 400);
        }}
      />

      <ETicketModal
        booking={viewingTicketBooking}
        isOpen={!!viewingTicketBooking}
        onClose={() => setViewingTicketBooking(null)}
      />

      <InvoiceModal
        booking={viewingInvoiceBooking}
        isOpen={!!viewingInvoiceBooking}
        onClose={() => setViewingInvoiceBooking(null)}
      />

      <AuthModal
        isOpen={isAuthOpen}
        initialMode={authMode}
        onClose={() => setIsAuthOpen(false)}
      />

      {/* Project Footer */}
      <footer className="no-print bg-slate-900 text-slate-400 text-xs border-t border-slate-800 py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2 text-white font-bold text-sm">
              <Compass className="w-4 h-4 text-brand-500" />
              <span>Voyager TTMS • Tour & Travel Management System</span>
            </div>
            <p className="text-slate-400">
              Enterprise Holiday & Expedition Platform • Automated Boarding Passes & Invoicing
            </p>
            <p className="text-slate-500">
              Global Operations Center • 24/7 Traveler Support
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
            <button
              onClick={() => setCurrentTab('explore')}
              className="hover:text-white transition"
            >
              Explore Packages
            </button>
            <span>•</span>
            <button
              onClick={() => setCurrentTab('bookings')}
              className="hover:text-white transition"
            >
              My Bookings
            </button>
            <span>•</span>
            <button
              onClick={() => setCurrentTab('admin')}
              className="hover:text-white transition"
            >
              Admin Console
            </button>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
