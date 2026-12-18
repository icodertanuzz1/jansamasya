const STATUS_STYLES = {
  Submitted: 'bg-slate-100 text-slate-700 border-slate-200',
  'Under Review': 'bg-blue-50 text-blue-700 border-blue-200',
  'Department Verification Required': 'bg-amber-50 text-amber-800 border-amber-300',
  Assigned: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Accepted: 'bg-cyan-50 text-cyan-800 border-cyan-200',
  'In Progress': 'bg-teal-50 text-teal-800 border-teal-200',
  Resolved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  Escalated: 'bg-red-100 text-red-800 border-red-300 font-semibold',
  Reopened: 'bg-orange-50 text-orange-800 border-orange-200'
};

const CONFIDENCE_STYLES = {
  HIGH: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  MEDIUM: 'bg-amber-50 text-amber-700 border-amber-200',
  LOW: 'bg-rose-50 text-rose-700 border-rose-200'
};

export function StatusBadge({ status }) {
  const cls = STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${cls}`}>
      {status}
    </span>
  );
}

export function ConfidenceBadge({ level }) {
  const cls = CONFIDENCE_STYLES[level] || CONFIDENCE_STYLES.LOW;
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold border ${cls}`}>
      Routing: {level || 'LOW'}
    </span>
  );
}
