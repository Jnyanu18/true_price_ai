'use client'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ProductTable } from '@/components/admin/ProductTable';
import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { AddProductDialog } from '@/components/admin/AddProductDialog';
import { useCollection } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { useFirestore, useMemoFirebase } from '@/firebase/provider';


export default function AdminPage() {
  const firestore = useFirestore();
  
  const productsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'products'), orderBy('name'));
  }, [firestore]);

  const { data: products, isLoading } = useCollection(productsQuery);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Product Management</CardTitle>
          <CardDescription>
            Add, edit, or remove products from the database. Currently showing {products?.length || 0} products.
          </CardDescription>
        </div>
        <AddProductDialog />
      </CardHeader>
      <CardContent>
        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <ProductTable products={products || []} isLoading={isLoading} />
        </Suspense>
      </CardContent>
    </Card>
  );
}
