'use client';

import { useFleetStore, useFocusStore } from '@/store';
import { QueueRow } from './QueueRow';
import { cn } from '@/lib/utils';

export function CriticalQueue() {
  const { activeTab, setActiveTab, getCriticalRows, getAllRows, getCriticalCount, getTotalCount } = useFleetStore();
  const { openFocus, focusedInteractionId } = useFocusStore(); // Use focusedInteractionId to highlight

  const displayRows = activeTab === 'critical' ? getCriticalRows() : getAllRows();
  const criticalCount = getCriticalCount();
  const totalCount = getTotalCount();

  const handleRowClick = (interactionId: string) => {
    openFocus(interactionId);
  };

  return (
    <div className="flex flex-col h-full bg-gray-950">
      {/* Tabs Header - Kept As Is */}
      <div className="flex items-center gap-1 px-4 py-3 border-b border-gray-800 bg-gray-900/50 backdrop-blur">
        <button
          onClick={() => setActiveTab('critical')}
          className={cn(
            'px-4 py-2 text-sm font-medium rounded-lg transition-colors flex items-center gap-2',
            activeTab === 'critical'
              ? 'bg-red-950/50 text-red-400 border border-red-900/50'
              : 'text-gray-400 hover:text-white hover:bg-gray-800'
          )}
        >
          Critical Queue
          {criticalCount > 0 && (
            <span className="px-2 py-0.5 text-xs bg-red-600 text-white rounded-full font-bold shadow-sm shadow-red-900/50">
              {criticalCount}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('all')}
          className={cn(
            'px-4 py-2 text-sm font-medium rounded-lg transition-colors flex items-center gap-2',
            activeTab === 'all'
              ? 'bg-gray-800 text-white'
              : 'text-gray-400 hover:text-white hover:bg-gray-800'
          )}
        >
          All Active
          <span className="px-2 py-0.5 text-xs bg-gray-800 text-gray-400 rounded-full font-bold">
            {totalCount}
          </span>
        </button>
      </div>

      {/* Table Header - Aligned with QueueRow Grid */}
      <div className="grid grid-cols-[140px_1fr_200px_60px_90px_100px] gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-gray-500 border-b border-gray-800 bg-gray-900/30">
        <div>Action</div>
        <div>Identity & Context</div>
        <div>Risk Factors</div>
        <div className="text-center">Channel</div>
        <div className="text-center">Time</div>
        <div className="text-center">Status</div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {displayRows.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <div className="w-12 h-12 rounded-full bg-gray-900 flex items-center justify-center mb-3">
              <span className="text-xl">✓</span>
            </div>
            <p>No critical items requiring attention.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-800/50">
            {displayRows.map((row) => (
              <QueueRow
                key={row.interaction_id}
                row={row}
                isSelected={focusedInteractionId === row.interaction_id}
                onOpenDetails={() => handleRowClick(row.interaction_id)}
              // Removed onExpand prop
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
