import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Trash2, Sparkles, Terminal } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { getGeminiStream } from '../services/gemini';
import { cn } from '../lib/utils';

interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: Date;
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isStreaming, setIsStreaming] = useState(false);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isStreaming]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setIsStreaming(true);

    const history = messages.map((m) => ({
      role: m.role,
      parts: [{ text: m.content }],
    }));

    try {
      const stream = await getGeminiStream(input, history);
      
      let assistantContent = '';
      const assistantMessageId = (Date.now() + 1).toString();
      
      setMessages((prev) => [
        ...prev,
        {
          id: assistantMessageId,
          role: 'model',
          content: '',
          timestamp: new Date(),
        },
      ]);

      for await (const chunk of stream) {
        const text = chunk.text;
        assistantContent += text;
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMessageId ? { ...m, content: assistantContent } : m
          )
        );
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: 'model',
          content: 'Sorry, I encountered an error. Please check your connection and try again.',
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
      setIsStreaming(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  return (
    <div className="flex flex-col h-screen bg-[#0A0A0A] text-white font-sans">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-black/80 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center text-white shadow-lg shadow-red-600/20">
            <Terminal size={20} />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-white">TechTrain AI</h1>
            <p className="text-xs text-white/40 font-medium uppercase tracking-wider">Technical Training Assistant</p>
          </div>
        </div>
        <button
          onClick={clearChat}
          className="p-2 hover:bg-white/5 rounded-full transition-colors text-white/40 hover:text-red-500"
          title="Clear Chat"
        >
          <Trash2 size={20} />
        </button>
      </header>

      {/* Chat Area */}
      <main 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-8 md:px-8 max-w-4xl mx-auto w-full space-y-8 scroll-smooth"
      >
        <AnimatePresence initial={false}>
          {messages.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center h-full text-center space-y-6 py-20"
            >
              <div className="w-20 h-20 rounded-3xl bg-red-600/10 flex items-center justify-center text-red-600/40">
                <Bot size={48} />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-semibold tracking-tight text-white">How can I help your training today?</h2>
                <p className="text-white/40 max-w-sm mx-auto">
                  Ask me about machine learning, system design, or any technical concept you're teaching.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-lg">
                {[
                  "Explain Neural Networks simply",
                  "Explain the difference between SQL and NoSQL",
                  "How do I teach React Hooks?",
                  "What is a Docker container?"
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => {
                      setInput(suggestion);
                    }}
                    className="p-4 text-sm text-left border border-white/10 rounded-2xl hover:bg-red-600 hover:text-white transition-all duration-200 font-medium bg-white/5"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </motion.div>
          ) : (
            messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "flex gap-4 w-full",
                  message.role === 'user' ? "flex-row-reverse" : "flex-row"
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-1",
                  message.role === 'user' ? "bg-red-600 text-white" : "bg-white/10 text-white"
                )}>
                  {message.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                </div>
                <div className={cn(
                  "max-w-[85%] space-y-1",
                  message.role === 'user' ? "items-end" : "items-start"
                )}>
                  <div className={cn(
                    "px-5 py-3 rounded-2xl text-sm leading-relaxed shadow-sm",
                    message.role === 'user' 
                      ? "bg-red-600 text-white rounded-tr-none" 
                      : "bg-[#1A1A1A] border border-white/5 rounded-tl-none text-white"
                  )}>
                    <div className="markdown-body dark">
                      <Markdown>{message.content}</Markdown>
                    </div>
                  </div>
                  <span className="text-[10px] text-white/30 font-medium px-1">
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
        {isLoading && !isStreaming && (
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-white shrink-0">
              <Loader2 size={16} className="animate-spin" />
            </div>
            <div className="bg-[#1A1A1A] border border-white/5 px-5 py-3 rounded-2xl rounded-tl-none shadow-sm">
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-red-600 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                <span className="w-1.5 h-1.5 bg-red-600 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                <span className="w-1.5 h-1.5 bg-red-600 rounded-full animate-bounce"></span>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Input Area */}
      <footer className="p-4 md:p-6 bg-black border-t border-white/5">
        <div className="max-w-4xl mx-auto relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Ask a technical question..."
            className="w-full bg-[#1A1A1A] border-none rounded-2xl px-5 py-4 pr-14 text-sm text-white placeholder:text-white/20 focus:ring-2 focus:ring-red-600/20 transition-all resize-none min-h-[56px] max-h-32"
            rows={1}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className={cn(
              "absolute right-2 bottom-2 p-2.5 rounded-xl transition-all duration-200",
              input.trim() && !isLoading 
                ? "bg-red-600 text-white hover:scale-105 active:scale-95" 
                : "bg-white/5 text-white/10 cursor-not-allowed"
            )}
          >
            {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
          </button>
        </div>
        <p className="text-[10px] text-center mt-3 text-white/30 font-medium uppercase tracking-widest">
          Powered by Gemini AI • <span className="text-red-600">TechTrain Assistant</span> v1.0
        </p>
      </footer>
    </div>
  );
}
