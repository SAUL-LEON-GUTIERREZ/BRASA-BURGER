import React from 'react';
import { useAppStore } from '../store/useAppStore';
import { buildSafeWhatsAppHref } from '../utils/security';
import { WhatsAppBrandLogo } from './BrandLogos';

export const WhatsAppFloatingButton: React.FC = () => {
  const settings = useAppStore((s) => s.settings);
  const branches = useAppStore((s) => s.branches);
  const selectedBranchId = useAppStore((s) => s.selectedBranchId);

  const branch = branches.find((b) => b.id === selectedBranchId);
  const message = `${settings.whatsappDefaultMessage} (Sede: ${branch?.district || 'Lima'})`;
  const href = buildSafeWhatsAppHref(settings.whatsappNumber, message);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Pedir o consultar por WhatsApp"
      className="fixed bottom-16 right-4 md:bottom-6 md:right-6 z-40 inline-flex items-center gap-2 rounded-full bg-[#181818] border border-white/15 text-white px-4 py-2.5 shadow-xl hover:border-[#25D366] transition-transform hover:-translate-y-0.5"
    >
      <WhatsAppBrandLogo className="w-5 h-5 shrink-0" />
      <span className="hidden sm:inline text-xs font-bold whitespace-nowrap">
        Pedir por WhatsApp
      </span>
    </a>
  );
};
