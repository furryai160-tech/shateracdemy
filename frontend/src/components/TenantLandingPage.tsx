'use client';

import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
    PlayCircle, BookOpen, User, Loader2,
    Facebook, Instagram, Twitter, Youtube, Linkedin, Globe,
    ArrowRight, Star, CheckCircle, Zap, Shield, Sparkles, Download,
    X, MessageCircle, Users, Clock, GraduationCap, ChevronDown, LogOut, LayoutDashboard
} from 'lucide-react';
import { fetchAPI } from '../lib/api';
import { getStoredToken, getStoredUser, clearAuthSession, getDashboardUrlForUser } from '../lib/auth';

interface TenantLandingPageProps {
    subdomain?: string;
    initialTenantData?: any;
}

export default function TenantLandingPage({ subdomain, initialTenantData }: TenantLandingPageProps) {
    const [tenant, setTenant] = useState<any>(initialTenantData || null);
    const [loading, setLoading] = useState(!initialTenantData);
    const [scrolled, setScrolled] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const userMenuRef = useRef<HTMLDivElement>(null);
    const [showVideo, setShowVideo] = useState(false);
    const [announcementClosed, setAnnouncementClosed] = useState(false);

    useEffect(() => {
        const syncAuth = () => {
            const token = getStoredToken();
            const user = getStoredUser();
            if (token && user) {
                setCurrentUser(user);
                setIsLoggedIn(true);
            } else {
                setCurrentUser(null);
                setIsLoggedIn(false);
            }
        };

        syncAuth();
        window.addEventListener('authChanged', syncAuth);
        return () => window.removeEventListener('authChanged', syncAuth);
    }, []);

    // Close user menu on outside click
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
                setUserMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const handleLogout = () => {
        clearAuthSession();
        setUserMenuOpen(false);
    };

    useEffect(() => {
        if (initialTenantData) {
            setTenant(initialTenantData);
            setLoading(false);
            return;
        }
        const fetchTenant = async () => {
            if (!subdomain) return;
            try {
                const data = await fetchAPI(`/tenants/subdomain/${subdomain}`);
                setTenant(data);
            } catch (error) {
                console.error('Failed to load tenant', error);
            } finally {
                setLoading(false);
            }
        };
        fetchTenant();
    }, [subdomain, initialTenantData]);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // ── Config ────────────────────────────────────────────────────
    const config = tenant?.themeConfig || {};
    const primaryColor = config.colors?.primary || tenant?.primaryColor || '#4f46e5';
    const secondaryColor = config.colors?.secondary || '#a78bfa';
    const accentColor = config.colors?.accent || '#67e8f9';
    const bgColor = config.colors?.background || '#020617';
    
    const fontName = config.typography?.fontFamily || config.fontFamily || 'Cairo';
    const heroImage = config.heroImage || 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1000&auto=format&fit=crop';
    
    const welcomeTitle = config.hero?.title || config.welcomeTitle || `أهلاً بك في \n ${tenant?.name || 'أكاديمية المستقبل'}`;
    const introText = config.hero?.subtitle || config.introText || 'منصتك التعليمية المتكاملة، حيث يجتمع الشغف بالتعلم مع أحدث تقنيات التعليم لبناء مستقبل مشرق.';
    const buttonText = config.hero?.buttonText || config.buttonText || 'اشترك الآن';
    const featuresList = config.features || [];
    const footerText = config.footer?.text || `منصتك التعليمية المتكاملة لتقديم أفضل تجربة تعلم رقمية عبر أحدث التقنيات وبأعلى معايير الجودة الأكاديمية.`;
    const headerStyle = config.headerStyle || 'classic';
    const cardStyle = config.cardStyle || 'default';

    // New Features Config
    const showAnnouncement = config.showAnnouncementBar && config.announcementText && !announcementClosed;
    const announcementBg = config.announcementColor || '#4f46e5';
    const showStats = config.showStats && (config.statsStudents || config.statsYears || config.statsCourses);
    const showWhatsapp = config.showWhatsappFloat && config.whatsappNumber;
    const whatsappLink = `https://wa.me/${config.whatsappNumber}`;
    const hasPromoVideo = !!config.promoVideoUrl;

    // Convert YouTube/Vimeo URL to embed URL
    function getEmbedUrl(url: string): string {
        if (!url) return '';
        const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/);
        if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1`;
        const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
        if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`;
        return url;
    }

    // Font Loading
    useEffect(() => {
        const fontId = `gfont-${fontName.replace(/\s+/g, '-').toLowerCase()}`;
        if (document.getElementById(fontId)) return;
        const link = document.createElement('link');
        link.id = fontId;
        link.rel = 'stylesheet';
        link.href = `https://fonts.googleapis.com/css2?family=${fontName.replace(' ', '+')}:wght@300;400;600;700;800;900&display=swap`;
        document.head.appendChild(link);
        // No cleanup - font links persist to avoid removeChild conflicts with React
    }, [fontName]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-950">
                <div className="relative">
                    <div className="w-16 h-16 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-8 h-8 bg-indigo-500 rounded-full animate-pulse" />
                    </div>
                </div>
            </div>
        );
    }

    if (!tenant) return <div className="text-center p-20 text-white">Academy Not Found</div>;

    // ✅ لو في تصميم HTML مخصص، اعرضه مباشرة بدل الـ template الافتراضي
    const customHtml = config.customHtml as string | undefined;
    if (customHtml) {
        return (
            <iframe
                srcDoc={customHtml}
                style={{
                    width: '100%',
                    height: '100vh',
                    border: 'none',
                    display: 'block',
                }}
                title={tenant.name}
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-top-navigation"
            />
        );
    }

    const fadeInUp: any = {
        hidden: { opacity: 0, y: 40 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: 'easeOut' } }
    };
    const staggerContainer: any = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.2 } }
    };

    return (
        <div
            className="min-h-screen bg-slate-950 text-white overflow-x-hidden font-sans selection:bg-indigo-500/30"
            style={{ fontFamily: `'${fontName}', sans-serif` }}
            dir="rtl"
        >
            {/* ── Background Gradients ── */}
            <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden" 
                 style={{ backgroundColor: bgColor }}>
                <div className="absolute -top-[20%] -left-[10%] w-[70%] h-[70%] rounded-full blur-[120px] opacity-20 animate-pulse"
                    style={{ backgroundColor: primaryColor + '33' }} />
                <div className="absolute top-[40%] -right-[10%] w-[60%] h-[60%] rounded-full blur-[100px] opacity-20" 
                     style={{ backgroundColor: secondaryColor + '20' }} />
                <div className="absolute -bottom-[20%] left-[20%] w-[50%] h-[50%] rounded-full blur-[120px] opacity-20" 
                     style={{ backgroundColor: accentColor + '20' }} />
            </div>

            {/* ── Announcement Bar ── */}
            <AnimatePresence>
                {showAnnouncement && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="relative z-[60] text-white text-sm font-bold text-center py-2.5 px-10"
                        style={{ backgroundColor: announcementBg }}
                    >
                        <span>{config.announcementText}</span>
                        <button
                            onClick={() => setAnnouncementClosed(true)}
                            className="absolute left-4 top-1/2 -translate-y-1/2 opacity-70 hover:opacity-100 transition-opacity"
                        >
                            <X size={16} />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── Auth Widget Helper ── */}
            {(() => null)()}

            {/* ── Navbar ── */}
            {headerStyle === 'classic' && (
                <nav className={`fixed w-full z-50 transition-all duration-500 ${showAnnouncement ? 'top-10' : 'top-0'} ${scrolled ? 'bg-slate-950/80 backdrop-blur-xl border-b border-white/5 py-4 shadow-lg' : 'py-8 bg-transparent'}`}>
                    <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            {tenant.logoUrl ? (
                                <img src={tenant.logoUrl} alt={tenant.name} className="h-12 w-auto object-contain" />
                            ) : (
                                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg" style={{ backgroundColor: primaryColor }}>
                                    {tenant.name.charAt(0)}
                                </div>
                            )}
                            <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 hidden sm:block">{tenant.name}</span>
                        </div>
                        <div className="hidden md:flex items-center gap-10 bg-white/5 px-8 py-3 rounded-full border border-white/5 backdrop-blur-md">
                            {['الرئيسية', 'الدورات', 'تواصل معنا'].map((item, i) => (
                                <a key={i} href="#" className="text-sm font-medium text-slate-300 hover:text-white transition-all relative group">
                                    {item}
                                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-0 h-0.5 transition-all group-hover:w-full" style={{ backgroundColor: primaryColor }} />
                                </a>
                            ))}
                        </div>
                        {currentUser ? (
                            <div className="relative flex items-center gap-3" ref={userMenuRef}>
                                <Link
                                    href={getDashboardUrlForUser(currentUser)}
                                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-white text-sm transition-all hover:scale-105 shadow-lg"
                                    style={{ backgroundColor: primaryColor }}
                                >
                                    <LayoutDashboard size={16} />
                                    <span>لوحة التحكم</span>
                                </Link>
                                <button
                                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                                    className="flex items-center gap-2 p-1.5 rounded-full hover:bg-white/10 transition-colors border border-white/10"
                                    title={currentUser.name}
                                >
                                    <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-white text-sm" style={{ backgroundColor: primaryColor }}>
                                        {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : <User size={16} />}
                                    </div>
                                    <ChevronDown size={14} className={`text-slate-300 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                                </button>
                                {userMenuOpen && (
                                    <div className="absolute top-full left-0 mt-2 w-52 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-[100] text-right">
                                        <div className="p-3.5 border-b border-slate-800 bg-slate-800/40">
                                            <p className="text-white text-sm font-bold truncate">{currentUser.name}</p>
                                            <p className="text-slate-400 text-xs truncate mt-0.5">{currentUser.email || currentUser.phone}</p>
                                        </div>
                                        <div className="p-1.5">
                                            <Link
                                                href={getDashboardUrlForUser(currentUser)}
                                                onClick={() => setUserMenuOpen(false)}
                                                className="flex items-center gap-2.5 px-3 py-2.5 text-slate-300 hover:text-white hover:bg-white/5 rounded-xl text-xs font-bold transition-colors"
                                            >
                                                <LayoutDashboard size={15} />
                                                <span>الانتقال إلى لوحة التحكم</span>
                                            </Link>
                                            <button
                                                onClick={handleLogout}
                                                className="w-full flex items-center gap-2.5 px-3 py-2.5 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl text-xs font-bold transition-colors"
                                            >
                                                <LogOut size={15} />
                                                <span>تسجيل الخروج</span>
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="flex items-center gap-4">
                                <Link href="/login" className="text-slate-300 hover:text-white font-medium transition-colors px-4 py-2 hover:bg-white/5 rounded-lg">دخول</Link>
                                <Link href={`/register/student${subdomain ? `?subdomain=${subdomain}` : ''}`} className="group relative px-6 py-3 rounded-xl font-bold text-white overflow-hidden border border-white/10 hover:border-indigo-500/50 transition-all hover:scale-105 active:scale-95" style={{ backgroundColor: primaryColor + '99' }}>
                                    <div className="absolute inset-0 opacity-60 group-hover:opacity-100 transition-opacity" style={{ background: `linear-gradient(to right, ${primaryColor}, ${primaryColor}cc)` }} />
                                    <span className="relative flex items-center gap-2 z-10">ابدأ رحلتك <ArrowRight size={18} /></span>
                                </Link>
                            </div>
                        )}
                    </div>
                </nav>
            )}

            {headerStyle === 'floating' && (
                <nav className={`fixed w-full z-50 px-6 transition-all duration-500 ${showAnnouncement ? 'top-12' : 'top-4'}`}>
                    <div className={`max-w-6xl mx-auto flex items-center justify-between px-6 py-3 rounded-2xl border transition-all duration-500 ${
                        scrolled ? 'bg-black/60 border-white/10 backdrop-blur-2xl shadow-2xl' : 'bg-white/5 border-white/10 backdrop-blur-md'
                    }`}>
                        <div className="flex items-center gap-3">
                            {tenant.logoUrl ? (
                                <img src={tenant.logoUrl} alt={tenant.name} className="h-9 w-auto object-contain" />
                            ) : (
                                <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg" style={{ backgroundColor: primaryColor }}>
                                    {tenant.name.charAt(0)}
                                </div>
                            )}
                            <span className="text-lg font-bold text-white hidden sm:block">{tenant.name}</span>
                        </div>
                        <div className="hidden md:flex items-center gap-8">
                            {['الرئيسية', 'الدورات', 'تواصل معنا'].map((item, i) => (
                                <a key={i} href="#" className="text-sm font-medium text-white/70 hover:text-white transition-colors">{item}</a>
                            ))}
                        </div>
                        {currentUser ? (
                            <div className="flex items-center gap-3">
                                <Link href={getDashboardUrlForUser(currentUser)} className="px-4 py-2 rounded-xl font-bold text-white text-xs transition-all hover:opacity-90 hover:scale-105 flex items-center gap-1.5" style={{ backgroundColor: primaryColor }}>
                                    <LayoutDashboard size={14} />
                                    <span>لوحة التحكم</span>
                                </Link>
                                <button onClick={handleLogout} className="text-xs text-red-400 hover:text-red-300 font-bold px-2 py-1">خروج</button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-3">
                                <Link href="/login" className="text-sm text-white/70 hover:text-white transition-colors px-3 py-1.5">دخول</Link>
                                <Link href={`/register/student${subdomain ? `?subdomain=${subdomain}` : ''}`} className="px-5 py-2 rounded-xl font-bold text-white text-sm transition-all hover:opacity-90 hover:scale-105" style={{ backgroundColor: primaryColor }}>ابدأ الآن</Link>
                            </div>
                        )}
                    </div>
                </nav>
            )}

            {headerStyle === 'bold' && (
                <nav className={`fixed w-full z-50 transition-all duration-500 ${showAnnouncement ? 'top-10' : 'top-0'}`}
                    style={{ background: scrolled ? `linear-gradient(90deg, ${primaryColor}ee, ${primaryColor}99)` : `linear-gradient(90deg, ${primaryColor}cc, ${primaryColor}66)`, backdropFilter: 'blur(12px)' }}>
                    <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            {tenant.logoUrl ? (
                                <img src={tenant.logoUrl} alt={tenant.name} className="h-10 w-auto object-contain" />
                            ) : (
                                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white font-bold text-lg border border-white/30">
                                    {tenant.name.charAt(0)}
                                </div>
                            )}
                            <span className="text-xl font-black text-white">{tenant.name}</span>
                        </div>
                        <div className="hidden md:flex items-center gap-8">
                            {['الرئيسية', 'الدورات', 'تواصل معنا'].map((item, i) => (
                                <a key={i} href="#" className="text-sm font-bold text-white/90 hover:text-white transition-colors tracking-wide">{item}</a>
                            ))}
                        </div>
                        {currentUser ? (
                            <div className="flex items-center gap-3">
                                <Link href={getDashboardUrlForUser(currentUser)} className="px-5 py-2 rounded-xl font-bold text-sm bg-white transition-all hover:bg-white/90 hover:scale-105 flex items-center gap-1.5" style={{ color: primaryColor }}>
                                    <LayoutDashboard size={15} />
                                    <span>لوحة التحكم</span>
                                </Link>
                                <button onClick={handleLogout} className="text-xs text-white/80 hover:text-white font-bold px-2 py-1">خروج</button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-3">
                                <Link href="/login" className="text-sm text-white/80 hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-white/10">دخول</Link>
                                <Link href={`/register/student${subdomain ? `?subdomain=${subdomain}` : ''}`} className="px-5 py-2 rounded-xl font-bold text-sm bg-white transition-all hover:bg-white/90 hover:scale-105" style={{ color: primaryColor }}>اشترك الآن</Link>
                            </div>
                        )}
                    </div>
                </nav>
            )}

            {headerStyle === 'minimal' && (
                <nav className={`fixed w-full z-50 transition-all duration-500 ${showAnnouncement ? 'top-10' : 'top-0'} ${scrolled ? 'border-b border-white/10 py-3' : 'py-5'} bg-transparent`}>
                    <div className="max-w-7xl mx-auto px-8 flex items-center justify-between">
                        <span className="text-lg font-black text-white tracking-tight">{tenant.name}</span>
                        <div className="hidden md:flex items-center gap-10">
                            {['الرئيسية', 'الدورات', 'تواصل معنا'].map((item, i) => (
                                <a key={i} href="#" className="text-sm text-white/50 hover:text-white transition-colors">{item}</a>
                            ))}
                        </div>
                        {currentUser ? (
                            <div className="flex items-center gap-3">
                                <Link href={getDashboardUrlForUser(currentUser)} className="text-sm font-bold px-4 py-2 rounded-lg border transition-all hover:scale-105 flex items-center gap-1.5" style={{ borderColor: primaryColor, color: primaryColor }}>
                                    <LayoutDashboard size={15} />
                                    <span>لوحة التحكم</span>
                                </Link>
                                <button onClick={handleLogout} className="text-xs text-white/60 hover:text-white font-bold">خروج</button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-3">
                                <Link href="/login" className="text-sm text-white/60 hover:text-white transition-colors">دخول</Link>
                                <Link href={`/register/student${subdomain ? `?subdomain=${subdomain}` : ''}`} className="text-sm font-bold px-4 py-2 rounded-lg border transition-all hover:scale-105" style={{ borderColor: primaryColor, color: primaryColor }}>اشترك</Link>
                            </div>
                        )}
                    </div>
                </nav>
            )}

            {headerStyle === 'centered' && (
                <nav className={`fixed w-full z-50 transition-all duration-500 ${showAnnouncement ? 'top-10' : 'top-0'} ${scrolled ? 'bg-slate-950/90 backdrop-blur-xl py-3 shadow-md' : 'py-5 bg-transparent'}`}>
                    <div className="max-w-7xl mx-auto px-6 flex flex-col items-center gap-2">
                        <div className="flex items-center gap-3">
                            {tenant.logoUrl ? (
                                <img src={tenant.logoUrl} alt={tenant.name} className="h-10 w-auto object-contain" />
                            ) : (
                                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg" style={{ backgroundColor: primaryColor }}>
                                    {tenant.name.charAt(0)}
                                </div>
                            )}
                            <span className="text-xl font-black bg-clip-text text-transparent" style={{ backgroundImage: `linear-gradient(90deg, white, ${primaryColor})` }}>{tenant.name}</span>
                        </div>
                        <div className="hidden md:flex items-center gap-8 bg-white/5 px-6 py-1.5 rounded-full border border-white/10">
                            {['الرئيسية', 'الدورات', 'تواصل معنا'].map((item, i) => (
                                <a key={i} href="#" className="text-xs font-medium text-white/70 hover:text-white transition-colors">{item}</a>
                            ))}
                            <div className="w-px h-4 bg-white/10" />
                            {currentUser ? (
                                <Link href={getDashboardUrlForUser(currentUser)} className="text-xs font-bold px-3 py-1 rounded-full text-white" style={{ backgroundColor: primaryColor }}>لوحة التحكم</Link>
                            ) : (
                                <Link href={`/register/student${subdomain ? `?subdomain=${subdomain}` : ''}`} className="text-xs font-bold px-3 py-1 rounded-full text-white" style={{ backgroundColor: primaryColor }}>اشترك</Link>
                            )}
                        </div>
                    </div>
                </nav>
            )}

            {/* ── Hero Section ── */}
            <section className="relative pt-40 pb-20 lg:pt-52 lg:pb-32 px-6 overflow-hidden">
                <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">

                    {/* Visual */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, rotate: -2 }}
                        animate={{ opacity: 1, scale: 1, rotate: 0 }}
                        transition={{ duration: 1.2, ease: 'easeOut' }}
                        className="relative hidden lg:block order-last lg:order-first"
                    >
                        <div className="relative z-10 w-full aspect-[4/5] max-w-md mx-auto">
                            <div className="absolute inset-0 rounded-[3rem] blur-2xl opacity-20 animate-pulse"
                                style={{ background: `linear-gradient(to top right, ${primaryColor}, transparent)` }} />
                            <div className="relative h-full rounded-[3rem] overflow-hidden border border-white/10 shadow-2xl ring-1 ring-white/20">
                                <img src={heroImage} alt={tenant.name} className="w-full h-full object-cover transition-transform duration-[10s] hover:scale-110" />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                                <div className="absolute bottom-0 left-0 right-0 p-8">
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="flex -space-x-3 space-x-reverse">
                                            {[1, 2, 3].map(i => (
                                                <div key={i} className="w-8 h-8 rounded-full border-2 border-slate-950 flex items-center justify-center text-xs font-bold text-white"
                                                    style={{ backgroundColor: primaryColor }}>
                                                    <User size={12} />
                                                </div>
                                            ))}
                                        </div>
                                        <p className="text-white text-sm font-medium">+1000 طالب يثقون بنا</p>
                                    </div>
                                </div>

                                {/* Floating Card 1 */}
                                <motion.div
                                    animate={{ y: [0, -20, 0], rotate: [0, 2, 0] }}
                                    transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                                    className="absolute top-10 -right-12 bg-slate-900/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl shadow-2xl z-20 max-w-[180px]"
                                >
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="p-2 bg-green-500/20 rounded-lg text-green-400"><CheckCircle size={20} /></div>
                                        <span className="font-bold">معتمد</span>
                                    </div>
                                    <p className="text-xs text-slate-300">محتوى تعليمي مطابق للمعايير</p>
                                </motion.div>

                                {/* Floating Card 2 */}
                                <motion.div
                                    animate={{ y: [0, 20, 0], rotate: [0, -2, 0] }}
                                    transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                                    className="absolute bottom-20 -left-8 bg-slate-900/40 backdrop-blur-xl border border-white/10 p-5 rounded-2xl shadow-2xl z-20 flex items-center gap-4"
                                >
                                    <div className="text-center">
                                        <div className="text-yellow-400 font-bold text-2xl flex items-center gap-1 justify-center">
                                            4.9 <Star size={16} fill="currentColor" />
                                        </div>
                                        <p className="text-[10px] text-slate-400 uppercase tracking-widest">Rating</p>
                                    </div>
                                    <div className="w-px h-8 bg-white/10" />
                                    <div className="text-center">
                                        <div className="text-indigo-400 font-bold text-2xl">24/7</div>
                                        <p className="text-[10px] text-slate-400 uppercase tracking-widest">Support</p>
                                    </div>
                                </motion.div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Text Content */}
                    <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={staggerContainer}
                        className="text-right lg:pl-10 relative z-20"
                    >
                        <motion.div variants={fadeInUp}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border text-sm font-bold mb-8 backdrop-blur-sm"
                            style={{ backgroundColor: primaryColor + '1a', borderColor: primaryColor + '33', color: primaryColor }}>
                            <Sparkles size={16} className="fill-current animate-pulse" />
                            <span>{config.heroBadge || 'مستقبل التعليم الرقمي'}</span>
                        </motion.div>

                        <motion.h1 variants={fadeInUp}
                            className="text-6xl lg:text-8xl font-black text-white leading-[1.1] mb-8 tracking-tighter"
                            style={{ color: config.welcomeTitleColor || 'white' }}>
                            {welcomeTitle.split('\n').map((line: string, i: number) => (
                                <span key={i} className={`block ${i === 1 ? 'bg-clip-text text-transparent pb-2' : ''}`}
                                    style={i === 1 ? { backgroundImage: `linear-gradient(to right, ${primaryColor}, ${secondaryColor}, ${accentColor})` } : {}}>
                                    {line}
                                </span>
                            ))}
                        </motion.h1>

                        <motion.p variants={fadeInUp}
                            className="text-xl text-slate-400 leading-relaxed mb-12 max-w-2xl border-r-4 pr-6"
                            style={{ borderColor: primaryColor + '4d' }}>
                            {introText}
                        </motion.p>

                        <motion.div variants={fadeInUp} className="flex flex-wrap gap-4">
                            <Link href="/register/student"
                                className="px-10 py-5 text-white rounded-2xl font-bold hover:opacity-90 transition-all hover:scale-105 shadow-2xl flex items-center gap-3 group"
                                style={{ backgroundColor: primaryColor, boxShadow: `0 20px 40px ${primaryColor}4d` }}>
                                <Zap size={22} className="group-hover:text-yellow-300 transition-colors" />
                                <span>{buttonText}</span>
                            </Link>

                            {hasPromoVideo && (
                                <button
                                    onClick={() => setShowVideo(true)}
                                    className="px-10 py-5 bg-slate-800/50 border border-white/10 text-white rounded-2xl font-bold hover:bg-white/10 transition-all flex items-center gap-3 backdrop-blur-sm group"
                                >
                                    <div className="w-10 h-10 rounded-full flex items-center justify-center border-2 group-hover:scale-110 transition-transform"
                                        style={{ borderColor: primaryColor, backgroundColor: primaryColor + '1a' }}>
                                        <PlayCircle size={20} style={{ color: primaryColor }} />
                                    </div>
                                    <span>شاهد الفيديو</span>
                                </button>
                            )}

                            {!hasPromoVideo && (
                                <Link href="#courses" className="px-10 py-5 bg-slate-800/50 border border-white/10 text-white rounded-2xl font-bold hover:bg-white/10 transition-all flex items-center gap-3 backdrop-blur-sm group">
                                    <PlayCircle size={22} className="group-hover:text-indigo-400 transition-colors" />
                                    <span>تصفح الدورات</span>
                                </Link>
                            )}

                            {config.showGooglePlay && config.googlePlayLink && (
                                <a href={config.googlePlayLink} target="_blank" rel="noreferrer"
                                    className="px-10 py-5 bg-white text-slate-900 rounded-2xl font-bold hover:bg-slate-100 transition-all hover:scale-105 shadow-2xl flex items-center gap-3 group">
                                    <Download size={22} className="text-emerald-600 transition-transform group-hover:-translate-y-1" />
                                    <div className="text-right leading-tight">
                                        <span className="block text-[10px] font-medium text-slate-500 uppercase tracking-wider">احصل عليه من</span>
                                        <span className="block text-base">Google Play</span>
                                    </div>
                                </a>
                            )}
                        </motion.div>
                    </motion.div>
                </div>
            </section>

            {/* ── AI Generated Features ── */}
            {featuresList.length > 0 && (
                <section className="py-20 relative z-20">
                    <div className="max-w-7xl mx-auto px-6">
                        <div className="text-center mb-16">
                            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                                لماذا <span style={{ color: primaryColor }}>نحن؟</span>
                            </h2>
                            <div className="w-20 h-1 mx-auto rounded-full" style={{ backgroundColor: secondaryColor }}></div>
                        </div>
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {featuresList.map((feat: any, idx: number) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="bg-white/5 border border-white/10 p-8 rounded-3xl hover:-translate-y-2 transition-all hover:shadow-2xl"
                                    style={{ '--hover-shadow': `0 20px 40px ${primaryColor}20` } as any}
                                >
                                    <div className="w-14 h-14 rounded-2xl mb-6 flex items-center justify-center text-white shadow-lg"
                                        style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}>
                                        <Sparkles size={24} />
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-3">{feat.title}</h3>
                                    <p className="text-slate-400 leading-relaxed text-sm">{feat.description}</p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* ── Stats Bar ── */}
            {showStats && (
                <motion.section
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7 }}
                    className="py-12 px-6 relative z-20"
                >
                    <div className="max-w-4xl mx-auto">
                        <div className="grid grid-cols-3 gap-4 md:gap-8 bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-md">
                            {config.statsStudents && (
                                <div className="text-center">
                                    <div className="w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center"
                                        style={{ backgroundColor: primaryColor + '1a' }}>
                                        <Users size={22} style={{ color: primaryColor }} />
                                    </div>
                                    <p className="text-3xl font-black text-white mb-1">{config.statsStudents}</p>
                                    <p className="text-slate-400 text-sm">طالب</p>
                                </div>
                            )}
                            {config.statsYears && (
                                <div className="text-center border-r border-l border-white/10">
                                    <div className="w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center"
                                        style={{ backgroundColor: primaryColor + '1a' }}>
                                        <Clock size={22} style={{ color: primaryColor }} />
                                    </div>
                                    <p className="text-3xl font-black text-white mb-1">{config.statsYears}</p>
                                    <p className="text-slate-400 text-sm">سنة خبرة</p>
                                </div>
                            )}
                            {config.statsCourses && (
                                <div className="text-center">
                                    <div className="w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center"
                                        style={{ backgroundColor: primaryColor + '1a' }}>
                                        <GraduationCap size={22} style={{ color: primaryColor }} />
                                    </div>
                                    <p className="text-3xl font-black text-white mb-1">{config.statsCourses}</p>
                                    <p className="text-slate-400 text-sm">كورس</p>
                                </div>
                            )}
                        </div>
                    </div>
                </motion.section>
            )}

            {/* ── Courses Section ── */}
            <section id="courses" className="py-24 px-6 relative z-20">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-bold text-white mb-4">
                            الدورات <span style={{ color: primaryColor }}>المتاحة</span>
                        </h2>
                        <p className="text-slate-400 max-w-2xl mx-auto">
                            تصفح جميع الدورات التعليمية المتاحة لجميع الصفوف والمراحل الدراسية.
                        </p>
                    </div>

                    {!tenant.courses || tenant.courses.length === 0 ? (
                        <div className="text-center py-20 bg-white/5 rounded-3xl border border-white/5 backdrop-blur-sm">
                            <BookOpen size={48} className="mx-auto text-slate-600 mb-4" />
                            <h3 className="text-xl font-bold text-white mb-2">لا توجد دورات متاحة حالياً</h3>
                            <p className="text-slate-500">يرجى العودة لاحقاً للاطلاع على الدورات الجديدة.</p>
                        </div>
                    ) : (
                        <div className={`gap-6 ${
                            cardStyle === 'horizontal'
                                ? 'grid grid-cols-1 md:grid-cols-2'
                                : cardStyle === 'compact'
                                ? 'grid grid-cols-1 gap-3'
                                : 'grid md:grid-cols-2 lg:grid-cols-3'
                        }`}>
                            {tenant.courses.map((course: any, idx: number) => {
                                const courseLink = isLoggedIn
                                    ? `/student/dashboard?action=auto_handle&courseId=${course.id}`
                                    : `/register/student?redirect=/student/dashboard?action=auto_handle%26courseId=${course.id}`;
                                const thumb = course.thumbnail || 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&q=80&w=800';

                                // ─── DEFAULT card ───
                                if (cardStyle === 'default') return (
                                    <motion.div key={course.id} initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{duration:0.5,delay:idx*0.05}}
                                        className="group bg-slate-900 border border-white/10 rounded-3xl overflow-hidden hover:border-indigo-500/40 transition-all hover:-translate-y-2 hover:shadow-2xl flex flex-col"
                                    >
                                        <div className="relative h-48 overflow-hidden">
                                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent z-10" />
                                            <img src={thumb} alt={course.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                            <div className="absolute top-4 right-4 z-20 text-white text-xs font-bold px-3 py-1 rounded-full" style={{backgroundColor: primaryColor}}>{course.gradeLevel||'عام'}</div>
                                        </div>
                                        <div className="p-6 flex-1 flex flex-col">
                                            <h3 className="text-xl font-bold text-white mb-2 line-clamp-2">{course.title}</h3>
                                            <p className="text-slate-400 text-sm mb-4 line-clamp-3 flex-1">{course.description||'دورة تعليمية شاملة تغطي جميع الجوانب الأساسية للمادة بأسلوب مبسط وشيق.'}</p>
                                            <div className="flex items-center justify-between pt-4 border-t border-white/5 mt-auto">
                                                <div className="text-white font-bold text-lg">{course.price>0?`${course.price} ج.م`:'مجاني'}</div>
                                                <Link href={courseLink} className="px-5 py-2.5 border rounded-xl text-sm font-bold transition-all flex items-center gap-2" style={{backgroundColor:primaryColor+'1a',color:primaryColor,borderColor:primaryColor+'4d'}}>الاشتراك <ArrowRight size={16}/></Link>
                                            </div>
                                        </div>
                                    </motion.div>
                                );

                                // ─── HORIZONTAL card ───
                                if (cardStyle === 'horizontal') return (
                                    <motion.div key={course.id} initial={{opacity:0,x:-20}} whileInView={{opacity:1,x:0}} viewport={{once:true}} transition={{duration:0.5,delay:idx*0.05}}
                                        className="group flex flex-row bg-slate-900 border border-white/10 rounded-2xl overflow-hidden hover:border-white/20 transition-all hover:shadow-2xl hover:-translate-y-1"
                                    >
                                        <div className="relative w-40 flex-shrink-0 overflow-hidden">
                                            <img src={thumb} alt={course.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                            <div className="absolute inset-0 bg-gradient-to-l from-slate-900/60 to-transparent" />
                                        </div>
                                        <div className="flex-1 p-5 flex flex-col justify-between">
                                            <div>
                                                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full text-white mb-2 inline-block" style={{backgroundColor:primaryColor}}>{course.gradeLevel||'عام'}</span>
                                                <h3 className="text-base font-bold text-white mb-1 line-clamp-2">{course.title}</h3>
                                                <p className="text-slate-400 text-xs line-clamp-2">{course.description||'دورة تعليمية شاملة.'}</p>
                                            </div>
                                            <div className="flex items-center justify-between mt-3">
                                                <span className="text-white font-black text-base">{course.price>0?`${course.price} ج.م`:'مجاني'}</span>
                                                <Link href={courseLink} className="px-4 py-2 rounded-xl text-xs font-bold text-white transition-all hover:opacity-90 flex items-center gap-1" style={{backgroundColor:primaryColor}}>اشترك <ArrowRight size={14}/></Link>
                                            </div>
                                        </div>
                                    </motion.div>
                                );

                                // ─── GLASS card ───
                                if (cardStyle === 'glass') return (
                                    <motion.div key={course.id} initial={{opacity:0,scale:0.95}} whileInView={{opacity:1,scale:1}} viewport={{once:true}} transition={{duration:0.5,delay:idx*0.05}}
                                        className="group relative rounded-3xl overflow-hidden border border-white/10 hover:border-white/25 transition-all hover:-translate-y-2 hover:shadow-2xl flex flex-col"
                                        style={{background:`linear-gradient(135deg, ${primaryColor}15, transparent, ${secondaryColor}10)`, backdropFilter:'blur(12px)'}}
                                    >
                                        <div className="relative h-44 overflow-hidden">
                                            <img src={thumb} alt={course.title} className="w-full h-full object-cover opacity-70 transition-transform duration-700 group-hover:scale-110" />
                                            <div className="absolute inset-0" style={{background:`linear-gradient(to bottom, transparent, ${primaryColor}22, rgba(0,0,0,0.7))`}} />
                                            <div className="absolute top-3 right-3 backdrop-blur-sm bg-white/10 border border-white/20 text-white text-[11px] font-bold px-2.5 py-1 rounded-full">{course.gradeLevel||'عام'}</div>
                                        </div>
                                        <div className="p-5 flex-1 flex flex-col backdrop-blur-sm">
                                            <h3 className="text-lg font-bold text-white mb-2 line-clamp-2">{course.title}</h3>
                                            <p className="text-white/60 text-sm mb-4 line-clamp-2 flex-1">{course.description||'دورة تعليمية شاملة.'}</p>
                                            <div className="flex items-center justify-between pt-3 border-t border-white/10">
                                                <span className="font-black text-white text-base">{course.price>0?`${course.price} ج.م`:'مجاني'}</span>
                                                <Link href={courseLink} className="px-4 py-2 rounded-xl text-sm font-bold text-white transition-all hover:scale-105 flex items-center gap-1.5" style={{backgroundColor:primaryColor+'cc',backdropFilter:'blur(8px)'}}>اشترك <ArrowRight size={14}/></Link>
                                            </div>
                                        </div>
                                    </motion.div>
                                );

                                // ─── GRADIENT card ───
                                if (cardStyle === 'gradient') return (
                                    <motion.div key={course.id} initial={{opacity:0,y:30}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{duration:0.5,delay:idx*0.05}}
                                        className="group relative rounded-3xl overflow-hidden transition-all hover:-translate-y-2 hover:shadow-2xl flex flex-col"
                                        style={{background:idx%3===0?`linear-gradient(135deg, ${primaryColor}dd, ${secondaryColor}99)`:idx%3===1?`linear-gradient(135deg, ${secondaryColor}cc, ${accentColor}88)`:`linear-gradient(135deg, ${accentColor}99, ${primaryColor}cc)`}}
                                    >
                                        <div className="relative h-40 overflow-hidden">
                                            <img src={thumb} alt={course.title} className="w-full h-full object-cover opacity-30 transition-transform duration-700 group-hover:scale-110" />
                                            <div className="absolute inset-0 flex items-end p-4">
                                                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-sm text-white border border-white/20">{course.gradeLevel||'عام'}</span>
                                            </div>
                                        </div>
                                        <div className="p-5 flex-1 flex flex-col">
                                            <h3 className="text-lg font-black text-white mb-2 line-clamp-2 drop-shadow-sm">{course.title}</h3>
                                            <p className="text-white/75 text-sm mb-4 line-clamp-2 flex-1">{course.description||'دورة تعليمية شاملة.'}</p>
                                            <div className="flex items-center justify-between">
                                                <span className="font-black text-white text-xl">{course.price>0?`${course.price}`:'مجاني'}{course.price>0&&<span className="text-sm font-normal mr-1">ج.م</span>}</span>
                                                <Link href={courseLink} className="px-5 py-2.5 rounded-xl text-sm font-bold bg-white transition-all hover:scale-105 flex items-center gap-1.5 shadow-lg" style={{color:primaryColor}}>اشترك <ArrowRight size={14}/></Link>
                                            </div>
                                        </div>
                                    </motion.div>
                                );

                                // ─── COMPACT card ───
                                return (
                                    <motion.div key={course.id} initial={{opacity:0,x:20}} whileInView={{opacity:1,x:0}} viewport={{once:true}} transition={{duration:0.4,delay:idx*0.04}}
                                        className="group flex items-center gap-4 p-4 bg-slate-900/60 border border-white/10 rounded-2xl hover:bg-slate-900 hover:border-white/20 transition-all hover:shadow-xl"
                                    >
                                        <div className="w-14 h-14 rounded-xl flex-shrink-0 flex items-center justify-center text-white font-black text-lg shadow-lg relative overflow-hidden"
                                            style={{background:`linear-gradient(135deg, ${primaryColor}, ${primaryColor}99)`}}>
                                            <BookOpen size={22} className="text-white/80" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-0.5">
                                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full text-white" style={{backgroundColor:primaryColor+'80'}}>{course.gradeLevel||'عام'}</span>
                                            </div>
                                            <h3 className="text-sm font-bold text-white line-clamp-1">{course.title}</h3>
                                            <p className="text-slate-500 text-xs line-clamp-1 mt-0.5">{course.description||'دورة تعليمية شاملة.'}</p>
                                        </div>
                                        <div className="flex flex-col items-end gap-2 flex-shrink-0">
                                            <span className="text-white font-black text-sm">{course.price>0?`${course.price}ج.م`:'مجاني'}</span>
                                            <Link href={courseLink} className="px-3 py-1.5 rounded-lg text-xs font-bold text-white transition-all hover:opacity-90 flex items-center gap-1" style={{backgroundColor:primaryColor}}>اشترك <ArrowRight size={12}/></Link>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            {/* ── Footer ── */}
            {config.showFooter !== false && (
                <footer className="border-t border-white/10 bg-slate-950 pt-20 pb-10 relative z-20">
                    <div className="absolute inset-x-0 top-0 h-px" style={{ background: `linear-gradient(to right, transparent, ${primaryColor}80, transparent)` }} />
                    <div className="max-w-7xl mx-auto px-6">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
                            <div className="md:col-span-2">
                                <div className="flex items-center gap-4 mb-6 group">
                                    {tenant.logoUrl ? (
                                        <img src={tenant.logoUrl} alt={tenant.name} className="h-10 w-auto object-contain grayscale group-hover:grayscale-0 transition-all duration-500" />
                                    ) : (
                                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shadow-lg group-hover:scale-110 transition-transform"
                                            style={{ backgroundColor: primaryColor }}>
                                            {tenant.name.charAt(0)}
                                        </div>
                                    )}
                                    <span className="text-2xl font-black text-white">{tenant.name}</span>
                                </div>
                                <p className="text-slate-400 leading-relaxed max-w-sm mb-8">
                                    {footerText}
                                </p>
                                {config.showSocialLinks !== false && config.social && (
                                    <div className="flex flex-wrap items-center gap-3">
                                        {[
                                            { key: 'facebook', Icon: Facebook, hoverBg: '#1877f2' },
                                            { key: 'twitter', Icon: Twitter, hoverBg: '#1da1f2' },
                                            { key: 'instagram', Icon: Instagram, hoverBg: '#e1306c' },
                                            { key: 'youtube', Icon: Youtube, hoverBg: '#ff0000' },
                                            { key: 'linkedin', Icon: Linkedin, hoverBg: '#0a66c2' },
                                            { key: 'website', Icon: Globe, hoverBg: '#0d9488' },
                                        ].filter(s => config.social[s.key]).map(({ key, Icon }) => (
                                            <a key={key} href={config.social[key]} target="_blank" rel="noreferrer"
                                                className="w-10 h-10 rounded-full bg-slate-900 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-all hover:scale-110 hover:-translate-y-1 shadow-xl"
                                                style={{ '--hover-bg': primaryColor } as any}>
                                                <Icon size={18} />
                                            </a>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div>
                                <h4 className="text-white font-bold mb-6 flex items-center gap-2">
                                    <Shield size={18} style={{ color: primaryColor }} /> روابط هامة
                                </h4>
                                <ul className="space-y-4 text-slate-400 font-medium">
                                    {[
                                        { href: '/terms', label: 'حقوق الملكية' },
                                        { href: '/terms', label: 'شروط الاستخدام' },
                                        { href: '/register/student', label: 'إنشاء حساب' },
                                    ].map((item, i) => (
                                        <li key={i}>
                                            <Link href={item.href} className="hover:text-white transition-all flex items-center gap-2 group">
                                                <ArrowRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity -ml-4 group-hover:ml-0" style={{ color: primaryColor }} />
                                                {item.label}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div>
                                <h4 className="text-white font-bold mb-6 flex items-center gap-2">
                                    <Globe size={18} style={{ color: primaryColor }} /> تواصل و دعم
                                </h4>
                                <div className="bg-slate-900/50 border border-white/5 rounded-2xl p-5 backdrop-blur-sm">
                                    <p className="text-sm text-slate-400 mb-4 leading-relaxed">فريق الدعم الفني جاهز للرد على استفساراتكم.</p>
                                    {(showWhatsapp || tenant.mobileNumber) && (
                                        <a
                                            href={showWhatsapp ? whatsappLink : `https://wa.me/${tenant.mobileNumber?.replace(/^0/, '20')}`}
                                            target="_blank" rel="noreferrer"
                                            className="w-full flex justify-center items-center gap-2 bg-green-600/20 text-green-400 border border-green-500/30 rounded-xl py-2 hover:bg-green-600 hover:text-white transition-all font-bold text-sm"
                                        >
                                            <MessageCircle size={16} /> واتساب
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-slate-500">
                            <p>© {new Date().getFullYear()} {tenant.name}. جميع الحقوق محفوظة.</p>
                            <div className="flex items-center gap-3 bg-white/5 hover:bg-white/10 px-4 py-2 rounded-full border border-white/5 hover:border-orange-500/30 transition-all duration-300">
                                <span className="text-slate-400 flex items-center gap-1.5">
                                    تم التطوير بكل <span className="text-red-500 text-lg animate-pulse">❤</span> بواسطة
                                </span>
                                <div className="flex items-center gap-2 group cursor-default" itemScope itemType="https://schema.org/Person">
                                    <meta itemProp="name" content="ياسين صبري العوامي - Yasseen Sabry Elawamy" />
                                    <img src="/yassin-developer.png" alt="ياسين صبري العوامي Yasseen Sabry Elawamy" className="w-6 h-6 rounded-full object-cover border border-slate-600 group-hover:border-orange-400 transition-all" itemProp="image" />
                                    <span className="font-bold text-slate-300 group-hover:text-orange-400 transition-colors">Yasseen Sabry</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </footer>
            )}

            {/* ── WhatsApp Float Button ── */}
            {showWhatsapp && (
                <motion.a
                    href={whatsappLink}
                    target="_blank"
                    rel="noreferrer"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 2, type: 'spring', stiffness: 200 }}
                    className="fixed bottom-6 left-6 z-50 w-14 h-14 bg-green-500 rounded-full flex items-center justify-center shadow-2xl shadow-green-500/40 hover:bg-green-400 hover:scale-110 transition-all"
                    title="تواصل معنا على واتساب"
                >
                    <MessageCircle size={28} className="text-white" fill="white" />
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full animate-ping" />
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full" />
                </motion.a>
            )}

            {/* ── Video Modal ── */}
            <AnimatePresence>
                {showVideo && hasPromoVideo && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
                        onClick={() => setShowVideo(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.8, opacity: 0 }}
                            transition={{ type: 'spring', stiffness: 200 }}
                            className="relative w-full max-w-4xl aspect-video rounded-3xl overflow-hidden shadow-2xl border border-white/10"
                            onClick={e => e.stopPropagation()}
                        >
                            <iframe
                                src={getEmbedUrl(config.promoVideoUrl)}
                                className="w-full h-full"
                                allow="autoplay; fullscreen"
                                allowFullScreen
                            />
                            <button
                                onClick={() => setShowVideo(false)}
                                className="absolute top-4 right-4 w-10 h-10 bg-black/60 hover:bg-black/80 rounded-full flex items-center justify-center text-white transition-all hover:scale-110"
                            >
                                <X size={20} />
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
