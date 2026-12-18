import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Send,
  Camera,
  Video,
  AlertTriangle,
  CheckCircle2,
  Compass,
  Info
} from 'lucide-react';
import api, { getApiErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { pickLocalized } from '../utils/i18n';
import LocationSelector from '../components/LocationSelector';
import { LocationPickerMap } from '../components/MapComponents';
import { ConfidenceBadge, StatusBadge } from '../components/StatusBadge';

const OWNERSHIP_OPTIONS = [
  { value: 'UNKNOWN', label: 'Not Sure / Unknown (Route for Admin Verification)' },
  { value: 'MUNICIPAL', label: 'Municipal Corporation / Nagar Palika / Nagar Panchayat' },
  { value: 'PANCHAYAT', label: 'Gram Panchayat / Village Road' },
  { value: 'PWD_STATE', label: 'State Public Works Department (PWD / State Highway)' },
  { value: 'NHAI', label: 'National Highway Authority of India (NHAI)' },
  { value: 'JAL_NIGAM', label: 'Jal Nigam / Water Board' },
  { value: 'DISCOM', label: 'Electricity Discom (e.g., PVVNL / UPPCL)' },
  { value: 'DEVELOPMENT_AUTHORITY', label: 'Development Authority (e.g., MDA)' },
  { value: 'STATE_DEPT', label: 'Other State Department' }
];

export default function ReportComplaintPage() {
  const { user, lang } = useAuth();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categorySlug, setCategorySlug] = useState('');
  const [subcategorySlug, setSubcategorySlug] = useState('');
  const [infrastructureOwnership, setInfrastructureOwnership] = useState('UNKNOWN');
  const [incidentDateTime, setIncidentDateTime] = useState(
    () => new Date().toISOString().slice(0, 16)
  );
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [location, setLocation] = useState({
    areaType: 'URBAN',
    state: '',
    district: '',
    latitude: 28.9845,
    longitude: 77.7064,
    locationSource: 'MAP_PICKER',
    locationVerified: false
  });
  const [photos, setPhotos] = useState([]);
  const [video, setVideo] = useState(null);
  const [routingPreview, setRoutingPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submissionResult, setSubmissionResult] = useState(null);

  useEffect(() => {
    api.get('/meta/categories').then((r) => {
      const list = r.data.data || [];
      setCategories(list);
      if (list.length > 0 && !categorySlug) {
        setCategorySlug(list[0].slug);
      }
    });
  }, [categorySlug]);

  // Pre-fill saved location if citizen has one
  useEffect(() => {
    if (user?.savedLocation?.state) {
      setLocation((prev) => ({
        ...prev,
        areaType: user.savedLocation.areaType || prev.areaType,
        state: user.savedLocation.state?._id || user.savedLocation.state || prev.state,
        district: user.savedLocation.district?._id || user.savedLocation.district || prev.district,
        urbanLocalBody:
          user.savedLocation.urbanLocalBody?._id || user.savedLocation.urbanLocalBody || '',
        ward: user.savedLocation.ward?._id || user.savedLocation.ward || '',
        subDistrict: user.savedLocation.subDistrict?._id || user.savedLocation.subDistrict || '',
        block: user.savedLocation.block?._id || user.savedLocation.block || '',
        gramPanchayat:
          user.savedLocation.gramPanchayat?._id || user.savedLocation.gramPanchayat || '',
        village: user.savedLocation.village?._id || user.savedLocation.village || '',
        pinCode: user.savedLocation.pinCode || ''
      }));
    }
  }, [user]);

  // Live Department Routing Preview whenever location/category/ownership changes
  useEffect(() => {
    if (!location.state || !location.district || !categorySlug) {
      setRoutingPreview(null);
      return;
    }
    api
      .post('/routing/evaluate', {
        stateId: location.state,
        districtId: location.district,
        areaType: location.areaType,
        urbanLocalBodyId: location.urbanLocalBody || null,
        blockId: location.block || null,
        categorySlug,
        subcategorySlug: subcategorySlug || null,
        infrastructureOwnership
      })
      .then((res) => setRoutingPreview(res.data.data))
      .catch(() => setRoutingPreview(null));
  }, [
    location.state,
    location.district,
    location.areaType,
    location.urbanLocalBody,
    location.block,
    categorySlug,
    subcategorySlug,
    infrastructureOwnership
  ]);

  const activeCategory = categories.find((c) => c.slug === categorySlug);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!location.state || !location.district) {
      setError('Please select State/UT and District in the Administrative Location section.');
      return;
    }
    if (!address.trim() || address.trim().length < 4) {
      setError('Please enter a street address or spot description.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('categorySlug', categorySlug);
      if (subcategorySlug) formData.append('subcategorySlug', subcategorySlug);
      formData.append('infrastructureOwnership', infrastructureOwnership);
      formData.append('incidentDateTime', incidentDateTime);
      formData.append(
        'location',
        JSON.stringify({
          ...location,
          address,
          landmark
        })
      );

      photos.forEach((f) => formData.append('photos', f));
      if (video) formData.append('video', video);

      const { data } = await api.post('/complaints', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setSubmissionResult({
        complaint: data.data,
        potentialDuplicates: data.potentialDuplicates || []
      });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to submit complaint'));
    } finally {
      setSubmitting(false);
    }
  };

  if (submissionResult) {
    const c = submissionResult.complaint;
    return (
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="bg-white rounded-2xl border border-emerald-200 shadow-sm p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3 text-emerald-700">
            <CheckCircle2 className="w-8 h-8 shrink-0" />
            <div>
              <h1 className="text-xl font-bold text-navy-900">Grievance Registered Successfully</h1>
              <p className="text-sm text-slate-600">
                Reference ID: <span className="font-mono font-bold text-navy-900">{c.complaintCode}</span>
              </p>
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-2 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={c.status} />
              <ConfidenceBadge level={c.routing?.confidenceLevel} />
            </div>
            <p className="font-semibold text-navy-900">{c.title}</p>
            <p className="text-xs text-slate-600">
              <strong>Routed Authority:</strong>{' '}
              {c.routing?.localAuthority?.nameEn || 'Queued for Local Administrator Verification'}
            </p>
            <p className="text-xs text-slate-600">
              <strong>Routing Note:</strong> {c.routing?.routingReason}
            </p>
            <p className="text-xs text-slate-600">
              <strong>Target Window:</strong> {c.sla?.targetHours} hours (
              {c.sla?.isInternalTarget ? 'Internal Project Target' : 'Guideline Reference'})
            </p>
          </div>

          {submissionResult.potentialDuplicates.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900 space-y-2">
              <div className="flex items-center gap-2 font-bold">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>Nearby Similar Grievances Detected (Not Auto-Merged)</span>
              </div>
              <ul className="space-y-1">
                {submissionResult.potentialDuplicates.map((dup) => (
                  <li key={dup.complaint}>
                    <Link to={`/complaints/${dup.complaint}`} className="underline font-semibold">
                      {dup.complaintCode}
                    </Link>{' '}
                    – {dup.title} ({dup.distanceMeters}m away, similarity {Math.round(dup.similarityScore * 100)}%)
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate(`/complaints/${c._id}`)}
              className="px-5 py-2.5 rounded-lg bg-navy-800 hover:bg-navy-900 text-white text-sm font-semibold"
            >
              Track Complaint Timeline
            </button>
            <button
              type="button"
              onClick={() => {
                setSubmissionResult(null);
                setTitle('');
                setDescription('');
                setPhotos([]);
                setVideo(null);
              }}
              className="px-5 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-navy-900 text-sm font-semibold"
            >
              Report Another Issue
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-navy-900">Report a Civic Grievance</h1>
        <p className="text-sm text-slate-600">
          Select your exact urban or rural jurisdiction so JanSamasya routes your issue transparently.
        </p>
      </div>

      {error && (
        <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Step 1: Issue Details */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <h2 className="text-sm font-bold text-navy-900 border-b border-slate-100 pb-2">
            1. Issue Category & Description
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Issue Category *</label>
              <select
                value={categorySlug}
                onChange={(e) => {
                  setCategorySlug(e.target.value);
                  setSubcategorySlug('');
                }}
                required
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {categories.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {pickLocalized(cat, lang)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Subcategory</label>
              <select
                value={subcategorySlug}
                onChange={(e) => setSubcategorySlug(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="">-- Select Subcategory (Optional) --</option>
                {(activeCategory?.subcategories || []).map((sub) => (
                  <option key={sub.slug} value={sub.slug}>
                    {pickLocalized(sub, lang)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1">
              Infrastructure Ownership (Helps Route Roads & Streetlights Accurately)
            </label>
            <select
              value={infrastructureOwnership}
              onChange={(e) => setInfrastructureOwnership(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              {OWNERSHIP_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            {activeCategory?.requiresOwnershipClarification && (
              <p className="text-xs text-amber-700 mt-1 flex items-center gap-1">
                <Info className="w-3.5 h-3.5 shrink-0" />
                GPS coordinates alone cannot determine road/pole ownership. If unsure, keep Unknown so a Local Administrator verifies before routing.
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1">Complaint Title *</label>
            <input
              type="text"
              required
              minLength={5}
              maxLength={180}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Concise summary (e.g., Broken water pipeline flooding Ward 22 lane)"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1">Detailed Description *</label>
            <textarea
              required
              minLength={15}
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the severity, duration, and impact on residents or commuters..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-navy-900 mb-1">Street Address / Spot *</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House/plot/road stretch or village landmark"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Incident Date & Time</label>
              <input
                type="datetime-local"
                value={incidentDateTime}
                onChange={(e) => setIncidentDateTime(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1">Nearby Landmark (Optional)</label>
            <input
              type="text"
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
              placeholder="e.g., Opposite Primary Health Centre / Central Market Gate"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        {/* Step 2: Administrative Location */}
        <LocationSelector value={location} onChange={setLocation} showGpsAndPin />

        {/* Step 3: Map Picker */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-navy-900 flex items-center gap-2">
              <Compass className="w-4 h-4 text-civic-teal" />
              Pinpoint Spot on Map (Click or Drag Marker)
            </h3>
            <span className="text-xs font-mono text-slate-600">
              Lat: {location.latitude} | Lng: {location.longitude}
            </span>
          </div>
          <LocationPickerMap
            latitude={location.latitude}
            longitude={location.longitude}
            onPick={({ latitude, longitude }) =>
              setLocation((prev) => ({
                ...prev,
                latitude,
                longitude,
                locationSource: 'MAP_PICKER'
              }))
            }
          />
        </div>

        {/* Live Routing Preview */}
        {routingPreview && (
          <div className="bg-navy-50 border border-navy-200 rounded-xl p-4 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-navy-800">
                Intelligent Department Routing Preview
              </span>
              <ConfidenceBadge level={routingPreview.confidenceLevel} />
            </div>
            <p className="text-sm font-semibold text-navy-900">
              {routingPreview.localAuthorityDetails?.nameEn ||
                'Will be placed in Local Administrator Verification Queue'}
            </p>
            <p className="text-xs text-slate-600">{routingPreview.routingReason}</p>
          </div>
        )}

        {/* Step 4: Media Upload */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1.5 flex items-center gap-1.5">
              <Camera className="w-4 h-4 text-civic-teal" />
              Photos (Max 5, JPEG/PNG/WebP, 5MB each)
            </label>
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setPhotos(Array.from(e.target.files || []).slice(0, 5))}
              className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-slate-100 file:font-semibold file:text-navy-900 hover:file:bg-slate-200"
            />
            {photos.length > 0 && (
              <p className="text-xs text-emerald-700 mt-1">{photos.length} photo(s) selected</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1.5 flex items-center gap-1.5">
              <Video className="w-4 h-4 text-civic-teal" />
              Optional Video Evidence (MP4/WebM)
            </label>
            <input
              type="file"
              accept="video/mp4,video/webm"
              onChange={(e) => setVideo(e.target.files?.[0] || null)}
              className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-slate-100 file:font-semibold file:text-navy-900 hover:file:bg-slate-200"
            />
            {video && <p className="text-xs text-emerald-700 mt-1">Selected: {video.name}</p>}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-civic-teal hover:bg-civic-tealDark text-white font-bold text-sm shadow-md transition disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            {submitting ? 'Submitting & Evaluating Routing...' : 'Submit Civic Grievance'}
          </button>
        </div>
      </form>
    </div>
  );
}
