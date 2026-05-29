import React, { useEffect, useState } from 'react';
import API from '../api';

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [clients, setClients] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [form, setForm] = useState({ client_id: '', vehicle_id: '', driver_id: '', destination: '', start_date: '', end_date: '', distance_km: 0, payment_status: 'Pending', notes: '' });
  const [editId, setEditId] = useState(null);
  const [preview, setPreview] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchAll = async () => {
    try {
      const [b, c, v, d] = await Promise.all([
        API.get('/bookings'), API.get('/clients'), API.get('/vehicles'), API.get('/drivers')
      ]);
      setBookings(b.data); setClients(c.data); setVehicles(v.data); setDrivers(d.data);
    } catch {}
  };

  useEffect(() => { fetchAll(); }, []);

  // Calculate fare preview
  useEffect(() => {
    if (form.vehicle_id && form.start_date && form.end_date) {
      const v = vehicles.find(x => x.id === parseInt(form.vehicle_id));
      if (v) {
        const days = Math.ceil((new Date(form.end_date) - new Date(form.start_date)) / (1000 * 60 * 60 * 24)) + 1;
        const km = parseFloat(form.distance_km) || 0;
        const total = (days * parseFloat(v.base_fare)) + (km * parseFloat(v.extra_km_charge)) + parseFloat(v.insurance_fee);
        setPreview({ days, baseFare: v.base_fare, extraKm: v.extra_km_charge, insurance: v.insurance_fee, total });
      }
    } else setPreview(null);
  }, [form.vehicle_id, form.start_date, form.end_date, form.distance_km, vehicles]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setMessage(''); setError('');
    try {
      if (editId) {
        await API.put(`/bookings/${editId}`, form);
        setMessage('Booking updated successfully!');
        setEditId(null);
      } else {
        await API.post('/bookings', form);
        setMessage('Booking created successfully!');
      }
      setForm({ client_id: '', vehicle_id: '', driver_id: '', destination: '', start_date: '', end_date: '', distance_km: 0, payment_status: 'Pending', notes: '' });
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed.');
    } finally { setLoading(false); }
  };

  const handleEdit = (b) => {
    setEditId(b.id);
    setForm({
      client_id: b.client_id, vehicle_id: b.vehicle_id, driver_id: b.driver_id,
      destination: b.destination, start_date: b.start_date?.split('T')[0],
      end_date: b.end_date?.split('T')[0], distance_km: b.distance_km,
      payment_status: b.payment_status, notes: b.notes || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this booking?')) return;
    try {
      await API.delete(`/bookings/${id}`);
      setMessage('Booking deleted.');
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed.');
    }
  };

  const payColor = (s) => {
    if (s === 'Paid') return 'bg-green-100 text-green-700';
    if (s === 'Cancelled') return 'bg-red-100 text-red-700';
    return 'bg-yellow-100 text-yellow-700';
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Booking Management</h1>

      {/* Form */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="font-semibold text-gray-700 mb-4">{editId ? '✏️ Edit Booking' : 'Create New Booking'}</h2>
        {message && <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">{message}</div>}
        {error && <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Client *</label>
            <select required value={form.client_id} onChange={e => setForm({...form, client_id: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none">
              <option value="">-- Select Client --</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.full_name} {c.company ? `(${c.company})` : ''}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Vehicle *</label>
            <select required value={form.vehicle_id} onChange={e => setForm({...form, vehicle_id: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none">
              <option value="">-- Select Vehicle --</option>
              {vehicles.map(v => <option key={v.id} value={v.id}>{v.plate} - {v.type} ({v.status})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Driver *</label>
            <select required value={form.driver_id} onChange={e => setForm({...form, driver_id: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none">
              <option value="">-- Select Driver --</option>
              {drivers.map(d => <option key={d.id} value={d.id}>{d.full_name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Destination *</label>
            <input required value={form.destination} onChange={e => setForm({...form, destination: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              placeholder="e.g. Musanze, Rwanda" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Start Date *</label>
            <input required type="date" value={form.start_date} onChange={e => setForm({...form, start_date: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">End Date *</label>
            <input required type="date" value={form.end_date} onChange={e => setForm({...form, end_date: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Distance (km)</label>
            <input type="number" value={form.distance_km} onChange={e => setForm({...form, distance_km: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              min="0" placeholder="0" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Payment Status</label>
            <select value={form.payment_status} onChange={e => setForm({...form, payment_status: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none">
              <option>Pending</option><option>Paid</option><option>Cancelled</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
            <input value={form.notes} onChange={e => setForm({...form, notes: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
              placeholder="Optional notes" />
          </div>

          {preview && (
            <div className="md:col-span-2 lg:col-span-3 bg-orange-50 border border-orange-100 rounded-lg p-3 text-sm">
              <p className="font-semibold text-orange-700 mb-1">💰 Estimated Fare Breakdown:</p>
              <div className="flex flex-wrap gap-4 text-gray-700">
                <span>{preview.days} day(s) × RWF {parseFloat(preview.baseFare).toLocaleString()} = RWF {(preview.days * parseFloat(preview.baseFare)).toLocaleString()}</span>
                <span>+ {form.distance_km}km × RWF {parseFloat(preview.extraKm).toLocaleString()} = RWF {(parseFloat(form.distance_km) * parseFloat(preview.extraKm)).toLocaleString()}</span>
                <span>+ Insurance: RWF {parseFloat(preview.insurance).toLocaleString()}</span>
                <span className="font-bold text-orange-700">= Total: RWF {preview.total.toLocaleString()}</span>
              </div>
            </div>
          )}

          <div className="md:col-span-2 lg:col-span-3 flex gap-3">
            <button type="submit" disabled={loading}
              className="bg-orange-600 hover:bg-orange-700 text-white font-semibold px-6 py-2.5 rounded-lg text-sm transition-colors disabled:opacity-60">
              {loading ? 'Saving...' : editId ? 'Update Booking' : 'Create Booking'}
            </button>
            {editId && (
              <button type="button" onClick={() => { setEditId(null); setForm({ client_id: '', vehicle_id: '', driver_id: '', destination: '', start_date: '', end_date: '', distance_km: 0, payment_status: 'Pending', notes: '' }); }}
                className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold px-6 py-2.5 rounded-lg text-sm transition-colors">
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Bookings List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="font-semibold text-gray-700 mb-4">All Bookings ({bookings.length})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-left">
                {['Client','Vehicle','Driver','Destination','Dates','Total Fare','Status','Actions'].map(h => (
                  <th key={h} className="px-3 py-3 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bookings.map(b => (
                <tr key={b.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-3 py-3">{b.client_name}</td>
                  <td className="px-3 py-3 font-mono text-xs">{b.vehicle_plate}</td>
                  <td className="px-3 py-3">{b.driver_name}</td>
                  <td className="px-3 py-3">{b.destination}</td>
                  <td className="px-3 py-3 text-xs text-gray-500">{b.start_date?.split('T')[0]} → {b.end_date?.split('T')[0]}</td>
                  <td className="px-3 py-3 font-semibold">RWF {parseFloat(b.total_fare || 0).toLocaleString()}</td>
                  <td className="px-3 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${payColor(b.payment_status)}`}>{b.payment_status}</span>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(b)}
                        className="text-xs bg-blue-50 text-blue-600 hover:bg-blue-100 px-2 py-1 rounded font-medium">Edit</button>
                      <button onClick={() => handleDelete(b.id)}
                        className="text-xs bg-red-50 text-red-600 hover:bg-red-100 px-2 py-1 rounded font-medium">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
              {bookings.length === 0 && (
                <tr><td colSpan={8} className="text-center py-8 text-gray-400">No bookings yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
