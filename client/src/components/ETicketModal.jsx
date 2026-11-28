import React from 'react';
import { 
  X, Printer, Download, Compass, QrCode, ShieldCheck, 
  MapPin, Calendar, Clock, Hotel, Truck, UserCheck, PhoneCall 
} from 'lucide-react';

export default function ETicketModal({ booking, isOpen, onClose }) {
  if (!isOpen || !booking) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[95vh] flex flex-col overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Modal Top Bar (Hidden during print) */}
        <div className="no-print p-4 bg-slate-900 text-white flex justify-between items-center border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold">Official E-Ticket & Accommodation Voucher</span>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={`/api/download/ticket/${booking.Booking_ID}`}
              download={`ETicket-${booking.Booking_ID}.html`}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shadow"
              title="Download standalone offline HTML boarding pass"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Pass</span>
            </a>
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shadow"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Pass</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Ticket Content Container */}
        <div id="printable-ticket" className="p-6 sm:p-8 overflow-y-auto flex-1 bg-white text-slate-800 space-y-6">
          
          {/* Main Boarding Pass Wrapper */}
          <div className="border-2 border-slate-800 rounded-2xl overflow-hidden shadow-lg relative bg-white">
            
            {/* Ticket Header */}
            <div className="bg-slate-900 text-white p-5 flex flex-wrap justify-between items-center gap-4 border-b-2 border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-brand-600 text-white flex items-center justify-center font-bold">
                  <Compass className="w-7 h-7" />
                </div>
                <div>
                  <h1 className="text-xl font-extrabold tracking-wide">VOYAGER TRAVEL PASS & VOUCHER</h1>
                  <p className="text-xs text-slate-300">Voyager TTMS • Official Boarding Pass & Accommodation Voucher</p>
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs text-slate-400 font-mono">TICKET NUMBER</div>
                <div className="text-sm font-mono font-bold text-amber-400">{booking.E_Ticket?.Ticket_ID || 'TCK-2026-9001'}</div>
                <div className="text-[11px] text-slate-400">Booking Ref: {booking.Booking_ID}</div>
              </div>
            </div>

            {/* Ticket Body: Two Column (Left Details, Right Boarding Stub) */}
            <div className="grid grid-cols-1 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x-2 divide-dashed divide-slate-300">
              
              {/* Left Column (3 Spans) */}
              <div className="lg:col-span-3 p-6 space-y-5">
                
                {/* Tour Title & Status */}
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-brand-600 bg-brand-50 px-2 py-0.5 rounded">
                      Confirmed Expedition
                    </span>
                    <h2 className="text-lg font-extrabold text-slate-900 mt-1">{booking.Package_Title}</h2>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="bg-emerald-100 text-emerald-800 font-bold text-xs px-3 py-1 rounded-full border border-emerald-300">
                      CONFIRMED & ISSUED
                    </span>
                  </div>
                </div>

                {/* Date & Destination Row */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Departure Date</span>
                    <span className="font-bold text-slate-900 text-sm">
                      {new Date(booking.Travel_Dates.Start_Date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Return Date</span>
                    <span className="font-bold text-slate-900 text-sm">
                      {new Date(booking.Travel_Dates.End_Date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Duration</span>
                    <span className="font-bold text-slate-900 text-sm">{booking.Travel_Dates.Duration}</span>
                  </div>
                </div>

                {/* Passenger Manifest */}
                <div>
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700 mb-2">
                    Verified Passenger Manifest ({booking.Travelers?.length} Travelers)
                  </h4>
                  <div className="overflow-x-auto border border-slate-200 rounded-lg">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100 text-slate-600 font-semibold">
                        <tr>
                          <th className="p-2">Passenger Name</th>
                          <th className="p-2">Age/Gender</th>
                          <th className="p-2">Seat #</th>
                          <th className="p-2">ID Proof</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {booking.Travelers?.map((t, i) => (
                          <tr key={i} className="hover:bg-slate-50">
                            <td className="p-2 font-semibold text-slate-900">{t.Name}</td>
                            <td className="p-2">{t.Age} yrs / {t.Gender}</td>
                            <td className="p-2 font-mono font-bold text-brand-700">{t.Seat_No}</td>
                            <td className="p-2 font-mono text-slate-500">{t.ID_Proof}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Hotel & Transport Allocation Vouchers */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {/* Hotel Voucher */}
                  <div className="border border-slate-200 rounded-xl p-3 bg-slate-50">
                    <div className="font-bold text-slate-900 flex items-center gap-1.5 mb-1">
                      <Hotel className="w-3.5 h-3.5 text-brand-600" />
                      <span>Accommodation Voucher</span>
                    </div>
                    <p className="text-slate-700 font-medium">{booking.Hotel_Reservation?.Hotel_Name}</p>
                    <p className="text-slate-500 text-[11px]">Room: {booking.Hotel_Reservation?.Room_Type}</p>
                    <p className="text-[11px] font-mono text-brand-700 mt-1">
                      Voucher Code: {booking.Hotel_Reservation?.Voucher_Code}
                    </p>
                  </div>

                  {/* Transport Voucher */}
                  <div className="border border-slate-200 rounded-xl p-3 bg-slate-50">
                    <div className="font-bold text-slate-900 flex items-center gap-1.5 mb-1">
                      <Truck className="w-3.5 h-3.5 text-brand-600" />
                      <span>Dedicated Transport & Chauffeur</span>
                    </div>
                    <p className="text-slate-700 font-medium">{booking.Transport_Reservation?.Vehicle_Name}</p>
                    <p className="text-slate-500 text-[11px]">Reg: {booking.Transport_Reservation?.Vehicle_Number}</p>
                    <p className="text-slate-700 text-[11px] mt-1">
                      Chauffeur: <span className="font-semibold">{booking.Transport_Reservation?.Driver_Name}</span> ({booking.Transport_Reservation?.Driver_Phone})
                    </p>
                  </div>
                </div>

                {/* Tour Guide & Helpline */}
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs p-3 bg-brand-50/50 rounded-xl border border-brand-200">
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-brand-700" />
                    <span>
                      Assigned Guide: <strong className="text-slate-900">{booking.Guide_Assignment?.Guide_Name}</strong> ({booking.Guide_Assignment?.Languages})
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-slate-600 font-mono text-[11px]">
                    <PhoneCall className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Emergency: +91 98300 11223</span>
                  </div>
                </div>

              </div>

              {/* Right Column: Boarding Pass Stub */}
              <div className="p-6 bg-slate-50 flex flex-col justify-between items-center text-center space-y-4">
                <div>
                  <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">BOARDING PASS</div>
                  <div className="text-xs font-mono font-bold text-slate-900 mt-1">{booking.Booking_ID}</div>
                </div>

                {/* Simulated QR Code */}
                <div className="p-3 bg-white rounded-xl border-2 border-slate-800 shadow-sm">
                  <div className="w-32 h-32 flex flex-col items-center justify-center bg-slate-100 rounded border border-dashed border-slate-300 p-2">
                    <QrCode className="w-20 h-20 text-slate-800" />
                    <span className="text-[9px] font-mono text-slate-500 mt-1">SCAN FOR GATE PASS</span>
                  </div>
                </div>

                {/* Barcode effect */}
                <div className="w-full">
                  <div className="h-8 bg-slate-800 flex items-center justify-center rounded text-white text-[9px] font-mono tracking-widest overflow-hidden">
                    ||| | |||| || | ||||| || ||| |||| | ||
                  </div>
                  <div className="text-[9px] font-mono text-slate-400 mt-1">
                    AUTH-HASH: 8942-TMSL-2026
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-2 w-full text-[10px] text-slate-500">
                  <p className="font-semibold text-slate-700">Reporting Time:</p>
                  <p>2 Hours Prior at Origin Hub</p>
                </div>
              </div>

            </div>

            {/* Ticket Footer / Security Watermark */}
            <div className="bg-slate-100 px-6 py-3 border-t border-slate-200 flex flex-wrap justify-between items-center text-[10px] text-slate-500">
              <span>Verified under Voyager Automated Reservation Protocol</span>
              <span className="font-mono">Voyager Travel Systems • Electronic Pass Protocol • Gate Pass Auth</span>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
