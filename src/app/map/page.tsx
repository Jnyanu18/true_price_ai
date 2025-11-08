'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Suspense } from 'react';
import { Skeleton } from "@/components/ui/skeleton";
import dynamic from 'next/dynamic';

// Dynamically import MapView to prevent SSR. This is the correct way to use Leaflet with Next.js.
const MapView = dynamic(() => import('@/components/map/MapView'), {
  ssr: false,
  loading: () => <Skeleton className="h-[600px] w-full" />,
});

export default function MapPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Crowd-sourced Price Map</CardTitle>
        <CardDescription>
          See where prices are being verified. Click on a marker for details.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* The Suspense boundary handles the loading state of the dynamic import. */}
        <Suspense fallback={<Skeleton className="h-[600px] w-full" />}>
          <MapView />
        </Suspense>
      </CardContent>
    </Card>
  );
}
