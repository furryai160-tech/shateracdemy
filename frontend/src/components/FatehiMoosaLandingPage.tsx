'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
    BookOpen, Search, PlayCircle, Star, Users, ChevronLeft,
    Award, BookMarked, ScrollText, CheckCircle2, Moon, LibraryBig, MessageCircle,
    Copy, Check, Sparkles, AlertCircle,
    Volume2, Compass, RefreshCw
} from 'lucide-react';
import { fetchAPI } from '../lib/api';
import { getStoredToken, getStoredUser, clearAuthSession, getDashboardUrlForUser } from '../lib/auth';

interface Course {
    id: string | number;
    title: string;
    subject?: string;
    gradeLevel?: string;
    thumbnail?: string;
    price?: string | number;
    description?: string;
    lessons?: unknown[];
    isPublished?: boolean;
}

interface Tenant {
    id: string | number;
    logoUrl?: string;
    courses?: Course[];
}


const SUBJECTS = [
    { id: 'all', name: 'الكل' },
    { id: 'قرآن', name: 'القرآن الكريم' },
    { id: 'تفسير', name: 'تفسير' },
    { id: 'حديث', name: 'حديث شريف' },
    { id: 'توحيد', name: 'توحيد' },
    { id: 'ميراث', name: 'ميراث' },
    { id: 'فقه حنبلي', name: 'فقه حنبلي' },
    { id: 'فقه حنفي', name: 'فقه حنفي' },
    { id: 'فقه شافعي', name: 'فقه شافعي' },
    { id: 'فقه مالكي', name: 'فقه مالكي' },
];

const GRADES = [
    { id: 'all', name: 'جميع الصفوف الدراسية' },
    { id: 'PREP_1', name: 'الأول الإعدادي' },
    { id: 'PREP_2', name: 'الثاني الإعدادي' },
    { id: 'PREP_3', name: 'الثالث الإعدادي' },
    { id: 'SEC_1', name: 'الأول الثانوي' },
    { id: 'SEC_2', name: 'الثاني الثانوي' },
    { id: 'SEC_3', name: 'الثالث الثانوي' },
];

const FEATURES = [
    {
        icon: <BookMarked className="w-8 h-8 text-amber-400" />,
        title: "مناهج أزهرية متكاملة",
        desc: "شرح شامل لجميع العلوم الشرعية المقررة على طلاب الأزهر الشريف بمختلف المذاهب الفقهية الأربعة مع تبسيط الاستدلال."
    },
    {
        icon: <ScrollText className="w-8 h-8 text-amber-400" />,
        title: "تأصيل شرعي وتيسير فقهي",
        desc: "نربط فروع الفقه بأصولها بأسلوب تعليمي حديث يجمع بين الرصانة العلمية والسهولة التوضيحية لضمان رسوخ الفهم."
    },
    {
        icon: <CheckCircle2 className="w-8 h-8 text-amber-400" />,
        title: "تدريب مستمر وامتحانات مكثفة",
        desc: "تطبيقات ونماذج تحاكي تماماً امتحانات الشهادة الثانوية والإعدادية الأزهرية لتمكين الطلاب من نيل الدرجة النهائية."
    },
];

const DAILY_QUOTES = [
    {
        type: 'آية قرآنيّة',
        text: 'يَرْفَعِ اللَّهُ الَّذِينَ آمَنُوا مِنكُمْ وَالَّذِينَ أُوتُوا الْعِلْمَ دَرَجَاتٍ ۚ وَاللَّهُ بِمَا تَعْمَلُونَ خَبِيرٌ',
        source: 'سورة المجادلة - الآية 11',
        explanation: 'حث كريم من الله سبحانه وتعالى على طلب العلم والتميز فيه، مبيناً أن العلم والتقوى هما أساس الرفعة في الدنيا والآخرة.',
        audioUrl: 'https://everyayah.com/data/Alafasy_128kbps/058011.mp3'
    },
    {
        type: 'آية قرآنيّة',
        text: 'وَقُل رَّبِّ زِدْنِي عِلْمًا',
        source: 'سورة طه - الآية 114',
        explanation: 'أمر إلهي لنبينا محمد ﷺ وجميع المسلمين بالدعاء المستمر والطلب الدائم من الله لزيادة العلم والتحصيل النافع.',
        audioUrl: 'https://everyayah.com/data/Alafasy_128kbps/020114.mp3'
    },
    {
        type: 'آية قرآنيّة',
        text: 'إِنَّمَا يَخْشَى اللَّهَ مِنْ عِبَادِهِ الْعُلَمَاءُ ۗ إِنَّ اللَّهَ عَزِيزٌ غَفُورٌ',
        source: 'سورة فاطر - الآية 28',
        explanation: 'يبين المولى عز وجل أن العلماء هم أكثر عباده خشية ومهابة له وامتثالاً لأوامره بسبب عميق معرفتهم بعظمته وقدرته سبحانه وتعالى.',
        audioUrl: 'https://everyayah.com/data/Alafasy_128kbps/035028.mp3'
    }
];



export default function FatehiMoosaLandingPage({ tenant, subdomain }: { tenant: Tenant, subdomain: string }) {
    const [courses, setCourses] = useState<Course[]>([]);
    const [activeSubject, setActiveSubject] = useState('all');
    const [activeGrade, setActiveGrade] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [scrolled, setScrolled] = useState(false);

    // Dynamic Islamic Quote States
    const [quoteIndex, setQuoteIndex] = useState(0);
    const [copied, setCopied] = useState(false);
    const [isPlayingSound, setIsPlayingSound] = useState(false);
    const activeAudioRef = useRef<HTMLAudioElement | null>(null);

    const currentQuote = DAILY_QUOTES[quoteIndex] || DAILY_QUOTES[0];
    const [currentUser, setCurrentUser] = useState<any>(null);

    useEffect(() => {
        const syncAuth = () => {
            const token = getStoredToken();
            const user = getStoredUser();
            if (token && user) setCurrentUser(user);
            else setCurrentUser(null);
        };
        syncAuth();
        window.addEventListener('authChanged', syncAuth);
        return () => window.removeEventListener('authChanged', syncAuth);
    }, []);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        fetchAPI(`/courses?tenantId=${tenant.id}`)
            .then(data => {
                const published = (data as Course[]).filter((c: Course) => c.isPublished !== false);
                setCourses(published);
                setIsLoading(false);
            })
            .catch(() => {
                if (tenant?.courses) setCourses(tenant.courses);
                setIsLoading(false);
            });
    }, [tenant.id, tenant.courses]);

    // Filtering logic
    const filteredCourses = courses.filter(course => {
        if (searchQuery && !course.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
        if (activeSubject !== 'all') {
            const courseSubject = course.subject || '';
            if (!courseSubject.includes(activeSubject) && !course.title.includes(activeSubject)) return false;
        }
        if (activeGrade !== 'all') {
            const courseGrade = course.gradeLevel || '';
            if (!courseGrade.includes(activeGrade)) return false;
        }
        return true;
    });

    // Copy Quote Function
    const handleCopyQuote = (text: string, source: string) => {
        navigator.clipboard.writeText(`"${text}" - [${source}]`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    // Play Audio via HTML5 Audio with SpeechSynthesis fallback
    const handlePlayAudio = () => {
        // 1. If currently playing an Mp3 audio, stop it
        if (activeAudioRef.current) {
            activeAudioRef.current.pause();
            activeAudioRef.current = null;
            setIsPlayingSound(false);
            return;
        }

        // 2. If currently speaking via SpeechSynthesis, stop it
        if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.speaking) {
            window.speechSynthesis.cancel();
            setIsPlayingSound(false);
            return;
        }

        const quote = currentQuote;

        // Use real Mp3 URL (like Alafasy Quran recitation) or Google TTS for high-quality Arabic pronunciation
        const audioUrl = quote.audioUrl || `https://translate.google.com/translate_tts?ie=UTF-8&tl=ar&client=tw-ob&q=${encodeURIComponent(quote.text)}`;

        try {
            const audio = new Audio(audioUrl);
            audio.onplay = () => setIsPlayingSound(true);
            audio.onended = () => {
                setIsPlayingSound(false);
                activeAudioRef.current = null;
            };
            audio.onerror = () => {
                setIsPlayingSound(false);
                activeAudioRef.current = null;
                // Fallback to SpeechSynthesis if mp3 fails
                playTTS(quote.text);
            };
            audio.play().then(() => {
                activeAudioRef.current = audio;
            }).catch((err) => {
                console.warn("Autoplay blocked or audio error, falling back to SpeechSynthesis: ", err);
                playTTS(quote.text);
            });
        } catch (e) {
            console.error("Audio initialization error: ", e);
            playTTS(quote.text);
        }
    };

    const playTTS = (text: string) => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            if (window.speechSynthesis.speaking) {
                window.speechSynthesis.cancel();
                setIsPlayingSound(false);
                return;
            }

            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'ar-SA';
            utterance.pitch = 0.95;
            utterance.rate = 0.82;

            utterance.onstart = () => setIsPlayingSound(true);
            utterance.onend = () => setIsPlayingSound(false);
            utterance.onerror = () => setIsPlayingSound(false);

            window.speechSynthesis.speak(utterance);
        } else {
            // Simulated play
            setIsPlayingSound(true);
            setTimeout(() => setIsPlayingSound(false), 3000);
        }
    };

    // Warm up TTS voices list & clean up audio on unmount
    useEffect(() => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.getVoices();
        }
        return () => {
            if (activeAudioRef.current) {
                activeAudioRef.current.pause();
            }
            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                window.speechSynthesis.cancel();
            }
        };
    }, []);



    return (
        <div className="min-h-screen bg-[#031410] font-sans text-emerald-50 selection:bg-amber-500/30 overflow-x-hidden" dir="rtl">
            {/* Inject Google Fonts */}
            <style dangerouslySetInnerHTML={{
                __html: `
                @import url('https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400;1,700&family=Cairo:wght@200..1000&family=Tajawal:wght@200..900&display=swap');
                
                .font-amiri {
                    font-family: 'Amiri', serif;
                }
                .font-tajawal {
                    font-family: 'Tajawal', sans-serif;
                }
                .font-cairo {
                    font-family: 'Cairo', sans-serif;
                }
                .arabesque-bg {
                    background-image: url('https://www.transparenttextures.com/patterns/arabesque.png');
                }
            ` }} />

            {/* Navbar */}
            <nav className={`fixed w-full z-50 transition-all duration-500 font-tajawal ${scrolled ? 'bg-[#031410]/90 backdrop-blur-xl border-b border-amber-500/10 py-3 shadow-2xl' : 'bg-transparent py-6'}`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="relative group">
                            <div className="absolute -inset-1 bg-gradient-to-r from-amber-400 to-emerald-500 rounded-full blur opacity-40 group-hover:opacity-75 transition duration-500"></div>
                            <div className="relative w-12 h-12 rounded-full bg-[#05261e] flex items-center justify-center overflow-hidden border border-amber-500/20">
                                {tenant.logoUrl ? (
                                    <img src={tenant.logoUrl} alt="Logo" className="w-full h-full object-cover" />
                                ) : (
                                    <LibraryBig className="text-amber-400 w-6 h-6 animate-pulse" />
                                )}
                            </div>
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-white tracking-wide font-tajawal flex items-center gap-2">
                                منصة فتحي موسى
                                <Sparkles className="w-4 h-4 text-amber-400" />
                            </h1>
                            <p className="text-xs text-amber-400/80 font-medium tracking-wider">خبير العلوم الشرعية بالأزهر الشريف</p>
                        </div>
                    </div>
                    <div className="flex gap-4 items-center">
                        {currentUser ? (
                            <>
                                <Link href={getDashboardUrlForUser(currentUser)} className="relative group overflow-hidden rounded-xl px-5 py-2 sm:px-6 sm:py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 text-[#031410] font-black shadow-[0_0_20px_rgba(245,158,11,0.2)] hover:shadow-[0_0_30px_rgba(245,158,11,0.5)] hover:scale-105 transition-all text-sm sm:text-base flex items-center gap-2">
                                    <span>لوحة التحكم</span>
                                    <ChevronLeft size={16} />
                                </Link>
                                <button onClick={() => clearAuthSession()} className="px-3 py-1.5 text-xs text-amber-300 hover:text-red-400 font-bold transition-colors">
                                    تسجيل الخروج
                                </button>
                            </>
                        ) : (
                            <>
                                <Link href="/login" className="px-5 py-2 text-slate-300 hover:text-white font-bold transition-colors flex items-center text-sm sm:text-base">
                                    تسجيل الدخول
                                </Link>
                                <Link href={`/register/student?subdomain=${subdomain}`} className="relative group overflow-hidden rounded-xl px-5 py-2 sm:px-6 sm:py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 text-[#031410] font-black shadow-[0_0_20px_rgba(245,158,11,0.2)] hover:shadow-[0_0_30px_rgba(245,158,11,0.5)] hover:scale-105 transition-all text-sm sm:text-base">
                                    <span className="relative z-10 flex items-center gap-2">ابدأ الآن <ChevronLeft size={16} /></span>
                                    <div className="absolute inset-0 bg-white/20 transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-in-out"></div>
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </nav>

            {/* Premium Hero Section */}
            <header className="relative pt-32 pb-20 lg:pt-56 lg:pb-40 overflow-hidden arabesque-bg bg-blend-overlay opacity-95">
                <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/40 via-[#031410] to-[#031410] z-0"></div>

                {/* Glowing Orbs */}
                <div className="absolute top-[10%] right-[10%] w-[500px] h-[500px] rounded-full bg-emerald-600/10 blur-[150px] mix-blend-screen pointer-events-none"></div>
                <div className="absolute bottom-[10%] left-[5%] w-[600px] h-[600px] rounded-full bg-amber-500/5 blur-[150px] mix-blend-screen pointer-events-none"></div>

                {/* Floating Elements */}
                <motion.div animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }} className="absolute top-40 right-20 text-emerald-800/20 pointer-events-none hidden lg:block">
                    <Moon size={120} />
                </motion.div>
                <motion.div animate={{ y: [0, 30, 0], rotate: [0, -10, 0] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }} className="absolute bottom-40 left-20 text-amber-500/5 pointer-events-none hidden lg:block">
                    <LibraryBig size={180} />
                </motion.div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="flex flex-col lg:flex-row items-center gap-16">
                        {/* Text Content */}
                        <motion.div
                            className="w-full lg:w-3/5 text-center lg:text-right"
                            initial={{ opacity: 0, x: 50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                        >
                            <motion.div
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.3 }}
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-amber-500/20 text-amber-400 font-bold text-sm mb-8 backdrop-blur-md shadow-[0_0_20px_rgba(245,158,11,0.05)] font-tajawal"
                            >
                                <Award size={18} className="text-amber-500" /> البوابة الذهبية لطلاب الأزهر الشريف
                            </motion.div>

                            <h2 className="text-4xl lg:text-7xl font-bold font-amiri mb-8 leading-[1.3] text-white">
                                تفقه في دينك مع <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-amber-200 drop-shadow-[0_0_20px_rgba(245,158,11,0.25)]">
                                    الأستاذ فتحي موسى
                                </span>
                            </h2>

                            <p className="text-lg sm:text-xl text-emerald-100/90 mb-10 leading-relaxed font-tajawal max-w-2xl mx-auto lg:mx-0 font-medium">
                                رحلتك لإتقان علوم الشريعة وتأصيل العقيدة والفقه والمواريث بأرقى أسلوب تعليمي أزهري. شروحات مفصلة، تطبيقات عملية، وخبرة أكاديمية طويلة تضمن لك الدرجة النهائية.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-5 justify-center lg:justify-start font-tajawal">
                                <a href="#courses" className="relative group px-8 py-4 bg-gradient-to-r from-amber-500 to-amber-600 text-[#031410] font-black text-lg rounded-2xl transition-all hover:scale-105 shadow-[0_0_30px_rgba(245,158,11,0.25)] overflow-hidden">
                                    <span className="relative z-10 flex items-center justify-center gap-2">تصفح المناهج والكتب <ChevronLeft size={20} /></span>
                                    <div className="absolute inset-0 bg-white/20 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out"></div>
                                </a>
                                <div className="flex items-center gap-4 px-6 py-4 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl">
                                    <div className="flex -space-x-3 -space-x-reverse">
                                        {[1, 2, 3, 4].map(i => (
                                            <div key={i} className={`w-10 h-10 rounded-full border-2 border-[#031410] bg-emerald-700 flex items-center justify-center overflow-hidden shadow-lg`}>
                                                <img src={`https://i.pravatar.cc/100?img=${i + 25}`} alt="Student" className="w-full h-full object-cover" />
                                            </div>
                                        ))}
                                    </div>
                                    <div className="text-right">
                                        <div className="flex text-amber-400 mb-1"><Star size={14} fill="currentColor" /><Star size={14} fill="currentColor" /><Star size={14} fill="currentColor" /><Star size={14} fill="currentColor" /><Star size={14} fill="currentColor" /></div>
                                        <span className="text-slate-300 font-bold text-xs sm:text-sm font-cairo">انضم لـ +5000 طالب أزهري متفوق</span>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Image Showcase */}
                        <motion.div
                            className="w-full lg:w-2/5 relative"
                            initial={{ opacity: 0, x: -50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                        >
                            <div className="relative rounded-[2.5rem] overflow-hidden p-1.5">
                                {/* Gold glowing border */}
                                <div className="absolute inset-0 bg-gradient-to-br from-amber-400 via-emerald-600 to-[#031410] opacity-40 animate-pulse rounded-[2.5rem]"></div>

                                <div className="relative bg-[#05261e] rounded-[2.4rem] overflow-hidden aspect-[4/5] shadow-2xl">
                                    <img
                                        src="/fathy-moosa.jpg"
                                        alt="الأستاذ فتحي موسى"
                                        className="w-full h-full object-cover object-top opacity-95 transition-all duration-700 hover:scale-[1.03]"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#031410] via-[#031410]/40 to-transparent"></div>

                                    {/* Overlay Badge */}
                                    <div className="absolute bottom-8 right-8 left-8">
                                        <div className="bg-[#031410]/95 backdrop-blur-2xl border border-amber-500/20 p-6 rounded-2xl shadow-2xl">
                                            <div className="flex items-center gap-4">
                                                <div className="w-14 h-14 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center text-[#031410] font-black text-2xl font-amiri shadow-lg">
                                                    ش
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-white font-bold text-lg font-tajawal">أ. فتحي موسى</p>
                                                    <p className="text-amber-400/90 text-sm font-medium font-cairo">خبير تدريس المواد الشرعية بالأزهر الشريف</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Floating Curriculums Stats */}
                            <motion.div
                                animate={{ y: [0, -15, 0] }}
                                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                                className="absolute -left-6 top-20 bg-[#05261e]/90 backdrop-blur-xl border border-amber-500/10 p-4 rounded-2xl shadow-2xl items-center gap-4 hidden sm:flex font-tajawal"
                            >
                                <div className="w-12 h-12 bg-amber-500/10 rounded-full flex items-center justify-center border border-amber-500/20">
                                    <ScrollText className="w-6 h-6 text-amber-400" />
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-emerald-300">مناهج الأزهر</p>
                                    <p className="text-sm font-bold text-white">4 مذاهب فقهية معتمدة</p>
                                </div>
                            </motion.div>
                        </motion.div>
                    </div>
                </div>
            </header>

            {/* Interactive Section: Daily Verse & Hadith */}
            <section className="relative py-24 bg-[#020e0b] border-t border-b border-amber-500/5">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-emerald-950/20 via-transparent to-transparent pointer-events-none"></div>
                <div className="max-w-3xl mx-auto px-4 sm:px-6 relative z-10 text-center">

                    <div>
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 text-amber-400 font-bold text-sm mb-6 border border-amber-500/20 font-tajawal">
                            <Compass className="w-4 h-4" /> قبسات ونفحات إيمانية
                        </div>
                        <h3 className="text-3xl font-bold font-amiri text-white mb-6">آية وحديث اليوم</h3>
                        <p className="text-emerald-100/60 font-tajawal leading-relaxed mb-8 max-w-2xl mx-auto">
                            قبسات مختارة يومياً من كتاب الله تعالى وسنة رسوله ﷺ لتنير طريق علمك وعملك. يمكنك نسخها ومشاركتها مع زملائك لنيل الأجر والثواب.
                        </p>
                    </div>

                    <div className="bg-[#031410] border border-amber-500/10 rounded-3xl p-8 relative overflow-hidden shadow-2xl text-right">
                        <div className="absolute top-0 left-0 w-24 h-24 bg-amber-500/5 rounded-br-full pointer-events-none"></div>

                        <div className="flex justify-between items-center mb-6">
                            <span className="px-4 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-bold text-xs font-tajawal border border-emerald-500/20">
                                {currentQuote.type}
                            </span>
                            <div className="flex gap-2">
                                <button
                                    onClick={handlePlayAudio}
                                    className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 text-emerald-400 hover:text-white flex items-center justify-center transition-all border border-white/5"
                                    title="استماع للآية/الحديث"
                                >
                                    <Volume2 className={`w-5 h-5 ${isPlayingSound ? 'animate-bounce' : ''}`} />
                                </button>
                                <button
                                    onClick={() => handleCopyQuote(currentQuote.text, currentQuote.source)}
                                    className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 text-amber-400 hover:text-white flex items-center justify-center transition-all border border-white/5"
                                    title="نسخ النص"
                                >
                                    {copied ? <Check className="w-5 h-5 text-emerald-400" /> : <Copy className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        <blockquote className="text-center mb-6 relative">
                            <span className="absolute -top-6 -right-6 text-7xl font-serif text-amber-500/10 pointer-events-none">“</span>
                            <p className="text-2xl font-bold font-amiri leading-loose text-white px-4">
                                {currentQuote.text}
                            </p>
                            <cite className="block mt-4 text-sm font-tajawal text-amber-400/90 font-bold not-italic">
                                — {currentQuote.source}
                            </cite>
                        </blockquote>

                        <div className="border-t border-white/5 pt-6 mt-6">
                            <h4 className="text-xs font-bold text-emerald-300 mb-2 font-tajawal flex items-center gap-1.5">
                                <AlertCircle className="w-3.5 h-3.5" /> الفائدة والتعليق:
                            </h4>
                            <p className="text-sm font-cairo text-emerald-100/70 leading-relaxed">
                                {currentQuote.explanation}
                            </p>
                        </div>

                        <div className="mt-8 flex justify-center">
                            <button
                                onClick={() => {
                                    if (activeAudioRef.current) {
                                        activeAudioRef.current.pause();
                                        activeAudioRef.current = null;
                                    }
                                    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                                        window.speechSynthesis.cancel();
                                    }
                                    setIsPlayingSound(false);
                                    setQuoteIndex(prev => (prev + 1) % DAILY_QUOTES.length);
                                }}
                                className="px-6 py-2.5 rounded-xl bg-white/5 hover:bg-amber-500 text-white hover:text-[#031410] border border-white/10 hover:border-amber-500 font-bold text-sm font-tajawal transition-all flex items-center gap-2"
                            >
                                قبسة أخرى <RefreshCw size={14} className="animate-spin-slow" />
                            </button>
                        </div>
                    </div>

                </div>
            </section>





            {/* Features Section */}
            <section className="relative py-20 bg-[#031410] border-y border-white/5">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {FEATURES.map((feat, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.2 }}
                                className="bg-[#05261e]/50 border border-amber-500/5 hover:border-amber-500/25 p-8 rounded-3xl hover:bg-[#05261e] transition-all duration-300 group shadow-lg"
                            >
                                <div className="w-16 h-16 bg-amber-500/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 border border-amber-500/20">
                                    {feat.icon}
                                </div>
                                <h3 className="text-xl font-bold text-white mb-3 font-tajawal">{feat.title}</h3>
                                <p className="text-emerald-100/60 leading-relaxed font-cairo text-sm">{feat.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Main Content - Courses */}
            <main id="courses" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
                <div className="text-center mb-16">
                    <motion.div initial={{ opacity: 0, scale: 0.5 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} className="inline-block px-4 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 font-bold text-sm mb-4 border border-emerald-500/20 font-tajawal">
                        مكتبة الكورسات
                    </motion.div>
                    <h2 className="text-4xl lg:text-5xl font-bold font-amiri text-white mb-6">المساقات والكورسات الشرعية</h2>
                    <p className="text-emerald-200/80 text-xl font-tajawal font-medium max-w-2xl mx-auto">اختر الكورس المتوافق مع مذهبك وصفك الدراسي، وابدأ العلم النافع بأفضل طريقة.</p>
                </div>

                {/* Advanced Filters */}
                <div className="bg-[#05261e]/60 backdrop-blur-xl rounded-3xl shadow-2xl border border-amber-500/10 p-8 mb-16 font-tajawal">
                    <div className="flex flex-col lg:flex-row gap-6">
                        <div className="flex-1 relative">
                            <Search className="absolute right-4 top-4 text-emerald-400/50 w-6 h-6" />
                            <input
                                type="text"
                                placeholder="ابحث عن مادة أو كورس شرعي..."
                                className="w-full pr-14 pl-4 py-4 bg-[#031410]/80 border border-white/5 rounded-2xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all text-white placeholder-emerald-100/30 text-lg"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <div className="w-full lg:w-80">
                            <select
                                className="w-full px-5 py-4 bg-[#031410]/80 border border-white/5 rounded-2xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-white text-lg font-bold appearance-none cursor-pointer"
                                value={activeGrade}
                                onChange={(e) => setActiveGrade(e.target.value)}
                            >
                                {GRADES.map(g => (
                                    <option key={g.id} value={g.id} className="bg-[#031410] text-white">{g.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="mt-8 pt-8 border-t border-white/5">
                        <p className="text-sm font-bold text-amber-400/80 mb-5 flex items-center gap-2">
                            <BookOpen size={16} /> تصفح حسب العلوم الشرعية:
                        </p>
                        <div className="flex flex-wrap gap-3">
                            {SUBJECTS.map(subj => (
                                <button
                                    key={subj.id}
                                    onClick={() => setActiveSubject(subj.id)}
                                    className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all duration-300 ${activeSubject === subj.id
                                        ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-[#031410] shadow-[0_0_15px_rgba(245,158,11,0.4)] scale-105'
                                        : 'bg-white/5 text-emerald-100/70 hover:bg-white/10 border border-white/5 hover:border-white/10'
                                        }`}
                                >
                                    {subj.name}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Courses Grid */}
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-32 font-tajawal">
                        <div className="relative w-20 h-20">
                            <div className="absolute inset-0 border-4 border-white/10 rounded-full"></div>
                            <div className="absolute inset-0 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                        <p className="mt-6 text-emerald-400 font-bold text-lg animate-pulse">جاري إعداد مكتبة الدروس...</p>
                    </div>
                ) : filteredCourses.length === 0 ? (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24 bg-[#05261e]/30 rounded-3xl border border-white/5 font-tajawal">
                        <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
                            <BookOpen className="w-10 h-10 text-emerald-500/50" />
                        </div>
                        <h3 className="text-2xl font-bold text-white mb-3">لا توجد كورسات مطابقة حالياً</h3>
                        <p className="text-emerald-100/50 text-lg font-cairo">لم نعثر على ما يطابق بحثك، جرب تغيير اختياراتك الفقهية أو الدراسية.</p>
                        <button
                            onClick={() => { setActiveSubject('all'); setActiveGrade('all'); setSearchQuery(''); }}
                            className="mt-8 px-8 py-3 bg-white/5 text-white font-bold rounded-xl hover:bg-white/10 border border-white/10 transition-colors"
                        >
                            عرض المنهج كاملاً
                        </button>
                    </motion.div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        <AnimatePresence>
                            {filteredCourses.map((course, index) => (
                                <motion.div
                                    key={course.id}
                                    layout
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    transition={{ duration: 0.4, delay: index * 0.05 }}
                                    className="bg-[#05261e]/60 backdrop-blur-sm rounded-[2rem] overflow-hidden border border-amber-500/10 group flex flex-col hover:border-amber-500/50 hover:shadow-[0_0_30px_rgba(245,158,11,0.12)] transition-all duration-500 font-tajawal"
                                >
                                    <div className="relative aspect-[4/3] overflow-hidden">
                                        <div className="absolute inset-0 bg-[#031410] animate-pulse"></div>
                                        <img
                                            src={course.thumbnail || 'https://images.unsplash.com/photo-1585036156171-384164a8c675?q=80&w=2070&auto=format&fit=crop'}
                                            alt={course.title}
                                            className="relative z-10 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-90 group-hover:opacity-100 mix-blend-luminosity group-hover:mix-blend-normal"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-[#05261e] via-[#05261e]/50 to-transparent z-10"></div>

                                        {/* Subject Badge */}
                                        {course.subject && (
                                            <div className="absolute top-5 right-5 z-20 px-4 py-1.5 bg-amber-500 text-[#031410] text-xs font-black rounded-full shadow-lg">
                                                {course.subject}
                                            </div>
                                        )}

                                        {/* Price Tag */}
                                        <div className="absolute bottom-5 right-5 z-20 flex items-center gap-2">
                                            <div className="bg-[#031410]/90 backdrop-blur-md border border-amber-500/20 text-amber-400 font-black text-xl px-4 py-2 rounded-xl shadow-2xl font-cairo">
                                                {Number(course.price) === 0 ? 'مجاناً' : `${course.price} ج.م`}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-8 flex flex-col grow text-right">
                                        <h3 className="text-2xl font-bold text-white mb-3 line-clamp-2 leading-snug group-hover:text-amber-400 transition-colors font-tajawal">
                                            {course.title}
                                        </h3>
                                        <p className="text-emerald-100/80 text-sm mb-8 line-clamp-3 leading-relaxed grow font-medium font-cairo">
                                            {course.description || 'دورة شاملة لشرح وتأصيل مواد العلوم الشرعية لطلاب الأزهر الشريف مع المذكرات والتدريبات العملية.'}
                                        </p>

                                        <div className="flex items-center justify-between pt-5 border-t border-white/5 mb-8 text-xs sm:text-sm">
                                            <div className="flex items-center gap-2 text-amber-400/80 font-bold">
                                                <PlayCircle size={18} />
                                                <span>{course.lessons?.length || 0} درس تفاعلي</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-emerald-400/80 font-bold">
                                                <Users size={18} />
                                                <span>متاح للتسجيل</span>
                                            </div>
                                        </div>

                                        <Link
                                            href={`/login?redirect=/student/courses/${course.id}`}
                                            className="w-full py-4 bg-white/5 hover:bg-gradient-to-r hover:from-amber-500 hover:to-amber-600 text-white hover:text-[#031410] font-black rounded-xl text-center transition-all duration-300 flex justify-center items-center gap-2 border border-white/10 hover:border-amber-500"
                                        >
                                            اشترك الآن في الكورس <ChevronLeft size={20} />
                                        </Link>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}
            </main>



            {/* Premium Multi-Column Footer */}
            <footer className="relative bg-[#010907] pt-24 pb-8 border-t border-emerald-900/30 overflow-hidden font-tajawal">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] opacity-[0.02] mix-blend-overlay pointer-events-none"></div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-20 mb-16 text-right">

                        {/* Column 1: About */}
                        <div>
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center text-[#010907] shadow-lg shadow-amber-500/25">
                                    <BookOpen size={24} />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-bold font-amiri text-white">أ. فتحي موسى</h3>
                                    <p className="text-amber-400 text-xs font-bold font-cairo">خبير المواد الشرعية بالأزهر الشريف</p>
                                </div>
                            </div>
                            <p className="text-emerald-100/60 leading-relaxed text-sm mb-6 font-cairo">
                                منصة تعليمية شرعية أزهريّة متخصصة، تهدف إلى إرساء قواعد العقيدة والحديث والتفسير والفقه والمواريث لطلاب الإعدادية والثانوية الأزهرية بأسلوب أكاديمي وعصري متميز.
                            </p>
                        </div>

                        {/* Column 2: Quick Links */}
                        <div>
                            <h4 className="text-lg font-bold text-white mb-6 flex items-center gap-2 border-b border-white/5 pb-2">
                                <ScrollText className="text-amber-400" size={20} /> روابط سريعة
                            </h4>
                            <ul className="space-y-4">
                                {[
                                    { text: 'الرئيسية والبداية', link: '#' },
                                    { text: 'كورس الشهادة الثانوية الأزهرية', link: '#courses' },
                                    { text: 'تسجيل دخول الطلاب', link: '/login' }
                                ].map((link, idx) => (
                                    <li key={idx}>
                                        <a href={link.link} className="text-emerald-100/60 hover:text-amber-400 transition-colors flex items-center gap-2 text-sm group">
                                            <ChevronLeft size={14} className="text-emerald-500/30 group-hover:text-amber-400 transition-colors" /> {link.text}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Column 3: Contact */}
                        <div>
                            <h4 className="text-lg font-bold text-white mb-6 flex items-center gap-2 border-b border-white/5 pb-2">
                                <MessageCircle className="text-amber-400" size={20} /> الدعم والتواصل المباشر
                            </h4>
                            <p className="text-emerald-100/60 text-sm mb-6 leading-relaxed font-cairo">
                                فريق الإشراف والمتابعة العلمي جاهز للرد على أسئلة الطلاب وحل استفساراتهم التقنية على مدار الساعة.
                            </p>
                            <a
                                href="https://wa.me/201066898007"
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-4 bg-emerald-500/5 border border-emerald-500/10 hover:bg-emerald-500/15 hover:border-emerald-500/30 transition-colors p-4 rounded-2xl group"
                            >
                                <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                                    <MessageCircle size={24} className="text-[#031410]" fill="#031410" />
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-emerald-400 mb-1 font-bold">تواصل مباشر عبر واتساب</p>
                                    <p className="text-white font-bold tracking-wider font-mono text-sm" dir="ltr">+20 106 689 8007</p>
                                </div>
                            </a>
                        </div>
                    </div>

                    {/* Bottom Footer */}
                    <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 font-cairo">
                        <p className="text-xs sm:text-sm font-medium text-emerald-100/50 text-center md:text-right">
                            &copy; {new Date().getFullYear()} منصة الأستاذ فتحي موسى للعلوم الشرعية. جميع الحقوق محفوظة.
                        </p>
                        <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-white/5 text-xs text-emerald-100/60">
                            شريك تكنولوجي معتمد <span className="font-bold text-emerald-400">شاطر أكاديمي</span>
                        </div>
                    </div>
                </div>
            </footer>

            {/* Floating WhatsApp Button */}
            <motion.a
                href="https://wa.me/201066898007"
                target="_blank"
                rel="noreferrer"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 1.5, type: 'spring', stiffness: 200 }}
                className="fixed bottom-8 right-8 z-50 w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.3)] hover:bg-emerald-400 hover:scale-110 transition-all duration-300 border-2 border-white/10 cursor-pointer"
                title="تواصل معنا على واتساب"
            >
                <MessageCircle size={34} className="text-[#031410]" fill="#031410" />
                <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 rounded-full animate-ping" />
                <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 rounded-full border-2 border-emerald-500" />
            </motion.a>
        </div>
    );
}
