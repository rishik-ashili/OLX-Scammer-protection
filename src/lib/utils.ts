import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { QrCodeData } from './types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function parseQrCodeData(rawData: string): QrCodeData {
  const data: QrCodeData = { rawData };
  try {
    const url = new URL(rawData);
    if (url.protocol === 'upi:') {
      data.upiId = url.searchParams.get('pa') || undefined;
      data.name = url.searchParams.get('pn') || undefined;
      // Basic phone number regex, assuming it's part of the UPI ID or a separate param
      const phoneRegex = /(\d{10})/;
      const match = rawData.match(phoneRegex);
      if (match) {
        data.phoneNumber = match[1];
      }
    }
  } catch (e) {
    // Not a valid URL, just return raw data
  }
  return data;
}
