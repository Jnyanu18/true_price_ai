'use client';

import { notFound, useParams } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ManualVerificationForm } from '@/components/verify/ManualVerificationForm';
import Image from 'next/image';
import { useDoc, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { doc, collection } from 'firebase/firestore';
import type { Product } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { getProducts } from '@/lib/actions';
import { useEffect, useState } from 'react';

export default function VerifyPage() {
  const params = useParams();
  const id = params.id as string;
  const { user } = useUser();
  const firestore = useFirestore();
  const [products, setProducts] = useState<Product[]>([]);

  const verificationRef = useMemoFirebase(() => {
    if (!firestore || !user || !id) return null;
    return doc(firestore, 'users', user.uid, 'verifications', id);
  }, [firestore, user, id]);

  const { data: verification, isLoading: isVerificationLoading } = useDoc(verificationRef);
  
  useEffect(() => {
    async function fetchProducts() {
        const prods = await getProducts();
        setProducts(prods);
    }
    fetchProducts();
  }, []);

  if (isVerificationLoading) {
    return (
      <div className="grid md:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </CardHeader>
          <CardContent className="grid gap-6">
            <Skeleton className="aspect-video w-full" />
            <div className="grid grid-cols-2 gap-4">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-5" />
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-40 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!verification) {
    notFound();
  }

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <Card>
        <CardHeader>
          <CardTitle>Verification Details</CardTitle>
          <CardDescription>
            Review the OCR and matched product information.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          <div className="relative aspect-video w-full">
            <Image
              src={verification.imageUrl}
              alt="Verification image"
              fill
              className="rounded-lg object-contain bg-muted/20"
              data-ai-hint={verification.imageHint}
            />
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <div className="font-semibold text-muted-foreground">Status:</div>
            <div>{verification.status.replace('_', ' ')}</div>

            <div className="font-semibold text-muted-foreground">OCR Name:</div>
            <div>{verification.ocrResult.extractedName || 'N/A'}</div>

            <div className="font-semibold text-muted-foreground">OCR Price:</div>
            <div>
              {verification.ocrResult.extractedPrice
                ? `₹${verification.ocrResult.extractedPrice.toFixed(2)}`
                : 'N/A'}
            </div>

            <div className="font-semibold text-muted-foreground">Matched Product:</div>
            <div>{verification.matchedProduct?.name || 'No Match'}</div>

            <div className="font-semibold text-muted-foreground">DB Price:</div>
             <div>
              {verification.matchedProduct?.price
                ? `₹${verification.matchedProduct.price.toFixed(2)}`
                : 'N/A'}
            </div>

            <div className="font-semibold text-muted-foreground">Price Difference:</div>
            <div className={verification.comparison.priceDifference && verification.comparison.priceDifference !== 0 ? 'text-destructive' : ''}>
              {verification.comparison.priceDifference
                ? `₹${verification.comparison.priceDifference.toFixed(2)}`
                : 'N/A'}
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Manual Verification</CardTitle>
          <CardDescription>
            If the details are incorrect, please select the correct product and enter the price from the image.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ManualVerificationForm verification={verification} products={products} />
        </CardContent>
      </Card>
    </div>
  );
}
