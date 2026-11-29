import React from 'react';

interface LogoProps {
  className?: string;
}

/**
 * Emblema oficial geométrico de BRASA BURGER: parrilla de hierro, doble llama y escudo carbón.
 */
export const BrasaEmblem: React.FC<LogoProps> = ({ className = 'w-8 h-8' }) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="2" y="2" width="44" height="44" rx="11" fill="#181818" stroke="#FF651D" strokeWidth="2.2" />
    {/* Outer Flame Crest */}
    <path
      d="M24.6 8.5C24.6 8.5 31.8 14.2 31.8 20.6C31.8 24.4 29.4 27.6 25.9 28.8C27.2 26.8 27.2 24.1 25.4 22.1C25.4 22.1 24.8 25.2 22.4 26.7C20.9 27.6 19.3 26.2 19.3 24.1C19.3 20.9 22.3 18.2 22.3 18.2C18.4 19.4 16.2 22.6 16.2 25.9C16.2 30.3 19.8 33.8 24.2 33.8C29.4 33.8 33.5 29.7 33.5 24.2C33.5 16.7 28.1 10.6 24.6 8.5Z"
      fill="#FF651D"
    />
    {/* Inner Ember Core */}
    <path
      d="M24.2 20.5C24.2 20.5 27.1 23.1 27.1 25.9C27.1 27.7 25.7 29.1 23.9 29.1C22.1 29.1 20.8 27.7 20.8 25.9C20.8 23.8 22.5 22 24.2 20.5Z"
      fill="#FFF4E3"
    />
    {/* Precision Grill Grates */}
    <rect x="11" y="36.2" width="26" height="2.4" rx="1.2" fill="#FFF4E3" />
    <rect x="14" y="40" width="20" height="2" rx="1" fill="#B91C1C" />
  </svg>
);

export const BrasaWordmark: React.FC<{
  subtitle?: string;
  compact?: boolean;
  darkText?: boolean;
}> = ({ subtitle = 'PARRILLA AL CARBÓN', compact = false, darkText = false }) => (
  <span className="inline-flex items-center gap-2.5 shrink-0 select-none">
    <BrasaEmblem className={compact ? 'w-8 h-8' : 'w-9 h-9'} />
    <span className="flex flex-col leading-none">
      <span
        className={`font-display font-extrabold tracking-tight ${
          compact ? 'text-base' : 'text-lg'
        } ${darkText ? 'text-[#181818]' : 'text-white'}`}
      >
        BRASA <span className="text-[#FF651D]">BURGER</span>
      </span>
      {!compact && (
        <span
          className={`text-[9px] font-bold tracking-[0.22em] mt-0.5 ${
            darkText ? 'text-neutral-500' : 'text-[#FFF4E3]/65'
          }`}
        >
          {subtitle}
        </span>
      )}
    </span>
  </span>
);

/**
 * Logo geométrico de HONKO Software.
 */
export const HonkoSoftwareLogo: React.FC<LogoProps> = ({ className = 'h-5' }) => (
  <span className={`inline-flex items-center gap-1.5 ${className}`}>
    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" fill="#FF651D" />
      <path d="M7.5 6.5V17.5M16.5 6.5V17.5M7.5 12H16.5" stroke="#181818" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
    <span className="font-mono text-xs font-bold tracking-wide text-white">HONKO Software</span>
  </span>
);

/**
 * Logo Yape (Perú): escudo morado oficial #742384 + tipografía Yape + chispa turquesa.
 */
export const YapeBrandLogo: React.FC<LogoProps> = ({ className = 'h-7' }) => (
  <svg viewBox="0 0 96 34" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Yape">
    <rect width="96" height="34" rx="8" fill="#742384" />
    {/* Spark / Wave icon */}
    <circle cx="17" cy="17" r="8.5" fill="#00D2B8" />
    <path d="M13.5 13L17 17.8L20.5 13M17 17.8V21.5" stroke="#742384" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    {/* Wordmark */}
    <text
      x="31"
      y="22"
      fill="#FFFFFF"
      fontFamily="system-ui, -apple-system, sans-serif"
      fontWeight="800"
      fontSize="14.5"
      letterSpacing="-0.4"
    >
      Yape
    </text>
  </svg>
);

/**
 * Logo Plin (Perú): insignia turquesa-violeta + logotipo Plin.
 */
export const PlinBrandLogo: React.FC<LogoProps> = ({ className = 'h-7' }) => (
  <svg viewBox="0 0 96 34" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Plin">
    <rect width="96" height="34" rx="8" fill="#0D253F" />
    <circle cx="17.5" cy="17" r="8.5" fill="#00D4B6" />
    <path d="M14.5 21V13.5H18.2C19.8 13.5 20.8 14.4 20.8 15.8C20.8 17.2 19.8 18.1 18.2 18.1H14.5" stroke="#0D253F" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    <text
      x="32"
      y="22"
      fill="#FFFFFF"
      fontFamily="system-ui, -apple-system, sans-serif"
      fontWeight="800"
      fontSize="14.5"
      letterSpacing="-0.3"
    >
      Plin
    </text>
  </svg>
);

/**
 * Logo Visa auténtico vectorial.
 */
export const VisaBrandLogo: React.FC<LogoProps> = ({ className = 'h-6' }) => (
  <svg viewBox="0 0 68 24" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Visa">
    <rect width="68" height="24" rx="5" fill="#FFFFFF" stroke="#E5E7EB" />
    <path d="M9 6.5H17L12.5 8.5L9 6.5Z" fill="#F7B600" />
    <text
      x="13"
      y="16.5"
      fill="#1A1F71"
      fontFamily="system-ui, -apple-system, sans-serif"
      fontWeight="900"
      fontStyle="italic"
      fontSize="12.5"
      letterSpacing="0.6"
    >
      VISA
    </text>
  </svg>
);

/**
 * Logo Mastercard auténtico vectorial.
 */
export const MastercardBrandLogo: React.FC<LogoProps> = ({ className = 'h-6' }) => (
  <svg viewBox="0 0 68 24" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Mastercard">
    <rect width="68" height="24" rx="5" fill="#181818" />
    <circle cx="28" cy="12" r="7" fill="#EB001B" />
    <circle cx="39" cy="12" r="7" fill="#F79E1B" fillOpacity="0.92" />
  </svg>
);

/**
 * Logo Soles en efectivo peruano.
 */
export const CashSolLogo: React.FC<LogoProps> = ({ className = 'h-7' }) => (
  <svg viewBox="0 0 96 34" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Efectivo Soles">
    <rect width="96" height="34" rx="8" fill="#14532D" />
    <rect x="6" y="6" width="22" height="22" rx="5" fill="#22C55E" fillOpacity="0.22" stroke="#4ADE80" strokeWidth="1.2" />
    <text x="10.5" y="21" fill="#DCFCE7" fontFamily="monospace" fontWeight="800" fontSize="11">
      S/
    </text>
    <text
      x="34"
      y="21.5"
      fill="#FFFFFF"
      fontFamily="system-ui, -apple-system, sans-serif"
      fontWeight="700"
      fontSize="12"
    >
      Efectivo
    </text>
  </svg>
);

/**
 * Logo oficial WhatsApp vectorial.
 */
export const WhatsAppBrandLogo: React.FC<LogoProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 32 32" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path
      d="M16 3C8.82 3 3 8.82 3 16C3 18.42 3.66 20.68 4.82 22.62L3.2 28.5L9.24 26.92C11.12 27.95 13.48 28.5 16 28.5C23.18 28.5 29 22.68 29 15.5C29 8.82 23.18 3 16 3Z"
      fill="#25D366"
    />
    <path
      d="M22.35 19.38C22.02 19.21 20.4 18.42 20.1 18.31C19.8 18.2 19.58 18.14 19.36 18.47C19.14 18.8 18.51 19.54 18.32 19.76C18.13 19.98 17.93 20.01 17.61 19.84C17.28 19.67 16.23 19.33 14.98 18.21C14.01 17.34 13.35 16.27 13.16 15.94C12.97 15.61 13.14 15.43 13.31 15.27C13.46 15.12 13.64 14.88 13.81 14.69C13.97 14.5 14.03 14.36 14.14 14.14C14.25 13.92 14.19 13.73 14.11 13.56C14.03 13.39 13.37 11.77 13.09 11.11C12.82 10.47 12.55 10.56 12.35 10.55H11.72C11.5 10.55 11.14 10.63 10.84 10.96C10.54 11.29 9.69 12.09 9.69 13.71C9.69 15.33 10.87 16.9 11.04 17.12C11.2 17.34 13.36 20.66 16.65 22.08C17.44 22.42 18.05 22.62 18.53 22.77C19.32 23.02 20.04 22.99 20.6 22.9C21.23 22.81 22.55 22.1 22.82 21.33C23.09 20.56 23.09 19.9 23.01 19.76C22.93 19.62 22.68 19.54 22.35 19.38Z"
      fill="#FFFFFF"
    />
  </svg>
);

/**
 * Pin oficial Google Maps multicolor.
 */
export const GoogleMapsPinLogo: React.FC<LogoProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13 15.87 2 12 2Z" fill="#EA4335" />
    <path d="M12 2C8.13 2 5 5.13 5 9C5 10.35 5.38 11.66 6.07 12.82L12 6.89V2Z" fill="#4285F4" />
    <path d="M6.07 12.82C7.42 15.1 9.86 18.2 12 22V12.5L6.07 12.82Z" fill="#FBBC04" />
    <path d="M12 12.5V22C14.14 18.2 16.58 15.1 17.93 12.82L12 12.5Z" fill="#34A853" />
    <circle cx="12" cy="9" r="3" fill="#FFFFFF" />
  </svg>
);
