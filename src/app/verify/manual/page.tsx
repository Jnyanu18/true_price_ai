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
          <CardTitle>Manual Product Entry</CardTitle>
          <CardDescription>
            Use this form to manually add a new product and create a verification
            record if OCR fails or is not applicable.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ManualEntryForm products={products} />
        </CardContent>
      </Card>
    </div>
  );
}
