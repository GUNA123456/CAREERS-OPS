import { useEffect, useState } from 'react';
import api from '../lib/api';

const STATUS_COLORS = {
  active: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
  paused: 'bg-amber-100 text-amber-700',
  abandoned: 'bg-gray-100 text-gray-600',
};

export default function LearningGoals() {
  const [goals, setGoals] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ goal_title: '', description: '', target_date: '', status: 'active', progress_percent: 0, category: '', priority: 1 });

  const load = async () => {
    const { data } = await api.get('/learning-goals');
    setGoals(data);
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/learning-goals', { ...form, progress_percent: Number(form.progress_percent), priority: Number(form.priority), target_date: form.target_date || null });
    setShowForm(false);
    setForm({ goal_title: '', description: '', target_date: '', status: 'active', progress_percent: 0, category: '', priority: 1 });
    load();
  };

  const updateProgress = async (id, progress_percent) => {
    const status = progress_percent >= 100 ? 'completed' : 'active';
    await api.put(`/learning-goals/${id}`, { progress_percent, status });
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this goal?')) return;
    await api.delete(`/learning-goals/${id}`);
    load();
  };

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const activeGoals = goals.filter((g) => g.status === 'active');
  const completedGoals = goals.filter((g) => g.status === 'completed');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Learning Goals</h1>
          <p className="text-sm text-gray-500">{activeGoals.length} active, {completedGoals.length} completed</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700">
          + Add Goal
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <form onSubmit={handleSubmit} className="space-y-3">
            <input placeholder="Goal Title" value={form.goal_title} onChange={update('goal_title')} className="w-full px-3 py-2 border rounded-lg text-sm" required />
            <textarea placeholder="Description" value={form.description} onChange={update('description')} rows={2} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <div className="grid grid-cols-3 gap-3">
              <input type="date" value={form.target_date} onChange={update('target_date')} className="px-3 py-2 border rounded-lg text-sm" placeholder="Target Date" />
              <input placeholder="Category" value={form.category} onChange={update('category')} className="px-3 py-2 border rounded-lg text-sm" />
              <select value={form.priority} onChange={update('priority')} className="px-3 py-2 border rounded-lg text-sm">
                <option value={1}>Low Priority</option>
                <option value={2}>Medium</option>
                <option value={3}>High</option>
                <option value={4}>Critical</option>
              </select>
            </div>
            <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700">Add Goal</button>
          </form>
        </div>
      )}

      {/* Active Goals */}
      <div className="space-y-3">
        {activeGoals.map((goal) => (
          <div key={goal.id} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h4 className="font-medium text-gray-900">{goal.goal_title}</h4>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[goal.status]}`}>{goal.status}</span>
                  {goal.category && <span className="text-xs text-gray-400">{goal.category}</span>}
                  {goal.target_date && <span className="text-xs text-gray-400">Due: {new Date(goal.target_date).toLocaleDateString()}</span>}
                </div>
              </div>
              <button onClick={() => handleDelete(goal.id)} className="text-gray-400 hover:text-red-500 text-sm">✕</button>
            </div>
            {goal.description && <p className="text-sm text-gray-500 mb-3">{goal.description}</p>}
            <div className="flex items-center gap-3">
              <div className="flex-1 bg-gray-100 rounded-full h-3">
                <div className="bg-indigo-500 h-3 rounded-full transition-all" style={{ width: `${goal.progress_percent}%` }} />
              </div>
              <span className="text-sm font-medium text-gray-700 w-10">{goal.progress_percent}%</span>
              <input
                type="range" min="0" max="100" value={goal.progress_percent}
                onChange={(e) => updateProgress(goal.id, Number(e.target.value))}
                className="w-24"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Completed Goals */}
      {completedGoals.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-500 mb-3">Completed</h3>
          <div className="space-y-2">
            {completedGoals.map((goal) => (
              <div key={goal.id} className="bg-green-50 rounded-lg border border-green-200 p-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-green-600">✓</span>
                  <span className="text-sm text-gray-700">{goal.goal_title}</span>
                </div>
                <button onClick={() => handleDelete(goal.id)} className="text-gray-400 hover:text-red-500 text-xs">✕</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
