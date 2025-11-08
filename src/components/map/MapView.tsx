'use client'

import 'leaflet/dist/leaflet.css';
import React, { useEffect, useRef } from 'react';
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


export default function MapView() {
  const firestore = useFirestore();
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<L.LayerGroup>(new L.LayerGroup());

  const verificationsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collectionGroup(firestore, 'verifications'));
  }, [firestore]);

  const { data: verifications, isLoading } = useCollection<Verification>(verificationsQuery);

  // Effect to initialize the map ONCE
  useEffect(() => {
    if (mapContainerRef.current && !mapRef.current) {
      const map = L.map(mapContainerRef.current).setView([20.5937, 78.9629], 5);
      
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(map);

      mapRef.current = map;
      markersRef.current.addTo(map);
    }
  }, []); // Empty dependency array ensures this runs only once


  // Effect to update markers when data changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !verifications) return;

    // Clear existing markers
    markersRef.current.clearLayers();

    const validLocations: L.LatLngExpression[] = [];

    verifications.forEach(v => {
      if (v.location?.lat && v.location?.lng) {
        validLocations.push([v.location.lat, v.location.lng]);

        const marker = L.marker([v.location.lat, v.location.lng], { icon: getIconForStatus(v.status) });
        
        marker.bindPopup(`
          <div>
            <b>${v.matchedProduct?.name || v.ocrResult.extractedName || "Unknown Product"}</b><br/>
            Status: ${v.status.replace('_', ' ')}<br/>
            Price: ${v.ocrResult?.extractedPrice ? `₹${v.ocrResult.extractedPrice.toFixed(2)}` : 'N/A'}
          </div>
        `);

        markersRef.current.addLayer(marker);
      }
    });

    if (validLocations.length > 0) {
      map.fitBounds(validLocations, { padding: [50, 50] });
    }

  }, [verifications]);


  if (isLoading && !verifications) {
    return <Skeleton className="h-[600px] w-full rounded-lg" />;
  }

  // This div is the container for the programmatically created map
  return <div ref={mapContainerRef} style={{ height: '600px', width: '100%' }} className="rounded-lg" />;
}
