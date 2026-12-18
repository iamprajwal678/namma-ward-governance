import React, { useState } from 'react';
import {
  ShieldAlert,
  Clock,
  CheckCircle2,
  FileWarning,
  ArrowUpRight,
  Building2,
  Filter,
  Sparkles
} from 'lucide-react';
import SuggestionCard from './SuggestionCard';
import { getSlaStatus } from '../utils/notifications';
import { BENGALURU_WARDS } from '../data/bengaluruWards';

export default function AdminDashboard({ assignedWard,
  suggestions,
  lang,
  onStatusChange,
  onSimulateSlaExpiry,
  t
}) {
  const [queueTab, setQueueTab] = useState('all');
  const [selectedWard, setSelectedWard] = useState(assignedWard && assignedWard !== 'ALL_WARDS' ? assignedWard : 'All');
  const [authorityLevel, setAuthorityLevel] = useState('ward'); // 'ward' | 'higher'

  const wards = ['All', ...new Set([...BENGALURU_WARDS, ...suggestions.map((s) => s.ward)])];

  const enriched = suggestions.map((item) => ({
    ...item,
    sla: getSlaStatus(item)
  }));

  const escalatedList = enriched.filter((i) => i.sla.isExpired && i.status !== 'Resolved');
  const submittedList = enriched.filter((i) => i.status === 'Submitted' && !i.sla.isExpired);
  const inProgressList = enriched.filter((i) => i.status === 'In Progress' && !i.sla.isExpired);
  const resolvedList = enriched.filter((i) => i.status === 'Resolved');

  const filteredTickets = enriched.filter((item) => {
    const wardMatch = selectedWard === 'All' || item.ward === selectedWard;
    if (!wardMatch) return false;

    // If switched to Higher Official view, prioritize Escalated (>7 Days) tickets
    if (authorityLevel === 'higher' && queueTab === 'all') {
      return item.sla.isExpired && item.status !== 'Resolved';
    }

    if (queueTab === 'submitted') return item.status === 'Submitted' && !item.sla.isExpired;
    if (queueTab === 'in_progress') return item.status === 'In Progress' && !item.sla.isExpired;
    if (queueTab === 'escalated') return item.sla.isExpired && item.status !== 'Resolved';
    if (queueTab === 'resolved') return item.status === 'Resolved';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Dedicated Admin / Higher Official Header Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 sm:p-6 shadow-md border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 mb-2">
              <Building2 className="w-3.5 h-3.5" />
              Municipal Governance Command Center
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold">
              {authorityLevel === 'higher'
                ? 'Higher Official Escalation Desk (Zonal Commissioner)'
                : 'Ward Official Action & Verification Portal'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              {authorityLevel === 'higher'
                ? 'Reviewing tickets that crossed the 7-day SLA deadline without verified Ward resolution.'
                : 'Assign field engineers, track 7-day SLA deadlines, and upload mandatory Before/After proof.'}
            </p>
          </div>

          {/* Authority Level Switcher */}
          <div className="flex bg-slate-800 p-1 rounded-xl border border-slate-700 self-start">
            <button
              onClick={() => {
                setAuthorityLevel('ward');
                setQueueTab('all');
              }}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition ${
                authorityLevel === 'ward'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Ward Admin View
            </button>
            <button
              onClick={() => {
                setAuthorityLevel('higher');
                setQueueTab('escalated');
              }}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition ${
                authorityLevel === 'higher'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              Higher Official ({escalatedList.length})
            </button>
          </div>
        </div>

        {/* Admin KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-slate-800">
          <div className="bg-slate-800/70 p-3 rounded-xl border border-slate-700">
            <span className="text-[11px] text-slate-400 block">New Submissions</span>
            <span className="text-xl font-extrabold text-amber-400">{submittedList.length}</span>
          </div>
          <div className="bg-slate-800/70 p-3 rounded-xl border border-slate-700">
            <span className="text-[11px] text-slate-400 block">In Progress</span>
            <span className="text-xl font-extrabold text-blue-400">{inProgressList.length}</span>
          </div>
          <div className="bg-rose-950/60 p-3 rounded-xl border border-rose-800/70">
            <span className="text-[11px] text-rose-300 block">Escalated (&gt;7 Days SLA)</span>
            <span className="text-xl font-extrabold text-rose-400">{escalatedList.length}</span>
          </div>
          <div className="bg-slate-800/70 p-3 rounded-xl border border-slate-700">
            <span className="text-[11px] text-slate-400 block">Verified Resolved</span>
            <span className="text-xl font-extrabold text-emerald-400">{resolvedList.length}</span>
          </div>
        </div>
      </div>

      {/* Queue Triage Tabs & Ward Filter */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all', label: `All (${enriched.length})` },
            { id: 'submitted', label: `New (${submittedList.length})` },
            { id: 'in_progress', label: `In Progress (${inProgressList.length})` },
            { id: 'escalated', label: `Escalated >7d (${escalatedList.length})` },
            { id: 'resolved', label: `Resolved (${resolvedList.length})` }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setQueueTab(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                queueTab === tab.id
                  ? tab.id === 'escalated'
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={selectedWard}
            onChange={(e) => setSelectedWard(e.target.value)}
            className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {wards.map((w) => (
              <option key={w} value={w}>
                {w === 'All' ? 'All Wards' : w}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Ticket Action List */}
      {filteredTickets.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
          <p className="text-sm font-bold text-slate-800">No tickets in this queue</p>
          <p className="text-xs text-slate-500 mt-1">
            Switch tabs above or view all ward complaints.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTickets.map((item) => (
            <div key={item.id} className="space-y-1.5">
              {/* SLA & Escalation Status Bar above each Admin Card */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs">
                <div className="flex items-center gap-2">
                  {item.status === 'Resolved' ? (
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Closed with Photo Verification
                    </span>
                  ) : item.sla.isExpired ? (
                    <span className="inline-flex items-center gap-1 font-bold text-rose-700">
                      <FileWarning className="w-3.5 h-3.5" />
                      ESCALATED TO: {item.sla.escalatedTo} (7-Day SLA Breached)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                      <Clock className="w-3.5 h-3.5 text-blue-600" />
                      SLA Window: {item.sla.daysRemaining} day(s) remaining before Higher Official escalation
                    </span>
                  )}
                </div>

                {/* Live Demo Button to Simulate 7-Day Expiry in front of Guide */}
                {item.status !== 'Resolved' && !item.sla.isExpired && (
                  <button
                    onClick={() => onSimulateSlaExpiry(item)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300 hover:bg-amber-200 transition"
                  >
                    <Sparkles className="w-3 h-3" />
                    Simulate 7-Day SLA Expiry
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                )}
              </div>

              <SuggestionCard
                item={{ ...item, isOverdue: item.sla.isExpired }}
                role="admin"
                lang={lang}
                onUpvote={() => {}}
                onStatusChange={onStatusChange}
                onReopen={() => {}}
                t={t}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

