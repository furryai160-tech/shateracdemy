'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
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
    Send,
    HeartHandshake,
    Radio,
    LogOut,
    Terminal
} from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { fetchAPI } from '../../lib/api';
import { getStoredToken, getStoredUser, clearAuthSession } from '../../lib/auth';
import FloatingCodeStudio from '../../components/FloatingCodeStudio';

export default function StudentDashboardLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [user, setUser] = useState<any>(null);
    const [authChecked, setAuthChecked] = useState(false);
    const [avatar, setAvatar] = useState<string | null>(null);
    const [realNotifications, setRealNotifications] = useState<any[]>([]);
    
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const notificationsRef = useRef<HTMLDivElement>(null);

    const getTimeAgo = (dateStr: string) => {
        const diff = Math.floor((new Date().getTime() - new Date(dateStr).getTime()) / (1000 * 60 * 60 * 24));
        if (diff === 0) return 'اليوم';
        if (diff === 1) return 'البارحة';
        if (diff < 30) return `${diff} يوم`;
        if (diff < 60) return 'شهر';
        if (diff < 365) return `${Math.floor(diff / 30)} شهر`;
        return 'سنة+';
    };

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
                setNotificationsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        const token = getStoredToken();
        const storedUser = getStoredUser();

        if (!token || !storedUser) {
            router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
            return;
        }

        // If a teacher accidentally navigates to /student/dashboard, send them to /dashboard
        if (storedUser.role === 'TEACHER') {
            router.replace('/dashboard');
            return;
        }

        setUser(storedUser);
        setAuthChecked(true);

        fetchAPI('/wallet/transactions').then(txs => {
            if (Array.isArray(txs)) {
                setRealNotifications(txs.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
            }
        }).catch(err => console.error("Could not fetch notifications", err));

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
        (typeof window !== 'undefined' && (
            window.location.hostname.includes('yasynx') ||
            window.location.hostname.includes('yaseen') ||
            localStorage.getItem('tenant_subdomain') === 'yasynx' ||
            localStorage.getItem('tenant') === 'yasynx' ||
            localStorage.getItem('yasynx_student') === 'true'
        )) ||
        user?.tenantSubdomain === 'yasynx' ||
        user?.tenant?.subdomain === 'yasynx' ||
        user?.specialty === 'programming' ||
        user?.role === 'programming_student' ||
        user?.registeredTenant === 'yasynx'
    );

    const baseNavItems = [
        { name: 'الصفحة الرئيسية', href: '/student/dashboard', icon: Home },
        ...(isProgrammingStudent ? [
            { name: 'مختبر الأكواد السحابي (Code Lab) ⚡', href: '/student/code-lab', icon: Terminal }
        ] : []),
        { name: 'مجتمع الطلاب والمنتدى ✨', href: '/student/community', icon: MessageCircle },
        { name: 'المدونة وخطط المنهج 📚', href: '/student/blog', icon: BookOpen },
        { name: 'الملف الشخصي', href: '/student/settings', icon: User },
        { name: 'دوراتي', href: '/student/my-courses', icon: PlaySquare },
        { name: 'الدورات التعليمية', href: '/student/available-courses', icon: BookOpen },
        { name: 'لايف المراجعة', href: '/student/live-revision', icon: Radio },
        { name: 'الامتحانات المستقلة', href: '/student/exams', icon: ClipboardCheck },
        { name: 'المذكرات', href: '/student/notes', icon: FileText },
        { name: 'أسئلتي', href: '/student/questions', icon: HelpCircle },
        { name: 'بنك الأسئلة', href: '/student/question-bank', icon: Database },
        { name: 'نتائج واجباتي', href: '/student/homework-results', icon: ClipboardCheck },
        { name: 'نتائج امتحاناتي', href: '/student/exam-results', icon: CheckSquare },
        { name: 'المحفظة الإلكترونية', href: '/student/wallet', icon: Wallet },
        { name: 'طلب إعفاء', href: '/student/exemption', icon: HeartHandshake },
    ];

    const navItems = baseNavItems;

    const footerLinks = [
        { name: 'عن المنصة', href: '/student/about', icon: Info },
        { name: 'سياسة الخصوصية', href: '/student/privacy', icon: Shield },
        { name: 'روابطنا الرسمية', href: '/student/links', icon: LinkIcon },
        { name: 'المساعدة', href: '/student/help', icon: HelpIcon },
    ];

    if (!authChecked || !user) {
        return (
            <div className="flex h-screen items-center justify-center bg-slate-900" dir="rtl">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-14 h-14 bg-teal-500/20 rounded-2xl flex items-center justify-center border border-teal-500/30 animate-pulse">
                        <span className="text-2xl">🎓</span>
                    </div>
                    <p className="text-slate-400 text-sm font-medium">جاري فتح لوحة الطالب...</p>
                    <div className="flex gap-1">
                        <span className="w-2 h-2 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-2 h-2 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-2 h-2 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-slate-50 font-sans text-slate-800" dir="rtl">
            {/* Sidebar */}
            <aside className={`fixed md:relative inset-y-0 right-0 w-72 bg-white border-l border-slate-200 z-50 transform transition-transform duration-300 ease-in-out md:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'} flex flex-col`}>
                <div className="p-6 flex items-center justify-between border-b border-slate-100 flex-col gap-2">
                    <div className="w-full flex justify-between items-center md:hidden mb-4">
                        <span className="font-bold">الشاطر أكاديمي</span>
                        <button onClick={() => setMobileMenuOpen(false)} className="p-1 text-slate-500">
                            <X size={24} />
                        </button>
                    </div>
                    {/* Logo Area */}
                    <div className="w-24 h-24 bg-white rounded-full overflow-hidden flex items-center justify-center mb-2 mx-auto shadow-sm border border-slate-50">
                        <Image src="/logo.jpg" alt="Logo" width={96} height={96} className="object-cover" />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-thin scrollbar-thumb-slate-200">
                    <nav className="py-4 space-y-1">
                        {navItems.map((item) => {
                            const currentActive = isActive(item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={`flex items-center gap-3 px-6 py-3 transition-colors text-[15px] font-bold border-r-4 ${currentActive ? 'bg-teal-50/70 text-teal-700 border-teal-600' : 'text-slate-600 hover:bg-slate-50 border-transparent hover:text-slate-900'}`}
                                >
                                    <item.icon size={20} className={currentActive ? 'text-teal-600' : 'text-slate-400'} strokeWidth={currentActive ? 2.5 : 2} />
                                    {item.name}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="px-6 py-4 border-t border-slate-100 mt-2">
                        <nav className="space-y-1">
                            {footerLinks.map((item) => (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className="flex items-center gap-3 py-2 text-slate-500 hover:text-slate-800 transition-colors text-sm font-medium"
                                >
                                    <item.icon size={18} className="text-slate-400" />
                                    {item.name}
                                </Link>
                            ))}
                        </nav>
                    </div>
                </div>

                {/* Footer Apps & Social */}
                <div className="border-t border-slate-100 px-6 pt-4 pb-2">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 border border-red-100 hover:border-red-200 transition-all font-bold text-sm mb-3"
                    >
                        <LogOut size={18} />
                        تسجيل الخروج
                    </button>
                </div>
                <div className="p-6 border-t border-slate-100 bg-slate-50/80">
                    <div className="flex justify-center gap-3 mb-5">
                        <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white cursor-pointer hover:opacity-90 shadow-sm transition-opacity">
                            <MessageCircle size={16} fill="currentColor" className="text-white" />
                        </div>
                        <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white cursor-pointer hover:opacity-90 shadow-sm transition-opacity">
                            <Send size={14} className="text-white ml-[2px] mt-[2px]" />
                        </div>
                    </div>
                    <div className="flex gap-2 justify-center mb-4">
                        <img src="https://upload.wikimedia.org/wikipedia/commons/3/3c/Download_on_the_App_Store_Badge.svg" alt="App Store" className="h-8 cursor-pointer hover:opacity-80 transition-opacity" />
                        <img src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg" alt="Google Play" className="h-8 cursor-pointer hover:opacity-80 transition-opacity" />
                    </div>
                    <div className="flex flex-col items-center gap-1 mt-2 text-[10px] text-slate-400">
                        <span className="font-bold">Powered By:</span>
                        <div className="flex items-center gap-1.5 mt-1" itemScope itemType="https://schema.org/Person">
                            <meta itemProp="name" content="ياسين صبري العوامي - Yasseen Sabry Elawamy" />
                            <meta itemProp="jobTitle" content="Developer" />
                            <img src="/yassin-developer.png" alt="ياسين صبري العوامي Yasseen Sabry Elawamy" className="w-5 h-5 rounded-full object-cover border border-slate-300" itemProp="image" />
                            <span className="font-bold text-slate-600">Yasseen Sabry</span>
                        </div>
                    </div>
                </div>
            </aside>

            {mobileMenuOpen && (
                <div className="fixed inset-0 bg-slate-900/50 z-40 md:hidden backdrop-blur-sm transition-all" onClick={() => setMobileMenuOpen(false)} />
            )}

            <main className="flex-1 flex flex-col h-full overflow-hidden w-full relative">
                {/* Header */}
                <header className="h-20 bg-white border-b border-slate-100 flex items-center justify-between px-6 shrink-0 z-10 w-full shadow-[0_4px_20px_-15px_rgba(0,0,0,0.05)]">
                    <div className="flex items-center gap-4">
                        <button onClick={() => setMobileMenuOpen(true)} className="md:hidden p-2 -mr-2 text-slate-600 hover:bg-slate-50 rounded-lg">
                            <Menu size={24} />
                        </button>
                        <h1 className="text-lg font-bold text-slate-700 hidden md:block">
                            {navItems.find(i => i.href === pathname)?.name || 'اللوحة التعليمية'}
                        </h1>
                    </div>
                    
                    <div className="flex items-center gap-5">
                        {/* Notifications Dropdown */}
                        <div className="relative" ref={notificationsRef}>
                            <button 
                                onClick={() => setNotificationsOpen(!notificationsOpen)}
                                className="text-slate-400 hover:text-slate-600 relative transition-colors focus:outline-none"
                            >
                                <Bell size={22} className={notificationsOpen ? "text-teal-600" : ""} />
                                <span className="absolute top-0 right-0.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
                            </button>
                            
                            {notificationsOpen && (
                                <div className="absolute top-full left-0 md:left-0 mt-4 w-[300px] sm:w-[340px] bg-white rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] border border-slate-100 overflow-hidden z-[60]">
                                    <div className="flex justify-between items-center p-4 border-b border-slate-100 bg-slate-50/40">
                                        <h3 className="font-bold text-slate-800 text-[15px]">الإشعارات</h3>
                                        <button className="text-[11px] font-bold text-slate-400 hover:text-teal-600 transition-colors">لا يوجد جديد</button>
                                    </div>
                                    
                                    <div className="max-h-[360px] overflow-y-auto">
                                        {realNotifications.length > 0 ? realNotifications.slice(0, 10).map((notif: any) => {
                                            const isDeposit = notif.type === 'DEPOSIT';
                                            const amountStr = Number(notif.amount).toFixed(2);
                                            const isPending = notif.status === 'PENDING';
                                            const isRejected = notif.status === 'REJECTED';
                                            return (
                                                <div key={notif.id} className="p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors cursor-pointer flex gap-4 text-right">
                                                    <div className="flex flex-col items-center gap-1 shrink-0">
                                                        <div className={`w-12 h-12 rounded-full flex items-center justify-center border shadow-sm ${isDeposit ? 'bg-green-50 text-green-600 border-green-100' : 'bg-orange-50 text-orange-500 border-orange-100'}`}>
                                                            {isDeposit ? <Wallet size={20} /> : <PlaySquare size={20} />}
                                                        </div>
                                                        <span className="text-[9px] font-bold text-slate-400 mt-0.5">{getTimeAgo(notif.createdAt)}</span>
                                                    </div>
                                                    <div className="flex-1 mt-1">
                                                        <h4 className="text-[14px] font-bold text-slate-800 mb-1.5 leading-snug">
                                                            {isDeposit ? `تم طلب شحن محفظتك بقيمة ${amountStr} جنيه` : `تمت عملية شراء بقيمة ${amountStr} جنيه`}
                                                            {isPending && <span className="ml-2 text-[10px] text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded">قيد المراجعة</span>}
                                                            {isRejected && <span className="ml-2 text-[10px] text-red-600 bg-red-50 px-2 py-0.5 rounded">مرفوض</span>}
                                                        </h4>
                                                        <p className="text-[11px] text-slate-500 leading-relaxed font-bold">
                                                            {isDeposit 
                                                                ? `تم إرسال طلب شحن محفظتك بمبلغ ${amountStr} جنيه ${notif.status === 'APPROVED' ? 'بنجاح' : ''}`
                                                                : `تمت عملية شراء دورة تعليمية بنجاح وتم خصم ${amountStr} جنيه`
                                                            }
                                                        </p>
                                                    </div>
                                                </div>
                                            );
                                        }) : (
                                            <div className="p-6 text-center text-slate-400 font-bold text-sm">
                                                لا توجد إشعارات حالياً
                                            </div>
                                        )}
                                    </div>
                                    
                                    <Link href="/student/notifications" className="block w-full text-center py-3.5 text-[12px] font-bold text-slate-400 hover:text-teal-700 hover:bg-slate-50 transition-colors bg-white border-t border-slate-100">
                                        عرض المزيد من الإشعارات
                                    </Link>
                                </div>
                            )}
                        </div>
                        <Link href="/student/settings" title="إعدادات الحساب" className="flex items-center gap-3 bg-slate-50 hover:bg-slate-100 pr-3 pl-1 py-1 rounded-full transition-colors border border-slate-100">
                            {user?.name && <span className="font-bold text-sm text-slate-700 hidden md:block">{user.name.split(' ')[0]}</span>}
                            <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center overflow-hidden border border-teal-200 shadow-sm">
                                {avatar ? (
                                    <img src={avatar} alt="User Avatar" className="w-full h-full object-cover" />
                                ) : user?.name ? (
                                    <span className="font-bold text-teal-700 text-sm mt-0.5">{user.name[0]}</span>
                                ) : (
                                    <User size={16} className="text-teal-600" />
                                )}
                            </div>
                        </Link>

                        {/* Logout Button in Header */}
                        <button
                            onClick={handleLogout}
                            title="تسجيل الخروج"
                            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-red-500 hover:bg-red-50 border border-red-100 hover:border-red-200 transition-all font-bold text-sm"
                        >
                            <LogOut size={17} />
                            <span className="hidden md:inline">خروج</span>
                        </button>
                    </div>
                </header>

                <div className="flex-1 overflow-y-auto scroll-smooth bg-slate-50/50 relative">
                    {children}
                </div>
            </main>

            {/* Global Floating Draggable Resizable Code Studio (For YASYNX Programming Students Only) */}
            {isProgrammingStudent && <FloatingCodeStudio />}
        </div>
    );
}
