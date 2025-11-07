'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { Verification, VerificationStatus } from '@/lib/types';
import { format } from 'date-fns';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '../ui/button';
import { ArrowRight } from 'lucide-react';
import { useCollection, useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, where } from 'firebase/firestore';
import { Skeleton } from '../ui/skeleton';

function getStatusVariant(status: VerificationStatus): 'default' | 'secondary' | 'destructive' | 'outline' {
  switch (status) {
    case 'FULLY_VERIFIED':
      return 'default';
    case 'PARTIAL_VERIFIED':
      return 'secondary';
    case 'MISMATCH':
      return 'destructive';
    default:
      return 'outline';
  }
}

function StatusBadge({ status }: { status: VerificationStatus }) {
  const variant = getStatusVariant(status);
  const textClass = 
    status === 'FULLY_VERIFIED' ? 'bg-green-500 hover:bg-green-600' :
    status === 'PARTIAL_VERIFIED' ? 'bg-yellow-500 text-black hover:bg-yellow-600' :
    status === 'MISMATCH' ? 'bg-red-500 hover:bg-red-600' : 'bg-gray-500 hover:bg-gray-600';

  return (
    <Badge className={`${textClass} text-primary-foreground`}>
      {status.replace('_', ' ')}
    </Badge>
  );
}


export function VerificationHistory() {
  const { user } = useUser();
  const firestore = useFirestore();

  const verificationsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, 'users', user.uid, 'verifications'), orderBy('uploadedAt', 'desc'));
  }, [firestore, user]);

  const { data: verifications, isLoading } = useCollection<Verification>(verificationsQuery);

  if (isLoading) {
      return <Skeleton className="h-96 w-full" />;
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[80px]">Image</TableHead>
            <TableHead>OCR Details</TableHead>
            <TableHead>Matched Product</TableHead>
            <TableHead className="w-[150px]">Status</TableHead>
            <TableHead className="w-[180px]">Date</TableHead>
            <TableHead className="w-[100px] text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {verifications?.map((verification) => (
            <TableRow key={verification.id}>
              <TableCell>
                <Image
                  src={verification.imageUrl}
                  alt="Receipt"
                  width={50}
                  height={50}
                  className="rounded-md object-cover"
                  data-ai-hint={verification.imageHint}
                />
              </TableCell>
              <TableCell>
                <div className="font-medium">{verification.ocrResult.extractedName || 'N/A'}</div>
                <div className="text-sm text-muted-foreground">
                  Price: ₹{verification.ocrResult.extractedPrice?.toFixed(2) || 'N/A'}
                </div>
              </TableCell>
              <TableCell>
                <div className="font-medium">{verification.matchedProduct?.name || 'No Match'}</div>
                 <div className="text-sm text-muted-foreground">
                    {verification.matchedProduct ? `Price: ₹${verification.matchedProduct.price.toFixed(2)}` : ''}
                </div>
              </TableCell>
              <TableCell>
                <StatusBadge status={verification.status} />
              </TableCell>
              <TableCell>{format(new Date(verification.uploadedAt), 'MMM d, yyyy, h:mm a')}</TableCell>
              <TableCell className="text-right">
                <Link href={`/verify/${verification.id}`}>
                    <Button variant="outline" size="sm">
                        Verify
                        <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
