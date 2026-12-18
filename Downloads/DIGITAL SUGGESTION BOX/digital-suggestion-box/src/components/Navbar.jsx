import React, { useState } from 'react';
import {
  Languages,
  LogOut,
  UserCheck,
  Bell,
  AlertTriangle,
  CheckCircle2,
  LayoutDashboard,
  User,
  MapPin,
  Search,
  X
} from 'lucide-react';
import NammaWardLogo from './NammaWardLogo';

export default function Navbar({
  user,
  role,
  lang,
  onToggleLang,
  onOpenAuth,
  onLogout,
  notifications = [],
  onMarkNotificationsRead,
  showSearchBar,
  onToggleSearchBar,
  t
}) {
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleBellClick = () => {
    setShowNotifMenu((prev) => !prev);
    if (!showNotifMenu && unreadCount > 0 && onMarkNotificationsRead) {
      onMarkNotificationsRead();
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
        {/* Left: Single Custom Namma Ward Logo + Vertical Divider + Portal Title */}
        <div className="flex items-center gap-4">
          <NammaWardLogo height={48} />

          <div className="hidden sm:block h-8 w-px bg-slate-200" />

          <div className="hidden sm:block">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-amber-500 fill-amber-500/20 shrink-0" />
              <span className="text-sm font-extrabold text-[#0B2C6B]">{t.appTitle}</span>
              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                BBMP LIVE
              </span>
              {user && role === 'admin' && (
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-600 text-white">
                  Official Command
                </span>
              )}
            </div>
            <p className="text-xs font-medium text-slate-500 mt-0.5 pl-6">{t.appSubtitle}</p>
          </div>
        </div>

        {/* Right: Circular Search + Dark Navy Language Pill + User Pill + Soft Rose Logout */}
        <div className="flex items-center gap-2.5">
          {role !== 'admin' && (
            <button
              onClick={onToggleSearchBar}
              title="Search issues or wards"
              className={`w-9 h-9 rounded-full flex items-center justify-center border transition ${
                showSearchBar
                  ? 'bg-[#071942] text-white border-[#071942]'
                  : 'bg-white text-[#0B2C6B] border-slate-200 hover:bg-slate-50'
              }`}
            >
              {showSearchBar ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
            </button>
          )}

          <button
            onClick={onToggleLang}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-[#071942] text-white hover:bg-[#0d2866] shadow-xs transition active:scale-95"
          >
            <Languages className="w-3.5 h-3.5 text-sky-300" />
            <span>{lang === 'en' ? 'ಕನ್ನಡ' : 'English'}</span>
          </button>

          {user && role === 'admin' && (
            <div className="relative">
              <button
                onClick={handleBellClick}
                title="Live Official Notifications"
                className="relative p-2 rounded-full bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 transition"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-extrabold flex items-center justify-center ring-2 ring-white animate-bounce">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifMenu && (
                <div className="absolute right-0 mt-2.5 w-80 sm:w-96 bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden z-50">
                  <div className="px-4 py-3.5 bg-[#071942] text-white flex items-center justify-between">
                    <span className="text-xs font-bold flex items-center gap-1.5">
                      <Bell className="w-3.5 h-3.5 text-amber-400" />
                      Real-Time Civic Alerts ({notifications.length})
                    </span>
                    <button
                      onClick={() => setShowNotifMenu(false)}
                      className="text-[11px] text-slate-300 hover:text-white"
                    >
                      Close
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <p className="p-5 text-xs text-slate-500 text-center">
                        No new alerts yet.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-3.5 text-xs ${
                            n.type === 'escalation' ? 'bg-rose-50/80' : 'bg-white'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            {n.type === 'escalation' ? (
                              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                            ) : (
                              <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                            )}
                            <div>
                              <p className="font-bold text-slate-900">{n.title}</p>
                              <p className="text-slate-600 mt-0.5">{n.message}</p>
                              <span className="text-[10px] font-semibold text-slate-400 mt-1 block">
                                {n.time}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {user ? (
            <div className="flex items-center gap-2">
              <div className="hidden md:flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-100/90 text-[#0B2C6B] text-xs font-bold border border-slate-200/70">
                {role === 'admin' ? (
                  <LayoutDashboard className="w-3.5 h-3.5 text-indigo-600" />
                ) : (
                  <User className="w-3.5 h-3.5 text-[#1652B8]" />
                )}
                <span>{user.name}</span>
              </div>
              <button
                onClick={onLogout}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200/60 transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.logout}</span>
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-[#1652B8] text-white hover:bg-[#0B2C6B] shadow-xs transition active:scale-95"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>{t.loginBtn}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}


