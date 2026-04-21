import { useEffect, useState } from 'react';
import api from '../lib/api';

export default function Certifications() {
  const [certs, setCerts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ cert_name: '', issuing_org: '', issue_date: '', expiry_date: '', credential_id: '', credential_url: '' });

  const load = async () => {
    const { data } = await api.get('/certifications');
    setCerts(data);
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/certifications', { ...form, expiry_date: form.expiry_date || null });
    setShowForm(false);
    setForm({ cert_name: '', issuing_org: '', issue_date: '', expiry_date: '', credential_id: '', credential_url: '' });
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this certification?')) return;
    await api.delete(`/certifications/${id}`);
    load();
  };

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const isExpiring = (date) => {
    if (!date) return false;
    const diff = new Date(date) - new Date();
    return diff > 0 && diff < 30 * 24 * 60 * 60 * 1000;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Certifications</h1>
          <p className="text-sm text-gray-500">{certs.length} certifications</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700">
          + Add Certification
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <form onSubmit={handleSubmit} className="space-y-3">
            <input placeholder="Certification Name" value={form.cert_name} onChange={update('cert_name')} className="w-full px-3 py-2 border rounded-lg text-sm" required />
            <input placeholder="Issuing Organization" value={form.issuing_org} onChange={update('issuing_org')} className="w-full px-3 py-2 border rounded-lg text-sm" required />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-500">Issue Date</label>
                <input type="date" value={form.issue_date} onChange={update('issue_date')} className="w-full px-3 py-2 border rounded-lg text-sm" required />
              </div>
              <div>
                <label className="text-xs text-gray-500">Expiry Date (optional)</label>
                <input type="date" value={form.expiry_date} onChange={update('expiry_date')} className="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
            </div>
            <input placeholder="Credential ID" value={form.credential_id} onChange={update('credential_id')} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <input placeholder="Credential URL" value={form.credential_url} onChange={update('credential_url')} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700">Add Certification</button>
          </form>
        </div>
      )}

      <div className="space-y-3">
        {certs.map((cert) => (
          <div key={cert.id} className="bg-white rounded-xl border border-gray-200 p-5 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <p className="font-medium text-gray-900">{cert.cert_name}</p>
                {isExpiring(cert.expiry_date) && <span className="px-2 py-0.5 rounded-full text-xs bg-amber-100 text-amber-700">Expiring soon</span>}
                {cert.is_active && <span className="px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-700">Active</span>}
              </div>
              <p className="text-sm text-gray-500 mt-1">{cert.issuing_org} &middot; Issued {new Date(cert.issue_date).toLocaleDateString()}</p>
              {cert.credential_url && <a href={cert.credential_url} target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-600 hover:underline">View credential</a>}
            </div>
            <button onClick={() => handleDelete(cert.id)} className="text-gray-400 hover:text-red-500">✕</button>
          </div>
        ))}
        {certs.length === 0 && <div className="text-center py-12 text-gray-400">No certifications added yet</div>}
      </div>
    </div>
  );
}
