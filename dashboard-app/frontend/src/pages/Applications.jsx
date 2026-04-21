import { useEffect, useState } from 'react';
import api from '../lib/api';

const STATUS_COLORS = {
  applied: 'bg-blue-100 text-blue-700',
  phone_screen: 'bg-cyan-100 text-cyan-700',
  technical: 'bg-purple-100 text-purple-700',
  hr: 'bg-amber-100 text-amber-700',
  offer: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  withdrawn: 'bg-gray-100 text-gray-700',
};

const STATUSES = ['applied', 'phone_screen', 'technical', 'hr', 'offer', 'rejected', 'withdrawn'];

function Modal({ isOpen, onClose, children }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
        {children}
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">✕</button>
      </div>
    </div>
  );
}

export default function Applications() {
  const [apps, setApps] = useState([]);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ company_name: '', position_title: '', job_link: '', applied_date: new Date().toISOString().split('T')[0], status: 'applied', salary_min: '', salary_max: '', location: '', notes: '', tags: '' });

  const loadApps = async () => {
    const params = filter ? { status: filter } : {};
    const { data } = await api.get('/applications', { params });
    setApps(data.data);
    setTotal(data.total);
  };

  useEffect(() => { loadApps(); }, [filter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, salary_min: form.salary_min ? Number(form.salary_min) : null, salary_max: form.salary_max ? Number(form.salary_max) : null };
    if (editing) {
      await api.put(`/applications/${editing}`, payload);
    } else {
      await api.post('/applications', payload);
    }
    setShowForm(false);
    setEditing(null);
    setForm({ company_name: '', position_title: '', job_link: '', applied_date: new Date().toISOString().split('T')[0], status: 'applied', salary_min: '', salary_max: '', location: '', notes: '', tags: '' });
    loadApps();
  };

  const handleEdit = (app) => {
    setEditing(app.id);
    setForm({ company_name: app.company_name, position_title: app.position_title, job_link: app.job_link || '', applied_date: app.applied_date?.split('T')[0] || '', status: app.status, salary_min: app.salary_min || '', salary_max: app.salary_max || '', location: app.location || '', notes: app.notes || '', tags: app.tags || '' });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this application?')) return;
    await api.delete(`/applications/${id}`);
    loadApps();
  };

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Applications</h1>
          <p className="text-sm text-gray-500">{total} total applications</p>
        </div>
        <button onClick={() => { setEditing(null); setShowForm(true); }} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700">
          + Add Application
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => setFilter('')} className={`px-3 py-1 rounded-full text-xs font-medium ${!filter ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-600'}`}>All</button>
        {STATUSES.map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={`px-3 py-1 rounded-full text-xs font-medium ${filter === s ? STATUS_COLORS[s] : 'bg-gray-100 text-gray-600'}`}>
            {s.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Company</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Position</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Location</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {apps.map((app) => (
              <tr key={app.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{app.company_name}</td>
                <td className="px-4 py-3 text-gray-700">{app.position_title}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[app.status]}`}>
                    {app.status.replace('_', ' ')}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-500">{new Date(app.applied_date).toLocaleDateString()}</td>
                <td className="px-4 py-3 text-gray-500">{app.location || '-'}</td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => handleEdit(app)} className="text-indigo-600 hover:underline text-xs">Edit</button>
                  <button onClick={() => handleDelete(app.id)} className="text-red-500 hover:underline text-xs">Delete</button>
                </td>
              </tr>
            ))}
            {apps.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">No applications found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Form Modal */}
      <Modal isOpen={showForm} onClose={() => setShowForm(false)}>
        <h2 className="text-lg font-bold mb-4">{editing ? 'Edit Application' : 'Add Application'}</h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input placeholder="Company Name" value={form.company_name} onChange={update('company_name')} className="w-full px-3 py-2 border rounded-lg text-sm" required />
          <input placeholder="Position Title" value={form.position_title} onChange={update('position_title')} className="w-full px-3 py-2 border rounded-lg text-sm" required />
          <input placeholder="Job Link (URL)" value={form.job_link} onChange={update('job_link')} className="w-full px-3 py-2 border rounded-lg text-sm" />
          <div className="grid grid-cols-2 gap-3">
            <input type="date" value={form.applied_date} onChange={update('applied_date')} className="px-3 py-2 border rounded-lg text-sm" required />
            <select value={form.status} onChange={update('status')} className="px-3 py-2 border rounded-lg text-sm">
              {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input type="number" placeholder="Salary Min" value={form.salary_min} onChange={update('salary_min')} className="px-3 py-2 border rounded-lg text-sm" />
            <input type="number" placeholder="Salary Max" value={form.salary_max} onChange={update('salary_max')} className="px-3 py-2 border rounded-lg text-sm" />
          </div>
          <input placeholder="Location" value={form.location} onChange={update('location')} className="w-full px-3 py-2 border rounded-lg text-sm" />
          <input placeholder="Tags (comma-separated)" value={form.tags} onChange={update('tags')} className="w-full px-3 py-2 border rounded-lg text-sm" />
          <textarea placeholder="Notes" value={form.notes} onChange={update('notes')} rows={3} className="w-full px-3 py-2 border rounded-lg text-sm" />
          <div className="flex gap-3 pt-2">
            <button type="submit" className="flex-1 bg-indigo-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-indigo-700">
              {editing ? 'Update' : 'Add Application'}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg text-sm font-medium hover:bg-gray-200">
              Cancel
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
