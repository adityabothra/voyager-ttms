import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  User, Mail, Phone, MapPin, FileText, Heart, 
  Users, Save, Check, Plus, Trash2, Shield 
} from 'lucide-react';

export default function CustomerProfile() {
  const { user, setUser } = useAuth();
  const profile = user?.Profile_Details || {};

  const [name, setName] = useState(profile.Name || '');
  const [phone, setPhone] = useState(profile.Phone || '');
  const [address, setAddress] = useState(profile.Address || '');
  const [passportId, setPassportId] = useState(profile.Passport_ID || '');
  const [mealType, setMealType] = useState(profile.Travel_Preferences?.Meal_Type || 'Vegetarian');
  const [seatPref, setSeatPref] = useState(profile.Travel_Preferences?.Seat_Preference || 'Window');
  const [travelPace, setTravelPace] = useState(profile.Travel_Preferences?.Travel_Pace || 'Moderate');

  const [savedTravelers, setSavedTravelers] = useState(profile.Saved_Travelers || []);
  const [newTravelerName, setNewTravelerName] = useState('');
  const [newTravelerAge, setNewTravelerAge] = useState(24);
  const [newTravelerGender, setNewTravelerGender] = useState('Female');
  const [newTravelerRelation, setNewTravelerRelation] = useState('Friend');

  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const payload = {
        name,
        phone,
        address,
        passportId,
        travelPreferences: {
          Meal_Type: mealType,
          Seat_Preference: seatPref,
          Travel_Pace: travelPace
        },
        savedTravelers
      };

      const res = await fetch(`/api/auth/profile/${user.User_ID}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (res.ok && data.user) {
        setUser(data.user);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const addTraveler = () => {
    if (!newTravelerName.trim()) return;
    const updated = [
      ...savedTravelers,
      {
        Name: newTravelerName,
        Age: Number(newTravelerAge),
        Gender: newTravelerGender,
        Relationship: newTravelerRelation,
        ID_Proof: `ID-${Math.floor(1000 + Math.random() * 9000)}`
      }
    ];
    setSavedTravelers(updated);
    setNewTravelerName('');
  };

  const removeTraveler = (index) => {
    setSavedTravelers(savedTravelers.filter((_, i) => i !== index));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Profile & Travel Documents</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage your personal contact details, verified government IDs, and dietary preferences.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold rounded-full">
            Status: {profile.Status || 'Active'}
          </span>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          Profile and saved traveler records updated successfully.
        </div>
      )}

      {/* Main Profile Form */}
      <form onSubmit={handleSaveProfile} className="space-y-6">
        
        {/* Personal & Contact Details */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 border-b border-slate-100 pb-3">
            <User className="w-4 h-4 text-brand-600" />
            Personal & Identification Records
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email (Username)</label>
              <input
                type="email"
                disabled
                value={user?.Username || ''}
                className="w-full border border-slate-200 bg-slate-50 text-slate-500 rounded-xl px-3 py-2 text-xs cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Passport / Govt ID Number</label>
              <input
                type="text"
                value={passportId}
                onChange={(e) => setPassportId(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono focus:ring-2 focus:ring-brand-500 focus:outline-none uppercase"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Permanent Residential Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Travel Preferences */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 border-b border-slate-100 pb-3">
            <Heart className="w-4 h-4 text-brand-600" />
            Travel & Dining Preferences
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Dietary Preference</label>
              <select
                value={mealType}
                onChange={(e) => setMealType(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white"
              >
                <option value="Vegetarian">Vegetarian</option>
                <option value="Non-Vegetarian">Non-Vegetarian</option>
                <option value="Jain / Satvik">Jain / Satvik</option>
                <option value="Vegan">Vegan</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Seat Preference</label>
              <select
                value={seatPref}
                onChange={(e) => setSeatPref(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white"
              >
                <option value="Window">Window</option>
                <option value="Aisle">Aisle</option>
                <option value="Front Row">Front Row</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Travel Pace</label>
              <select
                value={travelPace}
                onChange={(e) => setTravelPace(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white"
              >
                <option value="Relaxed">Relaxed</option>
                <option value="Moderate">Moderate</option>
                <option value="High Energy & Active">High Energy & Active</option>
              </select>
            </div>
          </div>
        </div>

        {/* Saved Co-Travelers List */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Users className="w-4 h-4 text-brand-600" />
              Saved Family & Co-Travelers
            </h3>
            <span className="text-xs text-slate-500">Fast 1-click multi-seat booking</span>
          </div>

          <div className="space-y-2">
            {savedTravelers.map((t, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs"
              >
                <div>
                  <span className="font-bold text-slate-900">{t.Name}</span>
                  <span className="text-slate-500 ml-2">({t.Age} yrs, {t.Gender} • {t.Relationship})</span>
                  <span className="text-slate-400 font-mono ml-2 text-[11px]">{t.ID_Proof}</span>
                </div>
                <button
                  type="button"
                  onClick={() => removeTraveler(idx)}
                  className="p-1 text-slate-400 hover:text-rose-600 rounded"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Add Co-traveler Row */}
          <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-2 items-center text-xs">
            <input
              type="text"
              placeholder="Full Name"
              value={newTravelerName}
              onChange={(e) => setNewTravelerName(e.target.value)}
              className="border border-slate-300 rounded-lg px-2.5 py-1.5 flex-1 min-w-[140px]"
            />
            <input
              type="number"
              placeholder="Age"
              value={newTravelerAge}
              onChange={(e) => setNewTravelerAge(e.target.value)}
              className="border border-slate-300 rounded-lg px-2.5 py-1.5 w-16"
            />
            <select
              value={newTravelerGender}
              onChange={(e) => setNewTravelerGender(e.target.value)}
              className="border border-slate-300 rounded-lg px-2.5 py-1.5"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
            <input
              type="text"
              placeholder="Relationship (e.g. Spouse/Friend)"
              value={newTravelerRelation}
              onChange={(e) => setNewTravelerRelation(e.target.value)}
              className="border border-slate-300 rounded-lg px-2.5 py-1.5 w-32"
            />
            <button
              type="button"
              onClick={addTraveler}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-semibold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-md hover:shadow"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Saving Changes...' : 'Save Profile Changes'}</span>
          </button>
        </div>

      </form>
    </div>
  );
}
