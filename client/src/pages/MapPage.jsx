import { useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';
import api from '../services/api';
import { ComplaintsClusterMap } from '../components/MapComponents';

export default function MapPage() {
  const [markers, setMarkers] = useState([]);
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ stateId: '', districtId: '', category: '', status: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/locations/states').then((r) => setStates(r.data.data || [])).catch(() => {});
    api.get('/meta/categories').then((r) => setCategories(r.data.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (!filters.stateId) {
      setDistricts([]);
      return;
    }
    api.get(`/locations/districts?stateId=${filters.stateId}`).then((r) => setDistricts(r.data.data || []));
  }, [filters.stateId]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    api
      .get(`/complaints/map?${params.toString()}`)
      .then((r) => setMarkers(r.data.data || []))
      .finally(() => setLoading(false));
  }, [filters]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 flex items-center gap-2">
            <MapPin className="w-6 h-6 text-civic-teal" />
            Interactive India Civic Grievance Map
          </h1>
          <p className="text-sm text-slate-500">
            Clustered OpenStreetMap view showing {markers.length} geotagged grievance marker(s).
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-slate-200">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" /> Resolved
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-slate-200">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-600" /> In Progress
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-slate-200">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-600" /> Verification Needed
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-slate-200">
            <span className="w-2.5 h-2.5 rounded-full bg-red-600" /> Escalated
          </span>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <select
          value={filters.stateId}
          onChange={(e) => setFilters((f) => ({ ...f, stateId: e.target.value, districtId: '' }))}
          className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
        >
          <option value="">All States / UTs</option>
          {states.map((s) => (
            <option key={s._id} value={s._id}>
              {s.nameEn}
            </option>
          ))}
        </select>

        <select
          value={filters.districtId}
          disabled={!filters.stateId}
          onChange={(e) => setFilters((f) => ({ ...f, districtId: e.target.value }))}
          className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white disabled:bg-slate-100"
        >
          <option value="">All Districts</option>
          {districts.map((d) => (
            <option key={d._id} value={d._id}>
              {d.nameEn}
            </option>
          ))}
        </select>

        <select
          value={filters.category}
          onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
          className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.nameEn}
            </option>
          ))}
        </select>

        <select
          value={filters.status}
          onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
          className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
        >
          <option value="">All Statuses</option>
          <option value="Submitted">Submitted</option>
          <option value="Department Verification Required">Department Verification Required</option>
          <option value="Assigned">Assigned</option>
          <option value="In Progress">In Progress</option>
          <option value="Escalated">Escalated</option>
          <option value="Resolved">Resolved</option>
        </select>
      </div>

      {loading ? (
        <div className="h-[500px] rounded-xl bg-white border border-slate-200 animate-pulse" />
      ) : (
        <ComplaintsClusterMap markers={markers} heightClass="h-[540px]" />
      )}
    </div>
  );
}
