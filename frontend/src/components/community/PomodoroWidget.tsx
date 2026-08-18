'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
    Play,
    Pause,
    RotateCcw,
    Volume2,
    VolumeX,
    Coffee,
    Flame
} from 'lucide-react';

interface PomodoroWidgetProps {
    initialMinutes?: number;
}

export default function PomodoroWidget({ initialMinutes = 25 }: PomodoroWidgetProps) {
    const [mode, setMode] = useState<'work' | 'break'>('work');
    const [timeLeft, setTimeLeft] = useState(initialMinutes * 60);
    const [isRunning, setIsRunning] = useState(false);
    const [soundEnabled, setSoundEnabled] = useState(true);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    const totalTime = (mode === 'work' ? initialMinutes : 5) * 60;

    useEffect(() => {
        if (isRunning) {
            timerRef.current = setInterval(() => {
                setTimeLeft((prev) => {
                    if (prev <= 1) {
                        playAlarm();
                        if (mode === 'work') {
                            setMode('break');
                            return 5 * 60;
                        } else {
                            setMode('work');
                            return initialMinutes * 60;
                        }
                    }
                    return prev - 1;
                });
            }, 1000);
        } else {
            if (timerRef.current) clearInterval(timerRef.current);
        }

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [isRunning, mode, initialMinutes]);

    const playAlarm = () => {
        if (!soundEnabled) return;
        try {
            const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.frequency.value = 587.33; // D5 note
            gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
            osc.start();
            gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1.2);
            osc.stop(audioCtx.currentTime + 1.2);
        } catch (e) {
            console.error(e);
        }
    };

    const toggleTimer = () => {
        setIsRunning(!isRunning);
    };

    const resetTimer = () => {
        setIsRunning(false);
        setTimeLeft((mode === 'work' ? initialMinutes : 5) * 60);
    };

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    const formatted = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

    const progress = ((totalTime - timeLeft) / totalTime) * 100;

    return (
        <div className="bg-gradient-to-br from-indigo-900/90 via-slate-900 to-purple-950 text-white rounded-3xl p-6 shadow-xl border border-indigo-500/20 relative overflow-hidden">
            {/* Ambient background glow */}
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-pink-500/20 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col items-center">
                {/* Mode Selector */}
                <div className="flex items-center gap-2 bg-white/10 p-1 rounded-2xl mb-6 backdrop-blur-md">
                    <button
                        type="button"
                        onClick={() => {
                            setMode('work');
                            setIsRunning(false);
                            setTimeLeft(initialMinutes * 60);
                        }}
                        className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold transition ${
                            mode === 'work' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-300 hover:text-white'
                        }`}
                    >
                        <Flame className="w-3.5 h-3.5" />
                        <span>جلسة تركيز ({initialMinutes}د)</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setMode('break');
                            setIsRunning(false);
                            setTimeLeft(5 * 60);
                        }}
                        className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold transition ${
                            mode === 'break' ? 'bg-pink-600 text-white shadow-md' : 'text-slate-300 hover:text-white'
                        }`}
                    >
                        <Coffee className="w-3.5 h-3.5" />
                        <span>استراحة (5د)</span>
                    </button>
                </div>

                {/* Circular Timer Display */}
                <div className="relative w-48 h-48 flex items-center justify-center my-2">
                    <svg className="w-full h-full transform -rotate-90">
                        <circle
                            cx="96"
                            cy="96"
                            r="80"
                            className="text-white/10 stroke-current"
                            strokeWidth="8"
                            fill="transparent"
                        />
                        <circle
                            cx="96"
                            cy="96"
                            r="80"
                            className={`${mode === 'work' ? 'text-indigo-400' : 'text-pink-400'} stroke-current transition-all duration-1000`}
                            strokeWidth="8"
                            strokeDasharray={2 * Math.PI * 80}
                            strokeDashoffset={2 * Math.PI * 80 * (1 - progress / 100)}
                            strokeLinecap="round"
                            fill="transparent"
                        />
                    </svg>

                    <div className="absolute flex flex-col items-center">
                        <span className="text-4xl font-extrabold font-mono tracking-tight">{formatted}</span>
                        <span className="text-xs text-indigo-200 mt-1 font-medium">
                            {mode === 'work' ? '🔥 وضع التركيز التام' : '☕ استراحة قصيرة'}
                        </span>
                    </div>
                </div>

                {/* Controls */}
                <div className="flex items-center gap-4 mt-6">
                    <button
                        type="button"
                        onClick={resetTimer}
                        className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition"
                        title="إعادة ضبط المؤقت"
                    >
                        <RotateCcw className="w-5 h-5" />
                    </button>

                    <button
                        type="button"
                        onClick={toggleTimer}
                        className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg transition transform active:scale-95 ${
                            isRunning
                                ? 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/30'
                                : 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:opacity-90 shadow-indigo-500/30'
                        }`}
                    >
                        {isRunning ? <Pause className="w-6 h-6 fill-white" /> : <Play className="w-6 h-6 fill-white ml-0.5" />}
                    </button>

                    <button
                        type="button"
                        onClick={() => setSoundEnabled(!soundEnabled)}
                        className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition"
                        title={soundEnabled ? 'كتم التنبيه' : 'تشغيل التنبيه'}
                    >
                        {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 text-red-400" />}
                    </button>
                </div>
            </div>
        </div>
    );
}
