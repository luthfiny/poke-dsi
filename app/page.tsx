import { FC } from 'react';
import { AppShell } from '@/components/AppShell';
import { MetaProvider } from '@/lib/meta-context';

export default function Page() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 font-sans">
      <MetaProvider>
        <AppShell />
      </MetaProvider>
    </main>
  );
}
