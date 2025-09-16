'use server';

/**
 * @fileOverview A password strength analysis AI agent.
 *
 * - analyzePasswordStrength - A function that handles the password analysis process.
 * - AnalyzePasswordStrengthInput - The input type for the analyzePasswordStrength function.
 * - AnalyzePasswordStrengthOutput - The return type for the analyzePasswordStrength function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzePasswordStrengthInputSchema = z.object({
  password: z.string().describe('The password to analyze.'),
});
export type AnalyzePasswordStrengthInput = z.infer<
  typeof AnalyzePasswordStrengthInputSchema
>;

const AnalyzePasswordStrengthOutputSchema = z.object({
  riskScore: z
    .number()
    .describe(
      'A risk score from 0 to 100, where 0 is very weak and 100 is very strong.'
    ),
  suggestions: z
    .string()
    .describe('Suggestions for improving the password strength.'),
});
export type AnalyzePasswordStrengthOutput = z.infer<
  typeof AnalyzePasswordStrengthOutputSchema
>;

export async function analyzePasswordStrength(
  input: AnalyzePasswordStrengthInput
): Promise<AnalyzePasswordStrengthOutput> {
  return analyzePasswordStrengthFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzePasswordStrengthPrompt',
  input: {schema: AnalyzePasswordStrengthInputSchema},
  output: {schema: AnalyzePasswordStrengthOutputSchema},
  prompt: `You are a security expert analyzing password strength.

You will analyze the provided password and provide a risk score and suggestions for improvement.

Password: {{{password}}}

Analyze the password and provide a risk score and suggestions for improvement.`,
});

const analyzePasswordStrengthFlow = ai.defineFlow(
  {
    name: 'analyzePasswordStrengthFlow',
    inputSchema: AnalyzePasswordStrengthInputSchema,
    outputSchema: AnalyzePasswordStrengthOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
