import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMap,
} from '@vis.gl/react-google-maps';
import { Clock, MapPin, Navigation } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import type { Branch } from '../types/domain';
import { formatPEN } from '../utils/format';
import { GoogleMapsPinLogo } from './BrandLogos';

const GOOGLE_MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || '';

const LIMA_DEFAULT_CENTER = { lat: -12.1219, lng: -77.0297 };

function getSafeBranchCoords(branch?: Partial<Branch>): { lat: number; lng: number } {
  const lat = Number(branch?.lat);
  const lng = Number(branch?.lng);
  return {
    lat: Number.isFinite(lat) ? lat : LIMA_DEFAULT_CENTER.lat,
    lng: Number.isFinite(lng) ? lng : LIMA_DEFAULT_CENTER.lng,
  };
}

interface BranchMarkerProps {
  branch: Branch;
  isSelected: boolean;
  onSelect: (branch: Branch) => void;
}

const BranchMarker: React.FC<BranchMarkerProps> = ({ branch, isSelected, onSelect }) => {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(false);
  const coords = getSafeBranchCoords(branch);

  const handleClick = () => {
    setInfoOpen(true);
    onSelect(branch);
  };

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={coords}
        title={branch.name}
        onClick={handleClick}
      >
        <Pin
          background={isSelected ? '#FF651D' : '#181818'}
          borderColor={isSelected ? '#FFFFFF' : '#FF651D'}
          glyphColor="#FFFFFF"
          scale={isSelected ? 1.2 : 1.0}
        />
      </AdvancedMarker>

      {infoOpen && marker && (
        <InfoWindow anchor={marker} maxWidth={260} onCloseClick={() => setInfoOpen(false)}>
          <div className="p-1 text-[#181818] space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wide text-[#FF651D]">
              {branch.district} · {branch.estimatedMinutes} min
            </p>
            <h4 className="text-sm font-extrabold leading-snug">{branch.name}</h4>
            <p className="text-xs text-neutral-600">{branch.address}</p>
            <p className="text-[11px] text-neutral-500 flex items-center gap-1">
              <Clock className="w-3 h-3" aria-hidden="true" />
              {branch.hours}
            </p>
            <p className="text-[11px] font-mono font-semibold text-[#181818]">
              Envío base: {formatPEN(branch.deliveryFee)}
            </p>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

const MapCameraSync: React.FC<{ selectedBranch: Branch }> = ({ selectedBranch }) => {
  const map = useMap();

  useEffect(() => {
    if (!map) return;
    map.panTo(getSafeBranchCoords(selectedBranch));
  }, [map, selectedBranch]);

  return null;
};

interface LimaBranchesMapProps {
  branches: Branch[];
  selectedBranch: Branch;
  onSelectBranch: (branchId: string) => void;
  heightClassName?: string;
}

export const LimaBranchesMap: React.FC<LimaBranchesMapProps> = ({
  branches,
  selectedBranch,
  onSelectBranch,
  heightClassName = 'h-[380px] sm:h-[440px]',
}) => {
  const [mapQuotaError, setMapQuotaError] = useState(false);

  useEffect(() => {
    const onQuota = () => setMapQuotaError(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  const selectedCoords = getSafeBranchCoords(selectedBranch);

  if (!GOOGLE_MAPS_API_KEY || mapQuotaError) {
    return (
      <div
        className={`w-full ${heightClassName} rounded-2xl bg-[#181818] text-white border border-white/10 p-6 flex flex-col justify-between`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#FF651D]">
            <GoogleMapsPinLogo className="w-5 h-5" />
            <span>Cobertura en Lima Metropolitana</span>
          </div>
          <span className="font-mono text-xs text-[#FFF4E3]/70">
            {branches.length} sedes activas
          </span>
        </div>

        <div className="my-auto space-y-2">
          <h3 className="text-lg font-extrabold">{selectedBranch.name}</h3>
          <p className="text-sm text-[#FFF4E3]/80 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#FF651D] shrink-0" aria-hidden="true" />
            <span>{selectedBranch.address}</span>
          </p>
          <p className="text-xs text-[#FFF4E3]/65 font-mono">
            Coordenadas: {selectedCoords.lat.toFixed(4)}, {selectedCoords.lng.toFixed(4)}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10 text-xs text-[#FFF4E3]/75">
          <span>Zonas: {(selectedBranch.zones || []).join(', ')}</span>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${selectedCoords.lat},${selectedCoords.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-bold text-[#FF651D] hover:underline"
          >
            <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
            Abrir en Google Maps
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full ${heightClassName} rounded-2xl overflow-hidden border border-[#181818]/15 shadow-sm bg-[#E9E4DC]`}>
      <APIProvider apiKey={GOOGLE_MAPS_API_KEY} language="es" region="PE" libraries={['marker']}>
        <GoogleMap
          mapId="DEMO_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          defaultCenter={selectedCoords}
          defaultZoom={12}
          gestureHandling="cooperative"
          className="w-full h-full"
        >
          <MapCameraSync selectedBranch={selectedBranch} />
          {branches.map((branch) => (
            <BranchMarker
              key={branch.id}
              branch={branch}
              isSelected={branch.id === selectedBranch.id}
              onSelect={(b) => onSelectBranch(b.id)}
            />
          ))}
        </GoogleMap>
      </APIProvider>
    </div>
  );
};
