'use server';

/**
 * @fileOverview An AI agent for generating product descriptions.
 *
 * - generateProductDescription - A function that generates a product description.
 * - GenerateProductDescriptionInput - The input type for the generateProductDescription function.
 * - GenerateProductDescriptionOutput - The return type for the generateProductDescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateProductDescriptionInputSchema = z.object({
  productName: z.string().describe('The name of the product.'),
  productFeatures: z
    .string()
    .describe('A comma-separated list of key features of the product.'),
  targetAudience: z
    .string()
    .describe('The target audience for the product.'),
  keywords: z
    .string()
    .describe(
      'A comma-separated list of keywords related to the product, for SEO.'
    ),
  tone: z
    .string()
    .optional()
    .describe(
      'The desired tone of the product description (e.g., professional, friendly, humorous).  If not specified, a neutral tone will be used.'
    ),
});
export type GenerateProductDescriptionInput = z.infer<
  typeof GenerateProductDescriptionInputSchema
>;

const GenerateProductDescriptionOutputSchema = z.object({
  description: z.string().describe('The generated product description.'),
});
export type GenerateProductDescriptionOutput = z.infer<
  typeof GenerateProductDescriptionOutputSchema
>;

export async function generateProductDescription(
  input: GenerateProductDescriptionInput
): Promise<GenerateProductDescriptionOutput> {
  return generateProductDescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateProductDescriptionPrompt',
  input: {schema: GenerateProductDescriptionInputSchema},
  output: {schema: GenerateProductDescriptionOutputSchema},
  prompt: `You are an expert copywriter specializing in e-commerce product descriptions.  Your goal is to create compelling and informative descriptions that will attract buyers and improve sales. Make it less than 200 words.

  Instructions:
  - Use the provided product features to highlight the benefits of the product.
  - Incorporate the keywords naturally into the description for SEO purposes.
  - Tailor the description to the specified target audience.
  - Adopt the specified tone if provided, otherwise use a neutral, informative tone.

  Product Name: {{{productName}}}
  Product Features: {{{productFeatures}}}
  Target Audience: {{{targetAudience}}}
  Keywords: {{{keywords}}}
  Tone: {{{tone}}}

  Description:`, // No function calls, no asynchronous operations.
});

const generateProductDescriptionFlow = ai.defineFlow(
  {
    name: 'generateProductDescriptionFlow',
    inputSchema: GenerateProductDescriptionInputSchema,
    outputSchema: GenerateProductDescriptionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
