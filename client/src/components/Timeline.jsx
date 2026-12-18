import { CheckCircle2, Clock, AlertTriangle, FileCheck2 } from 'lucide-react';

export default function Timeline({ items = [] }) {
  if (!items.length) {
    return <p className="text-sm text-slate-500 py-4">No timeline events recorded yet.</p>;
  }

  const getIcon = (actionType) => {
    if (actionType === 'ESCALATED') return <AlertTriangle className="w-4 h-4 text-red-600" />;
    if (actionType === 'STATUS_CHANGED' || actionType === 'ACCEPTED') {
      return <CheckCircle2 className="w-4 h-4 text-civic-teal" />;
    }
    if (actionType === 'ROUTED' || actionType === 'ROUTING_VERIFIED') {
      return <FileCheck2 className="w-4 h-4 text-navy-700" />;
    }
    return <Clock className="w-4 h-4 text-slate-500" />;
  };

  return (
    <ol className="relative border-l-2 border-slate-200 ml-3 space-y-5">
      {items.map((item) => (
        <li key={item._id} className="ml-6">
          <span className="absolute -left-[13px] flex items-center justify-center w-6 h-6 bg-white rounded-full border border-slate-300 shadow-sm">
            {getIcon(item.actionType)}
          </span>
          <div className="bg-slate-50 rounded-lg p-3 border border-slate-200/80">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-navy-900 uppercase tracking-wide">
                {item.actionType.replace(/_/g, ' ')}
                {item.newStatus ? ` → ${item.newStatus}` : ''}
              </span>
              <span className="text-[11px] text-slate-400">
                {new Date(item.createdAt).toLocaleString()}
              </span>
            </div>
            {item.remark && <p className="text-sm text-slate-700 mt-1">{item.remark}</p>}
            <p className="text-[11px] text-slate-500 mt-1">
              Actor: {item.actor?.name || item.actorRole} ({item.actorRole})
            </p>
            {item.evidencePhotos?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {item.evidencePhotos.map((p, idx) => (
                  <a key={idx} href={p.url} target="_blank" rel="noreferrer">
                    <img
                      src={p.url}
                      alt="Officer progress evidence"
                      className="w-20 h-20 object-cover rounded-lg border border-slate-200"
                    />
                  </a>
                ))}
              </div>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
