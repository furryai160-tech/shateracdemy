'use client';

import React, { useRef, useState, useEffect } from 'react';
import {
    Pen,
    Eraser,
    RotateCcw,
    Check,
    X,
    Palette,
    Sun,
    Moon,
    Grid,
    Square
} from 'lucide-react';
import { getApiUrl } from '../../lib/api';

interface MiniWhiteboardProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (imageUrl: string) => void;
}

export default function MiniWhiteboard({ isOpen, onClose, onSave }: MiniWhiteboardProps) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
    const [boardTheme, setBoardTheme] = useState<'light' | 'dark'>('light');
    const [color, setColor] = useState('#2563EB');
    const [lineWidth, setLineWidth] = useState(3);
    const [uploading, setUploading] = useState(false);

    // Harmonious, curated academic colors for Light and Dark boards
    const lightColors = [
        '#1E293B', // Slate Ink
        '#2563EB', // Royal Blue
        '#7C3AED', // Vivid Violet
        '#059669', // Emerald Green
        '#DC2626', // Formula Red
        '#D97706', // Amber Gold
    ];

    const darkColors = [
        '#FFFFFF', // White Chalk
        '#60A5FA', // Sky Chalk
        '#A78BFA', // Violet Chalk
        '#34D399', // Mint Chalk
        '#F87171', // Coral Chalk
        '#FBBF24', // Amber Chalk
    ];

    const currentColors = boardTheme === 'light' ? lightColors : darkColors;

    useEffect(() => {
        if (!isOpen) return;
        initCanvas();
    }, [isOpen, boardTheme]);

    const initCanvas = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Background color
        ctx.fillStyle = boardTheme === 'light' ? '#FFFFFF' : '#0F172A';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw fine academic grid
        drawGrid(ctx, canvas.width, canvas.height, boardTheme);

        // Reset default pen color based on theme
        if (boardTheme === 'dark' && color === '#1E293B') {
            setColor('#FFFFFF');
        } else if (boardTheme === 'light' && color === '#FFFFFF') {
            setColor('#2563EB');
        }
    };

    const drawGrid = (ctx: CanvasRenderingContext2D, width: number, height: number, theme: 'light' | 'dark') => {
        ctx.strokeStyle = theme === 'light' ? '#F1F5F9' : '#1E293B';
        ctx.lineWidth = 1;
        const gridSize = 24;

        for (let x = 0; x <= width; x += gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
        }
        for (let y = 0; y <= height; y += gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }
    };

    const getCanvasCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current;
        if (!canvas) return { x: 0, y: 0 };
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;

        if ('touches' in e && e.touches.length > 0) {
            return {
                x: (e.touches[0].clientX - rect.left) * scaleX,
                y: (e.touches[0].clientY - rect.top) * scaleY,
            };
        } else if ('clientX' in e) {
            return {
                x: (e.clientX - rect.left) * scaleX,
                y: (e.clientY - rect.top) * scaleY,
            };
        }
        return { x: 0, y: 0 };
    };

    const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
        setIsDrawing(true);
        const { x, y } = getCanvasCoordinates(e);
        const ctx = canvasRef.current?.getContext('2d');
        if (ctx) {
            ctx.beginPath();
            ctx.moveTo(x, y);
        }
    };

    const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
        if (!isDrawing) return;
        const { x, y } = getCanvasCoordinates(e);
        const ctx = canvasRef.current?.getContext('2d');
        if (!ctx) return;

        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        if (tool === 'eraser') {
            ctx.strokeStyle = boardTheme === 'light' ? '#FFFFFF' : '#0F172A';
            ctx.lineWidth = lineWidth * 5;
        } else {
            ctx.strokeStyle = color;
            ctx.lineWidth = lineWidth;
        }

        ctx.lineTo(x, y);
        ctx.stroke();
    };

    const stopDrawing = () => {
        setIsDrawing(false);
    };

    const clearCanvas = () => {
        initCanvas();
    };

    const handleSaveAndAttach = async () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        setUploading(true);
        try {
            canvas.toBlob(async (blob) => {
                if (!blob) return;

                const formData = new FormData();
                formData.append('file', blob, `whiteboard-${Date.now()}.png`);

                const token = localStorage.getItem('token');
                const baseUrl = getApiUrl();

                const res = await fetch(`${baseUrl}/uploads`, {
                    method: 'POST',
                    headers: {
                        ...(token ? { Authorization: `Bearer ${token}` } : {}),
                    },
                    body: formData,
                });

                if (!res.ok) throw new Error('فشل رفع رسمة السبورة');
                const data = await res.json();
                onSave(data.url);
                onClose();
            }, 'image/png');
        } catch (err) {
            console.error(err);
            alert('حدث خطأ أثناء حفظ الرسمة');
        } finally {
            setUploading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-md p-4 animate-in fade-in duration-200" dir="rtl">
            <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col transition-all">
                
                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/80">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-indigo-600/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold shadow-inner">
                            <Pen className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="font-extrabold text-slate-900 dark:text-slate-100 text-base">
                                سبورة المسائل التفاعلية (Smart Canvas)
                            </h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                مساحة رسم هندسي وكتابة معادلات متناسقة بخط اليد
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {/* Theme Switcher: Whiteboard vs Darkboard */}
                        <div className="flex items-center bg-slate-200/70 dark:bg-slate-800 p-1 rounded-2xl">
                            <button
                                type="button"
                                onClick={() => setBoardTheme('light')}
                                className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold transition ${
                                    boardTheme === 'light'
                                        ? 'bg-white text-slate-800 shadow-sm'
                                        : 'text-slate-500 hover:text-slate-800'
                                }`}
                                title="سبورة بيضاء"
                            >
                                <Sun className="w-3.5 h-3.5 text-amber-500" />
                                <span>بيضاء</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setBoardTheme('dark')}
                                className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold transition ${
                                    boardTheme === 'dark'
                                        ? 'bg-slate-900 text-white shadow-sm'
                                        : 'text-slate-500 hover:text-slate-300'
                                }`}
                                title="سبورة داكنة"
                            >
                                <Moon className="w-3.5 h-3.5 text-indigo-400" />
                                <span>داكنة</span>
                            </button>
                        </div>

                        <button
                            onClick={onClose}
                            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Toolbar */}
                <div className="px-6 py-3 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                    {/* Tools */}
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setTool('pen')}
                            className={`px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 text-xs font-bold transition ${
                                tool === 'pen'
                                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                                    : 'bg-white dark:bg-slate-700/60 text-slate-700 dark:text-slate-200 hover:bg-slate-100'
                            }`}
                        >
                            <Pen className="w-3.5 h-3.5" />
                            <span>قلم</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setTool('eraser')}
                            className={`px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 text-xs font-bold transition ${
                                tool === 'eraser'
                                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                                    : 'bg-white dark:bg-slate-700/60 text-slate-700 dark:text-slate-200 hover:bg-slate-100'
                            }`}
                        >
                            <Eraser className="w-3.5 h-3.5" />
                            <span>ممحاة</span>
                        </button>

                        <button
                            type="button"
                            onClick={clearCanvas}
                            className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-700/60 text-slate-600 dark:text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 flex items-center gap-1 text-xs font-bold transition border border-slate-200/60 dark:border-slate-700"
                            title="مسح السبورة"
                        >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>مسح الكل</span>
                        </button>
                    </div>

                    {/* Color Palette & Stroke Width */}
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5 bg-white dark:bg-slate-700/60 p-1.5 rounded-2xl border border-slate-200/60 dark:border-slate-700 shadow-sm">
                            {currentColors.map((c) => (
                                <button
                                    key={c}
                                    type="button"
                                    onClick={() => {
                                        setColor(c);
                                        setTool('pen');
                                    }}
                                    className={`w-5 h-5 rounded-full transition transform ${
                                        color === c && tool === 'pen'
                                            ? 'scale-125 ring-2 ring-indigo-500 ring-offset-2 ring-offset-white dark:ring-offset-slate-900 shadow-sm'
                                            : 'hover:scale-110 opacity-90'
                                    }`}
                                    style={{ backgroundColor: c }}
                                />
                            ))}
                        </div>

                        <select
                            value={lineWidth}
                            onChange={(e) => setLineWidth(Number(e.target.value))}
                            className="bg-white dark:bg-slate-700/60 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl px-3 py-1.5 border border-slate-200/60 dark:border-slate-700 outline-none cursor-pointer"
                        >
                            <option value={2}>سمك رفيع</option>
                            <option value={4}>سمك متوسط</option>
                            <option value={7}>سمك عريض</option>
                        </select>
                    </div>
                </div>

                {/* Canvas Drawing Area */}
                <div className="p-6 bg-slate-100 dark:bg-slate-950/60 flex items-center justify-center">
                    <div className="rounded-2xl overflow-hidden shadow-md border border-slate-300/80 dark:border-slate-800 bg-white dark:bg-slate-900">
                        <canvas
                            ref={canvasRef}
                            width={720}
                            height={400}
                            onMouseDown={startDrawing}
                            onMouseMove={draw}
                            onMouseUp={stopDrawing}
                            onMouseLeave={stopDrawing}
                            onTouchStart={startDrawing}
                            onTouchMove={draw}
                            onTouchEnd={stopDrawing}
                            className="touch-none cursor-crosshair max-w-full h-auto block"
                        />
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/80">
                    <span className="text-xs text-slate-500 flex items-center gap-1.5">
                        <span>✨</span>
                        <span>ارسم مسألتك أو خطوات القانون الرياضي واضغط إرفاق</span>
                    </span>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold transition"
                        >
                            إلغاء
                        </button>
                        <button
                            type="button"
                            onClick={handleSaveAndAttach}
                            disabled={uploading}
                            className="px-6 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-indigo-500/25 transition disabled:opacity-50"
                        >
                            {uploading ? (
                                <span>جاري الحفظ...</span>
                            ) : (
                                <>
                                    <Check className="w-4 h-4" />
                                    <span>إرفاق بالمنشور</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
