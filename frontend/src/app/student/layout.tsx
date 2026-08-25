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
    HelpCircle,
    Database,
    ClipboardCheck,
    CheckSquare,
    Wallet,
    Info,
    Shield,
    Link as LinkIcon,
    HelpCircle as HelpIcon,
    Menu,
    X,
    Bell,
    MessageCircle,
    HeartHandshake,
    Radio,
    LogOut,
    Terminal,
    Sparkles,
    ChevronLeft
} from 'lucide-react';
import { fetchAPI } from '../../lib/api';
import { getStoredToken, getStoredUser, clearAuthSession } from '../../lib/auth';
import { useWorkspace } from '../../lib/workspace-context';
import { useTheme } from '../../lib/useTheme';
import TeacherSwitcher from '../../components/workspace/TeacherSwitcher';
import FloatingCodeStudio from '../../components/FloatingCodeStudio';
import { motion, AnimatePresence } from 'framer-motion';

export default function StudentDashboardLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const { activeTenant, isSwitching } = useWorkspace();
    const { colors, accentColor } = useTheme();

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [user, setUser] = useState<any>(null);
    const [authChecked, setAuthChecked] = useState(false);
    const [avatar, setAvatar] = useState<string | null>(null);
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

        const loadAvatar = () => {
            const savedAvatar = typeof window !== 'undefined' ? localStorage.getItem('user_avatar') : null;
            if (savedAvatar) setAvatar(savedAvatar);
        };

        loadAvatar();
        window.addEventListener('avatarChanged', loadAvatar);
        return () => window.removeEventListener('avatarChanged', loadAvatar);
    }, [pathname, router]);

    const isActive = (path: string) => pathname === path;

    const handleLogout = () => {
        clearAuthSession();
        router.push('/login');
    };

    const isProgrammingStudent = Boolean(
        user?.role === 'programming_student' ||
        user?.specialty === 'programming' ||
        activeTenant?.subdomain === 'yasynx'
    );

    const navItems = [
        { name: 'الرئيسية', href: '/student/dashboard', icon: Home },
        { name: 'دوراتي المسجلة', href: '/student/my-courses', icon: PlaySquare },
        { name: 'الدورات المتاحة', href: '/student/available-courses', icon: BookOpen },
        { name: 'لايف المراجعة', href: '/student/live-revision', icon: Radio },
        { name: 'الامتحانات', href: '/student/exams', icon: ClipboardCheck },
        { name: 'المذكرات', href: '/student/notes', icon: FileText },
        ...(isProgrammingStudent ? [
            { name: 'مختبر الأكواد (Code Lab)', href: '/student/code-lab', icon: Terminal }
        ] : []),
        { name: 'مجتمع الطلاب', href: '/student/community', icon: MessageCircle },
        { name: 'المدونة والخطط', href: '/student/blog', icon: BookOpen },
        { name: 'نتائج الامتحانات', href: '/student/exam-results', icon: CheckSquare },
        { name: 'المحفظة الإلكترونية', href: '/student/wallet', icon: Wallet },
        { name: 'طلب إعفاء', href: '/student/exemption', icon: HeartHandshake },
        { name: 'الإعدادات وحسابي', href: '/student/settings', icon: User },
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
            <div className="flex h-screen items-center justify-center bg-[#0B0F19]" dir="rtl">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-14 h-14 bg-indigo-500/20 rounded-2xl flex items-center justify-center border border-indigo-500/30 animate-pulse">
                        <Image src="/logo.jpg" alt="Logo" width={40} height={40} className="rounded-xl" />
                    </div>
                    <div className="text-gray-300 font-bold text-sm">جاري فتح شاطر أكاديمي...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0B0F19] text-gray-100 flex flex-col selection:bg-indigo-500 selection:text-white" dir="rtl">
            {/* Top Navigation Bar */}
            <header className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-xl border-b border-white/10 px-2 md:px-4 py-2 md:py-2.5 max-w-[100vw] overflow-x-hidden">
                <div className="max-w-7xl mx-auto flex items-center justify-between gap-1.5 md:gap-3">
                    {/* Left: Mobile Menu Toggle & Brand */}
                    <div className="flex items-center gap-1.5 md:gap-3 shrink-0">
                        <button
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="p-1.5 md:p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 md:hidden transition"
                            aria-label="القائمة"
                        >
                            {mobileMenuOpen ? <X className="w-5 h-5 md:w-5 md:h-5" /> : <Menu className="w-5 h-5 md:w-5 md:h-5" />}
                        </button>

                        <Link href="/student/dashboard" className="flex items-center gap-2 md:gap-2.5 group">
                            <div className="w-8 h-8 md:w-9 md:h-9 rounded-xl overflow-hidden border border-white/15 bg-indigo-600/20 p-0.5 shadow-md flex items-center justify-center shrink-0">
                                <Image
                                    src="/logo.jpg"
                                    alt="Shater Academy"
                                    width={36}
                                    height={36}
                                    className="rounded-[8px] md:rounded-[10px] object-cover"
                                />
                            </div>
                            <div className="hidden sm:flex flex-col">
                                <span className="font-extrabold text-sm tracking-tight text-white group-hover:text-indigo-400 transition">
                                    شاطر أكاديمي
                                </span>
                                <span className="text-[10px] text-gray-400 font-medium">Shater Academy</span>
                            </div>
                        </Link>
                    </div>

                    {/* Center: Teacher / Workspace Switcher */}
                    <div className="flex items-center shrink min-w-0">
                        <TeacherSwitcher />
                    </div>

                    {/* Right: Notifications & Profile */}
                    <div className="flex items-center gap-1 md:gap-2 shrink-0">
                        {/* Notifications */}
                        <div className="relative" ref={notificationsRef}>
                            <button
                                onClick={() => setNotificationsOpen(!notificationsOpen)}
                                className="p-1.5 md:p-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 relative transition"
                                aria-label="الإشعارات"
                            >
                                <Bell className="w-4 h-4 md:w-5 md:h-5" />
                                {notifications.length > 0 && (
                                    <span className="absolute top-1 md:top-1.5 right-1 md:right-1.5 w-1.5 h-1.5 md:w-2 md:h-2 bg-indigo-500 rounded-full ring-2 ring-slate-900" />
                                )}
                            </button>

                            <AnimatePresence>
                                {notificationsOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                        className="absolute left-0 mt-2 w-80 bg-slate-900 border border-white/10 rounded-2xl shadow-2xl p-4 z-50 overflow-hidden"
                                    >
                                        <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-3">
                                            <h4 className="font-bold text-xs text-white">الإشعارات والتنبيهات</h4>
                                            <span className="text-[10px] text-gray-400">{notifications.length} جديد</span>
                                        </div>
                                        <div className="max-h-60 overflow-y-auto space-y-2 scrollbar-thin text-xs">
                                            {notifications.length === 0 ? (
                                                <p className="text-center text-gray-400 py-4">لا توجد إشعارات جديدة</p>
                                            ) : (
                                                notifications.slice(0, 5).map((n, i) => (
                                                    <div key={i} className="p-2 rounded-xl bg-white/5 border border-white/5 text-gray-300">
                                                        <div className="font-semibold text-white text-[11px]">
                                                            {n.type === 'DEPOSIT' ? 'شحن رصيد' : 'عملية شراء'}
                                                        </div>
                                                        <div className="text-[10px] text-gray-400 mt-0.5">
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
                            className="flex items-center gap-2 p-1 md:p-1.5 rounded-xl hover:bg-white/5 transition border border-transparent hover:border-white/10"
                        >
                            <div className="w-7 h-7 md:w-8 md:h-8 rounded-full overflow-hidden border border-indigo-500/40 bg-slate-800 flex items-center justify-center shrink-0">
                                {avatar ? (
                                    <Image src={avatar} alt="Avatar" width={32} height={32} className="object-cover w-full h-full" />
                                ) : (
                                    <span className="font-bold text-[10px] md:text-xs text-indigo-400">
                                        {user?.name?.charAt(0) || 'ط'}
                                    </span>
                                )}
                            </div>
                        </Link>
                    </div>
                </div>
            </header>

            {/* Main Content Layout */}
            <div className="flex-1 flex max-w-7xl w-full mx-auto pb-24 md:pb-8">
                {/* Desktop Sidebar */}
                <aside className="hidden md:flex flex-col w-64 shrink-0 p-4 sticky top-16 h-[calc(100vh-4rem)] border-l border-white/5">
                    {/* Active Teacher Banner Badge */}
                    <div className="mb-4 p-3 rounded-2xl bg-gradient-to-br from-indigo-950/60 to-slate-900/80 border border-indigo-500/20 shadow-inner">
                        <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-xl bg-indigo-600/30 border border-indigo-400/30 flex items-center justify-center shrink-0">
                                <Sparkles className="w-4 h-4 text-indigo-400" />
                            </div>
                            <div className="truncate">
                                <span className="text-[10px] text-indigo-300 font-semibold uppercase tracking-wider block">
                                    مساحة المدرس
                                </span>
                                <span className="text-xs font-bold text-white truncate block">
                                    {activeTenant?.name || 'شاطر أكاديمي'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Navigation Items */}
                    <nav className="flex-1 space-y-1 overflow-y-auto scrollbar-none pr-1">
                        {navItems.map((item) => {
                            const active = isActive(item.href);
                            const Icon = item.icon;
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`
                                        flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150
                                        ${
                                            active
                                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                                                : 'text-gray-300 hover:text-white hover:bg-white/5'
                                        }
                                    `}
                                >
                                    <div className="flex items-center gap-3">
                                        <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-gray-400'}`} />
                                        <span>{item.name}</span>
                                    </div>
                                    {active && <ChevronLeft className="w-3.5 h-3.5" />}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Logout Button */}
                    <div className="pt-3 border-t border-white/10 mt-auto">
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-500/10 transition"
                        >
                            <LogOut className="w-4 h-4" />
                            <span>تسجيل الخروج</span>
                        </button>
                    </div>
                </aside>

                {/* Mobile Drawer (Menu) */}
                <AnimatePresence>
                    {mobileMenuOpen && (
                        <>
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setMobileMenuOpen(false)}
                                className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 md:hidden"
                            />
                            <motion.div
                                initial={{ x: '100%' }}
                                animate={{ x: 0 }}
                                exit={{ x: '100%' }}
                                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                                className="fixed top-0 right-0 bottom-0 w-72 bg-slate-900 border-l border-white/10 z-50 p-5 flex flex-col shadow-2xl md:hidden overflow-y-auto"
                            >
                                <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
                                    <div className="flex items-center gap-2">
                                        <Image src="/logo.jpg" alt="Logo" width={32} height={32} className="rounded-lg" />
                                        <span className="font-bold text-sm text-white">قائمة المنصة</span>
                                    </div>
                                    <button
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="p-1 rounded-lg text-gray-400 hover:text-white"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>

                                <nav className="flex-1 space-y-1.5">
                                    {navItems.map((item) => {
                                        const active = isActive(item.href);
                                        const Icon = item.icon;
                                        return (
                                            <Link
                                                key={item.href}
                                                href={item.href}
                                                onClick={() => setMobileMenuOpen(false)}
                                                className={`
                                                    flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition
                                                    ${
                                                        active
                                                            ? 'bg-indigo-600 text-white'
                                                            : 'text-gray-300 hover:text-white hover:bg-white/5'
                                                    }
                                                `}
                                            >
                                                <Icon className="w-4 h-4" />
                                                <span>{item.name}</span>
                                            </Link>
                                        );
                                    })}
                                </nav>

                                <div className="pt-4 border-t border-white/10 mt-4">
                                    <button
                                        onClick={handleLogout}
                                        className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-red-400 hover:bg-red-500/10 transition"
                                    >
                                        <LogOut className="w-4 h-4" />
                                        <span>تسجيل الخروج</span>
                                    </button>
                                </div>
                            </motion.div>
                        </>
                    )}
                </AnimatePresence>

                {/* Page Content View */}
                <main className="flex-1 p-4 md:p-6 overflow-x-hidden min-w-0">
                    {children}
                </main>
            </div>

            {/* Mobile Bottom Navigation Bar (App-like Dock) */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-950/90 backdrop-blur-xl border-t border-white/10 px-2 py-2 safe-area-pb">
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
                                    ${active ? 'text-indigo-400 scale-105' : 'text-gray-400 hover:text-gray-200'}
                                `}
                            >
                                <Icon className="w-5 h-5" />
                                <span className={`text-[10px] mt-1 font-medium ${active ? 'font-bold text-white' : ''}`}>
                                    {item.name}
                                </span>
                                {active && (
                                    <motion.div
                                        layoutId="bottomNavIndicator"
                                        className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-0.5"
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
