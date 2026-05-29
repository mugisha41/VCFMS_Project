import React, { useEffect, useState } from 'react';
import API from '../api';

export default function Maintenance() {
  const [records, setRecords] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [form, setForm] = useState({ vehicle_id: '', maintenance_type: '', description: '', cost: '', maintenance_date: '', next_due_date: '', service_provider: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchAll = async () => {
    try {
      const [m, v] = await Promise.all([API.get('/maintenance'), API.get('/vehicles')]);
      setRecords(m.data); setVehicles(v.data);
    } catch {}
  };

  useEffect(() => { fetchAll(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setMessage(''); setError('');
    try {
      await API.post('/maintenance', form);
      setMessage('Maintenance record saved successfully!');
      setForm({ vehicle_id: '', maintenance_type: '', description: '', cost: '', maintenance_date: '', next_due_date: '', service_provider: '' });
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save maintenance record.');
    } finally { setLoading(false); }
  };

  const isOverdue = (date) => date && new Date(date) < new Date();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Maintenance Records</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="font-semibold text-gray-700 mb-4">Record Maintenance Activity</h2>
        {message && <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">{message}</div>}
        {error && <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Vehicle *</label>
            <select required value={form.vehicle_id} onChange={e => setForm({...form, vehicle_id: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none">
              <option value="">-- Select Vehicle --</option>
              {vehicles.map(v => <option key={v.id} value={v.id}>{v.plate} - {v.type}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Maintenance Type *</label>
            <select required value={form.maintenance_type} onChange={e => setForm({...form, maintenance_type: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none">
              <option value="">-- Select Type --</option>
              {['Oil Change','Tire Replacement','Brake Service','Engine Check','Battery Replacement','Transmission Service','Body Repair','General Service','Other'].map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Maintenance Date *</label>
            <input required type="date" value={form.maintenance_date} onChange={e => setForm({...form, maintenance_date: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Next Due Date</label>
            <input type="date" value={form.next_due_date} onChange={e => setForm({...form, next_due_date: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Cost (RWF)</label>
            <input type="number" value={form.cost} onChange={e => setForm({...form, cost: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              placeholder="e.g. 50000" min="0" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Service Provider</label>
            <input value={form.service_provider} onChange={e => setForm({...form, service_provider: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              placeholder="e.g. Kigali Auto Center" />
          </div>
          <div className="md:col-span-2 lg:col-span-3">
            <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
            <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              rows={2} placeholder="Describe the maintenance work done..." />
          </div>
          <div className="md:col-span-2 lg:col-span-3">
            <button type="submit" disabled={loading}
              className="bg-orange-600 hover:bg-orange-700 text-white font-semibold px-6 py-2.5 rounded-lg text-sm transition-colors disabled:opacity-60">
              {loading ? 'Saving...' : 'Save Maintenance Record'}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="font-semibold text-gray-700 mb-4">Maintenance History ({records.length})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-left">
                {['Vehicle','Type','Date','Next Due','Cost','Provider','Description'].map(h => (
                  <th key={h} className="px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {records.map(r => (
                <tr key={r.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono font-semibold">{r.vehicle_plate}</td>
                  <td className="px-4 py-3">{r.maintenance_type}</td>
                  <td className="px-4 py-3">{r.maintenance_date?.split('T')[0]}</td>
                  <td className="px-4 py-3">
                    <span className={isOverdue(r.next_due_date) ? 'text-red-600 font-semibold' : ''}>
                      {r.next_due_date?.split('T')[0] || '-'}
                      {isOverdue(r.next_due_date) && ' ⚠️ Overdue'}
                    </span>
                  </td>
                  <td className="px-4 py-3">RWF {parseFloat(r.cost || 0).toLocaleString()}</td>
                  <td className="px-4 py-3">{r.service_provider || '-'}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs max-w-xs truncate">{r.description || '-'}</td>
                </tr>
              ))}
              {records.length === 0 && (
                <tr><td colSpan={7} className="text-center py-8 text-gray-400">No maintenance records yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
