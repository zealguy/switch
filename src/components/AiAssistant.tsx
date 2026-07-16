import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product } from '../types';

interface AiAssistantProps {
  compareList: Product[];
  onOpenCompare: () => void;
}

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

export default function AiAssistant({ compareList, onOpenCompare }: AiAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm-init',
      role: 'model',
      text: "Hello! Akwaaba! I am **SwiftCom AI**, your elite technology consultant here in Accra. 🇬🇭\n\nI can recommend smartphones or laptops based on your budget, compare device specifications side-by-side, suggest compatible chargers/earbuds, or quote repair rates. How can I assist you today?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isThinking, setIsThinking] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom whenever messages list grows
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isThinking) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsThinking(true);

    try {
      // Map message history into standard structures
      const chatHistory = messages.map(m => ({
        role: m.role,
        text: m.text
      }));

      const res = await fetch('/api/gemini/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          chatHistory,
          activeCompareList: compareList
        })
      });

      const data = await res.json();
      const botMsg: Message = {
        id: `b-${Date.now()}`,
        role: 'model',
        text: data.text || "I am here to help you find the best electronics at SwiftCom!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.error("AI assistant call failed:", error);
      const errorMsg: Message = {
        id: `err-${Date.now()}`,
        role: 'model',
        text: "I apologize, but I am experiencing difficulty communicating with my central brain. Please check your network connection, or try again shortly.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsThinking(false);
    }
  };

  const SUGGESTION_CHIPS = [
    "Compare iPhone 15 Pro vs Galaxy S24 Ultra",
    "Find me a good laptop under GHS 13,000",
    "What are your phone screen repair rates?",
    "Suggest a high capacity power bank"
  ];

  return (
    <>
      {/* Floating launcher trigger */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-14 h-14 rounded-full bg-[#FF6B00] hover:bg-[#E05E00] text-white flex items-center justify-center shadow-2xl hover:scale-105 transition-all cursor-pointer border border-[#FF6B00]/10"
        >
          {isOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6 animate-pulse" />}
        </button>
      </div>

      {/* Slide-out drawer panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            className="fixed bottom-24 right-6 z-40 w-full max-w-[360px] sm:max-w-md bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col h-[520px] overflow-hidden"
          >
            {/* Header */}
            <div className="bg-[#111827] text-white p-4 flex items-center justify-between border-b border-gray-800">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg bg-[#FF6B00] flex items-center justify-center shadow-lg">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div>
                  <span className="font-display font-extrabold text-sm tracking-tight">SwiftCom AI Assistant</span>
                  <p className="text-[10px] text-green-400 font-mono">● Online & Grounded in Accra</p>
                </div>
              </div>
              
              <button 
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
              {messages.map((m) => {
                const isUser = m.role === 'user';
                return (
                  <div key={m.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed shadow-sm ${
                      isUser
                        ? 'bg-[#FF6B00] text-white rounded-tr-none'
                        : 'bg-white border border-gray-100 text-gray-800 rounded-tl-none whitespace-pre-line'
                    }`}>
                      
                      {/* Markdown rendering mockup */}
                      <p>{m.text}</p>
                      
                      <p className={`text-[9px] mt-1 text-right leading-none ${isUser ? 'text-orange-200' : 'text-gray-400'}`}>
                        {m.timestamp}
                      </p>
                    </div>
                  </div>
                );
              })}

              {/* Thinking loader */}
              {isThinking && (
                <div className="flex justify-start">
                  <div className="bg-white border border-gray-100 rounded-2xl p-3 rounded-tl-none flex items-center space-x-2 shadow-sm text-xs text-gray-500 font-medium">
                    <RefreshCw className="w-3.5 h-3.5 text-[#FF6B00] animate-spin" />
                    <span>SwiftCom AI is thinking...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Suggestions (Only if chat is short) */}
            {messages.length < 4 && (
              <div className="px-4 py-2 bg-white border-t border-gray-100 overflow-x-auto whitespace-nowrap scrollbar-none">
                <div className="flex space-x-1.5 py-1">
                  {SUGGESTION_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      onClick={() => handleSendMessage(chip)}
                      className="px-3 py-1.5 bg-gray-100 text-[10px] text-gray-700 font-bold rounded-full hover:bg-[#FF6B00]/10 hover:text-[#FF6B00] transition-colors whitespace-nowrap cursor-pointer flex-shrink-0"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input Form */}
            <form 
              onSubmit={(e) => { e.preventDefault(); handleSendMessage(inputValue); }}
              className="p-3 border-t border-gray-100 bg-white flex items-center space-x-2"
            >
              <input
                type="text"
                placeholder="Ask SwiftCom AI a question..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-full border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/15"
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isThinking}
                className={`p-2.5 rounded-full transition-colors ${
                  !inputValue.trim() || isThinking
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-[#FF6B00] hover:bg-[#E05E00] text-white shadow-lg shadow-[#FF6B00]/25'
                }`}
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>

          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
