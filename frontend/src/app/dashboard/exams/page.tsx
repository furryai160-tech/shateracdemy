'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, Eye, EyeOff, CheckCircle, Loader2, BarChart2, Users, BookOpen, Clock, X } from 'lucide-react';
import { fetchAPI } from '../../../lib/api';

type QuestionType = 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'FILL_IN_THE_BLANK' | 'ESSAY';
interface Question { id: string; type: QuestionType; text: string; options: string[]; correctAnswer: string; points: number; }
interface Quiz { id: string; title: string; description?: string; maxAttempts: number; showResults: boolean; showCorrectAnswers: boolean; isStandalone: boolean; _count?: { results: number }; createdAt: string; }

const emptyQ = (): Question => ({ id: crypto.randomUUID(), type: 'MULTIPLE_CHOICE', text: '', options: ['', '', '', ''], correctAnswer: '', points: 1 });

export default function TeacherExamsPage() {
    const [quizzes, setQuizzes] = useState<Quiz[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [tenantId, setTenantId] = useState('');
    const router = useRouter();

    const [form, setForm] = useState({
        title: '', description: '', maxAttempts: 1,
        showResults: true, showCorrectAnswers: false,
        questions: [emptyQ()],
    });

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const tid = user.tenantId || user.tenant?.id || '';
        setTenantId(tid);
        if (tid) loadQuizzes(tid);
    }, []);

    const loadQuizzes = async (tid: string) => {
        setLoading(true);
        try {
            const data = await fetchAPI(`/quizzes/standalone?tenantId=${tid}`);
            setQuizzes(Array.isArray(data) ? data : []);
        } catch { setQuizzes([]); } finally { setLoading(false); }
    };


    const addQuestion = () => setForm(f => ({ ...f, questions: [...f.questions, emptyQ()] }));
    const removeQuestion = (idx: number) => setForm(f => ({ ...f, questions: f.questions.filter((_, i) => i !== idx) }));

    const updateQ = (idx: number, field: string, val: any) => setForm(f => {
        const qs = [...f.questions];
        if (field.startsWith('opt')) {
            const oi = parseInt(field.replace('opt', ''));
            const opts = [...qs[idx].options];
            opts[oi] = val;
            qs[idx] = { ...qs[idx], options: opts };
        } else {
            qs[idx] = { ...qs[idx], [field]: val };
        }
        return { ...f, questions: qs };
    });

    const totalPossible = form.questions.reduce((s, q) => s + (Number(q.points) || 1), 0);

    const handleSave = async () => {
        if (!form.title.trim()) return alert('أدخل عنوان الامتحان');
        if (form.questions.some(q => !q.text.trim() || (q.type !== 'ESSAY' && !q.correctAnswer))) return alert('أكمل بيانات كل الأسئلة واختر/اكتب الإجابة الصحيحة');
        if (form.questions.some(q => !q.points || q.points < 1)) return alert('درجة كل سؤال لازم تكون 1 على الأقل');
        setSaving(true);
        try {
            await fetchAPI('/quizzes', { method: 'POST', body: JSON.stringify({ ...form, isStandalone: true, tenantId }) });
            setShowForm(false);
            setForm({ title: '', description: '', maxAttempts: 1, showResults: true, showCorrectAnswers: false, questions: [emptyQ()] });
            loadQuizzes(tenantId);
        } catch (e: any) { alert(e.message || 'حدث خطأ'); } finally { setSaving(false); }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('هتحذف الامتحان ده؟')) return;
        await fetchAPI(`/quizzes/${id}`, { method: 'DELETE' });
        loadQuizzes(tenantId);
    };

    if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="animate-spin w-10 h-10 text-indigo-500" /></div>;

    return (
        <div className="max-w-5xl mx-auto space-y-6" dir="rtl">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white">الامتحانات المستقلة</h1>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">امتحانات بدون كورس — تتحكم في المحاولات والدرجات وظهور النتائج</p>
                </div>
                <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold shadow transition">
                    <Plus size={18} /> إنشاء امتحان
                </button>
            </div>

            {/* ══════════════ Modal ══════════════ */}
            {showForm && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-3xl my-8 border border-slate-200 dark:border-slate-700">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
                            <h2 className="text-xl font-bold text-slate-800 dark:text-white">إنشاء امتحان جديد</h2>
                            <button onClick={() => setShowForm(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"><X size={20} /></button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">

                            {/* ── Basic Info ── */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">عنوان الامتحان *</label>
                                    <input
                                        value={form.title}
                                        onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                                        placeholder="مثال: امتحان الفصل الأول - رياضيات"
                                        className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">وصف الامتحان</label>
                                    <textarea
                                        value={form.description}
                                        onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                                        rows={2}
                                        placeholder="تعليمات أو وصف مختصر..."
                                        className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">عدد المحاولات المسموحة</label>
                                    <input
                                        type="number" min={0}
                                        value={form.maxAttempts}
                                        onChange={e => setForm(f => ({ ...f, maxAttempts: parseInt(e.target.value) || 0 }))}
                                        className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                    <p className="text-xs text-slate-400 mt-1">0 = غير محدود</p>
                                </div>
                                <div className="space-y-3 pt-2">
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <div onClick={() => setForm(f => ({ ...f, showResults: !f.showResults }))} className={`w-12 h-6 rounded-full transition-colors relative ${form.showResults ? 'bg-indigo-500' : 'bg-slate-300'}`}>
                                            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${form.showResults ? 'right-1' : 'right-7'}`} />
                                        </div>
                                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">إظهار النتيجة للطالب</span>
                                    </label>
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <div onClick={() => setForm(f => ({ ...f, showCorrectAnswers: !f.showCorrectAnswers }))} className={`w-12 h-6 rounded-full transition-colors relative ${form.showCorrectAnswers ? 'bg-green-500' : 'bg-slate-300'}`}>
                                            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${form.showCorrectAnswers ? 'right-1' : 'right-7'}`} />
                                        </div>
                                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">إظهار الإجابات الصحيحة</span>
                                    </label>
                                </div>
                            </div>

                            {/* ── Questions ── */}
                            <div className="border-t border-slate-100 dark:border-slate-800 pt-5">
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <h3 className="font-bold text-slate-800 dark:text-white">الأسئلة ({form.questions.length})</h3>
                                        <p className="text-xs text-slate-400 mt-0.5">
                                            مجموع الدرجات: <span className="font-black text-indigo-600">{totalPossible} درجة</span>
                                        </p>
                                    </div>
                                    <button onClick={addQuestion} className="text-indigo-600 text-sm font-bold flex items-center gap-1 hover:underline">
                                        <Plus size={16} /> إضافة سؤال
                                    </button>
                                </div>

                                <div className="space-y-4">
                                    {form.questions.map((q, idx) => (
                                        <div key={q.id} className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
                                            <div className="flex items-start gap-3">
                                                {/* Question number */}
                                                <span className="w-7 h-7 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 font-bold text-sm flex items-center justify-center shrink-0 mt-1">
                                                    {idx + 1}
                                                </span>

                                                <div className="flex-1 space-y-3">
                                                    {/* Question text + Points */}
                                                    <div className="flex gap-2 items-start">
                                                        <input
                                                            value={q.text}
                                                            onChange={e => updateQ(idx, 'text', e.target.value)}
                                                            placeholder="نص السؤال..."
                                                            className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                                        />
                                                        {/* درجة السؤال */}
                                                        <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-lg px-3 py-2 shrink-0">
                                                            <span className="text-amber-600 dark:text-amber-400 text-xs font-bold">درجة</span>
                                                            <input
                                                                type="number" min={1} max={100}
                                                                value={Number(q.points) || 1}
                                                                onChange={e => updateQ(idx, 'points', Math.max(1, parseInt(e.target.value) || 1))}
                                                                className="w-10 bg-transparent text-amber-700 dark:text-amber-300 font-black text-center text-sm focus:outline-none"
                                                            />
                                                        </div>
                                                    </div>

                                                    {/* Question Type Selector */}
                                                    <div className="flex gap-2 bg-slate-100 dark:bg-slate-900/50 p-1 rounded-lg w-max">
                                                        {(['MULTIPLE_CHOICE', 'TRUE_FALSE', 'FILL_IN_THE_BLANK', 'ESSAY'] as QuestionType[]).map(t => (
                                                            <button
                                                                key={t}
                                                                type="button"
                                                                onClick={() => {
                                                                    let newOpts = [...q.options];
                                                                    let newCorrect = q.correctAnswer;
                                                                    if (t === 'TRUE_FALSE') {
                                                                        newOpts = ['صح', 'خطأ'];
                                                                        newCorrect = '';
                                                                    } else if (t === 'MULTIPLE_CHOICE') {
                                                                        newOpts = q.options.length === 4 ? q.options : ['', '', '', ''];
                                                                        newCorrect = '';
                                                                    } else {
                                                                        newOpts = [];
                                                                    }
                                                                    updateQ(idx, 'type', t);
                                                                    updateQ(idx, 'options', newOpts);
                                                                    updateQ(idx, 'correctAnswer', newCorrect);
                                                                }}
                                                                className={`px-3 py-1.5 text-xs font-bold rounded-md transition ${q.type === t ? 'bg-white dark:bg-slate-700 text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'}`}
                                                            >
                                                                {t === 'MULTIPLE_CHOICE' ? 'اختياري' : t === 'TRUE_FALSE' ? 'صح/خطأ' : t === 'FILL_IN_THE_BLANK' ? 'أكمل' : 'مقالي'}
                                                            </button>
                                                        ))}
                                                    </div>

                                                    {/* Options / Answer Input */}
                                                    {q.type === 'MULTIPLE_CHOICE' && (
                                                        <div className="grid grid-cols-2 gap-2 mt-3">
                                                            {q.options.map((opt, oi) => (
                                                                <div key={oi} className={`flex items-center gap-2 rounded-lg border p-2 transition-colors ${q.correctAnswer === opt && opt ? 'border-green-400 bg-green-50 dark:bg-green-900/20' : 'border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900'}`}>
                                                                    <input
                                                                        type="radio"
                                                                        name={`correct-${q.id}`}
                                                                        checked={q.correctAnswer === opt && !!opt}
                                                                        onChange={() => updateQ(idx, 'correctAnswer', opt)}
                                                                        className="accent-green-500 shrink-0"
                                                                    />
                                                                    <input
                                                                        value={opt}
                                                                        onChange={e => updateQ(idx, `opt${oi}`, e.target.value)}
                                                                        placeholder={`الخيار ${oi + 1}`}
                                                                        className="flex-1 bg-transparent text-sm focus:outline-none min-w-0"
                                                                    />
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}

                                                    {q.type === 'TRUE_FALSE' && (
                                                        <div className="flex gap-3 mt-3">
                                                            {['صح', 'خطأ'].map(opt => (
                                                                <label key={opt} className={`flex-1 flex items-center justify-center gap-2 rounded-lg border p-3 cursor-pointer transition-colors ${q.correctAnswer === opt ? 'border-green-500 bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400' : 'border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-600'}`}>
                                                                    <input
                                                                        type="radio"
                                                                        name={`correct-${q.id}`}
                                                                        checked={q.correctAnswer === opt}
                                                                        onChange={() => updateQ(idx, 'correctAnswer', opt)}
                                                                        className="hidden"
                                                                    />
                                                                    <span className="font-bold">{opt}</span>
                                                                </label>
                                                            ))}
                                                        </div>
                                                    )}

                                                    {q.type === 'FILL_IN_THE_BLANK' && (
                                                        <div className="mt-3">
                                                            <input
                                                                value={q.correctAnswer}
                                                                onChange={e => updateQ(idx, 'correctAnswer', e.target.value)}
                                                                placeholder="اكتب الإجابة الصحيحة هنا..."
                                                                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                                                            />
                                                            <p className="text-xs text-slate-400 mt-1">سيتم مطابقة إجابة الطالب بهذه الكلمة/الجملة بالضبط.</p>
                                                        </div>
                                                    )}

                                                    {q.type === 'ESSAY' && (
                                                        <div className="mt-3 bg-slate-100 dark:bg-slate-900/50 rounded-lg p-3 border border-dashed border-slate-300 dark:border-slate-700">
                                                            <p className="text-sm text-slate-500">سيظهر للطالب مربع نصي للإجابة. قد يتطلب هذا السؤال تصحيحاً يدوياً لاحقاً.</p>
                                                        </div>
                                                    )}

                                                    {q.type !== 'ESSAY' && q.type !== 'FILL_IN_THE_BLANK' && !q.correctAnswer && <p className="text-xs text-amber-500 mt-2">⚠ اختر الإجابة الصحيحة</p>}
                                                </div>

                                                {form.questions.length > 1 && (
                                                    <button onClick={() => removeQuestion(idx)} className="text-red-400 hover:text-red-600 p-1 shrink-0">
                                                        <Trash2 size={16} />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="flex gap-3 p-6 border-t border-slate-100 dark:border-slate-800">
                            <button onClick={handleSave} disabled={saving} className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition">
                                {saving ? <Loader2 className="animate-spin" size={18} /> : <CheckCircle size={18} />}
                                حفظ الامتحان ({totalPossible} درجة)
                            </button>
                            <button onClick={() => setShowForm(false)} className="px-6 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition">
                                إلغاء
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ══════════════ Quizzes List ══════════════ */}
            {quizzes.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-16 text-center">
                    <BookOpen size={48} className="mx-auto text-slate-300 mb-4" />
                    <h3 className="text-xl font-bold text-slate-700 dark:text-slate-200 mb-2">لا توجد امتحانات مستقلة</h3>
                    <p className="text-slate-400 text-sm">أنشئ امتحانك الأول الآن</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {quizzes.map(q => (
                        <div key={q.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
                            <div className="p-5">
                                <div className="flex items-start gap-4">
                                    <div className="flex-1">
                                        <h3 className="font-bold text-slate-800 dark:text-white text-lg">{q.title}</h3>
                                        {q.description && <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{q.description}</p>}
                                        <div className="flex flex-wrap gap-2 mt-3">
                                            <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full">
                                                <Clock size={12} /> {q.maxAttempts === 0 ? 'غير محدود' : `${q.maxAttempts} محاولة`}
                                            </span>
                                            <span className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full ${q.showResults ? 'bg-green-50 text-green-600 dark:bg-green-900/20' : 'bg-slate-100 text-slate-500 dark:bg-slate-800'}`}>
                                                {q.showResults ? <Eye size={12} /> : <EyeOff size={12} />}
                                                {q.showResults ? 'تظهر النتيجة' : 'النتيجة مخفية'}
                                            </span>
                                            {q.showCorrectAnswers && (
                                                <span className="flex items-center gap-1.5 text-xs font-medium bg-blue-50 text-blue-600 dark:bg-blue-900/20 px-3 py-1.5 rounded-full">
                                                    <CheckCircle size={12} /> تظهر الإجابات
                                                </span>
                                            )}
                                            <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full">
                                                <Users size={12} /> {q._count?.results || 0} محاولة
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <button
                                            onClick={() => router.push(`/dashboard/exams/${q.id}/report`)}
                                            className="flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 px-4 py-2 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition border border-indigo-200 dark:border-indigo-800"
                                        >
                                            <BarChart2 size={16} /> تقرير الطلاب
                                        </button>
                                        <button onClick={() => handleDelete(q.id)} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition">
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            </div>

                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
