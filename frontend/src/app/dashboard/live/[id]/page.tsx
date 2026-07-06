'use client';

import { use, useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { fetchAPI } from '@/lib/api';
import {
    Video, Play, Copy, CheckCircle2, ArrowRight,
    MonitorPlay, Key, MessageSquare, Send, X
} from 'lucide-react';
import Link from 'next/link';
import {
    LiveKitRoom,
    VideoConference,
    useChat,
    useRoomContext,
} from '@livekit/components-react';
import '@livekit/components-styles';

// ─── Chat panel (inside LiveKitRoom context) ─────────────────────────────────
function ChatPanel({ onClose }: { onClose: () => void }) {
    const { chatMessages, send } = useChat();
    const [input, setInput] = useState('');
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatMessages]);

    const handleSend = () => {
        if (!input.trim()) return;
        send(input.trim());
        setInput('');
    };

    return (
        <div className="flex flex-col h-full bg-slate-900 border-r border-slate-800" dir="rtl">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 shrink-0">
                <div className="flex items-center gap-2 text-white font-bold">
                    <MessageSquare size={16} className="text-teal-400" />
                    <span>الشات</span>
                </div>
                <button onClick={onClose} className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:bg-slate-700">
                    <X size={14} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-3 min-h-0">
                {chatMessages.length === 0 && (
                    <p className="text-slate-500 text-xs text-center pt-8">لا توجد رسائل بعد...</p>
                )}
                {chatMessages.map((msg, i) => (
                    <div key={i} className="flex flex-col gap-0.5">
                        <span className="text-xs font-bold text-teal-400">{msg.from?.name || 'مجهول'}</span>
                        <div className="bg-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 break-words">
                            {msg.message}
                        </div>
                    </div>
                ))}
                <div ref={bottomRef} />
            </div>

            <div className="p-3 border-t border-slate-800 shrink-0">
                <div className="flex gap-2">
                    <input
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSend()}
                        placeholder="اكتب رسالة..."
                        className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 outline-none focus:border-teal-500"
                    />
                    <button
                        onClick={handleSend}
                        disabled={!input.trim()}
                        className="p-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-40 text-white rounded-xl transition-colors"
                    >
                        <Send size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
}

// ─── Main Studio Page ─────────────────────────────────────────────────────────
export default function StreamStudio({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [lesson, setLesson] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [isLive, setIsLive] = useState(false);
    const [ingressData, setIngressData] = useState<{ url: string; streamKey: string } | null>(null);
    const [liveKitToken, setLiveKitToken] = useState('');
    const [copiedUrl, setCopiedUrl] = useState(false);
    const [copiedKey, setCopiedKey] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });
    const [showChat, setShowChat] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const data = await fetchAPI(`/live-sessions/${id}`);
                setLesson(data);
                const live = data.status === 'LIVE';
                setIsLive(live);
                if (live) {
                    try {
                        const tokenRes = await fetchAPI(`/live-sessions/${id}/token`, { method: 'POST' });
                        setLiveKitToken(tokenRes.token);
                    } catch (e) { console.warn(e); }
                }
            } catch (err) {
                setMessage({ text: 'حدث خطأ في تحميل البيانات', type: 'error' });
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [id]);

    const generateOBSKeys = async () => {
        setSubmitting(true);
        setMessage({ text: '', type: '' });
        try {
            const data = await fetchAPI(`/live-sessions/${id}/ingress`, { method: 'POST' });
            setIngressData(data);
            setMessage({ text: 'تم إنشاء مفاتيح البث بنجاح!', type: 'success' });
        } catch (err: any) {
            setMessage({ text: err.message || 'فشل توليد مفاتيح البث', type: 'error' });
        } finally {
            setSubmitting(false);
        }
    };

    const toggleLiveStatus = async () => {
        const newStatus = !isLive;
        setSubmitting(true);
        setMessage({ text: '', type: '' });
        try {
            await fetchAPI(`/live-sessions/${id}/${newStatus ? 'start' : 'end'}`, {
                method: 'PATCH',
                body: JSON.stringify({ status: newStatus ? 'LIVE' : 'ENDED' })
            });
            setIsLive(newStatus);
            setMessage({ text: newStatus ? 'تم فتح الغرفة بنجاح!' : 'تم إنهاء البث.', type: 'success' });
            if (newStatus) {
                try {
                    const tokenRes = await fetchAPI(`/live-sessions/${id}/token`, { method: 'POST' });
                    setLiveKitToken(tokenRes.token);
                } catch (e) { console.warn(e); }
            } else {
                setLiveKitToken('');
            }
        } catch (err: any) {
            setMessage({ text: err.message || 'حدث خطأ', type: 'error' });
        } finally {
            setSubmitting(false);
        }
    };

    const copyToClipboard = (text: string, type: 'url' | 'key') => {
        navigator.clipboard.writeText(text);
        if (type === 'url') { setCopiedUrl(true); setTimeout(() => setCopiedUrl(false), 2000); }
        else { setCopiedKey(true); setTimeout(() => setCopiedKey(false), 2000); }
    };

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" /></div>;
    }

    const LIVEKIT_URL = process.env.NEXT_PUBLIC_LIVEKIT_URL || 'wss://alshateracademy-w7j40mk4.livekit.cloud';

    return (
        <div className="min-h-[calc(100vh-5rem)] bg-slate-950 flex flex-col" dir="rtl">
            {/* Top bar */}
            <div className="flex items-center gap-4 px-6 py-4 border-b border-slate-800 shrink-0">
                <Link href="/dashboard/live" className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400">
                    <ArrowRight className="w-5 h-5" />
                </Link>
                <h1 className="text-white font-bold text-lg flex items-center gap-2">
                    <Video className="w-5 h-5 text-indigo-400" />
                    {lesson?.title || 'استوديو البث'}
                </h1>
                {isLive && (
                    <span className="flex items-center gap-1.5 text-xs font-bold bg-red-500/20 text-red-400 px-3 py-1 rounded-full border border-red-500/30">
                        <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                        بث مباشر الآن
                    </span>
                )}
                <div className="mr-auto flex items-center gap-2">
                    <button
                        onClick={() => setShowChat(v => !v)}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold transition-colors ${showChat ? 'bg-teal-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                    >
                        <MessageSquare size={15} />
                        الشات
                    </button>
                </div>
            </div>

            {message.text && (
                <div className={`mx-6 mt-3 p-3 rounded-xl text-sm font-bold ${message.type === 'error' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-green-500/20 text-green-400 border border-green-500/30'}`}>
                    {message.text}
                </div>
            )}

            {/* Main content */}
            <div className="flex flex-1 overflow-hidden">

                {/* Chat sidebar */}
                {showChat && (
                    <div className="w-72 shrink-0 flex flex-col border-r border-slate-800 overflow-hidden">
                        {liveKitToken ? (
                            <LiveKitRoom token={liveKitToken} serverUrl={LIVEKIT_URL} connect={true} audio={false} video={false}>
                                <ChatPanel onClose={() => setShowChat(false)} />
                            </LiveKitRoom>
                        ) : (
                            <div className="flex flex-col h-full bg-slate-900 p-4 items-center justify-center text-slate-500 gap-2">
                                <MessageSquare size={32} className="opacity-30" />
                                <p className="text-xs text-center">افتح الغرفة لتفعيل الشات</p>
                            </div>
                        )}
                    </div>
                )}

                {/* Center: Video + Controls */}
                <div className="flex-1 flex flex-col overflow-hidden">
                    {/* LiveKit video */}
                    <div className="flex-1 bg-black relative overflow-hidden">
                        {liveKitToken ? (
                            <LiveKitRoom
                                video={true}
                                audio={true}
                                token={liveKitToken}
                                serverUrl={LIVEKIT_URL}
                                data-lk-theme="default"
                                style={{ height: '100%', width: '100%' }}
                            >
                                <VideoConference />
                            </LiveKitRoom>
                        ) : (
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600 space-y-4">
                                <MonitorPlay size={64} className="opacity-30" />
                                <p className="font-bold text-slate-500">افتح الغرفة لبدء البث</p>
                            </div>
                        )}
                    </div>

                    {/* Bottom controls */}
                    <div className="bg-slate-900 border-t border-slate-800 p-4 grid grid-cols-1 md:grid-cols-3 gap-4 shrink-0">
                        {/* Go Live button */}
                        <button
                            onClick={toggleLiveStatus}
                            disabled={submitting}
                            className={`py-3 rounded-xl font-black text-base transition-all flex items-center justify-center gap-2 ${isLive ? 'bg-red-500/20 text-red-400 border border-red-500/40 hover:bg-red-500/30' : 'bg-green-500 text-white hover:bg-green-600 shadow-xl shadow-green-500/20'}`}
                        >
                            <Play size={18} />
                            {isLive ? 'إيقاف الغرفة' : 'فتح الغرفة (Go Live)'}
                        </button>

                        {/* OBS Keys */}
                        <div className="md:col-span-2">
                            {!ingressData ? (
                                <button
                                    onClick={generateOBSKeys}
                                    disabled={submitting}
                                    className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-white py-3 rounded-xl font-bold transition-all border border-slate-700"
                                >
                                    <Key size={16} />
                                    إنشاء مفاتيح OBS (Server & Key)
                                </button>
                            ) : (
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 mb-1">Server URL</label>
                                        <div className="flex gap-1">
                                            <input type="text" readOnly value={ingressData.url} className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-xs font-mono text-slate-300 min-w-0" dir="ltr" />
                                            <button onClick={() => copyToClipboard(ingressData.url, 'url')} className="p-1.5 bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30 rounded-lg">
                                                {copiedUrl ? <CheckCircle2 size={14} /> : <Copy size={14} />}
                                            </button>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 mb-1">Stream Key</label>
                                        <div className="flex gap-1">
                                            <input type="password" readOnly value={ingressData.streamKey} className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-xs font-mono text-slate-300 min-w-0" dir="ltr" />
                                            <button onClick={() => copyToClipboard(ingressData.streamKey, 'key')} className="p-1.5 bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30 rounded-lg">
                                                {copiedKey ? <CheckCircle2 size={14} /> : <Copy size={14} />}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
