'use client';

import type { Verification, VerificationStatus } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { Button } from '../ui/button';
import Link from 'next/link';
import { ArrowRight, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';

function getStatusInfo(status: VerificationStatus): {
  variant: 'default' | 'secondary' | 'destructive';
  textClass: string;
  Icon: React.ElementType;
  title: string;
} {
  switch (status) {
    case 'FULLY_VERIFIED':
      return { variant: 'default', textClass: 'text-green-500', Icon: CheckCircle, title: 'Fully Verified' };
    case 'PARTIAL_VERIFIED':
      return { variant: 'secondary', textClass: 'text-yellow-500', Icon: AlertTriangle, title: 'Partially Verified' };
    case 'MISMATCH':
      return { variant: 'destructive', textClass: 'text-red-500', Icon: XCircle, title: 'Mismatch Found' };
    default:
      return { variant: 'outline', textClass: 'text-gray-500', Icon: XCircle, title: 'Processing' };
  }
}

export function VerificationResult({
  verification,
  imagePreview,
}: {
  verification: Verification;
  imagePreview: string | null;
}) {
  const { status, ocrResult, matchedProduct } = verification;
  const statusInfo = getStatusInfo(status);

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center gap-2">
            <statusInfo.Icon className={`h-6 w-6 ${statusInfo.textClass}`} />
            <CardTitle className={statusInfo.textClass}>{statusInfo.title}</CardTitle>
        </div>
        <CardDescription>
          Review the automated verification results below.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6">
        {imagePreview && (
          <div className="relative h-48 w-full">
            <Image
              src={imagePreview}
              alt="Verified receipt"
              fill
              className="rounded-lg object-contain"
            />
          </div>
        )}
        <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="font-semibold text-muted-foreground">OCR Name:</div>
            <div>{ocrResult.extractedName || 'Not found'}</div>

            <div className="font-semibold text-muted-foreground">OCR Price:</div>
            <div>{ocrResult.extractedPrice ? `₹${ocrResult.extractedPrice.toFixed(2)}` : 'Not found'}</div>
            
            <div className="font-semibold text-muted-foreground">DB Product:</div>
            <div>{matchedProduct?.name || 'No match'}</div>
            
            <div className="font-semibold text-muted-foreground">DB Price:</div>
            <div>{matchedProduct?.price ? `₹${matchedProduct.price.toFixed(2)}` : 'N/A'}</div>
        </div>

      </CardContent>
      <CardFooter>
        <Link href={`/verify/${verification.id}`} className="w-full">
          <Button className="w-full" variant="outline">
            Go to Manual Verification
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
