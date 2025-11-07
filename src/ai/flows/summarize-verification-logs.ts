'use server';

/**
 * @fileOverview A flow to summarize verification logs for identifying trends in price discrepancies.
 *
 * - summarizeVerificationLogs - A function that summarizes verification logs.
 * - SummarizeVerificationLogsInput - The input type for the summarizeVerificationLogs function.
 * - SummarizeVerificationLogsOutput - The return type for the summarizeVerificationLogs function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeVerificationLogsInputSchema = z.object({
  logs: z.string().describe('A JSON string containing an array of verification logs.'),
});
export type SummarizeVerificationLogsInput = z.infer<typeof SummarizeVerificationLogsInputSchema>;

const SummarizeVerificationLogsOutputSchema = z.object({
  summary: z.string().describe('A summary of the verification logs, identifying trends in price discrepancies.'),
});
export type SummarizeVerificationLogsOutput = z.infer<typeof SummarizeVerificationLogsOutputSchema>;

export async function summarizeVerificationLogs(input: SummarizeVerificationLogsInput): Promise<SummarizeVerificationLogsOutput> {
  return summarizeVerificationLogsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeVerificationLogsPrompt',
  input: {schema: SummarizeVerificationLogsInputSchema},
  output: {schema: SummarizeVerificationLogsOutputSchema},
  prompt: `You are an AI assistant helping an admin identify trends in price discrepancies from verification logs.

  Please summarize the following verification logs, identifying any trends in price discrepancies. The logs are provided as a JSON string.
  Do not reference the JSON format in the summary.

  Verification Logs:
  {{logs}}
  `,
});

const summarizeVerificationLogsFlow = ai.defineFlow(
  {
    name: 'summarizeVerificationLogsFlow',
    inputSchema: SummarizeVerificationLogsInputSchema,
    outputSchema: SummarizeVerificationLogsOutputSchema,
  },
  async input => {
    try {
      // Attempt to parse the JSON string.
      JSON.parse(input.logs);
    } catch (e: any) {
      throw new Error(`Invalid JSON format: ${e.message}`);
    }
    const {output} = await prompt(input);
    return output!;
  }
);
