'use client';

import { useState, useEffect, useRef } from 'react';
import { useChat, useLocalParticipant } from '@livekit/components-react';
import { MessageSquare, Send, X, ShieldAlert, User, ChevronDown } from 'lucide-react';

export default function YouTubeLiveChat({ 
    onClose, 
    isMobile = false 
}: { 
    onClose?: () => void;
    isMobile?: boolean;
}) {
    const { chatMessages, send } = useChat();
    const { localParticipant } = useLocalParticipant();
    const [input, setInput] = useState('');
    const bottomRef = useRef<HTMLDivElement>(null);
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const [autoScroll, setAutoScroll] = useState(true);

    const scrollToBottom = () => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
        setAutoScroll(true);
    };

    // Auto-scroll logic
    useEffect(() => {
        if (autoScroll) {
            bottomRef.current?.scrollIntoView({ behavior: 'auto' });
        }
    }, [chatMessages, autoScroll]);

    const handleScroll = () => {
        const container = scrollContainerRef.current;
        if (!container) return;
        
        // If user scrolls up, disable auto-scroll
        const isAtBottom = container.scrollHeight - container.scrollTop <= container.clientHeight + 50;
        setAutoScroll(isAtBottom);
    };

    const handleSend = () => {
        if (!input.trim()) return;
        send(input.trim());
        setInput('');
        scrollToBottom();
    };

    return (
        <div className={`flex flex-col h-full bg-[#0f0f0f] border-r border-slate-800/50 ${isMobile ? 'absolute inset-0 z-50' : ''}`} dir="rtl">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/50 shrink-0 bg-[#0f0f0f] shadow-sm z-10">
                <div className="flex items-center gap-2 text-slate-200 font-bold">
                    <MessageSquare size={16} className="text-red-500" />
                    <span>المحادثة المباشرة</span>
                </div>
                {onClose && (
                    <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 transition-colors">
                        <X size={18} />
                    </button>
                )}
            </div>

            {/* Messages Area */}
            <div 
                ref={scrollContainerRef}
                onScroll={handleScroll}
                className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0 relative scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent"
            >
                {chatMessages.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-2 opacity-50">
                        <MessageSquare size={32} />
                        <p className="text-sm">مرحباً بك في المحادثة المباشرة!</p>
                    </div>
                )}
                {chatMessages.map((msg, i) => {
                    const isTeacher = msg.from?.identity?.startsWith('teacher_');
                    const isMe = msg.from?.identity === localParticipant?.identity;
                    
                    return (
                        <div key={i} className="flex gap-3 group animate-in fade-in slide-in-from-bottom-2 duration-300">
                            {/* Avatar */}
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${isTeacher ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-slate-300'}`}>
                                {isTeacher ? <ShieldAlert size={14} /> : <User size={14} />}
                            </div>
                            
                            {/* Content */}
                            <div className="flex flex-col min-w-0">
                                <div className="flex items-center gap-2 mb-0.5">
                                    <span className={`text-[13px] font-bold ${isTeacher ? 'text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full' : 'text-slate-400'}`}>
                                        {msg.from?.name || 'مستخدم'}
                                    </span>
                                    <span className="text-[11px] text-slate-600">
                                        {new Date(msg.timestamp).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                                <div className="text-[14px] text-slate-200 leading-relaxed break-words">
                                    {msg.message}
                                </div>
                            </div>
                        </div>
                    );
                })}
                <div ref={bottomRef} className="h-1" />
                
                {/* Floating Scroll to Bottom Button */}
                {!autoScroll && (
                    <div className="sticky bottom-2 left-0 right-0 flex justify-center z-20">
                        <button 
                            onClick={scrollToBottom}
                            className="bg-[#212121] text-white px-4 py-1.5 rounded-full shadow-lg flex items-center gap-2 text-xs font-bold border border-slate-700 hover:bg-[#3d3d3d] transition-all"
                        >
                            رسائل جديدة <ChevronDown size={14} />
                        </button>
                    </div>
                )}
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-slate-800/50 shrink-0 bg-[#0f0f0f]">
                <div className="flex gap-2 items-end bg-[#212121] p-1.5 rounded-2xl border border-slate-800 focus-within:border-slate-600 transition-colors">
                    <textarea
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={e => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSend();
                            }
                        }}
                        placeholder="شارك في المحادثة..."
                        className="flex-1 bg-transparent px-3 py-2 text-[14px] text-slate-200 outline-none resize-none min-h-[40px] max-h-[120px] scrollbar-none"
                        rows={1}
                        dir="auto"
                    />
                    <button
                        onClick={handleSend}
                        disabled={!input.trim()}
                        className="p-2.5 bg-transparent hover:bg-slate-700 disabled:hover:bg-transparent disabled:opacity-30 text-indigo-400 rounded-xl transition-all shrink-0 mb-0.5"
                    >
                        <Send size={18} className={input.trim() ? "animate-in zoom-in duration-200" : ""} />
                    </button>
                </div>
                <div className="mt-2 text-center text-[10px] text-slate-500">
                    الرسائل في المحادثة المباشرة عامة لجميع المشاهدين.
                </div>
            </div>
        </div>
    );
}
