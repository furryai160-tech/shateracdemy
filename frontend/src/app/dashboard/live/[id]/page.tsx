'use client';

import { use, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { fetchAPI } from '@/lib/api';
import {
    Video, Play, Copy, CheckCircle2, ArrowRight,
    MonitorPlay, Key, MessageSquare
} from 'lucide-react';
import Link from 'next/link';
import {
    LiveKitRoom,
} from '@livekit/components-react';
import '@livekit/components-styles';
import YouTubeLiveChat from '@/components/live/YouTubeLiveChat';
import CustomLivePlayer from '@/components/live/CustomLivePlayer';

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
                    } catch (e) { console.warn('Failed to fetch token', e); }
                    
                    // Auto-fetch ingress if live to ensure stability on refresh
                    try {
                        const ingressRes = await fetchAPI(`/live-sessions/${id}/ingress`, { method: 'POST' });
                        setIngressData(ingressRes);
                    } catch (e) { console.warn('Failed to auto-fetch ingress', e); }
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
                
                // Auto-generate/fetch keys when starting
                if (!ingressData) {
                    generateOBSKeys();
                }
            } else {
                setLiveKitToken('');
                setIngressData(null);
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
        return <div className="min-h-screen flex items-center justify-center bg-slate-950"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" /></div>;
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
                        المحادثة
                    </button>
                </div>
            </div>

            {message.text && (
                <div className={`mx-6 mt-3 p-3 rounded-xl text-sm font-bold ${message.type === 'error' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-green-500/20 text-green-400 border border-green-500/30'}`}>
                    {message.text}
                </div>
            )}

            {/* Main content */}
            <div className="flex flex-1 overflow-hidden relative">

                {/* Center: Video + Controls */}
                <div className="flex-1 flex flex-col overflow-hidden">
                    {/* LiveKit video */}
                    <div className="flex-1 bg-black relative overflow-hidden flex items-center justify-center">
                        {liveKitToken ? (
                            <LiveKitRoom
                                video={false} // Teacher uses OBS, no local camera capture!
                                audio={false}
                                token={liveKitToken}
                                serverUrl={LIVEKIT_URL}
                                data-lk-theme="default"
                                style={{ height: '100%', width: '100%' }}
                            >
                                <CustomLivePlayer 
                                    onToggleChat={() => setShowChat(v => !v)}
                                    isTeacher={true}
                                    showChat={showChat}
                                />
                            </LiveKitRoom>
                        ) : (
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600 space-y-4">
                                <MonitorPlay size={64} className="opacity-30" />
                                <p className="font-bold text-slate-500">افتح الغرفة لبدء البث عبر OBS</p>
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
                                    disabled={submitting || !isLive}
                                    className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all border ${!isLive ? 'bg-slate-900 text-slate-600 border-slate-800 cursor-not-allowed' : 'bg-slate-800 hover:bg-slate-700 text-white border-slate-700'}`}
                                >
                                    <Key size={16} />
                                    {isLive ? 'إظهار مفاتيح OBS (Server & Key)' : 'افتح الغرفة أولاً لإظهار المفاتيح'}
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

                {/* Chat sidebar */}
                {showChat && (
                    <div className="w-80 shrink-0 flex flex-col border-r border-slate-800 bg-[#0f0f0f] z-20 shadow-2xl md:relative absolute inset-y-0 right-0">
                        {liveKitToken ? (
                            <LiveKitRoom token={liveKitToken} serverUrl={LIVEKIT_URL} connect={true} audio={false} video={false}>
                                <YouTubeLiveChat onClose={() => setShowChat(false)} />
                            </LiveKitRoom>
                        ) : (
                            <div className="flex flex-col h-full items-center justify-center text-slate-500 gap-2 p-4">
                                <MessageSquare size={32} className="opacity-30" />
                                <p className="text-sm text-center">افتح الغرفة لتفعيل المحادثة</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
