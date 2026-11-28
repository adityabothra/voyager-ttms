import React from 'react';
import { X, Printer, Compass, CheckCircle2, ShieldCheck, Download } from 'lucide-react';

export default function InvoiceModal({ booking, isOpen, onClose }) {
  if (!isOpen || !booking) return null;

  const handlePrint = () => {
    window.print();
  };

  const pricing = booking.Pricing || {};
  const isRefunded = booking.Status === 'Cancelled';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Top Control Bar (Hidden on print) */}
        <div className="no-print p-4 bg-slate-900 text-white flex justify-between items-center border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold">Tax Invoice & Payment Receipt</span>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={`/api/download/invoice/${booking.Booking_ID}`}
              download={`Invoice-${booking.Booking_ID}.html`}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shadow"
              title="Download standalone offline Tax Invoice HTML"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Invoice</span>
            </a>
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shadow"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Invoice</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Invoice Printable Sheet */}
        <div id="printable-ticket" className="p-8 overflow-y-auto flex-1 bg-white text-slate-800 space-y-6">
          
          {/* Invoice Header */}
          <div className="flex justify-between items-start border-b border-slate-200 pb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-brand-600 text-white flex items-center justify-center font-bold">
                <Compass className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-slate-900">VOYAGER TRAVELS</h1>
                <p className="text-xs text-slate-500">Tour & Travel Management System</p>
                <p className="text-xs text-slate-400">Suite 500, Central Travel Plaza, Sector V</p>
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs uppercase font-bold text-slate-400 tracking-wider">TAX INVOICE</div>
              <div className="text-lg font-mono font-bold text-slate-900">
                INV-2026-{booking.Booking_ID.slice(-4)}
              </div>
              <div className="text-xs text-slate-500 mt-1">
                Date: {new Date(booking.Created_At).toLocaleDateString()}
              </div>
            </div>
          </div>

          {/* Billed To / Tour Reference */}
          <div className="grid grid-cols-2 gap-6 text-xs">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <span className="font-bold text-slate-400 uppercase tracking-wider block mb-1">Billed To</span>
              <div className="font-bold text-slate-900 text-sm">{booking.Customer_Name}</div>
              <div className="text-slate-600 mt-0.5">{booking.Customer_Email}</div>
              <div className="text-slate-600">{booking.Customer_Phone}</div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <span className="font-bold text-slate-400 uppercase tracking-wider block mb-1">Booking Reference</span>
              <div className="font-mono font-bold text-brand-700 text-sm">{booking.Booking_ID}</div>
              <div className="text-slate-800 font-medium mt-0.5">{booking.Package_Title}</div>
              <div className="text-slate-500">Departure: {booking.Travel_Dates.Start_Date}</div>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-700 font-semibold uppercase">
                <tr>
                  <th className="p-3">Description</th>
                  <th className="p-3 text-center">Qty / Persons</th>
                  <th className="p-3 text-right">Unit Fare</th>
                  <th className="p-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="p-3">
                    <div className="font-bold text-slate-900">{booking.Package_Title}</div>
                    <div className="text-[11px] text-slate-500">
                      Hotel stay, transport transfers, itinerary excursions & meals as per package
                    </div>
                  </td>
                  <td className="p-3 text-center font-bold">{pricing.Travelers_Count || 1}</td>
                  <td className="p-3 text-right">₹{(pricing.Base_Fare_Per_Person || 0).toLocaleString()}</td>
                  <td className="p-3 text-right font-semibold">₹{(pricing.Subtotal || 0).toLocaleString()}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Calculations Summary */}
          <div className="flex justify-end text-xs">
            <div className="w-72 space-y-2">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal:</span>
                <span>₹{(pricing.Subtotal || 0).toLocaleString()}</span>
              </div>
              {pricing.Discount_Amount > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Discount ({pricing.Discount_Code || 'PROMO'}):</span>
                  <span>-₹{pricing.Discount_Amount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Taxable Amount:</span>
                <span>₹{(pricing.Taxable_Amount || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>CGST (2.5%):</span>
                <span>₹{((pricing.GST_Tax_5_Percent || 0) / 2).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>SGST (2.5%):</span>
                <span>₹{((pricing.GST_Tax_5_Percent || 0) / 2).toFixed(2)}</span>
              </div>
              <div className="border-t-2 border-slate-900 pt-2 flex justify-between font-extrabold text-base text-slate-900">
                <span>Grand Total:</span>
                <span>₹{(pricing.Total_Amount || 0).toLocaleString()}</span>
              </div>

              {isRefunded && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-800 text-[11px] space-y-1 mt-3">
                  <div className="font-bold text-xs">Booking Cancelled & Refunded</div>
                  <div className="flex justify-between">
                    <span>Refunded Amount:</span>
                    <span className="font-bold">₹{booking.Cancellation_Details?.Refund_Amount?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Cancellation Fee:</span>
                    <span>₹{booking.Cancellation_Details?.Cancellation_Fee?.toLocaleString()}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Payment Status Stamp */}
          <div className="border-t border-slate-200 pt-4 flex justify-between items-center text-xs">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <span className="text-slate-600">
                Payment Status: <strong className="text-emerald-700">{booking.Payment_Status || 'Completed'}</strong> (Ref: {booking.Payment_ID})
              </span>
            </div>
            <div className="text-slate-400 font-mono text-[11px]">
              Computer Generated Tax Invoice • No Physical Signature Required
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
