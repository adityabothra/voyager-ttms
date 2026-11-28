import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Calendar, Users, MapPin, Ticket, FileText, 
  XCircle, CheckCircle2, Clock, AlertTriangle, ArrowRight, Compass 
} from 'lucide-react';

export default function CustomerBookings({ onViewTicket, onViewInvoice, onExplore }) {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  // Cancel modal state
  const [cancellingBooking, setCancellingBooking] = useState(null);
  const [cancelReason, setCancelReason] = useState('Change of personal travel plans');
  const [isSubmittingCancel, setIsSubmittingCancel] = useState(false);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/bookings?customerId=${user?.User_ID || 'USR-CUST-01'}`);
      const data = await res.json();
      setBookings(data.bookings || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [user]);

  const handleCancelSubmit = async () => {
    if (!cancellingBooking) return;
    setIsSubmittingCancel(true);

    try {
      const res = await fetch(`/api/bookings/${cancellingBooking.Booking_ID}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: cancelReason })
      });

      if (res.ok) {
        setCancellingBooking(null);
        fetchBookings();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingCancel(false);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (filter === 'confirmed') return b.Status === 'Confirmed';
    if (filter === 'cancelled') return b.Status === 'Cancelled';
    return true;
  });

  return (
    <div className="space-y-6 pb-16">
      
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900">My Bookings & Travel Passes</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            View, download official e-tickets, tax invoices, and manage reservation cancellations.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex gap-2 text-xs font-semibold">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-xl transition ${
              filter === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Bookings ({bookings.length})
          </button>
          <button
            onClick={() => setFilter('confirmed')}
            className={`px-3 py-1.5 rounded-xl transition ${
              filter === 'confirmed' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Active & Confirmed
          </button>
          <button
            onClick={() => setFilter('cancelled')}
            className={`px-3 py-1.5 rounded-xl transition ${
              filter === 'cancelled' ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Cancelled & Refunded
          </button>
        </div>
      </div>

      {/* Booking List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-44 bg-slate-100 rounded-2xl animate-pulse border border-slate-200" />
          ))}
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 p-8 space-y-3">
          <Compass className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="font-bold text-slate-800 text-base">No Bookings Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            You don't have any bookings matching this filter. Explore our tour packages and reserve your next holiday!
          </p>
          <button
            onClick={onExplore}
            className="px-5 py-2.5 bg-brand-600 text-white rounded-xl text-xs font-bold hover:bg-brand-700 transition"
          >
            Explore Holiday Packages
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((b) => (
            <div
              key={b.Booking_ID}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:border-slate-300 transition space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs bg-slate-100 text-slate-800 px-2 py-0.5 rounded">
                      {b.Booking_ID}
                    </span>
                    <span className="text-xs text-slate-400">
                      Booked on {new Date(b.Created_At).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mt-1">{b.Package_Title}</h3>
                </div>

                <div>
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full ${
                      b.Status === 'Confirmed'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : b.Status === 'Cancelled'
                        ? 'bg-rose-100 text-rose-800 border border-rose-300'
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {b.Status}
                  </span>
                </div>
              </div>

              {/* Booking Info Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs text-slate-600">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Travel Dates</span>
                  <span className="font-semibold text-slate-900">
                    {new Date(b.Travel_Dates.Start_Date).toLocaleDateString()} - {new Date(b.Travel_Dates.End_Date).toLocaleDateString()}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Travelers</span>
                  <span className="font-semibold text-slate-900">
                    {b.Travelers.length} Passenger{b.Travelers.length > 1 ? 's' : ''}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Hotel & Transport</span>
                  <span className="font-semibold text-slate-900 truncate block">
                    {b.Hotel_Reservation?.Hotel_Name}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Fare Paid</span>
                  <span className="font-extrabold text-slate-900 text-sm">
                    ₹{b.Pricing?.Total_Amount?.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Cancellation refund note if cancelled */}
              {b.Status === 'Cancelled' && b.Cancellation_Details && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-900 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    <span>
                      Refund of <strong>₹{b.Cancellation_Details.Refund_Amount?.toLocaleString()}</strong> ({b.Cancellation_Details.Refund_Percentage}) processed.
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-rose-700">
                    Fee: ₹{b.Cancellation_Details.Cancellation_Fee?.toLocaleString()}
                  </span>
                </div>
              )}

              {/* Actions */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onViewTicket(b)}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition flex items-center gap-1.5 shadow-sm"
                  >
                    <Ticket className="w-3.5 h-3.5" />
                    <span>View Boarding Pass / E-Ticket</span>
                  </button>

                  <button
                    onClick={() => onViewInvoice(b)}
                    className="px-3.5 py-2 border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-semibold transition flex items-center gap-1.5"
                  >
                    <FileText className="w-3.5 h-3.5 text-slate-500" />
                    <span>Tax Invoice</span>
                  </button>
                </div>

                {b.Status === 'Confirmed' && (
                  <button
                    onClick={() => setCancellingBooking(b)}
                    className="px-3 py-2 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-xl text-xs font-semibold transition"
                  >
                    Cancel Booking & Request Refund
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Cancellation Confirmation Modal */}
      {cancellingBooking && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-slate-100 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center">
                <XCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">Cancel Tour Reservation</h3>
                <p className="text-xs text-slate-500">Booking #{cancellingBooking.Booking_ID}</p>
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs text-slate-700 space-y-1.5">
              <div className="font-bold text-slate-900">{cancellingBooking.Package_Title}</div>
              <p className="text-slate-500">
                Departure: {cancellingBooking.Travel_Dates.Start_Date} ({cancellingBooking.Travelers.length} travelers)
              </p>
              <div className="border-t border-slate-200 pt-1.5 text-[11px] text-slate-500">
                Cancellation Policy: &gt;7 days prior qualifies for 90% refund, 2-7 days 60%, under 48 hrs 25%.
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Reason for Cancellation</label>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                rows={2}
                className="w-full border border-slate-300 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-rose-500 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCancellingBooking(null)}
                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-100 transition"
              >
                Keep Booking
              </button>
              <button
                type="button"
                onClick={handleCancelSubmit}
                disabled={isSubmittingCancel}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition shadow"
              >
                {isSubmittingCancel ? 'Processing Cancellation...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
