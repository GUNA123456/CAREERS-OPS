import { useEffect, useState } from 'react';
import api from '../lib/api';

const RESULT_COLORS = {
  scheduled: 'bg-blue-100 text-blue-700',
  pending: 'bg-amber-100 text-amber-700',
  passed: 'bg-green-100 text-green-700',
  failed: 'bg-red-100 text-red-700',
};

export default function Interviews() {
  const [interviews, setInterviews] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ application_id: '', interview_type: 'phone', scheduled_date: '', interviewer_name: '', company: '', notes: '', preparation_notes: '', result: 'scheduled' });
  const [applications, setApplications] = useState([]);

  const load = async () => {
    const { data } = await api.get('/interviews?upcoming=true');
    setInterviews(data);
  };

  const loadApps = async () => {
    const { data } = await api.get('/applications?limit=100');
    setApplications(data.data);
  };

  useEffect(() => { load(); loadApps(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/interviews', form);
    setShowForm(false);
    setForm({ application_id: '', interview_type: 'phone', scheduled_date: '', interviewer_name: '', company: '', notes: '', preparation_notes: '', result: 'scheduled' });
    load();
  };

  const updateResult = async (id, result) => {
    await api.put(`/interviews/${id}`, { result });
    load();
  };

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Interviews</h1>
          <p className="text-sm text-gray-500">{interviews.length} upcoming</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700">
          + Schedule Interview
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="font-medium mb-4">New Interview</h3>
          <form onSubmit={handleSubmit} className="space-y-3">
            <select value={form.application_id} onChange={update('application_id')} className="w-full px-3 py-2 border rounded-lg text-sm" required>
              <option value="">Select application...</option>
              {applications.map((a) => <option key={a.id} value={a.id}>{a.company_name} - {a.position_title}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <select value={form.interview_type} onChange={update('interview_type')} className="px-3 py-2 border rounded-lg text-sm">
                <option value="phone">Phone Screen</option>
                <option value="technical">Technical</option>
                <option value="hr">HR</option>
                <option value="final">Final</option>
                <option value="other">Other</option>
              </select>
              <input type="datetime-local" value={form.scheduled_date} onChange={update('scheduled_date')} className="px-3 py-2 border rounded-lg text-sm" required />
            </div>
            <input placeholder="Interviewer Name" value={form.interviewer_name} onChange={update('interviewer_name')} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <textarea placeholder="Preparation Notes" value={form.preparation_notes} onChange={update('preparation_notes')} rows={2} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700">Schedule</button>
          </form>
        </div>
      )}

      <div className="space-y-3">
        {interviews.map((interview) => (
          <div key={interview.id} className="bg-white rounded-xl border border-gray-200 p-5 flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900">{interview.company_name} - {interview.position_title}</p>
              <p className="text-sm text-gray-500 mt-1">
                {interview.interview_type} interview &middot; {new Date(interview.scheduled_date).toLocaleString()}
              </p>
              {interview.interviewer_name && <p className="text-xs text-gray-400 mt-1">With: {interview.interviewer_name}</p>}
            </div>
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${RESULT_COLORS[interview.result]}`}>
                {interview.result}
              </span>
              {interview.result === 'scheduled' && (
                <div className="flex gap-1">
                  <button onClick={() => updateResult(interview.id, 'passed')} className="text-xs text-green-600 hover:underline">Pass</button>
                  <button onClick={() => updateResult(interview.id, 'failed')} className="text-xs text-red-500 hover:underline">Fail</button>
                </div>
              )}
            </div>
          </div>
        ))}
        {interviews.length === 0 && (
          <div className="text-center py-12 text-gray-400">No upcoming interviews scheduled</div>
        )}
      </div>
    </div>
  );
}
