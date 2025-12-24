'use client';

import { AuthGuard } from '@/components/AuthGuard';
import { AmbientLayer } from '@/components/ui/AmbientLayer';
import { Header } from '@/components/ui/Header';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <AmbientLayer>
        <div className="flex flex-col min-h-screen">
          <Header />
          <main className="flex-1 relative">{children}</main>
        </div>
      </AmbientLayer>
    </AuthGuard>
  );
}
