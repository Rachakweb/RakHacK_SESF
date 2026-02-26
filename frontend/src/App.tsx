import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Terminal, ShieldAlert, Users, Target, Activity, Settings as SettingsIcon } from 'lucide-react';

import Dashboard from './pages/Dashboard';
import Campaigns from './pages/Campaigns';
import Leaderboard from './pages/Leaderboard';
import AwarenessTraining from './pages/AwarenessTraining';
import Payloads from './pages/Payloads';
import Targets from './pages/Targets';
import Settings from './pages/Settings';

const Sidebar = () => {
  const location = useLocation();
  const navItems = [
    { name: 'Dashboard', path: '/', icon: Activity },
    { name: 'Campaigns', path: '/campaigns', icon: ShieldAlert },
    { name: 'Targets', path: '/targets', icon: Users },
    { name: 'Payloads', path: '/payloads', icon: Target },
    { name: 'Leaderboard', path: '/leaderboard', icon: Terminal },
    { name: 'Settings', path: '/settings', icon: SettingsIcon }
  ];

  return (
    <div className="w-64 bg-hacker-surface border-r border-hacker-border h-screen flex flex-col">
      <div className="p-6 border-b border-hacker-border flex items-center justify-center space-x-2">
        <Terminal className="text-hacker-green w-8 h-8 animate-pulse" />
        <h1 className="text-xl font-bold tracking-widest text-hacker-text shadow-glow">RakHacK<span className="text-hacker-green">_</span></h1>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-3 px-4 py-3 rounded transition-all duration-200 ${isActive
                ? 'bg-hacker-green_glow text-hacker-green border-l-2 border-hacker-green shadow-[inset_4px_0_0_0_rgba(0,255,65,1)]'
                : 'text-hacker-muted hover:bg-hacker-surface_hover hover:text-hacker-text'
                }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-hacker-border text-xs text-hacker-muted text-center flex flex-col gap-1">
        <span>SESF Lab Authorized Use Only</span>
        <span className="text-hacker-red">v1.0.0_ALPHA</span>
      </div>
    </div>
  );
};

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex h-screen overflow-hidden bg-hacker-bg selection:bg-hacker-green selection:text-black">
      <Sidebar />
      <main className="flex-1 overflow-y-auto relative p-8">
        {/* Subtle scanline overlay effect for hacker terminal vibes */}
        <div className="pointer-events-none fixed inset-0 opacity-5 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%] z-50"></div>
        {children}
      </main>
    </div>
  );
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/training" element={<AwarenessTraining />} />
        <Route path="/*" element={
          <Layout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/campaigns" element={<Campaigns />} />
              <Route path="/targets" element={<Targets />} />
              <Route path="/payloads" element={<Payloads />} />
              <Route path="/leaderboard" element={<Leaderboard />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </Layout>
        } />
      </Routes>
    </Router>
  );
}

export default App;
