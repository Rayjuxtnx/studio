
'use server';

/**
 * @fileOverview An AI agent for assessing credit risk.
 *
 * - assessCreditRisk - A function that provides a credit risk assessment for a user.
 * - CreditRiskInput - The input type for the assessCreditRisk function.
 * - CreditRiskOutput - The return type for the assessCreditRisk function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { geminiPro } from '@genkit-ai/googleai';

const CreditRiskInputSchema = z.object({
  userId: z.string().describe("The user's unique identifier."),
  transactionHistory: z
    .string()
    .describe('A summary of the user\'s recent transaction history.'),
  loanHistory: z
    .string()
    .describe("The user's past borrowing and repayment history."),
  timeOnPlatformInMonths: z
    .number()
    .describe('How long the user has been on the platform, in months.'),
  kycStatus: z
    .enum(['verified', 'pending', 'unverified'])
    .describe('The KYC verification status of the user.'),
});
export type CreditRiskInput = z.infer<typeof CreditRiskInputSchema>;

const CreditRiskOutputSchema = z.object({
  riskScore: z
    .number()
    .describe('A numerical score from 0 to 100, where 0 is lowest risk and 100 is highest risk.'),
  riskLevel: z
    .enum(['Low', 'Medium', 'High', 'Very High'])
    .describe('The categorical risk level.'),
  justification: z
    .string()
    .describe('A brief justification for the assigned risk score and level.'),
});
export type CreditRiskOutput = z.infer<typeof CreditRiskOutputSchema>;

export async function assessCreditRisk(
  input: CreditRiskInput
): Promise<CreditRiskOutput> {
  return creditRiskFlow(input);
}

const prompt = ai.definePrompt({
  name: 'creditRiskPrompt',
  input: { schema: CreditRiskInputSchema },
  output: { schema: CreditRiskOutputSchema },
  model: 'googleai/gemini-2.0-flash',
  prompt: `You are a credit risk analyst for an African e-commerce and services marketplace called Shop Za Africa.
  
  Your task is to assess the creditworthiness of a user based on the data provided. Provide a risk score from 0 (very low risk) to 100 (very high risk) and a brief justification.
  
  Consider these factors:
  - Verified KYC is a strong positive signal.
  - A longer time on the platform is positive.
  - Consistent, positive transaction history is a good sign.
  - A history of successful loan repayments is a very strong positive signal. Any defaults are a major red flag.
  - Users with no history are inherently higher risk.

  User ID: {{{userId}}}
  KYC Status: {{{kycStatus}}}
  Time on Platform: {{{timeOnPlatformInMonths}}} months
  Transaction History: {{{transactionHistory}}}
  Loan History: {{{loanHistory}}}
  
  Please provide your assessment.`,
});

const creditRiskFlow = ai.defineFlow(
  {
    name: 'creditRiskFlow',
    inputSchema: CreditRiskInputSchema,
    outputSchema: CreditRiskOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
