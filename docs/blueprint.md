# **App Name**: TruePrice AI

## Core Features:

- Image Upload and Storage: Allows users to upload images of receipts or product tags which are stored in Firebase Storage.
- OCR Text Extraction: Uses a Cloud Run-deployed OCR service to extract text (product name and price) from uploaded images.
- Fuzzy Matching: Performs fuzzy matching of the extracted product name against a Firestore database to identify the product.
- Price Verification: Compares the extracted price with the price in the database, using a configurable tolerance, and determines verification status.
- Verification Logging: Saves verification logs (image URL, extracted data, matching results, status) to Firestore.
- Manual Verification Tool: Allows authorized users to manually verify or correct product name and price, which is then saved to the database.
- Admin Claims: Allows a designated admin to upload product names, SKUs and prices to the database using an admin interface. The interface uses Firebase Authentication to only allow admins to update prices. 

## Style Guidelines:

- Primary color: A vibrant blue (#2563EB) to convey trust and reliability in price verification.
- Background color: Light gray (#F9FAFB) for a clean and modern look, providing a neutral backdrop for content.
- Accent color: A contrasting yellow (#EAB308) to draw attention to key actions and results.
- Headline font: 'Space Grotesk', a sans-serif font to deliver a computerized, scientific feel; paired with 'Inter' as body font.
- Use clear, simple icons from a set like FontAwesome or Material Icons, in the primary blue color.
- A clean, responsive layout with a left-vertical navigation bar for easy access to different sections (Home, Dashboard, Upload, Manual Verify, Admin).
- Subtle loading animations and transitions to indicate progress during OCR processing and data verification.