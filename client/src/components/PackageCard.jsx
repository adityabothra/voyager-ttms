import React from 'react';
import { Star, MapPin, Calendar, Users, ArrowRight, ShieldCheck } from 'lucide-react';

export default function PackageCard({ pkg, onSelect, onBook }) {
  const discountPercent = pkg.Discount_Price && pkg.Price > pkg.Discount_Price
    ? Math.round(((pkg.Price - pkg.Discount_Price) / pkg.Price) * 100)
    : 0;

  return (
    <div className="group bg-white rounded-2xl overflow-hidden border border-slate-200 hover:border-brand-500 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col">
      {/* Image Banner */}
      <div className="relative h-56 overflow-hidden bg-slate-100">
        <img
          src={pkg.Image_Url}
          alt={pkg.Title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-black/20" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="bg-white/90 backdrop-blur-md text-slate-800 text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">
            {pkg.Category}
          </span>
          {discountPercent > 0 && (
            <span className="bg-emerald-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">
              {discountPercent}% OFF
            </span>
          )}
        </div>

        {/* Rating Pill */}
        <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-md text-white text-xs font-semibold px-2 py-1 rounded-full flex items-center gap-1 shadow-sm">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          <span>{pkg.Rating.toFixed(1)}</span>
          <span className="text-slate-400 text-[10px]">({pkg.Reviews_Count})</span>
        </div>

        {/* Bottom Destination Info */}
        <div className="absolute bottom-3 left-3 right-3 text-white">
          <div className="flex items-center gap-1 text-xs text-brand-200 font-medium">
            <MapPin className="w-3.5 h-3.5 text-brand-400" />
            <span>{pkg.Destination}</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-bold text-slate-900 text-base leading-snug group-hover:text-brand-600 transition line-clamp-2">
            {pkg.Title}
          </h3>

          {/* Quick Metrics */}
          <div className="flex items-center gap-4 mt-3 text-xs text-slate-500 font-medium">
            <div className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>{pkg.Duration}</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-slate-400" />
              <span className={pkg.Available_Seats <= 5 ? 'text-amber-600 font-bold' : ''}>
                {pkg.Available_Seats} seats left
              </span>
            </div>
          </div>

          {/* Feature Highlights snippet */}
          <div className="mt-3 flex flex-wrap gap-1 text-[11px] text-slate-600">
            {pkg.Inclusions.slice(0, 2).map((inc, i) => (
              <span key={i} className="bg-slate-50 border border-slate-200 px-2 py-0.5 rounded text-slate-600 truncate max-w-[200px]">
                ✓ {inc}
              </span>
            ))}
          </div>
        </div>

        {/* Pricing & CTA */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-slate-400 uppercase font-semibold">Starting from</div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-extrabold text-slate-900">
                ₹{(pkg.Discount_Price || pkg.Price).toLocaleString()}
              </span>
              {pkg.Discount_Price && pkg.Price > pkg.Discount_Price && (
                <span className="text-xs text-slate-400 line-through">
                  ₹{pkg.Price.toLocaleString()}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onSelect(pkg)}
              className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
            >
              Details
            </button>
            <button
              onClick={() => onBook(pkg)}
              className="px-3.5 py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-sm hover:shadow transition flex items-center gap-1"
            >
              <span>Book</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
