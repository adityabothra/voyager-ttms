import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Compass, Bell, User, LogOut, Shield, Briefcase, 
  MapPin, Truck, Hotel, Layers, Menu, X, Check, ChevronDown, UserPlus, LogIn, Download
} from 'lucide-react';

export default function Navbar({ onOpenDFD, onOpenNotifications, onOpenAuth, currentTab, setCurrentTab }) {
  const { user, switchRole, logout, unreadCount, demoAccounts } = useAuth();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const roles = [
    { key: 'customer', label: 'Customer', icon: User, color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    { key: 'aditya', label: 'Aditya Bothra', icon: User, color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    { key: 'agent', label: 'Agent', icon: Briefcase, color: 'bg-blue-50 text-blue-700 border-blue-200' },
    { key: 'admin', label: 'Admin', icon: Shield, color: 'bg-purple-50 text-purple-700 border-purple-200' },
    { key: 'guide', label: 'Guide', icon: Compass, color: 'bg-amber-50 text-amber-700 border-amber-200' },
    { key: 'driver', label: 'Driver', icon: Truck, color: 'bg-orange-50 text-orange-700 border-orange-200' },
    { key: 'partner', label: 'Partner', icon: Hotel, color: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
  ];

  const handleRoleSelect = async (roleKey) => {
    await switchRole(roleKey);
    setIsUserMenuOpen(false);
    // Auto-navigate to appropriate page
    if (roleKey === 'admin' || roleKey === 'agent') {
      setCurrentTab('admin');
    } else if (roleKey === 'guide') {
      setCurrentTab('guide');
    } else if (roleKey === 'driver') {
      setCurrentTab('driver');
    } else if (roleKey === 'partner') {
      setCurrentTab('partner');
    } else {
      setCurrentTab('explore');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
      {/* Top Academic & Role Bar */}
      <div className="bg-slate-900 text-slate-300 text-xs px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-white tracking-wide">Voyager TTMS</span>
          <span className="text-slate-500">|</span>
          <span className="text-emerald-400 font-medium">Enterprise Portal</span>
          <span className="hidden sm:inline text-slate-400">• Multi-Role Tour Operations</span>
        </div>

        {/* Quick Role Switcher Pills */}
        <div className="flex items-center gap-1 overflow-x-auto py-0.5">
          <span className="text-slate-400 text-[11px] mr-1 hidden md:inline">Quick Demo Roles:</span>
          {roles.map(r => {
            const isCurrent = user?.Role === r.key;
            return (
              <button
                key={r.key}
                onClick={() => handleRoleSelect(r.key)}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition flex items-center gap-1 border ${
                  isCurrent 
                    ? 'bg-brand-500 text-white border-brand-400 shadow-sm' 
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                }`}
                title={`Switch to ${r.label}`}
              >
                {r.label}
                {isCurrent && <Check className="w-2.5 h-2.5 ml-0.5" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentTab('explore')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-700 to-brand-500 text-white flex items-center justify-center shadow-md shadow-brand-500/20">
              <Compass className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="font-extrabold text-lg text-slate-900 leading-tight flex items-center gap-1.5">
                TTMS <span className="text-brand-600 font-semibold text-sm">Travels</span>
              </div>
              <div className="text-[10px] text-slate-500 font-medium">Tour & Travel Management System</div>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
            <button
              onClick={() => setCurrentTab('explore')}
              className={`px-3.5 py-2 rounded-lg transition ${
                currentTab === 'explore'
                  ? 'bg-brand-50 text-brand-700 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Explore Packages
            </button>

            {user?.Role === 'customer' && (
              <button
                onClick={() => setCurrentTab('bookings')}
                className={`px-3.5 py-2 rounded-lg transition ${
                  currentTab === 'bookings'
                    ? 'bg-brand-50 text-brand-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                My Bookings & E-Tickets
              </button>
            )}

            {/* Role-specific Nav Items */}
            {(user?.Role === 'admin' || user?.Role === 'agent') && (
              <button
                onClick={() => setCurrentTab('admin')}
                className={`px-3.5 py-2 rounded-lg transition flex items-center gap-1.5 ${
                  currentTab === 'admin'
                    ? 'bg-purple-50 text-purple-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Shield className="w-4 h-4 text-purple-600" />
                {user.Role === 'admin' ? 'Admin Console' : 'Agent Workspace'}
              </button>
            )}

            {user?.Role === 'guide' && (
              <button
                onClick={() => setCurrentTab('guide')}
                className={`px-3.5 py-2 rounded-lg transition flex items-center gap-1.5 ${
                  currentTab === 'guide'
                    ? 'bg-amber-50 text-amber-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Compass className="w-4 h-4 text-amber-600" />
                Guide Portal
              </button>
            )}

            {user?.Role === 'driver' && (
              <button
                onClick={() => setCurrentTab('driver')}
                className={`px-3.5 py-2 rounded-lg transition flex items-center gap-1.5 ${
                  currentTab === 'driver'
                    ? 'bg-orange-50 text-orange-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Truck className="w-4 h-4 text-orange-600" />
                Driver Dispatch
              </button>
            )}

            {user?.Role === 'partner' && (
              <button
                onClick={() => setCurrentTab('partner')}
                className={`px-3.5 py-2 rounded-lg transition flex items-center gap-1.5 ${
                  currentTab === 'partner'
                    ? 'bg-cyan-50 text-cyan-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Hotel className="w-4 h-4 text-cyan-600" />
                Partner Portal
              </button>
            )}

          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-3">
            
            {/* Notification Bell */}
            <button
              onClick={onOpenNotifications}
              className="relative p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
              title="Notifications & Alerts"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-bounce">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* User Profile Pill / Dropdown */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white shadow-sm transition text-left"
                >
                  <div className="w-8 h-8 rounded-lg bg-brand-600 text-white flex items-center justify-center font-bold text-xs uppercase shadow-inner">
                    {user.Profile_Details?.Name ? user.Profile_Details.Name.charAt(0) : 'U'}
                  </div>
                  <div className="hidden sm:block">
                    <div className="text-xs font-bold text-slate-900 truncate max-w-[120px]">
                      {user.Profile_Details?.Name || user.Username}
                    </div>
                    <div className="text-[10px] font-semibold text-brand-600 uppercase tracking-wider">
                      {user.Role}
                    </div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {/* Dropdown Menu */}
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in zoom-in-95">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs text-slate-400">Signed in as</p>
                      <p className="text-sm font-bold text-slate-900 truncate">{user.Username}</p>
                      <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider bg-brand-50 text-brand-700 px-2 py-0.5 rounded border border-brand-200">
                        {user.Role} mode
                      </span>
                    </div>

                    <div className="py-1">
                      <button
                        onClick={() => {
                          setCurrentTab('profile');
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                      >
                        <User className="w-4 h-4 text-slate-500" />
                        <span>Account Profile & Documents</span>
                      </button>

                      <button
                        onClick={() => {
                          onOpenAuth('register');
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-brand-600 hover:bg-brand-50 flex items-center gap-2 font-semibold"
                      >
                        <UserPlus className="w-4 h-4 text-brand-600" />
                        <span>Register New Account</span>
                      </button>
                    </div>

                    <div className="border-t border-slate-100 pt-1">
                      <button
                        onClick={() => {
                          logout();
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => onOpenAuth('login')}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-xl transition"
                >
                  Sign In
                </button>
                <button
                  onClick={() => onOpenAuth('register')}
                  className="px-3.5 py-1.5 bg-brand-600 text-white rounded-xl text-xs font-bold hover:bg-brand-700 transition shadow-sm flex items-center gap-1"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Create Account</span>
                </button>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-4 space-y-1">
          <button
            onClick={() => { setCurrentTab('explore'); setIsMobileMenuOpen(false); }}
            className="w-full text-left px-3 py-2 rounded-lg text-sm text-slate-700 font-medium hover:bg-slate-50"
          >
            Explore Packages
          </button>
          <button
            onClick={() => { setCurrentTab('bookings'); setIsMobileMenuOpen(false); }}
            className="w-full text-left px-3 py-2 rounded-lg text-sm text-slate-700 font-medium hover:bg-slate-50"
          >
            My Bookings & E-Tickets
          </button>
          <button
            onClick={() => { setCurrentTab('profile'); setIsMobileMenuOpen(false); }}
            className="w-full text-left px-3 py-2 rounded-lg text-sm text-slate-700 font-medium hover:bg-slate-50"
          >
            Profile & Documents
          </button>
          {(user?.Role === 'admin' || user?.Role === 'agent') && (
            <button
              onClick={() => { setCurrentTab('admin'); setIsMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm text-purple-700 font-medium hover:bg-purple-50"
            >
              Management Console
            </button>
          )}
          <button
            onClick={() => { onOpenDFD(); setIsMobileMenuOpen(false); }}
            className="w-full text-left px-3 py-2 rounded-lg text-sm text-brand-600 font-medium hover:bg-brand-50"
          >
            DFD & Architecture Specs
          </button>
        </div>
      )}
    </header>
  );
}
