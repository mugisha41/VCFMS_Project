import React, { useEffect, useState } from 'react';
import API from '../api';

const VEHICLE_TYPES = ['Sedan', 'Minibus', 'Cargo Truck', 'SUV'];
const FARE_INFO = {
  'Sedan':       { base_fare: 25000, extra_km: 500,  insurance: 2000 },
  'Minibus':     { base_fare: 60000, extra_km: 800,  insurance: 5000 },
  'Cargo Truck': { base_fare: 80000, extra_km: 1200, insurance: 8000 },
  'SUV':         { base_fare: 45000, extra_km: 700,  insurance: 3500 },
};

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [form, setForm] = useState({ plate: '', type: 'Sedan', make: '', model: '', year: '', color: '', status: 'Available' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchVehicles = async () => {
    try {
      const res = await API.get('/vehicles');
      setVehicles(res.data);
    } catch {}
  };

  useEffect(() => { fetchVehicles(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(''); setError('');
    try {
      await API.post('/vehicles', form);
      setMessage('Vehicle registered successfully!');
      setForm({ plate: '', type: 'Sedan', make: '', model: '', year: '', color: '', status: 'Available' });
      fetchVehicles();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register vehicle.');
    } finally { setLoading(false); }
  };

  const fares = FARE_INFO[form.type] || {};

  const statusColor = (s) => {
    if (s === 'Available') return 'bg-green-100 text-green-700';
    if (s === 'Booked') return 'bg-orange-100 text-orange-700';
    return 'bg-red-100 text-red-700';
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Vehicle Registration</h1>

      {/* Form */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="font-semibold text-gray-700 mb-4">Register New Vehicle</h2>

        {message && <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">{message}</div>}
        {error && <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Plate Number *</label>
            <input required value={form.plate} onChange={e => setForm({...form, plate: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              placeholder="e.g. RAB 001A" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Vehicle Type *</label>
            <select required value={form.type} onChange={e => setForm({...form, type: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none">
              {VEHICLE_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Make</label>
            <input value={form.make} onChange={e => setForm({...form, make: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              placeholder="e.g. Toyota" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Model</label>
            <input value={form.model} onChange={e => setForm({...form, model: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              placeholder="e.g. Corolla" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Year</label>
            <input type="number" value={form.year} onChange={e => setForm({...form, year: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              placeholder="e.g. 2022" min="2000" max="2030" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Color</label>
            <input value={form.color} onChange={e => setForm({...form, color: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              placeholder="e.g. White" />
          </div>

          {/* Fare preview */}
          <div className="md:col-span-2 lg:col-span-3 bg-orange-50 border border-orange-100 rounded-lg p-3 text-sm">
            <p className="font-medium text-orange-700 mb-1">Auto-assigned Fare for <strong>{form.type}</strong>:</p>
            <div className="flex flex-wrap gap-4 text-gray-700">
              <span>Base Fare: <strong>RWF {fares.base_fare?.toLocaleString()}/day</strong></span>
              <span>Extra KM: <strong>RWF {fares.extra_km?.toLocaleString()}/km</strong></span>
              <span>Insurance: <strong>RWF {fares.insurance?.toLocaleString()}</strong></span>
            </div>
          </div>

          <div className="md:col-span-2 lg:col-span-3">
            <button type="submit" disabled={loading}
              className="bg-orange-600 hover:bg-orange-700 text-white font-semibold px-6 py-2.5 rounded-lg text-sm transition-colors disabled:opacity-60">
              {loading ? 'Registering...' : 'Register Vehicle'}
            </button>
          </div>
        </form>
      </div>

      {/* Vehicle List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="font-semibold text-gray-700 mb-4">Registered Vehicles ({vehicles.length})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left bg-gray-50 text-gray-600">
                <th className="px-4 py-3 rounded-l-lg">Plate</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Make/Model</th>
                <th className="px-4 py-3">Year</th>
                <th className="px-4 py-3">Base Fare</th>
                <th className="px-4 py-3 rounded-r-lg">Status</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.map(v => (
                <tr key={v.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono font-semibold">{v.plate}</td>
                  <td className="px-4 py-3">{v.type}</td>
                  <td className="px-4 py-3">{v.make} {v.model}</td>
                  <td className="px-4 py-3">{v.year}</td>
                  <td className="px-4 py-3">RWF {parseFloat(v.base_fare).toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor(v.status)}`}>{v.status}</span>
                  </td>
                </tr>
              ))}
              {vehicles.length === 0 && (
                <tr><td colSpan={6} className="text-center py-8 text-gray-400">No vehicles registered yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
