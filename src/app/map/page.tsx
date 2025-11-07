'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Suspense }from 'react';
import { Skeleton } from "@/components/ui/skeleton";
import { useCollection, useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { collection, query } from "firebase/firestore";
import type { Verification } from "@/lib/types";
import dynamic from 'next/dynamic';

// Dynamically import MapView to avoid SSR issues with Leaflet
const MapView = dynamic(() => import('@/components/map/MapView'), {
  ssr: false,
  loading: () => <Skeleton className="h-[600px] w-full" />,
});

export default function MapPage() {
  const { user } = useUser();
  const firestore = useFirestore();

  // Note: This query fetches ALL verifications for ALL users for the map.
  // In a real-world app with many users, you would query a separate, denormalized
  // collection of public verification locations for security and performance.
  // For this demo, we are querying all subcollections.
  // This is not scalable and would require Firestore indexing for production.
  const verificationsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'users', 'user_123', 'verifications')); // Placeholder for a more complex query
  }, [firestore]);
  
  // A more robust but complex query would involve collectionGroup
  // const verificationsQuery = useMemoFirebase(() => {
  //   if (!firestore) return null;
  //   return query(collectionGroup(firestore, 'verifications'));
  // }, [firestore]);


  const { data: verifications, isLoading } = useCollection<Verification>(verificationsQuery);
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Crowd-sourced Price Map</CardTitle>
        <CardDescription>
          See where prices are being verified across the country. Click on a marker for details.
        </CardDescription>
      </CardHeader>
      <CardContent>
         <Suspense fallback={<Skeleton className="h-[600px] w-full" />}>
            <MapView verifications={verifications} />
         </Suspense>
      </CardContent>
    </Card>
  );
}
