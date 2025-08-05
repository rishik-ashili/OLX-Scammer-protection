import Image from 'next/image';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import type { ProductRecommendation } from '@/lib/types';
import { Badge } from './ui/badge';
import { Tag } from 'lucide-react';

interface ProductRecommendationCardProps {
  product: ProductRecommendation;
}

export default function ProductRecommendationCard({ product }: ProductRecommendationCardProps) {
  return (
    <Card className="flex flex-col overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 animate-in fade-in zoom-in-95 duration-500">
      <CardHeader>
        <Image 
          src="https://placehold.co/600x400"
          alt={product.productName}
          width={600}
          height={400}
          className="rounded-t-lg object-cover"
          data-ai-hint="product image"
        />
        <CardTitle className="text-lg font-bold mt-4">{product.productName}</CardTitle>
        <CardDescription>{product.details}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow"></CardContent>
      <CardFooter>
        <Badge variant="secondary" className="text-base font-semibold text-primary">
          <Tag className="mr-2 h-4 w-4" />
          {product.startingPrice}
        </Badge>
      </CardFooter>
    </Card>
  );
}
