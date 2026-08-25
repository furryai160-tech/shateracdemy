

'use client';

import Image from 'next/image';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
    LayoutDashboard,
    BookOpen,
    Users,
    Settings,
    LogOut,
    Menu,
    X,
    BarChart3,
    Video,
    Globe,
    Moon,
    Sun,
    ChevronDown,
    Bell,
    FileText,
    CheckSquare,
    Image as ImageIcon,
    Sparkles,
    HeartHandshake
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { NotificationsDropdown } from '../../components/dashboard/NotificationsDropdown';
import { getStoredToken, getStoredUser, clearAuthSession } from '../../lib/auth';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [darkMode, setDarkMode] = useState(false);
    const pathname = usePathname();
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [authChecked, setAuthChecked] = useState(false);
    const [authorized, setAuthorized] = useState(false);

    useEffect(() => {
        const token = getStoredToken();
        const storedUser = getStoredUser();

        if (!token || !storedUser) {
            router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
            return;
        }

        try {
            if (storedUser.role !== 'TEACHER' && storedUser.role !== 'SUPER_ADMIN') {
                if (storedUser.role === 'STUDENT') {
                    router.replace('/student/dashboard');
                    return;
                } else if (storedUser.role === 'SUPER_ADMIN' || storedUser.role === 'EMPLOYEE') {
                    router.replace('/admin');
                    return;
                }
                router.replace('/login');
                return;
            }
            setUser(storedUser);
            setAuthorized(true);
        } catch {
            router.replace('/login');
        } finally {
            setAuthChecked(true);
        }

        // Theme defaults to light mode as requested. Users can toggle it manually.
    }, [pathname, router]);

    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [darkMode]);

    const menuItems = [
        { icon: LayoutDashboard, label: 'نظرة عامة', href: '/dashboard' },
        { icon: BookOpen, label: 'الدورات التدريبية', href: '/dashboard/courses' },
        { icon: Sparkles, label: 'المدونة والتوجيهات', href: '/dashboard/blog' },
        { icon: FileText, label: 'المذكرات والكتب', href: '/dashboard/notes' },
        { icon: CheckSquare, label: 'إجابات الواجبات', href: '/dashboard/homework' },
        { icon: Users, label: 'الطلاب', href: '/dashboard/students' },
        { icon: HeartHandshake, label: 'طلبات الإعفاء والتخفيض 🤝', href: '/dashboard/exemptions' },
        { icon: Video, label: 'جلسات مباشرة', href: '/dashboard/live' },
        { icon: ImageIcon, label: 'رفع الصور والروابط', href: '/dashboard/images' },
        { icon: BarChart3, label: 'التحليلات', href: '/dashboard/analytics' },
        { icon: Globe, label: 'الامتحانات المستقلة', href: '/dashboard/exams' },
    ];

    const mobileBottomNavItems = [
        { icon: LayoutDashboard, label: 'الرئيسية', href: '/dashboard' },
        { icon: BookOpen, label: 'الدورات', href: '/dashboard/courses' },
        { icon: Users, label: 'الطلاب', href: '/dashboard/students' },
        { icon: Video, label: 'المباشر', href: '/dashboard/live' },
        { icon: CheckSquare, label: 'الواجبات', href: '/dashboard/homework' },
    ];

    // ── Loading / auth guard screen ──
    if (!authChecked || !authorized) {
        return (
            <div className="flex h-screen items-center justify-center bg-slate-900" dir="rtl">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-14 h-14 bg-indigo-500/20 rounded-2xl flex items-center justify-center border border-indigo-500/30 animate-pulse">
                        <span className="text-2xl">🔒</span>
                    </div>
                    <p className="text-slate-400 text-sm font-medium">جاري التحقق من الصلاحيات...</p>
                    <div className="flex gap-1">
                        <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={`flex h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200`} dir="rtl">
            {/* Sidebar */}
            <AnimatePresence mode='wait'>
                {(sidebarOpen || (typeof window !== 'undefined' && window.innerWidth >= 768)) && (
                    <motion.aside
                        initial={{ width: 0, opacity: 0 }}
                        animate={{ width: 280, opacity: 1 }}
                        exit={{ width: 0, opacity: 0 }}
                        className="bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col shrink-0 z-50 md:z-30 shadow-2xl md:shadow-none h-full fixed md:relative right-0 top-0"
                    >
                        <div className="h-20 flex items-center gap-3 px-6 border-b border-slate-100 dark:border-slate-800">
                            <div className="w-10 h-10 bg-white rounded-full overflow-hidden flex items-center justify-center border border-slate-100 dark:border-slate-800 shadow-sm shrink-0">
                                <Image
                                    src="/logo.jpg"
                                    alt="شاطر أكاديمي"
                                    width={40}
                                    height={40}
                                    className="object-cover mix-blend-multiply dark:mix-blend-normal"
                                />
                            </div>
                            <div>
                                <h1 className="font-bold text-lg tracking-tight">الشاطر أكاديمي</h1>
                                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">لوحة المعلم</p>
                            </div>
                        </div>

                        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                            {menuItems.map((item) => {
                                const isActive = pathname === item.href;
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => { if (window.innerWidth < 768) setSidebarOpen(false); }}
                                        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative overflow-hidden
                                            ${isActive
                                                ? 'bg-indigo-50 dark:bg-indigo-900/10 text-indigo-600 dark:text-indigo-400 font-bold'
                                                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200 font-medium'
                                            }`}
                                    >
                                        {isActive && (
                                            <motion.div
                                                layoutId="activeTab"
                                                className="absolute right-0 top-0 bottom-0 w-1 bg-indigo-600 rounded-l-full"
                                            />
                                        )}
                                        <item.icon size={20} className={isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors'} />
                                        <span>{item.label}</span>
                                    </Link>
                                );
                            })}
                        </nav>

                        <div className="p-4 border-t border-slate-100 dark:border-slate-800">
                            <button
                                onClick={() => {
                                    clearAuthSession();
                                    window.location.href = '/login';
                                }}
                                className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors font-medium mb-4"
                            >
                                <LogOut size={20} />
                                <span>تسجيل الخروج</span>
                            </button>
                            <div className="text-xs text-center text-slate-400 dark:text-slate-500 flex flex-col items-center gap-2 justify-center mt-2">
                                <span>تم التطوير بكل <span className="text-red-500 animate-pulse text-sm mx-1">❤</span> بواسطة</span>
                                <div className="flex items-center gap-2 mt-1" itemScope itemType="https://schema.org/Person">
                                    <meta itemProp="name" content="ياسين صبري العوامي - Yasseen Sabry Elawamy" />
                                    <img src="/yassin-developer.png" alt="ياسين صبري العوامي Yasseen Sabry Elawamy" className="w-6 h-6 rounded-full object-cover border border-indigo-500/30" itemProp="image" />
                                    <span className="text-indigo-500 dark:text-indigo-400 font-bold tracking-wide" itemProp="name">Yasseen Sabry</span>
                                </div>
                            </div>
                        </div>
                    </motion.aside>
                )}
            </AnimatePresence>

            {/* Main Content */}
            <main className="flex-1 flex flex-col h-full overflow-hidden relative bg-slate-50 dark:bg-slate-950">
                {/* Top Header */}
                <header className="h-16 md:h-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 md:px-6 shrink-0 z-20 sticky top-0 shadow-sm md:shadow-none">
                    <div className="flex items-center gap-3 md:gap-4">
                        <button
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 dark:text-slate-400 transition-colors md:hidden"
                        >
                            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                        <Image src="/logo.jpg" alt="Logo" width={32} height={32} className="md:hidden rounded-lg mix-blend-multiply dark:mix-blend-normal" />
                        <h2 className="text-lg md:text-xl font-bold text-slate-800 dark:text-white hidden sm:block">
                            {menuItems.find(i => i.href === pathname)?.label || 'لوحة التحكم'}
                        </h2>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Theme Toggle */}
                        <button
                            onClick={() => setDarkMode(!darkMode)}
                            className="p-2.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                        >
                            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                        </button>

                        {/* Notifications */}
                        <NotificationsDropdown />

                        {/* User Profile */}
                        <div className="flex items-center gap-3 pr-4 border-r border-slate-200 dark:border-slate-700">
                            <div className="hidden md:block text-left">
                                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{user?.name || 'المعلم'}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">{user?.subject || 'معلم أكاديمي'}</p>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 p-[2px]">
                                <div className="w-full h-full rounded-full bg-white dark:bg-slate-800 flex items-center justify-center overflow-hidden">
                                    <span className="font-bold text-indigo-600 dark:text-indigo-400 text-lg">
                                        {user?.name?.[0]?.toUpperCase() || 'A'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth hover:scroll-auto pb-24 md:pb-8">
                    {children}
                </div>
            </main>

            {/* Mobile Bottom Navigation Bar (App-like Dock) */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-t border-slate-200 dark:border-slate-800 px-2 py-2 safe-area-pb shadow-[0_-4px_20px_rgba(0,0,0,0.05)] dark:shadow-[0_-4px_20px_rgba(0,0,0,0.2)]">
                <div className="flex items-center justify-around">
                    {mobileBottomNavItems.map((item) => {
                        const active = pathname === item.href;
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`
                                    flex flex-col items-center justify-center py-1.5 px-2 rounded-xl transition-all duration-200
                                    ${active ? 'text-indigo-600 dark:text-indigo-400 scale-105' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}
                                `}
                            >
                                <Icon className="w-5 h-5 mb-1" />
                                <span className={`text-[10px] font-medium ${active ? 'font-bold' : ''}`}>
                                    {item.label}
                                </span>
                                {active && (
                                    <motion.div
                                        layoutId="teacherBottomNavIndicator"
                                        className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-0.5 absolute -bottom-1"
                                    />
                                )}
                            </Link>
                        );
                    })}
                </div>
            </nav>

            {/* Mobile Sidebar Overlay */}
            <AnimatePresence>
                {sidebarOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 z-40 md:hidden backdrop-blur-sm"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}
