
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
    LayoutDashboard, Users, BookOpen, Settings,
    LogOut, Menu, X, Shield, Code2, Layers, Sparkles, ClipboardCheck, CheckCircle
} from 'lucide-react';

import { motion, AnimatePresence } from 'framer-motion';
import { getStoredToken, getStoredUser, clearAuthSession } from '../../lib/auth';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const pathname = usePathname();
    const router = useRouter();
    const [authChecked, setAuthChecked] = useState(false);
    const [authorized, setAuthorized] = useState(false);
    const [currentUser, setCurrentUser] = useState<any>(null);

    useEffect(() => {
        const token = getStoredToken();
        const storedUser = getStoredUser();

        if (!token || !storedUser) {
            router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
            return;
        }

        try {
            if (storedUser.role !== 'SUPER_ADMIN' && storedUser.role !== 'EMPLOYEE') {
                if (storedUser.role === 'STUDENT') {
                    router.replace('/student/dashboard');
                    return;
                } else if (storedUser.role === 'TEACHER') {
                    router.replace('/dashboard');
                    return;
                }
                router.replace('/login');
                return;
            }
            setCurrentUser(storedUser);
            setAuthorized(true);
        } catch {
            router.replace('/login');
        } finally {
            setAuthChecked(true);
        }
    }, [pathname, router]);

    // ── Loading screen while checking auth ──
    if (!authChecked || !authorized) {
        return (
            <div className="flex h-screen items-center justify-center bg-slate-900" dir="rtl">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-14 h-14 bg-indigo-500/20 rounded-2xl flex items-center justify-center border border-indigo-500/30 animate-pulse">
                        <Shield className="text-indigo-400" size={28} />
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



    const menuItems = [
        { icon: LayoutDashboard, label: 'لوحة التحكم', href: '/admin' },
        { icon: Users, label: 'المستخدمين', href: '/admin/users' },
        { icon: BookOpen, label: 'الكورسات', href: '/admin/courses' },
        { icon: ClipboardCheck, label: 'الحضور والطلاب', href: '/admin/attendance', badge: 'NEW' },
        { icon: CheckCircle, label: 'الحضور اليدوي', href: '/admin/manual-attendance', badge: 'NEW' },
        { icon: Layers, label: 'الخطط', href: '/admin/plans' },
        { icon: Sparkles, label: 'الذكاء الاصطناعي', href: '/admin/ai', badge: 'AI' },
        { icon: Settings, label: 'الإعدادات', href: '/admin/settings' },
    ];

    const mobileBottomNavItems = [
        { icon: LayoutDashboard, label: 'الرئيسية', href: '/admin' },
        { icon: Users, label: 'المستخدمين', href: '/admin/users' },
        { icon: ClipboardCheck, label: 'الطلاب', href: '/admin/attendance' },
        { icon: BookOpen, label: 'الكورسات', href: '/admin/courses' },
        { icon: Settings, label: 'الإعدادات', href: '/admin/settings' },
    ];


    return (
        <div className="flex h-screen bg-slate-50 font-sans" dir="rtl">
            {/* Sidebar */}
            <AnimatePresence mode='wait'>
                {(sidebarOpen || (typeof window !== 'undefined' && window.innerWidth >= 768)) && (
                    <motion.aside
                        initial={{ width: 0, opacity: 0 }}
                        animate={{ width: 280, opacity: 1 }}
                        exit={{ width: 0, opacity: 0 }}
                        className="bg-slate-900 text-slate-300 hidden md:flex flex-col shrink-0 relative z-30 shadow-xl md:shadow-none h-full md:relative absolute right-0 border-l border-slate-800"
                    >
                        <div className="p-6 flex items-center gap-3 border-b border-slate-800 shrink-0">
                            <div className="w-10 h-10 bg-indigo-500/20 rounded-xl flex items-center justify-center border border-indigo-500/30">
                                <Shield className="text-indigo-400" size={24} />
                            </div>
                            <span className="text-xl font-bold tracking-tight text-white">إدارة المنصة</span>
                        </div>

                        <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
                            {menuItems.map((item) => {
                                const isActive = pathname === item.href;
                                const isAI = item.href === '/admin/ai';
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={`flex items-center gap-3 px-4 py-3.5 rounded-[1.25rem] transition-all duration-300 group
                                            ${isActive
                                                ? isAI ? 'bg-gradient-to-l from-violet-600 to-indigo-600 text-white shadow-lg shadow-indigo-900/40 font-bold' : 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/30 font-bold'
                                                : 'hover:bg-slate-800 hover:text-white font-medium'
                                            }`}
                                    >
                                        <item.icon size={22} className={isActive ? 'text-white' : isAI ? 'text-violet-400 group-hover:text-violet-300 transition-colors' : 'text-slate-400 group-hover:text-indigo-400 transition-colors'} />
                                        <span className="flex-1">{item.label}</span>
                                        {(item as any).badge && (
                                            <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${isActive ? 'bg-white/20 text-white' : 'bg-violet-500/20 text-violet-400'}`}>
                                                {(item as any).badge}
                                            </span>
                                        )}
                                    </Link>
                                );
                            })}
                        </nav>

                        <div className="p-5 border-t border-slate-800 shrink-0 bg-slate-900/50">
                            <button
                                onClick={() => {
                                    clearAuthSession();
                                    window.location.href = '/login';
                                }}
                                className="flex items-center gap-3 px-4 py-3.5 w-full rounded-[1.25rem] text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors mb-4 font-bold group">
                                <LogOut size={22} className="group-hover:rotate-180 transition-transform duration-300" />
                                <span>تسجيل الخروج</span>
                            </button>
                            <div className="text-xs text-center text-slate-500 flex flex-col items-center gap-2 justify-center bg-slate-800/50 p-3 rounded-xl">
                                <span>تم التطوير بكل <span className="text-red-500 animate-pulse text-sm inline-block mx-1">❤</span> بواسطة</span>
                                <div className="flex items-center gap-2" itemScope itemType="https://schema.org/Person">
                                    <meta itemProp="name" content="ياسين صبري العوامي - Yasseen Sabry Elawamy" />
                                    <img src="/yassin-developer.png" alt="ياسين صبري العوامي Yasseen Sabry Elawamy" className="w-6 h-6 rounded-full object-cover border border-indigo-500/30" itemProp="image" />
                                    <span className="text-indigo-400 font-bold tracking-wide" itemProp="name">Yasseen Sabry</span>
                                </div>
                            </div>
                        </div>
                    </motion.aside>
                )}
            </AnimatePresence>

            {/* Main Content */}
            <main className="flex-1 flex flex-col h-full overflow-hidden relative bg-slate-50">
                <header className="h-16 md:h-[76px] bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-6 shrink-0 z-10 shadow-sm shadow-slate-100">
                    <div className="flex items-center gap-4">
                        <div className="w-8 h-8 bg-indigo-500/10 rounded-lg flex items-center justify-center border border-indigo-500/20 md:hidden">
                            <Shield className="text-indigo-500 w-5 h-5" />
                        </div>
                        <button
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="p-2.5 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl text-slate-600 transition-colors md:hidden"
                        >
                            <Menu size={22} />
                        </button>
                    </div>

                    <Link href="/admin/settings" title="إعدادات المنصة والحساب" className="flex items-center gap-4 hover:opacity-80 transition-opacity">
                        <div className="text-right hidden md:block">
                            <p className="text-sm font-bold text-slate-800">{currentUser?.name || 'المدير العام'}</p>
                            <p className="text-xs font-medium text-slate-500 mt-0.5">
                                {currentUser?.role === 'SUPER_ADMIN' ? 'المدير العام (Super Admin)' : 'فريق العمل (Staff)'}
                            </p>
                        </div>
                        <div className="w-11 h-11 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-lg border-2 border-indigo-200 shadow-inner">
                            {currentUser?.name?.[0] || 'A'}
                        </div>
                    </Link>
                </header>

                <div className="flex-1 overflow-y-auto pb-24 md:pb-0">
                    <div className="p-4 md:p-6 lg:p-8 max-w-[1600px] mx-auto">
                        {children}
                    </div>
                </div>
            </main>

            {/* Mobile Bottom Navigation Bar */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-xl border-t border-slate-200 px-2 py-2 safe-area-pb shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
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
                                    ${active ? 'text-indigo-600 scale-105' : 'text-slate-500 hover:text-slate-700'}
                                `}
                            >
                                <Icon className="w-5 h-5 mb-1" />
                                <span className={`text-[10px] font-medium ${active ? 'font-bold' : ''}`}>
                                    {item.label}
                                </span>
                                {active && (
                                    <motion.div
                                        layoutId="adminBottomNavIndicator"
                                        className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-0.5 absolute -bottom-1"
                                    />
                                )}
                            </Link>
                        );
                    })}
                </div>
            </nav>

            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-20 md:hidden backdrop-blur-sm"
                    onClick={() => setSidebarOpen(false)}
                />
            )}
        </div>
    );
}
