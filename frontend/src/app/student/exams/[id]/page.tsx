'use client';
import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader2, CheckCircle, XCircle, ChevronLeft, ChevronRight, Send, Lock } from 'lucide-react';
import { fetchAPI } from '../../../../lib/api';

export default function TakeExamPage() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const [quiz, setQuiz] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [current, setCurrent] = useState(0);
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState<any>(null);

    useEffect(() => {
        fetchAPI(`/quizzes/${id}/take`)
            .then(d => { setQuiz(d); setLoading(false); })
            .catch(e => { setError(e.message || 'تعذر تحميل الامتحان'); setLoading(false); });
    }, [id]);

    const handleAnswer = (qId: string, val: string) => setAnswers(p => ({ ...p, [qId]: val }));

    const handleSubmit = async () => {
        if (!quiz) return;
        const unanswered = quiz.questions.filter((q: any) => !answers[q.id]).length;
        if (unanswered > 0 && !confirm(`لديك ${unanswered} سؤال بدون إجابة. هل تريد التسليم؟`)) return;
        setSubmitting(true);
        try {
            const res = await fetchAPI(`/quizzes/${id}/submit`, { method: 'POST', body: JSON.stringify({ answers }) });
            setResult(res);
        } catch (e: any) { alert(e.message || 'حدث خطأ'); } finally { setSubmitting(false); }
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-slate-50"><Loader2 className="animate-spin w-10 h-10 text-indigo-500" /></div>;
    if (error) return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
            <div className="bg-white rounded-2xl shadow-lg p-10 text-center max-w-sm w-full">
                <Lock size={48} className="mx-auto text-red-400 mb-4" />
                <h2 className="text-xl font-bold text-slate-800 mb-2">غير متاح</h2>
                <p className="text-slate-500 text-sm mb-6">{error}</p>
                <button onClick={() => router.back()} className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold">العودة</button>
            </div>
        </div>
    );

    // ── نتيجة الامتحان ────────────────────────────────────────
    if (result) {
        if (result.message && !result.score) return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
                <div className="bg-white rounded-2xl shadow-lg p-10 text-center max-w-sm w-full">
                    <CheckCircle size={56} className="mx-auto text-green-500 mb-4" />
                    <h2 className="text-2xl font-bold text-slate-800 mb-3">تم التسليم!</h2>
                    <p className="text-slate-500">{result.message}</p>
                    <button onClick={() => router.push('/student/exam-results')} className="mt-6 w-full bg-indigo-600 text-white py-3 rounded-xl font-bold">نتائجي</button>
                </div>
            </div>
        );

        const pct = result.percentage || 0;
        return (
            <div className="min-h-screen bg-slate-50 p-4 md:p-8" dir="rtl">
                <div className="max-w-3xl mx-auto space-y-6">
                    {/* Score Card */}
                    <div className={`rounded-2xl p-8 text-center text-white shadow-xl ${result.passed ? 'bg-gradient-to-br from-green-500 to-emerald-600' : 'bg-gradient-to-br from-red-500 to-rose-600'}`}>
                        <div className="text-6xl font-black mb-2">{pct}%</div>
                        <div className="text-2xl font-bold mb-1">{result.passed ? '🎉 ممتاز! أنت ناجح' : '😔 لم تنجح هذه المرة'}</div>
                        <div className="text-white/80 text-lg">{result.score} من {result.totalScore} درجة</div>
                    </div>

                    {/* Detailed Answers */}
                    {result.detailedAnswers && (
                        <div className="space-y-4">
                            <h2 className="text-xl font-bold text-slate-800">مراجعة الإجابات</h2>
                            {result.detailedAnswers.map((d: any, i: number) => (
                                <div key={d.questionId} className={`bg-white rounded-2xl border-2 p-5 shadow-sm ${d.isCorrect ? 'border-green-200' : 'border-red-200'}`}>
                                    <div className="flex items-start gap-3">
                                        {d.isCorrect
                                            ? <CheckCircle className="text-green-500 shrink-0 mt-0.5" size={22} />
                                            : <XCircle className="text-red-500 shrink-0 mt-0.5" size={22} />
                                        }
                                        <div className="flex-1">
                                            <div className="flex items-start justify-between gap-2 mb-3">
                                                <p className="font-bold text-slate-800">س{i + 1}: {d.questionText}</p>
                                                {/* درجة السؤال */}
                                                <span className={`shrink-0 text-xs font-black px-2.5 py-1 rounded-full ${d.isCorrect ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                                                    {d.earnedPoints ?? (d.isCorrect ? d.points : 0)} / {d.points ?? 1} درجة
                                                </span>
                                            </div>
                                            <div className="space-y-2 text-sm">
                                                <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${d.isCorrect ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                                                    <span className="font-bold">إجابتك:</span> {d.userAnswer || 'لم تجب'}
                                                    {d.isCorrect ? <CheckCircle size={14} /> : <XCircle size={14} />}
                                                </div>
                                                {!d.isCorrect && (
                                                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-green-50 text-green-700">
                                                        <span className="font-bold">الإجابة الصحيحة:</span> {d.correctAnswer}
                                                        <CheckCircle size={14} />
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    <button onClick={() => router.push('/student/exam-results')} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-2xl font-bold text-lg transition shadow">
                        عرض كل نتائجي
                    </button>
                </div>
            </div>
        );
    }

    const q = quiz.questions[current];
    const total = quiz.questions.length;
    const answered = Object.keys(answers).length;

    return (
        <div className="min-h-screen bg-slate-50" dir="rtl">
            {/* Progress Bar */}
            <div className="sticky top-0 z-10 bg-white border-b border-slate-100 shadow-sm">
                <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-4">
                    <div className="flex-1">
                        <div className="flex justify-between text-xs font-medium text-slate-500 mb-1">
                            <span>{quiz.title}</span>
                            <span>{answered}/{total} تمت الإجابة</span>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-500 rounded-full transition-all" style={{ width: `${(answered / total) * 100}%` }} />
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-3xl mx-auto p-4 md:p-8 space-y-6">
                {quiz.description && (
                    <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-5 py-3 text-indigo-700 text-sm font-medium">{quiz.description}</div>
                )}

                {/* Question */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8">
                    <div className="flex items-center gap-3 mb-6">
                        <span className="w-10 h-10 rounded-xl bg-indigo-600 text-white font-black text-lg flex items-center justify-center">{current + 1}</span>
                        <span className="text-slate-400 text-sm font-medium">من {total}</span>
                    </div>
                    <p className="text-xl font-bold text-slate-800 mb-6 leading-relaxed">{q.text}</p>
                    <div className="space-y-3">
                        {(q.type === 'MULTIPLE_CHOICE' || q.type === 'TRUE_FALSE' || !q.type) && q.options.filter((o: string) => o.trim()).map((opt: string, i: number) => {
                            const selected = answers[q.id] === opt;
                            return (
                                <button key={i} onClick={() => handleAnswer(q.id, opt)}
                                    className={`w-full text-right px-5 py-4 rounded-xl border-2 font-medium transition-all duration-200 flex items-center gap-3 ${selected ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-200 hover:border-indigo-200 hover:bg-slate-50 text-slate-700'}`}>
                                    <span className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${selected ? 'border-indigo-500 bg-indigo-500' : 'border-slate-300'}`}>
                                        {selected && <span className="w-2.5 h-2.5 bg-white rounded-full" />}
                                    </span>
                                    {opt}
                                </button>
                            );
                        })}

                        {q.type === 'FILL_IN_THE_BLANK' && (
                            <input
                                type="text"
                                value={answers[q.id] || ''}
                                onChange={(e) => handleAnswer(q.id, e.target.value)}
                                placeholder="اكتب إجابتك هنا..."
                                className="w-full text-right px-5 py-4 rounded-xl border-2 border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 outline-none font-medium text-slate-700 transition"
                            />
                        )}

                        {q.type === 'ESSAY' && (
                            <textarea
                                value={answers[q.id] || ''}
                                onChange={(e) => handleAnswer(q.id, e.target.value)}
                                placeholder="اكتب إجابتك المقالية هنا..."
                                rows={5}
                                className="w-full text-right px-5 py-4 rounded-xl border-2 border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 outline-none font-medium text-slate-700 transition resize-y"
                            />
                        )}
                    </div>
                </div>

                {/* Navigation */}
                <div className="flex items-center gap-3">
                    <button onClick={() => setCurrent(c => c - 1)} disabled={current === 0} className="flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 text-slate-600 font-medium hover:bg-slate-100 disabled:opacity-40 transition">
                        <ChevronRight size={18} /> السابق
                    </button>

                    {/* Questions grid */}
                    <div className="flex-1 flex flex-wrap gap-2 justify-center">
                        {quiz.questions.map((_: any, i: number) => (
                            <button key={i} onClick={() => setCurrent(i)}
                                className={`w-9 h-9 rounded-lg text-sm font-bold transition-all ${i === current ? 'bg-indigo-600 text-white shadow-md' : answers[quiz.questions[i].id] ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
                                {i + 1}
                            </button>
                        ))}
                    </div>

                    {current < total - 1 ? (
                        <button onClick={() => setCurrent(c => c + 1)} className="flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition">
                            التالي <ChevronLeft size={18} />
                        </button>
                    ) : (
                        <button onClick={handleSubmit} disabled={submitting} className="flex items-center gap-2 px-5 py-3 rounded-xl bg-green-600 text-white font-bold hover:bg-green-700 disabled:opacity-60 transition">
                            {submitting ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />} تسليم
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
