'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    Trophy,
    Medal,
    Award,
    Sparkles,
    ArrowRight,
    Star,
    Crown,
    CheckCircle2,
    MessageSquare,
    Loader2
} from 'lucide-react';
import { fetchAPI } from '../../../../lib/api';

export default function LeaderboardPage() {
    const [leaders, setLeaders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadLeaderboard();
    }, []);

    const loadLeaderboard = async () => {
        setLoading(true);
        try {
            const data = await fetchAPI('/forum/leaderboard?limit=20');
            setLeaders(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const ranksGuide = [
        { name: 'معلم صغير 👑', minPoints: '1000+', desc: 'أعلى رتبة! يحصل على خصومات حصرية وشهادة معلم زميل معتمد' },
        { name: 'عبقري شاطر 🌟', minPoints: '500+', desc: 'طالب استثنائي قدم أكثر من 50 إجابة مفيدة لزملائه' },
        { name: 'طالب متميز 🥇', minPoints: '250+', desc: 'مشارك دائم ومساعد نشط في حل المسائل الصعبة' },
        { name: 'باحث نشط 🔍', minPoints: '100+', desc: 'بدأ بوضع بصمته وإفادة أصدقائه في المواد' },
        { name: 'مبتدئ 🚀', minPoints: '0+', desc: 'انضم حديثاً لمجتمع شاطر أكاديمي' },
    ];

    const topThree = leaders.slice(0, 3);
    const restLeaders = leaders.slice(3);

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 md:p-8" dir="rtl">
            <div className="max-w-4xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between gap-4 flex-wrap">
                    <Link
                        href="/student/community"
                        className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-indigo-600 transition"
                    >
                        <ArrowRight className="w-4 h-4" />
                        <span>العودة إلى مجتمع الطلاب</span>
                    </Link>

                    <div className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-3 py-1.5 rounded-full border border-amber-500/20">
                        <Sparkles className="w-4 h-4" />
                        <span>تحديث فوري للنقاط والرتب</span>
                    </div>
                </div>

                {/* Hero Podium */}
                <div className="relative rounded-3xl bg-gradient-to-b from-indigo-950 via-slate-900 to-indigo-900 text-white p-8 md:p-12 shadow-2xl border border-indigo-500/20 text-center overflow-hidden">
                    <div className="relative z-10 max-w-lg mx-auto">
                        <div className="w-16 h-16 rounded-3xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-amber-500/20">
                            <Trophy className="w-8 h-8" />
                        </div>
                        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white mb-2">
                            لوحة شرف "المعلّم الصغير" 🏆
                        </h1>
                        <p className="text-xs md:text-sm text-indigo-200 leading-relaxed mb-8">
                            تكريم الطلاب الأكثر مساعدة لزملائهم في حل المسائل وتقديم الإجابات النموذجية المعتمدة.
                        </p>

                        {/* Top 3 Podium Visual */}
                        {!loading && topThree.length > 0 && (
                            <div className="grid grid-cols-3 gap-3 items-end pt-6 max-w-md mx-auto">
                                {/* 2nd Place */}
                                {topThree[1] && (
                                    <div className="flex flex-col items-center space-y-2">
                                        <div className="w-12 h-12 rounded-2xl bg-slate-400 text-white flex items-center justify-center font-bold text-sm shadow-md border-2 border-white/40">
                                            {topThree[1].name?.[0] || '2'}
                                        </div>
                                        <span className="text-xs font-bold text-slate-200 truncate max-w-[90px]">
                                            {topThree[1].name}
                                        </span>
                                        <div className="w-full bg-slate-800/80 rounded-t-2xl py-4 border-t border-slate-600 flex flex-col items-center">
                                            <span className="text-sm font-black text-slate-300">#2</span>
                                            <span className="text-[10px] text-indigo-300 font-bold">{topThree[1].forumPoints} نقطة</span>
                                        </div>
                                    </div>
                                )}

                                {/* 1st Place (Winner) */}
                                {topThree[0] && (
                                    <div className="flex flex-col items-center space-y-2 relative -top-3">
                                        <Crown className="w-6 h-6 text-amber-400 animate-bounce" />
                                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-400 to-amber-600 text-white flex items-center justify-center font-black text-xl shadow-xl shadow-amber-500/30 border-2 border-white">
                                            {topThree[0].name?.[0] || '1'}
                                        </div>
                                        <span className="text-xs font-bold text-amber-300 truncate max-w-[100px]">
                                            {topThree[0].name}
                                        </span>
                                        <div className="w-full bg-gradient-to-b from-amber-500/30 to-amber-900/60 rounded-t-2xl py-6 border-t-2 border-amber-400 flex flex-col items-center shadow-lg">
                                            <span className="text-base font-black text-amber-300">👑 #1</span>
                                            <span className="text-[11px] text-amber-200 font-bold">{topThree[0].forumPoints} نقطة</span>
                                        </div>
                                    </div>
                                )}

                                {/* 3rd Place */}
                                {topThree[2] && (
                                    <div className="flex flex-col items-center space-y-2">
                                        <div className="w-12 h-12 rounded-2xl bg-amber-700 text-white flex items-center justify-center font-bold text-sm shadow-md border-2 border-white/40">
                                            {topThree[2].name?.[0] || '3'}
                                        </div>
                                        <span className="text-xs font-bold text-slate-200 truncate max-w-[90px]">
                                            {topThree[2].name}
                                        </span>
                                        <div className="w-full bg-slate-800/80 rounded-t-2xl py-3 border-t border-amber-800 flex flex-col items-center">
                                            <span className="text-sm font-black text-amber-600">#3</span>
                                            <span className="text-[10px] text-indigo-300 font-bold">{topThree[2].forumPoints} نقطة</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Full Ranking Table */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base mb-4">
                        الترتيب العام للطلاب
                    </h3>

                    {loading ? (
                        <div className="flex items-center justify-center p-12 text-indigo-600 font-bold text-xs gap-2">
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>جاري جلب لوحة الشرف...</span>
                        </div>
                    ) : leaders.length === 0 ? (
                        <div className="text-center p-8 text-slate-500 text-xs">
                            لا توجد نقاط مسجلة بعد. شارك في الإجابة على الأسئلة واكسب أولى نقاطك!
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {leaders.map((student, idx) => (
                                <div
                                    key={student.id}
                                    className="py-4 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 px-3 rounded-2xl transition"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold ${
                                            idx === 0 ? 'bg-amber-400 text-white' : idx === 1 ? 'bg-slate-300 text-slate-800' : idx === 2 ? 'bg-amber-700 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                                        }`}>
                                            {idx + 1}
                                        </span>

                                        <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-sm">
                                            {student.name?.[0] || 'ط'}
                                        </div>

                                        <div>
                                            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                                {student.name}
                                            </h4>
                                            <span className="text-[10px] text-slate-400">
                                                {student.gradeLevel || 'طالب شاطر'}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4">
                                        <span className="text-xs font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 px-3 py-1 rounded-xl border border-amber-500/20">
                                            {student.forumRank}
                                        </span>

                                        <span className="text-sm font-black text-indigo-600 dark:text-indigo-400 min-w-[70px] text-left">
                                            {student.forumPoints} نقطة
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Ranks & Levels Explanation Guide */}
                <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-slate-900 dark:to-slate-800/80 rounded-3xl p-6 md:p-8 border border-indigo-100 dark:border-slate-800 space-y-4">
                    <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-2">
                        <Star className="w-4 h-4 text-amber-500" />
                        <span>كيف ترفع رتبتك وتحصل على لقب "المعلّم الصغير"؟</span>
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
                        {ranksGuide.map((rg, i) => (
                            <div key={i} className="bg-white dark:bg-slate-900/90 rounded-2xl p-4 border border-indigo-100 dark:border-slate-800 shadow-sm space-y-1">
                                <div className="flex items-center justify-between">
                                    <span className="font-bold text-xs text-indigo-600 dark:text-indigo-400">{rg.name}</span>
                                    <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full font-bold text-slate-500">{rg.minPoints}</span>
                                </div>
                                <p className="text-[11px] text-slate-500 leading-relaxed">{rg.desc}</p>
                            </div>
                        ))}
                    </div>

                    <div className="pt-2 text-xs text-slate-600 dark:text-slate-400 font-medium">
                        💡 <strong className="text-indigo-600 dark:text-indigo-400">طريقة كسب النقاط:</strong> +5 نقاط عند طرح سؤال مفيد • +10 نقاط عند تقديم إجابة • +50 نقطة عند اعتماد حلك كـ "إجابة نموذجية" من قِبل المعلم أو الزملاء!
                    </div>
                </div>
            </div>
        </div>
    );
}
