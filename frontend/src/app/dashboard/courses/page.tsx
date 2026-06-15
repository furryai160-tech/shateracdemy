'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Video, BookOpen, Loader2, BarChart3, Edit, Trash2, AlertTriangle, X } from 'lucide-react';
import Link from 'next/link';
import { fetchAPI } from '../../../lib/api';

// ─── Delete Confirmation Modal ─────────────────────────────────────────────────
function DeleteModal({
    course,
    onConfirm,
    onCancel,
    isDeleting,
}: {
    course: any;
    onConfirm: () => void;
    onCancel: () => void;
    isDeleting: boolean;
}) {
    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4"
                style={{ backgroundColor: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)' }}
                onClick={onCancel}
            >
                <motion.div
                    initial={{ opacity: 0, scale: 0.92, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.92, y: 20 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                    className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 relative"
                    dir="rtl"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Close Button */}
                    <button
                        onClick={onCancel}
                        disabled={isDeleting}
                        className="absolute top-4 left-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                    >
                        <X size={18} />
                    </button>

                    {/* Icon */}
                    <div className="flex flex-col items-center text-center mb-6">
                        <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mb-4">
                            <AlertTriangle size={32} className="text-red-500" />
                        </div>
                        <h3 className="text-xl font-extrabold text-slate-800 mb-2">حذف الكورس</h3>
                        <p className="text-slate-500 text-sm leading-relaxed">
                            هل أنت متأكد من حذف كورس{' '}
                            <span className="font-bold text-slate-700">«{course.title}»</span>؟
                            <br />
                            <span className="text-red-500 font-semibold">هذا الإجراء لا يمكن التراجع عنه.</span>
                        </p>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3">
                        <button
                            onClick={onCancel}
                            disabled={isDeleting}
                            className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-700 font-bold text-sm hover:bg-slate-50 transition-colors disabled:opacity-50"
                        >
                            إلغاء
                        </button>
                        <button
                            onClick={onConfirm}
                            disabled={isDeleting}
                            className="flex-1 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {isDeleting ? (
                                <>
                                    <Loader2 size={16} className="animate-spin" />
                                    جارٍ الحذف...
                                </>
                            ) : (
                                <>
                                    <Trash2 size={16} />
                                    نعم، احذف الكورس
                                </>
                            )}
                        </button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function CoursesPage() {
    const [courses, setCourses] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [courseToDelete, setCourseToDelete] = useState<any | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    useEffect(() => {
        loadCourses();
    }, []);

    async function loadCourses() {
        try {
            setIsLoading(true);
            const userStr = localStorage.getItem('user');
            const user = userStr ? JSON.parse(userStr) : null;
            const tenantId = user?.tenantId;

            const url = tenantId ? `/courses?tenantId=${tenantId}` : '/courses';
            const data = await fetchAPI(url);
            setCourses(data);
        } catch (error) {
            console.error('Failed to load courses', error);
        } finally {
            setIsLoading(false);
        }
    }

    async function handleDeleteConfirm() {
        if (!courseToDelete) return;
        setIsDeleting(true);
        setErrorMsg(null);
        try {
            await fetchAPI(`/courses/${courseToDelete.id}`, { method: 'DELETE' });
            // Remove from local state instantly
            setCourses((prev) => prev.filter((c) => c.id !== courseToDelete.id));
            setCourseToDelete(null);
        } catch (err: any) {
            setErrorMsg(err.message || 'حدث خطأ أثناء الحذف، حاول مرة أخرى.');
            setCourseToDelete(null);
        } finally {
            setIsDeleting(false);
        }
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <Loader2 className="w-10 h-10 animate-spin text-teal-600" />
            </div>
        );
    }

    return (
        <div className="container mx-auto p-4 md:p-8 max-w-[1600px] font-sans" dir="rtl">

            {/* Error Toast */}
            <AnimatePresence>
                {errorMsg && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-red-500 text-white px-6 py-3.5 rounded-2xl shadow-xl font-bold flex items-center gap-3"
                    >
                        <AlertTriangle size={18} />
                        {errorMsg}
                        <button
                            onClick={() => setErrorMsg(null)}
                            className="ml-2 opacity-80 hover:opacity-100"
                        >
                            <X size={16} />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-8 mt-2">
                <div className="flex flex-col">
                    <h2 className="text-[22px] font-extrabold text-slate-800 mb-1 border-r-4 border-teal-600 pr-3">
                        الدورات التدريبية
                    </h2>
                    <p className="text-slate-500 text-sm font-medium pr-4 mt-2">
                        إدارة المحتوى التعليمي والمناهج الدراسية الخاصة بك
                    </p>
                </div>
                <Link
                    href="/dashboard/courses/new"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-md shrink-0"
                >
                    <Plus size={20} />
                    <span>إضافة دورة جديدة</span>
                </Link>
            </div>

            {courses.length === 0 ? (
                <div className="bg-white rounded-[1.5rem] border border-slate-200 shadow-sm p-12 flex flex-col justify-center items-center text-center mt-12">
                    <div className="w-24 h-24 bg-teal-50 rounded-full flex items-center justify-center mb-6 text-teal-600">
                        <BookOpen size={40} />
                    </div>
                    <h3 className="text-2xl font-bold text-slate-800 mb-3">لا توجد دورات تدريبية بعد</h3>
                    <p className="text-slate-500 font-medium max-w-md mb-8">
                        ابدأ رحلتك التعليمية بإنشاء دورتك الأولى. يمكنك إضافة الدروس، الاختبارات، والمرفقات بكل سهولة.
                    </p>
                    <Link
                        href="/dashboard/courses/new"
                        className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3.5 rounded-xl font-bold flex items-center gap-2 transition-all shadow-md"
                    >
                        <Plus size={20} />
                        <span>أنشئ دورتك الأولى</span>
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {courses.map((course) => (
                        <motion.div
                            key={course.id}
                            layout
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="bg-white rounded-[1.25rem] overflow-hidden border border-slate-200 shadow-sm flex flex-col group hover:-translate-y-1 transition-all duration-300"
                        >
                            {/* Thumbnail */}
                            <div className="relative h-44 bg-slate-100 overflow-hidden">
                                {course.thumbnail ? (
                                    <img
                                        src={course.thumbnail}
                                        alt={course.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-400">
                                        <BookOpen size={40} />
                                    </div>
                                )}
                                <div className="absolute top-4 right-4 flex gap-2">
                                    <span className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white/95 text-slate-800 shadow-sm backdrop-blur-sm">
                                        {(course.students || 0)} طالب مٌسجل
                                    </span>
                                </div>
                                {/* Delete button overlay on hover */}
                                <button
                                    onClick={() => setCourseToDelete(course)}
                                    className="absolute top-4 left-4 p-2 rounded-lg bg-white/90 text-red-500 hover:bg-red-500 hover:text-white transition-all shadow-sm opacity-0 group-hover:opacity-100 duration-200"
                                    title="حذف الكورس"
                                    id={`delete-course-${course.id}`}
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>

                            {/* Content */}
                            <div className="p-5 flex flex-col flex-1">
                                <h3 className="text-lg font-bold text-slate-800 line-clamp-2 leading-snug mb-3 min-h-[3rem]">
                                    {course.title}
                                </h3>

                                <div className="flex items-center gap-3 text-slate-500 text-sm mb-5 pb-5 border-b border-slate-100">
                                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 rounded-lg">
                                        <Video size={16} className="text-teal-600" />
                                        <span className="font-medium">{(course.lessons || []).length} درس</span>
                                    </div>
                                </div>

                                <div className="flex gap-2 mt-auto">
                                    <Link href={`/dashboard/courses/${course.id}`} className="flex-1">
                                        <button className="w-full py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-bold text-sm hover:bg-teal-50 hover:border-teal-200 hover:text-teal-700 transition-colors flex justify-center items-center gap-2">
                                            <Edit size={16} />
                                            إدارة الكورس
                                        </button>
                                    </Link>
                                    <button
                                        onClick={() => setCourseToDelete(course)}
                                        className="px-4 py-2.5 rounded-xl bg-red-50 border border-red-100 text-red-500 font-bold text-sm hover:bg-red-100 hover:border-red-200 transition-colors"
                                        title="حذف الكورس"
                                        id={`delete-btn-${course.id}`}
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))}

                    {/* New Course Card Placeholder */}
                    <Link href="/dashboard/courses/new" className="h-full min-h-[360px]">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="h-full border-2 border-dashed border-slate-300 rounded-[1.25rem] flex flex-col items-center justify-center p-8 hover:border-teal-500 hover:bg-teal-50/50 cursor-pointer transition-all gap-4 group"
                        >
                            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center group-hover:scale-110 group-hover:bg-teal-100 transition-all duration-300">
                                <Plus size={32} className="text-slate-400 group-hover:text-teal-600" />
                            </div>
                            <div className="text-center">
                                <h3 className="font-bold text-lg mb-1 group-hover:text-teal-700 transition-colors text-slate-700">إنشاء دورة جديدة</h3>
                                <p className="text-slate-500 text-sm font-medium">ابدأ ببناء منهجك الدراسي الآن</p>
                            </div>
                        </motion.div>
                    </Link>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {courseToDelete && (
                <DeleteModal
                    course={courseToDelete}
                    onConfirm={handleDeleteConfirm}
                    onCancel={() => !isDeleting && setCourseToDelete(null)}
                    isDeleting={isDeleting}
                />
            )}
        </div>
    );
}
