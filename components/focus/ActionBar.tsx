'use client';

import { useState } from 'react';
import { useFocusStore } from '@/store';
import { cn } from '@/lib/utils';

type TimingStrategy = 'immediate' | 'next_turn' | 'end_of_turn';

export function ActionBar() {
  const { focusModel, listen, whisper, takeover } = useFocusStore();
  const quickActions = focusModel?.quick_actions || [];
  const [isListening, setIsListening] = useState(false);
  const [showWhisperModal, setShowWhisperModal] = useState(false);
  const [whisperText, setWhisperText] = useState('');
  const [whisperTiming, setWhisperTiming] = useState<TimingStrategy>('immediate');
  const [isProcessing, setIsProcessing] = useState(false);

  const isHumanTakeover = focusModel?.interaction.status === 'human_takeover';

  const handleListen = async () => {
    if (isListening) {
      setIsListening(false);
      return;
    }

    setIsProcessing(true);
    const result = await listen();
    setIsProcessing(false);

    if (result) {
      setIsListening(true);
      console.log('Listening on SIP endpoint:', result.sip_endpoint);
    }
  };

  const handleWhisperSubmit = async () => {
    if (!whisperText.trim()) return;

    setIsProcessing(true);
    const success = await whisper(whisperText, whisperTiming);
    setIsProcessing(false);

    if (success) {
      setWhisperText('');
      setShowWhisperModal(false);
    }
  };

  const handleTakeover = async () => {
    if (!confirm('Are you sure you want to take over this conversation?')) {
      return;
    }

    setIsProcessing(true);
    await takeover();
    setIsProcessing(false);
  };

  const handleQuickAction = (directive: string) => {
    setWhisperText(directive);
    setShowWhisperModal(true);
  };

  return (
    <>
      {/* Action Buttons */}
      <div className="px-4 py-3 border-t border-gray-800 bg-gray-900/50">
        {/* Quick Actions */}
        {!isHumanTakeover && quickActions.length > 0 && (
          <div className="mb-3">
            <span className="text-xs text-gray-500 mb-2 block">Quick Actions</span>
            <div className="flex flex-wrap gap-2">
              {quickActions.map((action) => (
                <button
                  key={action.id}
                  onClick={() => handleQuickAction(action.directive_text)}
                  className="px-2 py-1 text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 rounded transition-colors"
                  title={action.directive_text}
                >
                  {action.hotkey && (
                    <kbd className="mr-1 px-1 py-0.5 bg-gray-700 rounded text-gray-400">
                      {action.hotkey}
                    </kbd>
                  )}
                  {action.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Main Action Buttons */}
        <div className="flex gap-2">
          {/* Listen */}
          <button
            onClick={handleListen}
            disabled={isProcessing || isHumanTakeover}
            className={cn(
              'flex-1 px-4 py-2 rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2',
              isListening
                ? 'bg-green-600 hover:bg-green-700 text-white'
                : 'bg-gray-800 hover:bg-gray-700 text-gray-300',
              (isProcessing || isHumanTakeover) && 'opacity-50 cursor-not-allowed'
            )}
          >
            {isListening ? (
              <>
                <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
                Listening
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15.536a5 5 0 001.414 1.414m2.828-9.9a9 9 0 0112.728 0" />
                </svg>
                Listen
              </>
            )}
          </button>

          {/* Whisper */}
          <button
            onClick={() => setShowWhisperModal(true)}
            disabled={isProcessing || isHumanTakeover}
            className={cn(
              'flex-1 px-4 py-2 rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2',
              'bg-yellow-600 hover:bg-yellow-700 text-white',
              (isProcessing || isHumanTakeover) && 'opacity-50 cursor-not-allowed'
            )}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
            Whisper
          </button>

          {/* Takeover */}
          <button
            onClick={handleTakeover}
            disabled={isProcessing || isHumanTakeover}
            className={cn(
              'flex-1 px-4 py-2 rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2',
              'bg-red-600 hover:bg-red-700 text-white',
              (isProcessing || isHumanTakeover) && 'opacity-50 cursor-not-allowed'
            )}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
            {isHumanTakeover ? 'Taken Over' : 'Takeover'}
          </button>
        </div>

        {isHumanTakeover && (
          <p className="text-xs text-blue-400 text-center mt-2">
            You are now in control of this conversation
          </p>
        )}
      </div>

      {/* Whisper Modal */}
      {showWhisperModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="panel-glass rounded-xl p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-white mb-4">
              Whisper Directive
            </h3>

            <textarea
              value={whisperText}
              onChange={(e) => setWhisperText(e.target.value)}
              placeholder="Enter directive for the AI..."
              className="w-full h-32 px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 resize-none focus:outline-none focus:ring-2 focus:ring-yellow-500"
              autoFocus
            />

            {/* Timing Strategy */}
            <div className="mt-4">
              <label className="text-sm text-gray-400 mb-2 block">
                When to inject:
              </label>
              <div className="flex gap-2">
                {(['immediate', 'next_turn', 'end_of_turn'] as TimingStrategy[]).map((timing) => (
                  <button
                    key={timing}
                    onClick={() => setWhisperTiming(timing)}
                    className={cn(
                      'px-3 py-1.5 rounded text-sm transition-colors',
                      whisperTiming === timing
                        ? 'bg-yellow-600 text-white'
                        : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                    )}
                  >
                    {timing === 'immediate' && 'Immediate'}
                    {timing === 'next_turn' && 'Next Turn'}
                    {timing === 'end_of_turn' && 'End of Turn'}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowWhisperModal(false)}
                className="flex-1 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleWhisperSubmit}
                disabled={!whisperText.trim() || isProcessing}
                className={cn(
                  'flex-1 px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg transition-colors',
                  (!whisperText.trim() || isProcessing) && 'opacity-50 cursor-not-allowed'
                )}
              >
                {isProcessing ? 'Sending...' : 'Send Whisper'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
