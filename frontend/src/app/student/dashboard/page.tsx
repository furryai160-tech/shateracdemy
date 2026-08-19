'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { PlayCircle, Star, LayoutGrid, Loader2, Wallet, Zap, AlertCircle, CheckCircle, X, ShoppingCart } from 'lucide-react';
import { fetchAPI } from '../../../lib/api';
import { motion, AnimatePresence } from 'framer-motion';

export default function StudentDashboard() {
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

    useEffect(() => {
        async function loadData() {
            try {
                // 1. Load Enrollments
                const enrollmentsData = await fetchAPI('/enrollments/my');
                setEnrollments(enrollmentsData);

                // 2. Load Wallet
                try {
                    const walletData = await fetchAPI('/wallet/balance');
                    setWalletBalance(parseFloat(String(walletData?.balance ?? 0)) || 0);
                } catch (e) {
                    console.error("Failed to load wallet", e);
                }

                // 3. Load Available Courses
                const userStr = localStorage.getItem('user');
                const user = userStr ? JSON.parse(userStr) : null;
                const tenantId = user?.tenantId;

                let coursesData = [];
                if (tenantId) {
                    coursesData = await fetchAPI(`/courses?tenantId=${tenantId}`);
                } else {
                    coursesData = await fetchAPI('/courses');
                }

                const enrolledCourseIds = enrollmentsData.map((e: any) => e.courseId);
                const notEnrolled = coursesData.filter((c: any) => !enrolledCourseIds.includes(c.id));
                setAvailableCourses(notEnrolled);
                
                // Auto-handle course subscription/redirection from Landing Page using URL search query
                const params = new URLSearchParams(window.location.search);
                if (params.get('action') === 'auto_handle' && params.get('courseId')) {
                    const targetId = params.get('courseId');
                    if (enrolledCourseIds.includes(targetId)) {
                        window.location.href = `/learn/course/${targetId}`;
                        return;
                    } else {
                        const courseToBuy = coursesData.find((c: any) => c.id === targetId);
                        if (courseToBuy) {
                            handleEnrollClickInternal(courseToBuy, parseFloat(String((await fetchAPI('/wallet/balance').catch(()=>({balance:0}))).balance)) || 0);
                            window.history.replaceState({}, document.title, window.location.pathname);
                        }
                    }
                }
            } catch (error) {
                console.error("Failed to load dashboard data", error);
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, []);

    const handleEnrollClickInternal = (course: any, currentWalletBal: number) => {
        const coursePrice = parseFloat(String(course.price ?? 0));
        setSelectedCourse(course);
        if (coursePrice <= 0) {
            setModalType('free');
        } else if (currentWalletBal >= coursePrice) {
            setModalType('pay');
        } else {
            setModalType('insufficient');
        }
        setShowModal(true);
    }

    const handleEnrollClick = (course: any) => {
        handleEnrollClickInternal(course, walletBalance);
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


    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <Loader2 className="w-10 h-10 animate-spin text-teal-600" />
            </div>
        );
    }

    return (
        <div className="container mx-auto p-4 md:p-8 md:px-12 max-w-[1600px]">
            {/* Telegram Required Alert Banner */}
            <a href="https://t.me/elshateracademy" target="_blank" rel="noreferrer" className="bg-blue-50 border border-blue-200 rounded-[1.5rem] p-5 mb-10 flex items-center justify-between gap-4 group hover:bg-blue-100 transition-colors shadow-sm cursor-pointer" dir="rtl">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-blue-500 rounded-2xl flex items-center justify-center text-white shrink-0 group-hover:scale-110 transition-transform shadow-inner">
                        <svg className="w-8 h-8 -ml-1 mt-1" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69.01-.03.01-.14-.07-.18-.08-.05-.19-.02-.27 0-.11.03-1.84 1.18-5.21 3.45-.49.34-.94.5-1.35.49-.45-.01-1.31-.25-1.95-.46-.79-.26-1.42-.4-1.37-.84.03-.23.34-.47.93-.72 3.65-1.58 6.08-2.61 7.29-3.12 3.46-1.45 4.18-1.71 4.65-1.72.1 0 .34.02.48.14.12.1.15.24.16.35.01.06.01.19 0 .28z" /></svg>
                    </div>
                    <div className="text-right">
                        <h3 className="text-lg md:text-xl font-bold text-blue-900 mb-1">تنبيه هام: قناة التليجرام الرسمية</h3>
                        <p className="text-xs md:text-sm text-blue-700 font-medium leading-relaxed">الرجاء الانضمام فوراً لقناة التليجرام الرسمية لمتابعة أحدث الإعلانات، جداول الحصص، والمذكرات. <span className="font-bold text-red-600">(إجباري لجميع الطلاب)</span></p>
                    </div>
                </div>
                <div className="hidden sm:flex px-6 py-3 bg-blue-600 text-white font-bold rounded-xl shrink-0 group-hover:bg-blue-700 transition-colors shadow-md">
                    انضم الآن
                </div>
            </a>

            {/* Header Content Area */}
            <div className="flex justify-between items-start mb-8 flex-row-reverse">
                <div className="text-right flex flex-col justify-end items-end w-full">
                    <h2 className="text-[22px] font-extrabold text-slate-800 mb-1">الدورات المقترحة</h2>
                    <p className="text-slate-500 text-sm font-medium">قائمة الدورات المميزة المقترحة لك</p>
                </div>
                <button className="bg-teal-700 hover:bg-teal-800 text-white px-5 py-2.5 rounded-lg font-bold text-sm flex items-center gap-2 transition-all shadow-sm shrink-0 whitespace-nowrap">
                    <LayoutGrid size={18} />
                    كل الدورات
                </button>
            </div>

            {/* Courses Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {availableCourses.map((course: any) => (
                    <CourseCard key={course.id} course={course} onEnroll={() => handleEnrollClick(course)} />
                ))}
                
                {/* Fallback mock cards if empty just to show the beautiful layout */}
                {availableCourses.length === 0 && Array.from({ length: 4 }).map((_, idx) => (
                    <div key={idx} className="bg-white rounded-[1.25rem] overflow-hidden border border-slate-100 flex flex-col h-full bg-opacity-50">
                        <div className="h-44 bg-slate-100 animate-pulse"></div>
                        <div className="p-5 flex-1 flex flex-col">
                            <div className="flex justify-between items-center mb-4">
                                <div className="h-5 bg-slate-100 rounded-md w-16 animate-pulse"></div>
                                <div className="h-5 bg-slate-100 rounded-md w-20 animate-pulse"></div>
                            </div>
                            <div className="h-5 bg-slate-100 rounded w-3/4 mb-2 animate-pulse"></div>
                            <div className="h-5 bg-slate-100 rounded w-1/2 mb-4 animate-pulse"></div>
                            <div className="mt-auto border-t border-slate-50 pt-3 flex items-center gap-2">
                                <div className="w-4 h-4 bg-slate-100 rounded-full animate-pulse"></div>
                                <div className="h-3 bg-slate-100 rounded w-16 animate-pulse"></div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* My Courses Section */}
            {enrollments.length > 0 && (
                <div className="mt-16">
                     <div className="flex justify-between items-center mb-8 flex-row-reverse">
                        <div className="text-right w-full flex flex-col items-end">
                            <h2 className="text-[22px] font-extrabold text-slate-800 mb-1 border-r-4 border-teal-600 pr-3">دوراتي</h2>
                             <p className="text-slate-500 text-sm font-medium pr-4 mt-2">دوراتك التعليمية الحالية</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {enrollments.map((enrollment: any) => (
                            <Link href={`/learn/course/${enrollment.course.id}`} key={enrollment.course.id}>
                                <div className="bg-white rounded-[1.25rem] overflow-hidden border border-slate-100 hover:shadow-[0_8px_30px_-10px_rgba(0,0,0,0.1)] transition-all duration-300 group flex flex-col h-full relative cursor-pointer shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)]">
                                    <div className="relative aspect-[16/10] overflow-hidden bg-slate-50">
                                         <img
                                            src={enrollment.course.thumbnail || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=2070&auto=format&fit=crop"}
                                            alt={enrollment.course.title}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                        />
                                        <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                            <PlayCircle className="text-white w-14 h-14 drop-shadow-md" strokeWidth={1.5} />
                                        </div>
                                    </div>
                                    <div className="p-5 flex-1 flex flex-col">
                                        <h3 className="font-bold text-slate-800 mb-2 line-clamp-2 leading-snug group-hover:text-teal-700 transition-colors">
                                            {enrollment.course.title}
                                        </h3>
                                        <div className="mt-auto pt-4">
                                            <div className="flex justify-between text-[11px] font-bold text-slate-500 mb-2">
                                                <span>{enrollment.progress || 0}% مكتمل</span>
                                            </div>
                                            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                                <div 
                                                    className="h-full bg-teal-500 rounded-full transition-all duration-500" 
                                                    style={{ width: `${enrollment.progress || 0}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            {/* ===== ENROLLMENT MODAL ===== */}
            <AnimatePresence>
                {showModal && selectedCourse && (
                    <motion.div
                        key="enrollment-modal"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4"
                        style={{ backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
                        onClick={(e) => { if (e.target === e.currentTarget && !enrollLoading) setShowModal(false); }}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                            className="bg-white rounded-[2rem] shadow-2xl w-full max-w-md overflow-hidden border border-slate-100"
                            dir="rtl"
                        >
                            {/* Modal Header */}
                            <div className="relative p-6 bg-teal-700 text-white">
                                {!enrollLoading && modalType !== 'success' && (
                                    <button
                                        onClick={() => setShowModal(false)}
                                        className="absolute top-4 left-4 p-1.5 bg-white/20 hover:bg-white/30 rounded-full transition-colors"
                                    >
                                        <X size={16} />
                                    </button>
                                )}
                                <div className="text-center">
                                    {modalType === 'pay' && (
                                        <>
                                            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
                                                <Wallet size={28} />
                                            </div>
                                            <h3 className="text-xl font-bold">شراء الدورة</h3>
                                            <p className="text-teal-100 text-sm mt-1">{selectedCourse.title}</p>
                                        </>
                                    )}
                                    {modalType === 'free' && (
                                        <>
                                            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
                                                <Zap size={28} />
                                            </div>
                                            <h3 className="text-xl font-bold">تسجيل مجاني</h3>
                                            <p className="text-teal-100 text-sm mt-1">{selectedCourse.title}</p>
                                        </>
                                    )}
                                    {modalType === 'insufficient' && (
                                        <>
                                            <div className="w-14 h-14 bg-orange-500/30 rounded-2xl flex items-center justify-center mx-auto mb-3">
                                                <AlertCircle size={28} />
                                            </div>
                                            <h3 className="text-xl font-bold">رصيد محفظتك لا يكفي</h3>
                                            <p className="text-teal-100 text-sm mt-1">يجب شحن المحفظة لإتمام الشراء</p>
                                        </>
                                    )}
                                    {modalType === 'success' && (
                                        <>
                                            <div className="w-14 h-14 bg-green-500/30 rounded-2xl flex items-center justify-center mx-auto mb-3">
                                                <CheckCircle size={28} />
                                            </div>
                                            <h3 className="text-xl font-bold">عملية ناجحة 🎉</h3>
                                            <p className="text-teal-100 text-sm mt-1">تمت إضافة الدورة بنجاح</p>
                                        </>
                                    )}
                                    {modalType === 'error' && (
                                        <>
                                            <div className="w-14 h-14 bg-red-500/30 rounded-2xl flex items-center justify-center mx-auto mb-3">
                                                <AlertCircle size={28} />
                                            </div>
                                            <h3 className="text-xl font-bold">فشل عملية الشراء</h3>
                                        </>
                                    )}
                                </div>
                            </div>

                            {/* Modal Body */}
                            <div className="p-6">
                                {modalType === 'pay' && (
                                    <>
                                        <div className="bg-slate-50 rounded-2xl p-4 mb-6 space-y-3">
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="text-slate-500">مطلوب للدفع</span>
                                                <span className="font-bold text-slate-800">{parseFloat(String(selectedCourse.price)).toFixed(2)} ج.م</span>
                                            </div>
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="text-slate-500">الرصيد المتاح من المحفظة</span>
                                                <span className="font-bold text-green-600">{walletBalance.toFixed(2)} ج.م</span>
                                            </div>
                                            <div className="border-t border-slate-200 pt-3 mt-1 flex items-center justify-between">
                                                <span className="font-bold text-slate-700 text-sm">متبقي بعد الشراء</span>
                                                <span className="font-extrabold text-teal-600">{(walletBalance - parseFloat(String(selectedCourse.price))).toFixed(2)} ج.م</span>
                                            </div>
                                        </div>
                                        <button
                                            onClick={handleConfirmEnroll}
                                            disabled={enrollLoading}
                                            className="w-full py-3.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-teal-600/20 disabled:opacity-70"
                                        >
                                            {enrollLoading ? <Loader2 className="animate-spin" size={20} /> : (
                                                <><Wallet size={20} /> خصم من المحفظة وبدء التعلم</>
                                            )}
                                        </button>
                                    </>
                                )}

                                {modalType === 'free' && (
                                    <>
                                        <p className="text-slate-600 text-center mb-6">
                                            هذه الدورة مجانية بالكامل. يمكنك التسجيل والبدء فوراً!
                                        </p>
                                        <button
                                            onClick={handleConfirmEnroll}
                                            disabled={enrollLoading}
                                            className="w-full py-3.5 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-green-600/20 disabled:opacity-70"
                                        >
                                            {enrollLoading ? <Loader2 className="animate-spin" size={20} /> : (
                                                <><Zap size={20} /> أضف إلى دوراتي الآن</>
                                            )}
                                        </button>
                                    </>
                                )}

                                {modalType === 'insufficient' && (
                                    <>
                                        <div className="bg-orange-50 border border-orange-100 rounded-2xl p-4 mb-6 space-y-2 text-sm">
                                            <div className="flex items-center justify-between">
                                                <span className="text-slate-500">سعر الدورة</span>
                                                <span className="font-bold">{parseFloat(String(selectedCourse.price)).toFixed(2)} ج.م</span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-slate-500">رصيد المحفظة</span>
                                                <span className="font-bold text-orange-600">{walletBalance.toFixed(2)} ج.م</span>
                                            </div>
                                            <div className="border-t border-orange-200 pt-2 flex items-center justify-between">
                                                <span className="text-slate-500">تحتاج لشحن المحفظة بـ</span>
                                                <span className="font-extrabold text-red-600">{(parseFloat(String(selectedCourse.price)) - walletBalance).toFixed(2)} ج.م</span>
                                            </div>
                                        </div>
                                        <Link
                                            href="/student/wallet"
                                            className="w-full flex items-center justify-center gap-2 py-3.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-teal-600/20 mb-3"
                                        >
                                            <Wallet size={20} />
                                            شحن المحفظة الآن
                                        </Link>
                                    </>
                                )}

                                {modalType === 'success' && (
                                    <div className="text-center py-4">
                                        <Loader2 className="animate-spin text-green-600 mx-auto mb-2" size={32} />
                                    </div>
                                )}

                                {modalType === 'error' && (
                                    <>
                                        <div className="bg-red-50 border border-red-100 rounded-xl p-4 mb-4 text-red-700 text-sm text-center">
                                            {modalError}
                                        </div>
                                        <button
                                            onClick={() => setShowModal(false)}
                                            className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-red-600/20"
                                        >
                                            حسناً
                                        </button>
                                    </>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

function CourseCard({ course, onEnroll }: { course: any, onEnroll: () => void }) {
    return (
        <div 
            onClick={() => onEnroll()}
            className="bg-white rounded-[1.25rem] overflow-hidden border border-slate-100 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_30px_-10px_rgba(0,0,0,0.1)] hover:-translate-y-1 transition-all duration-300 flex flex-col group h-full relative cursor-pointer"
        >
            <div className="relative aspect-[16/10] overflow-hidden bg-slate-50">
                <img
                    src={course.thumbnail || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=2070&auto=format&fit=crop"}
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
            </div>
            
            <div className="p-5 flex-1 flex flex-col">
                <div className="flex justify-between items-center mb-3 text-[11px] font-bold">
                    <div className="flex items-center gap-1.5 direction-ltr" dir="ltr">
                        <span className="text-teal-700 font-extrabold text-[13px]">{course.price > 0 ? `${course.price}.00 جنيه` : 'مجاني'}</span>
                        <span className="bg-orange-50 text-orange-600 px-2 py-0.5 rounded flex items-center gap-1">
                            <Star size={10} fill="currentColor" /> مميز  
                        </span>
                    </div>
                    <span className="text-slate-500">
                        {course.gradeLevel === 'BAC_1' ? 'أولى بكالوريا' :
                         course.gradeLevel === 'BAC_2' ? 'تانية بكالوريا' :
                         course.gradeLevel === 'BAC_3' ? 'تالتة بكالوريا' :
                         course.gradeLevel === 'SECONDARY_3' ? '3 ثانوي 2026' : (course.gradeLevel || 'عام')} 
                    </span>
                </div>
                
                <h3 className="font-bold text-slate-800 leading-normal line-clamp-2 mb-4 group-hover:text-teal-700 transition-colors">
                    {course.title}
                </h3>
                
                <div className="mt-auto border-t border-slate-50 pt-3 flex items-center justify-between text-slate-400 text-[11px] font-medium">
                    <div className="flex items-center gap-1.5">
                        <PlayCircle size={14} className="text-slate-300" />
                        <span>{(course.lessons || []).length} محاضرة</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
