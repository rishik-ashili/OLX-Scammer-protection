'use server';

/**
 * @fileOverview Provides context-aware product recommendations based on user input.
 *
 * - getContextAwareRecommendations - A function that returns product recommendations with details and prices.
 * - ContextAwareRecommendationsInput - The input type for the getContextAwareRecommendations function.
 * - ContextAwareRecommendationsOutput - The return type for the getContextAwareRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ContextAwareRecommendationsInputSchema = z.object({
  userInput: z.string().describe('The user input or query.'),
});
export type ContextAwareRecommendationsInput = z.infer<typeof ContextAwareRecommendationsInputSchema>;

const ContextAwareRecommendationsOutputSchema = z.object({
  recommendations: z.array(
    z.object({
      productName: z.string().describe('The name of the product.'),
      details: z.string().describe('A description of the product.'),
      startingPrice: z.string().describe('The starting price of the product in Rupees (e.g., "Rs. 50,000").'),
    })
  ).describe('A list of product recommendations based on the user input.'),
});
export type ContextAwareRecommendationsOutput = z.infer<typeof ContextAwareRecommendationsOutputSchema>;

export async function getContextAwareRecommendations(input: ContextAwareRecommendationsInput): Promise<ContextAwareRecommendationsOutput> {
  return contextAwareRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'contextAwareRecommendationsPrompt',
  input: {schema: ContextAwareRecommendationsInputSchema},
  output: {schema: ContextAwareRecommendationsOutputSchema},
  prompt: `You are an OLX virtual assistant. Based on the user's input, provide relevant product recommendations from the OLX platform, including details and starting prices in Rupees (Rs.).\n\nUser Input: {{{userInput}}}\n\nRespond with product recommendations in a JSON format. Each product object in the recommendations array should contain the productName, details, and startingPrice. If the user asks for something not product related, just return an empty array.\n\nExample output:\n{
  "recommendations": [
    {
      "productName": "iPhone 13",
      "details": "Used, 128GB, excellent condition",
      "startingPrice": "Rs. 40,000"
    },
    {
      "productName": "Samsung Galaxy S21",
      "details": "New, 256GB, sealed box",
      "startingPrice": "Rs. 48,000"
    }
  ]
}`,
});

const contextAwareRecommendationsFlow = ai.defineFlow(
  {
    name: 'contextAwareRecommendationsFlow',
    inputSchema: ContextAwareRecommendationsInputSchema,
    outputSchema: ContextAwareRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
