'use client';
import { useState, useEffect } from 'react';
import { Radio, CalendarClock, PlayCircle, Users, AlertCircle, Video, Loader2 } from 'lucide-react';
import { fetchAPI } from '../../../lib/api';
import Link from 'next/link';

export default function LiveRevisionPage() {
    const [liveSession, setLiveSession] = useState<any>(null);
    const [upcomingLive, setUpcomingLive] = useState<any>(null);
    const [pastLives, setPastLives] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    
    // Countdown State
    const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0 });
    const [isLiveOpen, setIsLiveOpen] = useState(false);

    useEffect(() => {
        fetchAPI('/live-sessions/student')
            .then(data => {
                if (data.live) setLiveSession(data.live);
                if (data.upcoming && data.upcoming.length > 0) setUpcomingLive(data.upcoming[0]);
                if (data.past) setPastLives(data.past);
            })
            .catch(err => console.error('Failed to fetch live sessions', err))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        if (!upcomingLive || !upcomingLive.startDate) return;

        const targetDate = new Date(upcomingLive.startDate).getTime();

        const calculateTimeLeft = () => {
            const now = new Date().getTime();
            const difference = targetDate - now;

            if (difference <= 15 * 60 * 1000) { // 15 minutes before
                setIsLiveOpen(true);
            } else {
                setIsLiveOpen(false);
            }

            if (difference > 0) {
                setTimeLeft({
                    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                    hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
                    minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))
                });
            } else {
                setTimeLeft({ days: 0, hours: 0, minutes: 0 });
            }
        };

        calculateTimeLeft();
        const timer = setInterval(calculateTimeLeft, 60000); // update every minute
        return () => clearInterval(timer);
    }, [upcomingLive]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full min-h-[60vh]">
                <Loader2 className="w-10 h-10 animate-spin text-red-500" />
            </div>
        );
    }

    return (
        <div className="container mx-auto p-4 md:p-8 max-w-6xl" dir="rtl">
            <div className="flex items-center gap-3 mb-8 border-b border-slate-200 pb-5">
                <div className="bg-red-50 p-3 rounded-full text-red-600 relative overflow-hidden">
                    <div className="absolute inset-0 bg-red-100 animate-ping opacity-20"></div>
                    <Radio size={28} className="relative z-10" />
                </div>
                <h1 className="text-2xl font-extrabold text-slate-800">لايف المراجعة</h1>
            </div>

            {/* Currently LIVE Banner */}
            {liveSession && (
                <div className="mb-8 bg-gradient-to-r from-red-600 to-red-500 rounded-[2rem] p-6 text-white shadow-xl shadow-red-500/20 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div>
                        <span className="flex items-center gap-2 bg-white/20 text-white text-xs font-bold px-3 py-1.5 rounded-full w-fit mb-3">
                            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                            مباشر الآن!
                        </span>
                        <h2 className="text-2xl font-black mb-1">{liveSession.title}</h2>
                        <p className="text-red-100 text-sm">{liveSession.teacher?.name}</p>
                    </div>
                    <Link
                        href={`/student/live/${liveSession.id}`}
                        className="bg-white text-red-600 hover:bg-red-50 font-black py-3.5 px-8 rounded-xl flex items-center gap-3 transition-all shadow-lg shrink-0"
                    >
                        <Video size={20} />
                        دخول الغرفة الآن!
                    </Link>
                </div>
            )}

            {/* Upcoming Live Section */}
            {upcomingLive ? (
                <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm mb-12 overflow-hidden relative">
                    {/* Decorative Background */}
                    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-red-500 via-orange-500 to-red-500"></div>
                    <div className="absolute top-0 left-0 w-64 h-64 bg-red-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 -translate-x-1/2 pointer-events-none"></div>

                    <div className="p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-10 relative z-10">
                        <div className="flex-1">
                            <div className="inline-flex items-center gap-2 bg-red-100 text-red-700 px-4 py-1.5 rounded-full text-sm font-bold mb-6">
                                <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse"></span>
                                اللايف القادم
                            </div>
                            <h2 className="text-2xl md:text-3xl font-black text-slate-800 mb-4">{upcomingLive.title}</h2>
                            <p className="text-slate-500 font-medium leading-relaxed mb-6 max-w-2xl">
                                {upcomingLive.topic || upcomingLive.description}
                            </p>
                            
                            <div className="flex flex-wrap items-center gap-6 mb-8">
                                <div className="flex items-center gap-2 text-slate-600 font-bold bg-slate-50 px-5 py-3 rounded-2xl border border-slate-100">
                                    <CalendarClock className="text-teal-600" size={22} />
                                    <div className="flex flex-col">
                                        <span className="text-[10px] uppercase tracking-wider text-slate-400">تاريخ البث</span>
                                        <span>{new Date(upcomingLive.startDate).toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'})} - {new Date(upcomingLive.startDate).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 text-slate-600 font-bold bg-slate-50 px-5 py-3 rounded-2xl border border-slate-100">
                                    <Users className="text-blue-600" size={22} />
                                    <div className="flex flex-col">
                                        <span className="text-[10px] uppercase tracking-wider text-slate-400">المعلم</span>
                                        <span>{upcomingLive.instructor || 'أحمد الشاطر'}</span>
                                    </div>
                                </div>
                            </div>

                            {isLiveOpen ? (
                                <Link
                                    href={`/student/live/${upcomingLive.id}`}
                                    className="bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 px-8 rounded-xl inline-flex items-center gap-3 transition-all animate-pulse"
                                >
                                    <Video size={20} />
                                    انقر هنا للانضمام للبث الآن!
                                </Link>
                            ) : (
                                <>
                                    <button className="bg-slate-200 text-slate-500 cursor-not-allowed font-bold py-3.5 px-8 rounded-xl flex items-center gap-3 transition-all" disabled>
                                        <Video size={20} />
                                        رابط البث لم يفتح بعد
                                    </button>
                                    <p className="text-xs text-slate-400 mt-3 flex items-center gap-1.5 font-medium">
                                        <AlertCircle size={14} /> سيتم تفعيل زر البث قبل الموعد بـ 15 دقيقة
                                    </p>
                                </>
                            )}
                        </div>

                        {/* Actual Countdown Visual */}
                        {!isLiveOpen && (
                            <div className="shrink-0 w-full md:w-auto bg-gradient-to-br from-slate-900 to-slate-800 p-8 rounded-3xl text-white shadow-[0_20px_50px_-15px_rgba(0,0,0,0.3)] border border-slate-700">
                                <h3 className="text-slate-400 text-sm font-bold text-center mb-6">الوقت المتبقي للبث</h3>
                                <div className="flex items-center justify-center gap-4 dir-ltr">
                                    {/* Days */}
                                    <div className="flex flex-col items-center">
                                        <div className="w-16 h-16 bg-slate-800 border border-slate-600 rounded-2xl flex items-center justify-center font-black text-2xl shadow-inner mb-2">
                                            {String(timeLeft.days).padStart(2, '0')}
                                        </div>
                                        <span className="text-xs text-slate-400 font-medium">أيام</span>
                                    </div>
                                    <span className="text-xl font-black text-slate-600 mb-6">:</span>
                                    {/* Hours */}
                                    <div className="flex flex-col items-center">
                                        <div className="w-16 h-16 bg-slate-800 border border-slate-600 rounded-2xl flex items-center justify-center font-black text-2xl shadow-inner mb-2">
                                            {String(timeLeft.hours).padStart(2, '0')}
                                        </div>
                                        <span className="text-xs text-slate-400 font-medium">ساعات</span>
                                    </div>
                                    <span className="text-xl font-black text-slate-600 mb-6">:</span>
                                    {/* Minutes */}
                                    <div className="flex flex-col items-center">
                                        <div className="w-16 h-16 bg-slate-800 border border-slate-600 rounded-2xl flex items-center justify-center font-black text-2xl shadow-inner mb-2 text-red-400">
                                            {String(timeLeft.minutes).padStart(2, '0')}
                                        </div>
                                        <span className="text-xs text-slate-400 font-medium">دقيقة</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm mb-12 p-10 text-center flex flex-col items-center">
                    <Radio size={48} className="text-slate-300 mb-4" />
                    <h2 className="text-slate-600 font-bold text-xl mb-2">لا يوجد بث مباشر مقدول حالياً</h2>
                    <p className="text-slate-400 text-sm">سيتم إعلامك فور تحديد موعد لأي مراجعة مباشرة قادمة.</p>
                </div>
            )}

            {/* Past Recordings */}
            {pastLives && pastLives.length > 0 && (
                <div className="mb-2">
                    <h3 className="text-xl font-extrabold text-slate-800 mb-6 flex items-center gap-2">
                        <PlayCircle className="text-slate-400" /> تسجيلات المراجعات السابقة
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {pastLives.map(live => (
                            <div key={live.id} className="bg-white rounded-3xl overflow-hidden border border-slate-100 hover:shadow-lg transition-all group cursor-pointer">
                                <div className="relative h-48 overflow-hidden bg-slate-100">
                                    <img src={live.thumbnail || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=2070&auto=format&fit=crop"} alt={live.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                        <PlayCircle size={60} strokeWidth={1} className="text-white drop-shadow-md" />
                                    </div>
                                    <div className="absolute bottom-3 left-3 bg-black/70 backdrop-blur-sm text-white text-xs font-bold px-3 py-1.5 rounded-lg">
                                        {live.duration || 'مسجل'}
                                    </div>
                                </div>
                                <div className="p-5">
                                    <h4 className="font-bold text-slate-800 mb-2 truncate group-hover:text-red-600 transition-colors">{live.title}</h4>
                                    <div className="flex items-center text-xs font-medium text-slate-500 gap-1.5">
                                        <CalendarClock size={14} /> بتاريخ {new Date(live.createdAt || live.date).toLocaleDateString('ar-EG')}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

