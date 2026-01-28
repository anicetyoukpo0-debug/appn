'use server';

/**
 * @fileOverview Provides insights from a document based on user questions.
 *
 * - getDocumentInsights - A function that processes a document and answers user questions.
 * - GetDocumentInsightsInput - The input type for the getDocumentInsights function.
 * - GetDocumentInsightsOutput - The return type for the getDocumentInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetDocumentInsightsInputSchema = z.object({
  documentDataUri: z
    .string()
    .describe(
      "A document, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  question: z.string().describe('The question about the document.'),
});
export type GetDocumentInsightsInput = z.infer<typeof GetDocumentInsightsInputSchema>;

const GetDocumentInsightsOutputSchema = z.object({
  answer: z.string().describe('The answer to the question about the document.'),
});
export type GetDocumentInsightsOutput = z.infer<typeof GetDocumentInsightsOutputSchema>;

export async function getDocumentInsights(input: GetDocumentInsightsInput): Promise<GetDocumentInsightsOutput> {
  return getDocumentInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getDocumentInsightsPrompt',
  input: {schema: GetDocumentInsightsInputSchema},
  output: {schema: GetDocumentInsightsOutputSchema},
  prompt: `You are a helpful AI assistant. Use the document provided to answer the question.

Document:
{{media url=documentDataUri}}

Question: {{{question}}}

Answer: `,
});

const getDocumentInsightsFlow = ai.defineFlow(
  {
    name: 'getDocumentInsightsFlow',
    inputSchema: GetDocumentInsightsInputSchema,
    outputSchema: GetDocumentInsightsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
