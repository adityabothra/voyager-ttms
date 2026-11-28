import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Hotel, Truck, Calendar, User, CheckCircle2, 
  AlertCircle, ShieldCheck, Clock 
} from 'lucide-react';

export default function PartnerPortal() {
  const { user } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/inventory/partner/reservations')
      .then(r => r.json())
      .then(data => setReservations(data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const confirmReservation = (idx) => {
    const updated = [...reservations];
    if (updated[idx].Hotel) updated[idx].Hotel.Status = 'Confirmed by Partner';
    setReservations(updated);
  };

  return (
    <div className="space-y-6 pb-16">
      
      {/* Header */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div>
          <span className="text-xs font-mono bg-cyan-500/20 text-cyan-300 px-2.5 py-0.5 rounded border border-cyan-400/30 font-bold">
            Partner Operations
          </span>
          <h1 className="text-2xl font-black mt-1">Hospitality & Transit Partner Dashboard</h1>
          <p className="text-xs text-slate-300 mt-0.5">
            Logged in as <strong className="text-cyan-300">{user?.Profile_Details?.Name || 'Rajesh Mukherjee'}</strong> • Heritage Stays & Luxury Transit Ltd.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-bold rounded-full">
            Channel: Verified Partner Hub
          </span>
        </div>
      </div>

      {/* Reservations Table */}
      <div className="space-y-4">
        <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
          <Hotel className="w-5 h-5 text-cyan-600" /> Incoming Room & Transit Reservations
        </h2>

        {loading ? (
          <div className="h-48 bg-slate-100 rounded-2xl animate-pulse" />
        ) : reservations.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-6 text-slate-500 text-xs">
            No pending reservations to manage.
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-700 font-semibold uppercase">
                <tr>
                  <th className="p-3">Booking ID</th>
                  <th className="p-3">Guest Name</th>
                  <th className="p-3">Hotel Voucher Details</th>
                  <th className="p-3">Transit Fleet</th>
                  <th className="p-3">Dates</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-right">Allocation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {reservations.map((r, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-3 font-mono font-bold text-brand-700">{r.Booking_ID}</td>
                    <td className="p-3">
                      <div className="font-bold text-slate-900">{r.Customer_Name}</div>
                      <div className="text-[11px] text-slate-500">{r.Customer_Phone}</div>
                    </td>
                    <td className="p-3">
                      <div className="font-medium text-slate-900">{r.Hotel?.Hotel_Name}</div>
                      <div className="text-[11px] font-mono text-cyan-700">{r.Hotel?.Voucher_Code} ({r.Hotel?.Room_Type})</div>
                    </td>
                    <td className="p-3">
                      <div className="text-slate-800">{r.Transport?.Vehicle_Name}</div>
                      <div className="text-[11px] font-mono text-slate-500">{r.Transport?.Vehicle_Number}</div>
                    </td>
                    <td className="p-3 font-mono text-slate-600">{r.Travel_Dates?.Start_Date}</td>
                    <td className="p-3 text-center">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {r.Hotel?.Status || 'Confirmed'}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => confirmReservation(idx)}
                        className="px-3 py-1 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-xs font-semibold transition"
                      >
                        Re-confirm
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
