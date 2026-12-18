import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

const COLORS = ['#0f2942', '#0d9488', '#2d639b', '#f59e0b', '#10b981', '#ef4444', '#6366f1'];

export function CategoryBarChart({ data = [], title = 'Complaints by Category' }) {
  const formatted = data.map((d) => ({
    name: (d._id || d.categorySlug || d.nameEn || 'Other').replace(/-/g, ' '),
    count: d.count ?? d.total ?? 0
  }));

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
      <h3 className="text-sm font-bold text-navy-900 mb-3">{title}</h3>
      {formatted.length === 0 ? (
        <div className="h-56 flex items-center justify-center text-sm text-slate-400">No data available</div>
      ) : (
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={formatted} margin={{ top: 8, right: 12, left: -12, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-15} textAnchor="end" />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#0d9488" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export function JurisdictionPieChart({ data = [], title = 'Distribution by Region / Department' }) {
  const formatted = data.map((d) => ({
    name: d.nameEn || d._id || 'Unknown',
    value: d.count ?? d.total ?? 0
  }));

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
      <h3 className="text-sm font-bold text-navy-900 mb-3">{title}</h3>
      {formatted.length === 0 ? (
        <div className="h-56 flex items-center justify-center text-sm text-slate-400">No data available</div>
      ) : (
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={formatted} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={78} label>
                {formatted.map((_, idx) => (
                  <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
