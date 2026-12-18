import React, { useState, useEffect } from 'react';
import {
  ThumbsUp,
  MapPin,
  Clock,
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
  Camera,
  UserX,
  User,
  Loader2,
  ShieldCheck,
  Lightbulb,
  AlertCircle,
  Sparkles
} from 'lucide-react';
import { uploadImageToCloudinary } from '../utils/cloudinary';
import { translateText } from '../utils/translate';
import { getSlaStatus } from '../utils/notifications';

export default function SuggestionCard({
  item,
  role,
  lang,
  onUpvote,
  onStatusChange,
  onReopen,
  t
}) {
  const [adminNote, setAdminNote] = useState(item.adminRemarks || '');
  const [afterPhotoFile, setAfterPhotoFile] = useState(null);
  const [uploadingProof, setUploadingProof] = useState(false);
  const [showResolveBox, setShowResolveBox] = useState(false);

  const [translatedData, setTranslatedData] = useState({
    titleKn: item.titleKn || '',
    descKn: item.descriptionKn || '',
    remarkKn: item.adminRemarksKn || ''
  });

  useEffect(() => {
    let active = true;
    async function loadKannada() {
      if (lang !== 'kn') return;
      const tTitle = item.titleKn || (await translateText(item.title, 'kn'));
      const tDesc = item.descriptionKn || (await translateText(item.description, 'kn'));
      const tRemark = item.adminRemarks
        ? item.adminRemarksKn || (await translateText(item.adminRemarks, 'kn'))
        : '';

      if (active) {
        setTranslatedData({ titleKn: tTitle, descKn: tDesc, remarkKn: tRemark });
      }
    }
    loadKannada();
    return () => {
      active = false;
    };
  }, [lang, item.title, item.description, item.adminRemarks, item.titleKn, item.descriptionKn, item.adminRemarksKn]);

  const isSuggestion = item.entryType === 'suggestion';
  const sla = getSlaStatus(item);
  const slaPercent = item.status === 'Resolved' ? 100 : Math.min(100, Math.round(((7 - sla.daysRemaining) / 7) * 100));

  const categoryColors = {
    Roads: 'bg-amber-500/10 text-amber-800 border-amber-500/25',
    Sanitation: 'bg-emerald-500/10 text-emerald-800 border-emerald-500/25',
    Streetlights: 'bg-purple-500/10 text-purple-800 border-purple-500/25',
    Water: 'bg-cyan-500/10 text-cyan-800 border-cyan-500/25',
    Parks: 'bg-teal-500/10 text-teal-800 border-teal-500/25',
    Welfare: 'bg-indigo-500/10 text-indigo-800 border-indigo-500/25'
  };

  const statusStyles = {
    Submitted: 'bg-amber-50 text-amber-700 border-amber-200/80',
    'In Progress': 'bg-blue-50 text-blue-700 border-blue-200/80',
    Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    'Re-opened': 'bg-rose-50 text-rose-700 border-rose-200/80'
  };

  const displayTitle = lang === 'kn' && translatedData.titleKn ? translatedData.titleKn : item.title;
  const displayDesc = lang === 'kn' && translatedData.descKn ? translatedData.descKn : item.description;
  const displayRemark = lang === 'kn' && translatedData.remarkKn ? translatedData.remarkKn : item.adminRemarks;
  const displayCategory = t.categories?.[item.category] || item.category;

  const displayStatus = isSuggestion
    ? item.status === 'Submitted'
      ? lang === 'kn'
        ? 'ಪ್ರಸ್ತಾವಿತ'
        : 'Proposed'
      : item.status === 'In Progress'
      ? lang === 'kn'
        ? 'ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ'
        : 'Under Feasibility Review'
      : item.status === 'Resolved'
      ? lang === 'kn'
        ? 'ಅನುಮೋದಿಸಲಾಗಿದೆ'
        : 'Approved & Implemented'
      : t.statuses?.[item.status] || item.status
    : t.statuses?.[item.status] || item.status;

  const handleAdminResolve = async (e) => {
    e.preventDefault();
    setUploadingProof(true);
    try {
      let proofImage =
        'https://images.unsplash.com/photo-1584467541268-b040f83be3fd?auto=format&fit=crop&w=800&q=80';

      if (afterPhotoFile) {
        proofImage = await uploadImageToCloudinary(afterPhotoFile);
      }

      await onStatusChange(
        item.id,
        'Resolved',
        adminNote ||
          (isSuggestion
            ? 'Community proposal approved and implemented under Ward Development Fund.'
            : 'Issue resolved and verified on site.'),
        proofImage
      );
      setAfterPhotoFile(null);
      setShowResolveBox(false);
    } catch (err) {
      alert(err.message);
    } finally {
      setUploadingProof(false);
    }
  };

  return (
    <article
      className={`group bg-white rounded-3xl border shadow-xs hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 overflow-hidden ${
        isSuggestion ? 'border-emerald-200/90' : 'border-slate-200/80'
      }`}
    >
      <div className="p-5 sm:p-6">
        {/* Top Metadata Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
          <div className="flex flex-wrap items-center gap-2">
            {isSuggestion ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-3 py-1 rounded-full bg-emerald-600 text-white shadow-2xs">
                <Lightbulb className="w-3 h-3" />
                {lang === 'kn' ? 'ಸಮುದಾಯ ಸಲಹೆ' : 'Community Suggestion'}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-3 py-1 rounded-full bg-[#071942] text-white shadow-2xs">
                <AlertCircle className="w-3 h-3 text-amber-400" />
                {lang === 'kn' ? 'ನಾಗರಿಕ ದೂರು' : 'Civic Issue'}
              </span>
            )}

            <span
              className={`text-[11px] font-bold px-3 py-1 rounded-full border ${
                categoryColors[item.category] || 'bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              {displayCategory}
            </span>
            <span className="text-xs font-semibold text-slate-600 bg-slate-100/80 px-2.5 py-1 rounded-full flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-indigo-600" />
              {item.ward}
            </span>
            {!isSuggestion && (item.isOverdue || sla.isExpired) && item.status !== 'Resolved' && (
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-3 py-1 rounded-full bg-rose-600 text-white shadow-xs animate-pulse">
                <AlertTriangle className="w-3 h-3" />
                {t.slaOverdue}
              </span>
            )}
          </div>

          <span
            className={`text-xs font-bold px-3.5 py-1 rounded-full border ${
              statusStyles[item.status] || statusStyles.Submitted
            }`}
          >
            {displayStatus}
          </span>
        </div>

        {/* Title & Description */}
        <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight mb-1.5 group-hover:text-indigo-700 transition-colors">
          {displayTitle}
        </h3>
        <p className="text-sm text-slate-600 leading-relaxed mb-4">{displayDesc}</p>

        {/* Dual-Track Progress Bar: Participatory Proposal vs 7-Day SLA */}
        {isSuggestion ? (
          <div className="mb-4 p-3 rounded-2xl bg-emerald-50/60 border border-emerald-200/70">
            <div className="flex items-center justify-between text-[11px] font-bold mb-1.5">
              <span className="text-emerald-900 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                Participatory Ward Proposal Pipeline
              </span>
              <span className="text-emerald-700">
                {item.status === 'Resolved'
                  ? 'Approved & Implemented'
                  : item.status === 'In Progress'
                  ? 'Feasibility & Budget Review'
                  : `${item.upvotes || 1} Citizen Endorsements`}
              </span>
            </div>
            <div className="h-1.5 w-full bg-emerald-200/70 rounded-full overflow-hidden">
              <div
                style={{
                  width:
                    item.status === 'Resolved'
                      ? '100%'
                      : item.status === 'In Progress'
                      ? '65%'
                      : '30%'
                }}
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 transition-all duration-500"
              />
            </div>
          </div>
        ) : (
          <div className="mb-4 p-3 rounded-2xl bg-slate-50 border border-slate-200/70">
            <div className="flex items-center justify-between text-[11px] font-bold mb-1.5">
              <span className="text-slate-600 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                7-Day Governance SLA Tracker
              </span>
              <span
                className={
                  item.status === 'Resolved'
                    ? 'text-emerald-600'
                    : sla.isExpired
                    ? 'text-rose-600'
                    : 'text-indigo-600'
                }
              >
                {item.status === 'Resolved'
                  ? 'Verified Closed'
                  : sla.isExpired
                  ? 'Escalated to Higher Official'
                  : `${sla.daysRemaining}d left before escalation`}
              </span>
            </div>
            <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
              <div
                style={{ width: `${Math.max(12, slaPercent)}%` }}
                className={`h-full rounded-full transition-all duration-500 ${
                  item.status === 'Resolved'
                    ? 'bg-emerald-500'
                    : sla.isExpired
                    ? 'bg-rose-600'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600'
                }`}
              />
            </div>
          </div>
        )}

        {/* Before & After Evidence Grid */}
        {(item.beforeImage || item.afterImage) && (
          <div
            className={`grid gap-3.5 mb-4 ${
              item.afterImage ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {item.beforeImage && (
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 h-48">
                <img
                  src={item.beforeImage}
                  alt="Before"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-2.5 left-2.5 bg-slate-950/80 backdrop-blur-xs text-white text-[11px] font-bold px-3 py-1 rounded-full">
                  {isSuggestion ? 'Proposal Site Photo' : t.beforePhoto}
                </span>
              </div>
            )}
            {item.afterImage && (
              <div className="relative rounded-2xl overflow-hidden border-2 border-emerald-500 bg-slate-100 h-48">
                <img
                  src={item.afterImage}
                  alt="After Proof"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-2.5 left-2.5 bg-emerald-600 text-white text-[11px] font-bold px-3 py-1 rounded-full flex items-center gap-1 shadow-xs">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {t.afterPhoto}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Official Ward Remark */}
        {item.adminRemarks && (
          <div className="mb-4 p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-100 text-xs text-slate-700">
            <span className="font-extrabold text-indigo-950 block mb-0.5">{t.remarkLabel}</span>
            {displayRemark}
          </div>
        )}

        {/* Card Footer */}
        <div className="pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span className="flex items-center gap-1.5 font-semibold text-slate-700">
              {item.isAnonymous ? (
                <>
                  <UserX className="w-3.5 h-3.5 text-slate-400" />
                  {t.anonymous}
                </>
              ) : (
                <>
                  <User className="w-3.5 h-3.5 text-indigo-500" />
                  {item.authorName}
                </>
              )}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {item.createdAt}
            </span>
            {item.coords && (
              <span className="hidden md:inline text-[11px] font-mono bg-slate-100 px-2.5 py-0.5 rounded-full text-slate-600">
                {item.coords}
              </span>
            )}
          </div>

          {role === 'citizen' && (
            <div className="flex items-center gap-2">
              {!isSuggestion && item.status === 'Resolved' && (
                <button
                  onClick={() => onReopen(item.id)}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {t.reopenBtn}
                </button>
              )}

              <button
                onClick={() => onUpvote(item.id)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold transition active:scale-95 ${
                  item.hasUpvoted
                    ? isSuggestion
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700'
                }`}
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>{isSuggestion ? 'Support Idea' : t.upvote}</span>
                <span className="ml-1 px-2 py-0.2 rounded-full bg-black/10 text-[11px]">
                  {item.upvotes}
                </span>
              </button>
            </div>
          )}

          {role === 'admin' && (
            <div className="flex flex-wrap items-center gap-2">
              {item.status !== 'In Progress' && item.status !== 'Resolved' && (
                <button
                  onClick={() =>
                    onStatusChange(
                      item.id,
                      'In Progress',
                      isSuggestion
                        ? 'Shortlisted for Ward Committee feasibility & budget review.'
                        : 'Assigned to ward field engineer for inspection.',
                      item.afterImage
                    )
                  }
                  className="px-3.5 py-2 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition"
                >
                  {isSuggestion ? 'Review Feasibility' : t.markInProgress}
                </button>
              )}
              {item.status !== 'Resolved' && (
                <button
                  onClick={() => setShowResolveBox(!showResolveBox)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs transition"
                >
                  <Camera className="w-3.5 h-3.5" />
                  {isSuggestion ? 'Approve & Implement' : t.resolveBtn}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Admin Proof-of-Work Drawer */}
        {role === 'admin' && showResolveBox && (
          <form
            onSubmit={handleAdminResolve}
            className="mt-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3"
          >
            <p className="text-xs font-extrabold text-slate-900">
              {isSuggestion
                ? 'Approve & Record Implementation Proof (Photo + Official Note)'
                : 'Mandatory Proof-of-Work Closure (Upload After Photo + Remarks)'}
            </p>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setAfterPhotoFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-emerald-100 file:text-emerald-800 hover:file:bg-emerald-200 cursor-pointer border border-slate-300 rounded-xl bg-white p-1.5"
            />
            <input
              type="text"
              required
              placeholder={
                isSuggestion
                  ? 'Enter approval / budget allocation remarks...'
                  : 'Enter action taken remarks...'
              }
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowResolveBox(false)}
                className="px-3.5 py-2 text-xs font-bold text-slate-600 hover:text-slate-900"
              >
                {t.cancelBtn}
              </button>
              <button
                type="submit"
                disabled={uploadingProof}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {uploadingProof && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {uploadingProof
                  ? 'Uploading...'
                  : isSuggestion
                  ? 'Approve & Publish'
                  : 'Confirm & Close Ticket'}
              </button>
            </div>
          </form>
        )}
      </div>
    </article>
  );
}