import { useEffect, useState, useCallback } from 'react';
import { Database, Shield, Upload, FileSpreadsheet, Users, Clock, ScrollText } from 'lucide-react';
import api, { getApiErrorMessage } from '../services/api';
import { CategoryBarChart, JurisdictionPieChart } from '../components/AnalyticsCharts';

const ENTITY_TYPES = [
  'STATE',
  'DISTRICT',
  'SUB_DISTRICT',
  'BLOCK',
  'GRAM_PANCHAYAT',
  'VILLAGE',
  'URBAN_LOCAL_BODY',
  'WARD'
];

export default function SuperAdminDashboardPage() {
  const [dash, setDash] = useState(null);
  const [tab, setTab] = useState('ANALYTICS');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  // LGD Import State
  const [entityType, setEntityType] = useState('GRAM_PANCHAYAT');
  const [datasetVersion, setDatasetVersion] = useState('lgd-2026-import');
  const [datasetFile, setDatasetFile] = useState(null);
  const [previewResult, setPreviewResult] = useState(null);

  // Admin Lists
  const [rules, setRules] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [states, setStates] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [authorities, setAuthorities] = useState([]);

  // New Rule Form
  const [newRule, setNewRule] = useState({
    name: '',
    state: '',
    areaType: 'URBAN',
    categorySlug: 'garbage-waste',
    infrastructureOwnership: 'DEFAULT',
    department: '',
    localAuthority: '',
    confidenceLevel: 'HIGH',
    officialSourceUrl: 'https://lgdirectory.gov.in/'
  });

  // New Policy Form
  const [newPolicy, setNewPolicy] = useState({
    name: '',
    targetHours: 72,
    isInternalTarget: true,
    statutoryBasis: 'Internal JanSamasya SLA target'
  });

  const loadData = useCallback(async () => {
    setError('');
    try {
      const [dashRes, rulesRes, polRes, usrRes, audRes, stRes, deptRes] = await Promise.all([
        api.get('/dashboard/super-admin'),
        api.get('/routing/rules'),
        api.get('/admin/escalation-policies'),
        api.get('/admin/users'),
        api.get('/admin/audit-logs'),
        api.get('/locations/states'),
        api.get('/departments')
      ]);
      setDash(dashRes.data.data);
      setRules(rulesRes.data.data || []);
      setPolicies(polRes.data.data || []);
      setUsers(usrRes.data.data || []);
      setAuditLogs(audRes.data.data || []);
      setStates(stRes.data.data || []);
      setDepartments(deptRes.data.data.departments || []);
      setAuthorities(deptRes.data.data.localAuthorities || []);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleImportAction = async (mode) => {
    if (!datasetFile) {
      setError('Select a CSV, XLSX, or JSON dataset file first.');
      return;
    }
    setError('');
    setMsg('');
    try {
      const fd = new FormData();
      fd.append('entityType', entityType);
      fd.append('datasetVersion', datasetVersion);
      fd.append('dataset', datasetFile);

      const endpoint = mode === 'preview' ? '/locations/import/preview' : '/locations/import/commit';
      const res = await api.post(endpoint, fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (mode === 'preview') {
        setPreviewResult(res.data.data);
        setMsg(`Preview complete: ${res.data.data.validCount} valid, ${res.data.data.failedCount} failed.`);
      } else {
        setPreviewResult(null);
        setMsg(
          `Import committed! Inserted: ${res.data.data.summary.insertedCount}, Updated: ${res.data.data.summary.updatedCount}, Failed: ${res.data.data.summary.failedCount}.`
        );
        loadData();
      }
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleCreateRule = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      await api.post('/routing/rules', newRule);
      setMsg('New department routing rule created.');
      loadData();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleCreatePolicy = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      await api.post('/admin/escalation-policies', newPolicy);
      setMsg('Escalation SLA policy saved.');
      setNewPolicy({ name: '', targetHours: 72, isInternalTarget: true, statutoryBasis: 'Internal JanSamasya SLA target' });
      loadData();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const summary = dash?.summary || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 flex items-center gap-2">
          <Shield className="w-6 h-6 text-civic-teal" />
          National Super Admin Console
        </h1>
        <p className="text-sm text-slate-500">
          LGD dataset ingestion, national analytics, routing governance, escalation policies & audit trails.
        </p>
      </div>

      {msg && <div className="p-3 rounded-lg bg-emerald-50 text-emerald-800 text-sm">{msg}</div>}
      {error && <div className="p-3 rounded-lg bg-rose-50 text-rose-700 text-sm">{error}</div>}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border p-4">
          <p className="text-xs font-semibold text-slate-500">Total Users</p>
          <p className="text-2xl font-extrabold text-navy-900 mt-1">{summary.totalUsers ?? 0}</p>
        </div>
        <div className="bg-white rounded-xl border p-4">
          <p className="text-xs font-semibold text-slate-500">Total Grievances (Real / Demo)</p>
          <p className="text-2xl font-extrabold text-navy-900 mt-1">
            {summary.totalComplaints ?? 0}{' '}
            <span className="text-xs font-normal text-slate-500">
              ({summary.realComplaints ?? 0} / {summary.demoComplaints ?? 0})
            </span>
          </p>
        </div>
        <div className="bg-white rounded-xl border p-4">
          <p className="text-xs font-semibold text-slate-500">Active Routing Rules</p>
          <p className="text-2xl font-extrabold text-civic-teal mt-1">{summary.activeRulesCount ?? 0}</p>
        </div>
        <div className="bg-white rounded-xl border p-4">
          <p className="text-xs font-semibold text-slate-500">Unverified Mappings</p>
          <p className="text-2xl font-extrabold text-amber-700 mt-1">{summary.unverifiedMappingsCount ?? 0}</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {[
          ['ANALYTICS', 'National Analytics', Database],
          ['IMPORT', 'LGD Data Import Tool', FileSpreadsheet],
          ['ROUTING', 'Routing Rules', Shield],
          ['ESCALATION', 'Escalation Policies', Clock],
          ['USERS', 'Users & Officers', Users],
          ['AUDIT', 'Audit Logs', ScrollText]
        ].map(([k, label, Icon]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold ${
              tab === k ? 'bg-navy-800 text-white' : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'ANALYTICS' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <CategoryBarChart data={dash?.byDepartment || []} title="Grievances by Department" />
          <JurisdictionPieChart data={dash?.byState || []} title="State-wise Distribution" />
        </div>
      )}

      {tab === 'IMPORT' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border p-5 space-y-4">
            <h2 className="text-sm font-bold text-navy-900 flex items-center gap-2">
              <Upload className="w-4 h-4 text-civic-teal" />
              Official LGD CSV / XLSX / JSON Importer
            </h2>
            <p className="text-xs text-slate-600">
              Validates schema, LGD code format, duplicate entries, and parent relationships before committing.
              Incomplete or invalid files never overwrite existing valid records.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block font-semibold mb-1">Entity Type</label>
                <select
                  value={entityType}
                  onChange={(e) => setEntityType(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg bg-white"
                >
                  {ENTITY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Dataset Version Tag</label>
                <input
                  type="text"
                  value={datasetVersion}
                  onChange={(e) => setDatasetVersion(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Dataset File (CSV / XLSX / JSON)</label>
                <input
                  type="file"
                  accept=".csv,.xlsx,.json"
                  onChange={(e) => setDatasetFile(e.target.files?.[0] || null)}
                  className="w-full text-xs"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => handleImportAction('preview')}
                className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-navy-900 text-xs font-semibold"
              >
                Dry-Run Preview & Validate
              </button>
              <button
                type="button"
                onClick={() => handleImportAction('commit')}
                className="px-4 py-2 rounded-lg bg-civic-teal hover:bg-civic-tealDark text-white text-xs font-semibold"
              >
                Commit Valid Records to MongoDB
              </button>
            </div>

            {previewResult && (
              <div className="bg-slate-50 border rounded-lg p-4 text-xs space-y-2">
                <p className="font-bold text-navy-900">
                  Preview Summary ({previewResult.fileName}): Total {previewResult.totalRows} | Valid{' '}
                  {previewResult.validCount} (Insert: {previewResult.wouldInsert}, Update: {previewResult.wouldUpdate}) |
                  Failed: {previewResult.failedCount}
                </p>
                {previewResult.failedRows?.length > 0 && (
                  <div className="text-rose-700 space-y-1 max-h-40 overflow-y-auto">
                    {previewResult.failedRows.map((f, i) => (
                      <div key={i}>
                        Row {f.rowNumber} ({f.lgdCode}): {f.reason}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b text-xs font-bold text-navy-900">
              Dataset Import History
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="border-b text-slate-500">
                  <tr>
                    <th className="p-3">Entity</th>
                    <th className="p-3">File</th>
                    <th className="p-3">Version</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Counts (Ins / Upd / Fail)</th>
                    <th className="p-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {(dash?.importLogs || []).map((log) => (
                    <tr key={log._id}>
                      <td className="p-3 font-semibold">{log.entityType}</td>
                      <td className="p-3">{log.fileName}</td>
                      <td className="p-3 font-mono">{log.datasetVersion}</td>
                      <td className="p-3">{log.status}</td>
                      <td className="p-3">
                        {log.insertedCount} / {log.updatedCount} / {log.failedCount}
                      </td>
                      <td className="p-3">{new Date(log.createdAt).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'ROUTING' && (
        <div className="space-y-6">
          <form onSubmit={handleCreateRule} className="bg-white rounded-xl border p-5 space-y-3 text-xs">
            <h3 className="text-sm font-bold text-navy-900">Add Department Routing Rule</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                required
                placeholder="Rule Name"
                value={newRule.name}
                onChange={(e) => setNewRule((r) => ({ ...r, name: e.target.value }))}
                className="px-3 py-2 border rounded-lg md:col-span-2"
              />
              <select
                required
                value={newRule.state}
                onChange={(e) => setNewRule((r) => ({ ...r, state: e.target.value }))}
                className="px-3 py-2 border rounded-lg bg-white"
              >
                <option value="">-- Select State --</option>
                {states.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.nameEn}
                  </option>
                ))}
              </select>
              <select
                value={newRule.areaType}
                onChange={(e) => setNewRule((r) => ({ ...r, areaType: e.target.value }))}
                className="px-3 py-2 border rounded-lg bg-white"
              >
                <option value="URBAN">URBAN</option>
                <option value="RURAL">RURAL</option>
                <option value="BOTH">BOTH</option>
              </select>
              <input
                required
                placeholder="Category Slug (e.g., road-damage)"
                value={newRule.categorySlug}
                onChange={(e) => setNewRule((r) => ({ ...r, categorySlug: e.target.value }))}
                className="px-3 py-2 border rounded-lg"
              />
              <select
                required
                value={newRule.department}
                onChange={(e) => setNewRule((r) => ({ ...r, department: e.target.value }))}
                className="px-3 py-2 border rounded-lg bg-white"
              >
                <option value="">-- Department --</option>
                {departments.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.nameEn}
                  </option>
                ))}
              </select>
              <select
                required
                value={newRule.localAuthority}
                onChange={(e) => setNewRule((r) => ({ ...r, localAuthority: e.target.value }))}
                className="px-3 py-2 border rounded-lg bg-white"
              >
                <option value="">-- Local Authority --</option>
                {authorities.map((a) => (
                  <option key={a._id} value={a._id}>
                    {a.nameEn}
                  </option>
                ))}
              </select>
              <select
                value={newRule.confidenceLevel}
                onChange={(e) => setNewRule((r) => ({ ...r, confidenceLevel: e.target.value }))}
                className="px-3 py-2 border rounded-lg bg-white"
              >
                <option value="HIGH">HIGH</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="LOW">LOW</option>
              </select>
            </div>
            <button type="submit" className="px-4 py-2 rounded-lg bg-navy-800 text-white font-semibold">
              Save Routing Rule
            </button>
          </form>

          <div className="bg-white rounded-xl border overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b">
                <tr>
                  <th className="p-3">Rule</th>
                  <th className="p-3">Scope</th>
                  <th className="p-3">Authority</th>
                  <th className="p-3">Confidence</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {rules.map((r) => (
                  <tr key={r._id}>
                    <td className="p-3 font-medium">{r.name}</td>
                    <td className="p-3">
                      {r.state?.nameEn} • {r.areaType} • {r.categorySlug}
                    </td>
                    <td className="p-3">{r.localAuthority?.nameEn}</td>
                    <td className="p-3 font-semibold">{r.confidenceLevel}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'ESCALATION' && (
        <div className="space-y-6">
          <form onSubmit={handleCreatePolicy} className="bg-white rounded-xl border p-5 space-y-3 text-xs">
            <h3 className="text-sm font-bold text-navy-900">Configure Escalation / SLA Policy</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                required
                placeholder="Policy Name"
                value={newPolicy.name}
                onChange={(e) => setNewPolicy((p) => ({ ...p, name: e.target.value }))}
                className="px-3 py-2 border rounded-lg md:col-span-2"
              />
              <input
                type="number"
                min={1}
                required
                value={newPolicy.targetHours}
                onChange={(e) => setNewPolicy((p) => ({ ...p, targetHours: Number(e.target.value) }))}
                className="px-3 py-2 border rounded-lg"
                placeholder="Target Hours"
              />
              <label className="flex items-center gap-2 px-2">
                <input
                  type="checkbox"
                  checked={newPolicy.isInternalTarget}
                  onChange={(e) => setNewPolicy((p) => ({ ...p, isInternalTarget: e.target.checked }))}
                />
                Internal Target (vs Statutory)
              </label>
            </div>
            <input
              placeholder="Statutory / Charter Reference Note"
              value={newPolicy.statutoryBasis}
              onChange={(e) => setNewPolicy((p) => ({ ...p, statutoryBasis: e.target.value }))}
              className="w-full px-3 py-2 border rounded-lg"
            />
            <button type="submit" className="px-4 py-2 rounded-lg bg-civic-teal text-white font-semibold">
              Add Escalation Policy
            </button>
          </form>

          <div className="bg-white rounded-xl border divide-y text-xs">
            {policies.map((p) => (
              <div key={p._id} className="p-4 flex flex-wrap justify-between gap-2">
                <div>
                  <p className="font-bold text-navy-900">{p.name}</p>
                  <p className="text-slate-600">{p.statutoryBasis}</p>
                </div>
                <span className="font-mono font-bold bg-navy-50 text-navy-800 px-3 py-1 rounded self-center">
                  {p.targetHours}h ({p.isInternalTarget ? 'Internal Target' : 'Guideline Reference'})
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'USERS' && (
        <div className="bg-white rounded-xl border overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Role</th>
                <th className="p-3">Jurisdiction</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="p-3 font-medium">{u.name}</td>
                  <td className="p-3">{u.email}</td>
                  <td className="p-3 font-semibold">{u.role}</td>
                  <td className="p-3">
                    {u.jurisdiction?.district?.nameEn || 'All India'}
                    {u.jurisdiction?.localAuthority ? ` • ${u.jurisdiction.localAuthority.nameEn}` : ''}
                  </td>
                  <td className="p-3">{u.isActive ? 'Active' : 'Disabled'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'AUDIT' && (
        <div className="bg-white rounded-xl border overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="p-3">Timestamp</th>
                <th className="p-3">Action</th>
                <th className="p-3">Actor</th>
                <th className="p-3">Resource</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {auditLogs.map((a) => (
                <tr key={a._id}>
                  <td className="p-3">{new Date(a.createdAt).toLocaleString()}</td>
                  <td className="p-3 font-mono font-semibold">{a.action}</td>
                  <td className="p-3">
                    {a.actor?.name || 'SYSTEM'} ({a.actorRole})
                  </td>
                  <td className="p-3">
                    {a.resourceType} {a.resourceId ? `#${String(a.resourceId).slice(-6)}` : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
