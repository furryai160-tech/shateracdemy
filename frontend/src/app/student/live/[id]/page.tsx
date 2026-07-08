'use client';

import { use, useState, useEffect, useRef } from 'react';
import { fetchAPI } from '../../../../lib/api';
import { LiveKitRoom } from '@livekit/components-react';
import '@livekit/components-styles';
import { Loader2, Radio, AlertCircle, CalendarClock } from 'lucide-react';
import YouTubeLiveChat from '@/components/live/YouTubeLiveChat';
import CustomLivePlayer from '@/components/live/CustomLivePlayer';

export default function StudentLiveRoomPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [session, setSession] = useState<any>(null);
    const [token, setToken] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [user, setUser] = useState<any>(null);
    const watermarkPosRef = useRef({ top: '15%', left: '15%' });
    const [watermarkPos, setWatermarkPos] = useState({ top: '15%', left: '15%' });
    const [showChat, setShowChat] = useState(true);

    // Move watermark every 7s for anti-screen-recording
    useEffect(() => {
        const iv = setInterval(() => {
            const pos = {
                top: Math.floor(Math.random() * 75 + 10) + '%',
                left: Math.floor(Math.random() * 75 + 10) + '%',
            };
            watermarkPosRef.current = pos;
            setWatermarkPos({ ...pos });
        }, 7000);
        return () => clearInterval(iv);
    }, []);

    useEffect(() => {
        const load = async () => {
            try {
                // Load session info
                const data = await fetchAPI(`/live-sessions/${id}`);
                setSession(data);

                // Load user for watermark
                try {
                    const u = await fetchAPI('/auth/profile');
                    setUser(u);
                } catch { /* non-critical */ }

                // Only fetch token if session is currently LIVE
                if (data.status === 'LIVE') {
                    const tokenRes = await fetchAPI(`/live-sessions/${id}/token`, { method: 'POST' });
                    setToken(tokenRes.token);
                }
            } catch (err: any) {
                setError(err?.message || 'فشل تحميل الجلسة');
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [id]);

    // --- Loading ---
    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-slate-950">
                <div className="flex flex-col items-center gap-4 text-white">
                    <Loader2 className="animate-spin" size={48} />
                    <p className="text-slate-400 font-medium">جاري الاتصال بالغرفة...</p>
                </div>
            </div>
        );
    }

    // --- Error ---
    if (error) {
        return (
            <div className="flex h-screen items-center justify-center bg-slate-950 text-white p-6">
                <div className="flex flex-col items-center gap-4 text-center">
                    <AlertCircle size={56} className="text-red-400" />
                    <h2 className="text-xl font-bold">خطأ في تحميل الجلسة</h2>
                    <p className="text-slate-400">{error}</p>
                </div>
            </div>
        );
    }

    // --- Session not live yet ---
    if (!session || session.status !== 'LIVE' || !token) {
        return (
            <div className="flex h-screen items-center justify-center bg-slate-950 text-white p-6" dir="rtl">
                <div className="bg-slate-900 rounded-[2rem] border border-slate-800 p-10 max-w-md w-full text-center shadow-2xl">
                    <div className="relative inline-flex mb-6">
                        <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center">
                            <Radio size={40} className="text-red-400" />
                        </div>
                        <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-slate-700 border-2 border-slate-900" />
                    </div>
                    <h1 className="text-2xl font-black mb-2">{session?.title || 'جلسة البث المباشر'}</h1>
                    <p className="text-slate-400 mb-6">
                        {session?.status === 'SCHEDULED'
                            ? 'لم تبدأ الجلسة بعد. ستظهر البث فور أن يفتحها المعلم.'
                            : session?.status === 'ENDED'
                            ? 'انتهت هذه الجلسة.'
                            : 'الجلسة غير متاحة حالياً.'}
                    </p>
                    {session?.scheduledAt && session?.status === 'SCHEDULED' && (
                        <div className="flex items-center justify-center gap-2 text-sm font-bold text-slate-300 bg-slate-800 rounded-2xl px-5 py-3 border border-slate-700">
                            <CalendarClock size={18} className="text-teal-400" />
                            {new Date(session.scheduledAt).toLocaleString('ar-EG', {
                                weekday: 'long', year: 'numeric', month: 'long',
                                day: 'numeric', hour: '2-digit', minute: '2-digit'
                            })}
                        </div>
                    )}
                    <p className="mt-6 text-xs text-slate-500">ستظهر الغرفة تلقائياً — يمكنك إعادة تحميل الصفحة</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="mt-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-2.5 rounded-xl transition-all text-sm"
                    >
                        تحديث الصفحة
                    </button>
                </div>
            </div>
        );
    }

    // --- LIVE: Show LiveKit Room ---
    const liveKitUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL || 'wss://alshateracademy-w7j40mk4.livekit.cloud';

    return (
        <div className="h-screen bg-slate-950 flex flex-col relative overflow-hidden" dir="rtl">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-3 bg-slate-900 border-b border-slate-800 shrink-0 z-10">
                <div className="flex items-center gap-3 min-w-0">
                    <span className="flex items-center gap-2 bg-red-500/20 text-red-400 text-xs font-bold px-3 py-1.5 rounded-full border border-red-500/30 shrink-0">
                        <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                        مباشر الآن
                    </span>
                    <h1 className="text-white font-bold truncate text-sm md:text-base">{session.title}</h1>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                    <span className="hidden md:inline-block text-slate-500 text-sm">{session.teacher?.name}</span>
                    <button
                        onClick={() => setShowChat(v => !v)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-bold transition-colors ${showChat ? 'bg-teal-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                        <span className="hidden sm:inline">المحادثة</span>
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex overflow-hidden relative">
                {liveKitUrl ? (
                    <LiveKitRoom
                        video={false}
                        audio={false}
                        token={token}
                        serverUrl={liveKitUrl}
                        data-lk-theme="default"
                        style={{ height: '100%', width: '100%', display: 'flex' }}
                        className="flex-col md:flex-row"
                        onDisconnected={() => setToken('')}
                    >
                        {/* Video Area */}
                        <div className="flex-1 relative bg-black overflow-hidden min-h-[30vh] md:min-h-0">
                            <CustomLivePlayer 
                                onToggleChat={() => setShowChat(v => !v)}
                                isTeacher={false}
                                showChat={showChat}
                            />
                            
                            {/* Floating Watermark */}
                            {user && (
                                <div
                                    className="absolute pointer-events-none select-none z-50 text-white/30 text-base font-bold font-mono tracking-widest drop-shadow-md transition-all duration-1000 ease-in-out bg-black/20 px-3 py-1 rounded-xl"
                                    style={{ top: watermarkPos.top, left: watermarkPos.left }}
                                >
                                    {user.name}<br />{user.phone}
                                </div>
                            )}
                        </div>

                        {/* Chat sidebar */}
                        <div className={`w-full md:w-80 h-[50vh] md:h-auto shrink-0 flex flex-col border-t md:border-t-0 md:border-r border-slate-800 bg-[#0f0f0f] z-20 md:relative absolute inset-0 md:inset-auto mt-auto md:mt-0 transition-transform ${!showChat ? 'hidden' : ''}`}>
                            <YouTubeLiveChat onClose={() => setShowChat(false)} />
                        </div>
                    </LiveKitRoom>
                ) : (
                    <div className="flex-1 flex items-center justify-center text-slate-400 bg-black">
                        <p>NEXT_PUBLIC_LIVEKIT_URL غير مضبوطة في المشروع</p>
                    </div>
                )}
            </div>
        </div>
    );
}
