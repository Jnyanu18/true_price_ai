'use server';

/**
 * @fileOverview An AI agent that suggests a product name based on a description.
 *
 * - suggestProductName - A function that suggests a product name.
 * - SuggestProductNameInput - The input type for the suggestProductName function.
 * - SuggestProductNameOutput - The return type for the suggestProductName function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestProductNameInputSchema = z.object({
  description: z.string().describe('The description of the product.'),
});
export type SuggestProductNameInput = z.infer<typeof SuggestProductNameInputSchema>;

const SuggestProductNameOutputSchema = z.object({
  productName: z.string().describe('The suggested product name.'),
});
export type SuggestProductNameOutput = z.infer<typeof SuggestProductNameOutputSchema>;

export async function suggestProductName(input: SuggestProductNameInput): Promise<SuggestProductNameOutput> {
  return suggestProductNameFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestProductNamePrompt',
  input: {schema: SuggestProductNameInputSchema},
  output: {schema: SuggestProductNameOutputSchema},
  prompt: `You are an expert product name suggestion agent.

  Given the following product description, suggest a product name.

  Description: {{{description}}}`, config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
    ],
  },
});

const suggestProductNameFlow = ai.defineFlow(
  {
    name: 'suggestProductNameFlow',
    inputSchema: SuggestProductNameInputSchema,
    outputSchema: SuggestProductNameOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
