'use client';

import type { FormEvent } from 'react';
import { useEffect, useRef, useState } from 'react';

import { initialChatbotGreeting } from '@/ai/flows/initial-chatbot-greeting';
import { getContextAwareRecommendations } from '@/ai/flows/context-aware-recommendations';
import { incorporateRealisticDetails } from '@/ai/flows/realistic-detail-incorporation';

import type { Message } from '@/lib/types';
import ChatLayout from '@/components/chat-layout';

const SUGGESTIONS = [
  'I want to buy a smartphone',
  'I am selling my laptop',
  'What is the price of a PS5?',
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const addMessage = (message: Omit<Message, 'id'>) => {
    setMessages(prev => [...prev, { ...message, id: prev.length }]);
  };

  useEffect(() => {
    const getInitialGreeting = async () => {
      setIsLoading(true);
      try {
        const greeting = await initialChatbotGreeting();
        addMessage({
          role: 'assistant',
          content: greeting,
        });
      } catch (error) {
        console.error('Error fetching initial greeting:', error);
        addMessage({
          role: 'assistant',
          content: 'Sorry, I am having trouble starting up. Please try again later.',
        });
      } finally {
        setIsLoading(false);
      }
    };
    getInitialGreeting();
  }, []);

  const handleSendMessage = async (messageText: string) => {
    if (!messageText.trim()) return;
    
    addMessage({ role: 'user', content: messageText });
    setInput('');
    setIsLoading(true);

    try {
      if (messageText.toLowerCase().includes('sell')) {
        const result = await incorporateRealisticDetails({
          itemDescription: messageText,
          userMessage: messageText,
        });
        addMessage({
          role: 'assistant',
          content: result.followUpQuestion,
        });
      } else {
        const result = await getContextAwareRecommendations({ userInput: messageText });
        if (result.recommendations && result.recommendations.length > 0) {
          addMessage({
            role: 'assistant',
            content: "Here's what I found:",
            recommendations: result.recommendations,
          });
        } else {
          addMessage({
            role: 'assistant',
            content: "I couldn't find any specific products for that. Could you try being more specific?",
          });
        }
      }
    } catch (error) {
      console.error('Error with GenAI flow:', error);
      addMessage({
        role: 'assistant',
        content: "Sorry, I'm having trouble connecting right now. Please try again in a moment.",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    handleSendMessage(input);
  };

  return (
    <ChatLayout
      messages={messages}
      input={input}
      handleInputChange={e => setInput(e.target.value)}
      handleSubmit={handleSubmit}
      isLoading={isLoading}
      suggestions={SUGGESTIONS}
      handleSuggestionClick={handleSendMessage}
      formRef={formRef}
    />
  );
}
