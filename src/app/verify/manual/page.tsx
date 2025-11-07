import { ManualEntryForm } from '@/components/verify/ManualEntryForm';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { getProducts } from '@/lib/actions';

export default async function ManualEntryPage() {
  const products = await getProducts();

  return (
    <div className="flex justify-center items-start pt-8">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Manual Price Check</CardTitle>
          <CardDescription>
            Select a product from the database and enter the price you see in the store to perform a quick verification.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ManualEntryForm products={products} />
        </CardContent>
      </Card>
    </div>
  );
}
