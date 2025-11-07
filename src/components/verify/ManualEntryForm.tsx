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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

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
      Check Price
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
    if (state.message && state.success) { // Only show toast and redirect on success
      toast({
        title: 'Success',
        description: state.message,
      });
      if (state.redirectUrl) {
         router.push(state.redirectUrl);
      }
    } else if (state.message && !state.success) { // Show error toast
        toast({
            title: 'Error',
            description: state.message,
            variant: 'destructive',
        });
    }
  }, [state, toast, router]);


  return (
    <form ref={formRef} action={formAction} className="space-y-6">
      <input type="hidden" name="userId" value={user?.uid || ''} />
      {/* This signals that it is a manual price check against the database, not a new product entry */}
      <input type="hidden" name="isManualPriceCheck" value="true" />

      <div className="space-y-2">
        <Label htmlFor="product">Product</Label>
        <Select name="productId" required>
          <SelectTrigger>
            <SelectValue placeholder="Select a product to check" />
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

      <div className="space-y-2">
        <Label htmlFor="price">Price to Check (₹)</Label>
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
