import React from 'react';
import { Loader2 } from 'lucide-react';

export function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-[100] flex min-h-screen flex-col items-center justify-center gap-6 bg-white" role="status" aria-label="Chargement de SAY AUTO SERVICE">
      <img
        src="/images/logo/logo.png"
        alt="SAY AUTO SERVICE"
        className="h-28 w-56 object-contain sm:h-36 sm:w-72"
      />
      <Loader2 className="h-7 w-7 animate-spin text-primary-700" aria-hidden="true" />
      <span className="text-sm font-medium tracking-wide text-dark-500">Chargement…</span>
    </div>
  );
}
