import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, AlertTriangle, Upload, Briefcase } from 'lucide-react';
import api, { getApiErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/StatusBadge';
import { CategoryBarChart } from '../components/AnalyticsCharts';

export default function OfficerDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('ALL');
  const [activeId, setActiveId] = useState(null);
  const [nextStatus, setNextStatus] = useState('In Progress');
  const [remark, setRemark] = useState('');
  const [officialPriority, setOfficialPriority] = useState('MEDIUM');
  const [evidenceFiles, setEvidenceFiles] = useState([]);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [error, setError] = useState('');

  const loadDashboard = useCallback(() => {
    setLoading(true);
    api
      .get('/dashboard/officer')
      .then((res) => setData(res.data.data))
      .catch((err) => setError(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleAccept = async (id) => {
    setError('');
    setFeedbackMsg('');
    try {
      await api.patch(`/complaints/${id}/accept`, {
        remark: `Accepted for field action by ${user?.name}`
      });
      setFeedbackMsg('Complaint assignment accepted.');
      loadDashboard();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    if (!activeId) return;
    setError('');
    setFeedbackMsg('');
    try {
      const fd = new FormData();
      fd.append('status', nextStatus);
      fd.append('remark', remark);
      fd.append('officialPriority', officialPriority);
      evidenceFiles.forEach((f) => fd.append('evidencePhotos', f));

      await api.patch(`/complaints/${activeId}/status`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setFeedbackMsg(`Complaint updated to ${nextStatus}.`);
      setActiveId(null);
      setRemark('');
      setEvidenceFiles([]);
      loadDashboard();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const summary = data?.summary || {
    assignedTotal: 0,
    pendingAcceptance: 0,
    activeCases: 0,
    overdueCases: 0,
    resolvedCases: 0
  };

  const cases = (data?.cases || []).filter((c) => {
    if (tab === 'OVERDUE') return c.sla?.isOverdue && !['Resolved', 'Rejected'].includes(c.status);
    if (tab === 'PENDING_ACCEPT') return c.status === 'Assigned';
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 flex items-center gap-2">
          <Briefcase className="w-6 h-6 text-civic-teal" />
          Department Officer Dashboard
        </h1>
        <p className="text-sm text-slate-500">
          {user?.name} • Jurisdiction: {user?.jurisdiction?.district?.nameEn || 'Assigned District'} •{' '}
          {user?.jurisdiction?.localAuthority?.nameEn || user?.department?.nameEn || 'Department Desk'}
        </p>
      </div>

      {feedbackMsg && <div className="p-3 rounded-lg bg-emerald-50 text-emerald-800 text-sm">{feedbackMsg}</div>}
      {error && <div className="p-3 rounded-lg bg-rose-50 text-rose-700 text-sm">{error}</div>}

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-xl border p-4">
          <p className="text-xs font-semibold text-slate-500">Assigned Cases</p>
          <p className="text-2xl font-extrabold text-navy-900 mt-1">{summary.assignedTotal}</p>
        </div>
        <div className="bg-white rounded-xl border p-4">
          <p className="text-xs font-semibold text-slate-500">Pending Acceptance</p>
          <p className="text-2xl font-extrabold text-indigo-700 mt-1">{summary.pendingAcceptance}</p>
        </div>
        <div className="bg-white rounded-xl border p-4">
          <p className="text-xs font-semibold text-slate-500">Active Cases</p>
          <p className="text-2xl font-extrabold text-civic-teal mt-1">{summary.activeCases}</p>
        </div>
        <div className="bg-white rounded-xl border p-4">
          <p className="text-xs font-semibold text-slate-500">Overdue Cases</p>
          <p className="text-2xl font-extrabold text-rose-700 mt-1">{summary.overdueCases}</p>
        </div>
        <div className="bg-white rounded-xl border p-4">
          <p className="text-xs font-semibold text-slate-500">Resolved</p>
          <p className="text-2xl font-extrabold text-emerald-700 mt-1">{summary.resolvedCases}</p>
        </div>
      </div>

      <CategoryBarChart data={data?.byCategory || []} title="Department Caseload by Category" />

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-slate-50">
          <h2 className="text-sm font-bold text-navy-900">Assigned Grievances Queue</h2>
          <div className="flex gap-2 text-xs">
            {[
              ['ALL', 'All Cases'],
              ['PENDING_ACCEPT', 'Pending Acceptance'],
              ['OVERDUE', 'Overdue Only']
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`px-3 py-1.5 rounded-lg font-semibold ${
                  tab === key ? 'bg-navy-800 text-white' : 'bg-white border border-slate-200 text-slate-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading assigned cases...</div>
        ) : cases.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No complaints in this view.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {cases.map((c) => (
              <div key={c._id} className="p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold bg-navy-50 text-navy-800 px-2 py-0.5 rounded">
                        {c.complaintCode}
                      </span>
                      <StatusBadge status={c.status} />
                      {c.sla?.isOverdue && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                          <AlertTriangle className="w-3 h-3" /> OVERDUE
                        </span>
                      )}
                    </div>
                    <Link
                      to={`/complaints/${c._id}`}
                      className="block text-sm font-bold text-navy-900 hover:text-civic-teal mt-1"
                    >
                      {c.title}
                    </Link>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {c.location?.address} • Due:{' '}
                      {c.sla?.dueAt ? new Date(c.sla.dueAt).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {c.status === 'Assigned' && (
                      <button
                        type="button"
                        onClick={() => handleAccept(c._id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-800 hover:bg-navy-900 text-white text-xs font-semibold"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        Accept Assignment
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setActiveId(activeId === c._id ? null : c._id)}
                      className="px-3 py-1.5 rounded-lg bg-civic-teal hover:bg-civic-tealDark text-white text-xs font-semibold"
                    >
                      Update Status / Evidence
                    </button>
                  </div>
                </div>

                {activeId === c._id && (
                  <form
                    onSubmit={handleStatusSubmit}
                    className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="block font-semibold mb-1">New Status</label>
                        <select
                          value={nextStatus}
                          onChange={(e) => setNextStatus(e.target.value)}
                          className="w-full px-3 py-2 border rounded-lg bg-white"
                        >
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                          <option value="Under Review">Under Review</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">Official Priority</label>
                        <select
                          value={officialPriority}
                          onChange={(e) => setOfficialPriority(e.target.value)}
                          className="w-full px-3 py-2 border rounded-lg bg-white"
                        >
                          <option value="LOW">LOW</option>
                          <option value="MEDIUM">MEDIUM</option>
                          <option value="HIGH">HIGH</option>
                          <option value="URGENT">URGENT</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Action Remark *</label>
                      <textarea
                        required
                        minLength={3}
                        rows={2}
                        value={remark}
                        onChange={(e) => setRemark(e.target.value)}
                        placeholder="Describe field inspection, repair work done, or reason..."
                        className="w-full px-3 py-2 text-xs border rounded-lg bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1 flex items-center gap-1">
                        <Upload className="w-3.5 h-3.5" /> Upload Progress / Resolution Photos
                      </label>
                      <input
                        type="file"
                        multiple
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => setEvidenceFiles(Array.from(e.target.files || []).slice(0, 4))}
                        className="text-xs"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-lg bg-navy-800 text-white text-xs font-semibold"
                      >
                        Save Status Update
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveId(null)}
                        className="px-4 py-2 rounded-lg bg-white border text-xs"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
