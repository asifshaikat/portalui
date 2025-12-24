'use client';

import type { FocusModel } from '@/types';
import { formatDuration, getChannelIcon, getChannelLabel } from '@/lib/utils';

interface TruthStripProps {
  focusModel: FocusModel;
}

export function TruthStrip({ focusModel }: TruthStripProps) {
  const { interaction, contact, thread, case: caseData, agent_run } = focusModel;

  const langfuseUrl = agent_run?.langfuse_trace_id
    ? `http://127.0.0.1:4100/trace/${agent_run.langfuse_trace_id}`
    : null;

  return (
    <div className="px-4 py-3 border-b border-gray-800 bg-gray-900/50">
      {/* Top row: Contact & Channel */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{getChannelIcon(interaction.channel)}</span>
          <div>
            <p className="text-white font-medium">
              {contact?.name || contact?.phone || 'Unknown Caller'}
            </p>
            <p className="text-xs text-gray-500">
              {getChannelLabel(interaction.channel)} &middot;{' '}
              {formatDuration(interaction.duration_ms || 0)}
            </p>
          </div>
        </div>
        <div className="text-right">
          <span
            className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
              interaction.status === 'active'
                ? 'bg-green-900/50 text-green-400'
                : interaction.status === 'human_takeover'
                ? 'bg-blue-900/50 text-blue-400'
                : 'bg-gray-800 text-gray-400'
            }`}
          >
            {interaction.status}
          </span>
        </div>
      </div>

      {/* IDs Grid */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="bg-gray-800/50 rounded px-2 py-1">
          <span className="text-gray-500">Interaction:</span>
          <code className="text-gray-300 ml-1 font-mono">
            {interaction.id.slice(0, 8)}...
          </code>
        </div>

        {thread && (
          <div className="bg-gray-800/50 rounded px-2 py-1">
            <span className="text-gray-500">Thread:</span>
            <code className="text-gray-300 ml-1 font-mono">
              {thread.id.slice(0, 8)}...
            </code>
          </div>
        )}

        {caseData && (
          <div className="bg-gray-800/50 rounded px-2 py-1">
            <span className="text-gray-500">Case:</span>
            <code className="text-gray-300 ml-1 font-mono">
              {caseData.external_ref || caseData.id.slice(0, 8)}...
            </code>
          </div>
        )}

        {agent_run && (
          <div className="bg-gray-800/50 rounded px-2 py-1">
            <span className="text-gray-500">Model:</span>
            <span className="text-gray-300 ml-1">{agent_run.model_name}</span>
          </div>
        )}
      </div>

      {/* Langfuse Link */}
      {langfuseUrl && (
        <div className="mt-2">
          <a
            href={langfuseUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors"
          >
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            Open in Langfuse
          </a>
        </div>
      )}

      {/* Case Context */}
      {caseData && (
        <div className="mt-3 p-2 bg-gray-800/30 rounded">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-gray-500 uppercase">{caseData.case_type}</span>
            <span className={`text-xs px-1.5 py-0.5 rounded ${
              caseData.priority === 'critical' ? 'bg-red-900/50 text-red-400' :
              caseData.priority === 'high' ? 'bg-orange-900/50 text-orange-400' :
              'bg-gray-800 text-gray-400'
            }`}>
              {caseData.priority}
            </span>
          </div>
          {caseData.subject && (
            <p className="text-sm text-white">{caseData.subject}</p>
          )}
          {caseData.rolling_summary && (
            <p className="text-xs text-gray-400 mt-1 line-clamp-2">
              {caseData.rolling_summary}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
