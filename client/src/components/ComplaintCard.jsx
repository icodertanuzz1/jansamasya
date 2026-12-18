import { Link } from 'react-router-dom';
import { ThumbsUp, MapPin, Building2, Clock, ArrowRight } from 'lucide-react';
import { StatusBadge, ConfidenceBadge } from './StatusBadge';

export default function ComplaintCard({ complaint, onUpvote }) {
  const districtName = complaint.location?.district?.nameEn || '';
  const stateName = complaint.location?.state?.nameEn || '';
  const authorityName = complaint.routing?.localAuthority?.nameEn;

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:border-civic-teal/50 hover:shadow-md transition flex flex-col justify-between gap-4">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-semibold text-navy-700 bg-navy-50 px-2 py-0.5 rounded">
              {complaint.complaintCode}
            </span>
            {complaint.isDemoData && (
              <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">
                DEMO
              </span>
            )}
          </div>
          <StatusBadge status={complaint.status} />
        </div>

        <Link
          to={`/complaints/${complaint._id}`}
          className="text-base font-bold text-navy-900 hover:text-civic-teal transition line-clamp-2"
        >
          {complaint.title}
        </Link>

        <p className="text-sm text-slate-600 mt-1.5 line-clamp-2">{complaint.description}</p>

        <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-md border border-slate-100">
            <MapPin className="w-3.5 h-3.5 text-civic-teal" />
            {complaint.location?.areaType} • {districtName}
            {stateName ? `, ${stateName}` : ''}
          </span>
          {authorityName && (
            <span className="inline-flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-md border border-slate-100">
              <Building2 className="w-3.5 h-3.5 text-navy-600" />
              {authorityName}
            </span>
          )}
          <ConfidenceBadge level={complaint.routing?.confidenceLevel} />
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {onUpvote ? (
            <button
              type="button"
              onClick={() => onUpvote(complaint)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                complaint.hasVoted
                  ? 'bg-civic-teal text-white border-civic-teal'
                  : 'bg-white text-navy-800 border-slate-200 hover:border-civic-teal'
              }`}
            >
              <ThumbsUp className="w-3.5 h-3.5" />
              <span>{complaint.upvoteCount || 0}</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
              <ThumbsUp className="w-3.5 h-3.5 text-civic-teal" />
              {complaint.upvoteCount || 0}
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-xs text-slate-400">
            <Clock className="w-3.5 h-3.5" />
            {new Date(complaint.createdAt).toLocaleDateString()}
          </span>
        </div>

        <Link
          to={`/complaints/${complaint._id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-civic-teal hover:text-civic-tealDark"
        >
          Track <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
