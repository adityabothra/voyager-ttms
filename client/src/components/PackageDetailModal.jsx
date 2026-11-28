import React, { useState } from 'react';
import { 
  X, Star, MapPin, Calendar, Users, Check, AlertCircle, 
  Hotel, Truck, Clock, Utensils, MessageSquare, Send, Sparkles 
} from 'lucide-react';

export default function PackageDetailModal({ pkg, isOpen, onClose, onBook }) {
  const [activeTab, setActiveTab] = useState('itinerary');
  const [selectedDate, setSelectedDate] = useState(pkg?.Available_Dates[0] || '');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);

  if (!isOpen || !pkg) return null;

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;

    try {
      const res = await fetch(`/api/packages/${pkg.Package_ID}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rating: reviewRating,
          comment: reviewComment,
          author: reviewAuthor || 'Verified Traveler'
        })
      });

      if (res.ok) {
        setReviewSuccess(true);
        setReviewComment('');
        setTimeout(() => setReviewSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Image Gallery */}
        <div className="relative h-64 sm:h-80 bg-slate-900 overflow-hidden">
          <img
            src={pkg.Image_Url}
            alt={pkg.Title}
            className="w-full h-full object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-transparent" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-black/40 hover:bg-black/60 text-white rounded-full backdrop-blur-md transition"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Package Title & Details Overlay */}
          <div className="absolute bottom-5 left-5 right-5 text-white">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="bg-brand-600 text-white text-xs font-bold px-2.5 py-0.5 rounded-full">
                {pkg.Category}
              </span>
              <span className="bg-white/20 backdrop-blur-md text-white text-xs font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {pkg.Rating.toFixed(1)} ({pkg.Reviews_Count} reviews)
              </span>
              <span className="bg-emerald-500/80 backdrop-blur-md text-white text-xs font-bold px-2.5 py-0.5 rounded-full">
                {pkg.Available_Seats} Seats Available
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-extrabold leading-tight">{pkg.Title}</h1>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 mt-2 font-medium">
              <div className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-brand-400" />
                <span>{pkg.Destination}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-brand-400" />
                <span>{pkg.Duration}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 gap-2 text-xs sm:text-sm font-semibold">
          <button
            onClick={() => setActiveTab('itinerary')}
            className={`py-3.5 px-4 border-b-2 transition ${
              activeTab === 'itinerary' ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Day-by-Day Itinerary
          </button>
          <button
            onClick={() => setActiveTab('inclusions')}
            className={`py-3.5 px-4 border-b-2 transition ${
              activeTab === 'inclusions' ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Inclusions & Exclusions
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`py-3.5 px-4 border-b-2 transition ${
              activeTab === 'reviews' ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Reviews ({pkg.Reviews_Count})
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6 text-sm text-slate-700">
          
          {/* ITINERARY TAB */}
          {activeTab === 'itinerary' && (
            <div className="space-y-4">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Calendar className="w-4 h-4 text-brand-600" />
                Comprehensive Day-Wise Schedule
              </h3>

              <div className="relative pl-6 border-l-2 border-brand-200 space-y-6 my-4">
                {pkg.Itinerary?.map((item, idx) => (
                  <div key={idx} className="relative">
                    {/* Timeline Node */}
                    <div className="absolute -left-[31px] top-0 w-6 h-6 rounded-full bg-brand-600 text-white text-[11px] font-bold flex items-center justify-center shadow-md">
                      {item.Day}
                    </div>

                    <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 hover:border-brand-300 transition">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-bold text-slate-900 text-sm">
                          Day {item.Day}: {item.Title}
                        </h4>
                        {item.Meals && (
                          <span className="text-[11px] bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full flex items-center gap-1 font-medium">
                            <Utensils className="w-3 h-3 text-amber-600" />
                            {item.Meals}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                        {item.Description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* INCLUSIONS TAB */}
          {activeTab === 'inclusions' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Inclusions */}
              <div className="border border-emerald-200 rounded-xl p-5 bg-emerald-50/30">
                <h4 className="font-bold text-emerald-900 text-sm flex items-center gap-2 mb-3">
                  <Check className="w-4 h-4 text-emerald-600" /> What's Included
                </h4>
                <ul className="space-y-2.5 text-xs text-slate-700">
                  {pkg.Inclusions?.map((inc, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                        ✓
                      </span>
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Exclusions */}
              <div className="border border-rose-200 rounded-xl p-5 bg-rose-50/30">
                <h4 className="font-bold text-rose-900 text-sm flex items-center gap-2 mb-3">
                  <X className="w-4 h-4 text-rose-600" /> What's Excluded
                </h4>
                <ul className="space-y-2.5 text-xs text-slate-700">
                  {pkg.Exclusions?.map((exc, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-4 h-4 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                        ✕
                      </span>
                      <span>{exc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* REVIEWS TAB */}
          {activeTab === 'reviews' && (
            <div className="space-y-6">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between">
                <div>
                  <div className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                    {pkg.Rating.toFixed(1)}
                    <div className="flex text-amber-400">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">Based on {pkg.Reviews_Count} traveler reviews</p>
                </div>
              </div>

              {/* Write Review Form */}
              <form onSubmit={handleReviewSubmit} className="border border-slate-200 rounded-xl p-4 bg-white space-y-3">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Leave a Review & Rating</h4>
                
                {reviewSuccess && (
                  <div className="p-2.5 bg-emerald-50 text-emerald-800 text-xs rounded-lg border border-emerald-200 flex items-center gap-2">
                    <Check className="w-4 h-4" /> Thank you! Your review has been recorded.
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-600 font-medium">Your Rating:</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        type="button"
                        key={num}
                        onClick={() => setReviewRating(num)}
                        className="p-1 hover:scale-110 transition"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            num <= reviewRating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Your Name (e.g. Rahul Sharma)"
                    value={reviewAuthor}
                    onChange={(e) => setReviewAuthor(e.target.value)}
                    className="border border-slate-300 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Write your feedback..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="border border-slate-300 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <Send className="w-3.5 h-3.5" />
                  Submit Review
                </button>
              </form>
            </div>
          )}

        </div>

        {/* Footer with Departure Date and Book Now Action */}
        <div className="p-4 sm:p-5 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div>
              <div className="text-[11px] text-slate-500 font-semibold uppercase">Departure Date:</div>
              <select
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="mt-0.5 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-800 bg-white shadow-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
              >
                {pkg.Available_Dates?.map((date) => (
                  <option key={date} value={date}>
                    {new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </option>
                ))}
              </select>
            </div>

            <div className="border-l border-slate-200 pl-3">
              <div className="text-[11px] text-slate-400 font-semibold uppercase">Total Fare</div>
              <div className="text-xl font-extrabold text-slate-900 leading-tight">
                ₹{(pkg.Discount_Price || pkg.Price).toLocaleString()}
                <span className="text-xs font-normal text-slate-500 ml-1">/ person</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2.5 border border-slate-300 text-slate-700 hover:bg-slate-100 rounded-xl text-xs font-semibold transition"
            >
              Close
            </button>
            <button
              onClick={() => onBook(pkg, selectedDate)}
              className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition flex items-center gap-2"
            >
              <span>Proceed to Book</span>
              <Sparkles className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
