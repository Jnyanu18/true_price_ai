'use client'

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import React from 'react';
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


export default function MapView() {
  const firestore = useFirestore();

  // Query for all verifications across all users.
  // NOTE: This requires a Firestore index on the 'verifications' collection group.
  const verificationsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collectionGroup(firestore, 'verifications'));
  }, [firestore]);

  const { data: verifications, isLoading } = useCollection<Verification>(verificationsQuery);

  const validVerifications = verifications?.filter(v => v.location?.lat && v.location?.lng) || [];

  // Default map center to India if no locations are available.
  const center = [20.5937, 78.9629] as [number, number];

  if (isLoading) {
    return <Skeleton className="h-[600px] w-full" />;
  }
    
  return (
    <MapContainer center={center} zoom={5} style={{ height: '600px', width: '100%' }} className="rounded-lg">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {validVerifications.map(v => (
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
    </MapContainer>
  );
}
