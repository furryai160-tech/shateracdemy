'use client';

import { use, useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { fetchAPI } from '@/lib/api';
import {
    Video, Play, Copy, CheckCircle2, ArrowRight,
    MonitorPlay, Key, MessageSquare, Send, X,
    Hand, Mic, MicOff, Users
} from 'lucide-react';
import Link from 'next/link';
import {
    LiveKitRoom,
    useChat,
    useRoomContext,
    useParticipants,
    useTracks,
    VideoTrack,
    AudioTrack,
} from '@livekit/components-react';
import type { TrackReference } from '@livekit/components-react';
import '@livekit/components-styles';
import { Track, RoomEvent, Participant } from 'livekit-client';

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

// ─── Type guard ───────────────────────────────────────────────────────────────
function isRealTrack(t: any): t is TrackReference {
    return t.publication !== undefined;
}

// ─── Participant Tile ────────────────────────────────────────────────────────
function ParticipantTile({ participant, isTeacher = false }: { participant: any; isTeacher?: boolean }) {
    const videoTracks = useTracks(
        [{ source: Track.Source.Camera, withPlaceholder: true }],
    ).filter(t => t.participant?.identity === participant.identity);

    const audioTracks = useTracks(
        [{ source: Track.Source.Microphone, withPlaceholder: false }],
    ).filter(t => t.participant?.identity === participant.identity);

    const camTrack = videoTracks[0];
    const micTrack = audioTracks[0];
    const isMicOn = micTrack?.publication?.isMuted === false && micTrack?.publication?.isSubscribed;
    const hasVideo = camTrack?.publication?.isSubscribed && !camTrack?.publication?.isMuted;
    const realCamTrack: TrackReference | null = (hasVideo && camTrack && isRealTrack(camTrack)) ? camTrack : null;
    const realMicTrack: TrackReference | null = (micTrack && isRealTrack(micTrack)) ? micTrack : null;

    return (
        <div className={`relative rounded-xl overflow-hidden bg-slate-800 border ${isTeacher ? 'border-indigo-500/50' : 'border-slate-700/40'} flex items-center justify-center aspect-video`}>
            {realCamTrack ? (
                <VideoTrack trackRef={realCamTrack} className="absolute inset-0 w-full h-full object-cover" />
            ) : (
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isTeacher ? 'bg-indigo-600/30' : 'bg-slate-700'}`}>
                    <span className="text-slate-300 text-sm font-bold">
                        {(participant.name || participant.identity || '?')[0]?.toUpperCase()}
                    </span>
                </div>
            )}
            {realMicTrack && <AudioTrack trackRef={realMicTrack} />}
            <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/80 to-transparent px-2 py-1.5 flex items-center justify-between">
                <span className="text-white text-[10px] font-bold truncate">{participant.name || participant.identity}</span>
                <div className={`w-4 h-4 rounded-full flex items-center justify-center ${isMicOn ? 'bg-green-500/20' : 'bg-slate-700/50'}`}>
                    {isMicOn ? <Mic size={9} className="text-green-400" /> : <MicOff size={9} className="text-slate-500" />}
                </div>
            </div>
        </div>
    );
}

interface FloatingReaction {
    id: string;
    emoji: string;
    x: number;
    senderName: string;
}

function ReactionBubble({ reaction, onDone }: { reaction: FloatingReaction; onDone: () => void }) {
    useEffect(() => {
        const t = setTimeout(onDone, 3500);
        return () => clearTimeout(t);
    }, [onDone]);

    return (
        <div
            className="absolute pointer-events-none select-none z-30 flex flex-col items-center gap-0.5"
            style={{
                left: `${reaction.x}%`,
                bottom: '80px',
                animation: 'floatUp 3.5s ease-out forwards',
            }}
        >
            <span style={{ fontSize: '2rem', lineHeight: 1 }}>{reaction.emoji}</span>
            <span className="text-white/70 text-[9px] font-bold bg-black/30 px-1 rounded-full whitespace-nowrap">
                {reaction.senderName}
            </span>
        </div>
    );
}

// ─── Teacher Room View (inside LiveKitRoom context) ──────────────────────────
interface RaiseHandMessage {
    type: 'raise_hand' | 'lower_hand';
    participantIdentity: string;
    participantName: string;
}

function TeacherRoomView({ sessionId }: { sessionId: string }) {
    const room = useRoomContext();
    const participants = useParticipants();
    const screenShareTracks = useTracks([
        { source: Track.Source.ScreenShare, withPlaceholder: false },
    ]);
    const activeScreenShare = screenShareTracks[0];

    // Local states for teacher media publishing
    const [micEnabled, setMicEnabled] = useState(true);
    const [camEnabled, setCamEnabled] = useState(true);
    const [screenShared, setScreenShared] = useState(false);

    // Raised hands state
    const [raisedHands, setRaisedHands] = useState<Map<string, string>>(new Map());
    const [micGranted, setMicGranted] = useState<Set<string>>(new Set());
    const [grantingMic, setGrantingMic] = useState<string | null>(null);

    // Floating reactions state
    const [floatingReactions, setFloatingReactions] = useState<FloatingReaction[]>([]);
    const [reactCount, setReactCount] = useState(0);

    const addFloatingReaction = useCallback((emoji: string, senderName: string) => {
        const id = `${Date.now()}_${Math.random()}`;
        const x = 5 + Math.random() * 85;
        setFloatingReactions(prev => [...prev.slice(-20), { id, emoji, x, senderName }]);
    }, []);

    const removeReaction = useCallback((id: string) => {
        setFloatingReactions(prev => prev.filter(r => r.id !== id));
    }, []);

    // Listen for raise hand & reaction messages
    useEffect(() => {
        const handleData = (payload: Uint8Array, participant?: Participant) => {
            try {
                const msg: any = JSON.parse(new TextDecoder().decode(payload));
                if (msg.type === 'raise_hand') {
                    setRaisedHands(prev => new Map(prev).set(msg.participantIdentity, msg.participantName));
                } else if (msg.type === 'lower_hand') {
                    setRaisedHands(prev => {
                        const next = new Map(prev);
                        next.delete(msg.participantIdentity);
                        return next;
                    });
                } else if (msg.type === 'reaction' && msg.emoji) {
                    addFloatingReaction(msg.emoji, msg.participantName);
                    setReactCount(c => c + 1);
                }
            } catch { /* non-critical */ }
        };
        room.on(RoomEvent.DataReceived, handleData);
        return () => { room.off(RoomEvent.DataReceived, handleData); };
    }, [room, addFloatingReaction]);

    const handleGrantMic = useCallback(async (participantIdentity: string) => {
        setGrantingMic(participantIdentity);
        try {
            const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.alshateracademy.com';
            await fetch(`${apiUrl}/live-sessions/${sessionId}/grant-mic`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({ participantIdentity }),
            });
            setMicGranted(prev => new Set(prev).add(participantIdentity));
            setRaisedHands(prev => {
                const next = new Map(prev);
                next.delete(participantIdentity);
                return next;
            });
        } catch (err) {
            console.error('[GrantMic]', err);
        } finally {
            setGrantingMic(null);
        }
    }, [sessionId]);

    const handleRevokeMic = useCallback(async (participantIdentity: string) => {
        try {
            const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.alshateracademy.com';
            await fetch(`${apiUrl}/live-sessions/${sessionId}/revoke-mic`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({ participantIdentity }),
            });
            setMicGranted(prev => {
                const next = new Set(prev);
                next.delete(participantIdentity);
                return next;
            });
        } catch (err) {
            console.error('[RevokeMic]', err);
        }
    }, [sessionId]);

    // Teacher Media Toggles
    const toggleMic = async () => {
        try {
            const newState = !micEnabled;
            await room.localParticipant.setMicrophoneEnabled(newState);
            setMicEnabled(newState);
        } catch (e) {
            console.error(e);
        }
    };

    const toggleCamera = async () => {
        try {
            const newState = !camEnabled;
            await room.localParticipant.setCameraEnabled(newState);
            setCamEnabled(newState);
        } catch (e) {
            console.error(e);
        }
    };

    const toggleScreenShare = async () => {
        try {
            const newState = !screenShared;
            await room.localParticipant.setScreenShareEnabled(newState);
            setScreenShared(newState);
        } catch (e) {
            console.error(e);
        }
    };

    // Teacher is the local participant (publisher)
    const localParticipant = room.localParticipant;
    const remoteParticipants = participants.filter(p => p.identity !== localParticipant.identity);

    return (
        <div className="flex flex-col h-full gap-2 p-2 relative" dir="rtl">
            {/* CSS styles for reactions */}
            <style>{`
                @keyframes floatUp {
                    0%   { transform: translateY(0) scale(1); opacity: 1; }
                    60%  { transform: translateY(-180px) scale(1.15); opacity: 0.9; }
                    100% { transform: translateY(-300px) scale(0.7); opacity: 0; }
                }
            `}</style>

            {/* Raised Hands Banner */}
            {raisedHands.size > 0 && (
                <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-2.5 flex-wrap animate-in slide-in-from-top-2 z-10">
                    <Hand size={16} className="text-amber-400 shrink-0 animate-bounce" />
                    <span className="text-amber-300 text-sm font-bold shrink-0">طلاب رافعين إيدهم:</span>
                    {Array.from(raisedHands.entries()).map(([identity, name]) => (
                        <div key={identity} className="flex items-center gap-1.5 bg-amber-500/20 border border-amber-500/30 rounded-lg px-2.5 py-1">
                            <span className="text-white text-xs font-bold">{name}</span>
                            <button
                                onClick={() => handleGrantMic(identity)}
                                disabled={grantingMic === identity}
                                className="flex items-center gap-1 text-[10px] bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white px-2 py-0.5 rounded-md font-bold transition-colors"
                            >
                                <Mic size={9} />
                                {grantingMic === identity ? '...' : 'فتح الميك'}
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Main Area */}
            <div className="flex flex-1 gap-2 min-h-0 relative">
                {/* Floating Reactions view for Teacher */}
                <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden">
                    {floatingReactions.map(r => (
                        <ReactionBubble key={r.id} reaction={r} onDone={() => removeReaction(r.id)} />
                    ))}
                </div>

                {/* Screen Share or Teacher Camera */}
                <div className="flex-1 relative rounded-xl overflow-hidden bg-slate-900 border border-slate-800 min-h-0">
                    {activeScreenShare && isRealTrack(activeScreenShare) ? (
                        <VideoTrack trackRef={activeScreenShare} className="w-full h-full object-contain" />
                    ) : (
                        <div className="flex h-full items-center justify-center text-slate-600 flex-col gap-3">
                            <MonitorPlay size={48} className="opacity-20" />
                            <p className="text-sm text-slate-500">شارك شاشتك أو فعّل الكاميرا من لوحة التحكم بالأسفل</p>
                        </div>
                    )}
                </div>

                {/* Students Sidebar */}
                {remoteParticipants.length > 0 && (
                    <div className="w-44 flex flex-col gap-2 overflow-y-auto z-10 bg-slate-950/80 p-2 rounded-xl backdrop-blur-sm border border-slate-800">
                        <div className="flex items-center gap-1.5 text-slate-400 text-xs font-bold px-1">
                            <Users size={12} />
                            الطلاب ({remoteParticipants.length})
                        </div>
                        {remoteParticipants.map(p => (
                            <div key={p.identity} className="flex flex-col gap-1">
                                <ParticipantTile participant={p} />
                                {/* Mic control buttons */}
                                <div className="flex gap-1 px-1">
                                    {micGranted.has(p.identity) ? (
                                        <button
                                            onClick={() => handleRevokeMic(p.identity)}
                                            className="flex-1 text-[9px] bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-600/30 px-1.5 py-0.5 rounded-md font-bold transition-colors flex items-center justify-center gap-0.5"
                                        >
                                            <MicOff size={8} /> إغلاق الميك
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() => handleGrantMic(p.identity)}
                                            className="flex-1 text-[9px] bg-green-600/20 hover:bg-green-600/30 text-green-400 border border-green-600/30 px-1.5 py-0.5 rounded-md font-bold transition-colors flex items-center justify-center gap-0.5"
                                        >
                                            <Mic size={8} /> فتح الميك
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Media Control Toolbar for Teacher */}
            <div className="flex items-center justify-center gap-4 bg-slate-900 border border-slate-800 p-3 rounded-xl shrink-0 z-10">
                <button
                    onClick={toggleMic}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all ${
                        micEnabled ? 'bg-indigo-600 hover:bg-indigo-700 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-400 border border-slate-700'
                    }`}
                >
                    {micEnabled ? <Mic size={16} /> : <MicOff size={16} />}
                    {micEnabled ? 'إيقاف المايك' : 'تشغيل المايك'}
                </button>

                <button
                    onClick={toggleCamera}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all ${
                        camEnabled ? 'bg-indigo-600 hover:bg-indigo-700 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-400 border border-slate-700'
                    }`}
                >
                    <Video size={16} />
                    {camEnabled ? 'إيقاف الكاميرا' : 'تشغيل الكاميرا'}
                </button>

                <button
                    onClick={toggleScreenShare}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all ${
                        screenShared ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-400 border border-slate-700'
                    }`}
                >
                    <MonitorPlay size={16} />
                    {screenShared ? 'إيقاف المشاركة' : 'مشاركة الشاشة'}
                </button>
                {reactCount > 0 && (
                    <span className="text-white/60 text-xs bg-white/10 px-2 py-1 rounded-lg">تفاعلات: {reactCount} ❤️</span>
                )}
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
                    {/* LiveKit - Teacher Room View with Raise Hand Panel */}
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
                                <TeacherRoomView sessionId={id} />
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
