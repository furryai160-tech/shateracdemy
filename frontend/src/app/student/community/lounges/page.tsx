'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    Radio,
    Users,
    Clock,
    Plus,
    Mic,
    MicOff,
    Headphones,
    Volume2,
    ArrowRight,
    Sparkles,
    Flame,
    Coffee,
    BookOpen,
    Play,
    Loader2,
    X,
    Check
} from 'lucide-react';
import { fetchAPI } from '../../../../lib/api';
import PomodoroWidget from '../../../../components/community/PomodoroWidget';

export default function StudyLoungesPage() {
    const [lounges, setLounges] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeLounge, setActiveLounge] = useState<any | null>(null);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    // Create Lounge State
    const [title, setTitle] = useState('');
    const [subject, setSubject] = useState('رياضيات');
    const [pomodoroMinutes, setPomodoroMinutes] = useState(25);
    const [description, setDescription] = useState('');
    const [isCreating, setIsCreating] = useState(false);

    // Voice State
    const [isMicOn, setIsMicOn] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);

    useEffect(() => {
        loadLounges();
    }, []);

    const loadLounges = async () => {
        setLoading(true);
        try {
            const data = await fetchAPI('/forum/lounges');
            setLounges(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateLounge = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) return;

        setIsCreating(true);
        try {
            const newLounge = await fetchAPI('/forum/lounges', {
                method: 'POST',
                body: JSON.stringify({
                    title,
                    subject,
                    description,
                    pomodoroMinutes: Number(pomodoroMinutes),
                }),
            });

            setIsCreateModalOpen(false);
            setTitle('');
            setDescription('');
            loadLounges();
            joinLounge(newLounge);
        } catch (err: any) {
            alert(err.message || 'حدث خطأ أثناء إنشاء الغرفة');
        } finally {
            setIsCreating(false);
        }
    };

    const joinLounge = async (lounge: any) => {
        setIsConnecting(true);
        try {
            const tokenData = await fetchAPI(`/forum/lounges/${lounge.id}/token`);
            setActiveLounge({ ...lounge, ...tokenData });
        } catch (err: any) {
            console.error(err);
            // Fallback for visual lounge preview if LiveKit is not configured
            setActiveLounge(lounge);
        } finally {
            setIsConnecting(false);
        }
    };

    const leaveLounge = () => {
        setActiveLounge(null);
        setIsMicOn(false);
    };

    return (
        <div className="p-4 md:p-6 max-w-5xl mx-auto" dir="rtl">
            <div className="space-y-5">
                {/* Header Nav */}
                <div className="flex items-center justify-between gap-4 flex-wrap">
                    <Link
                        href="/student/community"
                        className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-teal-700 transition"
                    >
                        <ArrowRight className="w-4 h-4" />
                        <span>العودة إلى المنتدى</span>
                    </Link>

                    <button
                        type="button"
                        onClick={() => setIsCreateModalOpen(true)}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-bold shadow-sm transition"
                    >
                        <Plus className="w-4 h-4" />
                        <span>إنشاء غرفة مذاكرة جديدة</span>
                    </button>
                </div>

                {/* Main Hero & Pomodoro Timer Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                    {/* Left: Pomodoro Timer Widget */}
                    <div className="lg:col-span-1 space-y-4">
                        <PomodoroWidget initialMinutes={activeLounge?.pomodoroMinutes || 25} />

                        {/* Active Voice Bar if inside room */}
                        {activeLounge && (
                            <div className="bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/30 rounded-3xl p-5 shadow-sm space-y-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-emerald-600 font-bold text-xs">
                                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                                        <span>أنت متصل الآن بغرفة الصوت:</span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={leaveLounge}
                                        className="text-xs text-red-500 hover:underline font-bold"
                                    >
                                        مغادرة
                                    </button>
                                </div>

                                <h4 className="font-bold text-sm text-slate-800 truncate">
                                    {activeLounge.title}
                                </h4>

                                <div className="flex items-center gap-2 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setIsMicOn(!isMicOn)}
                                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition shadow-sm ${
                                            isMicOn
                                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                                : 'bg-slate-100 text-slate-700'
                                        }`}
                                    >
                                        {isMicOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                                        <span>{isMicOn ? 'المايك مفتوح' : 'المايك مكتوم'}</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right: Study Lounges List */}
                    <div className="lg:col-span-2 space-y-4">
                        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200 text-teal-600 flex items-center justify-center">
                                        <Radio className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-800 text-sm">
                                            غرف المذاكرة الصوتية المباشرة
                                        </h3>
                                        <p className="text-[11px] text-slate-500 font-medium">
                                            انضم لزملائك في غرف هادئة بتركيز كامل ومؤقت بومودورو
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={loadLounges}
                                    className="text-xs text-teal-700 hover:underline font-bold"
                                >
                                    تحديث
                                </button>
                            </div>

                            {loading ? (
                                <div className="flex items-center justify-center p-12 text-teal-700 font-bold text-xs gap-2">
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    <span>جاري تحميل الغرف...</span>
                                </div>
                            ) : lounges.length === 0 ? (
                                <div className="p-8 text-center bg-slate-50 rounded-xl border border-slate-100 space-y-3">
                                    <Radio className="w-8 h-8 text-slate-400 mx-auto" />
                                    <p className="text-sm font-bold text-slate-500">لا توجد غرف نشطة حالياً</p>
                                    <button
                                        type="button"
                                        onClick={() => setIsCreateModalOpen(true)}
                                        className="px-4 py-2 rounded-xl bg-teal-700 text-white text-sm font-bold hover:bg-teal-800 transition"
                                    >
                                        أنشئ أول غرفة وابدأ المذاكرة!
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {lounges.map((lounge) => {
                                        const isCurrent = activeLounge?.id === lounge.id;
                                        return (
                                            <div
                                                key={lounge.id}
                                                className={`p-4 rounded-xl border transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                                                    isCurrent
                                                        ? 'bg-emerald-50 border-emerald-300'
                                                        : 'bg-slate-50 border-slate-200 hover:border-teal-300 hover:bg-white'
                                                }`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 text-teal-600 flex items-center justify-center shrink-0">
                                                        <Headphones className="w-5 h-5" />
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <h4 className="font-bold text-sm text-slate-800">
                                                                {lounge.title}
                                                            </h4>
                                                            <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold border border-slate-200">
                                                                {lounge.subject || 'عام'}
                                                            </span>
                                                        </div>
                                                        <p className="text-[11px] text-slate-500 mt-0.5 font-medium">
                                                            جلسة بومودورو: {lounge.pomodoroMinutes || 25} دقيقة • {lounge.description || 'مذاكرة جماعية هادئة'}
                                                        </p>
                                                    </div>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => (isCurrent ? leaveLounge() : joinLounge(lounge))}
                                                    disabled={isConnecting}
                                                    className={`px-5 py-2.5 rounded-xl text-sm font-bold transition shadow-sm shrink-0 ${
                                                        isCurrent
                                                            ? 'bg-red-500 hover:bg-red-600 text-white'
                                                            : 'bg-teal-700 hover:bg-teal-800 text-white'
                                                    }`}
                                                >
                                                    {isCurrent ? 'مغادرة الغرفة' : 'انضمام بالصوت 🎧'}
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Create Lounge Modal */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" dir="rtl">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border border-slate-200 overflow-hidden">
                        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                            <h3 className="font-bold text-sm text-slate-800">إنشاء غرفة مذاكرة صوتية</h3>
                            <button onClick={() => setIsCreateModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateLounge} className="p-5 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">اسم الغرفة</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="مثال: مذاكرة ومراجعة فيزياء - الباب الأول"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    className="w-full bg-slate-50 text-slate-800 text-sm rounded-xl p-3 border border-slate-200 outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent placeholder:text-slate-400"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">المادة</label>
                                    <select
                                        value={subject}
                                        onChange={(e) => setSubject(e.target.value)}
                                        className="w-full bg-slate-50 text-slate-800 text-sm rounded-xl p-3 border border-slate-200 outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent"
                                    >
                                        <option value="رياضيات">رياضيات</option>
                                        <option value="فيزياء">فيزياء</option>
                                        <option value="كيمياء">كيمياء</option>
                                        <option value="أحياء">أحياء</option>
                                        <option value="لغات">لغات</option>
                                        <option value="عام">عام / مراجعة</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">مؤقت بومودورو</label>
                                    <select
                                        value={pomodoroMinutes}
                                        onChange={(e) => setPomodoroMinutes(Number(e.target.value))}
                                        className="w-full bg-slate-50 text-slate-800 text-sm rounded-xl p-3 border border-slate-200 outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent"
                                    >
                                        <option value={25}>25 دقيقة (قياسي)</option>
                                        <option value={45}>45 دقيقة (طويل)</option>
                                        <option value={15}>15 دقيقة (سريع)</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">وصف أو موضوع المناقشة (اختياري)</label>
                                <textarea
                                    rows={2}
                                    placeholder="اكتب ماذا ستراجعون في هذه الجلسة..."
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="w-full bg-slate-50 text-slate-800 text-sm rounded-xl p-3 border border-slate-200 outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent resize-none placeholder:text-slate-400"
                                />
                            </div>

                            <div className="pt-2 flex items-center justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setIsCreateModalOpen(false)}
                                    className="px-4 py-2 rounded-xl text-slate-600 text-sm font-bold hover:bg-slate-50 transition"
                                >
                                    إلغاء
                                </button>
                                <button
                                    type="submit"
                                    disabled={isCreating}
                                    className="px-6 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-bold shadow-sm transition disabled:opacity-50"
                                >
                                    {isCreating ? 'جاري الإنشاء...' : 'بدء الغرفة الآن'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
