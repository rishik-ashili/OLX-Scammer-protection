'use server';

/**
 * @fileOverview A Genkit flow for reading and parsing QR code images.
 *
 * - readQrCode - A function that takes an image data URI and returns the parsed QR code data.
 * - QrCodeReaderInput - The input type for the readQrCode function.
 * - QrCodeReaderOutput - The return type for the readQrCode function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const QrCodeReaderInputSchema = z.object({
  imageDataUri: z
    .string()
    .describe(
      "An image of a QR code, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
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
  prompt: `You are a QR code reader. Analyze the provided image to find a QR code. 
  
  1. Decode the QR code and extract the raw data string.
  2. Analyze the raw data. It's likely a UPI payment string.
  3. From the raw data, parse out the following information if available:
     - The payee's name (often found in a parameter like 'pn' or 'payeeName').
     - The UPI ID (looks like an email address, e.g., 'user@bank').
     - A 10-digit phone number.
     
  If you cannot find a QR code or decode it, return an empty object for all fields.

  Image: {{media url=imageDataUri}}`,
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
    return output;
  }
);
