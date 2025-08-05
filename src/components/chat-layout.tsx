'use client';

import type { ChangeEvent, FormEvent, RefObject } from 'react';
import { useEffect, useRef } from 'react';
import { Bot, Paperclip, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import type { Message } from '@/lib/types';
import ChatMessage from './chat-message';
import SuggestionChips from './suggestion-chips';
import { Label } from './ui/label';

interface ChatLayoutProps {
  messages: Message[];
  input: string;
  handleInputChange: (e: ChangeEvent<HTMLInputElement>) => void;
  handleSubmit: (e: FormEvent<HTMLFormElement>) => void;
  isLoading: boolean;
  suggestions: string[];
  handleSuggestionClick: (suggestion: string) => void;
  handleFileUpload: (file: File) => void;
  formRef: RefObject<HTMLFormElement>;
}

export default function ChatLayout({
  messages,
  input,
  handleInputChange,
  handleSubmit,
  isLoading,
  suggestions,
  handleSuggestionClick,
  handleFileUpload,
  formRef
}: ChatLayoutProps) {
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages]);

  const showSuggestions = !isLoading && 
    messages.length > 0 && 
    (messages.length === 1 || (messages[messages.length - 1].role === 'assistant' && !messages.some(m => m.content.toLowerCase().includes('sell'))));

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  return (
    <div className="flex flex-col h-screen max-h-screen">
      <header className="bg-primary text-primary-foreground shadow-md p-4 flex items-center">
        <Bot className="h-8 w-8 mr-3" />
        <h1 className="text-2xl font-bold font-headline">OLX Chatbot Assistant</h1>
      </header>
      
      <ScrollArea className="flex-1 overflow-y-auto" ref={scrollAreaRef}>
        <div className="p-4 md:p-6 space-y-6">
          {messages.map(m => (
            <ChatMessage key={m.id} message={m} />
          ))}
          {isLoading && messages[messages.length - 1]?.role === 'user' && (
            <ChatMessage
              message={{
                id: messages.length,
                role: 'assistant',
                content: '...',
              }}
            />
          )}
        </div>
      </ScrollArea>
      
      <div className="border-t bg-background/80 backdrop-blur-sm p-4">
        <div className="container mx-auto max-w-3xl">
          {showSuggestions && (
            <SuggestionChips
              suggestions={suggestions}
              onSuggestionClick={handleSuggestionClick}
            />
          )}
          <form
            ref={formRef}
            onSubmit={handleSubmit}
            className="flex items-center gap-3"
          >
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading}
              aria-label="Upload QR Code"
            >
              <Paperclip className="h-5 w-5" />
            </Button>
            <Input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept="image/*"
            />
            <Input
              value={input}
              onChange={handleInputChange}
              placeholder="Ask about buying, selling, or prices..."
              className="flex-1 text-base"
              disabled={isLoading}
              aria-label="Chat input"
            />
            <Button
              type="submit"
              size="icon"
              disabled={isLoading || !input.trim()}
              aria-label="Send message"
            >
              <Send className="h-5 w-5" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
