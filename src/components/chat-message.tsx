import Image from 'next/image';
import { Bot, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Message } from '@/lib/types';
import ProductRecommendationCard from './product-recommendation-card';

interface ChatMessageProps {
  message: Message;
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';
  const Icon = isUser ? User : Bot;

  return (
    <div
      className={cn(
        'flex items-start gap-3 animate-in fade-in duration-500',
        isUser ? 'justify-end' : 'justify-start'
      )}
    >
      {!isUser && (
        <div className="bg-primary text-primary-foreground rounded-full p-2">
          <Icon className="h-5 w-5" />
        </div>
      )}
      <div
        className={cn(
          'max-w-xl w-full rounded-lg px-4 py-3 shadow-sm',
          isUser
            ? 'bg-primary text-primary-foreground'
            : 'bg-card'
        )}
      >
        <p className="text-base whitespace-pre-wrap">{message.content}</p>
        {message.recommendations && message.recommendations.length > 0 && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            {message.recommendations.map((product, index) => (
              <ProductRecommendationCard key={index} product={product} />
            ))}
          </div>
        )}
        {message.qrCode && (
           <div className="mt-4">
             <Image
               src={message.qrCode}
               alt="QR Code for payment"
               width={200}
               height={200}
               className="rounded-lg object-cover"
             />
           </div>
        )}
      </div>
      {isUser && (
        <div className="bg-secondary text-secondary-foreground rounded-full p-2">
          <Icon className="h-5 w-5" />
        </div>
      )}
    </div>
  );
}
