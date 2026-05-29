import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Vehicles from './components/Vehicles';
import Drivers from './components/Drivers';
import Clients from './components/Clients';
import Bookings from './components/Bookings';
import Maintenance from './components/Maintenance';
import Report from './components/Report';
import API from './api';
import './index.css';

function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [active, setActive] = useState('dashboard');

  useEffect(() => {
    API.get('/auth/me')
      .then(res => setUser(res.data.user))
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  const handleLogout = async () => {
    await API.post('/auth/logout');
    setUser(null);
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-gray-500 text-sm">Loading VCFMS...</div>
      </div>
    );
  }

  if (!user) return <Login onLogin={setUser} />;

  const renderContent = () => {
    switch (active) {
      case 'dashboard': return <Dashboard />;
      case 'vehicles': return <Vehicles />;
      case 'drivers': return <Drivers />;
      case 'clients': return <Clients />;
      case 'bookings': return <Bookings />;
      case 'maintenance': return <Maintenance />;
      case 'report': return <Report />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar active={active} setActive={setActive} user={user} onLogout={handleLogout} />
      <main className="ml-64 flex-1 p-8 overflow-auto">
        {renderContent()}
      </main>
    </div>
  );
}

export default App;
