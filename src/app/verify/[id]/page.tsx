import { getVerificationById, getProducts } from '@/lib/actions';
import { notFound } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ManualVerificationForm } from '@/components/verify/ManualVerificationForm';
import Image from 'next/image';

export default async function VerifyPage({ params }: { params: { id: string } }) {
  const verification = await getVerificationById(params.id);
  const products = await getProducts();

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
