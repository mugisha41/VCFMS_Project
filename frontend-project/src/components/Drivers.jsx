import React, { useEffect, useState } from 'react';
import API from '../api';

export default function Drivers() {
  const [drivers, setDrivers] = useState([]);
  const [form, setForm] = useState({ full_name: '', license_number: '', license_expiry: '', phone: '', email: '', address: '', status: 'Active' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchDrivers = async () => {
    try { const res = await API.get('/drivers'); setDrivers(res.data); } catch {}
  };

  useEffect(() => { fetchDrivers(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setMessage(''); setError('');
    try {
      await API.post('/drivers', form);
      setMessage('Driver enrolled successfully!');
      setForm({ full_name: '', license_number: '', license_expiry: '', phone: '', email: '', address: '', status: 'Active' });
      fetchDrivers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to enroll driver.');
    } finally { setLoading(false); }
  };

  const isExpiringSoon = (date) => {
    const diff = (new Date(date) - new Date()) / (1000 * 60 * 60 * 24);
    return diff < 90;
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Driver Management</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="font-semibold text-gray-700 mb-4">Enroll New Driver</h2>
        {message && <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">{message}</div>}
        {error && <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { key: 'full_name', label: 'Full Name *', placeholder: 'e.g. Jean Pierre Habimana', req: true },
            { key: 'license_number', label: 'License Number *', placeholder: 'e.g. DL-2020-001', req: true },
            { key: 'phone', label: 'Phone', placeholder: '+250780000000' },
            { key: 'email', label: 'Email', placeholder: 'driver@email.com', type: 'email' },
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
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">License Expiry *</label>
            <input required type="date" value={form.license_expiry}
              onChange={e => setForm({...form, license_expiry: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
            <select value={form.status} onChange={e => setForm({...form, status: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none">
              <option>Active</option><option>Inactive</option>
            </select>
          </div>
          <div className="md:col-span-2 lg:col-span-3">
            <button type="submit" disabled={loading}
              className="bg-orange-600 hover:bg-orange-700 text-white font-semibold px-6 py-2.5 rounded-lg text-sm transition-colors disabled:opacity-60">
              {loading ? 'Enrolling...' : 'Enroll Driver'}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="font-semibold text-gray-700 mb-4">Driver Profiles ({drivers.length})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-left">
                {['Full Name','License No.','Expiry Date','Phone','Email','Status'].map(h => (
                  <th key={h} className="px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {drivers.map(d => (
                <tr key={d.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{d.full_name}</td>
                  <td className="px-4 py-3 font-mono">{d.license_number}</td>
                  <td className="px-4 py-3">
                    <span className={isExpiringSoon(d.license_expiry) ? 'text-red-600 font-semibold' : ''}>
                      {d.license_expiry?.split('T')[0]}
                      {isExpiringSoon(d.license_expiry) && ' ⚠️'}
                    </span>
                  </td>
                  <td className="px-4 py-3">{d.phone}</td>
                  <td className="px-4 py-3">{d.email}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${d.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{d.status}</span>
                  </td>
                </tr>
              ))}
              {drivers.length === 0 && (
                <tr><td colSpan={6} className="text-center py-8 text-gray-400">No drivers enrolled yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
