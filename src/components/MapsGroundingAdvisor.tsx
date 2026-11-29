import { ExternalLink, Loader2, LocateFixed, Search, Sparkles } from 'lucide-react';
import React, { useState } from 'react';
import type { Branch } from '../types/domain';
import { GoogleMapsPinLogo } from './BrandLogos';

interface GroundedPlace {
  title: string;
  uri: string;
  placeId: string;
  reviewSnippets: Array<{
    author: string;
    text: string;
    uri: string;
  }>;
}

interface MapsGroundingAdvisorProps {
  selectedBranch: Branch;
}

const SUGGESTED_PROMPTS = [
  '¿Qué estacionamientos o paraderos quedan cerca de esta sede?',
  'Referencias de calles principales alrededor de este local en Lima',
  '¿Qué parques o zonas conocidas están a menos de 5 minutos?',
];

export const MapsGroundingAdvisor: React.FC<MapsGroundingAdvisorProps> = ({ selectedBranch }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [places, setPlaces] = useState<GroundedPlace[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [userCoords, setUserCoords] = useState<{ latitude: number; longitude: number } | null>(null);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setErrorMsg('Tu navegador no soporta geolocalización.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
        setErrorMsg(null);
      },
      () => {
        setErrorMsg('No pudimos acceder a tu ubicación; usaremos las coordenadas de la sede.');
      }
    );
  };

  const runQuery = async (customPrompt?: string) => {
    const promptToSend = (customPrompt ?? query).trim();
    if (promptToSend.length < 3) return;

    setLoading(true);
    setErrorMsg(null);
    setAnswer(null);
    setPlaces([]);

    try {
      const res = await fetch('/api/gemini/maps-query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptToSend,
          latitude:
            userCoords?.latitude ??
            (Number.isFinite(selectedBranch.lat) ? selectedBranch.lat : -12.1219),
          longitude:
            userCoords?.longitude ??
            (Number.isFinite(selectedBranch.lng) ? selectedBranch.lng : -77.0297),
          branchContext: `${selectedBranch.name} (${selectedBranch.address})`,
        }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        text?: string;
        places?: GroundedPlace[];
        error?: string;
        status?: string;
      };

      if (res.status === 429 || payload.status === 'RESOURCE_EXHAUSTED') {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        setErrorMsg('Se alcanzó temporalmente el límite de consultas geográficas.');
        return;
      }

      if (!res.ok) {
        setErrorMsg(payload.error || 'No se pudo consultar la guía de ubicaciones.');
        return;
      }

      setAnswer(payload.text || '');
      setPlaces(Array.isArray(payload.places) ? payload.places : []);
    } catch {
      setErrorMsg('Esta guía requiere conexión con el servidor Express (/api/gemini/maps-query).');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl bg-white border border-[#181818]/12 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <GoogleMapsPinLogo className="w-5 h-5" />
          <div>
            <h3 className="text-sm font-extrabold text-[#181818]">
              Guía de Ubicación en Lima · {selectedBranch.district}
            </h3>
            <p className="text-xs text-neutral-500">
              Consulta referencias reales, accesos y puntos cercanos con Google Maps Grounding.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleUseMyLocation}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
            userCoords
              ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
              : 'border-[#181818]/15 text-[#181818] hover:border-[#FF651D]'
          }`}
        >
          <LocateFixed className="w-3.5 h-3.5 text-[#FF651D]" aria-hidden="true" />
          {userCoords ? 'Ubicación GPS activa' : 'Usar mi ubicación'}
        </button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void runQuery();
        }}
        className="flex flex-col sm:flex-row gap-2"
      >
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Ej. ¿Cómo llegar a ${selectedBranch.name}?`}
            aria-label="Consultar referencias cerca de la sucursal"
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#181818]/15 text-sm focus:border-[#FF651D] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading || query.trim().length < 3}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#181818] text-white text-xs font-bold hover:bg-[#FF651D] disabled:opacity-50 transition-colors cursor-pointer shrink-0"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : (
            <Sparkles className="w-4 h-4 text-[#FF651D]" aria-hidden="true" />
          )}
          Consultar zona
        </button>
      </form>

      <div className="flex flex-wrap gap-1.5">
        {SUGGESTED_PROMPTS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => {
              setQuery(suggestion);
              void runQuery(suggestion);
            }}
            className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-[#FFF4E3] text-[#181818] hover:bg-[#FF651D] hover:text-white transition-colors cursor-pointer"
          >
            {suggestion}
          </button>
        ))}
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          {errorMsg}
        </div>
      )}

      {answer && (
        <div className="p-4 rounded-xl bg-[#FFF4E3]/50 border border-[#181818]/10 space-y-3">
          <div className="text-sm text-[#181818] whitespace-pre-line leading-relaxed">{answer}</div>

          {places.length > 0 && (
            <div className="pt-3 border-t border-[#181818]/10 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                Lugares verificados en Google Maps
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {places.map((p, idx) => (
                  <li key={`${p.placeId || p.title}-${idx}`} className="p-2.5 rounded-lg bg-white border border-[#181818]/10">
                    {p.uri ? (
                      <a
                        href={p.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF651D] hover:underline"
                      >
                        <span>{p.title}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="text-xs font-bold text-[#181818]">{p.title}</span>
                    )}
                    {p.reviewSnippets.slice(0, 1).map((snippet, sIdx) => (
                      <p key={sIdx} className="mt-1 text-[11px] text-neutral-600 line-clamp-2">
                        “{snippet.text}”
                      </p>
                    ))}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
