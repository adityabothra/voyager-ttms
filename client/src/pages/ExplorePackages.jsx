import React, { useState, useEffect } from 'react';
import PackageCard from '../components/PackageCard';
import { 
  Search, SlidersHorizontal, MapPin, Calendar, 
  Sparkles, Star, ShieldCheck, Award, Compass 
} from 'lucide-react';

export default function ExplorePackages({ onSelectPackage, onBookPackage }) {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [maxBudget, setMaxBudget] = useState(50000);
  const [minRating, setMinRating] = useState(0);

  const categories = [
    'All',
    'Hill Station & Nature',
    'Heritage & Culture',
    'Backwaters & Wellness',
    'Beach & Leisure',
    'Adventure & Mountains',
    'Spiritual & Pilgrimage'
  ];

  const fetchPackages = async () => {
    setLoading(true);
    try {
      let url = `/api/packages?all=false&maxPrice=${maxBudget}`;
      if (searchTerm) url += `&search=${encodeURIComponent(searchTerm)}`;
      if (selectedCategory !== 'All') url += `&category=${encodeURIComponent(selectedCategory)}`;
      if (minRating > 0) url += `&minRating=${minRating}`;

      const res = await fetch(url);
      const data = await res.json();
      setPackages(data.packages || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackages();
  }, [selectedCategory, maxBudget, minRating]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchPackages();
  };

  return (
    <div className="space-y-10 pb-16">
      
      {/* Hero Section */}
      <div className="relative rounded-3xl overflow-hidden bg-slate-900 text-white min-h-[420px] flex items-center p-6 sm:p-12 shadow-2xl">
        <img
          src="https://images.unsplash.com/photo-1506461883276-594a12b11cf3?auto=format&fit=crop&w=1920&q=80"
          alt="Himalayan Panorama"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/70 to-transparent" />

        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 bg-brand-500/20 text-brand-300 text-xs font-semibold px-3 py-1 rounded-full border border-brand-400/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Tour & Travel Management System (TTMS)</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Journey Into The Extraordinary.
          </h1>

          <p className="text-sm sm:text-base text-slate-300 font-normal leading-relaxed">
            Curated luxury escapes, royal heritage palaces, pristine backwaters, and high-altitude Himalayan odysseys with automated e-ticketing and 24/7 concierge.
          </p>

          {/* Quick Search Form */}
          <form onSubmit={handleSearchSubmit} className="pt-2">
            <div className="bg-white/95 backdrop-blur-md p-2 rounded-2xl shadow-xl flex flex-col sm:flex-row items-center gap-2 text-slate-800">
              <div className="flex items-center gap-2 px-3 py-2 w-full flex-1">
                <Search className="w-5 h-5 text-brand-600 shrink-0" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search destination, Kashmir, Goa, Rajasthan..."
                  className="w-full text-xs sm:text-sm bg-transparent focus:outline-none text-slate-900 placeholder-slate-400 font-medium"
                />
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center justify-center gap-1.5"
              >
                <span>Search</span>
              </button>
            </div>
          </form>

          {/* Highlights */}
          <div className="flex flex-wrap items-center gap-6 pt-3 text-xs text-slate-300">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Instant E-Tickets & Vouchers</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-400" />
              <span>Certified Guides & Chauffeurs</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Category Pills */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-brand-600" />
            <h2 className="text-lg font-bold text-slate-900">Explore Tour Packages</h2>
            <span className="text-xs text-slate-500 font-mono">({packages.length} tours)</span>
          </div>

          {/* Price Range Slider */}
          <div className="hidden lg:flex items-center gap-3 bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm text-xs">
            <span className="text-slate-500 font-medium">Max Budget:</span>
            <input
              type="range"
              min="10000"
              max="50000"
              step="2000"
              value={maxBudget}
              onChange={(e) => setMaxBudget(Number(e.target.value))}
              className="w-32 accent-brand-600 cursor-pointer"
            />
            <span className="font-bold text-slate-900 font-mono">₹{maxBudget.toLocaleString()}</span>
          </div>
        </div>

        {/* Category Chips */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition border ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Package Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-96 rounded-2xl bg-slate-100 animate-pulse border border-slate-200" />
          ))}
        </div>
      ) : packages.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 p-8 space-y-3">
          <Compass className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="font-bold text-slate-800 text-base">No Matching Tour Packages Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try resetting your search query or adjusting your maximum budget range to see more holiday itineraries.
          </p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('All');
              setMaxBudget(50000);
            }}
            className="px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-semibold hover:bg-brand-700 transition"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {packages.map((pkg) => (
            <PackageCard
              key={pkg.Package_ID}
              pkg={pkg}
              onSelect={onSelectPackage}
              onBook={onBookPackage}
            />
          ))}
        </div>
      )}

    </div>
  );
}
