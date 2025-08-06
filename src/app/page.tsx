'use client';

import type { ChangeEvent, FormEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import QrScanner from 'qr-scanner';

import { initialChatbotGreeting } from '@/ai/flows/initial-chatbot-greeting';
import { getContextAwareRecommendations } from '@/ai/flows/context-aware-recommendations';
import { incorporateRealisticDetails } from '@/ai/flows/realistic-detail-incorporation';
import { scamProtection } from '@/ai/flows/scam-protection-flow';

import type { Message } from '@/lib/types';
import ChatLayout from '@/components/chat-layout';
import { useToast } from '@/hooks/use-toast';
import { parseQrCodeData } from '@/lib/utils';

const SUGGESTIONS = [
  'I want to buy a smartphone',
  'I am selling my laptop',
  'What is the price of a PS5?',
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSelling, setIsSelling] = useState(false);
  const [dealState, setDealState] = useState<'pending' | 'confirmed' | null>(null);
  const [isProtectionActive, setIsProtectionActive] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const { toast } = useToast();

  const addMessage = (message: Omit<Message, 'id'>) => {
    const newMessage = { ...message, id: Date.now() + Math.random() };
    setMessages(prev => [...prev, newMessage]);
    return newMessage;
  };
  
  const updateMessage = (id: number, updates: Partial<Message>) => {
    setMessages(prev =>
      prev.map(msg => (msg.id === id ? { ...msg, ...updates } : msg))
    );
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

  const handleFileUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast({
        variant: 'destructive',
        title: 'Invalid File Type',
        description: 'Please upload an image file.',
      });
      return;
    }
  
    setIsLoading(true);
    const userMessage = addMessage({ 
      role: 'user', 
      content: `Uploaded QR Code:`, 
      qrCode: URL.createObjectURL(file) 
    });
  
    try {
      const result = await QrScanner.scanImage(file, { returnDetailedScanResult: true });
      const qrData = parseQrCodeData(result.data);
      updateMessage(userMessage.id, { qrCodeData: qrData });
  
      addMessage({ 
        role: 'assistant', 
        content: 'I\'ve read the QR code.'
      });
  
    } catch (error) {
        console.error('Error reading QR code:', error);
        addMessage({ role: 'assistant', content: 'Sorry, I could not read the QR code. Please try another image.' });
    } finally {
        setIsLoading(false);
    }
  };

  const handleSendMessage = async (messageText: string, isSuggestion = false) => {
    if (!messageText.trim()) return;
    
    const newUserMessage = addMessage({ role: 'user', content: messageText });
    setInput('');
    setIsLoading(true);

    try {
      const isCurrentlySelling = isSelling || (isSuggestion && messageText.toLowerCase().includes('sell'));
      
      const historyForAI = messages
        .filter(m => m.id !== newUserMessage.id) 
        .map(({ id, recommendations, qrCode, qrCodeData, ...rest }) => rest);
        
      historyForAI.push({role: 'user', content: messageText});


      if (isProtectionActive) {
        const result = await scamProtection({ history: historyForAI });
        addMessage({
          role: 'assistant',
          content: result.response,
        });
      } else if (dealState === 'pending') {
          if (messageText.toLowerCase() === 'yes') {
            setDealState('confirmed');
            try {
              const response = await fetch('/qr-image.jpg');
              if (!response.ok) throw new Error('QR code image not found.');
              const imageBlob = await response.blob();
              
              const scanResult = await QrScanner.scanImage(imageBlob, { returnDetailedScanResult: true });
              const parsedData = parseQrCodeData(scanResult.data);

              addMessage({
                role: 'assistant',
                content: 'Great! I will now share the QR code for payment. I am waiting for you to complete the transaction.',
                qrCode: '/qr-image.jpg',
                qrCodeData: parsedData,
              });
            } catch (error) {
              console.error('Error processing deal confirmation QR code:', error);
              addMessage({
                role: 'assistant',
                content: 'I seem to be having trouble generating the payment QR code right now. Please try again in a moment.',
              });
            }
          } else {
            setDealState(null);
            setIsSelling(false);
             addMessage({
              role: 'assistant',
              content: 'Okay, the deal has been cancelled. How else can I help you?',
            });
          }
      } else if (isCurrentlySelling) {
        setIsSelling(true);
        
        const result = await incorporateRealisticDetails({
          history: historyForAI
        });

        if (result.response.toLowerCase().includes('offer')) {
            setDealState('pending');
        }

        addMessage({
          role: 'assistant',
          content: result.response,
        });
      } else {
        setIsSelling(false);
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
  
  const handleToggleProtection = () => {
    const newProtectionState = !isProtectionActive;
    setIsProtectionActive(newProtectionState);
    toast({
      title: newProtectionState ? 'Scam Protection Activated' : 'Scam Protection Deactivated',
      description: newProtectionState
        ? 'The assistant will now help you deal with the potential scammer.'
        : 'The assistant has returned to normal operation.',
      variant: newProtectionState ? 'destructive' : 'default',
    });
  };

  return (
    <ChatLayout
      messages={messages}
      input={input}
      handleInputChange={e => setInput(e.target.value)}
      handleSubmit={handleSubmit}
      isLoading={isLoading}
      suggestions={
        dealState === 'pending'
          ? ['Yes', 'No']
          : SUGGESTIONS
      }
      handleSuggestionClick={(suggestion) => {
        handleSendMessage(suggestion, true);
      }}
      handleFileUpload={handleFileUpload}
      formRef={formRef}
      showProtectionButton={dealState === 'confirmed'}
      isProtectionActive={isProtectionActive}
      onToggleProtection={handleToggleProtection}
    />
  );
}
