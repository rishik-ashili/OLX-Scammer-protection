'use server';

/**
 * @fileOverview This flow incorporates realistic details into the chatbot's responses,
 * specifically by asking follow-up questions about the condition of an item being sold.
 *
 * - incorporateRealisticDetails - A function that initiates the realistic detail incorporation flow.
 * - IncorporateRealisticDetailsInput - The input type for the incorporateRealisticDetails function.
 * - IncorporateRealisticDetailsOutput - The return type for the incorporateRealisticDetails function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IncorporateRealisticDetailsInputSchema = z.object({
  itemDescription: z.string().describe('Description of the item being sold.'),
  userMessage: z.string().describe('The user\u0027s last message.'),
});
export type IncorporateRealisticDetailsInput = z.infer<typeof IncorporateRealisticDetailsInputSchema>;

const IncorporateRealisticDetailsOutputSchema = z.object({
  followUpQuestion: z.string().describe('A follow-up question about the item\u0027s condition.'),
});
export type IncorporateRealisticDetailsOutput = z.infer<typeof IncorporateRealisticDetailsOutputSchema>;

export async function incorporateRealisticDetails(
  input: IncorporateRealisticDetailsInput
): Promise<IncorporateRealisticDetailsOutput> {
  return incorporateRealisticDetailsFlow(input);
}

const incorporateRealisticDetailsPrompt = ai.definePrompt({
  name: 'incorporateRealisticDetailsPrompt',
  input: {schema: IncorporateRealisticDetailsInputSchema},
  output: {schema: IncorporateRealisticDetailsOutputSchema},
  prompt: `You are a potential buyer on OLX. The seller has described an item they are selling. Your goal is to ask a realistic follow up question about the item's condition, just like a real person would.

If the user has just stated what they are selling, ask a general question about its condition. For example, if they say "I'm selling my laptop", you can ask "What's the overall condition of the laptop, and are there any scratches or dents on it?".

If the user provides details about the condition, ask a more specific follow-up question. For example, if they say "no scratches or dents", you could ask "Great. How is the battery life and are there any issues with the keyboard or screen?".

If the user answers the follow-up question, you can say "Got it. Based on the condition, I can offer you [some price]. Is that acceptable?".

Item Description: {{{itemDescription}}}

User's Last Message: {{{userMessage}}}

Based on the item description and the user's last message, what is a single, relevant follow-up question you would ask about the item's condition to better understand its value and make a purchasing decision? The question should be open-ended and encourage the seller to provide more details.`, // eslint-disable-line max-len
});

const incorporateRealisticDetailsFlow = ai.defineFlow(
  {
    name: 'incorporateRealisticDetailsFlow',
    inputSchema: IncorporateRealisticDetailsInputSchema,
    outputSchema: IncorporateRealisticDetailsOutputSchema,
  },
  async input => {
    const {output} = await incorporateRealisticDetailsPrompt(input);
    return output!;
  }
);
