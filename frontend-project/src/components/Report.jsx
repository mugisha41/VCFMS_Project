import React, { useState } from 'react';
import API from '../api';

export default function Report() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [report, setReport] = useState([]);
  const [generated, setGenerated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  const fetchReport = async () => {
    setLoading(true); setError('');
    try {
      const res = await API.get(`/bookings/report/monthly?month=${month}&year=${year}`);
      setReport(res.data);
      setGenerated(true);
    } catch (err) {
      setError('Failed to generate report.');
    } finally { setLoading(false); }
  };

  const totalFare = report.reduce((sum, r) => sum + parseFloat(r.TotalFare || 0), 0);
  const paid = report.filter(r => r.PaymentStatus === 'Paid').length;

  const handlePrint = () => window.print();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Monthly Fleet Booking Report</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="font-semibold text-gray-700 mb-4">Generate Report</h2>
        {error && <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>}
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Month</label>
            <select value={month} onChange={e => setMonth(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none">
              {monthNames.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Year</label>
            <select value={year} onChange={e => setYear(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none">
              {[2023,2024,2025,2026,2027].map(y => <option key={y}>{y}</option>)}
            </select>
          </div>
          <button onClick={fetchReport} disabled={loading}
            className="bg-orange-600 hover:bg-orange-700 text-white font-semibold px-6 py-2.5 rounded-lg text-sm transition-colors disabled:opacity-60">
            {loading ? 'Generating...' : 'Generate Report'}
          </button>
          {generated && report.length > 0 && (
            <button onClick={handlePrint}
              className="bg-gray-700 hover:bg-gray-800 text-white font-semibold px-6 py-2.5 rounded-lg text-sm transition-colors">
              🖨️ Print Report
            </button>
          )}
        </div>
      </div>

      {generated && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6" id="report-section">
          {/* Report Header */}
          <div className="text-center mb-6 pb-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-800">Volcano Co. Ltd</h2>
            <p className="text-gray-500 text-sm">Fleet Management System — Monthly Booking Report</p>
            <p className="text-orange-600 font-semibold mt-1">{monthNames[month - 1]} {year}</p>
          </div>

          {/* Summary stats */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-orange-50 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-orange-600">{report.length}</p>
              <p className="text-xs text-gray-500 mt-1">Total Bookings</p>
            </div>
            <div className="bg-green-50 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-green-600">{paid}</p>
              <p className="text-xs text-gray-500 mt-1">Paid</p>
            </div>
            <div className="bg-blue-50 rounded-lg p-4 text-center">
              <p className="text-xl font-bold text-blue-600">RWF {totalFare.toLocaleString()}</p>
              <p className="text-xs text-gray-500 mt-1">Total Revenue</p>
            </div>
          </div>

          {report.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              No bookings found for {monthNames[month - 1]} {year}.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-800 text-white text-left">
                    {['#','Client Name','Vehicle Plate','Driver Name','Destination','Start Date','End Date','Total Fare (RWF)','Payment Status'].map(h => (
                      <th key={h} className="px-4 py-3 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {report.map((r, i) => (
                    <tr key={i} className={`border-t border-gray-100 ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
                      <td className="px-4 py-3 text-gray-400">{i + 1}</td>
                      <td className="px-4 py-3 font-medium">{r.ClientName}</td>
                      <td className="px-4 py-3 font-mono text-xs">{r.VehiclePlate}</td>
                      <td className="px-4 py-3">{r.DriverName}</td>
                      <td className="px-4 py-3">{r.Destination}</td>
                      <td className="px-4 py-3">{r.StartDate?.split('T')[0]}</td>
                      <td className="px-4 py-3">{r.EndDate?.split('T')[0]}</td>
                      <td className="px-4 py-3 font-semibold">{parseFloat(r.TotalFare).toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          r.PaymentStatus === 'Paid' ? 'bg-green-100 text-green-700' :
                          r.PaymentStatus === 'Cancelled' ? 'bg-red-100 text-red-700' :
                          'bg-yellow-100 text-yellow-700'}`}>
                          {r.PaymentStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-orange-600 text-white font-bold">
                    <td colSpan={7} className="px-4 py-3 text-right">TOTAL REVENUE:</td>
                    <td className="px-4 py-3">RWF {totalFare.toLocaleString()}</td>
                    <td></td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
