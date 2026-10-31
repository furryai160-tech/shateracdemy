'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import {
    Home,
    User,
    BookOpen,
    PlaySquare,
    FileText,
    ClipboardCheck,
    CheckSquare,
    Wallet,
    Menu,
    X,
    Bell,
    MessageCircle,
    HeartHandshake,
    Radio,
    LogOut,
    Terminal,
    Sparkles,
    ChevronLeft,
    Users
} from 'lucide-react';
import { fetchAPI } from '../../lib/api';
import { getStoredToken, getStoredUser, clearAuthSession } from '../../lib/auth';
import { useWorkspace } from '../../lib/workspace-context';
import { useTheme } from '../../lib/useTheme';
import TeacherSwitcher from '../../components/workspace/TeacherSwitcher';
import TrackTeachersSection from '../../components/workspace/TrackTeachersSection';
import FloatingCodeStudio from '../../components/FloatingCodeStudio';
import DeveloperCredits from '../../components/DeveloperCredits';
import { motion, AnimatePresence } from 'framer-motion';

const getPageTitle = (path: string) => {
    if (path === '/student/dashboard') return 'لوحة التحكم';
    if (path.startsWith('/student/my-courses')) return 'دوراتي المسجلة';
    if (path.startsWith('/student/available-courses')) return 'الدورات المتاحة';
    if (path.startsWith('/student/find-teachers')) return 'استكشاف المدرسين';
    if (path.startsWith('/student/live-revision')) return 'لايف المراجعة';
    if (path.startsWith('/student/exams')) return 'الامتحانات';
    if (path.startsWith('/student/exam-results')) return 'نتائج الامتحانات';
    if (path.startsWith('/student/notes')) return 'المذكرات والكتب';
    if (path.startsWith('/student/community')) return 'مجتمع الطلاب';
    if (path.startsWith('/student/blog')) return 'المدونة والخطط';
    if (path.startsWith('/student/wallet')) return 'المحفظة الإلكترونية';
    if (path.startsWith('/student/exemption')) return 'طلب إعفاء وتخفيض';
    if (path.startsWith('/student/settings')) return 'الإعدادات وحسابي';
    if (path.startsWith('/student/code-lab')) return 'مختبر الأكواد';
    return 'لوحة الطالب';
};

export default function StudentDashboardLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const { activeTenant } = useWorkspace();
    const { teacherName, subject } = useTheme();

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [user, setUser] = useState<any>(null);
    const [authChecked, setAuthChecked] = useState(false);
    const [avatar, setAvatar] = useState<string | null>(null);
    const [walletBalance, setWalletBalance] = useState<number | null>(null);
    const [notifications, setNotifications] = useState<any[]>([]);
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const notificationsRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
                setNotificationsOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        const token = getStoredToken();
        const storedUser = getStoredUser();

        if (!token || !storedUser) {
            router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
            return;
        }

        if (storedUser.role === 'TEACHER') {
            router.replace('/dashboard');
            return;
        }

        setUser(storedUser);
        setAuthChecked(true);

        fetchAPI('/wallet/transactions')
            .then(txs => {
                if (Array.isArray(txs)) {
                    setNotifications(txs.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
                }
            })
            .catch(err => console.error('Could not fetch notifications', err));

        fetchAPI('/wallet/balance')
            .then(data => {
                if (data && typeof data.balance === 'number') {
                    setWalletBalance(data.balance);
                }
            })
            .catch(() => {});

        const loadAvatar = () => {
            const savedAvatar = typeof window !== 'undefined' ? localStorage.getItem('user_avatar') : null;
            if (savedAvatar) setAvatar(savedAvatar);
        };

        loadAvatar();
        window.addEventListener('avatarChanged', loadAvatar);
        return () => window.removeEventListener('avatarChanged', loadAvatar);
    }, [pathname, router]);

    const isActive = (path: string) => {
        if (path === '/student/dashboard') return pathname === '/student/dashboard';
        return pathname.startsWith(path);
    };

    const handleLogout = () => {
        clearAuthSession();
        router.push('/login');
    };

    const isProgrammingStudent = Boolean(
        user?.role === 'programming_student' ||
        user?.specialty === 'programming' ||
        activeTenant?.subdomain === 'yasynx'
    );

    const navCategories = [
        {
            title: 'التعلم والمحاضرات',
            items: [
                { name: 'الرئيسية', href: '/student/dashboard', icon: Home },
                { name: 'دوراتي المسجلة', href: '/student/my-courses', icon: PlaySquare },
                { name: 'الدورات المتاحة', href: '/student/available-courses', icon: BookOpen },
                { name: 'استكشاف المدرسين', href: '/student/find-teachers', icon: Users },
                { name: 'لايف المراجعة', href: '/student/live-revision', icon: Radio, isLive: true },
            ],
        },
        {
            title: 'الامتحانات والمذكرات',
            items: [
                { name: 'الامتحانات', href: '/student/exams', icon: ClipboardCheck },
                { name: 'نتائج الامتحانات', href: '/student/exam-results', icon: CheckSquare },
                { name: 'المذكرات والكتب', href: '/student/notes', icon: FileText },
                ...(isProgrammingStudent ? [
                    { name: 'مختبر الأكواد (Code Lab)', href: '/student/code-lab', icon: Terminal, isPro: true }
                ] : []),
            ],
        },
        {
            title: 'المجتمع والأنشطة',
            items: [
                { name: 'مجتمع الطلاب', href: '/student/community', icon: MessageCircle },
                { name: 'المدونة والخطط', href: '/student/blog', icon: Sparkles },
            ],
        },
        {
            title: 'الخدمات والحساب',
            items: [
                { name: 'المحفظة الإلكترونية', href: '/student/wallet', icon: Wallet },
                { name: 'طلب إعفاء وتخفيض', href: '/student/exemption', icon: HeartHandshake },
                { name: 'الإعدادات وحسابي', href: '/student/settings', icon: User },
            ],
        },
    ];

    const mobileBottomNavItems = [
        { name: 'الرئيسية', href: '/student/dashboard', icon: Home },
        { name: 'كورساتي', href: '/student/my-courses', icon: PlaySquare },
        { name: 'المباشر', href: '/student/live-revision', icon: Radio },
        { name: 'الامتحانات', href: '/student/exams', icon: ClipboardCheck },
        { name: 'المحفظة', href: '/student/wallet', icon: Wallet },
        { name: 'حسابي', href: '/student/settings', icon: User },
    ];

    if (!authChecked || !user) {
        return (
            <div className="flex h-screen items-center justify-center bg-slate-50" dir="rtl">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-14 h-14 bg-teal-50 rounded-2xl flex items-center justify-center border border-teal-100 shadow-sm animate-pulse">
                        <Image src="/logo.jpg" alt="Logo" width={40} height={40} className="rounded-xl" />
                    </div>
                    <div className="text-slate-600 font-bold text-sm">جاري فتح شاطر أكاديمي...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col md:flex-row selection:bg-teal-700 selection:text-white font-sans" dir="rtl">
            {/* Desktop Full-Height Docked Sidebar */}
            <aside className="hidden md:flex flex-col w-72 shrink-0 h-screen sticky top-0 border-l border-slate-200/90 bg-white z-30 shadow-[1px_0_10px_rgba(0,0,0,0.02)]">
                {/* Brand Header */}
                <div className="p-4 flex items-center justify-between border-b border-slate-100 shrink-0">
                    <Link href="/student/dashboard" className="flex items-center gap-3 group">
                        <div className="w-10 h-10 rounded-xl overflow-hidden border border-slate-200 bg-white p-0.5 shadow-xs flex items-center justify-center shrink-0 group-hover:border-teal-400 transition">
                            <Image
                                src="/logo.jpg"
                                alt="Shater Academy"
                                width={38}
                                height={38}
                                className="rounded-lg object-cover"
                            />
                        </div>
                        <div className="flex flex-col text-right">
                            <span className="font-black text-sm tracking-tight text-slate-900 group-hover:text-teal-700 transition">
                                شاطر أكاديمي
                            </span>
                            <span className="text-[10px] text-teal-700 font-bold">بوابة الطالب الذكية</span>
                        </div>
                    </Link>
                </div>

                {/* Teacher / Workspace Switcher Card */}
                <div className="p-3 border-b border-slate-100/90 shrink-0 bg-slate-50/40">
                    <TeacherSwitcher variant="sidebar" />
                </div>

                {/* Categorized Navigation */}
                <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4 scrollbar-thin">


                    {navCategories.map((group, idx) => (
                        <div key={idx}>
                            <div className="text-[10px] font-extrabold text-slate-400 tracking-wider px-3 mb-1.5 uppercase">
                                {group.title}
                            </div>
                            <div className="space-y-0.5">
                                {group.items.map((item) => {
                                    const active = isActive(item.href);
                                    const Icon = item.icon;
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            className={`
                                                flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150
                                                ${
                                                    active
                                                        ? 'bg-teal-700 text-white shadow-sm shadow-teal-700/20 font-bold'
                                                        : 'text-slate-600 hover:text-teal-900 hover:bg-teal-50/70'
                                                }
                                            `}
                                        >
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`} />
                                                <span className="truncate">{item.name}</span>
                                            </div>
                                            <div className="flex items-center gap-1 shrink-0">
                                                {(item as any).isLive && (
                                                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-1 ${active ? 'bg-white/20 text-white' : 'bg-rose-100 text-rose-700'}`}>
                                                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                                                        مباشر
                                                    </span>
                                                )}
                                                {(item as any).isPro && (
                                                    <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-md ${active ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-800'}`}>
                                                        PRO
                                                    </span>
                                                )}
                                                {active && <ChevronLeft className="w-3.5 h-3.5 text-white/80" />}
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Bottom Section: Wallet & Profile */}
                <div className="pt-2 border-t border-slate-100 bg-white shrink-0">
                    {/* Quick Wallet Card */}
                    <div className="p-3 mx-3 mb-2 rounded-2xl bg-gradient-to-br from-teal-50 to-emerald-50/60 border border-teal-100/90 shadow-xs">
                        <div className="flex items-center justify-between mb-1.5">
                            <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-lg bg-teal-700 text-white flex items-center justify-center shadow-xs">
                                    <Wallet className="w-3.5 h-3.5" />
                                </div>
                                <span className="text-[11px] font-bold text-slate-700">رصيد المحفظة</span>
                            </div>
                            <Link
                                href="/student/wallet"
                                className="text-[10px] font-bold text-teal-700 hover:text-teal-900 flex items-center gap-0.5 bg-white px-2 py-0.5 rounded-md border border-teal-200/60 shadow-xs transition"
                            >
                                شحن
                            </Link>
                        </div>
                        <div className="text-sm font-extrabold text-slate-900">
                            {walletBalance !== null ? `${walletBalance.toFixed(2)} ج.م` : '0.00 ج.م'}
                        </div>
                    </div>

                    {/* Profile & Logout */}
                    <div className="p-3 border-t border-slate-200/80 bg-slate-50/70 flex items-center justify-between">
                        <Link href="/student/settings" className="flex items-center gap-2.5 min-w-0 group flex-1">
                            <div className="w-9 h-9 rounded-xl bg-teal-100 border border-teal-200 text-teal-800 flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden shadow-xs">
                                {avatar ? (
                                    <Image src={avatar} alt="Avatar" width={36} height={36} className="object-cover w-full h-full" />
                                ) : (
                                    user?.name?.charAt(0) || 'ط'
                                )}
                            </div>
                            <div className="truncate text-right">
                                <span className="text-xs font-bold text-slate-800 group-hover:text-teal-700 transition block truncate">
                                    {user?.name || 'حساب الطالب'}
                                </span>
                                <span className="text-[10px] text-slate-400 font-medium block">إعدادات الحساب</span>
                            </div>
                        </Link>
                        <button
                            onClick={handleLogout}
                            className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition shrink-0"
                            title="تسجيل الخروج"
                        >
                            <LogOut className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="p-2.5 pt-0">
                        <DeveloperCredits variant="sidebar" isDark={false} />
                    </div>
                </div>
            </aside>

            {/* Content Viewport */}
            <div className="flex-1 flex flex-col min-w-0 min-h-screen">
                {/* Top Header Bar */}
                <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 px-4 md:px-8 py-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
                    <div className="flex items-center justify-between gap-3">
                        {/* Mobile Header: Brand & Menu Toggle */}
                        <div className="flex items-center gap-2 md:hidden">
                            <button
                                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                                className="p-1.5 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition"
                                aria-label="القائمة"
                            >
                                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                            </button>
                            <Link href="/student/dashboard" className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-lg overflow-hidden border border-slate-200 bg-white p-0.5">
                                    <Image src="/logo.jpg" alt="Logo" width={32} height={32} className="rounded object-cover" />
                                </div>
                                <span className="font-extrabold text-sm text-slate-900">شاطر أكاديمي</span>
                            </Link>
                        </div>

                        {/* Desktop Breadcrumb & Current Context */}
                        <div className="hidden md:flex items-center gap-2 text-xs">
                            <span className="font-medium text-slate-400">بوابة الطالب</span>
                            <span className="text-slate-300">/</span>
                            <span className="font-bold text-teal-700">{getPageTitle(pathname)}</span>
                        </div>

                        {/* Actions & Profile */}
                        <div className="flex items-center gap-2 md:gap-3">
                            {/* Desktop Quick Wallet Badge */}
                            <Link
                                href="/student/wallet"
                                className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-teal-50/70 border border-teal-200/60 hover:bg-teal-100/70 transition text-xs font-bold text-teal-800"
                            >
                                <Wallet className="w-3.5 h-3.5 text-teal-700" />
                                <span>{walletBalance !== null ? `${walletBalance.toFixed(2)} ج.م` : 'المحفظة'}</span>
                            </Link>

                            {/* Notifications Dropdown */}
                            <div className="relative" ref={notificationsRef}>
                                <button
                                    onClick={() => setNotificationsOpen(!notificationsOpen)}
                                    className="p-1.5 md:p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 relative transition"
                                    aria-label="الإشعارات"
                                >
                                    <Bell className="w-4 h-4 md:w-5 md:h-5" />
                                    {notifications.length > 0 && (
                                        <span className="absolute top-1 md:top-1.5 right-1 md:right-1.5 w-2 h-2 bg-teal-600 rounded-full ring-2 ring-white" />
                                    )}
                                </button>

                                <AnimatePresence>
                                    {notificationsOpen && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                            className="absolute left-0 mt-2 w-80 bg-white border border-slate-200 rounded-2xl shadow-xl p-4 z-50 overflow-hidden"
                                        >
                                            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                                                <h4 className="font-bold text-xs text-slate-900">الإشعارات والتنبيهات</h4>
                                                <span className="text-[10px] text-slate-400 font-medium">{notifications.length} جديد</span>
                                            </div>
                                            <div className="max-h-60 overflow-y-auto space-y-2 scrollbar-thin text-xs">
                                                {notifications.length === 0 ? (
                                                    <p className="text-center text-slate-400 py-4">لا توجد إشعارات جديدة</p>
                                                ) : (
                                                    notifications.slice(0, 5).map((n, i) => (
                                                        <div key={i} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-slate-700">
                                                            <div className="font-bold text-slate-900 text-[11px]">
                                                                {n.type === 'DEPOSIT' ? 'شحن رصيد' : 'عملية شراء'}
                                                            </div>
                                                            <div className="text-[10px] text-slate-500 mt-0.5 font-medium">
                                                                القيمة: {n.amount} ج.م ({n.status})
                                                            </div>
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            {/* User Avatar */}
                            <Link
                                href="/student/settings"
                                className="flex items-center gap-2 p-1 md:p-1.5 rounded-xl hover:bg-slate-100 transition border border-transparent hover:border-slate-200"
                            >
                                <div className="w-7 h-7 md:w-8 md:h-8 rounded-full overflow-hidden border border-teal-200 bg-teal-50 flex items-center justify-center shrink-0">
                                    {avatar ? (
                                        <Image src={avatar} alt="Avatar" width={32} height={32} className="object-cover w-full h-full" />
                                    ) : (
                                        <span className="font-bold text-[10px] md:text-xs text-teal-700">
                                            {user?.name?.charAt(0) || 'ط'}
                                        </span>
                                    )}
                                </div>
                            </Link>
                        </div>
                    </div>
                </header>

                {/* Mobile Drawer (Menu) */}
                <AnimatePresence>
                    {mobileMenuOpen && (
                        <>
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setMobileMenuOpen(false)}
                                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 md:hidden"
                            />
                            <motion.div
                                initial={{ x: '100%' }}
                                animate={{ x: 0 }}
                                exit={{ x: '100%' }}
                                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                                className="fixed top-0 right-0 bottom-0 w-72 bg-white border-l border-slate-200 z-50 p-4 flex flex-col shadow-2xl md:hidden overflow-y-auto text-slate-900"
                            >
                                <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
                                    <div className="flex items-center gap-2">
                                        <Image src="/logo.jpg" alt="Logo" width={32} height={32} className="rounded-lg" />
                                        <span className="font-bold text-sm text-slate-900">قائمة المنصة</span>
                                    </div>
                                    <button
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>

                                {/* Teacher Switcher */}
                                <div className="mb-3">
                                    <TeacherSwitcher
                                        variant="sidebar"
                                        onSelect={() => setMobileMenuOpen(false)}
                                    />
                                </div>



                                {/* Categorized Navigation for Mobile */}
                                <div className="flex-1 space-y-4 overflow-y-auto">
                                    {navCategories.map((group, idx) => (
                                        <div key={idx}>
                                            <div className="text-[10px] font-extrabold text-slate-400 tracking-wider px-2 mb-1 uppercase">
                                                {group.title}
                                            </div>
                                            <div className="space-y-1">
                                                {group.items.map((item) => {
                                                    const active = isActive(item.href);
                                                    const Icon = item.icon;
                                                    return (
                                                        <Link
                                                            key={item.href}
                                                            href={item.href}
                                                            onClick={() => setMobileMenuOpen(false)}
                                                            className={`
                                                                flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition
                                                                ${
                                                                    active
                                                                        ? 'bg-teal-700 text-white font-bold'
                                                                        : 'text-slate-600 hover:text-teal-800 hover:bg-teal-50/60'
                                                                }
                                                            `}
                                                        >
                                                            <div className="flex items-center gap-2.5">
                                                                <Icon className="w-4 h-4" />
                                                                <span>{item.name}</span>
                                                            </div>
                                                            {(item as any).isLive && (
                                                                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-700">
                                                                    مباشر
                                                                </span>
                                                            )}
                                                        </Link>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="pt-3 border-t border-slate-100 mt-3">
                                    <button
                                        onClick={handleLogout}
                                        className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
                                    >
                                        <LogOut className="w-4 h-4" />
                                        <span>تسجيل الخروج</span>
                                    </button>
                                </div>
                            </motion.div>
                        </>
                    )}
                </AnimatePresence>

                {/* Main Content View */}
                <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto pb-24 md:pb-12 overflow-x-hidden">
                    {children}
                </main>
            </div>

            {/* Mobile Bottom Navigation Bar (App-like Dock) */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-xl border-t border-slate-200/90 px-2 py-2 safe-area-pb shadow-lg">
                <div className="flex items-center justify-around">
                    {mobileBottomNavItems.map((item) => {
                        const active = isActive(item.href);
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`
                                    flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all duration-200
                                    ${active ? 'text-teal-700 scale-105' : 'text-slate-400 hover:text-slate-700'}
                                `}
                            >
                                <Icon className="w-5 h-5" />
                                <span className={`text-[10px] mt-1 font-medium ${active ? 'font-bold text-teal-700' : ''}`}>
                                    {item.name}
                                </span>
                                {active && (
                                    <motion.div
                                        layoutId="bottomNavIndicator"
                                        className="w-1.5 h-1.5 bg-teal-700 rounded-full mt-0.5"
                                    />
                                )}
                            </Link>
                        );
                    })}
                </div>
            </nav>

            {/* Floating Code Studio for Programming Students */}
            {isProgrammingStudent && <FloatingCodeStudio />}
        </div>
    );
}
