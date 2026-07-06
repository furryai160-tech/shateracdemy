'use client';

/**
 * LiveRoomLayout - Custom LiveKit Layout للطالب
 * ✅ Screen Share ثابت مش بيقفل
 * ✅ رفع الإيد via LiveKit DataChannel
 * ✅ أسماء حقيقية للمشاركين
 * ✅ شكل مضبوط للطلاب في Grid
 */

import { useEffect, useState, useCallback } from 'react';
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
import { Hand, HandMetal, Mic, MicOff, Monitor, User2 } from 'lucide-react';

// ─── Type guard - فلتر الـ placeholder tracks ────────────────────
function isRealTrack(t: any): t is TrackReference {
    return t.publication !== undefined;
}

// ─── نوع رسالة رفع الإيد ───────────────────────────────────────
interface RaiseHandMessage {
    type: 'raise_hand' | 'lower_hand';
    participantIdentity: string;
    participantName: string;
}

// ─── Participant Tile ───────────────────────────────────────────
function ParticipantTile({
    participant,
    isTeacher = false,
    allVideoTracks,
    allAudioTracks,
}: {
    participant: Participant;
    isTeacher?: boolean;
    allVideoTracks: any[];
    allAudioTracks: any[];
}) {
    const camTrack = allVideoTracks.find(t => t.participant?.identity === participant.identity);
    const micTrack = allAudioTracks.find(t => t.participant?.identity === participant.identity);

    const isMicOn = !!(micTrack?.publication?.isSubscribed && !micTrack?.publication?.isMuted);
    const hasVideo = !!(camTrack?.publication?.isSubscribed && !camTrack?.publication?.isMuted);
    // Only pass real (non-placeholder) tracks to VideoTrack/AudioTrack
    const realCamTrack: TrackReference | null = (hasVideo && camTrack && isRealTrack(camTrack)) ? camTrack : null;
    const realMicTrack: TrackReference | null = (micTrack && isRealTrack(micTrack)) ? micTrack : null;

    return (
        <div className={`relative rounded-2xl overflow-hidden bg-slate-800 border ${isTeacher ? 'border-indigo-500/50' : 'border-slate-700/50'} flex flex-col items-center justify-center aspect-video`}>
            {/* Video */}
            {realCamTrack ? (
                <VideoTrack trackRef={realCamTrack} className="absolute inset-0 w-full h-full object-cover" />
            ) : (
                <div className="flex flex-col items-center gap-2 text-slate-400">
                    <div className={`w-14 h-14 rounded-full flex items-center justify-center ${isTeacher ? 'bg-indigo-600/30 border-2 border-indigo-500' : 'bg-slate-700'}`}>
                        <User2 size={28} className={isTeacher ? 'text-indigo-300' : 'text-slate-400'} />
                    </div>
                </div>
            )}

            {/* Audio */}
            {realMicTrack && <AudioTrack trackRef={realMicTrack} />}

            {/* Name Bar */}
            <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/80 to-transparent px-3 py-2 flex items-center justify-between">
                <span className="text-white text-xs font-bold truncate">
                    {participant.name || participant.identity}
                    {isTeacher && (
                        <span className="mr-1 text-[10px] bg-indigo-500/30 text-indigo-300 px-1.5 py-0.5 rounded">معلم</span>
                    )}
                </span>
                <div className={`w-5 h-5 rounded-full flex items-center justify-center ${isMicOn ? 'bg-green-500/20' : 'bg-slate-700/50'}`}>
                    {isMicOn ? <Mic size={11} className="text-green-400" /> : <MicOff size={11} className="text-slate-500" />}
                </div>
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

    // ── جمع كل الـ tracks مرة واحدة وبنمررهم لكل Tile ──
    const allVideoTracks = useTracks([
        { source: Track.Source.Camera, withPlaceholder: true },
    ]);
    const allAudioTracks = useTracks([
        { source: Track.Source.Microphone, withPlaceholder: false },
    ]);

    // ── Screen Share tracks ──
    const screenShareTracks = useTracks([
        { source: Track.Source.ScreenShare, withPlaceholder: false },
    ]);
    const activeScreenShare = screenShareTracks[0] ?? null;

    // ── Raise Hand State ──
    const [handRaised, setHandRaised] = useState(false);
    const [raisedHands, setRaisedHands] = useState<Map<string, string>>(new Map()); // identity → name

    // ── استقبال رسائل رفع الإيد ──
    useEffect(() => {
        const handleData = (payload: Uint8Array, participant?: Participant) => {
            try {
                const msg: RaiseHandMessage = JSON.parse(new TextDecoder().decode(payload));
                if (msg.type === 'raise_hand') {
                    setRaisedHands(prev => new Map(prev).set(msg.participantIdentity, msg.participantName));
                } else if (msg.type === 'lower_hand') {
                    setRaisedHands(prev => {
                        const next = new Map(prev);
                        next.delete(msg.participantIdentity);
                        return next;
                    });
                }
            } catch { /* non-critical */ }
        };

        room.on(RoomEvent.DataReceived, handleData);
        return () => { room.off(RoomEvent.DataReceived, handleData); };
    }, [room]);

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

        // Update local for teacher view
        if (nextState) {
            setRaisedHands(prev => new Map(prev).set(msg.participantIdentity, msg.participantName));
        } else {
            setRaisedHands(prev => {
                const next = new Map(prev);
                next.delete(msg.participantIdentity);
                return next;
            });
        }
    }, [handRaised, localParticipant, room]);

    // ── فتح الميك من المدرس ──
    const handleGrantMic = useCallback(async (participantIdentity: string) => {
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
            setRaisedHands(prev => {
                const next = new Map(prev);
                next.delete(participantIdentity);
                return next;
            });
        } catch (err) {
            console.error('[GrantMic]', err);
        }
    }, [sessionId]);

    // ─── الطالب الـ publisher (عادةً المدرس) هو الأول ───────────
    const teacherParticipant = participants[0];
    const studentParticipants = participants.slice(1);

    return (
        <div className="flex flex-col h-full bg-slate-950 gap-2 p-2">

            {/* ── Raised Hands Bar (للمدرس فقط) ── */}
            {isTeacher && raisedHands.size > 0 && (
                <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-2 flex-wrap animate-in slide-in-from-top-2">
                    <Hand size={16} className="text-amber-400 shrink-0 animate-bounce" />
                    <span className="text-amber-300 text-sm font-bold shrink-0">طلاب رافعين إيدهم:</span>
                    {Array.from(raisedHands.entries()).map(([identity, name]) => (
                        <div key={identity} className="flex items-center gap-1.5 bg-amber-500/20 rounded-lg px-2 py-1">
                            <span className="text-white text-xs font-medium">{name}</span>
                            <button
                                onClick={() => handleGrantMic(identity)}
                                className="text-[10px] bg-green-600 hover:bg-green-700 text-white px-2 py-0.5 rounded-md font-bold transition-colors"
                                title="فتح الميكروفون"
                            >
                                <Mic size={10} className="inline ml-0.5" /> فتح الميك
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* ── Main Area ── */}
            <div className="flex flex-1 gap-2 min-h-0">

                {/* ── Screen Share أو كاميرا المدرس (Main View) ── */}
                <div className="flex-1 relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 min-h-0">
                    {activeScreenShare && isRealTrack(activeScreenShare) ? (
                        <>
                            <VideoTrack
                                trackRef={activeScreenShare}
                                className="w-full h-full object-contain"
                            />
                            <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-blue-600/90 text-white text-xs font-bold px-3 py-1.5 rounded-full backdrop-blur-sm">
                                <Monitor size={13} />
                                مشاركة الشاشة
                            </div>
                        </>
                    ) : teacherParticipant ? (
                        <div className="w-full h-full">
                            <ParticipantTile
                                participant={teacherParticipant}
                                isTeacher={true}
                                allVideoTracks={allVideoTracks}
                                allAudioTracks={allAudioTracks}
                            />
                        </div>
                    ) : (
                        <div className="flex h-full items-center justify-center text-slate-600">
                            <div className="text-center">
                                <Monitor size={48} className="mx-auto mb-3 opacity-30" />
                                <p className="text-sm">في انتظار المعلم...</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* ── Students Sidebar ── */}
                {studentParticipants.length > 0 && (
                    <div className="w-48 flex flex-col gap-2 overflow-y-auto shrink-0">
                        {studentParticipants.map(p => (
                            <ParticipantTile
                                key={p.identity}
                                participant={p}
                                allVideoTracks={allVideoTracks}
                                allAudioTracks={allAudioTracks}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* ── Bottom Bar: Raise Hand Button (للطالب فقط) ── */}
            {!isTeacher && (
                <div className="flex items-center justify-center py-1">
                    <button
                        onClick={toggleRaiseHand}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-sm transition-all duration-200 shadow-lg ${
                            handRaised
                                ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/30 scale-105'
                                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                        }`}
                    >
                        {handRaised ? (
                            <>
                                <HandMetal size={18} className="animate-bounce" />
                                إيدك مرفوعة — اضغط للخفض
                            </>
                        ) : (
                            <>
                                <Hand size={18} />
                                ارفع إيدك
                            </>
                        )}
                    </button>
                </div>
            )}
        </div>
    );
}
