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
import { getProducts } from '@/lib/actions';

export default async function AdminPage() {
  const products = await getProducts();

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Product Management</CardTitle>
          <CardDescription>
            Add, edit, or remove products from the database. Currently showing {products.length} products.
          </CardDescription>
        </div>
        <AddProductDialog />
      </CardHeader>
      <CardContent>
        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <ProductTable />
        </Suspense>
      </CardContent>
    </Card>
  );
}
