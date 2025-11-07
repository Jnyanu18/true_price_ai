'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { Product, Verification, VerificationStatus } from './types';
import { getFirestore, collection, getDocs, addDoc, doc, getDoc, updateDoc } from 'firebase/firestore';
import { initializeServerFirebase } from '@/firebase/server';
import { PlaceHolderImages } from './placeholder-images';
import { suggestProductName as suggestProductNameFlow, type SuggestProductNameInput, type SuggestProductNameOutput } from '@/ai/flows/suggest-product-name';

// Utility to simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function getDb() {
  const { firestore } = initializeServerFirebase();
  return firestore;
}

export async function getProducts(): Promise<Product[]> {
  const db = await getDb();
  const productsCol = collection(db, 'products');
  const productSnapshot = await getDocs(productsCol);
  const productList = productSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
  return productList;
}

export async function addProduct(product: Omit<Product, 'id'>): Promise<{ success: boolean; message: string }> {
  if (!product.name || !product.sku || isNaN(product.price)) {
    return { success: false, message: 'Invalid product data.' };
  }

  // The client will perform the write, this action only revalidates.
  revalidatePath('/admin');
  return { success: true, message: 'Product submitted for creation.' };
}

export async function getVerificationById(id: string): Promise<Verification | undefined> {
    const db = await getDb();
    // This assumes verifications are in a top-level collection for simplicity.
    // The path should be updated based on the actual Firestore structure.
    // e.g. doc(db, 'users', userId, 'verifications', id)
    const docRef = doc(db, 'verifications', id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Verification;
    } else {
        return undefined;
    }
}


export async function uploadAndVerify(
  prevState: any,
  formData: FormData
): Promise<{
  status: 'success' | 'error' | 'idle';
  message: string;
  verification?: Verification;
}> {
  const file = formData.get('file') as File;
  const userId = formData.get('userId') as string;
  const action = formData.get('action') as 'upload' | 'demo';

  if (action === 'upload' && (!file || file.size === 0)) {
    return { status: 'error', message: 'Please select a file to upload.' };
  }
   if (!userId) {
    return { status: 'error', message: 'User not authenticated.' };
  }

  const products = await getProducts();

  if (products.length === 0) {
    return { status: 'error', message: 'No products found in the database to verify against. Please add products in the admin panel.' };
  }

  await delay(1500); // Simulate upload
  await delay(2000); // Simulate OCR

  const randomProduct = products[Math.floor(Math.random() * products.length)];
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
  
  const demoImage = PlaceHolderImages[0];

  const newVerificationData = {
    userId: userId,
    // In a real app, you'd upload the file to Firebase Storage and get a URL
    imageUrl: action === 'demo' ? demoImage.imageUrl : 'https://picsum.photos/seed/1/600/400',
    imageHint: action === 'demo' ? demoImage.imageHint : 'uploaded image',
    uploadedAt: new Date().toISOString(),
    status: status,
    location: {
      lat: 28.6139 + (Math.random() - 0.5) * 10,
      lng: 77.2090 + (Math.random() - 0.5) * 10,
    },
    ocrResult: {
      extractedName: nameMatch ? randomProduct.name.split(' ').slice(0, 2).join(' ') : 'Unknown Product',
      extractedPrice: extractedPrice,
    },
    matchedProductId: nameMatch ? randomProduct.id : null,
    comparison: {
      nameMatch: nameMatch,
      priceMatch: priceMatch,
      priceDifference: nameMatch ? randomProduct.price - extractedPrice : null,
    },
  };
  
  try {
    const db = await getDb();
    const verificationsRef = collection(db, 'users', userId, 'verifications');
    const docRef = await addDoc(verificationsRef, newVerificationData);

    revalidatePath('/dashboard');
    revalidatePath(`/verify/${docRef.id}`);

    const verification: Verification = {
        id: docRef.id,
        ...newVerificationData,
        matchedProduct: nameMatch ? randomProduct : null,
    }

    return { status: 'success', message: 'Verification complete!', verification };

  } catch(error: any) {
      return { status: 'error', message: error.message };
  }
}


export async function submitManualVerification(
  prevState: any, 
  formData: FormData
): Promise<{ success: boolean; message: string, redirectUrl?: string | null }> {
  const verificationId = formData.get('verificationId') as string | undefined;
  const userId = formData.get('userId') as string;
  const isNewProduct = formData.get('isNewProduct') === 'true';
  const isManualPriceCheck = formData.get('isManualPriceCheck') === 'true';
  const price = parseFloat(formData.get('price') as string);
  const productIdFromForm = formData.get('productId') as string;
  
  if (!userId || (isNaN(price) && !isManualPriceCheck) || (isManualPriceCheck && (isNaN(price) || !productIdFromForm))) {
    return { success: false, message: 'Invalid data submitted. Please check your inputs.' };
  }

  let result: { success: boolean; message: string, redirectUrl?: string | null } = { success: false, message: 'An unknown error occurred' };

  try {
    const db = await getDb();
    
    if (isManualPriceCheck) {
      // Logic for "Manual Price Check" flow
      const productDoc = await getDoc(doc(db, 'products', productIdFromForm));
      if (!productDoc.exists()) {
        return { success: false, message: 'Selected product not found.' };
      }
      const product = { id: productDoc.id, ...productDoc.data() } as Product;
      const priceDifference = product.price - price;
      const status: VerificationStatus = Math.abs(priceDifference) < 0.01 ? 'FULLY_VERIFIED' : 'MISMATCH';

      const verificationsRef = collection(db, 'users', userId, 'verifications');
      const newDocRef = await addDoc(verificationsRef, {
            userId: userId,
            imageUrl: 'https://placehold.co/600x400/EEE/31343C?text=Manual+Check',
            imageHint: 'manual check',
            uploadedAt: new Date().toISOString(),
            status: status,
            location: {
              lat: 28.6139 + (Math.random() - 0.5) * 10,
              lng: 77.2090 + (Math.random() - 0.5) * 10,
            },
            ocrResult: { // Using ocrResult to store the manually entered price
                extractedName: product.name,
                extractedPrice: price,
            },
            matchedProductId: product.id,
            matchedProduct: product,
            comparison: { nameMatch: true, priceMatch: status === 'FULLY_VERIFIED', priceDifference: priceDifference },
            manualVerification: { // Using this to signify it was a manual check
                verifiedAt: new Date().toISOString(),
                productId: product.id,
                productName: product.name,
            },
        });
        revalidatePath('/dashboard');
        result = { success: true, message: 'Manual price check completed successfully.', redirectUrl: '/dashboard' };

    } else if (verificationId) {
      // This is for updating an EXISTING verification record (from the /verify/[id] page)
      let productId: string;
      let productName: string;
      let productPrice: number;

      if (isNewProduct) {
        productName = formData.get('newProductName') as string;
        const newProductSku = formData.get('newProductSku') as string;
        if (!productName || !newProductSku) {
          return { success: false, message: 'New product name and SKU are required.' };
        }
        const newProductRef = await addDoc(collection(db, 'products'), {
          name: productName,
          sku: newProductSku,
          price: price,
        });
        productId = newProductRef.id;
        productPrice = price;
        revalidatePath('/admin');
      } else {
        productId = productIdFromForm;
        if (!productId) {
          return { success: false, message: 'Please select a product.' };
        }
        const productDoc = await getDoc(doc(db, 'products', productId));
        if (!productDoc.exists()) {
          return { success: false, message: 'Selected product not found.' };
        }
        const productData = productDoc.data();
        productName = productData.name;
        productPrice = productData.price;
      }

      const manualVerificationPayload = {
        verifiedAt: new Date().toISOString(),
        productId: productId,
        productName: productName,
      };
      
      const verificationRef = doc(db, 'users', userId, 'verifications', verificationId);
      await updateDoc(verificationRef, {
        status: 'FULLY_VERIFIED',
        matchedProductId: productId,
        'ocrResult.extractedPrice': price,
        'ocrResult.extractedName': productName,
        matchedProduct: { id: productId, name: productName, price: productPrice },
        manualVerification: manualVerificationPayload
      });
      revalidatePath(`/verify/${verificationId}`);
      revalidatePath('/dashboard');
      result = { success: true, message: 'Verification updated successfully.', redirectUrl: '/dashboard' };
    
    } else {
       return { success: false, message: 'Invalid operation. Could not determine the action to perform.' };
    }
    
  } catch (error: any) {
    console.error("Error in submitManualVerification:", error);
    return { success: false, message: `An unexpected error occurred: ${error.message}` };
  }

  // Redirect only if a redirectUrl is part of the successful result
  if (result.success && result.redirectUrl) {
    redirect(result.redirectUrl);
  }
  
  return result;
}


export async function suggestProductName(input: SuggestProductNameInput): Promise<SuggestProductNameOutput> {
  return await suggestProductNameFlow(input);
}
