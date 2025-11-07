'use client';

import { useState, useRef, useEffect, useTransition } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, PlusCircle, Sparkles } from 'lucide-react';
import { addProduct, suggestProductName } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { useFirestore } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection } from 'firebase/firestore';
import { Textarea } from '../ui/textarea';

function SubmitButton({ isPending }: { isPending: boolean }) {
    return (
        <Button type="submit" disabled={isPending}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Product
        </Button>
    )
}

export function AddProductDialog() {
  const [open, setOpen] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const formRef = useRef<HTMLFormElement>(null);
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isPending, startTransition] = useTransition();
  

  const handleFormSubmit = (formData: FormData) => {
    const name = formData.get('name') as string;
    const sku = formData.get('sku') as string;
    const price = parseFloat(formData.get('price') as string);

    if (!name || !sku || isNaN(price) || !firestore) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "Invalid product data.",
        });
        return;
    }
    
    const newProduct = { name, sku, price };
    const productsRef = collection(firestore, 'products');

    addDocumentNonBlocking(productsRef, newProduct);

    startTransition(() => {
        addProduct(newProduct).then((state) => {
            if (state.message) {
              if (state.success) {
                toast({
                  title: "Success",
                  description: state.message,
                });
                setOpen(false);
                formRef.current?.reset();
                setName('');
                setDescription('');
              } else {
                toast({
                  variant: "destructive",
                  title: "Error",
                  description: state.message,
                });
              }
            }
        });
    });
  }

  const handleSuggestName = async () => {
    if (!description) {
        toast({
            variant: 'destructive',
            title: 'Description needed',
            description: 'Please enter a description to suggest a name.',
        });
        return;
    }
    setIsSuggesting(true);
    try {
        const result = await suggestProductName({ description });
        setName(result.productName);
    } catch (error) {
        console.error(error);
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Could not suggest a name. Please try again.',
        });
    } finally {
        setIsSuggesting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2" />
          Add Product
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Product</DialogTitle>
          <DialogDescription>
            Enter the details for the new product. Use the AI to suggest a name.
          </DialogDescription>
        </DialogHeader>
        <form ref={formRef} action={handleFormSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="description" className="text-right">
                    Description
                </Label>
                <Textarea
                    id="description"
                    name="description"
                    className="col-span-3"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="e.g., A dozen large, brown, free-range eggs."
                />
            </div>
             <div className="grid grid-cols-4 items-center gap-4">
                <div />
                <div className="col-span-3">
                    <Button type="button" variant="outline" size="sm" onClick={handleSuggestName} disabled={isSuggesting}>
                        {isSuggesting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                        Auto-suggest Name
                    </Button>
                </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Name
              </Label>
              <Input id="name" name="name" className="col-span-3" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="sku" className="text-right">
                SKU
              </Label>
              <Input id="sku" name="sku" className="col-span-3" required />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="price" className="text-right">
                Price (₹)
              </Label>
              <Input id="price" name="price" type="number" step="0.01" className="col-span-3" required/>
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
                <Button type="button" variant="secondary">Cancel</Button>
            </DialogClose>
            <SubmitButton isPending={isPending}/>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
