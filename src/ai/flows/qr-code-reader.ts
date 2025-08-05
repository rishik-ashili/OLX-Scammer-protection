'use server';

/**
 * @fileOverview A Genkit flow for reading and parsing QR code images.
 * This flow is now a fallback and primarily for text-based QR data parsing if needed,
 * as the client-side handles direct image scanning.
 *
 * - readQrCode - A function that takes a raw data string and returns parsed QR code data.
 * - QrCodeReaderInput - The input type for the readQrCode function.
 * - QrCodeReaderOutput - The return type for the readQrCode function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const QrCodeReaderInputSchema = z.object({
  rawData: z.string().describe('The raw data string from a QR code.'),
});
export type QrCodeReaderInput = z.infer<typeof QrCodeReaderInputSchema>;

const QrCodeReaderOutputSchema = z.object({
  rawData: z.string().describe('The raw data string decoded from the QR code.'),
  upiId: z.string().optional().describe('The UPI ID found in the QR code data, if any.'),
  name: z.string().optional().describe('The name of the payee, if found.'),
  phoneNumber: z.string().optional().describe('A 10-digit phone number, if found.'),
});
export type QrCodeReaderOutput = z.infer<typeof QrCodeReaderOutputSchema>;

export async function readQrCode(input: QrCodeReaderInput): Promise<QrCodeReaderOutput> {
  return qrCodeReaderFlow(input);
}

const prompt = ai.definePrompt({
  name: 'qrCodeReaderPrompt',
  input: { schema: QrCodeReaderInputSchema },
  output: { schema: QrCodeReaderOutputSchema },
  prompt: `You are a data parser. Analyze the provided raw data string from a QR code.
  
  1. The raw data is the primary source.
  2. Analyze the raw data. It's likely a UPI payment string.
  3. From the raw data, parse out the following information if available:
     - The payee's name (often found in a parameter like 'pn' or 'payeeName').
     - The UPI ID (looks like an email address, e.g., 'user@bank', in a 'pa' parameter).
     - A 10-digit phone number.
     
  Return the original rawData along with the parsed fields.

  Raw Data: {{{rawData}}}`,
});

const qrCodeReaderFlow = ai.defineFlow(
  {
    name: 'qrCodeReaderFlow',
    inputSchema: QrCodeReaderInputSchema,
    outputSchema: QrCodeReaderOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('Failed to get a response from the model.');
    }
    // Ensure rawData is always returned from the input
    return { ...output, rawData: input.rawData };
  }
);
