'use server';

import { revalidatePath } from 'next/cache';
import {
  mockProducts,
  mockVerifications,
} from './data';
import type { Product, Verification } from './types';

// Utility to simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function getProducts(): Promise<Product[]> {
  await delay(500);
  return mockProducts;
}

export async function addProduct(formData: FormData): Promise<{ success: boolean; message: string }> {
  const name = formData.get('name') as string;
  const sku = formData.get('sku') as string;
  const price = parseFloat(formData.get('price') as string);

  if (!name || !sku || isNaN(price)) {
    return { success: false, message: 'Invalid product data.' };
  }

  const newProduct: Product = {
    id: `prod_${new Date().getTime()}`,
    name,
    sku,
    price,
  };

  mockProducts.unshift(newProduct);
  
  await delay(1000);
  revalidatePath('/admin');
  return { success: true, message: 'Product added successfully.' };
}

export async function getVerificationById(id: string): Promise<Verification | undefined> {
    await delay(500);
    return mockVerifications.find(v => v.id === id);
}


export async function uploadAndVerify(
  prevState: any,
  formData: FormData
): Promise<{
  status: 'success' | 'error';
  message: string;
  verification?: Verification;
}> {
  const file = formData.get('file') as File;
  if (!file || file.size === 0) {
    return { status: 'error', message: 'Please select a file to upload.' };
  }

  // Simulate upload and OCR process
  await delay(1500); // Simulate upload
  await delay(2000); // Simulate OCR

  // Simulate fuzzy matching and price comparison
  const randomProduct = mockProducts[Math.floor(Math.random() * mockProducts.length)];
  const priceMatch = Math.random() > 0.3;
  const extractedPrice = priceMatch ? randomProduct.price * (1 + (Math.random() - 0.5) * 0.04) : randomProduct.price * 1.2;

  let status: 'FULLY_VERIFIED' | 'PARTIAL_VERIFIED' | 'MISMATCH';
  const nameMatch = Math.random() > 0.2;

  if (nameMatch && priceMatch) {
    status = 'FULLY_VERIFIED';
  } else if (nameMatch || priceMatch) {
    status = 'PARTIAL_VERIFIED';
  } else {
    status = 'MISMATCH';
  }
  
  const newVerification: Verification = {
    id: `ver_${new Date().getTime()}`,
    userId: 'user_123',
    imageUrl: URL.createObjectURL(file), // This is temporary for client-side preview. In a real app, this would be a GCS URL.
    imageHint: 'uploaded image',
    uploadedAt: new Date().toISOString(),
    status: status,
    ocrResult: {
      extractedName: randomProduct.name.split(' ').slice(0, 2).join(' '),
      extractedPrice: extractedPrice,
    },
    matchedProduct: nameMatch ? randomProduct : null,
    comparison: {
      nameMatch: nameMatch,
      priceMatch: priceMatch,
      priceDifference: nameMatch ? randomProduct.price - extractedPrice : null,
    },
  };

  mockVerifications.unshift(newVerification);
  revalidatePath('/dashboard');

  return { status: 'success', message: 'Verification complete!', verification: newVerification };
}


export async function submitManualVerification(formData: FormData): Promise<{ success: boolean; message: string }> {
  const verificationId = formData.get('verificationId') as string;
  const productId = formData.get('productId') as string;
  const price = parseFloat(formData.get('price') as string);
  
  if(!verificationId || !productId || isNaN(price)) {
    return { success: false, message: 'Invalid data submitted.' };
  }

  await delay(1000);

  const verification = mockVerifications.find(v => v.id === verificationId);
  const product = mockProducts.find(p => p.id === productId);

  if (verification && product) {
    verification.manualVerification = {
      verifiedAt: new Date().toISOString(),
      product,
    };
    // In a real app, you would re-evaluate the status
    verification.status = 'FULLY_VERIFIED';
    console.log(`Verification ${verificationId} updated.`);
    revalidatePath(`/verify/${verificationId}`);
    revalidatePath('/dashboard');
    return { success: true, message: 'Manual verification submitted successfully.' };
  }

  return { success: false, message: 'Verification or product not found.' };
}
