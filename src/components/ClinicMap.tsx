import React, { useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
} from '@vis.gl/react-google-maps';
import { MapPin, Navigation } from 'lucide-react';

interface ClinicMapProps {
  clinicName: string;
  address: string;
  city: string;
  country: string;
  latitude: string;
  longitude: string;
  phone: string;
  quotaExceeded?: boolean;
}

export const ClinicMap: React.FC<ClinicMapProps> = ({
  clinicName,
  address,
  city,
  country,
  latitude,
  longitude,
  phone,
  quotaExceeded = false,
}) => {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const [infoOpen, setInfoOpen] = useState(true);

  const lat = Number.parseFloat(latitude);
  const lng = Number.parseFloat(longitude);
  const center = {
    lat: Number.isFinite(lat) ? lat : 25.2314,
    lng: Number.isFinite(lng) ? lng : 55.3186,
  };

  const directionsHref = `https://www.google.com/maps/search/?api=1&query=${center.lat},${center.lng}`;

  if (!apiKey || quotaExceeded) {
    return (
      <div className="flex h-[360px] flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-teal-700 uppercase">
            <MapPin className="h-4 w-4" />
            <span>Clinic Location</span>
          </div>
          <h3 className="mt-2 text-lg font-semibold text-[#0B1F3A]">{clinicName}</h3>
          <p className="mt-1 text-sm text-slate-600">{address}</p>
          <p className="text-sm text-slate-500">
            {city}, {country}
          </p>
          <p className="mt-3 font-mono text-xs text-slate-500 tabular-nums">
            Coordinates: {center.lat.toFixed(4)}, {center.lng.toFixed(4)}
          </p>
        </div>
        <a
          href={directionsHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-fit items-center gap-2 rounded-lg bg-[#0B1F3A] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#132D4E]"
        >
          <Navigation className="h-4 w-4" />
          <span>Open in Google Maps</span>
        </a>
      </div>
    );
  }

  return (
    <div className="relative h-[360px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
      <APIProvider apiKey={apiKey}>
        <GoogleMap
          mapId="DEMO_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          defaultCenter={center}
          center={center}
          defaultZoom={14}
          gestureHandling="cooperative"
          disableDefaultUI={false}
          className="h-full w-full"
        >
          <AdvancedMarker position={center} onClick={() => setInfoOpen((prev) => !prev)}>
            <Pin background="#0B1F3A" borderColor="#0D9488" glyphColor="#FFFFFF" />
          </AdvancedMarker>
          {infoOpen && (
            <InfoWindow position={center} onCloseClick={() => setInfoOpen(false)}>
              <div className="max-w-[220px] p-1 text-slate-900">
                <p className="text-sm font-bold text-[#0B1F3A]">{clinicName}</p>
                <p className="mt-0.5 text-xs text-slate-600">{address}</p>
                <p className="mt-1 text-xs font-medium text-teal-700">{phone}</p>
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </APIProvider>
    </div>
  );
};
