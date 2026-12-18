import React, { useState } from 'react';
import {
  X,
  Shield,
  User,
  Mail,
  Lock,
  MapPin,
  Loader2,
  AlertCircle,
  Eye,
  EyeOff,
  Sparkles
} from 'lucide-react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile
} from 'firebase/auth';
import { auth } from '../firebase';
import { BENGALURU_WARDS } from '../data/bengaluruWards';

function getExpectedWardCode(wardLabel) {
  if (wardLabel === 'ALL_WARDS') return 'BBMP-ZONAL';
  const match = wardLabel.match(/Ward\s*(\d+)/i);
  if (match) {
    const padded = match[1].padStart(2, '0');
    return `BBMP-W${padded}`;
  }
  return 'BBMP-ADMIN';
}

export default function AuthModal({ onClose, onAuthSuccess, portalMode = 'citizen', isStandalone = false }) {
  const [isRegister, setIsRegister] = useState(false);
  const role = portalMode; // Strictly locked to 'citizen' on '/' and 'admin' on '/admin'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [assignedWard, setAssignedWard] = useState(BENGALURU_WARDS[0]);
  const [adminCode, setAdminCode] = useState('');
  const [showAdminCode, setShowAdminCode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const expectedCode = getExpectedWardCode(assignedWard);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (role === 'admin') {
      if (adminCode.trim().toUpperCase() !== expectedCode) {
        setError(`Invalid Ward Official ID for the selected jurisdiction. Expected: ${expectedCode}`);
        return;
      }
    }

    setLoading(true);
    try {
      let userCredential;
      if (isRegister) {
        userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
        if (name.trim()) {
          await updateProfile(userCredential.user, { displayName: name.trim() });
        }
      } else {
        userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
      }

      const u = userCredential.user;
      onAuthSuccess(
        {
          uid: u.uid,
          email: u.email,
          name: name.trim() || u.displayName || u.email.split('@')[0],
          assignedWard: role === 'admin' ? assignedWard : null
        },
        role
      );
    } catch (err) {
      setError(err.message.replace('Firebase:', '').trim());
    } finally {
      setLoading(false);
    }
  };

  const cardContent = (
    <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200 relative">
      {!isStandalone && (
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
        >
          <X className="w-5 h-5" />
        </button>
      )}

      <div className="flex items-center gap-2.5 mb-2">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center ${
            role === 'admin' ? 'bg-[#071942] text-amber-400' : 'bg-blue-50 text-[#1652B8]'
          }`}
        >
          {role === 'admin' ? <Shield className="w-5 h-5" /> : <User className="w-5 h-5" />}
        </div>
        <div>
          <h2 className="text-lg font-extrabold text-[#071942] leading-tight">
            {role === 'admin'
              ? isRegister
                ? 'Register Ward Official'
                : 'BBMP Official Portal'
              : isRegister
              ? 'Create Citizen Account'
              : 'Citizen Sign In'}
          </h2>
          <p className="text-[11px] text-slate-500">
            {role === 'admin'
              ? 'Restricted to Authorized Bengaluru Ward Engineers & Commissioners'
              : 'Namma Ward • Public Civic Governance Portal'}
          </p>
        </div>
      </div>

      {error && (
        <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
        {isRegister && (
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1652B8]"
            />
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={role === 'admin' ? 'official@bbmp.gov.in' : 'name@example.com'}
              className="w-full pl-10 pr-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1652B8]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Password *</label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-10 pr-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1652B8]"
            />
          </div>
        </div>

        {role === 'admin' && (
          <>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Assigned Bengaluru Ward Jurisdiction *
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-[#1652B8] absolute left-3.5 top-2.5 pointer-events-none" />
                <select
                  value={assignedWard}
                  onChange={(e) => {
                    setAssignedWard(e.target.value);
                    setError('');
                  }}
                  className="w-full pl-10 pr-3.5 py-2.5 text-xs font-semibold rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#1652B8]"
                >
                  <option value="ALL_WARDS">Zonal Commissioner (All 35 Wards)</option>
                  {BENGALURU_WARDS.map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Ward Official Credential ID *
              </label>
              <div className="relative">
                <Shield className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
                <input
                  type={showAdminCode ? 'text' : 'password'}
                  required
                  value={adminCode}
                  onChange={(e) => setAdminCode(e.target.value)}
                  placeholder="Enter assigned ward credential"
                  className="w-full pl-10 pr-10 py-2.5 text-xs font-semibold rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1652B8]"
                />
                <button
                  type="button"
                  onClick={() => setShowAdminCode((prev) => !prev)}
                  aria-label={showAdminCode ? 'Hide credential ID' : 'Show credential ID'}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 transition"
                >
                  {showAdminCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Clickable Demo Hint Chip */}
              <button
                type="button"
                onClick={() => {
                  setAdminCode(expectedCode);
                  setError('');
                }}
                className="mt-1.5 w-full flex items-center justify-between px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/80 text-[11px] font-semibold text-indigo-800 transition"
              >
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-indigo-600" />
                  Demo Access Code:{' '}
                  <span className="font-mono font-extrabold text-[#071942]">{expectedCode}</span>
                </span>
                <span className="text-[10px] font-bold text-indigo-600 underline">
                  Click to fill
                </span>
              </button>
            </div>
          </>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-xl text-xs font-extrabold bg-[#071942] text-white hover:bg-[#0d2866] shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          {isRegister ? 'Create Account' : role === 'admin' ? 'Access Official Dashboard' : 'Sign In'}
        </button>
      </form>

      <p className="text-center text-xs text-slate-500 mt-4">
        {isRegister ? 'Already registered?' : 'New here?'}{' '}
        <button
          type="button"
          onClick={() => {
            setIsRegister(!isRegister);
            setError('');
          }}
          className="font-bold text-[#1652B8] hover:underline"
        >
          {isRegister ? 'Sign In' : 'Register Now'}
        </button>
      </p>

      {isStandalone && (
        <p className="text-center mt-3">
          <a href="/" className="text-[11px] font-semibold text-slate-400 hover:text-[#071942] transition">
            ← Back to Public Citizen Portal
          </a>
        </p>
      )}
    </div>
  );

  if (isStandalone) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#042162] via-[#062E82] to-[#0B43B5] flex items-center justify-center p-4">
        {cardContent}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      {cardContent}
    </div>
  );
}