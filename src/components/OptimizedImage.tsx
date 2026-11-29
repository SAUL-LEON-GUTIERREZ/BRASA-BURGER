import { Flame } from 'lucide-react';
import React, { useState } from 'react';
import { resolveAssetUrl } from '../config/brand.config';

interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  fallbackLabel?: string;
}

export const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  priority = false,
  fallbackLabel,
}) => {
  const [hasError, setHasError] = useState(false);
  const resolved = resolveAssetUrl(src);

  if (!resolved || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#181818] via-[#261a14] to-[#181818] text-[#FFF4E3] p-4 text-center"
      >
        <Flame className="w-8 h-8 text-[#FF651D] mb-2" aria-hidden="true" />
        <span className="text-xs font-semibold tracking-wide text-[#FFF4E3]/90 line-clamp-2">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt}
      className={className}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
    />
  );
};
