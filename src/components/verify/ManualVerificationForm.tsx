'use client';

import { useEffect, useRef, useState, useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { submitManualVerification } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Product, Verification } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { CheckCircle } from 'lucide-react';
import { useUser } from '@/firebase';
import { Switch } from '../ui/switch';

const initialState = {
  success: false,
  message: '',
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      Submit Verification
    </Button>
  );
}

export function ManualVerificationForm({
  verification,
  products,
}: {
  verification: Verification;
  products: Product[];
}) {
  const [state, formAction] = useActionState(submitManualVerification, initialState);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const { user } = useUser();
  const [isManualEntry, setIsManualEntry] = useState(!verification.matchedProductId);

  useEffect(() => {
    if (state.message) {
      toast({
        title: state.success ? 'Success' : 'Error',
        description: state.message,
        variant: state.success ? 'default' : 'destructive',
      });
      if (state.success) {
        formRef.current?.reset();
        setIsManualEntry(false);
      }
    }
  }, [state, toast]);

  if (verification.manualVerification) {
    return (
        <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertTitle>Already Verified</AlertTitle>
            <AlertDescription>
                This item was manually verified on {new Date(verification.manualVerification.verifiedAt).toLocaleDateString()}.
                Product: {verification.manualVerification.productName}.
            </AlertDescription>
        </Alert>
    )
  }

  return (
    <form ref={formRef} action={formAction} className="space-y-6">
      <input type="hidden" name="verificationId" value={verification.id} />
      <input type="hidden" name="userId" value={user?.uid || ''} />
      <input type="hidden" name="isManualEntry" value={String(isManualEntry)} />
      
      <div className="flex items-center space-x-2">
        <Switch id="manual-entry-switch" checked={isManualEntry} onCheckedChange={setIsManualEntry} />
        <Label htmlFor="manual-entry-switch">Add New Product Manually</Label>
      </div>

      {isManualEntry ? (
        <>
          <div className="space-y-2">
            <Label htmlFor="newProductName">New Product Name</Label>
            <Input id="newProductName" name="newProductName" placeholder="Enter product name" required={isManualEntry} defaultValue={verification.ocrResult.extractedName || ''}/>
          </div>
          <div className="space-y-2">
            <Label htmlFor="newProductSku">New Product SKU</Label>
            <Input id="newProductSku" name="newProductSku" placeholder="Enter SKU" required={isManualEntry} />
          </div>
        </>
      ) : (
        <div className="space-y-2">
          <Label htmlFor="product">Correct Product</Label>
          <Select name="productId" required={!isManualEntry} defaultValue={verification.matchedProductId || undefined}>
            <SelectTrigger>
              <SelectValue placeholder="Select a product" />
            </SelectTrigger>
            <SelectContent>
              {products.map((product) => (
                <SelectItem key={product.id} value={product.id}>
                  {product.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}


      <div className="space-y-2">
        <Label htmlFor="price">Correct Price (₹)</Label>
        <Input
          id="price"
          name="price"
          type="number"
          step="0.01"
          placeholder="e.g., 199.99"
          required
          defaultValue={verification.ocrResult.extractedPrice || ''}
        />
      </div>
      
      <SubmitButton />
    </form>
  );
}
