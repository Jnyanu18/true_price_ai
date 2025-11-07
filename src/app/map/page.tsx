'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Suspense }from 'react';
import { Skeleton } from "@/components/ui/skeleton";
import { useCollection, useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { collection, query, collectionGroup } from "firebase/firestore";
import type { Verification } from "@/lib/types";
import dynamic from 'next/dynamic';

// Dynamically import MapView to prevent SSR, which is the correct way to use Leaflet with Next.js.
const MapView = dynamic(() => import('@/components/map/MapView'), {
  ssr: false,
  loading: () => <Skeleton className="h-[600px] w-full" />,
});

export default function MapPage() {
  const { user } = useUser();
  const firestore = useFirestore();

  // In a real-world app with many users, you would query a separate, denormalized
  // collection of public verification locations for security and performance.
  // Using collectionGroup is the correct way to query across all 'verifications' subcollections.
  // Note: This requires a Firestore index.
  const verificationsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collectionGroup(firestore, 'verifications'));
  }, [firestore]);


  const { data: verifications, isLoading } = useCollection<Verification>(verificationsQuery);
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Crowd-sourced Price Map</CardTitle>
        <CardDescription>
          See where prices are being verified. Click on a marker for details.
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
