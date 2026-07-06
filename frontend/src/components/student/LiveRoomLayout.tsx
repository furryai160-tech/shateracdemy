'use client';

/**
 * LiveRoomLayout - Custom LiveKit Layout للطالب
 * ✅ Screen Share يأخد كامل الشاشة
 * ✅ رفع الإيد via LiveKit DataChannel
 * ✅ أسماء حقيقية للمشاركين
 * ✅ زرار تفعيل الميك للطالب بعد إذن المدرس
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
import { Hand, HandMetal, Mic, MicOff, Monitor, User2, Users, ChevronLeft, ChevronRight } from 'lucide-react';

// ─── Type guard ────────────────────────────────────────────────
function isRealTrack(t: any): t is TrackReference {
    return t.publication !== undefined;
}

// ─── نوع رسالة رفع الإيد ───────────────────────────────────────
interface RaiseHandMessage {
    type: 'raise_hand' | 'lower_hand';
    participantIdentity: string;
    participantName: string;
}

// ─── Mini Participant Tile (في الـ overlay bar) ─────────────────
function MiniTile({
    participant,
    allVideoTracks,
    allAudioTracks,
    isTeacher,
}: {
    participant: Participant;
    allVideoTracks: any[];
    allAudioTracks: any[];
    isTeacher?: boolean;
}) {
    const camTrack = allVideoTracks.find(t => t.participant?.identity === participant.identity);
    const micTrack = allAudioTracks.find(t => t.participant?.identity === participant.identity);
    const isMicOn = !!(micTrack?.publication?.isSubscribed && !micTrack?.publication?.isMuted);
    const hasVideo = !!(camTrack?.publication?.isSubscribed && !camTrack?.publication?.isMuted);
    const realCamTrack: TrackReference | null = (hasVideo && camTrack && isRealTrack(camTrack)) ? camTrack : null;
    const realMicTrack: TrackReference | null = (micTrack && isRealTrack(micTrack)) ? micTrack : null;

    return (
        <div className={`relative rounded-xl overflow-hidden bg-slate-800 border shrink-0 w-28 aspect-video ${isTeacher ? 'border-indigo-500/60' : 'border-slate-700/50'}`}>
            {realCamTrack ? (
                <VideoTrack trackRef={realCamTrack} className="absolute inset-0 w-full h-full object-cover" />
            ) : (
                <div className="w-full h-full flex items-center justify-center">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-black ${isTeacher ? 'bg-indigo-600/40 text-indigo-300' : 'bg-slate-700 text-slate-300'}`}>
                        {(participant.name || participant.identity || '?')[0]?.toUpperCase()}
                    </div>
                </div>
            )}
            {realMicTrack && <AudioTrack trackRef={realMicTrack} />}
            <div className="absolute bottom-0 left-0 right-0 bg-black/60 px-1.5 py-1 flex items-center justify-between">
                <span className="text-white text-[9px] font-bold truncate flex-1">
                    {participant.name || participant.identity}
                </span>
                {isMicOn
                    ? <Mic size={8} className="text-green-400 shrink-0" />
                    : <MicOff size={8} className="text-slate-500 shrink-0" />
                }
            </div>
        </div>
    );
}

// ─── Main Layout Component ──────────────────────────────────────
interface LiveRoomLayoutProps {
    isTeacher?: boolean;
    sessionId: string;
    userName?: string;
}

export function LiveRoomLayout({ isTeacher = false, sessionId, userName }: LiveRoomLayoutProps) {
    const room = useRoomContext();
    const { localParticipant } = useLocalParticipant();
    const participants = useParticipants();

    // ── Tracks ──
    const allVideoTracks = useTracks([{ source: Track.Source.Camera, withPlaceholder: true }]);
    const allAudioTracks = useTracks([{ source: Track.Source.Microphone, withPlaceholder: false }]);
    const screenShareTracks = useTracks([{ source: Track.Source.ScreenShare, withPlaceholder: false }]);
    const activeScreenShare = screenShareTracks.find(isRealTrack) ?? null;

    // ── Raise Hand ──
    const [handRaised, setHandRaised] = useState(false);
    const [raisedHands, setRaisedHands] = useState<Map<string, string>>(new Map());

    // ── Mic state للطالب ──
    const [micEnabled, setMicEnabled] = useState(false);
    const [micPermission, setMicPermission] = useState<'pending' | 'granted' | 'denied'>('pending');

    // ── Participants bar toggle ──
    const [showParticipants, setShowParticipants] = useState(true);

    // ── استقبال رسائل رفع الإيد ──
    useEffect(() => {
        const handleData = (payload: Uint8Array) => {
            try {
                const msg: RaiseHandMessage = JSON.parse(new TextDecoder().decode(payload));
                if (msg.type === 'raise_hand') {
                    setRaisedHands(prev => new Map(prev).set(msg.participantIdentity, msg.participantName));
                } else if (msg.type === 'lower_hand') {
                    setRaisedHands(prev => { const next = new Map(prev); next.delete(msg.participantIdentity); return next; });
                }
            } catch { /* non-critical */ }
        };
        room.on(RoomEvent.DataReceived, handleData);
        return () => { room.off(RoomEvent.DataReceived, handleData); };
    }, [room]);

    // ── مراقبة تغيير الـ permissions (لو المدرس فتح الميك) ──
    useEffect(() => {
        const checkPermission = () => {
            const pub = localParticipant.permissions;
            if (pub?.canPublish) {
                setMicPermission('granted');
            }
        };
        checkPermission();
        room.on(RoomEvent.ParticipantPermissionsChanged, checkPermission);
        return () => { room.off(RoomEvent.ParticipantPermissionsChanged, checkPermission); };
    }, [room, localParticipant]);

    // ── تفعيل/تعطيل الميك للطالب ──
    const toggleMic = useCallback(async () => {
        try {
            if (micEnabled) {
                await localParticipant.setMicrophoneEnabled(false);
                setMicEnabled(false);
            } else {
                await localParticipant.setMicrophoneEnabled(true);
                setMicEnabled(true);
            }
        } catch (err) {
            console.error('[Mic Toggle]', err);
        }
    }, [micEnabled, localParticipant]);

    // ── إرسال رفع/خفض الإيد ──
    const toggleRaiseHand = useCallback(async () => {
        const nextState = !handRaised;
        setHandRaised(nextState);
        const msg: RaiseHandMessage = {
            type: nextState ? 'raise_hand' : 'lower_hand',
            participantIdentity: localParticipant.identity,
            participantName: localParticipant.name || localParticipant.identity,
        };
        const encoded = new TextEncoder().encode(JSON.stringify(msg));
        await room.localParticipant.publishData(encoded, { reliable: true });
        if (nextState) {
            setRaisedHands(prev => new Map(prev).set(msg.participantIdentity, msg.participantName));
        } else {
            setRaisedHands(prev => { const next = new Map(prev); next.delete(msg.participantIdentity); return next; });
        }
    }, [handRaised, localParticipant, room]);

    // ── فتح الميك من المدرس ──
    const handleGrantMic = useCallback(async (participantIdentity: string) => {
        try {
            const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.alshateracademy.com';
            await fetch(`${apiUrl}/live-sessions/${sessionId}/grant-mic`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
                body: JSON.stringify({ participantIdentity }),
            });
            setRaisedHands(prev => { const next = new Map(prev); next.delete(participantIdentity); return next; });
        } catch (err) { console.error('[GrantMic]', err); }
    }, [sessionId]);

    // ── تحديد المدرس هو اللي عنده screen share أو الأول ──
    const teacherParticipant = participants[0];
    const otherParticipants = participants.slice(1);

    return (
        <div className="flex flex-col h-full w-full bg-slate-950 overflow-hidden">

            {/* ── Raised Hands Bar (للمدرس فقط) ── */}
            {isTeacher && raisedHands.size > 0 && (
                <div className="flex items-center gap-2 bg-amber-500/10 border-b border-amber-500/30 px-4 py-2 flex-wrap shrink-0">
                    <Hand size={15} className="text-amber-400 shrink-0 animate-bounce" />
                    <span className="text-amber-300 text-xs font-bold shrink-0">طلاب رافعين إيدهم:</span>
                    {Array.from(raisedHands.entries()).map(([identity, name]) => (
                        <div key={identity} className="flex items-center gap-1 bg-amber-500/20 rounded-lg px-2 py-0.5">
                            <span className="text-white text-xs font-bold">{name}</span>
                            <button
                                onClick={() => handleGrantMic(identity)}
                                className="flex items-center gap-0.5 text-[9px] bg-green-600 hover:bg-green-700 text-white px-1.5 py-0.5 rounded font-bold transition-colors"
                            >
                                <Mic size={8} /> فتح الميك
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* ── Main View - يأخد كامل الشاشة ── */}
            <div className="flex-1 relative overflow-hidden min-h-0">

                {/* الـ Main Content (Screen Share أو كاميرا المدرس) */}
                <div className="absolute inset-0 bg-black">
                    {activeScreenShare ? (
                        <VideoTrack
                            trackRef={activeScreenShare}
                            className="w-full h-full object-contain"
                        />
                    ) : teacherParticipant ? (
                        <>
                            {/* كاميرا المدرس - تأخد كل الشاشة */}
                            {(() => {
                                const camTrack = allVideoTracks.find(t => t.participant?.identity === teacherParticipant.identity);
                                const micTrack = allAudioTracks.find(t => t.participant?.identity === teacherParticipant.identity);
                                const hasVideo = !!(camTrack?.publication?.isSubscribed && !camTrack?.publication?.isMuted);
                                const realCam: TrackReference | null = (hasVideo && camTrack && isRealTrack(camTrack)) ? camTrack : null;
                                const realMic: TrackReference | null = (micTrack && isRealTrack(micTrack)) ? micTrack : null;
                                return (
                                    <>
                                        {realCam ? (
                                            <VideoTrack trackRef={realCam} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex flex-col items-center justify-center text-slate-600">
                                                <User2 size={80} className="opacity-10 mb-4" />
                                                <p className="text-slate-500 text-sm">المعلم لم يفعّل الكاميرا</p>
                                            </div>
                                        )}
                                        {realMic && <AudioTrack trackRef={realMic} />}
                                    </>
                                );
                            })()}
                        </>
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-slate-600">
                            <Monitor size={80} className="opacity-10 mb-4" />
                            <p className="text-slate-500 text-sm">في انتظار المعلم...</p>
                        </div>
                    )}
                </div>

                {/* Screen Share badge */}
                {activeScreenShare && (
                    <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5 bg-blue-600/90 text-white text-xs font-bold px-3 py-1.5 rounded-full backdrop-blur-sm">
                        <Monitor size={12} />
                        مشاركة الشاشة
                    </div>
                )}

                {/* ── Participants overlay bar (bottom) ── */}
                {otherParticipants.length > 0 && (
                    <div className="absolute bottom-16 left-0 right-0 z-10 flex items-end justify-end px-3">
                        <div className="flex items-center gap-2">
                            {/* Toggle button */}
                            <button
                                onClick={() => setShowParticipants(v => !v)}
                                className="bg-black/60 text-white rounded-full p-1.5 backdrop-blur-sm border border-white/10 shrink-0"
                            >
                                {showParticipants ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
                            </button>

                            {showParticipants && (
                                <div className="flex gap-2 overflow-x-auto max-w-xs pb-1">
                                    {otherParticipants.map(p => (
                                        <MiniTile
                                            key={p.identity}
                                            participant={p}
                                            allVideoTracks={allVideoTracks}
                                            allAudioTracks={allAudioTracks}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Audio for remaining participants */}
                {otherParticipants.map(p => {
                    const micTrack = allAudioTracks.find(t => t.participant?.identity === p.identity);
                    const realMic: TrackReference | null = (micTrack && isRealTrack(micTrack)) ? micTrack : null;
                    return realMic ? <AudioTrack key={p.identity} trackRef={realMic} /> : null;
                })}
            </div>

            {/* ── Bottom Controls Bar ── */}
            <div className="shrink-0 bg-slate-900/95 border-t border-slate-800 px-4 py-2 flex items-center justify-between gap-3 backdrop-blur-sm">

                {/* عدد المشاركين */}
                <div className="flex items-center gap-1.5 text-slate-400 text-xs">
                    <Users size={13} />
                    <span>{participants.length} مشارك</span>
                </div>

                {/* الأزرار الرئيسية */}
                <div className="flex items-center gap-2">

                    {/* زرار الميك - للطالب فقط بعد إذن المدرس */}
                    {!isTeacher && (
                        micPermission === 'granted' ? (
                            <button
                                onClick={toggleMic}
                                className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-xs transition-all ${
                                    micEnabled
                                        ? 'bg-green-600 hover:bg-green-700 text-white'
                                        : 'bg-slate-700 hover:bg-slate-600 text-slate-300 border border-slate-600'
                                }`}
                            >
                                {micEnabled ? <Mic size={14} /> : <MicOff size={14} />}
                                {micEnabled ? 'ميك شغال' : 'شغّل الميك'}
                            </button>
                        ) : (
                            <div className="flex items-center gap-1.5 text-xs text-slate-500 bg-slate-800/50 px-3 py-1.5 rounded-full border border-slate-700/50">
                                <MicOff size={12} />
                                <span>انتظر إذن المدرس</span>
                            </div>
                        )
                    )}

                    {/* زرار رفع الإيد - للطالب فقط */}
                    {!isTeacher && (
                        <button
                            onClick={toggleRaiseHand}
                            className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-xs transition-all duration-200 ${
                                handRaised
                                    ? 'bg-amber-500 hover:bg-amber-600 text-white scale-105'
                                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                            }`}
                        >
                            {handRaised ? (
                                <><HandMetal size={14} className="animate-bounce" /> إيدك مرفوعة</>
                            ) : (
                                <><Hand size={14} /> ارفع إيدك</>
                            )}
                        </button>
                    )}
                </div>

                {/* اسم الطالب */}
                <div className="text-slate-500 text-xs truncate max-w-[100px]">
                    {userName || ''}
                </div>
            </div>
        </div>
    );
}
