'use client';

/**
 * LiveRoomLayout - YouTube Live Style
 * ✅ فيديو Full Screen
 * ✅ Floating Reactions (قلوب وإيموجيز تطير فوق الشاشة)
 * ✅ رفع الإيد
 * ✅ ميك بإذن المدرس
 */

import { useEffect, useState, useCallback, useRef } from 'react';
import {
    useParticipants,
    useTracks,
    useRoomContext,
    useLocalParticipant,
    VideoTrack,
    AudioTrack,
} from '@livekit/components-react';
import type { TrackReference } from '@livekit/components-react';
import { Track, RoomEvent, Participant } from 'livekit-client';
import { Hand, HandMetal, Mic, MicOff, Monitor } from 'lucide-react';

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

// ── الإيموجيز المتاحة ──
const REACTIONS = [
    { emoji: '❤️', label: 'قلب' },
    { emoji: '🔥', label: 'نار' },
    { emoji: '👏', label: 'تصفيق' },
    { emoji: '😮', label: 'ده!' },
    { emoji: '😂', label: 'هههه' },
    { emoji: '💯', label: 'تمام' },
];

// ─── Floating Reaction Bubble ───────────────────────────────────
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

    // ── States ──
    const [handRaised, setHandRaised] = useState(false);
    const [raisedHands, setRaisedHands] = useState<Map<string, string>>(new Map());
    const [floatingReactions, setFloatingReactions] = useState<FloatingReaction[]>([]);
    const [micEnabled, setMicEnabled] = useState(false);
    const [micPermission, setMicPermission] = useState(false);
    const [showReactions, setShowReactions] = useState(false);
    const [reactCount, setReactCount] = useState(0);
    const reactionCooldown = useRef(false);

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
        const x = 5 + Math.random() * 85; // random x 5-90%
        setFloatingReactions(prev => [...prev.slice(-20), { id, emoji, x, senderName }]);
    }, []);

    const removeReaction = useCallback((id: string) => {
        setFloatingReactions(prev => prev.filter(r => r.id !== id));
    }, []);

    // ── إرسال Reaction ──
    const sendReaction = useCallback(async (emoji: string) => {
        if (reactionCooldown.current) return;
        reactionCooldown.current = true;
        setTimeout(() => { reactionCooldown.current = false; }, 500);

        const myName = userName || localParticipant.name || '...';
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
        setShowReactions(false);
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
    const toggleMic = useCallback(async () => {
        try {
            await localParticipant.setMicrophoneEnabled(!micEnabled);
            setMicEnabled(v => !v);
        } catch (err) { console.error('[Mic]', err); }
    }, [micEnabled, localParticipant]);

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
                    0%   { transform: translateY(0) scale(1); opacity: 1; }
                    60%  { transform: translateY(-180px) scale(1.15); opacity: 0.9; }
                    100% { transform: translateY(-300px) scale(0.7); opacity: 0; }
                }
                @keyframes popIn {
                    0%   { transform: scale(0.5); opacity: 0; }
                    70%  { transform: scale(1.2); }
                    100% { transform: scale(1); opacity: 1; }
                }
                .reaction-btn { animation: popIn 0.25s ease-out; }
            `}</style>

            <div className="relative w-full h-full bg-black overflow-hidden select-none">

                {/* ══ Main Video - Full Screen ══ */}
                <div className="absolute inset-0">
                    {activeScreenShare ? (
                        <VideoTrack trackRef={activeScreenShare} className="w-full h-full object-contain" />
                    ) : realCam ? (
                        <VideoTrack trackRef={realCam} className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-slate-950">
                            <div className="w-24 h-24 rounded-full bg-slate-800 flex items-center justify-center mb-4">
                                <Monitor size={40} className="text-slate-600" />
                            </div>
                            <p className="text-slate-500 text-sm">في انتظار المعلم...</p>
                        </div>
                    )}
                    {realMic && <AudioTrack trackRef={realMic} />}
                    {otherAudio.map(t => isRealTrack(t) ? <AudioTrack key={t.participant?.identity} trackRef={t} /> : null)}
                </div>

                {/* ══ Screen Share Badge ══ */}
                {activeScreenShare && (
                    <div className="absolute top-4 left-4 z-20 flex items-center gap-1.5 bg-blue-600/90 text-white text-xs font-bold px-3 py-1.5 rounded-full backdrop-blur-sm">
                        <Monitor size={12} /> مشاركة الشاشة
                    </div>
                )}

                {/* ══ Teacher: Raised Hands Banner ══ */}
                {isTeacher && raisedHands.size > 0 && (
                    <div className="absolute top-4 right-4 z-20 flex flex-col gap-2 max-w-xs" dir="rtl">
                        {Array.from(raisedHands.entries()).map(([identity, name]) => (
                            <div key={identity} className="flex items-center gap-2 bg-black/70 backdrop-blur-sm border border-amber-500/40 rounded-2xl px-3 py-2">
                                <span className="text-lg">✋</span>
                                <span className="text-white text-xs font-bold flex-1 truncate">{name}</span>
                                <button
                                    onClick={() => handleGrantMic(identity)}
                                    className="flex items-center gap-1 text-[10px] bg-green-600 hover:bg-green-700 text-white px-2 py-1 rounded-xl font-bold transition-colors whitespace-nowrap"
                                >
                                    <Mic size={9} /> فتح الميك
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                {/* ══ Floating Reactions ══ */}
                <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden">
                    {floatingReactions.map(r => (
                        <ReactionBubble key={r.id} reaction={r} onDone={() => removeReaction(r.id)} />
                    ))}
                </div>

                {/* ══ Reaction Picker Popup ══ */}
                {showReactions && (
                    <div
                        className="absolute bottom-20 left-1/2 -translate-x-1/2 z-30 flex gap-3 bg-black/70 backdrop-blur-xl border border-white/10 rounded-3xl px-4 py-3"
                        dir="ltr"
                    >
                        {REACTIONS.map(({ emoji, label }) => (
                            <button
                                key={emoji}
                                onClick={() => sendReaction(emoji)}
                                className="reaction-btn flex flex-col items-center gap-1 hover:scale-125 active:scale-90 transition-transform"
                                title={label}
                            >
                                <span style={{ fontSize: '1.8rem', lineHeight: 1 }}>{emoji}</span>
                            </button>
                        ))}
                    </div>
                )}

                {/* ══ Bottom Bar ══ */}
                <div className="absolute bottom-0 left-0 right-0 z-20 flex items-center justify-between px-4 py-3 bg-linear-to-t from-black/80 to-transparent" dir="rtl">

                    {/* Right: Reaction count */}
                    <div className="flex items-center gap-1.5 text-white/60 text-xs font-bold">
                        {reactCount > 0 && <span className="bg-white/10 rounded-full px-2 py-0.5">{reactCount} ❤️</span>}
                        <span className="text-white/40">{participants.length} مشارك</span>
                    </div>

                    {/* Center: Action Buttons */}
                    <div className="flex items-center gap-3">

                        {/* ❤️ زرار الـ Reaction */}
                        {!isTeacher && (
                            <button
                                onClick={() => setShowReactions(v => !v)}
                                className={`flex flex-col items-center transition-all active:scale-90 ${showReactions ? 'scale-110' : ''}`}
                            >
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl transition-all ${showReactions ? 'bg-pink-500/40 border-2 border-pink-400' : 'bg-white/10 hover:bg-white/20'}`}>
                                    ❤️
                                </div>
                                <span className="text-white/60 text-[9px] mt-0.5">تفاعل</span>
                            </button>
                        )}

                        {/* ✋ رفع الإيد */}
                        {!isTeacher && (
                            <button
                                onClick={toggleRaiseHand}
                                className="flex flex-col items-center transition-all active:scale-90"
                            >
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl transition-all ${handRaised ? 'bg-amber-500/40 border-2 border-amber-400 scale-110' : 'bg-white/10 hover:bg-white/20'}`}>
                                    {handRaised ? '✋' : '🤚'}
                                </div>
                                <span className="text-white/60 text-[9px] mt-0.5">{handRaised ? 'إيدك مرفوعة' : 'ارفع إيدك'}</span>
                            </button>
                        )}

                        {/* 🎤 ميك (بعد إذن المدرس) */}
                        {!isTeacher && micPermission && (
                            <button
                                onClick={toggleMic}
                                className="flex flex-col items-center transition-all active:scale-90"
                            >
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${micEnabled ? 'bg-green-600/60 border-2 border-green-400 scale-110' : 'bg-white/10 hover:bg-white/20'}`}>
                                    {micEnabled ? <Mic size={22} className="text-white" /> : <MicOff size={22} className="text-white/60" />}
                                </div>
                                <span className="text-white/60 text-[9px] mt-0.5">{micEnabled ? 'ميك شغال' : 'شغّل الميك'}</span>
                            </button>
                        )}
                    </div>

                    {/* Left: Teacher name / session info */}
                    <div className="text-white/50 text-xs truncate max-w-[100px]">
                        {mainParticipant?.name || ''}
                    </div>
                </div>

                {/* ══ Tap anywhere on video to send ❤️ (like YouTube) ══ */}
                {!isTeacher && !showReactions && (
                    <div
                        className="absolute inset-0 z-10"
                        onDoubleClick={() => sendReaction('❤️')}
                    />
                )}
            </div>
        </>
    );
}
