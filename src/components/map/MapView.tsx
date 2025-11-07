'use client'

import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import React from 'react';
import type { Verification } from '@/lib/types';
import L from 'leaflet';

// Fix for default icon not showing in Next.js
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

// This component handles the dynamic markers. It can re-render safely
// without re-initializing the map container.
function Markers({ verifications }: { verifications: Verification[] }) {
    const map = useMap();
    
    React.useEffect(() => {
        if (verifications && verifications.length > 0) {
            const bounds = L.latLngBounds(verifications.map(v => [v.location!.lat, v.location!.lng]));
            // Only fly to bounds if it's a valid area
            if (bounds.isValid()) {
                map.flyToBounds(bounds, { padding: [50, 50] });
            }
        }
    }, [verifications, map]);

    return (
        <>
            {verifications.map(v => (
              v.location?.lat && v.location?.lng && (
                <Marker key={v.id} position={[v.location.lat, v.location.lng]}>
                  <Popup>
                    <div>
                      <b>{v.matchedProduct?.name || v.ocrResult.extractedName || "Unknown Product"}</b><br/>
                      Status: {v.status.replace('_', ' ')}<br/>
                      Price: ₹{v.ocrResult?.extractedPrice?.toFixed(2) || 'N/A'}
                    </div>
                  </Popup>
                </Marker>
              )
            ))}
        </>
    );
}


export default function MapView({ verifications }: { verifications: Verification[] | null }) {
  const validVerifications = verifications?.filter(v => v.location?.lat && v.location?.lng) || [];

  // Default to India if no locations are available
  const center = [20.5937, 78.9629] as [number, number];
    
  return (
    <MapContainer center={center} zoom={5} style={{ height: "100%", width: "100%", minHeight: '600px' }} className="rounded-lg">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {/* Markers are now children, so the MapContainer does not re-render when they change */}
      <Markers verifications={validVerifications} />
    </MapContainer>
  );
}
