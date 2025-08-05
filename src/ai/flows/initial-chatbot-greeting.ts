'use server';

/**
 * @fileOverview This file defines the Genkit flow for the initial chatbot greeting.
 *
 * It includes:
 * - initialChatbotGreeting: A function that returns the initial greeting message from the chatbot.
 * - InitialChatbotGreetingInput: The input type for the initialChatbotGreeting function (currently void).
 * - InitialChatbotGreetingOutput: The return type for the initialChatbotGreeting function (a string).
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const InitialChatbotGreetingInputSchema = z.void();
export type InitialChatbotGreetingInput = z.infer<typeof InitialChatbotGreetingInputSchema>;

const InitialChatbotGreetingOutputSchema = z.string();
export type InitialChatbotGreetingOutput = z.infer<typeof InitialChatbotGreetingOutputSchema>;

export async function initialChatbotGreeting(): Promise<string> {
  return initialChatbotGreetingFlow();
}

const prompt = ai.definePrompt({
  name: 'initialChatbotGreetingPrompt',
  prompt: `Hello! I'm your OLX virtual assistant. I'm here to help you with buying, selling, or finding out prices for products on OLX. How can I assist you today?`,
});

const initialChatbotGreetingFlow = ai.defineFlow(
  {
    name: 'initialChatbotGreetingFlow',
    inputSchema: InitialChatbotGreetingInputSchema,
    outputSchema: InitialChatbotGreetingOutputSchema,
  },
  async () => {
    const {output} = await ai.generate({
      prompt: { text: prompt.prompt },
      model: ai.model,
    });
    return output as string;
  }
);
