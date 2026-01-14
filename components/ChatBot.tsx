
import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Sparkles } from 'lucide-react';
import { GeminiService } from '../services/geminiService';
import { ProductInfo, ChatMessage } from '../types';

interface ChatBotProps {
  product: ProductInfo;
}

const ChatBot: React.FC<ChatBotProps> = ({ product }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await GeminiService.chatWithAssistant(input, product);
      const botMsg: ChatMessage = { role: 'model', text: response || 'I am sorry, I could not process that at the moment.' };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', text: 'Connection lost. Please check your API key or network.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[480px] border border-slate-100 rounded-[2.5rem] bg-white shadow-xl shadow-slate-200/50 overflow-hidden animate-in fade-in slide-in-from-bottom-4">
      <div className="px-6 py-5 bg-gradient-to-r from-[#6C4DFF]/5 to-white border-b border-slate-50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#6C4DFF] text-white rounded-xl shadow-lg shadow-[#6C4DFF]/20">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <span className="font-black text-slate-900 text-sm block">Expert Assistant</span>
            <span className="text-[10px] text-green-500 font-black uppercase tracking-widest flex items-center gap-1">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div> Online
            </span>
          </div>
        </div>
        <Sparkles className="w-5 h-5 text-[#6C4DFF] opacity-30" />
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/30">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center py-10 text-center space-y-4">
            <div className="p-4 bg-white rounded-full shadow-sm">
              <Bot className="w-8 h-8 text-slate-200" />
            </div>
            <p className="text-sm text-slate-400 font-medium px-10">
              Ask me about alternatives, usage tips, or technical details for <span className="text-[#6C4DFF] font-black">{product.product_name}</span>.
            </p>
          </div>
        )}
        
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
            <div className={`max-w-[85%] p-4 rounded-3xl text-sm ${
              m.role === 'user' 
                ? 'bg-[#6C4DFF] text-white rounded-br-none shadow-lg shadow-[#6C4DFF]/20' 
                : 'bg-white border border-slate-100 text-slate-700 rounded-bl-none shadow-sm'
            }`}>
              <div className={`flex items-center gap-2 mb-2 opacity-50 ${m.role === 'user' ? 'justify-end' : ''}`}>
                <span className="text-[9px] uppercase font-black tracking-widest">
                  {m.role === 'user' ? 'You' : 'Gemini AI'}
                </span>
                {m.role === 'user' ? <User className="w-3 h-3" /> : <Bot className="w-3 h-3" />}
              </div>
              <p className="whitespace-pre-wrap leading-relaxed font-medium">{m.text}</p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start animate-pulse">
            <div className="bg-white border border-slate-100 p-4 rounded-3xl rounded-bl-none shadow-sm flex items-center gap-3">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 bg-[#6C4DFF] rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-[#6C4DFF] rounded-full animate-bounce delay-100"></div>
                <div className="w-1.5 h-1.5 bg-[#6C4DFF] rounded-full animate-bounce delay-200"></div>
              </div>
              <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Assistant is thinking</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-4