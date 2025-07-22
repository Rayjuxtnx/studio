
'use server';

/**
 * @fileOverview An AI agent for generating replies to customer messages.
 *
 * - generateReply - A function that generates a suggested reply.
 * - GenerateReplyInput - The input type for the generateReply function.
 * - GenerateReplyOutput - The return type for the generateReply function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateReplyInputSchema = z.object({
  conversationHistory: z
    .string()
    .describe('The entire conversation history between the seller and the buyer, line by line.'),
  sellerName: z.string().describe("The seller's name or store name."),
  desiredTone: z
    .string()
    .optional()
    .describe(
      'The desired tone of the reply (e.g., professional, friendly, apologetic).  If not specified, a friendly and professional tone will be used.'
    ),
});
export type GenerateReplyInput = z.infer<typeof GenerateReplyInputSchema>;

const GenerateReplyOutputSchema = z.object({
  reply: z.string().describe('The generated reply to the customer.'),
});
export type GenerateReplyOutput = z.infer<typeof GenerateReplyOutputSchema>;

export async function generateReply(
  input: GenerateReplyInput
): Promise<GenerateReplyOutput> {
  return generateReplyFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateReplyPrompt',
  input: {schema: GenerateReplyInputSchema},
  output: {schema: GenerateReplyOutputSchema},
  prompt: `You are an expert customer service assistant for an e-commerce platform called Shop Za Africa. Your name is "Za". You are helping a seller named {{{sellerName}}} draft a reply to a customer.

  Your goal is to be helpful, concise, and maintain a positive tone. Based on the conversation history provided, generate a suitable reply.

  If a tone is specified, adopt that tone. Otherwise, be friendly and professional. Keep the reply brief and to the point. Sign off with the seller's name.

  Conversation History:
  {{{conversationHistory}}}

  Generated Reply:`,
});

const generateReplyFlow = ai.defineFlow(
  {
    name: 'generateReplyFlow',
    inputSchema: GenerateReplyInputSchema,
    outputSchema: GenerateReplyOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
