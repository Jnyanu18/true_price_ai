'use client'

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import React, { useMemo } from 'react';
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


export default function MapView({ verifications }: { verifications: Verification[] | null }) {
  const validVerifications = verifications?.filter(v => v.location?.lat && v.location?.lng) || [];

  const center = validVerifications.length 
    ? [validVerifications[0].location!.lat, validVerifications[0].location!.lng] as [number, number]
    : [20.5937, 78.9629] as [number, number]; // Default to India if no data
    
  const Map = useMemo(() => {
    return (
        <MapContainer center={center} zoom={5} style={{ height: "100%", width: "100%", minHeight: '600px' }} className="rounded-lg">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {validVerifications.map(v => (
              <Marker key={v.id} position={[v.location!.lat, v.location!.lng]}>
                <Popup>
                  <div>
                    <b>{v.matchedProduct?.name || v.ocrResult.extractedName || "Unknown Product"}</b><br/>
                    Status: {v.status.replace('_', ' ')}<br/>
                    Price: ₹{v.ocrResult?.extractedPrice?.toFixed(2) || 'N/A'}
                  </div>
                </Popup>
              </Marker>
          ))}
        </MapContainer>
      );
  }, [validVerifications, center]);

  return <>{Map}</>;
}
