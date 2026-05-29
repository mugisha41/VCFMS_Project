import React, { useEffect, useState } from 'react';
import API from '../api';

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [form, setForm] = useState({ full_name: '', phone: '', email: '', address: '', company: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchClients = async () => {
    try { const res = await API.get('/clients'); setClients(res.data); } catch {}
  };

  useEffect(() => { fetchClients(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setMessage(''); setError('');
    try {
      await API.post('/clients', form);
      setMessage('Client added to database!');
      setForm({ full_name: '', phone: '', email: '', address: '', company: '' });
      fetchClients();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add client.');
    } finally { setLoading(false); }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Client Database</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="font-semibold text-gray-700 mb-4">Add New Client</h2>
        {message && <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">{message}</div>}
        {error && <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { key: 'full_name', label: 'Full Name *', placeholder: 'Client full name', req: true },
            { key: 'company', label: 'Company / Organization', placeholder: 'Company name' },
            { key: 'phone', label: 'Phone', placeholder: '+250788000000' },
            { key: 'email', label: 'Email', placeholder: 'client@email.com', type: 'email' },
            { key: 'address', label: 'Address', placeholder: 'Kigali, Rwanda' },
          ].map(f => (
            <div key={f.key}>
              <label className="block text-xs font-medium text-gray-600 mb-1">{f.label}</label>
              <input required={f.req} type={f.type || 'text'} value={form[f.key]}
                onChange={e => setForm({...form, [f.key]: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
                placeholder={f.placeholder} />
            </div>
          ))}
          <div className="md:col-span-2">
            <button type="submit" disabled={loading}
              className="bg-orange-600 hover:bg-orange-700 text-white font-semibold px-6 py-2.5 rounded-lg text-sm transition-colors disabled:opacity-60">
              {loading ? 'Adding...' : 'Add Client'}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="font-semibold text-gray-700 mb-4">Client Database ({clients.length})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-left">
                {['#','Full Name','Company','Phone','Email','Address'].map(h => (
                  <th key={h} className="px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {clients.map((c, i) => (
                <tr key={c.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-400">{i + 1}</td>
                  <td className="px-4 py-3 font-medium">{c.full_name}</td>
                  <td className="px-4 py-3">{c.company || '-'}</td>
                  <td className="px-4 py-3">{c.phone}</td>
                  <td className="px-4 py-3">{c.email}</td>
                  <td className="px-4 py-3">{c.address}</td>
                </tr>
              ))}
              {clients.length === 0 && (
                <tr><td colSpan={6} className="text-center py-8 text-gray-400">No clients in database yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
