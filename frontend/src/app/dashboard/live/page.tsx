'use client';

import { useState, useEffect } from 'react';
import { Video, Plus, Calendar, Clock, Trash2, Tag, Play } from 'lucide-react';
import Link from 'next/link';
import { fetchAPI } from '@/lib/api';

// Types for Live Session
interface LiveSession {
    id: string;
    title: string;
    description: string;
    scheduledAt: string;
    course?: { title: string } | null;
    teacher: { name: string };
    status: 'SCHEDULED' | 'LIVE' | 'ENDED';
}

interface Course {
    id: string;
    title: string;
}

export default function LiveSessionsPage() {
    const [sessions, setSessions] = useState<LiveSession[]>([]);
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newSession, setNewSession] = useState({ title: '', description: '', courseId: '', scheduledAt: '' });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const fetchSessions = async () => {
        try {
            const data = await fetchAPI('/live-sessions');
            setSessions(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchCourses = async () => {
        try {
            const data = await fetchAPI('/courses/teacher');
            setCourses(data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchSessions();
        fetchCourses();
    }, []);

    const handleAddSession = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');

        try {
            await fetchAPI('/live-sessions', {
                method: 'POST',
                body: JSON.stringify(newSession)
            });

            await fetchSessions();
            setShowAddModal(false);
            setNewSession({ title: '', description: '', courseId: '', scheduledAt: '' });
        } catch (err: any) {
            setError(err.message || 'Error creating session');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="container mx-auto p-4 md:p-8 max-w-[1600px] font-sans" dir="rtl">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-8 mt-2">
                <div className="flex flex-col">
                    <h2 className="text-[22px] font-extrabold text-slate-800 mb-1 border-r-4 border-teal-600 pr-3 flex items-center gap-2">
                        البث المباشر <Video size={20} className="text-teal-600" />
                    </h2>
                    <p className="text-slate-500 text-sm font-medium pr-4 mt-2">
                        قم بجدولة حصص تفاعلية مباشرة للتواصل مع طلابك.
                    </p>
                </div>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-md shrink-0 whitespace-nowrap"
                >
                    <Plus className="w-5 h-5" />
                    جدولة بث جديد
                </button>
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <div className="w-10 h-10 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin"></div>
                </div>
            ) : sessions.length === 0 ? (
                <div className="bg-white rounded-[1.5rem] border border-slate-200 shadow-sm p-16 flex flex-col items-center justify-center text-center mt-8">
                    <div className="bg-teal-50 p-6 rounded-full mb-6">
                        <Video className="w-12 h-12 text-teal-600" />
                    </div>
                    <h3 className="text-2xl font-bold text-slate-800 mb-3">لا توجد جلسات مجدولة</h3>
                    <p className="text-slate-500 font-medium max-w-sm mb-8">
                        يمكنك جدولة بث مباشر للتفاعل مع الطلاب من خلال الضغط على زر الإضافة
                    </p>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3.5 rounded-xl font-bold flex items-center gap-2 transition-all shadow-md"
                    >
                        <Plus className="w-5 h-5" />
                        إنشاء جلسة بث
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {sessions.map((session) => (
                        <div key={session.id} className="bg-white rounded-[1.25rem] border border-slate-200 shadow-sm p-6 flex flex-col hover:-translate-y-1 hover:border-teal-300 transition-all duration-300 group">
                            <div className="flex justify-between items-start mb-5">
                                <span className={`px-3 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 ${session.status === 'LIVE' ? 'bg-red-50 border border-red-100 text-red-600' : session.status === 'ENDED' ? 'bg-slate-50 border border-slate-200 text-slate-600' : 'bg-teal-50 border border-teal-100 text-teal-700'}`}>
                                    {session.status === 'LIVE' && <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse relative"><span className="absolute inset-0 rounded-full bg-red-600 animate-ping opacity-75"></span></span>}
                                    {session.status === 'LIVE' ? 'بث مباشر الآن' : session.status === 'ENDED' ? 'منتهي' : 'مجدول'}
                                </span>
                            </div>
                            <h3 className="font-extrabold text-[18px] text-slate-800 mb-2 leading-snug min-h-[3rem]">{session.title}</h3>
                            {session.description && <p className="text-sm font-medium text-slate-500 mb-4 line-clamp-2 h-10">{session.description}</p>}

                            <div className="space-y-3 mt-auto text-sm font-medium text-slate-600 bg-slate-50 p-4 rounded-xl border border-slate-100">
                                <div className="flex items-center gap-2.5">
                                    <Tag className="w-4 h-4 text-teal-600" />
                                    <span className="truncate">{session.course?.title ? `الدورة: ${session.course.title}` : 'جلسة عامة'}</span>
                                </div>
                                <div className="flex items-center gap-2.5">
                                    <Calendar className="w-4 h-4 text-teal-600" />
                                    <span>{new Date(session.scheduledAt).toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                                </div>
                                <div className="flex items-center gap-2.5">
                                    <Clock className="w-4 h-4 text-teal-600" />
                                    <span dir="ltr">{new Date(session.scheduledAt).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</span>
                                </div>
                            </div>

                            <div className="mt-5 pt-5 border-t border-slate-100 flex gap-2">
                                <Link href={`/dashboard/live/${session.id}`} className="flex-1 bg-teal-50 hover:bg-teal-100 border border-teal-100 text-teal-700 font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors">
                                    <Play className="w-4 h-4" />
                                    الدخول لاستوديو البث
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Add Session Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-[1.5rem] w-full max-w-lg shadow-2xl p-8 border border-slate-200 animate-in fade-in zoom-in-95 duration-200" dir="rtl">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 rounded-xl bg-teal-50 flex items-center justify-center border border-teal-100">
                                <Video className="w-6 h-6 text-teal-600" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">جدولة جلسة بث مباشر جديدة</h2>
                                <p className="text-sm font-medium text-slate-500">أدخل تفاصيل البث المباشر الخاص بك</p>
                            </div>
                        </div>

                        {error && (
                            <div className="p-4 bg-red-50 text-red-600 font-medium text-sm rounded-xl mb-6 border border-red-100">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleAddSession} className="space-y-5">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">
                                    عنوان الجلسة
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={newSession.title}
                                    onChange={e => setNewSession({ ...newSession, title: e.target.value })}
                                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all focus:bg-white font-medium"
                                    placeholder="مثال: مراجعة نهائية - الفصل الأول"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">
                                    الدورة المرتبطة <span className="text-slate-400 font-normal">(اختياري)</span>
                                </label>
                                <select
                                    value={newSession.courseId}
                                    onChange={e => setNewSession({ ...newSession, courseId: e.target.value })}
                                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all focus:bg-white font-medium"
                                >
                                    <option value="">-- بدون دورة (جلسة عامة) --</option>
                                    {courses.map(course => (
                                        <option key={course.id} value={course.id}>{course.title}</option>
                                    ))}
                                </select>
                                <p className="text-xs text-slate-400 mt-1">إذا لم تختر دورة، ستكون الجلسة متاحة لجميع طلابك</p>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">
                                    موعد الجلسة
                                </label>
                                <input
                                    type="datetime-local"
                                    required
                                    value={newSession.scheduledAt}
                                    onChange={e => setNewSession({ ...newSession, scheduledAt: e.target.value })}
                                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all focus:bg-white font-medium"
                                    dir="ltr"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">
                                    وصف الجلسة (اختياري)
                                </label>
                                <textarea
                                    value={newSession.description}
                                    onChange={e => setNewSession({ ...newSession, description: e.target.value })}
                                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all focus:bg-white font-medium resize-none"
                                    rows={3}
                                    placeholder="اكتب بعض التفاصيل الإضافية التي سيراها الطلاب..."
                                />
                            </div>

                            <div className="flex gap-3 pt-6 mt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="flex-1 px-4 py-3.5 text-slate-600 bg-slate-100 hover:bg-slate-200 border border-slate-200 font-bold rounded-xl transition-colors"
                                >
                                    إلغاء
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="flex-[2] flex justify-center items-center px-4 py-3.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {submitting ? 'جاري الحفظ...' : 'حفظ وجدولة البث'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
