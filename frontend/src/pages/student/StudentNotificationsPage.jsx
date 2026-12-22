import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  CalendarClock,
  Clock,
  FilePlus2,
  Megaphone,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';

export default function StudentNotificationsPage() {
  const {
    currentUser,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useLibrary();

  const navigate = useNavigate();
  const [filterType, setFilterType] = useState('All');

  const studentNotifications = notifications.filter(
    (n) => n.userId === currentUser.id || n.roleTarget === currentUser.role
  );

  const filtered = studentNotifications.filter((n) => {
    if (filterType === 'Unread') return !n.read;
    if (filterType !== 'All') return n.type === filterType;
    return true;
  });

  const iconForType = (type) => {
    switch (type) {
      case 'due':
        return <CalendarClock className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
      case 'reservation':
        return <Clock className="w-4 h-4 text-violet-600 dark:text-violet-400" />;
      case 'request':
        return <FilePlus2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />;
      default:
        return <Megaphone className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Activity & Alerts
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
            Notifications Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
            Due date reminders, FIFO reservation pickup alerts, acquisition updates, and campus announcements.
          </p>
        </div>

        <button
          onClick={markAllNotificationsRead}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#F5F3EE] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400 self-start sm:self-center shrink-0"
        >
          <CheckCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          Mark All as Read
        </button>
      </div>

      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap gap-2 pb-4 mb-4 border-b border-slate-100 dark:border-slate-800">
          {[
            { id: 'All', label: 'All Alerts' },
            { id: 'Unread', label: 'Unread Only' },
            { id: 'due', label: 'Due Dates' },
            { id: 'reservation', label: 'Reservations' },
            { id: 'request', label: 'Book Requests' },
            { id: 'announcement', label: 'Announcements' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterType(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                filterType === tab.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-[#F5F3EE] dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No notifications match this filter.
            </div>
          ) : (
            filtered.map((n) => (
              <div
                key={n.id}
                onClick={() => {
                  markNotificationRead(n.id);
                  if (n.link) navigate(n.link);
                }}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex items-start justify-between gap-4 ${
                  !n.read
                    ? 'bg-indigo-50/40 dark:bg-indigo-950/30 border-indigo-200 dark:border-indigo-800'
                    : 'bg-[#F5F3EE] dark:bg-slate-800/50 border-slate-200/70 dark:border-slate-700/60'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#FAF8F4] dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                    {iconForType(n.type)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {n.title}
                      </h3>
                      {!n.read && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-600 text-white">
                          New
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                      {n.message}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">{n.createdAt}</p>
                  </div>
                </div>

                {!n.read && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      markNotificationRead(n.id);
                    }}
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
