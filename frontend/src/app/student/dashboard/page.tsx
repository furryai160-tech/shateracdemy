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
            // 1. Load Enrollments
            const enrollmentsData = await fetchAPI('/enrollments/my');
            setEnrollments(Array.isArray(enrollmentsData) ? enrollmentsData : []);

            // 2. Load Wallet Balance
            try {
                const walletData = await fetchAPI('/wallet/balance');
                setWalletBalance(parseFloat(String(walletData?.balance ?? 0)) || 0);
            } catch (e) {
                console.error("Failed to load wallet", e);
            }

            // 3. Load Courses for this active Tenant / Teacher
            const currentTenantId = tenantId || activeTenant?.id;
            let coursesData = [];
            if (currentTenantId) {
                coursesData = await fetchAPI(`/courses?tenantId=${currentTenantId}`);
            } else {
                coursesData = await fetchAPI('/courses');
            }

            const enrolledIds = (Array.isArray(enrollmentsData) ? enrollmentsData : []).map((e: any) => e.courseId);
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
            {/* Hero Welcome & Workspace Status Banner */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/70 to-slate-900 border border-white/10 p-6 md:p-8 shadow-2xl">
                {/* Background Ambient Glow */}
                <div
                    className="absolute top-0 right-0 w-80 h-80 rounded-full blur-3xl opacity-20 pointer-events-none"
                    style={{ backgroundColor: accentColor }}
                />

                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-2 max-w-2xl">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-xs font-semibold text-indigo-300">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>مساحة التعلم الذكية</span>
                        </div>
                        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
                            أهلاً بك، {user?.name || 'يا بطل'} 👋
                        </h1>
                        <p className="text-gray-300 text-xs md:text-sm leading-relaxed">
                            أنت الآن تتصفح مساحة <span className="font-bold text-white">{teacherName}</span> لمادة <span className="text-indigo-400 font-semibold">{subject}</span>.
                        </p>
                    </div>

                    {/* Quick Stats Widget */}
                    <div className="flex items-center gap-3">
                        {/* Wallet Card */}
                        <Link
                            href="/student/wallet"
                            className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 backdrop-blur-md transition group"
                        >
                            <div className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 group-hover:scale-110 transition">
                                <Wallet className="w-5 h-5" />
                            </div>
                            <div className="text-right">
                                <span className="text-[11px] text-gray-400 block font-medium">الرصيد المتاح</span>
                                <span className="text-sm font-extrabold text-white">
                                    {walletBalance.toFixed(2)} ج.م
                                </span>
                            </div>
                        </Link>

                        {/* Active Teacher Card */}
                        <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                            <div className="w-10 h-10 rounded-xl overflow-hidden bg-slate-800 border border-white/15 shrink-0 flex items-center justify-center">
                                {teacherLogo ? (
                                    <Image src={teacherLogo} alt={teacherName} width={40} height={40} className="object-cover w-full h-full" />
                                ) : (
                                    <GraduationCap className="w-5 h-5 text-indigo-400" />
                                )}
                            </div>
                            <div className="text-right hidden sm:block">
                                <span className="text-[10px] text-indigo-300 block font-medium">المدرس المختار</span>
                                <span className="text-xs font-bold text-white truncate max-w-[100px] block">
                                    {teacherName}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Telegram Channel Announcement Banner */}
            <a
                href="https://t.me/elshateracademy"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-blue-950/60 to-slate-900 border border-blue-500/30 hover:border-blue-400/60 transition shadow-lg group"
            >
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-600/30 border border-blue-400/40 text-blue-400 flex items-center justify-center shrink-0 group-hover:scale-110 transition">
                        <Send className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-white">قناة التليجرام الرسمية لأكاديمية الشاطر</h3>
                        <p className="text-xs text-blue-300/80 mt-0.5">انضم لمتابعة أحدث الحصص والمذكرات والتنبيهات المباشرة</p>
                    </div>
                </div>
                <div className="hidden sm:flex items-center gap-1 text-xs font-bold text-blue-400 group-hover:text-blue-300">
                    <span>انضمام</span>
                    <ArrowUpRight className="w-4 h-4" />
                </div>
            </a>

            {/* My Courses Section */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                        <h2 className="text-lg font-bold text-white">دوراتي المشترك بها</h2>
                    </div>
                    <Link
                        href="/student/my-courses"
                        className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                    >
                        <span>عرض الكل</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[1, 2, 3].map((n) => (
                            <div key={n} className="h-48 rounded-2xl bg-slate-900/60 border border-white/5 animate-pulse" />
                        ))}
                    </div>
                ) : enrollments.length === 0 ? (
                    <div className="p-8 rounded-2xl bg-slate-900/40 border border-white/5 text-center">
                        <BookOpen className="w-10 h-10 text-gray-500 mx-auto mb-2 opacity-60" />
                        <h4 className="text-sm font-bold text-white">لم تسجل في أي كورس بعد</h4>
                        <p className="text-xs text-gray-400 mt-1">تصفح الدورات المتاحة بالأسفل وابدأ التعلم الآن</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {enrollments.map((item: any) => (
                            <Link
                                key={item.id || item.course?.id}
                                href={`/learn/course/${item.course?.id || item.courseId}`}
                                className="group p-3 rounded-2xl bg-slate-900/80 border border-white/10 hover:border-indigo-500/40 transition-all duration-200 flex flex-col shadow-lg"
                            >
                                <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-slate-800 mb-3">
                                    <Image
                                        src={item.course?.thumbnail || '/ai-course-thumbnail.png'}
                                        alt={item.course?.title || 'Course'}
                                        fill
                                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <PlayCircle className="w-12 h-12 text-white drop-shadow-lg" />
                                    </div>
                                </div>

                                <div className="flex-1 flex flex-col justify-between">
                                    <h3 className="font-bold text-sm text-white line-clamp-1 group-hover:text-indigo-400 transition">
                                        {item.course?.title}
                                    </h3>
                                    <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-between text-xs text-gray-400">
                                        <span>التقدم: {item.progress || 0}%</span>
                                        <span className="text-indigo-400 font-bold">متابعة الدرس</span>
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
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                        <h2 className="text-lg font-bold text-white">الدورات المتاحة لهذا المدرس</h2>
                    </div>
                    <Link
                        href="/student/available-courses"
                        className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                    >
                        <span>جميع الكورسات</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[1, 2, 3].map((n) => (
                            <div key={n} className="h-56 rounded-2xl bg-slate-900/60 border border-white/5 animate-pulse" />
                        ))}
                    </div>
                ) : availableCourses.length === 0 ? (
                    <div className="p-8 rounded-2xl bg-slate-900/40 border border-white/5 text-center">
                        <GraduationCap className="w-10 h-10 text-gray-500 mx-auto mb-2 opacity-60" />
                        <h4 className="text-sm font-bold text-white">أنت مسجل في جميع كورسات هذا المدرس! 🎉</h4>
                        <p className="text-xs text-gray-400 mt-1">تابع تقدمك في قائمة دوراتي بالأعلى</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {availableCourses.map((course: any) => (
                            <div
                                key={course.id}
                                className="group p-3 rounded-2xl bg-slate-900/80 border border-white/10 hover:border-white/20 transition-all flex flex-col shadow-lg justify-between"
                            >
                                <div>
                                    <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-slate-800 mb-3">
                                        <Image
                                            src={course.thumbnail || '/ai-course-thumbnail.png'}
                                            alt={course.title}
                                            fill
                                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                    </div>
                                    <div className="flex items-center justify-between text-xs mb-1.5">
                                        <span className="font-extrabold text-indigo-400">
                                            {course.price > 0 ? `${course.price} ج.م` : 'مجاني'}
                                        </span>
                                        <span className="text-gray-400 text-[11px]">{course.gradeLevel || 'عام'}</span>
                                    </div>
                                    <h3 className="font-bold text-sm text-white line-clamp-2 leading-snug">
                                        {course.title}
                                    </h3>
                                </div>

                                <button
                                    onClick={() => handleEnrollClick(course)}
                                    className="mt-4 w-full py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition shadow-md shadow-indigo-600/20"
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
                            className="fixed inset-0 bg-black/70 backdrop-blur-md"
                            onClick={() => !enrollLoading && setShowModal(false)}
                        />

                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            className="relative w-full max-w-md bg-slate-900 border border-white/15 rounded-3xl shadow-2xl p-6 overflow-hidden z-10"
                        >
                            <div className="text-center mb-6">
                                <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 flex items-center justify-center mx-auto mb-3">
                                    <BookOpen className="w-6 h-6" />
                                </div>
                                <h3 className="text-lg font-bold text-white">تأكيد الاشتراك</h3>
                                <p className="text-xs text-gray-400 mt-1">{selectedCourse.title}</p>
                            </div>

                            {modalType === 'pay' && (
                                <div className="space-y-4">
                                    <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2 text-xs">
                                        <div className="flex justify-between text-gray-300">
                                            <span>سعر الدورة:</span>
                                            <span className="font-bold text-white">{selectedCourse.price} ج.م</span>
                                        </div>
                                        <div className="flex justify-between text-gray-300">
                                            <span>رصيدك في المحفظة:</span>
                                            <span className="font-bold text-emerald-400">{walletBalance.toFixed(2)} ج.م</span>
                                        </div>
                                    </div>
                                    <button
                                        onClick={handleConfirmEnroll}
                                        disabled={enrollLoading}
                                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition"
                                    >
                                        {enrollLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'خصم من المحفظة والبدء فوراً'}
                                    </button>
                                </div>
                            )}

                            {modalType === 'insufficient' && (
                                <div className="space-y-4 text-center">
                                    <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs">
                                        رصيد المحفظة الحالي ({walletBalance.toFixed(2)} ج.م) لا يكفي لشراء الدورة ({selectedCourse.price} ج.م).
                                    </div>
                                    <Link
                                        href="/student/wallet"
                                        className="block w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs text-center transition"
                                    >
                                        شحن المحفظة الآن
                                    </Link>
                                </div>
                            )}

                            {modalType === 'free' && (
                                <button
                                    onClick={handleConfirmEnroll}
                                    disabled={enrollLoading}
                                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition"
                                >
                                    {enrollLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'تسجيل مجاني وبدء المشاهدة'}
                                </button>
                            )}

                            {modalType === 'success' && (
                                <div className="text-center py-4">
                                    <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-2" />
                                    <h4 className="font-bold text-white text-sm">تم الاشتراك بنجاح!</h4>
                                </div>
                            )}

                            {modalType === 'error' && (
                                <div className="text-center py-4 text-red-400 text-xs">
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
