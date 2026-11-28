import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Truck, Navigation, MapPin, Users, Phone, CheckCircle2, 
  Clock, ShieldCheck, AlertCircle 
} from 'lucide-react';

export default function DriverPortal() {
  const { user } = useAuth();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/staff/driver/my-trips')
      .then(r => r.json())
      .then(data => setTrips(data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const updateTripStatus = (tripIndex, newStatus) => {
    const updated = [...trips];
    updated[tripIndex].Status = newStatus;
    setTrips(updated);
  };

  return (
    <div className="space-y-6 pb-16">
      
      {/* Header */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div>
          <span className="text-xs font-mono bg-orange-500/20 text-orange-300 px-2.5 py-0.5 rounded border border-orange-400/30 font-bold">
            Driver & Transport Portal
          </span>
          <h1 className="text-2xl font-black mt-1">Chauffeur & Fleet Dispatch Console</h1>
          <p className="text-xs text-slate-300 mt-0.5">
            Logged in as <strong className="text-orange-300">{user?.Profile_Details?.Name || 'Vikram Singh'}</strong> • Vehicle: Toyota Innova Crysta AC (WB-06-AZ-9988)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-bold rounded-full">
            License Validated: DL-IND-WB-2021-99881
          </span>
        </div>
      </div>

      {/* Trips */}
      <div className="space-y-4">
        <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
          <Navigation className="w-5 h-5 text-orange-600" /> Assigned Passenger Trips & Pickup Routes
        </h2>

        {loading ? (
          <div className="h-48 bg-slate-100 rounded-2xl animate-pulse" />
        ) : trips.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-6 text-slate-500 text-xs">
            No driving duties scheduled for your assigned vehicle.
          </div>
        ) : (
          trips.map((trip, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 hover:border-slate-300 transition"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold bg-orange-50 text-orange-800 px-2.5 py-0.5 rounded border border-orange-200">
                      {trip.Trip_ID}
                    </span>
                    <span className="text-xs text-slate-400">
                      Booking #{trip.Booking_ID} • Departure: {trip.Travel_Dates.Start_Date}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-base mt-1">{trip.Package_Title}</h3>
                </div>

                <div>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                    trip.Status === 'Completed'
                      ? 'bg-emerald-100 text-emerald-800'
                      : trip.Status === 'En Route'
                      ? 'bg-blue-100 text-blue-800 animate-pulse'
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    Status: {trip.Status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-600">
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Lead Passenger</span>
                  <span className="font-bold text-slate-900">{trip.Customer_Name}</span>
                  <div className="flex items-center gap-1 text-slate-500 font-mono mt-1">
                    <Phone className="w-3 h-3 text-emerald-600" />
                    <span>{trip.Customer_Phone}</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Assigned Fleet</span>
                  <span className="font-bold text-slate-900">{trip.Vehicle}</span>
                  <span className="font-mono text-slate-500 block mt-1">{trip.Vehicle_Number}</span>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Pickup & Capacity</span>
                  <span className="font-bold text-slate-900">{trip.Pickup_Point}</span>
                  <span className="text-slate-500 block mt-1">{trip.Passengers_Count} Passenger Seats Booked</span>
                </div>
              </div>

              {/* Status Update Buttons */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                <span className="text-slate-500 font-medium">Update Live Duty Status:</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => updateTripStatus(idx, 'Passenger Picked Up')}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-semibold transition"
                  >
                    Passenger Picked Up
                  </button>
                  <button
                    onClick={() => updateTripStatus(idx, 'En Route')}
                    className="px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg font-semibold transition"
                  >
                    En Route
                  </button>
                  <button
                    onClick={() => updateTripStatus(idx, 'Completed')}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold transition shadow"
                  >
                    Trip Completed
                  </button>
                </div>
              </div>

            </div>
          ))
        )}
      </div>

    </div>
  );
}
