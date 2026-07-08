'use client';

import { useTracks, VideoTrack, useLocalParticipant, AudioTrack, useParticipants } from '@livekit/components-react';
import { Track } from 'livekit-client';
import { Mic, MicOff, MessageSquare, Radio, Maximize, Minimize, Users, EyeOff } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

export default function CustomLivePlayer({
    onToggleChat,
    isTeacher = false,
    showChat = false,
}: {
    onToggleChat: () => void;
    isTeacher?: boolean;
    showChat?: boolean;
}) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [hidePreview, setHidePreview] = useState(false);
    
    // Get all camera and screen share tracks
    const tracks = useTracks([Track.Source.Camera, Track.Source.ScreenShare]);
    
    // Filter to show ONLY the teacher's tracks (OBS publisher)
    const teacherTracks = tracks.filter(t => t.participant.identity.startsWith('teacher_'));

    // Get all audio tracks
    const audioTracks = useTracks([Track.Source.Microphone, Track.Source.ScreenShareAudio, Track.Source.Unknown]).filter(t => t.publication.kind === 'audio');

    const participants = useParticipants();
    const studentCount = participants.filter(p => p.identity.startsWith('student_')).length;

    const { isMicrophoneEnabled, localParticipant } = useLocalParticipant();

    const toggleMic = () => {
        if (isMicrophoneEnabled) {
            localParticipant.setMicrophoneEnabled(false);
        } else {
            localParticipant.setMicrophoneEnabled(true);
        }
    };

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            containerRef.current?.requestFullscreen().catch(err => {
                console.error(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
            });
        } else {
            document.exitFullscreen();
        }
    };

    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
    }, []);

    return (
        <div 
            ref={containerRef}
            className="relative w-full h-full bg-black group flex items-center justify-center overflow-hidden" 
            dir="rtl"
        >
            {/* Video Renderer */}
            {teacherTracks.length > 0 ? (
                hidePreview ? (
                    <div className="flex flex-col items-center justify-center text-slate-500 gap-4 w-full h-full bg-[#0a0a0a]">
                        <EyeOff size={48} className="text-slate-700" />
                        <p className="text-base font-bold text-center px-4 leading-relaxed text-slate-400">
                            تم إخفاء المعاينة لتجنب تكرار الشاشة (تأثير المرايا).<br/>
                            الطلاب يرون البث الخاص بك بوضوح الآن.
                        </p>
                        <button 
                            onClick={() => setHidePreview(false)}
                            className="mt-4 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-sm text-white font-bold transition-colors shadow-lg border border-slate-700"
                        >
                            إظهار المعاينة
                        </button>
                    </div>
                ) : (
                    <div className="relative w-full h-full flex items-center justify-center">
                        {teacherTracks.map((trackRef) => (
                            <VideoTrack 
                                key={trackRef.publication.trackSid}
                                trackRef={trackRef}
                                className="w-full h-full object-contain"
                            />
                        ))}
                    </div>
                )
            ) : (
                <div className="flex flex-col items-center justify-center text-slate-500 gap-4">
                    <Radio size={48} className="animate-pulse text-slate-600" />
                    <p className="text-lg font-bold">
                        {isTeacher ? 'جاري انتظار بث OBS الخاص بك...' : 'البث لم يبدأ أو يتم تحميله...'}
                    </p>
                </div>
            )}

            {/* Custom Audio Renderer - Prevents echo for teacher by muting OBS track locally */}
            {audioTracks.map((trackRef) => {
                const isOBSTrack = trackRef.participant.identity.startsWith('teacher_');
                // If it's the teacher's dashboard, do NOT play the teacher's own OBS audio!
                if (isTeacher && isOBSTrack) {
                    return null;
                }
                return <AudioTrack key={trackRef.publication.trackSid} trackRef={trackRef} />;
            })}

            {/* Floating Top Indicator */}
            <div className="absolute top-4 left-4 z-10 flex gap-2 pointer-events-none">
                {isTeacher && (
                    <span className="flex items-center gap-1.5 bg-black/60 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg backdrop-blur-sm border border-slate-700/50">
                        <Users size={14} className="text-indigo-400" />
                        {studentCount} {studentCount === 1 ? 'طالب' : 'طلاب'}
                    </span>
                )}
                <span className="flex items-center gap-2 bg-red-600/90 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg backdrop-blur-sm">
                    <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                    مباشر
                </span>
            </div>

            {/* Floating Controls Overlay (Visible on Hover) */}
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-between z-20">
                <div className="flex items-center gap-3">
                    {/* Mic Toggle */}
                    <button 
                        onClick={toggleMic}
                        title={isMicrophoneEnabled ? "كتم الصوت" : "تفعيل المايك"}
                        className={`p-3 rounded-full flex items-center justify-center transition-all shadow-lg backdrop-blur-md ${isMicrophoneEnabled ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'}`}
                    >
                        {isMicrophoneEnabled ? <Mic size={22} /> : <MicOff size={22} />}
                    </button>
                </div>

                <div className="flex items-center gap-3">
                    {/* Chat Toggle Button - Important for when chat is closed or on mobile */}
                    <button 
                        onClick={onToggleChat}
                        title="المحادثة"
                        className={`p-3 rounded-full flex items-center justify-center transition-all shadow-lg backdrop-blur-md ${showChat ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'}`}
                    >
                        <MessageSquare size={22} />
                    </button>

                    {/* Fullscreen Toggle */}
                    <button 
                        onClick={toggleFullscreen}
                        title="ملء الشاشة"
                        className="p-3 bg-slate-800/80 hover:bg-slate-700 text-slate-300 rounded-full flex items-center justify-center transition-all shadow-lg backdrop-blur-md"
                    >
                        {isFullscreen ? <Minimize size={22} /> : <Maximize size={22} />}
                    </button>

                    {/* Hide Preview Toggle (Teacher Only) */}
                    {isTeacher && teacherTracks.length > 0 && !hidePreview && (
                        <button 
                            onClick={() => setHidePreview(true)}
                            title="إخفاء المعاينة (لتجنب التكرار)"
                            className="p-3 bg-slate-800/80 hover:bg-slate-700 text-slate-300 rounded-full flex items-center justify-center transition-all shadow-lg backdrop-blur-md"
                        >
                            <EyeOff size={22} />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
