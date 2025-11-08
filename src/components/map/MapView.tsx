'use client'

import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import React, { useEffect } from 'react';
import type { Verification, VerificationStatus } from '@/lib/types';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collectionGroup, query } from 'firebase/firestore';
import { Skeleton } from '../ui/skeleton';
import L from 'leaflet';

// Define custom icons for different verification statuses
const greenIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const yellowIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-yellow.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const redIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const defaultIcon = new L.Icon({
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

// Function to select an icon based on verification status
function getIconForStatus(status: VerificationStatus) {
    switch (status) {
        case 'FULLY_VERIFIED':
            return greenIcon;
        case 'PARTIAL_VERIFIED':
            return yellowIcon;
        case 'MISMATCH':
            return redIcon;
        default:
            return defaultIcon;
    }
}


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
          <Marker key={v.id} position={[v.location.lat, v.location.lng]} icon={getIconForStatus(v.status)}>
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

  if (isLoading && !verifications) {
    return <Skeleton className="h-[600px] w-full rounded-lg" />;
  }

  return (
    <MapContainer center={center} zoom={5} style={{ height: '600px', width: '100%' }} className="rounded-lg">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Markers verifications={validVerifications} />
    </MapContainer>
  );
}
