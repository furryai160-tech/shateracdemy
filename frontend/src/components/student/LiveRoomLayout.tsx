'use client';

/**
 * LiveRoomLayout - YouTube Live Style for Student
 * ✅ فيديو Full Screen
 * ✅ Floating Reactions (قلوب وإيموجيز تطير فوق الشاشة)
 * ✅ رفع الإيد
 * ✅ ميك بإذن المدرس
 * ✅ محادثة مباشرة (Chat) جانبية مثل يوتيوب لايف
 */

import { useEffect, useState, useCallback, useRef } from 'react';
import {
    useParticipants,
    useTracks,
    useRoomContext,
    useLocalParticipant,
    VideoTrack,
    AudioTrack,
    useChat,
} from '@livekit/components-react';
import type { TrackReference } from '@livekit/components-react';
import { Track, RoomEvent, Participant } from 'livekit-client';
import { Hand, Mic, MicOff, Monitor, MessageSquare, Send, X } from 'lucide-react';

// ─── Types ─────────────────────────────────────────────────────
function isRealTrack(t: any): t is TrackReference {
    return t.publication !== undefined;
}

interface DataMessage {
    type: 'raise_hand' | 'lower_hand' | 'reaction';
    participantIdentity: string;
    participantName: string;
    emoji?: string;
}

interface FloatingReaction {
    id: string;
    emoji: string;
    x: number; // % position left
    senderName: string;
}

// ── إيموجيز التفاعل ──
const REACTIONS = [
    { emoji: '❤️', label: 'قلب' },
    { emoji: '🔥', label: 'نار' },
    { emoji: '👏', label: 'تصفيق' },
    { emoji: '😮', label: 'واو' },
    { emoji: '😂', label: 'ضحك' },
    { emoji: '💯', label: '100' },
];

// ─── Floating Reaction Bubble ───────────────────────────────────
function ReactionBubble({ reaction, onDone }: { reaction: FloatingReaction; onDone: () => void }) {
    useEffect(() => {
        const t = setTimeout(onDone, 3000);
        return () => clearTimeout(t);
    }, [onDone]);

    return (
        <div
            className="absolute pointer-events-none select-none z-30 flex flex-col items-center gap-0.5"
            style={{
                left: `${reaction.x}%`,
                bottom: '100px',
                animation: 'floatUp 3s ease-out forwards',
            }}
        >
            <span style={{ fontSize: '2.2rem', lineHeight: 1 }}>{reaction.emoji}</span>
            <span className="text-white/80 text-[10px] font-bold bg-black/60 px-2 py-0.5 rounded-full shadow-md whitespace-nowrap">
                {reaction.senderName}
            </span>
        </div>
    );
}

// ─── Main Layout ────────────────────────────────────────────────
interface LiveRoomLayoutProps {
    isTeacher?: boolean;
    sessionId: string;
    userName?: string;
}

export function LiveRoomLayout({ isTeacher = false, sessionId, userName }: LiveRoomLayoutProps) {
    const room = useRoomContext();
    const { localParticipant } = useLocalParticipant();
    const participants = useParticipants();

    const allVideoTracks = useTracks([{ source: Track.Source.Camera, withPlaceholder: true }]);
    const allAudioTracks = useTracks([{ source: Track.Source.Microphone, withPlaceholder: false }]);
    const screenShareTracks = useTracks([{ source: Track.Source.ScreenShare, withPlaceholder: false }]);
    const activeScreenShare = screenShareTracks.find(isRealTrack) ?? null;

    // Chat Hooks
    const { chatMessages, send: sendChatMessage } = useChat();
    const [chatInput, setChatInput] = useState('');
    const [showChat, setShowChat] = useState(true);
    const chatEndRef = useRef<HTMLDivElement>(null);

    // ── States ──
    const [handRaised, setHandRaised] = useState(false);
    const [raisedHands, setRaisedHands] = useState<Map<string, string>>(new Map());
    const [floatingReactions, setFloatingReactions] = useState<FloatingReaction[]>([]);
    const [reactCount, setReactCount] = useState(0);
    const reactionCooldown = useRef(false);

    // ── Mic state للطالب ──
    const [micEnabled, setMicEnabled] = useState(false);
    const [micPermission, setMicPermission] = useState(false);
    const [showReactions, setShowReactions] = useState(false);

    // Auto-scroll chat
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatMessages, showChat]);

    // ── استقبال DataChannel messages ──
    useEffect(() => {
        const handleData = (payload: Uint8Array) => {
            try {
                const msg: DataMessage = JSON.parse(new TextDecoder().decode(payload));
                if (msg.type === 'raise_hand') {
                    setRaisedHands(prev => new Map(prev).set(msg.participantIdentity, msg.participantName));
                } else if (msg.type === 'lower_hand') {
                    setRaisedHands(prev => { const next = new Map(prev); next.delete(msg.participantIdentity); return next; });
                } else if (msg.type === 'reaction' && msg.emoji) {
                    addFloatingReaction(msg.emoji, msg.participantName);
                    setReactCount(c => c + 1);
                }
            } catch { /* non-critical */ }
        };
        room.on(RoomEvent.DataReceived, handleData);
        return () => { room.off(RoomEvent.DataReceived, handleData); };
    }, [room]);

    // ── مراقبة فتح الميك ──
    useEffect(() => {
        const check = () => setMicPermission(!!localParticipant.permissions?.canPublish);
        check();
        room.on(RoomEvent.ParticipantPermissionsChanged, check);
        return () => { room.off(RoomEvent.ParticipantPermissionsChanged, check); };
    }, [room, localParticipant]);

    // ── إضافة Floating Reaction ──
    const addFloatingReaction = useCallback((emoji: string, senderName: string) => {
        const id = `${Date.now()}_${Math.random()}`;
        const x = 10 + Math.random() * 80; // 10% to 90%
        setFloatingReactions(prev => [...prev.slice(-25), { id, emoji, x, senderName }]);
    }, []);

    const removeReaction = useCallback((id: string) => {
        setFloatingReactions(prev => prev.filter(r => r.id !== id));
    }, []);

    // ── إرسال Reaction ──
    const sendReaction = useCallback(async (emoji: string) => {
        if (reactionCooldown.current) return;
        reactionCooldown.current = true;
        setTimeout(() => { reactionCooldown.current = false; }, 350);

        const myName = userName || localParticipant.name || 'طالب';
        addFloatingReaction(emoji, myName);
        setReactCount(c => c + 1);

        const msg: DataMessage = {
            type: 'reaction',
            participantIdentity: localParticipant.identity,
            participantName: myName,
            emoji,
        };
        const encoded = new TextEncoder().encode(JSON.stringify(msg));
        await room.localParticipant.publishData(encoded, { reliable: false });
    }, [userName, localParticipant, room, addFloatingReaction]);

    // ── رفع الإيد ──
    const toggleRaiseHand = useCallback(async () => {
        const next = !handRaised;
        setHandRaised(next);
        const msg: DataMessage = {
            type: next ? 'raise_hand' : 'lower_hand',
            participantIdentity: localParticipant.identity,
            participantName: userName || localParticipant.name || localParticipant.identity,
        };
        await room.localParticipant.publishData(new TextEncoder().encode(JSON.stringify(msg)), { reliable: true });
        if (next) setRaisedHands(prev => new Map(prev).set(msg.participantIdentity, msg.participantName));
        else setRaisedHands(prev => { const n = new Map(prev); n.delete(msg.participantIdentity); return n; });
    }, [handRaised, localParticipant, room, userName]);

    // ── فتح الميك (من المدرس) ──
    const handleGrantMic = useCallback(async (participantIdentity: string) => {
        try {
            const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
            await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.alshateracademy.com'}/live-sessions/${sessionId}/grant-mic`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
                body: JSON.stringify({ participantIdentity }),
            });
            setRaisedHands(prev => { const n = new Map(prev); n.delete(participantIdentity); return n; });
        } catch (err) { console.error('[GrantMic]', err); }
    }, [sessionId]);

    // ── Mic toggle ──
    const toggleMic = async () => {
        try {
            await localParticipant.setMicrophoneEnabled(!micEnabled);
            setMicEnabled(v => !v);
        } catch (err) { console.error('[Mic]', err); }
    };

    const handleSendChat = () => {
        if (!chatInput.trim()) return;
        sendChatMessage(chatInput.trim());
        setChatInput('');
    };

    // ─── Main Video Source ────────────────────────────────────────
    const mainParticipant = participants[0];
    const camTrack = allVideoTracks.find(t => t.participant?.identity === mainParticipant?.identity);
    const micTrack = allAudioTracks.find(t => t.participant?.identity === mainParticipant?.identity);
    const hasVideo = !!(camTrack?.publication?.isSubscribed && !camTrack?.publication?.isMuted);
    const realCam: TrackReference | null = hasVideo && camTrack && isRealTrack(camTrack) ? camTrack : null;
    const realMic: TrackReference | null = micTrack && isRealTrack(micTrack) ? micTrack : null;

    // Audio for other participants
    const otherAudio = allAudioTracks.filter(t => t.participant?.identity !== mainParticipant?.identity);

    return (
        <>
            {/* ── CSS Animation ── */}
            <style>{`
                @keyframes floatUp {
                    0%   { transform: translateY(0) scale(0.8) rotate(0deg); opacity: 1; }
                    50%  { transform: translateY(-150px) scale(1.2) rotate(10deg); opacity: 0.95; }
                    100% { transform: translateY(-280px) scale(0.8) rotate(-10deg); opacity: 0; }
                }
                @keyframes popIn {
                    0%   { transform: scale(0.5); opacity: 0; }
                    70%  { transform: scale(1.2); }
                    100% { transform: scale(1); opacity: 1; }
                }
                .reaction-btn { animation: popIn 0.2s ease-out; }
            `}</style>

            <div className="flex h-full w-full bg-black select-none overflow-hidden" dir="rtl">
                
                {/* ══ Video & Controls Area (Left Side / Full Width on mobile) ══ */}
                <div className="flex-1 relative flex flex-col min-w-0 h-full">

                    {/* Main Video Screen */}
                    <div className="flex-1 relative overflow-hidden bg-slate-950">
                        {activeScreenShare ? (
                            <VideoTrack trackRef={activeScreenShare} className="w-full h-full object-contain" />
                        ) : realCam ? (
                            <VideoTrack trackRef={realCam} className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center">
                                <div className="w-20 h-20 rounded-full bg-slate-900 flex items-center justify-center mb-4 border border-slate-800">
                                    <Monitor size={32} className="text-slate-600 animate-pulse" />
                                </div>
                                <p className="text-slate-400 text-sm font-medium">في انتظار المعلم وبدء البث...</p>
                            </div>
                        )}

                        {realMic && <AudioTrack trackRef={realMic} />}
                        {otherAudio.map(t => isRealTrack(t) ? <AudioTrack key={t.participant?.identity} trackRef={t} /> : null)}

                        {/* Screen Share Badge */}
                        {activeScreenShare && (
                            <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5 bg-blue-600/90 text-white text-[11px] font-bold px-3 py-1.5 rounded-full shadow-lg backdrop-blur-md">
                                <Monitor size={12} /> مشاركة الشاشة
                            </div>
                        )}

                        {/* Floating Reactions overlay */}
                        <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden">
                            {floatingReactions.map(r => (
                                <ReactionBubble key={r.id} reaction={r} onDone={() => removeReaction(r.id)} />
                            ))}
                        </div>

                        {/* Double tap zone for instant hearts */}
                        {!isTeacher && !showReactions && (
                            <div
                                className="absolute inset-0 z-10"
                                onDoubleClick={() => sendReaction('❤️')}
                            />
                        )}
                    </div>

                    {/* Controls Bar */}
                    <div className="shrink-0 bg-slate-900/95 border-t border-slate-800 px-4 py-3 flex items-center justify-between gap-3 backdrop-blur-sm z-20">
                        {/* Right: Info & Chat Toggle */}
                        <div className="flex items-center gap-2">
                            <span className="text-white/40 text-xs font-bold">{participants.length} مشارك</span>
                            <button
                                onClick={() => setShowChat(v => !v)}
                                className={`p-2 rounded-xl flex items-center justify-center transition-all ${
                                    showChat ? 'bg-indigo-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                                }`}
                                title="المحادثة المباشرة"
                            >
                                <MessageSquare size={18} />
                            </button>
                        </div>

                        {/* Center: Main interaction tools */}
                        <div className="flex items-center gap-3 relative">
                            {/* Reaction Picker Popup */}
                            {showReactions && (
                                <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-30 flex gap-2 bg-slate-950/95 border border-slate-800 rounded-2xl px-3 py-2.5 shadow-2xl backdrop-blur-xl">
                                    {REACTIONS.map(({ emoji, label }) => (
                                        <button
                                            key={emoji}
                                            onClick={() => sendReaction(emoji)}
                                            className="reaction-btn hover:scale-130 active:scale-90 transition-transform px-1"
                                            title={label}
                                        >
                                            <span style={{ fontSize: '1.8rem', lineHeight: 1 }}>{emoji}</span>
                                        </button>
                                    ))}
                                </div>
                            )}

                            {/* Emojis Button */}
                            {!isTeacher && (
                                <button
                                    onClick={() => setShowReactions(v => !v)}
                                    className={`w-11 h-11 rounded-full flex items-center justify-center text-xl transition-all ${
                                        showReactions ? 'bg-pink-600 text-white scale-105' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                                    }`}
                                >
                                    ❤️
                                </button>
                            )}

                            {/* Raise Hand Button */}
                            {!isTeacher && (
                                <button
                                    onClick={toggleRaiseHand}
                                    className={`w-11 h-11 rounded-full flex items-center justify-center text-xl transition-all ${
                                        handRaised ? 'bg-amber-500 text-white scale-105 animate-pulse' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                                    }`}
                                    title={handRaised ? 'خفض اليد' : 'رفع اليد'}
                                >
                                    ✋
                                </button>
                            )}

                            {/* Teacher Mic Control */}
                            {!isTeacher && micPermission && (
                                <button
                                    onClick={toggleMic}
                                    className={`w-11 h-11 rounded-full flex items-center justify-center transition-all ${
                                        micEnabled ? 'bg-green-600 text-white scale-105' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                                    }`}
                                    title={micEnabled ? 'قفل المايك' : 'فتح المايك'}
                                >
                                    {micEnabled ? <Mic size={18} /> : <MicOff size={18} />}
                                </button>
                            )}
                        </div>

                        {/* Left: Identity Fallback */}
                        <div className="text-slate-500 text-xs truncate max-w-[120px] font-bold">
                            {userName || ''}
                        </div>
                    </div>
                </div>

                {/* ══ YouTube style Live Chat (Right Side) ══ */}
                {showChat && (
                    <div className="w-80 shrink-0 bg-slate-900 border-r border-slate-800 flex flex-col h-full z-20">
                        {/* Chat Header */}
                        <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
                            <span className="text-white font-bold text-sm flex items-center gap-1.5">
                                <MessageSquare size={16} className="text-indigo-400" />
                                المحادثة المباشرة
                            </span>
                            <button
                                onClick={() => setShowChat(false)}
                                className="p-1 rounded hover:bg-slate-800 text-slate-400"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        {/* Message List */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0 bg-slate-950/30">
                            {chatMessages.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-slate-600 gap-1.5 p-4 text-center">
                                    <MessageSquare size={24} className="opacity-20" />
                                    <p className="text-xs">رحب بالجميع وابدأ الكتابة!</p>
                                </div>
                            ) : (
                                chatMessages.map((msg, idx) => (
                                    <div key={idx} className="text-xs break-words bg-slate-800/40 hover:bg-slate-800/80 p-2 rounded-xl border border-slate-800/20 transition-colors">
                                        <span className="font-extrabold text-indigo-400 ml-1.5">{msg.from?.name || 'مشارك'}</span>
                                        <span className="text-slate-300">{msg.message}</span>
                                    </div>
                                ))
                            )}
                            <div ref={chatEndRef} />
                        </div>

                        {/* Message Send Form */}
                        <div className="p-3 border-t border-slate-800 bg-slate-900">
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="ارسل رسالة للمحادثة..."
                                    value={chatInput}
                                    onChange={e => setChatInput(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && handleSendChat()}
                                    className="flex-1 bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none focus:border-indigo-500 transition-colors"
                                />
                                <button
                                    onClick={handleSendChat}
                                    disabled={!chatInput.trim()}
                                    className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl disabled:opacity-40 disabled:hover:bg-indigo-600 transition-all shrink-0"
                                >
                                    <Send size={14} />
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
