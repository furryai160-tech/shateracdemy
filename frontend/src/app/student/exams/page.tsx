'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, BookOpen, CheckCircle, XCircle, Lock, ChevronLeft, Clock, Eye, EyeOff } from 'lucide-react';
import { fetchAPI } from '../../../lib/api';

export default function StudentExamsPage() {
    const [exams, setExams] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const tenantId = user.tenantId || user.tenant?.id || '';
        if (!tenantId) { setLoading(false); return; }
        fetchAPI(`/quizzes/available?tenantId=${tenantId}`)
            .then(d => { setExams(Array.isArray(d) ? d : []); setLoading(false); })
            .catch(() => setLoading(false));
    }, []);

    if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="animate-spin w-10 h-10 text-indigo-500" /></div>;

    return (
        <div className="max-w-4xl mx-auto space-y-6 p-4 md:p-8" dir="rtl">
            <div>
                <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white">الامتحانات المتاحة</h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">امتحانات أضافها المدرس لك</p>
            </div>

            {exams.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-16 text-center">
                    <BookOpen size={48} className="mx-auto text-slate-300 mb-4" />
                    <h3 className="text-xl font-bold text-slate-600 dark:text-slate-300">لا توجد امتحانات متاحة حالياً</h3>
                </div>
            ) : (
                <div className="grid gap-4">
                    {exams.map(exam => {
                        const used = exam.attemptsUsed;
                        const max = exam.maxAttempts;
                        const locked = !exam.canAttempt;
                        const pct = exam.lastResult ? Math.round(exam.lastResult.score / exam.lastResult.totalScore * 100) : null;

                        return (
                            <div key={exam.id} className={`bg-white dark:bg-slate-900 rounded-2xl border shadow-sm overflow-hidden transition-all ${locked ? 'border-slate-200 dark:border-slate-700 opacity-80' : 'border-slate-200 dark:border-slate-700 hover:shadow-md hover:border-indigo-200'}`}>
                                <div className="p-5 flex items-start gap-4">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${locked ? 'bg-slate-100 dark:bg-slate-800' : 'bg-indigo-100 dark:bg-indigo-900/30'}`}>
                                        {locked ? <Lock size={22} className="text-slate-400" /> : <BookOpen size={22} className="text-indigo-600 dark:text-indigo-400" />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <h3 className="font-bold text-slate-800 dark:text-white text-lg">{exam.title}</h3>
                                                {exam.description && <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5 truncate">{exam.description}</p>}
                                            </div>
                                            {/* Last Result Badge */}
                                            {exam.lastResult && exam.showResults && pct !== null && (
                                                <span className={`shrink-0 px-3 py-1.5 rounded-full text-sm font-black ${exam.lastResult.passed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                                                    {pct}%
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex flex-wrap gap-2 mt-3">
                                            <span className="flex items-center gap-1.5 text-xs text-slate-500 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full font-medium">
                                                <Clock size={11} /> {max === 0 ? `${used} محاولة (غير محدود)` : `${used} من ${max} محاولة`}
                                            </span>
                                            <span className="flex items-center gap-1.5 text-xs text-slate-500 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full font-medium">
                                                <BookOpen size={11} /> {exam.questionCount} سؤال
                                            </span>
                                            {!exam.showResults && (
                                                <span className="flex items-center gap-1.5 text-xs text-amber-600 bg-amber-50 dark:bg-amber-900/20 px-2.5 py-1 rounded-full font-medium">
                                                    <EyeOff size={11} /> النتيجة مخفية
                                                </span>
                                            )}
                                        </div>

                                        {/* Attempts Progress */}
                                        {max > 0 && (
                                            <div className="mt-3">
                                                <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden w-40">
                                                    <div className={`h-full rounded-full transition-all ${locked ? 'bg-red-400' : 'bg-indigo-400'}`} style={{ width: `${Math.min(used / max * 100, 100)}%` }} />
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* CTA Button */}
                                    <div className="shrink-0">
                                        {locked ? (
                                            <div className="flex items-center gap-1.5 text-sm font-medium text-slate-400 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800">
                                                <Lock size={14} /> منتهي
                                            </div>
                                        ) : (
                                            <button onClick={() => router.push(`/student/exams/${exam.id}`)}
                                                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition shadow hover:shadow-md">
                                                ابدأ <ChevronLeft size={16} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
