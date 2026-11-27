import {
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { formatPrice } from '../data/seedData.ts';
import type { Property } from '../types.ts';

interface MarkerItemProps {
  property: Property;
  onSelectProperty?: (property: Property) => void;
}

function PropertyMarker({ property, onSelectProperty }: MarkerItemProps) {
  const { currency } = useApp();
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [open, setOpen] = useState(false);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: property.lat, lng: property.lng }}
        onClick={() => setOpen(true)}
        title={property.title}
      >
        <Pin background="#0B192C" borderColor="#C59B27" glyphColor="#C59B27" scale={1.15} />
      </AdvancedMarker>
      {open && marker && (
        <InfoWindow anchor={marker} maxWidth={260} onCloseClick={() => setOpen(false)}>
          <div className="p-1 font-sans">
            <p className="text-[11px] font-semibold text-[#C59B27]">{property.purpose}</p>
            <p className="text-xs font-bold text-[#0B192C] mt-0.5 line-clamp-2">{property.title}</p>
            <p className="text-xs text-slate-600 mt-1">
              {property.areaLocation}, {property.city}
            </p>
            <p className="text-sm font-bold text-[#0B192C] mt-1 tabular-nums">
              {formatPrice(property.pricePkr, currency, property.purpose)}
            </p>
            {onSelectProperty && (
              <button
                type="button"
                onClick={() => onSelectProperty(property)}
                className="mt-2 w-full py-1.5 px-3 text-xs font-semibold bg-[#0B192C] text-white rounded hover:bg-[#14274E] cursor-pointer"
              >
                View Property
              </button>
            )}
          </div>
        </InfoWindow>
      )}
    </>
  );
}

interface PropertyMapProps {
  properties: Property[];
  center?: { lat: number; lng: number };
  zoom?: number;
  heightClass?: string;
  onSelectProperty?: (property: Property) => void;
  officeLabel?: string;
}

export function PropertyMap({
  properties,
  center,
  zoom = 12,
  heightClass = 'h-[400px]',
  onSelectProperty,
  officeLabel,
}: PropertyMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const fallbackCenter = center ||
    (properties[0] ? { lat: properties[0].lat, lng: properties[0].lng } : { lat: 31.5204, lng: 74.3587 });

  if (!apiKey) {
    return (
      <div
        className={`${heightClass} w-full rounded-xl border border-slate-200 bg-slate-100 flex flex-col items-center justify-center p-6 text-center`}
      >
        <div className="w-11 h-11 rounded-full bg-[#0B192C]/10 flex items-center justify-center text-[#0B192C] mb-3">
          <MapPin className="w-5 h-5" />
        </div>
        <p className="text-sm font-semibold text-[#0B192C]">
          {officeLabel || `${fallbackCenter.lat.toFixed(4)}, ${fallbackCenter.lng.toFixed(4)}`}
        </p>
        <p className="text-xs text-slate-500 mt-1 max-w-md">
          Interactive Google Map renders once a Maps API key is active in the runtime environment.
        </p>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${fallbackCenter.lat},${fallbackCenter.lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B192C] underline"
        >
          Open coordinates in Google Maps <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    );
  }

  return (
    <div className={`${heightClass} w-full rounded-xl overflow-hidden border border-slate-200 relative`}>
      <GoogleMap
        defaultCenter={fallbackCenter}
        center={center}
        defaultZoom={zoom}
        mapId="DEMO_MAP_ID"
        gestureHandling="greedy"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
      >
        {properties.map((prop) => (
          <PropertyMarker key={prop.id} property={prop} onSelectProperty={onSelectProperty} />
        ))}
        {properties.length === 0 && center && (
          <AdvancedMarker position={center} title={officeLabel || 'EstatePro Office'}>
            <Pin background="#0B192C" borderColor="#C59B27" glyphColor="#C59B27" scale={1.2} />
          </AdvancedMarker>
        )}
      </GoogleMap>
    </div>
  );
}
