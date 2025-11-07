'use server';

import { revalidatePath } from 'next/cache';
import type { Product, Verification } from './types';
import { getFirestore, collection, getDocs, addDoc, doc, getDoc, updateDoc } from 'firebase/firestore';
import { initializeServerFirebase } from '@/firebase/server';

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

export async function addProduct(prevState: any, formData: FormData): Promise<{ success: boolean; message: string }> {
  const name = formData.get('name') as string;
  const sku = formData.get('sku') as string;
  const price = parseFloat(formData.get('price') as string);

  if (!name || !sku || isNaN(price)) {
    return { success: false, message: 'Invalid product data.' };
  }

  const newProduct = {
    name,
    sku,
    price,
  };

  try {
    const db = await getDb();
    await addDoc(collection(db, 'products'), newProduct);
    revalidatePath('/admin');
    return { success: true, message: 'Product added successfully.' };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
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
  status: 'success' | 'error';
  message: string;
  verification?: Verification;
}> {
  const file = formData.get('file') as File;
  const userId = formData.get('userId') as string;

  if (!file || file.size === 0) {
    return { status: 'error', message: 'Please select a file to upload.' };
  }
   if (!userId) {
    return { status: 'error', message: 'User not authenticated.' };
  }

  await delay(1500); // Simulate upload
  await delay(2000); // Simulate OCR

  const products = await getProducts();

  if (products.length === 0) {
    return { status: 'error', message: 'No products found in the database to verify against. Please add products in the admin panel.' };
  }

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
  
  const newVerificationData = {
    userId: userId,
    // In a real app, you'd upload the file to Firebase Storage and get a URL
    imageUrl: 'https://picsum.photos/seed/1/600/400',
    imageHint: 'uploaded image',
    uploadedAt: new Date().toISOString(),
    status: status,
    ocrResult: {
      extractedName: randomProduct.name.split(' ').slice(0, 2).join(' '),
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


export async function submitManualVerification(prevState: any, formData: FormData): Promise<{ success: boolean; message: string }> {
  const verificationId = formData.get('verificationId') as string;
  const productId = formData.get('productId') as string;
  const price = parseFloat(formData.get('price') as string);
  const userId = formData.get('userId') as string;
  
  if(!verificationId || !productId || isNaN(price) || !userId) {
    return { success: false, message: 'Invalid data submitted.' };
  }

  try {
    const db = await getDb();
    const products = await getProducts();
    const product = products.find(p => p.id === productId);

    if(!product) {
        return { success: false, message: 'Product not found.' };
    }

    const verificationRef = doc(db, 'users', userId, 'verifications', verificationId);

    await updateDoc(verificationRef, {
        status: 'FULLY_VERIFIED',
        manualVerification: {
            verifiedAt: new Date().toISOString(),
            productId: product.id,
            productName: product.name // Denormalizing for easier display
        }
    });

    revalidatePath(`/verify/${verificationId}`);
    revalidatePath('/dashboard');
    return { success: true, message: 'Manual verification submitted successfully.' };
  } catch(error: any) {
      return { success: false, message: error.message };
  }
}
