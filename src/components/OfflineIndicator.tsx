import { WifiOff } from 'lucide-react';
import React from 'react';
import { useOnlineStatus } from '../hooks/usePWAInstall';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-4 z-50 flex items-center gap-2 rounded-lg bg-[#181818] border border-[#FF651D] px-3.5 py-2 text-xs font-medium text-[#FFF4E3] shadow-lg md:bottom-4"
    >
      <WifiOff className="h-3.5 w-3.5 text-[#FF651D]" aria-hidden="true" />
      <span>Sin conexión — Mostrando catálogo guardado en caché</span>
    </div>
  );
};
