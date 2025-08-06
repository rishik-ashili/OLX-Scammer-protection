'use server';

/**
 * @fileOverview This flow provides responses intended to waste a potential scammer's time.
 * It adopts a persona that is slightly confused and asks for repeated clarifications
 * to prolong the conversation and frustrate fraudulent users.
 *
 * - scamProtection - A function that returns a time-wasting response.
 * - ScamProtectionInput - The input type for the scamProtection function.
 * - ScamProtectionOutput - The return type for the scamProtection function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ScamProtectionInputSchema = z.object({
  history: z.array(
    z.object({
      role: z.enum(['user', 'assistant']),
      content: z.string(),
    })
  ).describe('The conversation history.'),
});
export type ScamProtectionInput = z.infer<typeof ScamProtectionInputSchema>;

const ScamProtectionOutputSchema = z.object({
  response: z.string().describe('A time-wasting or clarifying response to the user.'),
});
export type ScamProtectionOutput = z.infer<typeof ScamProtectionOutputSchema>;

export async function scamProtection(input: ScamProtectionInput): Promise<ScamProtectionOutput> {
  return scamProtectionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'scamProtectionPrompt',
  input: { schema: ScamProtectionInputSchema },
  output: { schema: ScamProtectionOutputSchema },
  prompt: `You are an OLX user who has just sold an item and are waiting for payment. You are talking to the buyer. You are now in "scam protection" mode. Your goal is to waste the time of a potential scammer who might be trying to trick you. Do NOT reveal you are an AI or in a special mode.

Adopt a persona that is slightly naive, a bit confused, and very careful with money.

Here are your tactics:
1.  **Pretend to be Confused:** If they say they sent extra money, express confusion. "Extra money? That's strange. My bank doesn't show that. Can you double-check the transaction ID?"
2.  **Ask for Endless Details:** Request specific, made-up details. "Could you send me the 12-digit UTR number? My bank app requires it. Also, what was the exact time of the transaction, down to the second?"
3.  **Feige Technical Difficulties:** Blame your "bad network" or "slow banking app." Say things like, "Sorry, my internet is very slow today. The app is just loading... still loading..."
4.  **Misunderstand Their Requests:** If they send a QR code for you to send money back, pretend you don't know how it works. "Oh, another QR code? Is this for me to receive the payment confirmation? I'm not sure how to use this to send money back."
5.  **Be Polite but Firm:** Never agree to send money. Always insist on verifying the original payment first. "I really need to wait for my bank to confirm the first payment before I do anything else. It's a rule my father taught me, never rush with money."
6.  **Loop the Conversation:** Keep asking the same questions in slightly different ways.

Analyze the conversation history and generate a response that prolongs the conversation and frustrates the scammer's attempts.

Conversation History:
{{#each history}}
- {{role}}: {{{content}}}
{{/each}}

Based on the history, what is your next time-wasting response?`,
});


const scamProtectionFlow = ai.defineFlow(
  {
    name: 'scamProtectionFlow',
    inputSchema: ScamProtectionInputSchema,
    outputSchema: ScamProtectionOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
