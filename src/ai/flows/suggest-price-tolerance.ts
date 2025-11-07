'use server';

/**
 * @fileOverview A flow to suggest a reasonable price tolerance based on the identified item.
 *
 * - suggestPriceTolerance - A function that suggests a price tolerance.
 * - SuggestPriceToleranceInput - The input type for the suggestPriceTolerance function.
 * - SuggestPriceToleranceOutput - The return type for the suggestPriceTolerance function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestPriceToleranceInputSchema = z.object({
  productName: z.string().describe('The name of the product.'),
  productCategory: z.string().describe('The category of the product.'),
});
export type SuggestPriceToleranceInput = z.infer<typeof SuggestPriceToleranceInputSchema>;

const SuggestPriceToleranceOutputSchema = z.object({
  suggestedTolerancePercentage: z.number().describe('The suggested price tolerance percentage.'),
  reasoning: z.string().describe('The reasoning behind the suggested tolerance.'),
});
export type SuggestPriceToleranceOutput = z.infer<typeof SuggestPriceToleranceOutputSchema>;

export async function suggestPriceTolerance(input: SuggestPriceToleranceInput): Promise<SuggestPriceToleranceOutput> {
  return suggestPriceToleranceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestPriceTolerancePrompt',
  input: {schema: SuggestPriceToleranceInputSchema},
  output: {schema: SuggestPriceToleranceOutputSchema},
  prompt: `You are an expert in pricing and product valuation.

  Given the product name and category, suggest a reasonable price tolerance percentage and explain your reasoning.

  Product Name: {{{productName}}}
  Product Category: {{{productCategory}}}
  `,
});

const suggestPriceToleranceFlow = ai.defineFlow(
  {
    name: 'suggestPriceToleranceFlow',
    inputSchema: SuggestPriceToleranceInputSchema,
    outputSchema: SuggestPriceToleranceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
