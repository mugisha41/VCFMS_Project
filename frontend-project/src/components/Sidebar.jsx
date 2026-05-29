import React from 'react';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: '🏠' },
  { id: 'vehicles', label: 'Vehicles', icon: '🚗' },
  { id: 'drivers', label: 'Drivers', icon: '👤' },
  { id: 'clients', label: 'Clients', icon: '🏢' },
  { id: 'bookings', label: 'Bookings', icon: '📋' },
  { id: 'maintenance', label: 'Maintenance', icon: '🔧' },
  { id: 'report', label: 'Monthly Report', icon: '📊' },
];

export default function Sidebar({ active, setActive, user, onLogout }) {
  return (
    <div className="fixed left-0 top-0 h-full w-64 bg-gray-900 text-white flex flex-col z-10">
      {/* Brand */}
      <div className="px-6 py-5 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-orange-500 rounded-full flex items-center justify-center text-lg">🌋</div>
          <div>
            <div className="font-bold text-sm leading-tight">Volcano Co. Ltd</div>
            <div className="text-gray-400 text-xs">Fleet Management</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => setActive(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 ${
              active === item.id
                ? 'bg-orange-600 text-white'
                : 'text-gray-300 hover:bg-gray-800 hover:text-white'
            }`}
          >
            <span className="text-base">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      {/* User info & logout */}
      <div className="px-4 py-4 border-t border-gray-700">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 bg-orange-700 rounded-full flex items-center justify-center text-xs font-bold uppercase">
            {user?.username?.[0] || 'U'}
          </div>
          <div>
            <div className="text-sm font-medium">{user?.username}</div>
            <div className="text-xs text-gray-400">Operations Staff</div>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
        >
          <span>🚪</span> Sign Out
        </button>
      </div>
    </div>
  );
}
