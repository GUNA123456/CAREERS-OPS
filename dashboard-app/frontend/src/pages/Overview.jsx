import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import api from '../lib/api';

const COLORS = ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

function ProgressRing({ percent, size = 100, stroke = 8, color = '#4f46e5', label }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(percent, 100) / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#e5e7eb" strokeWidth={stroke} />
          <circle
            cx={size / 2} cy={size / 2} r={radius} fill="none"
            stroke={color} strokeWidth={stroke} strokeLinecap="round"
            strokeDasharray={circumference} strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.8s ease-out' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-lg font-bold text-gray-900">{Math.round(percent)}%</span>
        </div>
      </div>
      {label && <p className="text-xs text-gray-500 mt-2 text-center">{label}</p>}
    </div>
  );
}

function StatCard({ label, value, subtext, icon, color = 'indigo' }) {
  const bg = { indigo: 'bg-indigo-50', green: 'bg-green-50', blue: 'bg-blue-50', amber: 'bg-amber-50', purple: 'bg-purple-50', red: 'bg-red-50' };
  const text = { indigo: 'text-indigo-700', green: 'text-green-700', blue: 'text-blue-700', amber: 'text-amber-700', purple: 'text-purple-700', red: 'text-red-700' };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm text-gray-500">{label}</p>
        <span className={`w-8 h-8 rounded-lg ${bg[color]} flex items-center justify-center text-sm`}>{icon}</span>
      </div>
      <p className={`text-3xl font-bold ${text[color]}`}>{value}</p>
      {subtext && <p className="text-xs text-gray-400 mt-1">{subtext}</p>}
    </div>
  );
}

export default function Overview() {
  const [stats, setStats] = useState(null);
  const [funnel, setFunnel] = useState([]);
  const [weekly, setWeekly] = useState([]);
  const [activity, setActivity] = useState([]);
  const [streak, setStreak] = useState(0);
  const [careerOps, setCareerOps] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [statsRes, funnelRes, weeklyRes, activityRes, streakRes] = await Promise.all([
          api.get('/stats/overview'),
          api.get('/stats/funnel'),
          api.get('/stats/weekly'),
          api.get('/activity?limit=10'),
          api.get('/activity/streak'),
        ]);
        setStats(statsRes.data);
        setFunnel(funnelRes.data);
        setWeekly(weeklyRes.data.map((w) => ({ ...w, week: new Date(w.week).toLocaleDateString('en', { month: 'short', day: 'numeric' }) })));
        setActivity(activityRes.data.data);
        setStreak(streakRes.data.streak);

        // Try career-ops sync (may fail if no data yet)
        try {
          const coRes = await api.get('/sync/career-ops');
          setCareerOps(coRes.data);
        } catch { /* no career-ops data yet */ }
      } catch (err) {
        console.error('Failed to load stats', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center h-64"><p className="text-gray-500">Loading dashboard...</p></div>;
  }

  const apps = stats?.applications || {};
  const goals = stats?.learning_goals || {};
  const proj = stats?.projects || {};
  const sk = stats?.skills || {};

  // Calculate overall progress
  const skillProgress = Math.round(parseFloat(sk.avg_mastery) || 0);
  const goalProgress = Math.round(parseFloat(goals.avg_progress) || 0);
  const projectProgress = proj.total > 0 ? Math.round((parseInt(proj.completed) / parseInt(proj.total)) * 100) : 0;
  const overallProgress = Math.round((skillProgress + goalProgress + projectProgress) / 3);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
          <p className="text-gray-500 text-sm mt-1">Your career progress at a glance</p>
        </div>
        <div className="flex items-center gap-4">
          {streak > 0 && (
            <div className="bg-orange-50 px-4 py-2 rounded-lg">
              <span className="text-sm text-orange-700 font-medium">{streak} day streak</span>
            </div>
          )}
        </div>
      </div>

      {/* Overall Progress Rings */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-sm font-medium text-gray-700 mb-6">Overall Progress</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 justify-items-center">
          <ProgressRing percent={overallProgress} color="#4f46e5" label="Overall" size={110} />
          <ProgressRing percent={skillProgress} color="#06b6d4" label="Skills Mastery" size={110} />
          <ProgressRing percent={goalProgress} color="#10b981" label="Learning Goals" size={110} />
          <ProgressRing percent={projectProgress} color="#f59e0b" label="Projects Done" size={110} />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Applications" value={apps.total || 0} subtext={`${apps.offers || 0} offers`} icon="📋" color="indigo" />
        <StatCard label="Interviews" value={stats?.interviews?.upcoming || 0} subtext="upcoming" icon="🎯" color="blue" />
        <StatCard label="Skills" value={sk.total || 0} subtext={`${skillProgress}% avg mastery`} icon="⚡" color="green" />
        <StatCard label="Goals" value={goals.active || 0} subtext={`${goals.completed || 0} completed`} icon="📚" color="purple" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Projects" value={proj.total || 0} subtext={`${proj.in_progress || 0} in progress`} icon="🚀" color="amber" />
        <StatCard label="Certifications" value={stats?.certifications?.total || 0} subtext={`${stats?.certifications?.active || 0} active`} icon="🏆" color="green" />
        <StatCard label="Contacts" value={stats?.networking?.total || 0} subtext={`${stats?.networking?.pending_followups || 0} follow-ups due`} icon="🤝" color="blue" />
        <StatCard label="Pending Reviews" value={careerOps?.stats?.pipeline_pending || 0} subtext="in career-ops pipeline" icon="📥" color="red" />
      </div>

      {/* Career-Ops Pipeline (if data exists) */}
      {careerOps && careerOps.applications.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-gray-700">Career-Ops Evaluated Offers</h3>
            <span className="text-xs text-gray-400">from data/applications.md</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left px-3 py-2 text-gray-600 font-medium">#</th>
                  <th className="text-left px-3 py-2 text-gray-600 font-medium">Company</th>
                  <th className="text-left px-3 py-2 text-gray-600 font-medium">Role</th>
                  <th className="text-left px-3 py-2 text-gray-600 font-medium">Score</th>
                  <th className="text-left px-3 py-2 text-gray-600 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {careerOps.applications.slice(0, 10).map((app, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-3 py-2 text-gray-400">{app.num}</td>
                    <td className="px-3 py-2 font-medium text-gray-900">{app.company}</td>
                    <td className="px-3 py-2 text-gray-700">{app.role}</td>
                    <td className="px-3 py-2">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        parseFloat(app.score) >= 4 ? 'bg-green-100 text-green-700' :
                        parseFloat(app.score) >= 3 ? 'bg-amber-100 text-amber-700' :
                        'bg-red-100 text-red-700'
                      }`}>{app.score}</span>
                    </td>
                    <td className="px-3 py-2 text-gray-500">{app.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-sm font-medium text-gray-700 mb-4">Applications per Week</h3>
          {weekly.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={weekly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="week" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-sm text-center py-12">No applications yet — start applying!</p>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-sm font-medium text-gray-700 mb-4">Application Funnel</h3>
          {funnel.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={funnel} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={80} label={({ status, count }) => `${status}: ${count}`}>
                  {funnel.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-sm text-center py-12">No applications yet</p>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-sm font-medium text-gray-700 mb-4">Recent Activity</h3>
        {activity.length > 0 ? (
          <ul className="space-y-3">
            {activity.map((item) => (
              <li key={item.id} className="flex items-start gap-3">
                <div className="w-2 h-2 mt-2 rounded-full bg-indigo-400 flex-shrink-0" />
                <div>
                  <p className="text-sm text-gray-700">{item.description}</p>
                  <p className="text-xs text-gray-400">{new Date(item.created_at).toLocaleString()}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-400 text-sm">No activity yet. Start by adding data!</p>
        )}
      </div>
    </div>
  );
}
