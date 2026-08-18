'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
    Mic,
    Square,
    Play,
    Pause,
    Trash2,
    Check,
    Volume2,
    Loader2
} from 'lucide-react';
import { getApiUrl } from '../../lib/api';

// ==========================================
// 1. مكون تسجيل الصوت (Audio Recorder)
// ==========================================

interface AudioRecorderProps {
    onAudioReady: (audioUrl: string) => void;
    onCancel?: () => void;
}

export function AudioRecorder({ onAudioReady, onCancel }: AudioRecorderProps) {
    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
    const [audioUrlPreview, setAudioUrlPreview] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);

    useEffect(() => {
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
            if (audioUrlPreview) URL.revokeObjectURL(audioUrlPreview);
        };
    }, [audioUrlPreview]);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            audioChunksRef.current = [];

            mediaRecorderRef.current.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorderRef.current.onstop = () => {
                const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                setAudioBlob(blob);
                const previewUrl = URL.createObjectURL(blob);
                setAudioUrlPreview(previewUrl);

                // Stop microphone tracks
                stream.getTracks().forEach((track) => track.stop());
            };

            mediaRecorderRef.current.start();
            setIsRecording(true);
            setRecordingTime(0);

            timerRef.current = setInterval(() => {
                setRecordingTime((prev) => prev + 1);
            }, 1000);
        } catch (err) {
            console.error('Error accessing microphone:', err);
            alert('تعذر الوصول إلى الميكروفون. يرجى إعطاء الصلاحية في المتصفح.');
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            if (timerRef.current) clearInterval(timerRef.current);
        }
    };

    const resetRecording = () => {
        if (timerRef.current) clearInterval(timerRef.current);
        setIsRecording(false);
        setRecordingTime(0);
        setAudioBlob(null);
        if (audioUrlPreview) URL.revokeObjectURL(audioUrlPreview);
        setAudioUrlPreview(null);
    };

    const handleUploadAndSave = async () => {
        if (!audioBlob) return;
        setIsUploading(true);

        try {
            const formData = new FormData();
            formData.append('file', audioBlob, `voice-note-${Date.now()}.webm`);

            const token = localStorage.getItem('token');
            const baseUrl = getApiUrl();

            const res = await fetch(`${baseUrl}/uploads`, {
                method: 'POST',
                headers: {
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: formData,
            });

            if (!res.ok) throw new Error('فشل رفع التسجيل الصوتي');
            const data = await res.json();
            onAudioReady(data.url);
            resetRecording();
        } catch (err) {
            console.error(err);
            alert('حدث خطأ أثناء رفع المقطع الصوتي');
        } finally {
            setIsUploading(false);
        }
    };

    const formatTime = (secs: number) => {
        const m = Math.floor(secs / 60);
        const s = secs % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    return (
        <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-3.5 border border-slate-200 dark:border-slate-700/80 flex flex-wrap items-center justify-between gap-3">
            {!isRecording && !audioBlob && (
                <button
                    type="button"
                    onClick={startRecording}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-500/20 transition"
                >
                    <Mic className="w-4 h-4 animate-pulse" />
                    <span>ابدأ تسجيل صوتي (Voice Note)</span>
                </button>
            )}

            {isRecording && (
                <div className="flex items-center gap-4 w-full justify-between">
                    <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold text-sm">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                        <span>جاري التسجيل: {formatTime(recordingTime)}</span>
                    </div>

                    <button
                        type="button"
                        onClick={stopRecording}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition shadow-sm"
                    >
                        <Square className="w-3.5 h-3.5 fill-white" />
                        <span>إنهاء التسجيل</span>
                    </button>
                </div>
            )}

            {audioBlob && !isRecording && (
                <div className="flex items-center gap-3 w-full justify-between flex-wrap">
                    <div className="flex items-center gap-2">
                        <AudioPlayer audioUrl={audioUrlPreview!} durationLabel={formatTime(recordingTime)} />
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={resetRecording}
                            className="p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition"
                            title="حذف وإعادة التسجيل"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>

                        <button
                            type="button"
                            onClick={handleUploadAndSave}
                            disabled={isUploading}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition shadow-md shadow-indigo-500/20 disabled:opacity-50"
                        >
                            {isUploading ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <>
                                    <Check className="w-4 h-4" />
                                    <span>إرفاق التسجيل</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

// ==========================================
// 2. مشغل الصوت الذكي (Audio Player with Waveform)
// ==========================================

interface AudioPlayerProps {
    audioUrl: string;
    durationLabel?: string;
}

export function AudioPlayer({ audioUrl, durationLabel }: AudioPlayerProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const togglePlay = () => {
        if (!audioRef.current) return;
        if (isPlaying) {
            audioRef.current.pause();
            setIsPlaying(false);
        } else {
            audioRef.current.play();
            setIsPlaying(true);
        }
    };

    const onTimeUpdate = () => {
        if (audioRef.current) {
            setCurrentTime(audioRef.current.currentTime);
        }
    };

    const onLoadedMetadata = () => {
        if (audioRef.current) {
            setDuration(audioRef.current.duration);
        }
    };

    const onEnded = () => {
        setIsPlaying(false);
        setCurrentTime(0);
    };

    const formatSeconds = (secs: number) => {
        if (isNaN(secs) || secs === 0) return durationLabel || '00:00';
        const m = Math.floor(secs / 60);
        const s = Math.floor(secs % 60);
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

    return (
        <div className="flex items-center gap-3 bg-slate-100 dark:bg-slate-800 px-3.5 py-2 rounded-2xl border border-slate-200/80 dark:border-slate-700 min-w-[210px] max-w-sm" dir="ltr">
            <audio
                ref={audioRef}
                src={audioUrl}
                onTimeUpdate={onTimeUpdate}
                onLoadedMetadata={onLoadedMetadata}
                onEnded={onEnded}
            />

            <button
                type="button"
                onClick={togglePlay}
                className="w-8 h-8 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center shadow-md transition transform active:scale-95 shrink-0"
            >
                {isPlaying ? <Pause className="w-3.5 h-3.5 fill-white" /> : <Play className="w-3.5 h-3.5 fill-white ml-0.5" />}
            </button>

            {/* Waveform bars simulation */}
            <div className="flex-1 flex items-center gap-1 h-6 cursor-pointer" onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const clickX = e.clientX - rect.left;
                const newTime = (clickX / rect.width) * duration;
                if (audioRef.current) {
                    audioRef.current.currentTime = newTime;
                    setCurrentTime(newTime);
                }
            }}>
                {[30, 60, 45, 90, 70, 40, 85, 60, 100, 50, 75, 40, 65, 80, 50].map((h, i) => {
                    const barProgress = (i / 15) * 100;
                    const isActive = progress >= barProgress;
                    return (
                        <span
                            key={i}
                            className={`w-1 rounded-full transition-all ${
                                isActive ? 'bg-indigo-600 dark:bg-indigo-400' : 'bg-slate-300 dark:bg-slate-600'
                            }`}
                            style={{ height: `${h}%` }}
                        />
                    );
                })}
            </div>

            <span className="text-[11px] font-mono font-bold text-slate-600 dark:text-slate-300 shrink-0">
                {formatSeconds(isPlaying ? currentTime : duration)}
            </span>
        </div>
    );
}
