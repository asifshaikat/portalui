'use client';

import { useAuthStore, useFleetStore } from '@/store';
import { useRouter } from 'next/navigation';

export function Header() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { getTotalCount, getCriticalCount, rows } = useFleetStore();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const totalActive = getTotalCount();
  const criticalCount = getCriticalCount();

  // Calculate average risk score
  const avgRisk = rows.length > 0
    ? Math.round(rows.reduce((sum, r) => sum + r.risk.score, 0) / rows.length)
    : 0;

  const getRiskIndicator = () => {
    if (avgRisk >= 60) return { color: 'bg-red-500', label: 'High' };
    if (avgRisk >= 40) return { color: 'bg-yellow-500', label: 'Elevated' };
    return { color: 'bg-green-500', label: 'Normal' };
  };

  const riskIndicator = getRiskIndicator();

  return (
    <header className="panel-glass border-b border-gray-800 sticky top-0 z-50">
      <div className="px-6 py-3 flex items-center justify-between">
        {/* Left: Logo & Title */}
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-semibold text-white">
            Supervisor Command Center
          </h1>
        </div>

        {/* Center: Fleet Stats */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">Active:</span>
            <span className="text-lg font-mono text-white">{totalActive}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">Critical:</span>
            <span className="text-lg font-mono text-red-400">{criticalCount}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">Avg Risk:</span>
            <div className="flex items-center gap-2">
              <span className="text-lg font-mono text-white">{avgRisk}</span>
              <span
                className={`w-2 h-2 rounded-full ${riskIndicator.color}`}
              />
              <span className="text-xs text-gray-500">{riskIndicator.label}</span>
            </div>
          </div>
        </div>

        {/* Right: User & Logout */}
        <div className="flex items-center gap-4">
          {user && (
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm text-white">{user.name}</p>
                <p className="text-xs text-gray-500 capitalize">{user.role}</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-medium">
                {user.name.charAt(0)}
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="px-3 py-1.5 text-sm text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
