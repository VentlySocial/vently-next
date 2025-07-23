'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { X, MessageCircle, Send, Maximize2, Minimize2 } from 'lucide-react';
import { ChatMessage } from '@/dal/services/chat-service';
import { useCallback } from 'react';
import {  
  createNewConversation,
  sendMessage,
} from '@/app/_actions/chat-actions';
import { cn } from '@/lib/utils';
import { Input } from './ui/input';
import { VentlyLogo } from './vently-logo';
import { VentlyButton } from './vently-button';
import { ChatMessageText } from './chat-message-text';

interface VentlyChatProps {
  className?: string;
  onExpandChanged?: (isExpanded: boolean) => void;
}

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    function handleResize() {
      setIsMobile(window.innerWidth < 640);
    }
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  return isMobile;
}

export function VentlyChat({ className, onExpandChanged }: VentlyChatProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingResponse, setIsGeneratingResponse] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isMobile = useIsMobile();

  const updateExpanded = useCallback((isExpanded: boolean) => {
    console.log("updateExpanded", isExpanded);
    setIsExpanded(isExpanded);
    onExpandChanged?.(isExpanded);
  }, [onExpandChanged]);

  // Always expanded on mobile
  useEffect(() => {
    updateExpanded(isExpanded);
  }, [isMobile, isExpanded, onExpandChanged, updateExpanded]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) inputRef.current.focus();
  }, [isOpen, isExpanded]);

  function scrollToBottom() {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }

  const handleOpenChat = async () => {
    if (!isOpen) {
      if (isMobile) {
        setIsExpanded(true);
        onExpandChanged?.(true);
      }
      setIsOpen(true);
      
      if (!conversationId) {
        setIsLoading(true);
        try {
          const result = await createNewConversation();
          if (result.success) setConversationId(result.conversationId);
        } catch (error) {
          console.error('Failed to create conversation:', error);
        } finally {
          setIsLoading(false);
        }
      }
    } else {
      setIsOpen(false);
      if (isMobile) {
        setIsExpanded(false);
        onExpandChanged?.(false);
      }
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !conversationId || isGeneratingResponse) return;

    const userMessage = inputValue.trim();
    setInputValue('');
    setIsGeneratingResponse(true);

    const userMsg: ChatMessage = {
      id: `user_${Date.now()}`,
      content: userMessage,
      role: 'user',
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const result = await sendMessage(conversationId, userMessage);
      if (result.success) {
        const aiMsg: ChatMessage = {
          id: `ai_${Date.now()}`,
          content: result.aiResponse,
          role: 'assistant',
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, aiMsg]);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      const errorMsg: ChatMessage = {
        id: `error_${Date.now()}`,
        content: 'Sorry, I encountered an error. Please try again.',
        role: 'assistant',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsGeneratingResponse(false);
    }
  };

  function handleKeyPress(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  }

  // Responsive sizing for chat window
  const cardClass = isMobile
    ? 'fixed inset-0 z-550 w-full h-full max-w-none max-h-none rounded-none'
    : isExpanded
      ? 'fixed inset-0 z-550 w-[75%] mx-auto my-auto h-[75%] max-w-none max-h-none rounded-none'
      : 'absolute bottom-20 right-0 w-80 min-h-[400px] max-h-96 rounded-lg';

  return (
    <div className={cn('fixed bottom-6 right-6 z-50', className)}>
      {/* Chat Window */}
      {isOpen && (<>
        {(isExpanded || isMobile) && (
          <div className="fixed inset-0 z-50 w-full h-full bg-black/80" />
        )}
        <Card
          className={cn(
            cardClass,
            'dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-600 shadow-xl flex flex-col p-0 transition-all duration-300'
          )}
        >
          {/* Header */}
          <div className='flex items-center justify-between p-4 border-b border-neutral-200 dark:border-neutral-800'>
            <div className='flex items-center gap-2'>
              <div className='w-2 h-2 bg-green-500 rounded-full animate-pulse'></div>
              <h3 className='font-semibold text-sm'>Vently AI</h3>
            </div>
            <div className='flex items-center gap-1'>
              {!isMobile && (
                <Button
                  variant='ghost'
                  size='icon'
                  aria-label={isExpanded ? 'Minimize chat' : 'Expand chat'}
                  onClick={() => {
                    if (isMobile) {
                      setIsExpanded(false);
                      updateExpanded(false);
                      onExpandChanged?.(false);
                     } else {
                      const newIsExpanded = !isExpanded;
                      updateExpanded(newIsExpanded);
                      onExpandChanged?.(newIsExpanded);
                    }
                  }}
                  className='h-6 w-6'
                >
                  {isExpanded ? (
                    <Minimize2 className='h-4 w-4' />
                  ) : (
                    <Maximize2 className='h-4 w-4' />
                  )}
                </Button>
              )}
              <Button
                variant='ghost'
                size='icon'
                onClick={() => {
                  setIsOpen(false);
                  onExpandChanged?.(false);
                  updateExpanded(false);
                }}
                className='h-6 w-6'
                aria-label='Close chat'
              >
                <X className='h-4 w-4' />
              </Button>
            </div>
          </div>

          {/* Messages */}
          <div
            className={cn(
              'flex-1 overflow-y-auto p-4 space-y-3',
              '[&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-300',
              'dark:[&::-webkit-scrollbar-track]:bg-neutral-700 dark:[&::-webkit-scrollbar-thumb]:bg-neutral-500'
            )}
          >
            {messages.length === 0 && !isLoading && (
              <div className='text-center text-sm text-muted-foreground py-8'>
                <MessageCircle className='h-8 w-8 mx-auto mb-2 text-purple-300' />
                <p className='text-sm text-purple-300'>Ask me about events, venues, or nightlife in SF!</p>
              </div>
            )}

            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'flex',
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                )}
              >
                <div
                  className={cn(
                    'max-w-[80%] rounded-lg px-3 py-2 text-sm',
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-foreground'
                  )}
                >
                 <ChatMessageText text={message.content} />
                </div>
              </div>
            ))}

            {isGeneratingResponse && (
              <div className='flex justify-start'>
                <div className='bg-muted text-foreground rounded-lg px-3 py-2 text-sm'>
                  <div className='flex items-center gap-1'>
                    <div className='w-2 h-2 bg-current rounded-full animate-bounce'></div>
                    <div
                      className='w-2 h-2 bg-current rounded-full animate-bounce'
                      style={{ animationDelay: '0.1s' }}
                    ></div>
                    <div
                      className='w-2 h-2 bg-current rounded-full animate-bounce'
                      style={{ animationDelay: '0.2s' }}
                    ></div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className='p-4 border-t border-neutral-200 dark:border-neutral-800'>
            <div className='flex gap-2 items-center'>
              <Input
                ref={inputRef}
                type='text'
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder='Type your message...'
                disabled={isGeneratingResponse || isLoading}
                className='flex-1 px-3 py-2 text-sm bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent disabled:opacity-50'
              />
              <VentlyButton
                onClick={handleSendMessage}
                disabled={
                  !inputValue.trim() || isGeneratingResponse || isLoading
                }
                className='h-8 w-8'
                aria-label='Send message'
              >
                <Send className='h-4 w-4' />
              </VentlyButton>
            </div>
          </div>
        </Card>
      </>)}

      {/* Chat Icon Button */}
      <Button
        onClick={handleOpenChat}
        size='icon'
        className={cn(
          'h-14 w-14 rounded-full shadow-lg transition-all duration-200',
          'bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500',
          'hover:from-purple-600 hover:via-pink-600 hover:to-orange-600',
          'hover:scale-110 hover:shadow-xl p-3',
          'text-white border-0 flex items-center justify-center',
          isOpen &&
            'bg-gradient-to-br from-purple-600 via-pink-600 to-orange-600',
          isMobile && 'bottom-6 right-6 sm:bottom-6 sm:right-6'
        )}
        aria-label='Open chat'
      >
          <VentlyLogo isWhite={true} size={50} />
      </Button>
    </div>
  );
}
