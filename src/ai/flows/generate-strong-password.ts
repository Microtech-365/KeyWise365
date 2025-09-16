'use server';

/**
 * @fileOverview Generates strong, unique passwords based on user-defined criteria.
 *
 * - generateStrongPassword - A function that generates a strong password.
 * - GenerateStrongPasswordInput - The input type for the generateStrongPassword function.
 * - GenerateStrongPasswordOutput - The return type for the generateStrongPassword function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateStrongPasswordInputSchema = z.object({
  length: z.number().describe('The desired length of the password.').default(16),
  includeLowercase: z.boolean().describe('Whether to include lowercase characters.').default(true),
  includeUppercase: z.boolean().describe('Whether to include uppercase characters.').default(true),
  includeNumbers: z.boolean().describe('Whether to include numbers.').default(true),
  includeSymbols: z.boolean().describe('Whether to include symbols.').default(true),
});

export type GenerateStrongPasswordInput = z.infer<
  typeof GenerateStrongPasswordInputSchema
>;

const GenerateStrongPasswordOutputSchema = z.object({
  password: z.string().describe('The generated strong password.'),
});

export type GenerateStrongPasswordOutput = z.infer<
  typeof GenerateStrongPasswordOutputSchema
>;

export async function generateStrongPassword(
  input: GenerateStrongPasswordInput
): Promise<GenerateStrongPasswordOutput> {
  return generateStrongPasswordFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateStrongPasswordPrompt',
  input: {schema: GenerateStrongPasswordInputSchema},
  output: {schema: GenerateStrongPasswordOutputSchema},
  prompt: `You are a password generator. Generate a strong and unique password based on the following criteria:

Length: {{{length}}}
Include lowercase characters: {{#if includeLowercase}}Yes{{else}}No{{/if}}
Include uppercase characters: {{#if includeUppercase}}Yes{{else}}No{{/if}}
Include numbers: {{#if includeNumbers}}Yes{{else}}No{{/if}}
Include symbols: {{#if includeSymbols}}Yes{{else}}No{{/if}}

The generated password should meet the specified criteria and be as random as possible.`,
});

const generateStrongPasswordFlow = ai.defineFlow(
  {
    name: 'generateStrongPasswordFlow',
    inputSchema: GenerateStrongPasswordInputSchema,
    outputSchema: GenerateStrongPasswordOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
