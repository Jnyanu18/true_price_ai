'use client';

import { useEffect, useRef } from 'react';
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { submitManualVerification } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Product } from '@/lib/types';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';

const initialState = {
  success: false,
  message: '',
  redirectUrl: null,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      Create Manual Verification
    </Button>
  );
}

export function ManualEntryForm({
  products,
}: {
  products: Product[];
}) {
  const router = useRouter();
  const [state, formAction] = useActionState(submitManualVerification, initialState);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const { user } = useUser();

  useEffect(() => {
    if (state.message) {
      toast({
        title: state.success ? 'Success' : 'Error',
        description: state.message,
        variant: state.success ? 'default' : 'destructive',
      });
      if (state.success && state.redirectUrl) {
         // The redirect is handled by the server action itself
      }
    }
  }, [state, toast, router]);


  return (
    <form ref={formRef} action={formAction} className="space-y-6">
      {/* This form is for creating new entries from scratch and always creates a new product */}
      <input type="hidden" name="userId" value={user?.uid || ''} />
      <input type="hidden" name="isNewProduct" value="true" />
      
      <div className="space-y-2">
        <Label htmlFor="newProductName">New Product Name</Label>
        <Input id="newProductName" name="newProductName" placeholder="Enter product name" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="newProductSku">New Product SKU</Label>
        <Input id="newProductSku" name="newProductSku" placeholder="Enter SKU" required />
      </div>

      <div className="space-y-2">
        <Label htmlFor="price">Product Price (₹)</Label>
        <Input
          id="price"
          name="price"
          type="number"
          step="0.01"
          placeholder="e.g., 199.99"
          required
        />
      </div>
      
      <SubmitButton />
    </form>
  );
}
