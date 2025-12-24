'use client';

import { useFocusStore } from '@/store';
import { Transcript } from './Transcript';
import { ActionBar } from './ActionBar';
import { cn } from '@/lib/utils';
import {
  getRiskReasonLabel,
  getClientChip,
  getCaseChip,
  getCaseAge,
  getActivityDisplay,
  getPrimaryCTA,
  isCritical,
} from '@/types';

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

export function FocusPanel() {
  const { focusModel, isLoading, error, closeFocus, activeTab, setActiveTab } = useFocusStore();

  return (
    <div className="fixed right-0 top-16 bottom-0 w-[520px] z-40 animate-slide-in">
      <div className="h-full panel-glass border-l border-gray-800 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
          <h2 className="text-lg font-semibold text-white">Details</h2>
          <button
            onClick={closeFocus}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors text-gray-400 hover:text-white"
            aria-label="Close panel"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="flex flex-col items-center">
              <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full mb-4" />
              <p className="text-gray-400">Loading interaction...</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <p className="text-red-400 mb-2">{error}</p>
              <button
                onClick={closeFocus}
                className="text-sm text-gray-400 hover:text-white"
              >
                Close
              </button>
            </div>
          </div>
        ) : focusModel ? (
          <>
            {/* Context Header */}
            <div className="px-4 py-3 border-b border-gray-800 bg-gray-900/50">
              {/* Row 1: Who + State */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{getChannelIcon(focusModel.row.channel)}</span>
                  <span className="text-white font-medium">
                    {focusModel.row.identity.display_name || focusModel.row.identity.primary_hint || 'Unknown'}
                  </span>

                  {/* Client chip */}
                  {(() => {
                    const clientChip = getClientChip(focusModel.row);
                    return (
                      <span
                        className={cn(
                          'px-1.5 py-0.5 text-[10px] rounded uppercase',
                          clientChip.variant === 'new'
                            ? 'bg-blue-900/50 text-blue-400'
                            : 'bg-gray-800 text-gray-400'
                        )}
                      >
                        {clientChip.label}
                      </span>
                    );
                  })()}

                  {/* Case chip */}
                  {(() => {
                    const caseChip = getCaseChip(focusModel.row);
                    if (caseChip.variant === 'none') return null;
                    return (
                      <span
                        className={cn(
                          'px-1.5 py-0.5 text-[10px] rounded uppercase',
                          caseChip.variant === 'new' && 'bg-green-900/50 text-green-400',
                          caseChip.variant === 'open' && 'bg-gray-800 text-gray-400',
                          caseChip.variant === 'reopen' && 'bg-orange-900/50 text-orange-400'
                        )}
                      >
                        {caseChip.label}
                      </span>
                    );
                  })()}

                  {/* Case age */}
                  {(() => {
                    const caseAge = getCaseAge(focusModel.row);
                    if (!caseAge) return null;
                    return <span className="text-[10px] text-gray-500">{caseAge}</span>;
                  })()}
                </div>

                {/* Activity state */}
                {(() => {
                  const activity = getActivityDisplay(focusModel.row.activity);
                  return (
                    <span className={cn('px-2 py-1 text-xs rounded bg-gray-800', activity.color)}>
                      {activity.label}
                    </span>
                  );
                })()}
              </div>

              {/* Row 2: Action + Topic */}
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  {/* Primary CTA indicator */}
                  {(() => {
                    const cta = getPrimaryCTA(focusModel.row);
                    const critical = isCritical(focusModel.row);
                    return (
                      <span
                        className={cn(
                          'px-2 py-1 text-xs font-medium rounded',
                          critical
                            ? 'bg-red-900/50 text-red-400'
                            : 'bg-gray-800 text-gray-400'
                        )}
                      >
                        {critical ? 'Critical' : 'Normal'}
                      </span>
                    );
                  })()}

                  {/* Trend */}
                  <span
                    className={cn(
                      'text-sm',
                      focusModel.row.risk.trend === 'rising' && 'text-red-400',
                      focusModel.row.risk.trend === 'falling' && 'text-green-400',
                      focusModel.row.risk.trend === 'stable' && 'text-gray-500'
                    )}
                  >
                    {focusModel.row.risk.trend === 'rising' && '↑ Rising'}
                    {focusModel.row.risk.trend === 'falling' && '↓ Falling'}
                    {focusModel.row.risk.trend === 'stable' && '→ Stable'}
                  </span>

                  {/* Topic */}
                  <span className="text-gray-400">
                    {focusModel.row.thread.topic_label || focusModel.row.thread.intent_key || 'No topic'}
                  </span>
                </div>

                {/* Case ref */}
                {focusModel.row.case.external_ref && (
                  <span className="text-xs text-gray-500">{focusModel.row.case.external_ref}</span>
                )}
              </div>

              {/* Risk Reasons */}
              {focusModel.row.risk.reasons_top2.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {focusModel.row.risk.reasons_top2.map((reason, i) => (
                    <span
                      key={i}
                      className={cn(
                        'px-2 py-0.5 text-xs rounded',
                        reason.startsWith('policy.') || reason.startsWith('legal.') || reason.startsWith('fraud.')
                          ? 'bg-red-900/50 text-red-400'
                          : 'bg-gray-800 text-gray-400'
                      )}
                    >
                      {getRiskReasonLabel(reason)}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-1 px-4 py-2 border-b border-gray-800">
              <button
                onClick={() => setActiveTab('recent')}
                className={cn(
                  'px-3 py-1.5 text-sm font-medium rounded-lg transition-colors',
                  activeTab === 'recent'
                    ? 'bg-blue-900/50 text-blue-400'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                )}
              >
                Last 90s
              </button>
              <button
                onClick={() => setActiveTab('full')}
                className={cn(
                  'px-3 py-1.5 text-sm font-medium rounded-lg transition-colors',
                  activeTab === 'full'
                    ? 'bg-gray-700 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                )}
              >
                Full History
                <span className="ml-1 text-xs text-gray-500">
                  ({focusModel.messages_full.length})
                </span>
              </button>
              {focusModel.case_summary && (
                <button
                  onClick={() => setActiveTab('case')}
                  className={cn(
                    'px-3 py-1.5 text-sm font-medium rounded-lg transition-colors',
                    activeTab === 'case'
                      ? 'bg-gray-700 text-white'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800'
                  )}
                >
                  Case
                </button>
              )}
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-hidden flex flex-col">
              {activeTab === 'recent' && (
                <Transcript
                  messages={focusModel.messages_last_90s}
                  identity={focusModel.row.identity}
                  truth={focusModel.row.truth}
                />
              )}
              {activeTab === 'full' && (
                <Transcript
                  messages={focusModel.messages_full}
                  identity={focusModel.row.identity}
                  truth={focusModel.row.truth}
                />
              )}
              {activeTab === 'case' && focusModel.case_summary && (
                <div className="flex-1 overflow-y-auto p-4">
                  <h3 className="text-lg font-semibold text-white mb-2">
                    {focusModel.case_summary.subject}
                  </h3>
                  <p className="text-gray-300 mb-4">{focusModel.case_summary.rolling_summary}</p>
                  {Object.keys(focusModel.case_summary.key_facts).length > 0 && (
                    <div className="bg-gray-800/50 rounded-lg p-3">
                      <h4 className="text-sm font-medium text-gray-400 mb-2">Key Facts</h4>
                      <dl className="space-y-1">
                        {Object.entries(focusModel.case_summary.key_facts).map(([key, value]) => (
                          <div key={key} className="flex items-center gap-2 text-sm">
                            <dt className="text-gray-500">{key}:</dt>
                            <dd className="text-white">{String(value)}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Action Bar */}
            <ActionBar />
          </>
        ) : null}
      </div>
    </div>
  );
}
