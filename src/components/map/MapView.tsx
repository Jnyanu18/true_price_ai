'use client'

import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import React, { useEffect } from 'react';
import type { Verification } from '@/lib/types';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collectionGroup, query } from 'firebase/firestore';
import { Skeleton } from '../ui/skeleton';
import L from 'leaflet';

// This is a common workaround to fix the default icon path issue with webpack.
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

function Markers({ verifications }: { verifications: Verification[] }) {
  const map = useMap();

  useEffect(() => {
    if (verifications.length > 0) {
      const validLocations = verifications.filter(v => v.location?.lat && v.location?.lng);
      if (validLocations.length > 0) {
        const bounds = new L.LatLngBounds(validLocations.map(v => [v.location!.lat, v.location!.lng]));
        map.fitBounds(bounds, { padding: [50, 50] });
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
                Price: {v.ocrResult?.extractedPrice ? `₹${v.ocrResult.extractedPrice.toFixed(2)}` : 'N/A'}
              </div>
            </Popup>
          </Marker>
        )
      ))}
    </>
  );
}


export default function MapView() {
  const firestore = useFirestore();

  const verificationsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collectionGroup(firestore, 'verifications'));
  }, [firestore]);

  const { data: verifications, isLoading } = useCollection<Verification>(verificationsQuery);

  const validVerifications = verifications?.filter(v => v.location?.lat && v.location?.lng) || [];
  const center = [20.5937, 78.9629] as [number, number];

  return (
    <MapContainer center={center} zoom={5} style={{ height: '600px', width: '100%' }} className="rounded-lg">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {isLoading ? <Skeleton className="absolute inset-0 z-10" /> : <Markers verifications={validVerifications} />}
    </MapContainer>
  );
}
