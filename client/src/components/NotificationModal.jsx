import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Bell, X, Check, Mail, MessageSquare, AlertTriangle, 
  CheckCircle2, Info, Calendar, Sparkles 
} from 'lucide-react';

export default function NotificationModal({ isOpen, onClose }) {
  const { notifications, fetchNotifications, user } = useAuth();
  const [filter, setFilter] = useState('all');
  const [previewChannel, setPreviewChannel] = useState(null); // 'email' | 'sms'
  const [activeNotif, setActiveNotif] = useState(null);

  if (!isOpen) return null;

  const markAsRead = async (id) => {
    try {
      await fetch(`/api/notifications/${id}/read`, { method: 'PUT' });
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const markAllRead = async () => {
    try {
      await fetch('/api/notifications/mark-all-read', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user?.User_ID, role: user?.Role })
      });
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const filteredNotifs = notifications.filter(n => {
    if (filter === 'unread') return !n.Read;
    return true;
  });

  const getIcon = (type) => {
    switch (type) {
      case 'booking_confirmation':
        return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
      case 'payment_success':
        return <Check className="w-5 h-5 text-blue-500" />;
      case 'travel_advisory':
        return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      default:
        return <Info className="w-5 h-5 text-brand-500" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Notifications & Alerts</h3>
              <p className="text-xs text-slate-500">Email, SMS & In-App Updates</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={markAllRead}
              className="text-xs font-semibold text-brand-600 hover:text-brand-800 px-2.5 py-1 rounded hover:bg-brand-50 transition"
            >
              Mark all as read
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="px-5 py-2.5 border-b border-slate-100 flex gap-2 text-xs font-semibold">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1 rounded-full transition ${
              filter === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Alerts ({notifications.length})
          </button>
          <button
            onClick={() => setFilter('unread')}
            className={`px-3 py-1 rounded-full transition ${
              filter === 'unread' ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Unread Only ({notifications.filter(n => !n.Read).length})
          </button>
        </div>

        {/* Notification List */}
        <div className="p-5 overflow-y-auto flex-1 space-y-3">
          {filteredNotifs.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-sm">
              <Bell className="w-8 h-8 mx-auto mb-2 opacity-40" />
              No notifications found.
            </div>
          ) : (
            filteredNotifs.map((n) => (
              <div
                key={n.Notification_ID}
                className={`p-4 rounded-xl border transition ${
                  n.Read 
                    ? 'bg-white border-slate-200' 
                    : 'bg-brand-50/50 border-brand-200 shadow-sm'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">{getIcon(n.Type)}</div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-bold text-slate-900 text-sm">{n.Title}</h4>
                      <span className="text-[11px] text-slate-400 font-mono">
                        {new Date(n.Timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{n.Message}</p>

                    {/* Delivery Channels Simulator */}
                    <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                      <div className="flex items-center gap-2">
                        <span className="text-slate-500 font-medium">Dispatched via:</span>
                        <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono">
                          <Mail className="w-3 h-3 text-blue-500" /> Email
                        </span>
                        <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono">
                          <MessageSquare className="w-3 h-3 text-emerald-500" /> SMS
                        </span>
                      </div>

                      {!n.Read && (
                        <button
                          onClick={() => markAsRead(n.Notification_ID)}
                          className="text-brand-600 font-semibold hover:underline"
                        >
                          Mark as read
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-between items-center text-xs text-slate-500">
          <span>Connected to Notification Service (Process 0.6 / Level 0 DFD)</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg font-medium transition"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
