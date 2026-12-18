import { useEffect, useState, useCallback } from 'react';
import { Search, Navigation, Filter } from 'lucide-react';
import api, { getApiErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import ComplaintCard from '../components/ComplaintCard';

const STATUSES = [
  'Submitted',
  'Under Review',
  'Department Verification Required',
  'Assigned',
  'Accepted',
  'In Progress',
  'Resolved',
  'Escalated',
  'Reopened'
];

export default function ExploreComplaintsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState([]);
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({
    stateId: '',
    districtId: '',
    areaType: '',
    category: '',
    status: '',
    q: '',
    sort: 'recent',
    lat: '',
    lng: '',
    radiusKm: '5'
  });

  useEffect(() => {
    api.get('/locations/states').then((r) => setStates(r.data.data || [])).catch(() => {});
    api.get('/meta/categories').then((r) => setCategories(r.data.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (!filters.stateId) {
      setDistricts([]);
      return;
    }
    api
      .get(`/locations/districts?stateId=${filters.stateId}`)
      .then((r) => setDistricts(r.data.data || []))
      .catch(() => setDistricts([]));
  }, [filters.stateId]);

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => {
        if (v) params.set(k, v);
      });
      const { data } = await api.get(`/complaints?${params.toString()}`);
      setComplaints(data.data || []);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  const handleUpvote = async (complaint) => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      if (complaint.hasVoted) {
        const { data } = await api.delete(`/complaints/${complaint._id}/vote`);
        setComplaints((prev) =>
          prev.map((c) =>
            c._id === complaint._id ? { ...c, hasVoted: false, upvoteCount: data.data.upvoteCount } : c
          )
        );
      } else {
        const { data } = await api.post(`/complaints/${complaint._id}/vote`);
        setComplaints((prev) =>
          prev.map((c) =>
            c._id === complaint._id ? { ...c, hasVoted: true, upvoteCount: data.data.upvoteCount } : c
          )
        );
      }
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleNearby = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      setFilters((f) => ({
        ...f,
        lat: String(pos.coords.latitude),
        lng: String(pos.coords.longitude),
        radiusKm: '10'
      }));
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Public Grievance Explorer</h1>
          <p className="text-sm text-slate-500">
            Privacy-safe public tracking across Indian states, districts, urban wards, and rural panchayats.
          </p>
        </div>
        <button
          type="button"
          onClick={handleNearby}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-teal-50 hover:bg-teal-100 text-civic-tealDark border border-teal-200 text-xs font-semibold"
        >
          <Navigation className="w-4 h-4" />
          Find Issues Near Me
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-navy-900 uppercase tracking-wider">
          <Filter className="w-3.5 h-3.5 text-civic-teal" />
          <span>Filter & Search</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={filters.q}
              onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
              placeholder="Search title, address, or JS-code..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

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
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-500">Area:</span>
            {['', 'URBAN', 'RURAL'].map((area) => (
              <button
                key={area || 'ALL'}
                type="button"
                onClick={() => setFilters((f) => ({ ...f, areaType: area }))}
                className={`px-2.5 py-1 rounded-md font-medium ${
                  filters.areaType === area
                    ? 'bg-navy-800 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {area || 'All'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-500">Sort by:</span>
            <select
              value={filters.sort}
              onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value }))}
              className="px-2.5 py-1 border border-slate-300 rounded-md bg-white"
            >
              <option value="recent">Most Recent</option>
              <option value="upvotes">Most Upvoted</option>
              <option value="priority">Suggested Priority</option>
            </select>
          </div>
        </div>
      </div>

      {error && <div className="p-3 rounded-lg bg-rose-50 text-rose-700 text-sm">{error}</div>}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-44 rounded-xl bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : complaints.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-500">
          No civic grievances match the selected filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {complaints.map((c) => (
            <ComplaintCard key={c._id} complaint={c} onUpvote={handleUpvote} />
          ))}
        </div>
      )}
    </div>
  );
}
