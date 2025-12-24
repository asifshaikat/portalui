'use client';

import { cn } from '@/lib/utils';

interface AmbientLayerProps {
  children: React.ReactNode;
}

export function AmbientLayer({ children }: AmbientLayerProps) {
  return (
    <div className="min-h-screen bg-gray-950">
      {/* Subtle gradient overlay for depth */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-b from-gray-900/50 via-transparent to-black/30" />
      </div>

      {/* Content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
