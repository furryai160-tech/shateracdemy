'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
    Loader2, ArrowRight, CheckCircle, XCircle, Clock,
    Users, BarChart2, Download, Search, Filter
} from 'lucide-react';
import { fetchAPI } from '../../../../../lib/api';

const GRADE_LABELS: Record<string, string> = {
    PREPARATORY_1: 'أولى إعدادي', PREPARATORY_2: 'ثانية إعدادي', PREPARATORY_3: 'ثالثة إعدادي',
    SECONDARY_1: 'أولى ثانوي', SECONDARY_2: 'ثانية ثانوي', SECONDARY_3: 'ثالثة ثانوي',
    PRIMARY_1: 'أولى ابتدائي', PRIMARY_2: 'ثانية ابتدائي', PRIMARY_3: 'ثالثة ابتدائي',
    PRIMARY_4: 'رابعة ابتدائي', PRIMARY_5: 'خامسة ابتدائي', PRIMARY_6: 'سادسة ابتدائي',
};

type Filter = 'all' | 'attempted' | 'not_attempted' | 'passed' | 'failed';

export default function QuizReportPage() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const [report, setReport] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<Filter>('all');
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchAPI(`/quizzes/${id}/report`)
            .then(d => { setReport(d); setLoading(false); })
            .catch(() => setLoading(false));
    }, [id]);

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <Loader2 className="animate-spin w-10 h-10 text-indigo-500" />
        </div>
    );
    if (!report) return (
        <div className="p-8 text-center text-slate-500">تعذر تحميل التقرير</div>
    );

    // ── تطبيق الفلتر والبحث ────────────────────────────────
    const filtered = (report.students as any[]).filter(row => {
        const nameMatch = !search || row.student.name?.toLowerCase().includes(search.toLowerCase());
        if (!nameMatch) return false;
        if (filter === 'attempted') return row.attempted;
        if (filter === 'not_attempted') return !row.attempted;
        if (filter === 'passed') return row.passed === true;
        if (filter === 'failed') return row.attempted && row.passed === false;
        return true;
    });

    const attemptRate = report.totalStudents > 0
        ? Math.round((report.attempted / report.totalStudents) * 100)
        : 0;

    const passRate = report.attempted > 0
        ? Math.round(((report.students as any[]).filter((r: any) => r.passed).length / report.attempted) * 100)
        : 0;

    const avgScore = report.attempted > 0
        ? Math.round(
            (report.students as any[])
                .filter((r: any) => r.attempted)
                .reduce((s: number, r: any) => s + (r.percentage ?? 0), 0)
            / report.attempted
        )
        : 0;

    return (
        <div className="max-w-6xl mx-auto space-y-6" dir="rtl">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => router.push('/dashboard/exams')}
                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
                >
                    <ArrowRight size={20} className="text-slate-500" />
                </button>
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white">
                        تقرير: {report.quizTitle}
                    </h1>
                    <p className="text-sm text-slate-400 mt-0.5">
                        الدرجة الكلية: <span className="font-bold text-indigo-600">{report.totalPossible} درجة</span>
                    </p>
                </div>
            </div>

            {/* ── Stats Cards ── */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard
                    label="إجمالي الطلاب"
                    value={report.totalStudents}
                    icon={<Users size={20} />}
                    color="indigo"
                />
                <StatCard
                    label="امتحنوا"
                    value={`${report.attempted} (${attemptRate}%)`}
                    icon={<CheckCircle size={20} />}
                    color="green"
                    sub={<ProgressBar value={attemptRate} color="green" />}
                />
                <StatCard
                    label="لم يمتحنوا"
                    value={report.notAttempted}
                    icon={<Clock size={20} />}
                    color="amber"
                    sub={
                        <ProgressBar
                            value={report.totalStudents > 0 ? Math.round(report.notAttempted / report.totalStudents * 100) : 0}
                            color="amber"
                        />
                    }
                />
                <StatCard
                    label="متوسط الدرجة"
                    value={`${avgScore}%`}
                    icon={<BarChart2 size={20} />}
                    color={avgScore >= 50 ? 'green' : 'red'}
                    sub={<span className="text-xs text-slate-400">نسبة النجاح: {passRate}%</span>}
                />
            </div>

            {/* ── Filters & Search ── */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-4 flex flex-wrap gap-3 items-center">
                <div className="relative flex-1 min-w-48">
                    <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="ابحث عن طالب..."
                        className="w-full pr-9 pl-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                </div>
                <div className="flex gap-2 flex-wrap">
                    {([
                        { key: 'all', label: 'الكل', count: report.totalStudents },
                        { key: 'attempted', label: 'امتحنوا', count: report.attempted },
                        { key: 'not_attempted', label: 'لم يمتحنوا', count: report.notAttempted },
                        { key: 'passed', label: 'ناجحون', count: (report.students as any[]).filter((r: any) => r.passed).length },
                        { key: 'failed', label: 'راسبون', count: (report.students as any[]).filter((r: any) => r.attempted && !r.passed).length },
                    ] as { key: Filter; label: string; count: number }[]).map(f => (
                        <button
                            key={f.key}
                            onClick={() => setFilter(f.key)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${filter === f.key
                                ? 'bg-indigo-600 text-white shadow'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700'
                                }`}
                        >
                            {f.label}
                            <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${filter === f.key ? 'bg-white/20' : 'bg-slate-200 dark:bg-slate-700'}`}>
                                {f.count}
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            {/* ── Table ── */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="overflow-x-auto pb-4">
                    <table className="w-full min-w-[800px] text-sm text-right">
                        <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold text-xs uppercase tracking-wide">
                            <tr>
                                <th className="px-5 py-4">#</th>
                                <th className="px-5 py-4">اسم الطالب</th>
                                <th className="px-5 py-4">الصف الدراسي</th>
                                <th className="px-5 py-4">الحالة</th>
                                <th className="px-5 py-4">الدرجة</th>
                                <th className="px-5 py-4">النسبة</th>
                                <th className="px-5 py-4">المحاولات</th>
                                <th className="px-5 py-4">آخر محاولة</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                            {filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-5 py-12 text-center text-slate-400">
                                        لا توجد نتائج مطابقة
                                    </td>
                                </tr>
                            ) : filtered.map((row: any, i: number) => (
                                <tr key={row.student.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                                    <td className="px-5 py-4 text-slate-400 font-medium">{i + 1}</td>
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-sm shrink-0 ${row.attempted
                                                ? row.passed
                                                    ? 'bg-green-100 dark:bg-green-900/30 text-green-700'
                                                    : 'bg-red-100 dark:bg-red-900/30 text-red-600'
                                                : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                                                }`}>
                                                {row.student.name?.[0]?.toUpperCase() || '?'}
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-800 dark:text-white">{row.student.name || '—'}</p>
                                                {row.student.phone && (
                                                    <p className="text-xs text-slate-400">{row.student.phone}</p>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-5 py-4">
                                        <span className="text-xs font-medium text-slate-500 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
                                            {GRADE_LABELS[row.student.gradeLevel] || row.student.gradeLevel || '—'}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4">
                                        {row.attempted ? (
                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${row.passed
                                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30'
                                                : 'bg-red-100 text-red-600 dark:bg-red-900/30'
                                                }`}>
                                                {row.passed
                                                    ? <><CheckCircle size={12} /> ناجح</>
                                                    : <><XCircle size={12} /> راسب</>
                                                }
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-600 dark:bg-amber-900/20">
                                                <Clock size={12} /> لم يمتحن
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-5 py-4">
                                        {row.attempted ? (
                                            <span className="font-black text-slate-800 dark:text-white">
                                                {row.score} <span className="text-slate-400 font-normal">/ {row.totalScore}</span>
                                            </span>
                                        ) : (
                                            <span className="text-slate-300 dark:text-slate-600">—</span>
                                        )}
                                    </td>
                                    <td className="px-5 py-4">
                                        {row.attempted ? (
                                            <div className="flex items-center gap-2">
                                                <div className="h-1.5 w-16 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                                    <div
                                                        className={`h-full rounded-full ${row.percentage >= 50 ? 'bg-green-500' : 'bg-red-400'}`}
                                                        style={{ width: `${row.percentage}%` }}
                                                    />
                                                </div>
                                                <span className={`text-xs font-black ${row.percentage >= 50 ? 'text-green-600' : 'text-red-500'}`}>
                                                    {row.percentage}%
                                                </span>
                                            </div>
                                        ) : (
                                            <span className="text-slate-300 dark:text-slate-600">—</span>
                                        )}
                                    </td>
                                    <td className="px-5 py-4">
                                        {row.attempted ? (
                                            <span className="text-xs font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg">
                                                {row.attemptsCount} محاولة
                                            </span>
                                        ) : (
                                            <span className="text-slate-300 dark:text-slate-600">—</span>
                                        )}
                                    </td>
                                    <td className="px-5 py-4 text-slate-400 text-xs">
                                        {row.lastAttempt
                                            ? new Date(row.lastAttempt).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short', year: 'numeric' })
                                            : '—'
                                        }
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Footer Summary */}
                <div className="px-5 py-3 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                    <span>يعرض {filtered.length} من {report.totalStudents} طالب</span>
                    <span>
                        ناجحون: <span className="font-bold text-green-600">{(report.students as any[]).filter((r: any) => r.passed).length}</span>
                        {' · '}
                        راسبون: <span className="font-bold text-red-500">{(report.students as any[]).filter((r: any) => r.attempted && !r.passed).length}</span>
                    </span>
                </div>
            </div>
        </div>
    );
}

// ── Sub-components ─────────────────────────────────────────
function StatCard({ label, value, icon, color, sub }: {
    label: string; value: string | number; icon: React.ReactNode;
    color: 'indigo' | 'green' | 'amber' | 'red'; sub?: React.ReactNode;
}) {
    const colors = {
        indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-900/20 dark:text-indigo-400',
        green: 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400',
        amber: 'bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400',
        red: 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400',
    };
    return (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-5 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${colors[color]}`}>
                    {icon}
                </div>
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{label}</span>
            </div>
            <p className="text-2xl font-black text-slate-800 dark:text-white mb-1">{value}</p>
            {sub && <div className="mt-1">{sub}</div>}
        </div>
    );
}

function ProgressBar({ value, color }: { value: number; color: 'green' | 'amber' | 'red' }) {
    const colors = { green: 'bg-green-500', amber: 'bg-amber-400', red: 'bg-red-400' };
    return (
        <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mt-1">
            <div className={`h-full rounded-full transition-all ${colors[color]}`} style={{ width: `${Math.min(value, 100)}%` }} />
        </div>
    );
}
