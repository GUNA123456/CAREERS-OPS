import { useEffect, useState } from 'react';
import api from '../lib/api';

export default function Networking() {
  const [contacts, setContacts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ contact_name: '', company: '', role: '', email: '', linkedin_url: '', contact_date: new Date().toISOString().split('T')[0], connection_method: 'linkedin', follow_up_date: '', notes: '' });

  const load = async () => {
    const { data } = await api.get('/networking');
    setContacts(data);
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/networking', { ...form, follow_up_date: form.follow_up_date || null });
    setShowForm(false);
    setForm({ contact_name: '', company: '', role: '', email: '', linkedin_url: '', contact_date: new Date().toISOString().split('T')[0], connection_method: 'linkedin', follow_up_date: '', notes: '' });
    load();
  };

  const markFollowUp = async (id) => {
    await api.put(`/networking/${id}`, { follow_up_completed: true });
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this contact?')) return;
    await api.delete(`/networking/${id}`);
    load();
  };

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const pendingFollowUps = contacts.filter((c) => !c.follow_up_completed && c.follow_up_date && new Date(c.follow_up_date) <= new Date());

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Networking</h1>
          <p className="text-sm text-gray-500">{contacts.length} contacts, {pendingFollowUps.length} pending follow-ups</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700">
          + Add Contact
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="Contact Name" value={form.contact_name} onChange={update('contact_name')} className="px-3 py-2 border rounded-lg text-sm" required />
              <input placeholder="Company" value={form.company} onChange={update('company')} className="px-3 py-2 border rounded-lg text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="Role" value={form.role} onChange={update('role')} className="px-3 py-2 border rounded-lg text-sm" />
              <input placeholder="Email" value={form.email} onChange={update('email')} className="px-3 py-2 border rounded-lg text-sm" />
            </div>
            <input placeholder="LinkedIn URL" value={form.linkedin_url} onChange={update('linkedin_url')} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <div className="grid grid-cols-3 gap-3">
              <input type="date" value={form.contact_date} onChange={update('contact_date')} className="px-3 py-2 border rounded-lg text-sm" required />
              <select value={form.connection_method} onChange={update('connection_method')} className="px-3 py-2 border rounded-lg text-sm">
                <option value="linkedin">LinkedIn</option>
                <option value="referral">Referral</option>
                <option value="conference">Conference</option>
                <option value="cold_email">Cold Email</option>
                <option value="twitter">Twitter</option>
                <option value="other">Other</option>
              </select>
              <input type="date" value={form.follow_up_date} onChange={update('follow_up_date')} className="px-3 py-2 border rounded-lg text-sm" placeholder="Follow-up date" />
            </div>
            <textarea placeholder="Notes" value={form.notes} onChange={update('notes')} rows={2} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700">Add Contact</button>
          </form>
        </div>
      )}

      {/* Pending Follow-ups */}
      {pendingFollowUps.length > 0 && (
        <div className="bg-amber-50 rounded-xl border border-amber-200 p-5">
          <h3 className="text-sm font-medium text-amber-800 mb-3">Pending Follow-ups</h3>
          <div className="space-y-2">
            {pendingFollowUps.map((c) => (
              <div key={c.id} className="flex items-center justify-between bg-white rounded-lg p-3 border border-amber-100">
                <span className="text-sm text-gray-700">{c.contact_name} at {c.company}</span>
                <button onClick={() => markFollowUp(c.id)} className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full hover:bg-green-200">Mark done</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Contacts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {contacts.map((contact) => (
          <div key={contact.id} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-gray-900">{contact.contact_name}</h4>
              <button onClick={() => handleDelete(contact.id)} className="text-gray-400 hover:text-red-500 text-xs">✕</button>
            </div>
            <p className="text-sm text-gray-500">{contact.role} at {contact.company}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className="px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-600">{contact.connection_method}</span>
              <span className="text-xs text-gray-400">{new Date(contact.contact_date).toLocaleDateString()}</span>
            </div>
            {contact.notes && <p className="text-xs text-gray-400 mt-2">{contact.notes}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
