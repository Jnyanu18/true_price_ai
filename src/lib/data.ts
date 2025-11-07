import { Product, Verification } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export const mockProducts: Product[] = [
  { id: 'prod_1', name: 'Organic Bananas', sku: 'ORG-BAN-01', price: 59.99 },
  { id: 'prod_2', name: 'Whole Milk, 1 Gallon', sku: 'WHL-MLK-01', price: 249.50 },
  { id: 'prod_3', name: 'Artisan Sourdough Bread', sku: 'ART-BRD-05', price: 450.00 },
  { id: 'prod_4', name: 'Free-Range Eggs (Dozen)', sku: 'FR-EGG-12', price: 320.00 },
  { id: 'prod_5', name: 'Avocado Hass', sku: 'AVO-HS-01', price: 99.00 },
  { id: 'prod_6', name: 'Gourmet Ground Coffee', sku: 'GRND-CFE-03', price: 899.00 },
  { id: 'prod_7', name: 'Imported Olive Oil', sku: 'IMP-OLV-01', price: 1250.00 },
  { id: 'prod_8', name: 'Cheddar Cheese Block', sku: 'CHD-BLK-08', price: 550.00 },
  { id: 'prod_9', name: 'Natural Almond Butter', sku: 'ALM-BTR-01', price: 799.00 },
  { id: 'prod_10', name: 'Spring Water 1.5L', sku: 'SPG-WTR-15', price: 89.00 },
];

export const mockVerifications: Verification[] = [
  {
    id: 'ver_1',
    userId: 'user_123',
    imageUrl: PlaceHolderImages[0].imageUrl,
    imageHint: PlaceHolderImages[0].imageHint,
    uploadedAt: '2024-05-20T10:30:00Z',
    status: 'FULLY_VERIFIED',
    ocrResult: {
      extractedName: 'Organic Banana',
      extractedPrice: 59.99,
    },
    matchedProduct: mockProducts[0],
    comparison: {
      nameMatch: true,
      priceMatch: true,
      priceDifference: 0,
    },
  },
  {
    id: 'ver_2',
    userId: 'user_123',
    imageUrl: PlaceHolderImages[1].imageUrl,
    imageHint: PlaceHolderImages[1].imageHint,
    uploadedAt: '2024-05-20T09:15:00Z',
    status: 'PARTIAL_VERIFIED',
    ocrResult: {
      extractedName: 'Free Range Eggs',
      extractedPrice: 350.00,
    },
    matchedProduct: mockProducts[3],
    comparison: {
      nameMatch: true,
      priceMatch: false,
      priceDifference: -30.00,
    },
  },
  {
    id: 'ver_3',
    userId: 'user_123',
    imageUrl: PlaceHolderImages[2].imageUrl,
    imageHint: PlaceHolderImages[2].imageHint,
    uploadedAt: '2024-05-19T18:45:00Z',
    status: 'MISMATCH',
    ocrResult: {
      extractedName: 'French Bread',
      extractedPrice: 450.00,
    },
    matchedProduct: null,
    comparison: {
      nameMatch: false,
      priceMatch: false,
      priceDifference: null,
    },
  },
    {
    id: 'ver_4',
    userId: 'user_123',
    imageUrl: PlaceHolderImages[3].imageUrl,
    imageHint: PlaceHolderImages[3].imageHint,
    uploadedAt: '2024-05-18T11:05:00Z',
    status: 'FULLY_VERIFIED',
    ocrResult: {
      extractedName: 'Gourmet Coffee',
      extractedPrice: 899.00,
    },
    matchedProduct: mockProducts[5],
    comparison: {
      nameMatch: true,
      priceMatch: true,
      priceDifference: 0,
    },
  },
  {
    id: 'ver_5',
    userId: 'user_123',
    imageUrl: PlaceHolderImages[4].imageUrl,
    imageHint: PlaceHolderImages[4].imageHint,
    uploadedAt: '2024-05-17T14:20:00Z',
    status: 'MISMATCH',
    ocrResult: {
      extractedName: 'Water Bottle',
      extractedPrice: 95.00,
    },
    matchedProduct: mockProducts[9],
    comparison: {
      nameMatch: true,
      priceMatch: false,
      priceDifference: -6.00,
    },
     manualVerification: {
      verifiedAt: '2024-05-17T14:25:00Z',
      product: mockProducts[9],
    }
  },
];
