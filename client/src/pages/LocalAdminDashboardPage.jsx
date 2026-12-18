import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, AlertTriangle, RefreshCw, CheckCircle2 } from 'lucide-react';
import api, { getApiErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { StatusBadge, ConfidenceBadge } from '../components/StatusBadge';

export default function LocalAdminDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [authorities, setAuthorities] = useState([]);
  const [rules, setRules] = useState([]);
  const [tab, setTab] = useState('VERIFICATION');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  // Inline verification form state keyed by complaintId
  const [verifyForms, setVerifyForms] = useState({});
  // Escalation reassignment state
  const [reassignOfficer, setReassignOfficer] = useState({});

  const loadAll = useCallback(async () => {
    setError('');
    try {
      const districtId = user?.jurisdiction?.district?._id || user?.jurisdiction?.district || '';
      const [dashRes, deptRes, ruleRes] = await Promise.all([
        api.get('/dashboard/local-admin'),
        api.get(`/departments${districtId ? `?districtId=${districtId}` : ''}`),
        api.get('/routing/rules')
      ]);
      setData(dashRes.data.data);
      setDepartments(deptRes.data.data.departments || []);
      setAuthorities(deptRes.data.data.localAuthorities || []);
      setRules(ruleRes.data.data || []);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }, [user]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleVerifyRouting = async (complaintId) => {
    const form = verifyForms[complaintId] || {};
    if (!form.departmentId || !form.localAuthorityId) {
      setError('Select both Department and Local Authority before verifying.');
      return;
    }
    setError('');
    setMsg('');
    try {
      await api.patch(`/complaints/${complaintId}/verify-routing`, form);
      setMsg('Complaint routing verified and updated.');
      loadAll();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleRunEscalationCheck = async () => {
    setError('');
    setMsg('');
    try {
      const res = await api.post('/escalations/run');
      setMsg(`Escalation check completed: ${res.data.escalatedCount} complaint(s) escalated.`);
      loadAll();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleReassignEscalation = async (escalationId) => {
    const officerId = reassignOfficer[escalationId];
    if (!officerId) return;
    try {
      await api.patch(`/escalations/${escalationId}/reassign`, { officerId });
      setMsg('Escalated complaint reassigned.');
      loadAll();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleToggleRule = async (rule) => {
    try {
      await api.patch(`/routing/rules/${rule._id}`, {
        isActive: !rule.isActive,
        verificationStatus: rule.verificationStatus === 'PENDING' ? 'APPROVED' : rule.verificationStatus
      });
      setMsg(`Routing rule updated.`);
      loadAll();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const summary = data?.summary || {
    totalComplaints: 0,
    resolvedCount: 0,
    pendingCount: 0,
    overdueCount: 0,
    verificationPendingCount: 0,
    openEscalationsCount: 0
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-civic-teal" />
            Local Administrator Dashboard
          </h1>
          <p className="text-sm text-slate-500">
            Jurisdiction: {user?.jurisdiction?.district?.nameEn || 'District'} • Routing verification, escalations & performance
          </p>
        </div>

        <button
          type="button"
          onClick={handleRunEscalationCheck}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-navy-800 hover:bg-navy-900 text-white text-xs font-semibold"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Run SLA Escalation Check
        </button>
      </div>

      {msg && <div className="p-3 rounded-lg bg-emerald-50 text-emerald-800 text-sm">{msg}</div>}
      {error && <div className="p-3 rounded-lg bg-rose-50 text-rose-700 text-sm">{error}</div>}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white rounded-xl border p-4">
          <p className="text-[11px] font-semibold text-slate-500">Jurisdiction Total</p>
          <p className="text-2xl font-extrabold text-navy-900 mt-1">{summary.totalComplaints}</p>
        </div>
        <div className="bg-white rounded-xl border p-4">
          <p className="text-[11px] font-semibold text-slate-500">Pending</p>
          <p className="text-2xl font-extrabold text-amber-700 mt-1">{summary.pendingCount}</p>
        </div>
        <div className="bg-white rounded-xl border p-4">
          <p className="text-[11px] font-semibold text-slate-500">Resolved</p>
          <p className="text-2xl font-extrabold text-emerald-700 mt-1">{summary.resolvedCount}</p>
        </div>
        <div className="bg-white rounded-xl border p-4">
          <p className="text-[11px] font-semibold text-slate-500">Overdue</p>
          <p className="text-2xl font-extrabold text-rose-700 mt-1">{summary.overdueCount}</p>
        </div>
        <div className="bg-white rounded-xl border p-4">
          <p className="text-[11px] font-semibold text-slate-500">Verify Routing</p>
          <p className="text-2xl font-extrabold text-indigo-700 mt-1">{summary.verificationPendingCount}</p>
        </div>
        <div className="bg-white rounded-xl border p-4">
          <p className="text-[11px] font-semibold text-slate-500">Open Escalations</p>
          <p className="text-2xl font-extrabold text-red-700 mt-1">{summary.openEscalationsCount}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {[
          ['VERIFICATION', `Routing Verification Queue (${data?.verificationQueue?.length || 0})`],
          ['ESCALATIONS', `Escalation Queue (${data?.escalations?.length || 0})`],
          ['PERFORMANCE', 'Department & Officer Performance'],
          ['RULES', `Local Routing Rules (${rules.length})`]
        ].map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold ${
              tab === k ? 'bg-navy-800 text-white' : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'VERIFICATION' && (
        <div className="space-y-4">
          {!data?.verificationQueue?.length ? (
            <div className="bg-white rounded-xl border p-8 text-center text-sm text-slate-500">
              No complaints currently awaiting department routing verification.
            </div>
          ) : (
            data.verificationQueue.map((c) => {
              const form = verifyForms[c._id] || {
                departmentId: c.routing?.department?._id || '',
                localAuthorityId: c.routing?.localAuthority?._id || '',
                assignedOfficerId: '',
                remark: ''
              };
              const updateForm = (patch) =>
                setVerifyForms((prev) => ({ ...prev, [c._id]: { ...form, ...patch } }));

              return (
                <div key={c._id} className="bg-white rounded-xl border border-amber-200 p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold bg-navy-50 px-2 py-0.5 rounded">
                        {c.complaintCode}
                      </span>
                      <StatusBadge status={c.status} />
                      <ConfidenceBadge level={c.routing?.confidenceLevel} />
                    </div>
                    <Link to={`/complaints/${c._id}`} className="text-xs font-semibold text-civic-teal hover:underline">
                      Inspect details →
                    </Link>
                  </div>
                  <p className="font-bold text-navy-900">{c.title}</p>
                  <p className="text-xs text-slate-600">{c.routing?.routingReason}</p>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2 text-xs">
                    <select
                      value={form.departmentId}
                      onChange={(e) => updateForm({ departmentId: e.target.value })}
                      className="px-3 py-2 border rounded-lg bg-white"
                    >
                      <option value="">-- Select Department --</option>
                      {departments.map((d) => (
                        <option key={d._id} value={d._id}>
                          {d.nameEn}
                        </option>
                      ))}
                    </select>

                    <select
                      value={form.localAuthorityId}
                      onChange={(e) => updateForm({ localAuthorityId: e.target.value })}
                      className="px-3 py-2 border rounded-lg bg-white"
                    >
                      <option value="">-- Select Local Authority --</option>
                      {authorities.map((a) => (
                        <option key={a._id} value={a._id}>
                          {a.nameEn}
                        </option>
                      ))}
                    </select>

                    <select
                      value={form.assignedOfficerId}
                      onChange={(e) => updateForm({ assignedOfficerId: e.target.value })}
                      className="px-3 py-2 border rounded-lg bg-white"
                    >
                      <option value="">-- Assign Officer (Optional) --</option>
                      {(data?.officers || []).map((o) => (
                        <option key={o._id} value={o._id}>
                          {o.name}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => handleVerifyRouting(c._id)}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-civic-teal hover:bg-civic-tealDark text-white font-semibold"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Verify & Route
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'ESCALATIONS' && (
        <div className="space-y-4">
          {!data?.escalations?.length ? (
            <div className="bg-white rounded-xl border p-8 text-center text-sm text-slate-500">
              No open escalations in this jurisdiction.
            </div>
          ) : (
            data.escalations.map((esc) => (
              <div key={esc._id} className="bg-white rounded-xl border border-rose-200 p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-rose-700">
                    <AlertTriangle className="w-4 h-4" />
                    <span>{esc.complaint?.complaintCode}</span>
                    <span>• Overdue {esc.overdueHours}h</span>
                  </div>
                  <p className="font-bold text-navy-900 mt-1">{esc.complaint?.title}</p>
                  <p className="text-xs text-slate-600 mt-0.5">{esc.reason}</p>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <select
                    value={reassignOfficer[esc._id] || ''}
                    onChange={(e) => setReassignOfficer((p) => ({ ...p, [esc._id]: e.target.value }))}
                    className="px-3 py-2 border rounded-lg bg-white"
                  >
                    <option value="">-- Select Officer to Reassign --</option>
                    {(data?.officers || []).map((o) => (
                      <option key={o._id} value={o._id}>
                        {o.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => handleReassignEscalation(esc._id)}
                    className="px-3.5 py-2 rounded-lg bg-navy-800 text-white font-semibold"
                  >
                    Reassign
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'PERFORMANCE' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border p-5">
            <h3 className="text-sm font-bold text-navy-900 mb-3">Department Performance</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b text-slate-500">
                    <th className="py-2">Department</th>
                    <th className="py-2">Total</th>
                    <th className="py-2">Resolved</th>
                    <th className="py-2">Overdue</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {(data?.departmentPerf || []).map((row, idx) => (
                    <tr key={idx}>
                      <td className="py-2 font-medium text-navy-900">{row.nameEn}</td>
                      <td className="py-2">{row.total}</td>
                      <td className="py-2 text-emerald-700 font-semibold">{row.resolved}</td>
                      <td className="py-2 text-rose-700 font-semibold">{row.overdue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-xl border p-5">
            <h3 className="text-sm font-bold text-navy-900 mb-3">Officer Performance</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b text-slate-500">
                    <th className="py-2">Officer</th>
                    <th className="py-2">Assigned</th>
                    <th className="py-2">Resolved</th>
                    <th className="py-2">Overdue</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {(data?.officerPerf || []).map((row, idx) => (
                    <tr key={idx}>
                      <td className="py-2 font-medium text-navy-900">{row.name}</td>
                      <td className="py-2">{row.assigned}</td>
                      <td className="py-2 text-emerald-700 font-semibold">{row.resolved}</td>
                      <td className="py-2 text-rose-700 font-semibold">{row.overdue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'RULES' && (
        <div className="bg-white rounded-xl border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b text-slate-600">
                <tr>
                  <th className="p-3">Rule</th>
                  <th className="p-3">Area / Category</th>
                  <th className="p-3">Authority</th>
                  <th className="p-3">Confidence</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {rules.map((r) => (
                  <tr key={r._id}>
                    <td className="p-3 font-medium text-navy-900">{r.name}</td>
                    <td className="p-3">
                      {r.areaType} / {r.categorySlug} ({r.infrastructureOwnership})
                    </td>
                    <td className="p-3">{r.localAuthority?.nameEn}</td>
                    <td className="p-3">{r.confidenceLevel}</td>
                    <td className="p-3">{r.isActive ? 'Active' : 'Inactive'}</td>
                    <td className="p-3">
                      <button
                        type="button"
                        onClick={() => handleToggleRule(r)}
                        className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 font-semibold"
                      >
                        {r.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
