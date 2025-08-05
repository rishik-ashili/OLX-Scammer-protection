export interface ProductRecommendation {
  productName: string;
  details: string;
  startingPrice: string;
}

export interface QrCodeData {
  rawData: string;
  upiId?: string;
  name?: string;
  phoneNumber?: string;
}

export interface Message {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  recommendations?: ProductRecommendation[];
  qrCode?: string;
  qrCodeData?: QrCodeData;
}
