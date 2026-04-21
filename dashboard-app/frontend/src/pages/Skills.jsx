import { useEffect, useState } from 'react';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts';
import api from '../lib/api';

const LEVELS = ['beginner', 'intermediate', 'advanced', 'expert'];
const LEVEL_COLORS = {
  beginner: 'bg-gray-100 text-gray-600',
  intermediate: 'bg-blue-100 text-blue-700',
  advanced: 'bg-purple-100 text-purple-700',
  expert: 'bg-green-100 text-green-700',
};

export default function Skills() {
  const [skills, setSkills] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ skill_name: '', proficiency_level: 'intermediate', category: '', mastery_percent: 50, notes: '' });

  const load = async () => {
    const { data } = await api.get('/skills');
    setSkills(data);
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/skills', { ...form, mastery_percent: Number(form.mastery_percent) });
    setShowForm(false);
    setForm({ skill_name: '', proficiency_level: 'intermediate', category: '', mastery_percent: 50, notes: '' });
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this skill?')) return;
    await api.delete(`/skills/${id}`);
    load();
  };

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  // Group by category for radar chart
  const categories = {};
  skills.forEach((s) => {
    const cat = s.category || 'Other';
    if (!categories[cat]) categories[cat] = [];
    categories[cat].push(s);
  });

  const radarData = Object.entries(categories).map(([cat, items]) => ({
    category: cat,
    mastery: Math.round(items.reduce((sum, s) => sum + s.mastery_percent, 0) / items.length),
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Skills</h1>
          <p className="text-sm text-gray-500">{skills.length} skills tracked</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700">
          + Add Skill
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="Skill Name" value={form.skill_name} onChange={update('skill_name')} className="px-3 py-2 border rounded-lg text-sm" required />
              <input placeholder="Category (e.g. Cloud, DevOps)" value={form.category} onChange={update('category')} className="px-3 py-2 border rounded-lg text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <select value={form.proficiency_level} onChange={update('proficiency_level')} className="px-3 py-2 border rounded-lg text-sm">
                {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
              <div className="flex items-center gap-2">
                <input type="range" min="0" max="100" value={form.mastery_percent} onChange={update('mastery_percent')} className="flex-1" />
                <span className="text-sm text-gray-600 w-10">{form.mastery_percent}%</span>
              </div>
            </div>
            <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700">Add Skill</button>
          </form>
        </div>
      )}

      {/* Radar Chart */}
      {radarData.length > 2 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-sm font-medium text-gray-700 mb-4">Skill Radar</h3>
          <ResponsiveContainer width="100%" height={250}>
            <RadarChart data={radarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="category" tick={{ fontSize: 12 }} />
              <Radar dataKey="mastery" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.3} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Skills Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {skills.map((skill) => (
          <div key={skill.id} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-gray-900">{skill.skill_name}</h4>
              <button onClick={() => handleDelete(skill.id)} className="text-gray-400 hover:text-red-500 text-xs">✕</button>
            </div>
            <div className="flex items-center gap-2 mb-3">
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${LEVEL_COLORS[skill.proficiency_level]}`}>
                {skill.proficiency_level}
              </span>
              {skill.category && <span className="text-xs text-gray-400">{skill.category}</span>}
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2">
              <div className="bg-indigo-500 h-2 rounded-full transition-all" style={{ width: `${skill.mastery_percent}%` }} />
            </div>
            <p className="text-xs text-gray-400 mt-1">{skill.mastery_percent}% mastery</p>
          </div>
        ))}
      </div>
    </div>
  );
}
