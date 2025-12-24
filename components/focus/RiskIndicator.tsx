'use client';

import { cn } from '@/lib/utils';
import { getRiskLevel } from '@/lib/utils';

interface RiskIndicatorProps {
  score: number;
  factors: string[];
}

export function RiskIndicator({ score, factors }: RiskIndicatorProps) {
  const riskLevel = getRiskLevel(score);

  const riskColors = {
    low: 'bg-risk-low',
    medium: 'bg-risk-medium',
    high: 'bg-risk-high',
    critical: 'bg-risk-critical',
  };

  const riskLabels = {
    low: 'Low Risk',
    medium: 'Medium Risk',
    high: 'High Risk',
    critical: 'Critical Risk',
  };

  const textColors = {
    low: 'text-risk-low',
    medium: 'text-risk-medium',
    high: 'text-risk-high',
    critical: 'text-risk-critical',
  };

  return (
    <div className="px-4 py-3 border-b border-gray-800">
      {/* Risk Bar */}
      <div className="flex items-center gap-3 mb-2">
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <span className={cn('text-sm font-medium', textColors[riskLevel])}>
              {riskLabels[riskLevel]}
            </span>
            <span className={cn('text-lg font-bold', textColors[riskLevel])}>
              {score}
            </span>
          </div>
          <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-500',
                riskColors[riskLevel],
                riskLevel === 'critical' && 'animate-pulse'
              )}
              style={{ width: `${score}%` }}
            />
          </div>
        </div>
      </div>

      {/* Risk Factors */}
      {factors.length > 0 && (
        <div className="space-y-1">
          <span className="text-xs text-gray-500">Risk factors:</span>
          <div className="flex flex-wrap gap-1.5">
            {factors.map((factor, index) => (
              <span
                key={index}
                className="inline-block px-2 py-0.5 bg-gray-800 rounded text-xs text-gray-400"
              >
                {factor}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
