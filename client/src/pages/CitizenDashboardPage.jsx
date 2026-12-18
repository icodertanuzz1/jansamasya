import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Bell } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import ComplaintCard from '../components/ComplaintCard';

export default function CitizenDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/dashboard/citizen')
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  const summary = data?.summary || { total: 0, pending: 0, inProgress: 0, resolved: 0 };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Citizen Dashboard</h1>
          <p className="text-sm text-slate-500">Welcome back, {user?.name}</p>
        </div>
        <Link
          to="/report"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-civic-teal hover:bg-civic-tealDark text-white text-sm font-semibold"
        >
          <PlusCircle className="w-4 h-4" />
          Report New Grievance
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs font-semibold text-slate-500">My Total Reports</p>
          <p className="text-2xl font-extrabold text-navy-900 mt-1">{summary.total}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs font-semibold text-slate-500">Pending / Assigned</p>
          <p className="text-2xl font-extrabold text-amber-700 mt-1">{summary.pending}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs font-semibold text-slate-500">In Progress / Escalated</p>
          <p className="text-2xl font-extrabold text-civic-teal mt-1">{summary.inProgress}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs font-semibold text-slate-500">Resolved</p>
          <p className="text-2xl font-extrabold text-emerald-700 mt-1">{summary.resolved}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-bold text-navy-900">My Submitted Complaints</h2>
          {loading ? (
            <div className="h-36 bg-white rounded-xl border animate-pulse" />
          ) : data?.myReports?.length ? (
            <div className="grid grid-cols-1 gap-4">
              {data.myReports.map((c) => (
                <ComplaintCard key={c._id} complaint={c} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
              You have not filed any civic complaints yet.
            </div>
          )}
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-bold text-navy-900 flex items-center gap-2">
            <Bell className="w-4 h-4 text-civic-teal" />
            Recent Updates ({data?.unreadNotifications || 0} unread)
          </h2>
          <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
            {data?.recentNotifications?.length ? (
              data.recentNotifications.map((n) => (
                <div key={n._id} className="p-3.5 text-xs">
                  <p className="font-semibold text-navy-900">{n.titleEn}</p>
                  <p className="text-slate-600 mt-1">{n.messageEn}</p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-xs text-slate-500">No recent updates.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
