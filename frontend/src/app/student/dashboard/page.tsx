'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
    PlayCircle,
    Star,
    LayoutGrid,
    Loader2,
    Wallet,
    Zap,
    AlertCircle,
    CheckCircle,
    X,
    Sparkles,
    BookOpen,
    Radio,
    ClipboardCheck,
    GraduationCap,
    ArrowUpRight,
    TrendingUp,
    Send
} from 'lucide-react';
import { fetchAPI } from '../../../lib/api';
import { useWorkspace } from '../../../lib/workspace-context';
import { useTheme } from '../../../lib/useTheme';
import { motion, AnimatePresence } from 'framer-motion';

export default function StudentDashboard() {
    const { activeTenant, user } = useWorkspace();
    const { colors, accentColor, teacherName, teacherLogo, subject } = useTheme();

    const [enrollments, setEnrollments] = useState<any[]>([]);
    const [availableCourses, setAvailableCourses] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [walletBalance, setWalletBalance] = useState(0);

    // Purchase Modal State
    const [selectedCourse, setSelectedCourse] = useState<any>(null);
    const [showModal, setShowModal] = useState(false);
    const [modalType, setModalType] = useState<'pay' | 'insufficient' | 'free' | 'success' | 'error'>('pay');
    const [modalError, setModalError] = useState('');
    const [enrollLoading, setEnrollLoading] = useState(false);

    const loadDashboardData = useCallback(async (tenantId?: string | null) => {
        setLoading(true);
        try {
            const currentTenantId = tenantId || activeTenant?.id;

            // 1. Load Enrollments & Filter strictly by active teacher / tenant
            let allEnrollments: any[] = [];
            try {
                const enrollmentsData = await fetchAPI('/enrollments/my');
                allEnrollments = Array.isArray(enrollmentsData) ? enrollmentsData : [];
            } catch (err: any) {
                console.warn('[Dashboard] Could not fetch enrollments:', err.message);
            }

            const tenantEnrollments = allEnrollments.filter((e: any) => {
                if (!currentTenantId) return true;
                const cTenantId = e.course?.tenantId || e.course?.tenant?.id;
                return cTenantId === currentTenantId;
            });
            setEnrollments(tenantEnrollments);

            // 2. Load Wallet Balance
            try {
                const walletData = await fetchAPI('/wallet/balance');
                setWalletBalance(parseFloat(String(walletData?.balance ?? 0)) || 0);
            } catch (e) {
                // Ignore wallet errors for unauthenticated or new users
            }

            // 3. Load Courses for this active Tenant / Teacher
            let coursesData = [];
            try {
                if (currentTenantId) {
                    coursesData = await fetchAPI(`/courses?tenantId=${currentTenantId}`);
                } else {
                    coursesData = await fetchAPI('/courses');
                }
            } catch (err: any) {
                console.warn('[Dashboard] Could not fetch courses:', err.message);
            }

            const enrolledIds = allEnrollments.map((e: any) => e.courseId);
            const notEnrolled = (Array.isArray(coursesData) ? coursesData : []).filter((c: any) => !enrolledIds.includes(c.id));
            setAvailableCourses(notEnrolled);
        } catch (error) {
            console.error("Failed to load dashboard data", error);
        } finally {
            setLoading(false);
        }
    }, [activeTenant?.id]);

    useEffect(() => {
        loadDashboardData();

        // Listen to workspaceChanged event
        const handleWorkspaceChanged = (e: any) => {
            const newTenantId = e.detail?.tenantId;
            loadDashboardData(newTenantId);
        };

        window.addEventListener('workspaceChanged', handleWorkspaceChanged);
        return () => window.removeEventListener('workspaceChanged', handleWorkspaceChanged);
    }, [loadDashboardData]);

    const handleEnrollClick = (course: any) => {
        const coursePrice = parseFloat(String(course.price ?? 0));
        setSelectedCourse(course);
        if (coursePrice <= 0) {
            setModalType('free');
        } else if (walletBalance >= coursePrice) {
            setModalType('pay');
        } else {
            setModalType('insufficient');
        }
        setShowModal(true);
    };

    const handleConfirmEnroll = async () => {
        if (!selectedCourse) return;
        setEnrollLoading(true);
        try {
            const coursePrice = parseFloat(String(selectedCourse.price ?? 0));
            if (coursePrice > 0) {
                await fetchAPI('/wallet/pay', {
                    method: 'POST',
                    body: JSON.stringify({ courseId: selectedCourse.id })
                });
                setWalletBalance(prev => prev - coursePrice);
            } else {
                await fetchAPI('/enrollments', {
                    method: 'POST',
                    body: JSON.stringify({ courseId: selectedCourse.id })
                });
            }

            setEnrollments(prev => [...prev, { course: selectedCourse, progress: 0 }]);
            setAvailableCourses(prev => prev.filter(c => c.id !== selectedCourse.id));

            setModalType('success');
            setTimeout(() => {
                setShowModal(false);
                setSelectedCourse(null);
            }, 2000);
        } catch (error: any) {
            setModalError(error.message || 'حدث خطأ أثناء التسجيل');
            setModalType('error');
        } finally {
            setEnrollLoading(false);
        }
    };

    return (
        <div className="space-y-6 md:space-y-8 animate-fadeIn max-w-7xl mx-auto">
            {/* Top Dashboard Header & Greeting (Teal Theme) */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
                <div>
                    <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">
                        أهلاً بك، {user?.name || 'يا بطل'} 👋
                    </h1>
                    <p className="text-xs md:text-sm text-slate-500 font-medium mt-1">
                        أنت الآن تتصفح مساحة <span className="font-bold text-slate-700">{teacherName}</span> لمادة <span className="text-teal-700 font-bold">{subject}</span>
                    </p>
                </div>

                <Link
                    href="/student/wallet"
                    className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-teal-300 hover:bg-teal-50/40 transition group self-start sm:self-auto"
                >
                    <div className="p-2 rounded-xl bg-teal-50 text-teal-700 group-hover:scale-105 transition">
                        <Wallet className="w-4 h-4" />
                    </div>
                    <div className="text-right">
                        <span className="text-[10px] text-slate-400 block font-medium">الرصيد المتاح</span>
                        <span className="text-sm font-extrabold text-slate-800">
                            {walletBalance.toFixed(2)} ج.م
                        </span>
                    </div>
                </Link>
            </div>

            {/* Telegram Channel Announcement Banner */}
            <a
                href="https://t.me/elshateracademy"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-teal-50 to-emerald-50/50 border border-teal-100 hover:border-teal-300 transition shadow-sm group"
            >
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-teal-700 text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition">
                        <Send className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-slate-800">قناة التليجرام الرسمية لأكاديمية الشاطر</h3>
                        <p className="text-xs text-slate-500 mt-0.5">انضم لمتابعة أحدث الحصص والمذكرات والتنبيهات المباشرة</p>
                    </div>
                </div>
                <div className="hidden sm:flex items-center gap-1 text-xs font-bold text-teal-700 group-hover:text-teal-800">
                    <span>انضمام</span>
                    <ArrowUpRight className="w-4 h-4" />
                </div>
            </a>

            {/* My Courses Section */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-teal-700" />
                        <h2 className="text-lg font-bold text-slate-800">دوراتي المشترك بها</h2>
                    </div>
                    <Link
                        href="/student/my-courses"
                        className="text-xs font-semibold text-teal-700 hover:text-teal-800 flex items-center gap-1"
                    >
                        <span>عرض الكل</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[1, 2, 3].map((n) => (
                            <div key={n} className="h-48 rounded-2xl bg-white border border-slate-100 shadow-sm animate-pulse" />
                        ))}
                    </div>
                ) : enrollments.length === 0 ? (
                    <div className="p-8 rounded-2xl bg-white border border-slate-200/80 shadow-sm text-center">
                        <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                        <h4 className="text-sm font-bold text-slate-700">لم تسجل في أي كورس بعد</h4>
                        <p className="text-xs text-slate-400 mt-1">تصفح الدورات المتاحة بالأسفل وابدأ التعلم الآن</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {enrollments.map((item: any) => (
                            <Link
                                key={item.id || item.course?.id}
                                href={`/learn/course/${item.course?.id || item.courseId}`}
                                className="group p-3 rounded-2xl bg-white border border-slate-200/80 hover:border-teal-400 hover:shadow-lg transition-all duration-200 flex flex-col shadow-sm"
                            >
                                <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-slate-100 mb-3">
                                    <Image
                                        src={item.course?.thumbnail || '/ai-course-thumbnail.png'}
                                        alt={item.course?.title || 'Course'}
                                        fill
                                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <PlayCircle className="w-12 h-12 text-white drop-shadow-md" />
                                    </div>
                                </div>

                                <div className="flex-1 flex flex-col justify-between">
                                    <h3 className="font-bold text-sm text-slate-800 line-clamp-1 group-hover:text-teal-700 transition">
                                        {item.course?.title}
                                    </h3>
                                    <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                                        <span>التقدم: {item.progress || 0}%</span>
                                        <span className="text-teal-700 font-bold">متابعة الدرس</span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>

            {/* Available Courses Section */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-teal-700" />
                        <h2 className="text-lg font-bold text-slate-800">الدورات المتاحة لهذا المدرس</h2>
                    </div>
                    <Link
                        href="/student/available-courses"
                        className="text-xs font-semibold text-teal-700 hover:text-teal-800 flex items-center gap-1"
                    >
                        <span>جميع الكورسات</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[1, 2, 3].map((n) => (
                            <div key={n} className="h-56 rounded-2xl bg-white border border-slate-100 shadow-sm animate-pulse" />
                        ))}
                    </div>
                ) : availableCourses.length === 0 ? (
                    <div className="p-8 rounded-2xl bg-white border border-slate-200/80 shadow-sm text-center">
                        <GraduationCap className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                        <h4 className="text-sm font-bold text-slate-700">أنت مسجل في جميع كورسات هذا المدرس! 🎉</h4>
                        <p className="text-xs text-slate-400 mt-1">تابع تقدمك في قائمة دوراتي بالأعلى</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {availableCourses.map((course: any) => (
                            <div
                                key={course.id}
                                className="group p-3.5 rounded-2xl bg-white border border-slate-200/80 hover:border-teal-300 hover:shadow-lg transition-all flex flex-col shadow-sm justify-between"
                            >
                                <div>
                                    <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-slate-100 mb-3">
                                        <Image
                                            src={course.thumbnail || '/ai-course-thumbnail.png'}
                                            alt={course.title}
                                            fill
                                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                    </div>
                                    <div className="flex items-center justify-between text-xs mb-1.5">
                                        <span className="font-black text-teal-700 text-sm">
                                            {course.price > 0 ? `${course.price} ج.م` : 'مجاني'}
                                        </span>
                                        <span className="text-slate-500 bg-slate-100 px-2 py-0.5 rounded text-[11px] font-medium">{course.gradeLevel || 'عام'}</span>
                                    </div>
                                    <h3 className="font-bold text-sm text-slate-800 line-clamp-2 leading-snug">
                                        {course.title}
                                    </h3>
                                </div>

                                <button
                                    onClick={() => handleEnrollClick(course)}
                                    className="mt-4 w-full py-2.5 px-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition shadow-sm"
                                >
                                    <span>الاشتراك في الدورة</span>
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Enrollment / Purchase Modal */}
            <AnimatePresence>
                {showModal && selectedCourse && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm"
                            onClick={() => !enrollLoading && setShowModal(false)}
                        />

                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            className="relative w-full max-w-md bg-white border border-slate-200 rounded-3xl shadow-2xl p-6 overflow-hidden z-10"
                        >
                            <div className="text-center mb-6">
                                <div className="w-12 h-12 rounded-2xl bg-teal-50 border border-teal-100 text-teal-700 flex items-center justify-center mx-auto mb-3">
                                    <BookOpen className="w-6 h-6" />
                                </div>
                                <h3 className="text-lg font-bold text-slate-800">تأكيد الاشتراك</h3>
                                <p className="text-xs text-slate-500 mt-1">{selectedCourse.title}</p>
                            </div>

                            {modalType === 'pay' && (
                                <div className="space-y-4">
                                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                                        <div className="flex justify-between text-slate-600">
                                            <span>سعر الدورة:</span>
                                            <span className="font-bold text-slate-800">{selectedCourse.price} ج.م</span>
                                        </div>
                                        <div className="flex justify-between text-slate-600">
                                            <span>رصيدك في المحفظة:</span>
                                            <span className="font-bold text-teal-700">{walletBalance.toFixed(2)} ج.م</span>
                                        </div>
                                    </div>
                                    <button
                                        onClick={handleConfirmEnroll}
                                        disabled={enrollLoading}
                                        className="w-full py-3 bg-teal-700 hover:bg-teal-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition shadow-sm"
                                    >
                                        {enrollLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'خصم من المحفظة والبدء فوراً'}
                                    </button>
                                </div>
                            )}

                            {modalType === 'insufficient' && (
                                <div className="space-y-4 text-center">
                                    <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                                        رصيد المحفظة الحالي ({walletBalance.toFixed(2)} ج.م) لا يكفي لشراء الدورة ({selectedCourse.price} ج.م).
                                    </div>
                                    <Link
                                        href="/student/wallet"
                                        className="block w-full py-3 bg-teal-700 hover:bg-teal-800 text-white rounded-xl font-bold text-xs text-center transition shadow-sm"
                                    >
                                        شحن المحفظة الآن
                                    </Link>
                                </div>
                            )}

                            {modalType === 'free' && (
                                <button
                                    onClick={handleConfirmEnroll}
                                    disabled={enrollLoading}
                                    className="w-full py-3 bg-teal-700 hover:bg-teal-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition shadow-sm"
                                >
                                    {enrollLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'تسجيل مجاني وبدء المشاهدة'}
                                </button>
                            )}

                            {modalType === 'success' && (
                                <div className="text-center py-4">
                                    <CheckCircle className="w-12 h-12 text-teal-600 mx-auto mb-2" />
                                    <h4 className="font-bold text-slate-800 text-sm">تم الاشتراك بنجاح!</h4>
                                </div>
                            )}

                            {modalType === 'error' && (
                                <div className="text-center py-4 text-red-500 text-xs font-semibold">
                                    {modalError}
                                </div>
                            )}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
