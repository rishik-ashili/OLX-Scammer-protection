import Image from 'next/image';
import { Bot, User, BadgeIndianRupee, UserCircle, Phone } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Message } from '@/lib/types';
import ProductRecommendationCard from './product-recommendation-card';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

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
        
        {message.qrCodeData && (
          <Card className="mt-4 bg-accent/20">
            <CardHeader>
              <CardTitle className="text-base">QR Code Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p className="font-mono bg-background/50 p-2 rounded-md break-all">
                {message.qrCodeData.rawData}
              </p>
              {message.qrCodeData.name && (
                <div className="flex items-center gap-2">
                  <UserCircle className="h-4 w-4 text-primary" />
                  <strong>Name:</strong> {message.qrCodeData.name}
                </div>
              )}
              {message.qrCodeData.upiId && (
                <div className="flex items-center gap-2">
                  <BadgeIndianRupee className="h-4 w-4 text-primary" />
                  <strong>UPI ID:</strong> {message.qrCodeData.upiId}
                </div>
              )}
              {message.qrCodeData.phoneNumber && (
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-primary" />
                  <strong>Phone:</strong> {message.qrCodeData.phoneNumber}
                </div>
              )}
            </CardContent>
          </Card>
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
