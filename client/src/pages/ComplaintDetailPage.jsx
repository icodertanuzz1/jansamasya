import { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ThumbsUp, MapPin, Building2, Clock, Star, ArrowLeft } from 'lucide-react';
import api, { getApiErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { StatusBadge, ConfidenceBadge } from '../components/StatusBadge';
import Timeline from '../components/Timeline';
import { LocationPickerMap } from '../components/MapComponents';

export default function ComplaintDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [satisfied, setSatisfied] = useState(true);
  const [reopen, setReopen] = useState(false);
  const [fbSuccess, setFbSuccess] = useState('');

  const loadDetail = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/complaints/${id}`);
      setDetail(data.data);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleVoteToggle = async () => {
    if (!user) return navigate('/login');
    const c = detail.complaint;
    try {
      const res = c.hasVoted
        ? await api.delete(`/complaints/${c._id}/vote`)
        : await api.post(`/complaints/${c._id}/vote`);
      setDetail((prev) => ({
        ...prev,
        complaint: {
          ...prev.complaint,
          hasVoted: res.data.data.hasVoted,
          upvoteCount: res.data.data.upvoteCount
        }
      }));
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleFeedback = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post(`/complaints/${id}/feedback`, {
        rating,
        comment,
        resolvedToSatisfaction: satisfied,
        reopen
      });
      setFbSuccess(reopen ? 'Feedback submitted and complaint reopened.' : 'Thank you for your resolution review.');
      loadDetail();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  if (loading) {
    return <div className="max-w-5xl mx-auto p-8 text-sm text-slate-500">Loading grievance record...</div>;
  }

  if (!detail?.complaint) {
    return (
      <div className="max-w-5xl mx-auto p-8">
        <div className="p-4 rounded-xl bg-rose-50 text-rose-700 text-sm">{error || 'Not found'}</div>
      </div>
    );
  }

  const { complaint, timeline, feedback } = detail;
  const coords = complaint.location?.coordinates?.coordinates || [77.7064, 28.9845];
  const isOwner = user && String(user._id) === String(complaint.citizen?._id || complaint.citizen);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <Link to="/explore" className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-800 hover:underline">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Explorer
      </Link>

      {error && <div className="p-3 rounded-lg bg-rose-50 text-rose-700 text-sm">{error}</div>}
      {fbSuccess && <div className="p-3 rounded-lg bg-emerald-50 text-emerald-800 text-sm">{fbSuccess}</div>}

      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold bg-navy-50 text-navy-800 px-2.5 py-1 rounded">
              {complaint.complaintCode}
            </span>
            <StatusBadge status={complaint.status} />
            <ConfidenceBadge level={complaint.routing?.confidenceLevel} />
            {complaint.isDemoData && (
              <span className="text-[11px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded border">
                DEMO PILOT
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleVoteToggle}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border transition ${
              complaint.hasVoted
                ? 'bg-civic-teal text-white border-civic-teal'
                : 'bg-white text-navy-900 border-slate-300 hover:border-civic-teal'
            }`}
          >
            <ThumbsUp className="w-4 h-4" />
            {complaint.hasVoted ? 'Upvoted' : 'Upvote'} ({complaint.upvoteCount || 0})
          </button>
        </div>

        <h1 className="text-xl sm:text-2xl font-bold text-navy-900">{complaint.title}</h1>
        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{complaint.description}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100 text-xs">
          <div className="space-y-1.5">
            <p className="font-bold text-navy-900 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-civic-teal" /> Administrative Location
            </p>
            <p className="text-slate-700">
              <strong>State / District:</strong> {complaint.location?.state?.nameEn} / {complaint.location?.district?.nameEn}
            </p>
            <p className="text-slate-700">
              <strong>Area Type:</strong> {complaint.location?.areaType}
              {complaint.location?.areaType === 'URBAN' && complaint.location?.urbanLocalBody
                ? ` • ${complaint.location.urbanLocalBody.nameEn}${
                    complaint.location.ward ? ` (Ward ${complaint.location.ward.wardNumber})` : ''
                  }`
                : ''}
              {complaint.location?.areaType === 'RURAL' && complaint.location?.block
                ? ` • Block: ${complaint.location.block.nameEn}${
                    complaint.location.gramPanchayat ? ` • GP: ${complaint.location.gramPanchayat.nameEn}` : ''
                  }`
                : ''}
            </p>
            <p className="text-slate-700">
              <strong>Address:</strong> {complaint.location?.address}{' '}
              {complaint.location?.pinCode ? `(PIN: ${complaint.location.pinCode})` : ''}
            </p>
          </div>

          <div className="space-y-1.5">
            <p className="font-bold text-navy-900 flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-navy-700" /> Department Routing & SLA
            </p>
            <p className="text-slate-700">
              <strong>Authority:</strong>{' '}
              {complaint.routing?.localAuthority?.nameEn || 'Pending Local Admin Verification'}
            </p>
            <p className="text-slate-700">
              <strong>Assigned Officer:</strong> {complaint.routing?.assignedOfficer?.name || 'Pending assignment'}
            </p>
            <p className="text-slate-700">
              <strong>Routing Basis:</strong> {complaint.routing?.routingReason}
            </p>
            <p className="text-slate-700 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <strong>Target Due:</strong>{' '}
              {complaint.sla?.dueAt ? new Date(complaint.sla.dueAt).toLocaleString() : 'N/A'}{' '}
              {complaint.sla?.isOverdue && (
                <span className="text-rose-600 font-bold ml-1">(OVERDUE)</span>
              )}
            </p>
          </div>
        </div>

        {(complaint.media?.photos?.length > 0 || complaint.media?.video) && (
          <div className="pt-3 border-t border-slate-100">
            <h3 className="text-xs font-bold text-navy-900 mb-2">Submitted Evidence</h3>
            <div className="flex flex-wrap gap-3">
              {complaint.media.photos.map((photo, idx) => (
                <a key={idx} href={photo.url} target="_blank" rel="noreferrer">
                  <img
                    src={photo.url}
                    alt={`Complaint evidence ${idx + 1}`}
                    className="w-32 h-24 object-cover rounded-lg border border-slate-200"
                  />
                </a>
              ))}
              {complaint.media.video && (
                <video src={complaint.media.video.url} controls className="w-56 h-32 rounded-lg border" />
              )}
            </div>
          </div>
        )}
      </div>

      {/* Location Map */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
        <h2 className="text-sm font-bold text-navy-900">Reported Coordinates</h2>
        <LocationPickerMap latitude={coords[1]} longitude={coords[0]} onPick={() => {}} />
      </div>

      {/* Citizen Resolution Feedback */}
      {isOwner && complaint.status === 'Resolved' && (
        <form onSubmit={handleFeedback} className="bg-white rounded-2xl border border-teal-200 p-6 space-y-4">
          <h2 className="text-base font-bold text-navy-900 flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-500" />
            Resolution Review & Feedback
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <label className="block text-xs font-semibold mb-1">Rating (1-5)</label>
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="w-full px-3 py-2 border rounded-lg bg-white"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} Star(s)
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2 pt-5">
              <input
                type="checkbox"
                checked={satisfied}
                onChange={(e) => setSatisfied(e.target.checked)}
                id="sat"
              />
              <label htmlFor="sat" className="text-xs font-medium">
                Resolved to my satisfaction
              </label>
            </div>
            <div className="flex items-center gap-2 pt-5">
              <input
                type="checkbox"
                checked={reopen}
                onChange={(e) => setReopen(e.target.checked)}
                id="reopen"
              />
              <label htmlFor="reopen" className="text-xs font-medium text-rose-700">
                Issue persists — Reopen grievance
              </label>
            </div>
          </div>
          <textarea
            rows={2}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your feedback on resolution quality..."
            className="w-full px-3 py-2 text-sm border rounded-lg"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-civic-teal hover:bg-civic-tealDark text-white text-xs font-semibold"
          >
            Submit Resolution Review
          </button>
        </form>
      )}

      {feedback?.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
          <h2 className="text-sm font-bold text-navy-900">Citizen Resolution Reviews</h2>
          {feedback.map((f) => (
            <div key={f._id} className="text-xs bg-slate-50 p-3 rounded-lg border border-slate-200">
              <span className="font-bold">Rating: {f.rating}/5</span> •{' '}
              <span>{f.resolvedToSatisfaction ? 'Satisfied' : 'Unsatisfied'}</span>
              {f.comment && <p className="mt-1 text-slate-700">{f.comment}</p>}
            </div>
          ))}
        </div>
      )}

      {/* Immutable Timeline */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="text-base font-bold text-navy-900 mb-4">Accountability & Status Timeline</h2>
        <Timeline items={timeline} />
      </div>
    </div>
  );
}
