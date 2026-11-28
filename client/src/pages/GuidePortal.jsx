import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Compass, Users, Calendar, MapPin, CheckCircle2, 
  Phone, Utensils, Clock, ChevronDown, ChevronUp, ShieldCheck 
} from 'lucide-react';

export default function GuidePortal() {
  const { user } = useAuth();
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedTourId, setExpandedTourId] = useState(null);

  useEffect(() => {
    fetch('/api/staff/guide/my-tours')
      .then(r => r.json())
      .then(data => {
        setTours(data || []);
        if (data.length) setExpandedTourId(data[0].Booking_ID);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6 pb-16">
      
      {/* Header */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div>
          <span className="text-xs font-mono bg-amber-500/20 text-amber-300 px-2.5 py-0.5 rounded border border-amber-400/30 font-bold">
            Tour Guide Portal
          </span>
          <h1 className="text-2xl font-black mt-1">Lead Tour Guide Command Center</h1>
          <p className="text-xs text-slate-300 mt-0.5">
            Logged in as <strong className="text-amber-300">{user?.Profile_Details?.Name || 'Rahul Verma'}</strong> • Himalayan Heritage Specialist
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-bold rounded-full">
            Duty Status: Ready for Expedition
          </span>
        </div>
      </div>

      {/* Assigned Tours List */}
      <div className="space-y-4">
        <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
          <Compass className="w-5 h-5 text-brand-600" /> Assigned Expeditions & Tourist Manifest
        </h2>

        {loading ? (
          <div className="h-64 bg-slate-100 rounded-2xl animate-pulse" />
        ) : tours.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-6 text-slate-500 text-xs">
            No active tour assignments currently linked to your profile.
          </div>
        ) : (
          tours.map((t) => {
            const isExpanded = expandedTourId === t.Booking_ID;
            return (
              <div
                key={t.Booking_ID}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm transition hover:border-slate-300"
              >
                {/* Header row */}
                <div
                  onClick={() => setExpandedTourId(isExpanded ? null : t.Booking_ID)}
                  className="p-5 flex flex-wrap items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/50"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold bg-slate-100 text-slate-800 px-2 py-0.5 rounded">
                        {t.Booking_ID}
                      </span>
                      <span className="text-xs text-slate-400">
                        {t.Travel_Dates.Start_Date} to {t.Travel_Dates.End_Date} ({t.Travel_Dates.Duration})
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-base mt-1">{t.Package_Title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-brand-500" />
                      <span>{t.Destination}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="bg-emerald-50 text-emerald-700 font-bold text-xs px-2.5 py-1 rounded-full border border-emerald-200">
                        {t.Travelers?.length} Passengers
                      </span>
                    </div>
                    {isExpanded ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="p-5 border-t border-slate-100 bg-slate-50/50 space-y-5">
                    
                    {/* Passenger Manifest */}
                    <div>
                      <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700 mb-2 flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-brand-600" />
                        Tourist Manifest & Contact Records
                      </h4>
                      <div className="overflow-x-auto border border-slate-200 rounded-xl bg-white">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-100 text-slate-600 font-semibold uppercase">
                            <tr>
                              <th className="p-2.5">Passenger</th>
                              <th className="p-2.5">Age/Gender</th>
                              <th className="p-2.5">Seat</th>
                              <th className="p-2.5">ID Verification</th>
                              <th className="p-2.5">Lead Contact</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
                            {t.Travelers?.map((p, idx) => (
                              <tr key={idx} className="hover:bg-slate-50">
                                <td className="p-2.5 font-bold text-slate-900">{p.Name}</td>
                                <td className="p-2.5">{p.Age} / {p.Gender}</td>
                                <td className="p-2.5 font-mono font-bold text-brand-700">{p.Seat_No}</td>
                                <td className="p-2.5 font-mono text-slate-500">{p.ID_Proof}</td>
                                <td className="p-2.5 font-mono text-slate-700">
                                  {t.Lead_Customer?.Phone || '+91 98305 24034'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Day by Day Briefing */}
                    <div>
                      <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700 mb-2 flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-brand-600" />
                        Guide Itinerary & Activity Timeline
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        {t.Itinerary?.map((item, i) => (
                          <div key={i} className="p-3 bg-white border border-slate-200 rounded-xl space-y-1">
                            <div className="font-bold text-slate-900">
                              Day {item.Day}: {item.Title}
                            </div>
                            <p className="text-slate-600 text-[11px] leading-relaxed">
                              {item.Description}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
