/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Sparkles, Loader2, Eraser, Github } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { sendMessage, Message } from './services/geminiService';

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      parts: [{ text: input.trim() }],
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // The API expects history excluding the current user message if we are using sendMessage on a chat session
      // Wait, sendMessage on a chat session handles history. 
      // But we are passing history to ai.chats.create in geminiService.ts
      const responseText = await sendMessage(messages, input.trim());
      
      const modelMessage: Message = {
        role: 'model',
        parts: [{ text: responseText }],
      };
      setMessages((prev) => [...prev, modelMessage]);
    } catch (error) {
      console.error("Chat Error:", error);
      const errorMessage: Message = {
        role: 'model',
        parts: [{ text: "⚠️ **Error:** I'm having trouble connecting to the brain. Please check your API key or try again later." }],
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  return (
    <div className="flex h-screen bg-[#09090b] text-slate-300 font-sans overflow-hidden">
      {/* Sidebar Navigation */}
      <aside className="w-72 hidden md:flex flex-col border-r border-white/5 bg-[#0f0f12]">
        <div className="p-6 flex items-center justify-between border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 bg-indigo-500 rounded-full shadow-[0_0_15px_rgba(99,102,241,0.5)]"></div>
            <h1 className="text-white font-bold tracking-tight text-lg">Gemini Chat</h1>
          </div>
          <span className="text-[10px] font-mono text-slate-500 border border-slate-800 px-1.5 py-0.5 rounded uppercase">v1.4</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          <p className="text-[11px] uppercase tracking-widest text-slate-500 mb-4 ml-2 font-semibold">Saved Sessions</p>
          <div className="group p-3 bg-indigo-500/10 rounded-xl text-white border border-indigo-500/20 flex items-center justify-between cursor-pointer">
            <div className="truncate">
              <p className="text-sm font-medium truncate">Current Conversation</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Active now</p>
            </div>
            <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></div>
          </div>
          <div className="p-3 hover:bg-white/5 rounded-xl transition-all cursor-pointer group">
            <p className="text-sm font-medium text-slate-400 group-hover:text-slate-200 transition-colors">Python Bot Ideas</p>
            <p className="text-[11px] text-slate-600 mt-0.5 group-hover:text-slate-500">Modified 4h ago</p>
          </div>
          <div className="p-3 hover:bg-white/5 rounded-xl transition-all cursor-pointer group">
            <p className="text-sm font-medium text-slate-400 group-hover:text-slate-200">Neural Network Docs</p>
            <p className="text-[11px] text-slate-600 mt-0.5 group-hover:text-slate-500">Modified Yesterday</p>
          </div>
        </nav>

        <div className="p-6 border-t border-white/5 bg-black/20">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-700 flex items-center justify-center text-sm font-bold text-white shadow-lg">GC</div>
            <div className="text-xs">
              <p className="text-white font-medium">Guest User</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                <p className="text-slate-500">API Active</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative h-full">
        {/* Top Control Bar */}
        <header className="h-16 border-b border-white/5 flex items-center justify-between px-8 bg-[#09090b]/80 backdrop-blur-md sticky top-0 z-10 shrink-0">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-slate-500 uppercase tracking-tighter">Active Model</span>
              <div className="flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full">
                <div className="w-2 h-2 bg-indigo-400 rounded-full blur-[2px]"></div>
                <span className="text-[12px] text-indigo-300 font-mono">gemini-3-flash</span>
              </div>
            </div>
            <div className="hidden sm:block h-4 w-[1px] bg-white/10"></div>
            <div className="hidden sm:flex items-center gap-2">
              <span className="text-[11px] font-mono text-slate-500 uppercase tracking-tighter">Latency</span>
              <span className="text-[12px] text-slate-300 font-mono">Real-time</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={clearChat}
              className="px-4 py-1.5 rounded-lg border border-white/10 text-xs font-medium text-slate-400 hover:bg-white/5 transition-colors flex items-center gap-2"
            >
              <Eraser size={14} />
              Reset Session
            </button>
            <button className="hidden sm:block px-4 py-1.5 rounded-lg bg-white text-black text-xs font-bold shadow-xl hover:bg-slate-200 transition-colors">
              Configure SDK
            </button>
          </div>
        </header>

        {/* Chat Display Area */}
        <div className="flex-1 overflow-y-auto px-6 py-10 space-y-8 flex flex-col">
          <div className="max-w-4xl mx-auto w-full space-y-8">
            {messages.length === 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center pt-24 text-center space-y-6"
              >
                <div className="w-20 h-20 bg-indigo-500/10 rounded-2xl flex items-center justify-center text-indigo-400 border border-indigo-500/20 shadow-lg">
                  <Sparkles size={40} />
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-bold text-white tracking-tight">How can I assist you?</h2>
                  <p className="text-slate-500 max-w-sm text-sm">
                    Enter a query to start generating intelligent responses with Gemini.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg mt-4 text-left">
                  {['Explain advanced reasoning', 'Design a system architecture', 'Write a complex function', 'Analyze this logic'].map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => setInput(suggestion)}
                      className="p-4 bg-white/5 border border-white/5 rounded-2xl text-slate-400 text-sm hover:border-white/10 hover:bg-white/10 transition-all hover:text-slate-200"
                    >
                      "{suggestion}"
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            <AnimatePresence mode="popLayout">
              {messages.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`flex gap-6 w-full ${msg.role === 'user' ? 'max-w-2xl' : 'max-w-3xl ml-auto flex-row-reverse'}`}
                >
                  <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center border ${
                    msg.role === 'user' 
                      ? 'bg-slate-800 border-slate-700 text-slate-400' 
                      : 'bg-indigo-500/20 border-indigo-500/30 text-indigo-400'
                  }`}>
                    {msg.role === 'user' ? <User size={16} /> : <Sparkles size={16} className={isLoading && idx === messages.length - 1 ? 'animate-pulse' : ''} />}
                  </div>
                  
                  <div className={`space-y-2 w-full ${msg.role === 'model' ? 'text-right' : ''}`}>
                    <p className={`text-[10px] font-mono uppercase tracking-widest ${
                      msg.role === 'user' ? 'text-slate-500' : 'text-indigo-400/80'
                    }`}>
                      {msg.role === 'user' ? 'User Request' : 'Gemini Response'}
                    </p>
                    <div className={`p-5 rounded-2xl text-left border ${
                      msg.role === 'user' 
                        ? 'bg-white/5 border-white/5 text-slate-200' 
                        : 'bg-indigo-500/5 border-indigo-500/10 text-slate-300'
                    }`}>
                      <div className="markdown-body prose prose-invert prose-sm max-w-none">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {msg.parts[0].text}
                        </ReactMarkdown>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {isLoading && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="flex gap-6 max-w-3xl ml-auto flex-row-reverse"
              >
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                  <Loader2 size={16} className="animate-spin" />
                </div>
                <div className="space-y-2 text-right">
                   <p className="text-[10px] font-mono text-indigo-400/80 uppercase tracking-widest">Processing</p>
                   <div className="p-4 bg-indigo-500/5 border border-indigo-500/10 rounded-2xl flex items-center gap-3">
                      <div className="flex gap-1">
                        <span className="w-1 h-1 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                        <span className="w-1 h-1 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                        <span className="w-1 h-1 bg-indigo-400 rounded-full animate-bounce"></span>
                      </div>
                      <span className="text-xs text-slate-500">Gemini is thinking...</span>
                   </div>
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Section */}
        <div className="p-8 pb-10 bg-gradient-to-t from-[#09090b] via-[#09090b] to-transparent shrink-0">
          <div className="relative max-w-4xl mx-auto group">
            {/* Input Glow Effect */}
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500/20 to-violet-500/20 rounded-2xl blur opacity-30 group-focus-within:opacity-100 transition-opacity"></div>
            
            <div className="relative flex items-end bg-[#16161a] border border-white/10 rounded-2xl p-2 pl-6 shadow-2xl focus-within:border-white/20 transition-all">
              <textarea
                rows={1}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  e.target.style.height = 'inherit';
                  e.target.style.height = `${e.target.scrollHeight}px`;
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Enter query or system instruction..."
                className="flex-1 bg-transparent border-none py-3 text-sm focus:outline-none placeholder-slate-600 text-slate-200 resize-none max-h-48 scrollbar-none"
              />
              <div className="flex items-center gap-2 pr-2 pb-1">
                <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 bg-white/5 rounded-lg border border-white/5 text-[10px] font-mono text-slate-500">
                  <span className="px-1 bg-slate-800 rounded">⌘</span>
                  <span>↵</span>
                </div>
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || isLoading}
                  className={`p-3 rounded-xl transition-all shadow-xl ${
                    !input.trim() || isLoading
                      ? 'bg-white/5 text-slate-600'
                      : 'bg-white text-black hover:scale-[1.02] active:scale-[0.98]'
                  }`}
                >
                  {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                </button>
              </div>
            </div>
            <p className="text-center text-[11px] text-slate-600 mt-4 tracking-tight">
              Streaming via Google Gemini · safety filter: enabled · version: 1.4-beta
            </p>
          </div>
        </div>
      </main>

      <style dangerouslySetInnerHTML={{ __html: `
        .markdown-body p { margin-bottom: 0.75rem; }
        .markdown-body p:last-child { margin-bottom: 0; }
        .markdown-body pre { background: #000; border: 1px solid rgba(255,255,255,0.1); padding: 1rem; border-radius: 0.75rem; margin: 1rem 0; overflow-x: auto; font-family: 'JetBrains Mono', monospace; }
        .markdown-body code { background: rgba(99,102,241,0.1); color: #818cf8; padding: 0.2rem 0.4rem; border-radius: 0.4rem; font-family: 'JetBrains Mono', monospace; }
        .markdown-body ul, .markdown-body ol { margin-bottom: 0.75rem; padding-left: 1.5rem; }
        .markdown-body li { margin-bottom: 0.4rem; }
        .markdown-body strong { font-weight: 600; color: #fff; }
        .markdown-body h1, .markdown-body h2, .markdown-body h3 { font-weight: 700; margin-top: 1.5rem; margin-bottom: 0.75rem; color: #fff; }
        .markdown-body blockquote { border-left: 3px solid #6366f1; padding-left: 1rem; color: #94a3b8; font-style: italic; }
        .scrollbar-none::-webkit-scrollbar { display: none; }
        .scrollbar-none { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </div>
  );
}
