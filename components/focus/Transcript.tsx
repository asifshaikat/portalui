'use client';

import { useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { formatTime, getAgentFriendlyName } from '@/lib/utils';
import type { Message, FleetRow } from '@/types';

interface TranscriptProps {
  messages: Message[];
  identity?: FleetRow['identity'];
  truth?: FleetRow['truth'];
}

function MessageBubble({
  message,
  identity,
  truth
}: {
  message: Message;
  identity?: FleetRow['identity'];
  truth?: FleetRow['truth'];
}) {
  const isUser = message.role === 'user';
  const isAssistant = message.role === 'assistant';
  const isSystem = message.role === 'system';
  const isTool = message.role === 'tool';

  const sentiment = message.metadata?.sentiment;
  const friendlyAgentName = truth?.agent_business_id ? getAgentFriendlyName(truth.agent_business_id) : 'AI';
  const userName = identity?.display_name || 'User';

  return (
    <div
      className={cn(
        'flex gap-3',
        isUser && 'flex-row-reverse'
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          'w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0',
          isUser && 'bg-blue-600 text-white',
          isAssistant && 'bg-purple-600 text-white',
          isSystem && 'bg-yellow-600 text-white',
          isTool && 'bg-gray-600 text-white'
        )}
        title={isUser ? userName : isAssistant ? friendlyAgentName : isSystem ? 'System' : 'Tool'}
      >
        {isUser && 'U'}
        {isAssistant && 'AI'}
        {isSystem && 'S'}
        {isTool && 'T'}
      </div>

      {/* Bubble */}
      <div className={cn('flex-1 max-w-[85%]', isUser && 'flex flex-col items-end')}>
        <div className="flex items-center gap-2 mb-1 px-1">
          <span className="text-[10px] uppercase text-gray-500 font-medium">
            {isUser ? userName : isAssistant ? friendlyAgentName : isSystem ? 'System' : 'Tool'}
          </span>
          <span className="text-[10px] text-gray-600">
            {formatTime(message.created_at)}
          </span>
        </div>

        <div
          className={cn(
            'rounded-lg px-3 py-2',
            isUser && 'bg-blue-900/50 text-white',
            isAssistant && 'bg-gray-800 text-white',
            isSystem && 'bg-yellow-900/30 text-yellow-200 border border-yellow-800',
            isTool && 'bg-gray-800/50 text-gray-400 font-mono text-sm'
          )}
        >
          {/* Tool name if tool message */}
          {isTool && message.metadata?.tool_name && (
            <div className="text-xs text-gray-500 mb-1">
              [{message.metadata.tool_name}]
            </div>
          )}

          <p className="whitespace-pre-wrap">{message.content}</p>

          {/* Sentiment indicator for user messages */}
          {isUser && sentiment && (
            <div className="mt-1 flex items-center gap-1">
              <span
                className={cn(
                  'w-2 h-2 rounded-full',
                  sentiment === 'positive' && 'bg-green-500',
                  sentiment === 'neutral' && 'bg-gray-500',
                  sentiment === 'negative' && 'bg-red-500'
                )}
              />
              <span className="text-xs text-gray-500">{sentiment}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function Transcript({ messages, identity, truth }: TranscriptProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.length === 0 ? (
        <div className="text-center text-gray-500 py-8">
          No messages yet
        </div>
      ) : (
        messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            identity={identity}
            truth={truth}
          />
        ))
      )}
    </div>
  );
}
