import React, { useEffect, useState } from 'react';
import API from '../api';

export default function Dashboard() {
  const [stats, setStats] = useState({ vehicles: 0, drivers: 0, clients: 0, bookings: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [v, d, c, b] = await Promise.all([
          API.get('/vehicles'), API.get('/drivers'), API.get('/clients'), API.get('/bookings')
        ]);
        setStats({
          vehicles: v.data.length,
          drivers: d.data.length,
          clients: c.data.length,
          bookings: b.data.length,
        });
      } catch {}
    };
    fetchStats();
  }, []);

  const cards = [
    { label: 'Total Vehicles', value: stats.vehicles, icon: '🚗', color: 'bg-blue-500' },
    { label: 'Drivers Enrolled', value: stats.drivers, icon: '👤', color: 'bg-green-500' },
    { label: 'Registered Clients', value: stats.clients, icon: '🏢', color: 'bg-purple-500' },
    { label: 'Total Bookings', value: stats.bookings, icon: '📋', color: 'bg-orange-500' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-2">Dashboard</h1>
      <p className="text-gray-500 text-sm mb-8">Welcome to Volcano Co. Ltd Fleet Management System</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {cards.map(card => (
          <div key={card.label} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{card.label}</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">{card.value}</p>
              </div>
              <div className={`${card.color} w-12 h-12 rounded-xl flex items-center justify-center text-2xl`}>
                {card.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="font-semibold text-gray-700 mb-4">System Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
          <div className="bg-orange-50 border border-orange-100 rounded-lg p-4">
            <p className="font-semibold text-orange-700 mb-2">✅ Double Booking Prevention</p>
            <p>The system automatically detects and blocks any attempts to book the same vehicle for overlapping dates.</p>
          </div>
          <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
            <p className="font-semibold text-blue-700 mb-2">🔧 Maintenance Tracking</p>
            <p>All vehicle maintenance activities are digitally recorded with costs and next-due dates tracked automatically.</p>
          </div>
          <div className="bg-green-50 border border-green-100 rounded-lg p-4">
            <p className="font-semibold text-green-700 mb-2">💰 Automatic Fare Calculation</p>
            <p>Fares are automatically calculated based on vehicle type, rental days, distance, and insurance fees.</p>
          </div>
          <div className="bg-purple-50 border border-purple-100 rounded-lg p-4">
            <p className="font-semibold text-purple-700 mb-2">📊 Monthly Reports</p>
            <p>Generate comprehensive monthly fleet performance and booking reports at any time.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
