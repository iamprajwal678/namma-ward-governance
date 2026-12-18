import React, { useState, useEffect } from 'react';
import {
  Search,
  Sparkles,
  PlusCircle,
  ClipboardEdit,
  ChevronDown,
  Lightbulb,
  AlertCircle
} from 'lucide-react';
import {
  collection,
  addDoc,
  updateDoc,
  setDoc,
  getDoc,
  doc,
  onSnapshot,
  query,
  orderBy
} from 'firebase/firestore';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { db, auth } from './firebase';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import SubmitModal from './components/SubmitModal';
import SuggestionCard from './components/SuggestionCard';
import AdminDashboard from './components/AdminDashboard';
import { triggerEmailAlert, getSlaStatus } from './utils/notifications';
import { BENGALURU_WARDS } from './data/bengaluruWards';

const TRANSLATIONS = {
  en: {
    appTitle: 'Namma Ward',
    appSubtitle: 'Digital Suggestion Box & Civic Governance',
    heroEyebrow: 'BENGALURU PARTICIPATORY GOVERNANCE • 35 ACTIVE WARDS',
    heroHeadline: 'Bruhat Bengaluru Mahanagara Palike',
    heroSubtext:
      'Propose ward-level development ideas, report civic issues with geo-tagged photos, upvote community priorities, and enforce 7-day SLA accountability.',
    loginBtn: 'Login / Register',
    logout: 'Logout',
    newSuggestion: 'Suggest / Report',
    totalSuggestions: 'Total Entries',
    openIssues: 'Active Issues',
    resolvedIssues: 'Verified Fixed',
    slaAlerts: 'SLA Escalated',
    filterWard: 'Ward:',
    allWards: 'All 35 Bengaluru Wards',
    allCategories: 'All',
    slaOverdue: 'SLA Overdue (>7d)',
    beforePhoto: 'Before (Citizen)',
    afterPhoto: 'After (Verified Proof)',
    remarkLabel: 'Official Ward Remark:',
    anonymous: 'Anonymous Resident',
    upvote: 'Upvote',
    reopenBtn: 'Re-open',
    markInProgress: 'Mark In Progress',
    resolveBtn: 'Resolve with Proof',
    cancelBtn: 'Cancel',
    categories: {
      Parks: 'Parks & Smart Spaces',
      Roads: 'Roads & Mobility',
      Sanitation: 'Garbage & Sanitation',
      Streetlights: 'Streetlights & Solar',
      Water: 'Water & Drainage',
      Welfare: 'Community Welfare'
    },
    statuses: {
      Submitted: 'Submitted',
      'In Progress': 'In Progress',
      Resolved: 'Resolved',
      'Re-opened': 'Re-opened'
    }
  },
  kn: {
    appTitle: 'ನಮ್ಮ ವಾರ್ಡ್',
    appSubtitle: 'ಡಿಜಿಟಲ್ ಸಲಹಾ ಪೆಟ್ಟಿಗೆ ಮತ್ತು ನಾಗರಿಕ ಆಡಳಿತ',
    heroEyebrow: 'ಬೆಂಗಳೂರು ನಾಗರಿಕ ಸಹಭಾಗಿತ್ವ ಪೋರ್ಟಲ್ • 35 ಸಕ್ರಿಯ ವಾರ್ಡ್‌ಗಳು',
    heroHeadline: 'ಬೃಹತ್ ಬೆಂಗಳೂರು ಮಹಾನಗರ ಪಾಲಿಕೆ',
    heroSubtext:
      'ವಾರ್ಡ್ ಅಭಿವೃದ್ಧಿ ಸಲಹೆಗಳನ್ನು ನೀಡಿ, ಜಿಪಿಎಸ್ ಫೋಟೋದೊಂದಿಗೆ ಸಮಸ್ಯೆಗಳನ್ನು ವರದಿ ಮಾಡಿ ಮತ್ತು 7 ದಿನಗಳ SLA ಪಾರದರ್ಶಕತೆಯನ್ನು ಖಚಿತಪಡಿಸಿ.',
    loginBtn: 'ಲಾಗಿನ್ / ನೋಂದಣಿ',
    logout: 'ಲಾಗ್ ಔಟ್',
    newSuggestion: 'ಸಲಹೆ / ದೂರು ನೀಡಿ',
    totalSuggestions: 'ಒಟ್ಟು ದಾಖಲೆಗಳು',
    openIssues: 'ಬಾಕಿ ಸಮಸ್ಯೆಗಳು',
    resolvedIssues: 'ಪರಿಹರಿಸಲಾದವು',
    slaAlerts: 'SLA ಮೀರಿದವು',
    filterWard: 'ವಾರ್ಡ್:',
    allWards: 'ಎಲ್ಲಾ 35 ಬೆಂಗಳೂರು ವಾರ್ಡ್‌ಗಳು',
    allCategories: 'ಎಲ್ಲಾ',
    slaOverdue: '7 ದಿನ ಮೀರಿದೆ',
    beforePhoto: 'ಮೊದಲು (ನಾಗರಿಕರ ಫೋಟೋ)',
    afterPhoto: 'ನಂತರ (ದೃಢೀಕೃತ ಕೆಲಸ)',
    remarkLabel: 'ಅಧಿಕಾರಿಗಳ ಷರಾ:',
    anonymous: 'ಅನಾಮಧೇಯ ನಿವಾಸಿ',
    upvote: 'ಬೆಂಬಲ',
    reopenBtn: 'ಮತ್ತೆ ತೆರೆಯಿರಿ',
    markInProgress: 'ಪ್ರಗತಿಯಲ್ಲಿದೆ',
    resolveBtn: 'ಫೋಟೋ ಸಹಿತ ಪರಿಹರಿಸಿ',
    cancelBtn: 'ರದ್ದುಮಾಡಿ',
    categories: {
      Parks: 'ಉದ್ಯಾನ ಮತ್ತು ಸ್ಮಾರ್ಟ್ ವಾರ್ಡ್',
      Roads: 'ರಸ್ತೆಗಳು ಮತ್ತು ಸಂಚಾರ',
      Sanitation: 'ಕಸ ಮತ್ತು ನೈರ್ಮಲ್ಯ',
      Streetlights: 'ಬೀದಿ ದೀಪ ಮತ್ತು ಸೌರಶಕ್ತಿ',
      Water: 'ನೀರು ಮತ್ತು ಒಳಚರಂಡಿ',
      Welfare: 'ಸಮುದಾಯ ಕಲ್ಯಾಣ'
    },
    statuses: {
      Submitted: 'ಸಲ್ಲಿಸಲಾಗಿದೆ',
      'In Progress': 'ಪ್ರಗತಿಯಲ್ಲಿದೆ',
      Resolved: 'ಪರಿಹರಿಸಲಾಗಿದೆ',
      'Re-opened': 'ಮತ್ತೆ ತೆರೆಯಲಾಗಿದೆ'
    }
  }
};

export default function App() {
  const isAdminRoute = window.location.pathname.startsWith('/admin');
  const [user, setUser] = useState(null);
  const [role, setRole] = useState('citizen');
  const [lang, setLang] = useState('en');
  const [suggestions, setSuggestions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [toastAlert, setToastAlert] = useState(null);

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [selectedWard, setSelectedWard] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedEntryType, setSelectedEntryType] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        const savedRole = localStorage.getItem(`role_${firebaseUser.uid}`) || 'citizen';
        const savedWard = localStorage.getItem(`ward_${firebaseUser.uid}`) || 'ALL_WARDS';
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          name: firebaseUser.displayName || firebaseUser.email.split('@')[0],
          assignedWard: savedWard
        });
        setRole(savedRole);
      } else {
        setUser(null);
        setRole('citizen');
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'suggestions'), orderBy('createdAtMs', 'desc'));
    const unsub = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data()
      }));
      setSuggestions(items);

      const liveAlerts = [];
      items.forEach((item) => {
        const isIdea = item.entryType === 'suggestion';
        const sla = getSlaStatus(item);
        if (!isIdea && sla.isExpired && item.status !== 'Resolved') {
          liveAlerts.push({
            id: `esc-${item.id}`,
            type: 'escalation',
            title: `Escalated to Higher Official (${item.ward})`,
            message: `"${item.title}" exceeded 7-day SLA without closure.`,
            time: item.createdAt || 'Overdue',
            read: false
          });
        } else if (item.status === 'Submitted') {
          liveAlerts.push({
            id: `new-${item.id}`,
            type: 'new_issue',
            title: isIdea
              ? `New Citizen Suggestion in ${item.ward}`
              : `New Civic Issue in ${item.ward}`,
            message: `${item.category}: "${item.title}"`,
            time: item.createdAt || 'Just now',
            read: false
          });
        }
      });
      setNotifications(liveAlerts);
    });
    return () => unsub();
  }, []);

  const showBannerToast = (msg) => {
    setToastAlert(msg);
    setTimeout(() => setToastAlert(null), 5000);
  };

  const handleAuthSuccess = async (userData, chosenRole) => {
    localStorage.setItem(`role_${userData.uid}`, chosenRole);
    if (userData.assignedWard) {
      localStorage.setItem(`ward_${userData.uid}`, userData.assignedWard);
    }

    // Save this Ward Official's email to Firestore so alerts in their ward route directly to them
    if (chosenRole === 'admin' && userData.assignedWard && userData.assignedWard !== 'ALL_WARDS') {
      try {
        await setDoc(doc(db, 'ward_officials', userData.assignedWard), {
          ward: userData.assignedWard,
          officialEmail: userData.email,
          officialName: userData.name,
          updatedAt: Date.now()
        });
      } catch (err) {
        console.warn('Could not save ward official directory mapping:', err);
      }
    }

    setUser(userData);
    setRole(chosenRole);
    setShowAuthModal(false);
  };

  const handleLogout = async () => {
    await signOut(auth);
    setUser(null);
    setRole('citizen');
  };

  const handleAddSuggestion = async (newItem) => {
    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });

    const isIdea = newItem.entryType === 'suggestion';

    await addDoc(collection(db, 'suggestions'), {
      entryType: newItem.entryType || 'issue',
      title: newItem.title,
      titleKn: newItem.titleKn || '',
      category: newItem.category,
      ward: newItem.ward,
      description: newItem.description,
      descriptionKn: newItem.descriptionKn || '',
      isAnonymous: newItem.isAnonymous,
      coords: newItem.coords,
      beforeImage: newItem.beforeImage || '',
      afterImage: '',
      status: 'Submitted',
      adminRemarks: '',
      upvotes: 1,
      upvotedBy: user ? [user.uid] : [],
      authorName: user ? user.name : 'Citizen',
      createdAt: formattedDate,
      createdAtMs: Date.now(),
      isOverdue: false
    });

    // Look up the registered official's email for this specific ward
    let wardOfficialEmail = '';
    try {
      const officialSnap = await getDoc(doc(db, 'ward_officials', newItem.ward));
      if (officialSnap.exists()) {
        wardOfficialEmail = officialSnap.data().officialEmail;
      }
    } catch (e) {
      console.warn('Ward official lookup fallback:', e);
    }

    // Fire email in the background so the modal closes immediately
    triggerEmailAlert({
      toEmail: wardOfficialEmail,
      recipientRole: `Ward Official (${newItem.ward})`,
      subject: isIdea
        ? `New Community Suggestion in ${newItem.ward}`
        : `New Civic Issue Reported in ${newItem.ward}`,
      ward: newItem.ward,
      title: newItem.title,
      details: newItem.description
    });

    showBannerToast(
      isIdea
        ? `Suggestion published! Citizens & Ward Official in ${newItem.ward} notified.`
        : `Issue reported! Ward Official for ${newItem.ward} notified live.`
    );
  };

  const handleSimulateSlaExpiry = async (item) => {
    const eightDaysAgo = Date.now() - 8 * 24 * 60 * 60 * 1000;
    await updateDoc(doc(db, 'suggestions', item.id), {
      createdAtMs: eightDaysAgo,
      isOverdue: true,
      escalatedTo: 'Zonal Commissioner / Higher Official',
      adminRemarks:
        'AUTO-ESCALATED: Ticket exceeded 7-day SLA deadline and was forwarded to Higher Officials.'
    });

    // Fire email in the background so the toast appears immediately
    triggerEmailAlert({
      toEmail: '',
      recipientRole: 'Zonal Commissioner (Higher Official)',
      subject: `SLA BREACH (>7 Days): Escalated Issue in ${item.ward}`,
      ward: item.ward,
      title: item.title,
      details: `Ticket remained unresolved past 7 days and has been escalated to Higher Officials.`
    });

    showBannerToast(`SLA Expired! "${item.title}" escalated to Higher Official Queue.`);
  };

  const handleUpvote = async (id) => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    const target = suggestions.find((s) => s.id === id);
    if (!target) return;

    const already = (target.upvotedBy || []).includes(user.uid);
    const updatedVoters = already
      ? target.upvotedBy.filter((uid) => uid !== user.uid)
      : [...(target.upvotedBy || []), user.uid];

    await updateDoc(doc(db, 'suggestions', id), {
      upvotes: updatedVoters.length,
      upvotedBy: updatedVoters
    });
  };

  const handleStatusChange = async (id, newStatus, remarks, proofImage) => {
    await updateDoc(doc(db, 'suggestions', id), {
      status: newStatus,
      adminRemarks: remarks,
      afterImage: proofImage || '',
      isOverdue: newStatus === 'Resolved' ? false : true
    });
    showBannerToast(`Entry updated to "${newStatus}".`);
  };

  const handleReopen = async (id) => {
    await updateDoc(doc(db, 'suggestions', id), {
      status: 'Re-opened',
      adminRemarks: 'Citizen rejected closure: issue still persists on site.'
    });
    showBannerToast('Issue re-opened and flagged back to Ward Official.');
  };

  const handleMarkNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const wards = ['All', ...new Set([...BENGALURU_WARDS, ...suggestions.map((s) => s.ward)])];

  const filteredSuggestions = suggestions
    .map((item) => ({
      ...item,
      isOverdue: item.entryType !== 'suggestion' && getSlaStatus(item).isExpired,
      hasUpvoted: user ? (item.upvotedBy || []).includes(user.uid) : false
    }))
    .filter((item) => {
      const wardOk = selectedWard === 'All' || item.ward === selectedWard;
      const catOk = selectedCategory === 'All' || item.category === selectedCategory;
      const itemType = item.entryType || 'issue';
      const typeOk = selectedEntryType === 'All' || itemType === selectedEntryType;
      const q = searchQuery.trim().toLowerCase();
      const searchOk =
        !q ||
        item.title?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        item.ward?.toLowerCase().includes(q);
      return wardOk && catOk && typeOk && searchOk;
    });

  const suggestionCount = suggestions.filter((s) => s.entryType === 'suggestion').length;
  const overdueCount = suggestions.filter(
    (s) => s.entryType !== 'suggestion' && getSlaStatus(s).isExpired
  ).length;
  const resolvedCount = suggestions.filter((s) => s.status === 'Resolved').length;
  const openCount = suggestions.length - resolvedCount;

  // Standalone Official Admin Portal at /admin
  if (isAdminRoute && (!user || role !== 'admin')) {
    return (
      <AuthModal
        portalMode="admin"
        isStandalone={true}
        onClose={() => {}}
        onAuthSuccess={handleAuthSuccess}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F3F1F9] text-slate-900">
      <Navbar
        user={user}
        role={role}
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'kn' : 'en'))}
        onOpenAuth={() => setShowAuthModal(true)}
        onLogout={handleLogout}
        notifications={notifications}
        onMarkNotificationsRead={handleMarkNotificationsRead}
        showSearchBar={showSearchBar}
        onToggleSearchBar={() => setShowSearchBar((prev) => !prev)}
        t={t}
      />

      {toastAlert && (
        <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-4">
          <div className="bg-[#071942] text-white px-4 py-3 rounded-2xl shadow-lg flex items-center justify-between text-xs font-semibold">
            <span className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
              {toastAlert}
            </span>
            <button onClick={() => setToastAlert(null)} className="text-slate-300 hover:text-white">
              ✕
            </button>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-6">
        {user && role === 'admin' ? (
          <AdminDashboard
            assignedWard={user?.assignedWard}
            suggestions={suggestions}
            lang={lang}
            onStatusChange={handleStatusChange}
            onSimulateSlaExpiry={handleSimulateSlaExpiry}
            t={t}
          />
        ) : (
          <div className="space-y-6">
            {/* Deep Royal-Blue Civic Hero Banner */}
            <section className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#042162] via-[#062E82] to-[#0B43B5] text-white p-6 sm:p-9 shadow-xl">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="max-w-2xl">
                  <p className="text-[11px] font-extrabold uppercase tracking-widest text-amber-400 mb-2">
                    {t.heroEyebrow}
                  </p>
                  <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight text-white">
                    {t.heroHeadline}
                  </h2>
                  <p className="text-xs sm:text-sm text-blue-100/90 mt-2.5 leading-relaxed max-w-xl">
                    {t.heroSubtext}
                  </p>
                </div>

                {/* Warm Amber Pill Suggest / Report Button */}
                <div className="shrink-0">
                  <button
                    onClick={() => (user ? setShowSubmitModal(true) : setShowAuthModal(true))}
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full text-xs sm:text-sm font-extrabold bg-[#FFA726] hover:bg-[#FFB74D] text-[#071942] shadow-lg transition active:scale-95"
                  >
                    <ClipboardEdit className="w-4 h-4 stroke-[2.2]" />
                    <span>{t.newSuggestion}</span>
                  </button>
                </div>
              </div>

              {/* 4 Translucent Royal-Blue Glass KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 mt-8">
                <div className="bg-white/[0.07] backdrop-blur-md px-5 py-4 rounded-2xl border border-white/15">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white/95">
                      {lang === 'kn' ? 'ಸಮುದಾಯ ಸಲಹೆಗಳು' : 'Citizen Suggestions'}
                    </span>
                    <Lightbulb className="w-4 h-4 text-emerald-400" />
                  </div>
                  <p className="text-3xl font-extrabold text-emerald-400 mt-2">{suggestionCount}</p>
                </div>

                <div className="bg-white/[0.07] backdrop-blur-md px-5 py-4 rounded-2xl border border-white/15">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white/95">{t.openIssues}</span>
                    <PlusCircle className="w-4 h-4 text-amber-400" />
                  </div>
                  <p className="text-3xl font-extrabold text-amber-400 mt-2">{openCount}</p>
                </div>

                <div className="bg-white/[0.07] backdrop-blur-md px-5 py-4 rounded-2xl border border-white/15">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white/95">{t.resolvedIssues}</span>
                    <PlusCircle className="w-4 h-4 text-sky-400" />
                  </div>
                  <p className="text-3xl font-extrabold text-white mt-2">{resolvedCount}</p>
                </div>

                <div className="bg-white/[0.07] backdrop-blur-md px-5 py-4 rounded-2xl border border-white/15">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white/95">{t.slaAlerts}</span>
                    <PlusCircle className="w-4 h-4 text-pink-400" />
                  </div>
                  <p className="text-3xl font-extrabold text-pink-400 mt-2">{overdueCount}</p>
                </div>
              </div>
            </section>

            {/* Dual-Track Feed Tabs: All Entries vs Community Suggestions vs Civic Issues */}
            <section className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-1.5 p-1 bg-white/90 rounded-full border border-slate-200/80 shadow-2xs">
                <button
                  onClick={() => setSelectedEntryType('All')}
                  className={`px-4 py-2 rounded-full text-xs font-extrabold transition ${
                    selectedEntryType === 'All'
                      ? 'bg-[#071942] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lang === 'kn' ? 'ಎಲ್ಲಾ ಪೋಸ್ಟ್‌ಗಳು' : `All Feed (${suggestions.length})`}
                </button>
                <button
                  onClick={() => setSelectedEntryType('suggestion')}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold transition ${
                    selectedEntryType === 'suggestion'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-600 hover:text-emerald-700'
                  }`}
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  {lang === 'kn' ? 'ಸಮುದಾಯ ಸಲಹೆಗಳು' : `Community Suggestions (${suggestionCount})`}
                </button>
                <button
                  onClick={() => setSelectedEntryType('issue')}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold transition ${
                    selectedEntryType === 'issue'
                      ? 'bg-amber-500 text-[#071942]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <AlertCircle className="w-3.5 h-3.5" />
                  {lang === 'kn'
                    ? 'ನಾಗರಿಕ ದೂರುಗಳು'
                    : `Civic Issues (${suggestions.length - suggestionCount})`}
                </button>
              </div>

              {/* Clean Pill Ward Dropdown */}
              <div className="relative">
                <select
                  value={selectedWard}
                  onChange={(e) => setSelectedWard(e.target.value)}
                  className="appearance-none bg-white/95 border border-slate-200/80 rounded-full pl-4 pr-10 py-2 text-xs font-bold text-[#0B2C6B] shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#1652B8] cursor-pointer"
                >
                  {wards.map((w) => (
                    <option key={w} value={w}>
                      {w === 'All' ? t.allWards : w}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-3.5 top-2.5 pointer-events-none" />
              </div>
            </section>

            {/* Expandable Search Input */}
            {showSearchBar && (
              <div className="relative max-w-xl">
                <Search className="w-4 h-4 text-slate-400 absolute left-4 top-3" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    lang === 'kn'
                      ? 'ವಾರ್ಡ್, ಸಲಹೆ ಅಥವಾ ಸಮಸ್ಯೆಯನ್ನು ಹುಡುಕಿ...'
                      : 'Search suggestions, issues, or Bengaluru wards...'
                  }
                  className="w-full pl-11 pr-4 py-2.5 text-xs font-semibold bg-white border border-slate-200/90 rounded-full shadow-xs focus:outline-none focus:ring-2 focus:ring-[#1652B8]"
                />
              </div>
            )}

            {/* Category Filter Pills */}
            <section className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
              <button
                onClick={() => setSelectedCategory('All')}
                className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold transition ${
                  selectedCategory === 'All'
                    ? 'bg-[#071942] text-white shadow-xs'
                    : 'bg-white/90 text-slate-700 hover:bg-white border border-slate-200/60'
                }`}
              >
                {t.allCategories}
              </button>
              {Object.keys(t.categories).map((catKey) => (
                <button
                  key={catKey}
                  onClick={() => setSelectedCategory(catKey)}
                  className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold transition ${
                    selectedCategory === catKey
                      ? 'bg-[#071942] text-white shadow-xs'
                      : 'bg-white/90 text-slate-700 hover:bg-white border border-slate-200/60'
                  }`}
                >
                  {t.categories[catKey]}
                </button>
              ))}
            </section>

            {/* Suggestions & Issues Grid */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {filteredSuggestions.map((item) => (
                <SuggestionCard
                  key={item.id}
                  item={item}
                  role="citizen"
                  lang={lang}
                  onUpvote={handleUpvote}
                  onStatusChange={handleStatusChange}
                  onReopen={handleReopen}
                  t={t}
                />
              ))}
            </section>
          </div>
        )}
      </main>

      {showAuthModal && (
        <AuthModal
          portalMode="citizen"
          onClose={() => setShowAuthModal(false)}
          onAuthSuccess={handleAuthSuccess}
        />
      )}

      {showSubmitModal && (
        <SubmitModal
          onClose={() => setShowSubmitModal(false)}
          onAddSuggestion={handleAddSuggestion}
          lang={lang}
          t={t}
        />
      )}
    </div>
  );
}