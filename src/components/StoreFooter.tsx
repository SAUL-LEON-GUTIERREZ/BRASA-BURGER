import { ChefHat, ShieldCheck } from 'lucide-react';
import React from 'react';
import { Link } from 'react-router-dom';
import { REPOSITORY_INFO } from '../config/brand.config';
import { useAppStore } from '../store/useAppStore';
import {
  BrasaWordmark,
  CashSolLogo,
  HonkoSoftwareLogo,
  MastercardBrandLogo,
  PlinBrandLogo,
  VisaBrandLogo,
  YapeBrandLogo,
} from './BrandLogos';
import { PWAInstallButton } from './PWAInstallButton';

export const StoreFooter: React.FC = () => {
  const settings = useAppStore((s) => s.settings);

  return (
    <footer className="bg-[#181818] text-[#FFF4E3] pt-14 pb-24 md:pb-12 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-10 border-b border-white/10">
          <div className="space-y-4">
            <BrasaWordmark />
            <p className="text-sm text-[#FFF4E3]/75 leading-relaxed">
              Hamburguesas artesanales a la parrilla de carbón, insumos peruanos seleccionados y experiencia digital diseñada por{' '}
              <span className="inline-block align-middle">
                <HonkoSoftwareLogo />
              </span>
              .
            </p>
            <div className="pt-1">
              <PWAInstallButton variant="footer" />
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white mb-3">Carta & Pedidos</h3>
            <ul className="space-y-2 text-sm text-[#FFF4E3]/75">
              <li>
                <Link to="/menu" className="hover:text-[#FF651D] transition-colors">
                  Ver toda la carta (34 productos)
                </Link>
              </li>
              <li>
                <Link to="/menu?cat=promociones" className="hover:text-[#FF651D] transition-colors">
                  Promociones exclusivas
                </Link>
              </li>
              <li>
                <Link to="/menu?cat=familiares" className="hover:text-[#FF651D] transition-colors">
                  Combos Familiares
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-[#FF651D] transition-colors">
                  Finalizar compra
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white mb-3">Operación & Demo</h3>
            <ul className="space-y-2 text-sm text-[#FFF4E3]/75">
              <li>
                <Link to="/admin" className="inline-flex items-center gap-1.5 hover:text-[#FF651D] transition-colors">
                  <ShieldCheck className="w-4 h-4 text-[#FF651D]" aria-hidden="true" />
                  Panel Administrativo (Demo)
                </Link>
              </li>
              <li>
                <Link to="/kds" className="inline-flex items-center gap-1.5 hover:text-[#FF651D] transition-colors">
                  <ChefHat className="w-4 h-4 text-[#FF651D]" aria-hidden="true" />
                  Pantalla de Cocina (KDS)
                </Link>
              </li>
              <li>
                <a
                  href={REPOSITORY_INFO.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FF651D] transition-colors"
                >
                  Repositorio GitHub (MIT)
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white">Medios de pago aceptados (Demo)</h3>
            <div className="flex flex-wrap items-center gap-2">
              <YapeBrandLogo className="h-7" />
              <PlinBrandLogo className="h-7" />
              <VisaBrandLogo className="h-6" />
              <MastercardBrandLogo className="h-6" />
              <CashSolLogo className="h-7" />
            </div>
            <p className="text-xs text-[#FFF4E3]/65 leading-relaxed">
              Plataforma demostrativa pública. No procesa pagos reales. Mapas integrados con Google Maps Platform sujetos a sus{' '}
              <a
                href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-white"
              >
                términos de uso
              </a>
              .
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FFF4E3]/60">
          <p>
            © {new Date().getFullYear()} {settings.brandName} · Desarrollado por {settings.developerName}. Licencia MIT.
          </p>
          <p>Moneda: Soles Peruanos (PEN S/) · IGV 18% incluido</p>
        </div>
      </div>
    </footer>
  );
};
