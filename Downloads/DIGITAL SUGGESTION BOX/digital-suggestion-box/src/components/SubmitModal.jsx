import React, { useState } from 'react';
import {
  X,
  Mic,
  MapPin,
  Camera,
  Loader2,
  EyeOff,
  AlertCircle,
  Lightbulb
} from 'lucide-react';
import { uploadImageToCloudinary } from '../utils/cloudinary';
import { translateText } from '../utils/translate';
import { BENGALURU_WARDS } from '../data/bengaluruWards';
import LiveGpsCamera from './LiveGpsCamera';

export default function SubmitModal({ onClose, onAddSuggestion, lang, t }) {
  const [entryType, setEntryType] = useState('suggestion'); // 'issue' | 'suggestion'
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Parks');
  const [ward, setWard] = useState(BENGALURU_WARDS[4]);
  const [description, setDescription] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [coords, setCoords] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [showCamera, setShowCamera] = useState(false);
  const [listening, setListening] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleModeSwitch = (mode) => {
    setEntryType(mode);
    setCategory(mode === 'suggestion' ? 'Parks' : 'Roads');
  };

  const handleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Voice recognition is supported in Chrome/Edge browsers.');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = lang === 'kn' ? 'kn-IN' : 'en-IN';
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onresult = (event) => {
      const spoken = event.results[0][0].transcript;
      setDescription((prev) => (prev ? `${prev} ${spoken}` : spoken));
    };
    recognition.start();
  };

  const handleCaptureGPS = () => {
    if (!navigator.geolocation) {
      setCoords('12.9716° N, 77.5946° E');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords(`${pos.coords.latitude.toFixed(4)}° N, ${pos.coords.longitude.toFixed(4)}° E`);
      },
      () => setCoords('12.9716° N, 77.5946° E')
    );
  };

  const handleOpenLiveCamera = () => {
    // Automatically grab GPS if not captured yet
    if (!coords) {
      handleCaptureGPS();
    }
    setShowCamera(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      let uploadedUrl = '';
      if (photoFile) {
        uploadedUrl = await uploadImageToCloudinary(photoFile);
      }

      const [titleEn, descEn, titleKn, descKn] = await Promise.all([
        translateText(title.trim(), 'en'),
        translateText(description.trim(), 'en'),
        translateText(title.trim(), 'kn'),
        translateText(description.trim(), 'kn')
      ]);

      await onAddSuggestion({
        entryType,
        title: titleEn,
        titleKn,
        category,
        ward,
        description: descEn,
        descriptionKn: descKn,
        isAnonymous,
        coords: coords || '12.9716° N, 77.5946° E',
        beforeImage: uploadedUrl
      });
      onClose();
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const isSuggestion = entryType === 'suggestion';

  return (
    <>
      <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>

          <h2 className="text-lg font-extrabold text-slate-900">
            {isSuggestion
              ? lang === 'kn'
                ? 'ನಾಗರಿಕ ಸಲಹೆ ನೀಡಿ'
                : 'Propose a Community Suggestion'
              : lang === 'kn'
              ? 'ನಾಗರಿಕ ಸಮಸ್ಯೆ ವರದಿ ಮಾಡಿ'
              : 'Report a Civic Issue'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isSuggestion
              ? 'Share developmental ideas, park upgrades, or smart-ward proposals for public voting.'
              : 'Report infrastructure problems with photo & GPS proof under 7-day SLA tracking.'}
          </p>

          {/* Dual-Track Submission Switcher */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-2xl mt-4">
            <button
              type="button"
              onClick={() => handleModeSwitch('suggestion')}
              className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-extrabold transition ${
                isSuggestion
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>{lang === 'kn' ? 'ಸಮುದಾಯ ಸಲಹೆ' : 'Community Suggestion'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('issue')}
              className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-extrabold transition ${
                !isSuggestion
                  ? 'bg-[#071942] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{lang === 'kn' ? 'ನಾಗರಿಕ ದೂರು' : 'Civic Issue / Complaint'}</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isSuggestion ? 'Suggestion Title *' : 'Issue Title *'}
              </label>
              <input
                type="text"
                required
                placeholder={
                  isSuggestion
                    ? 'e.g., Install solar street benches & walking track lights in Ward Park'
                    : 'e.g., Deep pothole near 4th Cross bus stop'
                }
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  {Object.keys(t.categories).map((catKey) => (
                    <option key={catKey} value={catKey}>
                      {t.categories[catKey]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Bengaluru Ward *</label>
                <select
                  value={ward}
                  onChange={(e) => setWard(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  {BENGALURU_WARDS.map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-700">
                  {isSuggestion ? 'Proposal Details & Community Impact *' : 'Problem Description *'}
                </label>
                <button
                  type="button"
                  onClick={handleVoiceInput}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                    listening
                      ? 'bg-rose-600 text-white animate-pulse'
                      : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                  }`}
                >
                  <Mic className="w-3 h-3" />
                  {listening ? 'Listening...' : lang === 'kn' ? 'ಕನ್ನಡ ಧ್ವನಿ' : 'Speak (Voice)'}
                </button>
              </div>
              <textarea
                rows={3}
                required
                placeholder={
                  isSuggestion
                    ? 'Describe your idea, exact spot in the ward, and how residents will benefit...'
                    : 'Describe the problem clearly...'
                }
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  {isSuggestion ? 'Reference / Site Photo (Optional)' : 'Before Photo (Auto-compressed)'}
                </label>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={handleOpenLiveCamera}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-dashed border-emerald-500 bg-emerald-50 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                  >
                    <Camera className="w-4 h-4 text-emerald-600" />
                    <span className="truncate">{photoFile ? 'Retake GPS Photo' : 'Live GPS Camera'}</span>
                  </button>
                  <label className="flex items-center justify-center px-2.5 py-2 rounded-xl border border-slate-300 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer">
                    <span>Gallery</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                  </label>
                </div>
                {photoFile && (
                  <p className="text-[10px] text-emerald-700 font-semibold mt-1 truncate">
                    Attached: {photoFile.name}
                  </p>
                )}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">GPS Location</label>
                <button
                  type="button"
                  onClick={handleCaptureGPS}
                  className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <MapPin className="w-4 h-4 text-emerald-600" />
                  <span className="truncate">{coords || 'Capture Live GPS'}</span>
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="rounded text-blue-600"
              />
              <EyeOff className="w-3.5 h-3.5 text-slate-500" />
              <span>Post Anonymously (Hide my name on public feed)</span>
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                {t.cancelBtn}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className={`flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold text-white disabled:opacity-50 ${
                  isSuggestion
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {submitting
                  ? 'Submitting...'
                  : isSuggestion
                  ? 'Post Suggestion'
                  : 'Submit Issue'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {showCamera && (
        <LiveGpsCamera
          gpsText={coords}
          onCapture={(file) => setPhotoFile(file)}
          onClose={() => setShowCamera(false)}
        />
      )}
    </>
  );
}