export type VerificationStatus =
  | 'FULLY_VERIFIED'
  | 'PARTIAL_VERIFIED'
  | 'MISMATCH'
  | 'PROCESSING';

export type Product = {
  id: string;
  name: string;
  sku: string;
  price: number;
};

export type Verification = {
  id: string;
  userId: string;
  imageUrl: string;
  imageHint: string;
  uploadedAt: string;
  status: VerificationStatus;
  ocrResult: {
    extractedName: string | null;
    extractedPrice: number | null;
  };
  matchedProduct: Product | null;
  comparison: {
    nameMatch: boolean;
    priceMatch: boolean;
    priceDifference: number | null;
  };
  manualVerification?: {
    verifiedAt: string;
    product: Product;
  };
};
