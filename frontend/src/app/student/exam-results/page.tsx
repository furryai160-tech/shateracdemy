'use client';
import { useState, useEffect } from 'react';
import { CheckSquare, Loader2 } from 'lucide-react';
import { fetchAPI } from '../../../lib/api';

export default function ExamResultsPage() {
    const [results, setResults] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Attempt to load proper quiz results if available in backend
        fetchAPI('/quiz/my-results')
            .then(data => {
                setResults(Array.isArray(data) ? data : []);
                setLoading(false);
            })
            .catch(() => {
                setLoading(false); // endpoint might not exist globally yet
            });
    }, []);

    if (loading) return <div className="p-12 flex justify-center items-center h-full"><Loader2 className="animate-spin text-teal-600 w-10 h-10" /></div>;

    return (
        <div className="container mx-auto p-4 md:p-8 max-w-6xl" dir="rtl">
            <div className="flex justify-between items-center mb-8 border-b border-slate-200 pb-5">
                <h1 className="text-2xl font-extrabold text-slate-800">نتائج الامتحانات الأساسية</h1>
            </div>
            
            {results.length > 0 ? (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <table className="w-full text-sm text-right text-slate-600">
                        <thead className="bg-slate-50/50 text-slate-500 font-bold border-b border-slate-100">
                            <tr>
                                <th className="px-6 py-4">الامتحان</th>
                                <th className="px-6 py-4">الدرجة</th>
                                <th className="px-6 py-4 text-left">التاريخ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {results.map((item: any, i: number) => (
                                <tr key={i} className="border-b border-slate-50">
                                    <td className="px-6 py-4 font-bold text-slate-800">{item.quiz?.title || "امتحان كورس"}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${item.passed ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                                            {item.score}%
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-left text-slate-400">
                                        {new Date(item.createdAt).toLocaleDateString('ar-EG')}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="bg-white rounded-3xl p-12 text-center flex flex-col items-center justify-center border border-slate-100 shadow-sm mt-8 py-20">
                    <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-5 shadow-inner">
                        <CheckSquare size={42} strokeWidth={1.5} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-700 mb-3 tracking-snug">لا توجد سجلات للامتحانات</h2>
                    <p className="text-slate-500 font-medium max-w-md leading-relaxed">سجل امتحاناتك المكتملة وشاملة التقييمات النهائية سيظهر في هذه القائمة متى قمت بحل أي اختبار.</p>
                </div>
            )}
        </div>
    );
}
