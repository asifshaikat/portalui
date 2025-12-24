'use client';

import { useState } from 'react';
import type { FleetRow } from '@/types';
import {
  getRiskReasonLabel,
  getClientChip,
  getCaseChip,
  getCaseAge,
  getRecencyLabel,
  getSlaAge,
  getActivityDisplay,
  getPrimaryCTA,
  isCritical,
} from '@/types';
import { cn } from '@/lib/utils';

interface QueueRowProps {
  row: FleetRow;
  isSelected: boolean;
  onOpenDetails: (interactionId: string) => void;
  onExpand?: (interactionId: string) => void; // Optional if legacy callers exist, but ignored
}

function getChannelIcon(channel: string): string {
  const icons: Record<string, string> = {
    voice: '📞',
    whatsapp_call: '📞',
    whatsapp_message: '💬',
    webchat: '🌐',
    sms: '📱',
    email: '📧',
  };
  return icons[channel] || '📡';
}

export function QueueRow({ row, isSelected, onOpenDetails }: QueueRowProps) {
  const [isHovered, setIsHovered] = useState(false);

  const clientChip = getClientChip(row);
  const recency = getRecencyLabel(row);
  const slaAge = getSlaAge(row);
  const activityDisplay = getActivityDisplay(row.activity);

  return (
    <div
      onClick={() => onOpenDetails(row.interaction_id)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        'grid grid-cols-[140px_1fr_200px_60px_90px_100px] gap-2 px-4 py-3 cursor-pointer transition-all border-l-4 border-b border-gray-800/50',
        // Selection State
        isSelected
          ? 'bg-blue-900/20 border-l-blue-500'
          : 'border-l-transparent hover:bg-gray-900/50',
        // Critical State (Red background hint)
        isCritical(row) && !isSelected && 'bg-red-950/5 hover:bg-red-950/10 border-l-red-500/50'
      )}
    >
      {/* 1. Action Column (Explicit Buttons) */}
      <div className="flex items-center gap-2">
        <button
          onClick={(e) => { e.stopPropagation(); onOpenDetails(row.interaction_id); }}
          className={cn(
            'px-3 py-1.5 text-xs font-bold rounded shadow-sm transition-all w-full text-center',
            isCritical(row)
              ? 'bg-red-600 hover:bg-red-500 text-white shadow-red-900/20'
              : 'bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700'
          )}
        >
          {getPrimaryCTA(row).label}
        </button>
      </div>

      {/* 2. Identity & Context (The Capsule) */}
      <div className="flex flex-col justify-center min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-white font-medium truncate text-sm">
            {row.identity.display_name || row.identity.primary_hint || 'Unknown'}
          </span>
          {/* Chips */}
          {clientChip.variant === 'new' && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30 font-semibold">NEW</span>
          )}
        </div>
        <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
          {row.case.external_ref && <span className="font-mono text-gray-400">{row.case.external_ref}</span>}
          {row.case.external_ref && <span>•</span>}
          <span className="truncate max-w-[150px]">{row.thread.topic_label || row.thread.intent_key || 'No topic'}</span>
        </div>
      </div>

      {/* 3. Reasons (The "Why") */}
      <div className="flex flex-col justify-center gap-1">
        {row.risk.reasons_top2.length > 0 ? (
          row.risk.reasons_top2.map((reason, i) => (
            <span key={i} className={cn(
              "text-xs truncate font-medium",
              reason.includes('legal') || reason.includes('policy') || reason.includes('fraud') ? "text-red-400" : "text-gray-400"
            )}>
              {getRiskReasonLabel(reason)}
            </span>
          ))
        ) : (
          <span className="text-xs text-gray-600">—</span>
        )}
      </div>

      {/* 4. Channel */}
      <div className="flex items-center justify-center">
        <span className="text-lg" title={row.channel}>{getChannelIcon(row.channel)}</span>
      </div>

      {/* 5. Time / Recency */}
      <div className="flex flex-col items-center justify-center text-xs">
        <span className="text-gray-400">{recency}</span>
        {slaAge && isCritical(row) && (
          <span className="text-red-400 font-mono text-[10px] font-bold">SLA {slaAge}</span>
        )}
      </div>

      {/* 6. Status */}
      <div className="flex items-center justify-center">
        <span className={cn('text-xs font-medium px-2 py-0.5 rounded bg-gray-900/50', activityDisplay.color)}>
          {activityDisplay.label}
        </span>
      </div>
    </div>
  );
}
