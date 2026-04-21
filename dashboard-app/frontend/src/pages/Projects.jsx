import { useEffect, useState } from 'react';
import api from '../lib/api';

const STATUS_COLORS = {
  planning: 'bg-gray-100 text-gray-600',
  in_progress: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
  on_hold: 'bg-amber-100 text-amber-700',
};

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ project_name: '', description: '', technologies: '', repo_link: '', live_link: '', start_date: '', status: 'planning', impact_summary: '' });

  const load = async () => {
    const { data } = await api.get('/projects');
    setProjects(data);
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/projects', { ...form, start_date: form.start_date || null });
    setShowForm(false);
    setForm({ project_name: '', description: '', technologies: '', repo_link: '', live_link: '', start_date: '', status: 'planning', impact_summary: '' });
    load();
  };

  const updateStatus = async (id, status) => {
    await api.put(`/projects/${id}`, { status });
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this project?')) return;
    await api.delete(`/projects/${id}`);
    load();
  };

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
          <p className="text-sm text-gray-500">{projects.length} portfolio projects</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700">
          + Add Project
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <form onSubmit={handleSubmit} className="space-y-3">
            <input placeholder="Project Name" value={form.project_name} onChange={update('project_name')} className="w-full px-3 py-2 border rounded-lg text-sm" required />
            <textarea placeholder="Description" value={form.description} onChange={update('description')} rows={2} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <input placeholder="Technologies (comma-separated)" value={form.technologies} onChange={update('technologies')} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="GitHub Repo URL" value={form.repo_link} onChange={update('repo_link')} className="px-3 py-2 border rounded-lg text-sm" />
              <input placeholder="Live Demo URL" value={form.live_link} onChange={update('live_link')} className="px-3 py-2 border rounded-lg text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input type="date" value={form.start_date} onChange={update('start_date')} className="px-3 py-2 border rounded-lg text-sm" />
              <select value={form.status} onChange={update('status')} className="px-3 py-2 border rounded-lg text-sm">
                <option value="planning">Planning</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="on_hold">On Hold</option>
              </select>
            </div>
            <textarea placeholder="Impact Summary (what you'd say in an interview)" value={form.impact_summary} onChange={update('impact_summary')} rows={2} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700">Add Project</button>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {projects.map((project) => (
          <div key={project.id} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-gray-900">{project.project_name}</h4>
              <button onClick={() => handleDelete(project.id)} className="text-gray-400 hover:text-red-500 text-xs">✕</button>
            </div>
            {project.description && <p className="text-sm text-gray-500 mb-3">{project.description}</p>}

            {project.technologies && (
              <div className="flex flex-wrap gap-1 mb-3">
                {project.technologies.split(',').map((tech, i) => (
                  <span key={i} className="px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-600">{tech.trim()}</span>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2 mb-3">
              <select
                value={project.status}
                onChange={(e) => updateStatus(project.id, e.target.value)}
                className={`px-2 py-0.5 rounded-full text-xs font-medium border-0 ${STATUS_COLORS[project.status]}`}
              >
                <option value="planning">Planning</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="on_hold">On Hold</option>
              </select>
              {project.start_date && <span className="text-xs text-gray-400">Started {new Date(project.start_date).toLocaleDateString()}</span>}
            </div>

            <div className="flex gap-3">
              {project.repo_link && <a href={project.repo_link} target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-600 hover:underline">GitHub</a>}
              {project.live_link && <a href={project.live_link} target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-600 hover:underline">Live Demo</a>}
            </div>

            {project.impact_summary && (
              <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500 font-medium mb-1">Impact</p>
                <p className="text-sm text-gray-700">{project.impact_summary}</p>
              </div>
            )}
          </div>
        ))}
        {projects.length === 0 && <div className="col-span-2 text-center py-12 text-gray-400">No projects yet — showcase your work!</div>}
      </div>
    </div>
  );
}
