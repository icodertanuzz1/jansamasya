import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, ShieldAlert, CheckCircle2, Clock, FileWarning, Info } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { t } from '../utils/i18n';
import ComplaintCard from '../components/ComplaintCard';
import { CategoryBarChart, JurisdictionPieChart } from '../components/AnalyticsCharts';

export default function HomePage() {
  const { lang } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [includeDemo, setIncludeDemo] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/dashboard/public?includeDemo=${includeDemo}`)
      .then((res) => setDashboard(res.data.data))
      .catch(() => setDashboard(null))
      .finally(() => setLoading(false));
  }, [includeDemo]);

  const summary = dashboard?.summary || {
    totalComplaints: 0,
    realComplaints: 0,
    demoComplaints: 0,
    resolvedComplaints: 0,
    pendingComplaints: 0,
    escalatedComplaints: 0
  };

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 text-white py-12 sm:py-16 border-b border-navy-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-200 text-xs font-medium mb-4">
            <MapPin className="w-3.5 h-3.5" />
            <span>{t('pilotBanner', lang)}</span>
          </div>

          <div className="max-w-3xl">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              {t('heroTitle', lang)}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-200 leading-relaxed">
              {t('heroSubtitle', lang)}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/report"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-civic-teal hover:bg-civic-tealDark text-white font-semibold text-sm shadow-lg transition"
              >
                {t('ctaReport', lang)} <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/20 transition"
              >
                {t('ctaExplore', lang)}
              </Link>
              <Link
                to="/map"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-navy-950/60 hover:bg-navy-950 text-teal-200 font-semibold text-sm border border-navy-600 transition"
              >
                {t('navMap', lang)}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Public Analytics */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 text-xs text-navy-900">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-navy-700 shrink-0" />
            <span>
              {t('demoDisclaimer', lang)}{' '}
              <strong>
                ({summary.realComplaints} live / {summary.demoComplaints} demo in current database)
              </strong>
            </span>
          </div>
          <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={includeDemo}
              onChange={(e) => setIncludeDemo(e.target.checked)}
              className="rounded text-civic-teal"
            />
            Include Demo Pilot Data
          </label>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>{t('statsTotal', lang)}</span>
              <FileWarning className="w-4 h-4 text-navy-700" />
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-2">
              {loading ? '—' : summary.totalComplaints}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>{t('statsResolved', lang)}</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-2">
              {loading ? '—' : summary.resolvedComplaints}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>{t('statsPending', lang)}</span>
              <Clock className="w-4 h-4 text-amber-600" />
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-amber-700 mt-2">
              {loading ? '—' : summary.pendingComplaints}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>{t('statsEscalated', lang)}</span>
              <ShieldAlert className="w-4 h-4 text-rose-600" />
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-rose-700 mt-2">
              {loading ? '—' : summary.escalatedComplaints}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <CategoryBarChart data={dashboard?.byCategory || []} title="Reports by Issue Category" />
          <JurisdictionPieChart data={dashboard?.byDistrict || []} title="District Distribution (Real DB Data)" />
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-navy-900">Recent Public Civic Reports</h2>
            <Link to="/explore" className="text-sm font-semibold text-civic-teal hover:underline">
              View all →
            </Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2].map((i) => (
                <div key={i} className="h-40 rounded-xl bg-white border border-slate-200 animate-pulse" />
              ))}
            </div>
          ) : dashboard?.recentReports?.length ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dashboard.recentReports.map((c) => (
                <ComplaintCard key={c._id} complaint={c} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
              No public grievances recorded yet. Be the first to report an infrastructure issue.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
