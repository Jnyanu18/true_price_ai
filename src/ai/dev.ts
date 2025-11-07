import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-verification-logs.ts';
import '@/ai/flows/suggest-price-tolerance.ts';
import '@/ai/flows/suggest-product-name.ts';
