'use client';

import { useState, useEffect } from 'react';
import { fetchAPI, getFileUrl } from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckSquare, Search, Filter, Loader2, X, CheckCircle, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';

export default function HomeworkDashboard() {
    const [submissions, setSubmissions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [selectedSub, setSelectedSub] = useState<any>(null);
    const [feedback, setFeedback] = useState('');
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        loadSubmissions();
    }, []);

    const loadSubmissions = async () => {
        try {
            const data = await fetchAPI('/homework/teacher');
            setSubmissions(data);
        } catch (error) {
            console.error('Failed to load submissions', error);
            toast.error('فشل تحميل تسليمات الواجب');
        } finally {
            setLoading(false);
        }
    };

    const handleReview = async (status: string) => {
        if (!selectedSub) return;
        setUpdating(true);
        try {
            await fetchAPI(`/homework/${selectedSub.id}/review`, {
                method: 'PATCH',
                body: JSON.stringify({ status, feedback })
            });
            toast.success('تم تقييم الواجب بنجاح');
            setSelectedSub(null);
            setFeedback('');
            loadSubmissions();
        } catch (error) {
            toast.error('حدث خطأ أثناء التقييم');
        } finally {
            setUpdating(false);
        }
    };

    const filtered = submissions.filter(s => 
        s.user.name.toLowerCase().includes(search.toLowerCase()) || 
        s.lesson.title.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6" dir="rtl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white">إجابات الواجبات</h1>
                    <p className="text-slate-500 mt-1">راجع إجابات طلابك وقم بتقييمها</p>
                </div>
                <div className="relative w-full md:w-64">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="ابحث باسم الطالب أو الدرس..."
                        className="w-full pl-4 pr-10 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-shadow"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center py-20"><Loader2 className="animate-spin text-blue-600" size={32} /></div>
            ) : filtered.length === 0 ? (
                <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
                    <CheckSquare size={48} className="mx-auto text-slate-300 mb-4" />
                    <p className="text-slate-500">لا توجد تسليمات متاحة حالياً.</p>
                </div>
            ) : (
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto pb-4">
                        <table className="w-full min-w-[800px] text-right">
                            <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                                <tr>
                                    <th className="p-4 font-bold text-slate-600 dark:text-slate-300">الطالب</th>
                                    <th className="p-4 font-bold text-slate-600 dark:text-slate-300">الكورس / الدرس</th>
                                    <th className="p-4 font-bold text-slate-600 dark:text-slate-300">تاريخ التسليم</th>
                                    <th className="p-4 font-bold text-slate-600 dark:text-slate-300">الحالة</th>
                                    <th className="p-4 font-bold text-slate-600 dark:text-slate-300">الإجراء</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((sub) => (
                                    <tr key={sub.id} className="border-b border-slate-100 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                        <td className="p-4">
                                            <div className="font-bold text-slate-800 dark:text-white">{sub.user.name}</div>
                                            <div className="text-xs text-slate-500">{sub.user.phone}</div>
                                        </td>
                                        <td className="p-4">
                                            <div className="font-medium">{sub.lesson.title}</div>
                                            <div className="text-xs text-slate-500">{sub.lesson.course.title}</div>
                                        </td>
                                        <td className="p-4 text-sm text-slate-500" dir="ltr">
                                            {new Date(sub.createdAt).toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${sub.status === 'PENDING' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                                                {sub.status === 'PENDING' ? 'قيد المراجعة' : 'تم التقييم'}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <button
                                                onClick={() => { setSelectedSub(sub); setFeedback(sub.feedback || ''); }}
                                                className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg text-sm font-medium transition-colors"
                                            >
                                                مراجعة الإجابة
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Review Modal */}
            <AnimatePresence>
                {selectedSub && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-xl overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col"
                        >
                            <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
                                <h3 className="text-lg font-bold">تقييم واجب الطالب</h3>
                                <button onClick={() => setSelectedSub(null)} className="text-slate-400 hover:text-slate-600">
                                    <X size={20} />
                                </button>
                            </div>
                            
                            <div className="p-6 space-y-6">
                                <div className="flex justify-between items-start bg-slate-50 dark:bg-slate-800 p-4 rounded-xl">
                                    <div>
                                        <p className="font-bold text-lg">{selectedSub.user.name}</p>
                                        <p className="text-sm text-slate-500">{selectedSub.lesson.title}</p>
                                    </div>
                                    <div className="flex gap-2 flex-wrap">
                                        {(() => {
                                            let urls: string[] = [];
                                            try {
                                                urls = JSON.parse(selectedSub.fileUrl);
                                                if (!Array.isArray(urls)) urls = [selectedSub.fileUrl];
                                            } catch {
                                                urls = [selectedSub.fileUrl];
                                            }
                                            return urls.map((u, i) => (
                                                <a 
                                                    key={i}
                                                    href={getFileUrl(u)} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer"
                                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold shadow-md hover:bg-blue-700 whitespace-nowrap"
                                                >
                                                    {urls.length > 1 ? `المرفق ${i + 1}` : 'فتح ملف الإجابة'}
                                                </a>
                                            ));
                                        })()}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold mb-2">إضافة تعليق / تقييم (يظهر للطالب)</label>
                                    <textarea
                                        value={feedback}
                                        onChange={(e) => setFeedback(e.target.value)}
                                        placeholder="مثال: ممتاز جداً، لكن ركز على السؤال الثاني..."
                                        rows={4}
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                                    />
                                </div>
                            </div>

                            <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex justify-end gap-3">
                                <button
                                    onClick={() => handleReview('PENDING')}
                                    disabled={updating}
                                    className="px-5 py-2.5 text-slate-600 hover:bg-slate-200 rounded-xl font-medium transition-colors"
                                >
                                    إرجاع للمراجعة
                                </button>
                                <button
                                    onClick={() => handleReview('REVIEWED')}
                                    disabled={updating}
                                    className="px-5 py-2.5 bg-green-600 text-white rounded-xl hover:bg-green-700 font-medium shadow-lg shadow-green-600/20 flex items-center gap-2"
                                >
                                    {updating ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle size={18} />}
                                    اعتماد التقييم
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
