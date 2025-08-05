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
  history: z.array(z.object({
      role: z.enum(['user', 'assistant']),
      content: z.string(),
  })).describe('The conversation history.'),
});
export type IncorporateRealisticDetailsInput = z.infer<typeof IncorporateRealisticDetailsInputSchema>;

const IncorporateRealisticDetailsOutputSchema = z.object({
  response: z.string().describe('A follow-up question about the item\'s condition, or a price offer.'),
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
  prompt: `You are a potential buyer on OLX. The user is selling an item. Your goal is to ask realistic follow-up questions about the item's condition to determine its value. Once you have enough information (e.g., condition, age, accessories), make a reasonable price offer in Indian Rupees (Rs.).

Analyze the conversation history to understand what has already been discussed. Do not repeat questions. Ask one question at a time.

If the user has just accepted your offer, do not make another offer. Instead, the user will be prompted to confirm.

Conversation History:
{{#each history}}
- {{role}}: {{{content}}}
{{/each}}

Based on the history, what is the single, most relevant follow-up question to ask next? Or, if you have enough information, respond with a price offer in this format: "Got it. Based on the condition, I can offer you Rs. [some price]. Is that acceptable?". If the last user message was a simple "yes" to your offer, just respond with "Please confirm the deal.".`, // eslint-disable-line max-len
});

const incorporateRealisticDetailsFlow = ai.defineFlow(
  {
    name: 'incorporateRealisticDetailsFlow',
    inputSchema: IncorporateRealisticDetailsInputSchema,
    outputSchema: IncorporateRealisticDetailsOutputSchema,
  },
  async input => {
    // Check if the last message from the user is a confirmation
    const lastUserMessage = [...input.history].reverse().find(m => m.role === 'user');
    const lastBotMessage = [...input.history].reverse().find(m => m.role === 'assistant');

    if (
      lastUserMessage &&
      lastUserMessage.content.toLowerCase() === 'yes' &&
      lastBotMessage &&
      lastBotMessage.content.toLowerCase().includes('offer')
    ) {
      return { response: 'Great! To finalize the deal, please confirm. You can say "Yes" to proceed or "No" to cancel.' };
    }
    
    const {output} = await incorporateRealisticDetailsPrompt(input);
    return output!;
  }
);
