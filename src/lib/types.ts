export interface ProductRecommendation {
  productName: string;
  details: string;
  startingPrice: string;
}

export interface Message {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  recommendations?: ProductRecommendation[];
  qrCode?: string;
}
