import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import confetti from 'canvas-confetti';
import { 
  X, Check, AlertCircle, Calendar, Users, CreditCard, 
  ShieldCheck, Sparkles, ArrowRight, ArrowLeft, Tag, 
  Hotel, Truck, QrCode, CheckCircle2, Loader2, FileText
} from 'lucide-react';

export default function BookingModal({ pkg, initialDate, isOpen, onClose, onBookingSuccess }) {
  const { user } = useAuth();

  // Wizard Steps: 1: Availability & Date -> 2: Travelers -> 3: Hotel & Transport -> 4: Payment -> 5: Confirmed
  const [step, setStep] = useState(1);
  const [selectedDate, setSelectedDate] = useState(initialDate || pkg?.Available_Dates[0] || '');
  const [travelerCount, setTravelerCount] = useState(1);
  const [availabilityStatus, setAvailabilityStatus] = useState(null);
  const [checkingAvailability, setCheckingAvailability] = useState(false);

  // Travelers Details (0.3.2.1 Verify Details)
  const [travelers, setTravelers] = useState([
    {
      Name: user?.Profile_Details?.Name || 'Rahul Sharma',
      Age: 26,
      Gender: 'Male',
      ID_Proof: user?.Profile_Details?.Passport_ID || 'P9820194',
      Meal_Preference: 'Vegetarian'
    }
  ]);

  // Hotel & Transport options
  const [hotelOptions, setHotelOptions] = useState([]);
  const [transportOptions, setTransportOptions] = useState([]);
  const [selectedHotelId, setSelectedHotelId] = useState('');
  const [selectedRoomType, setSelectedRoomType] = useState('');
  const [selectedTransportId, setSelectedTransportId] = useState('');

  // Payment & Billing (Process 0.5)
  const [couponCode, setCouponCode] = useState('ADITYA2026');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI'); // UPI | CARD | NETBANKING
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (pkg) {
      setSelectedDate(initialDate || pkg.Available_Dates[0]);
      // Fetch hotels & transports
      fetch(`/api/packages/${pkg.Package_ID}`)
        .then(r => r.json())
        .then(data => {
          if (data.suggestedHotels) {
            setHotelOptions(data.suggestedHotels);
            if (data.suggestedHotels[0]) {
              setSelectedHotelId(data.suggestedHotels[0].Hotel_ID);
              setSelectedRoomType(data.suggestedHotels[0].Room_Types[0]?.Type || 'Deluxe');
            }
          }
          if (data.suggestedTransports) {
            setTransportOptions(data.suggestedTransports);
            if (data.suggestedTransports[0]) {
              setSelectedTransportId(data.suggestedTransports[0].Transport_ID);
            }
          }
        })
        .catch(console.error);
    }
  }, [pkg, initialDate]);

  // Adjust travelers array when count changes
  const handleTravelerCountChange = (newCount) => {
    const count = Math.max(1, Math.min(10, newCount));
    setTravelerCount(count);
    const updated = [...travelers];
    while (updated.length < count) {
      const idx = updated.length;
      // autofill from saved travelers if available
      const saved = user?.Profile_Details?.Saved_Travelers?.[idx];
      updated.push({
        Name: saved?.Name || `Traveler ${idx + 1}`,
        Age: saved?.Age || 25,
        Gender: saved?.Gender || 'Female',
        ID_Proof: saved?.ID_Proof || `GOVT-ID-${Math.floor(1000 + Math.random() * 9000)}`,
        Meal_Preference: 'Standard'
      });
    }
    while (updated.length > count) {
      updated.pop();
    }
    setTravelers(updated);
  };

  const updateTraveler = (index, field, value) => {
    const updated = [...travelers];
    updated[index][field] = value;
    setTravelers(updated);
  };

  // Step 1: Check Availability (Process 0.3.1)
  const verifyAvailability = async () => {
    setCheckingAvailability(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/bookings/check-availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          packageId: pkg.Package_ID,
          travelDate: selectedDate,
          travelerCount
        })
      });
      const data = await res.json();
      if (res.ok && data.available) {
        setAvailabilityStatus(data);
        setStep(2); // Proceed to traveler details
      } else {
        setErrorMsg(data.error || 'Seat capacity unavailable for selected dates.');
      }
    } catch (err) {
      setErrorMsg('Failed to check seat availability with Package Master.');
    } finally {
      setCheckingAvailability(false);
    }
  };

  // Step 2 -> Step 3: Validate Traveler info
  const proceedToHotelTransport = () => {
    for (let i = 0; i < travelers.length; i++) {
      if (!travelers[i].Name || travelers[i].Name.trim() === '') {
        setErrorMsg(`Please enter full name for traveler #${i + 1}`);
        return;
      }
    }
    setErrorMsg('');
    setStep(3);
  };

  // Apply Coupon
  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponError('');
    try {
      const baseRate = pkg.Discount_Price || pkg.Price;
      const subtotal = baseRate * travelerCount;

      const res = await fetch('/api/payments/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: couponCode,
          amount: subtotal
        })
      });
      const data = await res.json();
      if (res.ok && data.valid) {
        setAppliedCoupon(data);
      } else {
        setCouponError(data.error || 'Invalid or expired coupon.');
      }
    } catch (err) {
      setCouponError('Error verifying coupon.');
    }
  };

  // Pricing breakdown calculations
  const baseRate = pkg?.Discount_Price || pkg?.Price || 0;
  const subtotal = baseRate * travelerCount;
  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const gstTax = Number((taxableAmount * 0.05).toFixed(2));
  const finalTotal = Number((taxableAmount + gstTax).toFixed(2));

  // Step 4: Execute Payment & Complete Booking (0.3.2.2 & 0.3.2.3)
  const handleFinalBooking = async () => {
    setIsProcessingPayment(true);
    setErrorMsg('');

    try {
      const payload = {
        customerId: user?.User_ID || 'USR-CUST-01',
        customerName: user?.Profile_Details?.Name || travelers[0]?.Name || 'Rahul Sharma',
        customerEmail: user?.Profile_Details?.Email || user?.Username || 'customer@ttms.com',
        customerPhone: user?.Profile_Details?.Phone || '+91 98305 24034',
        packageId: pkg.Package_ID,
        travelDate: selectedDate,
        travelers,
        hotelId: selectedHotelId,
        roomType: selectedRoomType,
        transportId: selectedTransportId,
        couponCode: appliedCoupon?.code || '',
        paymentMethod: `Payment Gateway - ${paymentMethod}`
      };

      const res = await fetch('/api/bookings/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setConfirmedBooking(data.booking);
        setStep(5);
        // Confetti celebration
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
        if (onBookingSuccess) {
          onBookingSuccess(data.booking);
        }
      } else {
        setErrorMsg(data.error || 'Booking reservation could not be processed.');
      }
    } catch (err) {
      setErrorMsg('Failed to communicate with Booking Master engine.');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  if (!isOpen || !pkg) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Wizard Header */}
        <div className="bg-slate-900 text-white p-5 border-b border-slate-800 flex justify-between items-center">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono bg-brand-500/20 text-brand-300 px-2 py-0.5 rounded border border-brand-400/30">
                Tour Booking
              </span>
              <span className="text-xs text-slate-400">Step {step} of 5</span>
            </div>
            <h2 className="text-lg font-bold truncate max-w-md">{pkg.Title}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Wizard Progress Bar */}
        <div className="bg-slate-100 px-6 py-2.5 flex items-center justify-between text-xs font-semibold text-slate-500 border-b border-slate-200">
          <div className={`flex items-center gap-1.5 ${step >= 1 ? 'text-brand-600 font-bold' : ''}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step >= 1 ? 'bg-brand-600 text-white' : 'bg-slate-200'}`}>1</span>
            <span className="hidden sm:inline">Availability</span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-slate-300" />
          <div className={`flex items-center gap-1.5 ${step >= 2 ? 'text-brand-600 font-bold' : ''}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step >= 2 ? 'bg-brand-600 text-white' : 'bg-slate-200'}`}>2</span>
            <span className="hidden sm:inline">Travelers</span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-slate-300" />
          <div className={`flex items-center gap-1.5 ${step >= 3 ? 'text-brand-600 font-bold' : ''}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step >= 3 ? 'bg-brand-600 text-white' : 'bg-slate-200'}`}>3</span>
            <span className="hidden sm:inline">Stay & Travel</span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-slate-300" />
          <div className={`flex items-center gap-1.5 ${step >= 4 ? 'text-brand-600 font-bold' : ''}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step >= 4 ? 'bg-brand-600 text-white' : 'bg-slate-200'}`}>4</span>
            <span className="hidden sm:inline">Payment</span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-slate-300" />
          <div className={`flex items-center gap-1.5 ${step >= 5 ? 'text-emerald-600 font-bold' : ''}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step >= 5 ? 'bg-emerald-600 text-white' : 'bg-slate-200'}`}>5</span>
            <span className="hidden sm:inline">E-Ticket</span>
          </div>
        </div>

        {/* Global Error Banner */}
        {errorMsg && (
          <div className="bg-rose-50 border-b border-rose-200 p-3 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Wizard Body */}
        <div className="p-6 overflow-y-auto flex-1 text-sm text-slate-700">

          {/* STEP 1: CHECK AVAILABILITY */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="bg-brand-50 border border-brand-200 rounded-xl p-4">
                <h3 className="font-bold text-brand-900 text-sm flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-brand-600" />
                  Check Package Availability & Dates
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  Select your intended departure date and passenger count to verify live seat availability.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Select Departure Date
                  </label>
                  <select
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 bg-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  >
                    {pkg.Available_Dates?.map((d) => (
                      <option key={d} value={d}>
                        {new Date(d).toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' })}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Number of Travelers
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleTravelerCountChange(travelerCount - 1)}
                      className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold text-lg text-slate-700 flex items-center justify-center transition"
                    >
                      -
                    </button>
                    <span className="font-extrabold text-lg text-slate-900 w-12 text-center">
                      {travelerCount}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleTravelerCountChange(travelerCount + 1)}
                      className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold text-lg text-slate-700 flex items-center justify-center transition"
                    >
                      +
                    </button>
                    <span className="text-xs text-slate-500">
                      ({pkg.Available_Seats} seats remaining)
                    </span>
                  </div>
                </div>
              </div>

              {/* Package Summary Box */}
              <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-500">Duration:</span>{' '}
                  <span className="font-semibold text-slate-800">{pkg.Duration}</span>
                </div>
                <div>
                  <span className="text-slate-500">Base Fare:</span>{' '}
                  <span className="font-semibold text-slate-800">₹{(pkg.Discount_Price || pkg.Price).toLocaleString()} / person</span>
                </div>
                <div>
                  <span className="text-slate-500">Estimated Total:</span>{' '}
                  <span className="font-extrabold text-slate-900 text-sm">₹{((pkg.Discount_Price || pkg.Price) * travelerCount).toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: VERIFY DETAILS */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="bg-brand-50 border border-brand-200 rounded-xl p-4">
                <h3 className="font-bold text-brand-900 text-sm flex items-center gap-2">
                  <Users className="w-4 h-4 text-brand-600" />
                  Traveler Information & Identity Documents
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  Enter details for each passenger including name, age, and government ID or Passport proof.
                </p>
              </div>

              <div className="space-y-4">
                {travelers.map((t, idx) => (
                  <div key={idx} className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="font-bold text-xs uppercase tracking-wider text-slate-800">
                        {idx === 0 ? 'Lead Traveler (#1)' : `Co-Traveler (#${idx + 1})`}
                      </span>
                      <span className="text-[11px] font-mono text-brand-600 bg-brand-50 px-2 py-0.5 rounded">
                        Seat Assignment: {idx + 1}{idx % 2 === 0 ? 'A' : 'B'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Full Name</label>
                        <input
                          type="text"
                          required
                          value={t.Name}
                          onChange={(e) => updateTraveler(idx, 'Name', e.target.value)}
                          placeholder="Passenger Name"
                          className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Age</label>
                        <input
                          type="number"
                          min="1"
                          max="110"
                          required
                          value={t.Age}
                          onChange={(e) => updateTraveler(idx, 'Age', e.target.value)}
                          className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Gender</label>
                        <select
                          value={t.Gender}
                          onChange={(e) => updateTraveler(idx, 'Gender', e.target.value)}
                          className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Govt ID / Passport Number</label>
                        <input
                          type="text"
                          value={t.ID_Proof}
                          onChange={(e) => updateTraveler(idx, 'ID_Proof', e.target.value)}
                          placeholder="Aadhaar / Voter ID / Passport"
                          className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Meal Preference</label>
                        <select
                          value={t.Meal_Preference}
                          onChange={(e) => updateTraveler(idx, 'Meal_Preference', e.target.value)}
                          className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
                        >
                          <option value="Vegetarian">Vegetarian</option>
                          <option value="Non-Vegetarian">Non-Vegetarian</option>
                          <option value="Jain / Satvik">Jain / Satvik</option>
                          <option value="Standard">Standard</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 3: HOTEL & TRANSPORT */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="bg-brand-50 border border-brand-200 rounded-xl p-4">
                <h3 className="font-bold text-brand-900 text-sm flex items-center gap-2">
                  <Hotel className="w-4 h-4 text-brand-600" />
                  Hotel & Transport Selection
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  Select your preferred accommodation tier and transport fleet for your journey.
                </p>
              </div>

              {/* Hotel Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Hotel className="w-4 h-4 text-brand-600" /> Hotel Accommodation
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {hotelOptions.map((h) => (
                    <div
                      key={h.Hotel_ID}
                      onClick={() => {
                        setSelectedHotelId(h.Hotel_ID);
                        setSelectedRoomType(h.Room_Types[0]?.Type || 'Deluxe');
                      }}
                      className={`p-3.5 rounded-xl border-2 cursor-pointer transition ${
                        selectedHotelId === h.Hotel_ID
                          ? 'border-brand-600 bg-brand-50/50 shadow-sm'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="font-bold text-slate-900 text-xs">{h.Name}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{h.Destination} • {h.Star_Rating}★</div>
                      <div className="mt-2 text-[11px] text-slate-600 flex flex-wrap gap-1">
                        {h.Amenities?.slice(0, 3).map((a, i) => (
                          <span key={i} className="bg-slate-100 px-1.5 py-0.5 rounded">
                            {a}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Transport Fleet */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-brand-600" /> Transport Fleet & Driver
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {transportOptions.map((t) => (
                    <div
                      key={t.Transport_ID}
                      onClick={() => setSelectedTransportId(t.Transport_ID)}
                      className={`p-3.5 rounded-xl border-2 cursor-pointer transition ${
                        selectedTransportId === t.Transport_ID
                          ? 'border-brand-600 bg-brand-50/50 shadow-sm'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="font-bold text-slate-900 text-xs">{t.Type}</div>
                      <div className="text-[11px] font-mono text-slate-500 mt-0.5">Reg: {t.Vehicle_Number} (Cap: {t.Capacity})</div>
                      <div className="text-[11px] text-slate-600 mt-1">
                        Driver: <span className="font-medium text-slate-900">{t.Driver_Name}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: BILLING & PAYMENT */}
          {step === 4 && (
            <div className="space-y-6">
              <div className="bg-brand-50 border border-brand-200 rounded-xl p-4">
                <h3 className="font-bold text-brand-900 text-sm flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-brand-600" />
                  Itemized Tax Invoice & Payment
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  Review your fare breakdown with GST, apply promotional discounts, and complete payment.
                </p>
              </div>

              {/* Coupon Code Input */}
              <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-brand-600" /> Promotional Coupon
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="Enter Coupon (e.g. ADITYA2026)"
                    className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-mono font-bold uppercase focus:ring-2 focus:ring-brand-500 focus:outline-none flex-1"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition"
                  >
                    Apply Code
                  </button>
                </div>
                {appliedCoupon && (
                  <div className="mt-2 text-xs text-emerald-700 font-semibold flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Coupon {appliedCoupon.code} applied! Saved ₹{appliedCoupon.discountAmount.toLocaleString()}
                  </div>
                )}
                {couponError && (
                  <div className="mt-2 text-xs text-rose-600 font-semibold">
                    {couponError}
                  </div>
                )}
                <div className="mt-2 text-[11px] text-slate-400">
                  Try coupons: <span className="font-mono text-slate-600 font-bold">ADITYA2026</span> (₹2,000 off) or <span className="font-mono text-slate-600 font-bold">WELCOME10</span> (10% off)
                </div>
              </div>

              {/* Itemized Invoice Breakdown */}
              <div className="border border-slate-200 rounded-xl p-4 bg-white space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Base Package Rate ({travelerCount} traveler{travelerCount > 1 ? 's' : ''}):</span>
                  <span>₹{subtotal.toLocaleString()}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Discount ({appliedCoupon?.code}):</span>
                    <span>-₹{discountAmount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>GST (5% Government Tax):</span>
                  <span>₹{gstTax.toLocaleString()}</span>
                </div>
                <div className="border-t border-slate-200 pt-2 flex justify-between font-extrabold text-slate-900 text-base">
                  <span>Total Payable:</span>
                  <span className="text-brand-700">₹{finalTotal.toLocaleString()}</span>
                </div>
              </div>

              {/* Payment Methods */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Select Payment Method
                </label>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('UPI')}
                    className={`p-3 rounded-xl border text-center transition ${
                      paymentMethod === 'UPI'
                        ? 'border-brand-600 bg-brand-50 text-brand-900 font-bold shadow-sm'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <QrCode className="w-5 h-5 mx-auto mb-1 text-brand-600" />
                    <span className="text-xs">UPI / QR</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('CARD')}
                    className={`p-3 rounded-xl border text-center transition ${
                      paymentMethod === 'CARD'
                        ? 'border-brand-600 bg-brand-50 text-brand-900 font-bold shadow-sm'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <CreditCard className="w-5 h-5 mx-auto mb-1 text-brand-600" />
                    <span className="text-xs">Card</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('NETBANKING')}
                    className={`p-3 rounded-xl border text-center transition ${
                      paymentMethod === 'NETBANKING'
                        ? 'border-brand-600 bg-brand-50 text-brand-900 font-bold shadow-sm'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <ShieldCheck className="w-5 h-5 mx-auto mb-1 text-brand-600" />
                    <span className="text-xs">Net Banking</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: BOOKING CONFIRMED & E-TICKET */}
          {step === 5 && confirmedBooking && (
            <div className="space-y-6 text-center py-4">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div>
                <span className="text-xs font-mono bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full border border-emerald-200 font-bold">
                  Booking Confirmed
                </span>
                <h3 className="text-2xl font-extrabold text-slate-900 mt-2">
                  Tour Reservation Confirmed!
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Booking Reference: <span className="font-mono font-bold text-slate-900">{confirmedBooking.Booking_ID}</span>
                </p>
              </div>

              {/* Quick E-Ticket Summary */}
              <div className="border border-slate-200 rounded-2xl p-5 bg-slate-50 text-left space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div>
                    <div className="font-bold text-slate-900 text-sm">{confirmedBooking.Package_Title}</div>
                    <div className="text-xs text-slate-500">
                      Departure: {new Date(confirmedBooking.Travel_Dates.Start_Date).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
                      Status: {confirmedBooking.Status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs text-slate-600">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Lead Traveler</span>
                    <span className="font-semibold text-slate-800">{confirmedBooking.Customer_Name}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">E-Ticket Number</span>
                    <span className="font-mono font-semibold text-slate-800">{confirmedBooking.E_Ticket?.Ticket_ID}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Hotel Partner</span>
                    <span className="font-semibold text-slate-800">{confirmedBooking.Hotel_Reservation?.Hotel_Name}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Assigned Guide</span>
                    <span className="font-semibold text-slate-800">{confirmedBooking.Guide_Assignment?.Guide_Name}</span>
                  </div>
                </div>
              </div>

              <div className="text-xs text-slate-500">
                You can view, print, or download your official boarding pass and tax invoice anytime from "My Bookings & E-Tickets".
              </div>
            </div>
          )}

        </div>

        {/* Wizard Footer Navigation */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          {step > 1 && step < 5 ? (
            <button
              onClick={() => { setErrorMsg(''); setStep(step - 1); }}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-100 transition flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </button>
          ) : (
            <button
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-100 transition"
            >
              Cancel
            </button>
          )}

          {/* Forward Action Buttons */}
          {step === 1 && (
            <button
              onClick={verifyAvailability}
              disabled={checkingAvailability}
              className="px-6 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow"
            >
              {checkingAvailability && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Verify Availability & Continue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          {step === 2 && (
            <button
              onClick={proceedToHotelTransport}
              className="px-6 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow"
            >
              <span>Confirm Travelers & Select Stay</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          {step === 3 && (
            <button
              onClick={() => { setErrorMsg(''); setStep(4); }}
              className="px-6 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow"
            >
              <span>Proceed to Invoicing & Payment</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          {step === 4 && (
            <button
              onClick={handleFinalBooking}
              disabled={isProcessingPayment}
              className="px-7 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold transition flex items-center gap-2 shadow-md hover:shadow-lg"
            >
              {isProcessingPayment ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing Payment Gateway...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Pay ₹{finalTotal.toLocaleString()} & Issue E-Ticket</span>
                </>
              )}
            </button>
          )}

          {step === 5 && (
            <button
              onClick={onClose}
              className="px-6 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition"
            >
              Done & View Trips
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
