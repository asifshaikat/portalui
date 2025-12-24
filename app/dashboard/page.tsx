'use client';

import { useEffect } from 'react';
import { useFleetStore, useFocusStore } from '@/store';
import { CriticalQueue } from '@/components/queue';
import { FocusPanel } from '@/components/focus/FocusPanel';

export default function DashboardPage() {
  const { loadFleet, isLoading } = useFleetStore();
  const { isPanelOpen } = useFocusStore();

  useEffect(() => {
    loadFleet();
  }, [loadFleet]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-64px)]">
        <div className="flex flex-col items-center">
          <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full mb-4" />
          <p className="text-gray-400">Loading fleet data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-[calc(100vh-64px)] overflow-hidden">
      {/* Main Queue Area - W-full by default, shrinks if you want persistent split view, 
          but for V0 overlay is often cleaner. Let's keep your split logic but ensure it handles overflow. */}
      <div className={`flex-1 transition-all duration-300 ease-in-out ${isPanelOpen ? 'mr-[520px]' : ''}`}>
        <CriticalQueue />
      </div>

      {/* Focus Panel - Fixed Right */}
      <FocusPanel />
    </div>
  );
}
