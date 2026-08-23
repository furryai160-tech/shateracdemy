'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
    BookOpen, Search, PlayCircle, Star, Users, ChevronLeft,
    Award, BookMarked, ScrollText, CheckCircle2, MessageCircle,
    Copy, Check, Sparkles, AlertCircle, Volume2, Compass, RefreshCw,
    GraduationCap, Clock, HelpCircle, ChevronRight, ChevronDown, CheckCircle,
    Smile, HelpCircle as QuestionIcon, Plus, Info, Landmark, ArrowRight, Zap, Target,
    User, Lightbulb, Play, BookOpenCheck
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
    name: string;
    courses?: Course[];
}

const GRADES = [
    { id: 'all', name: 'جميع المراحل الدراسية' },
    { id: 'SEC_1', name: 'الصف الأول الثانوي' },
    { id: 'SEC_2', name: 'الصف الثاني الثانوي' },
    { id: 'SEC_3', name: 'الصف الثالث الثانوي' },
];

const FEATURES = [
    {
        icon: <GraduationCap className="w-8 h-8 text-indigo-400" />,
        title: "منهج إنجليزي متكامل",
        desc: "تغطية شاملة لجميع أجزاء المنهج (القواعد، الكلمات، المهارات، القصة) للوصول للدرجة النهائية."
    },
    {
        icon: <BookOpenCheck className="w-8 h-8 text-violet-400" />,
        title: "مذكرات حصرية ومبسطة",
        desc: "مذكرات شرح وتدريبات بصيغة PDF معدة بأعلى معايير الجودة لتسهيل الفهم والمذاكرة الفعالة."
    },
    {
        icon: <Target className="w-8 h-8 text-pink-400" />,
        title: "تقييم وامتحانات دورية",
        desc: "امتحانات إلكترونية تفاعلية وتصحيح تلقائي مع تقارير فورية لقياس مستوى الطالب بانتظام."
    },
    {
        icon: <MessageCircle className="w-8 h-8 text-cyan-400" />,
        title: "متابعة مستمرة مع ولي الأمر",
        desc: "إرسال تقارير الحضور والغياب والدرجات عبر الواتساب لإبقاء ولي الأمر على اطلاع دائم."
    }
];

const WORDS_OF_THE_DAY = [
    {
        word: "Persevere",
        pronunciation: "/ˌpɜː.sɪˈvɪər/",
        meaning: "يثابر / يستمر في السعي",
        example: "To get full marks in English, you must persevere and practice regularly.",
        arabicExample: "للحصول على الدرجات النهائية في الإنجليزية، يجب أن تثابر وتتدرب بانتظام."
    },
    {
        word: "Excellence",
        pronunciation: "/ˈek.səl.əns/",
        meaning: "التفوق / التميز الأكاديمي",
        example: "Dr. Ayaat guides her students toward academic excellence through simple methods.",
        arabicExample: "توجه الدكتورة آيات طلابها نحو التفوق الأكاديمي باستخدام طرق مبسطة."
    },
    {
        word: "Fluency",
        pronunciation: "/ˈfluː.ən.si/",
        meaning: "الطلاقة والفصاحة في التحدث",
        example: "Our interactive lessons help you build vocabulary and achieve fluency.",
        arabicExample: "تساعدك دروسنا التفاعلية على بناء الثروة اللغوية وتحقيق الطلاقة."
    },
    {
        word: "Determine",
        pronunciation: "/dɪˈtɜː.mɪn/",
        meaning: "يصمم / يعزم على النجاح",
        example: "Her students are determined to excel and achieve their dreams in secondary school.",
        arabicExample: "طلابها مصممون على التفوق وتحقيق أحلامهم في المرحلة الثانوية."
    }
];

const QUIZ_QUESTIONS = [
    {
        question: "If she __________ harder, she would have passed the final English exam easily.",
        options: [
            "has studied",
            "studied",
            "had studied",
            "studies"
        ],
        correctIndex: 2,
        explanation: "هذه الحالة الشرطية الثالثة (Third Conditional)، حيث نستخدم الماضي التام (had studied) في شق if لأن جواب الشرط يحتوي على would have + p.p."
    },
    {
        question: "The teacher suggested __________ the new vocabulary list three times.",
        options: [
            "to write",
            "writing",
            "write",
            "writes"
        ],
        correctIndex: 1,
        explanation: "الفعل suggest يتبعه اسم الفاعل (gerund - verb + ing) مباشرة إذا لم يأتِ بعده فاعل آخر."
    },
    {
        question: "I am looking forward to __________ the new English course next week.",
        options: [
            "start",
            "starting",
            "started",
            "be starting"
        ],
        correctIndex: 1,
        explanation: "التعبير look forward to يتبعه دائماً فعل مضاف له ing (gerund) وليس المصدر كما يظن البعض."
    }
];

const FAQS = [
    {
        q: "كيف يمكنني الاشتراك في منصة الدكتورة آيات نبيل؟",
        a: "الاشتراك سهل للغاية! قم بإنشاء حساب طالب جديد بالضغط على زر 'ابدأ رحلتك'، ثم اختر الكورس المناسب لصفك الدراسي وقم بتأكيد الاشتراك من خلال المحفظة الإلكترونية أو الدفع الفوري."
    },
    {
        q: "هل الفيديوهات مسجلة أم بث مباشر؟",
        a: "توفر المنصة فيديوهات شرح مسجلة بجودة عالية جداً لتتمكن من مشاهدتها في أي وقت يناسبك وتكرار الأجزاء الصعبة، بالإضافة إلى حصص تفاعلية للمراجعة والرد على الأسئلة."
    },
    {
        q: "كيف يتابع ولي الأمر مستوى الطالب؟",
        a: "يتم إرسال تقارير دورية وتنبيهات مباشرة عبر الواتساب لولي الأمر تحتوي على درجات الطالب في الامتحانات الدورية، ونسب حضور المحاضرات ونشاطه في المنصة أولاً بأول."
    },
    {
        q: "هل يوجد دعم تعليمي للرد على الأسئلة الصعبة؟",
        a: "نعم بالطبع! يوجد قسم مخصص تحت كل كورس لطرح الأسئلة، ويقوم فريق الدعم الأكاديمي والدكتورة آيات بالرد على جميع استفسارات الطلاب وحل الأسئلة الصعبة يومياً."
    }
];

export default function DrAyaatNabilLandingPage({ tenant, subdomain }: { tenant: Tenant, subdomain: string }) {
    const [courses, setCourses] = useState<Course[]>([]);
    const [activeGrade, setActiveGrade] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [scrolled, setScrolled] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [showBirthdayBanner, setShowBirthdayBanner] = useState(true);

    // Word of the Day States
    const [wordIdx, setWordIdx] = useState(0);
    const [isPlayingAudio, setIsPlayingAudio] = useState(false);

    // Quiz States
    const [quizStarted, setQuizStarted] = useState(false);
    const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
    const [selectedOptIdx, setSelectedOptIdx] = useState<number | null>(null);
    const [quizScore, setQuizScore] = useState(0);
    const [quizCompleted, setQuizCompleted] = useState(false);
    const [showExplanation, setShowExplanation] = useState(false);

    // FAQ State
    const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(null);

    const activeWord = WORDS_OF_THE_DAY[wordIdx];
    const [currentUser, setCurrentUser] = useState<any>(null);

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

        const handleScroll = () => setScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => {
            window.removeEventListener('authChanged', syncAuth);
            window.removeEventListener('scroll', handleScroll);
        };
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

    // TTS pronunciation for Word of the Day
    const handlePronounce = (text: string) => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            setIsPlayingAudio(true);
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'en-US';
            utterance.rate = 0.8;
            utterance.onend = () => setIsPlayingAudio(false);
            utterance.onerror = () => setIsPlayingAudio(false);
            window.speechSynthesis.speak(utterance);
        } else {
            setIsPlayingAudio(true);
            setTimeout(() => setIsPlayingAudio(false), 2000);
        }
    };

    // Quiz Handlers
    const handleOptionSelect = (optIdx: number) => {
        if (selectedOptIdx !== null) return; // prevent multiple clicks
        setSelectedOptIdx(optIdx);
        setShowExplanation(true);
        if (optIdx === QUIZ_QUESTIONS[currentQuestionIdx].correctIndex) {
            setQuizScore(prev => prev + 1);
        }
    };

    const handleNextQuestion = () => {
        setSelectedOptIdx(null);
        setShowExplanation(false);
        if (currentQuestionIdx < QUIZ_QUESTIONS.length - 1) {
            setCurrentQuestionIdx(prev => prev + 1);
        } else {
            setQuizCompleted(true);
        }
    };

    const handleRestartQuiz = () => {
        setCurrentQuestionIdx(0);
        setSelectedOptIdx(null);
        setQuizScore(0);
        setQuizCompleted(false);
        setShowExplanation(false);
        setQuizStarted(true);
    };

    // Filtering logic
    const filteredCourses = courses.filter(course => {
        if (searchQuery && !course.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
        if (activeGrade !== 'all') {
            const courseGrade = course.gradeLevel || '';
            if (!courseGrade.includes(activeGrade)) return false;
        }
        return true;
    });

    const primaryColor = '#818cf8'; // Indigo-light
    const secondaryColor = '#a78bfa'; // Purple-light

    return (
        <div className="min-h-screen bg-[#030212] font-sans text-slate-100 selection:bg-indigo-500/30 overflow-x-hidden" dir="rtl">
            {/* Google Fonts */}
            <style dangerouslySetInnerHTML={{ __html: `
                @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;600;700;800;900&family=Outfit:wght@300;400;600;700;800;900&display=swap');
                .font-outfit {
                    font-family: 'Outfit', sans-serif;
                }
                .font-cairo {
                    font-family: 'Cairo', sans-serif;
                }
                .gradient-border {
                    position: relative;
                }
                .gradient-border::after {
                    content: '';
                    position: absolute;
                    inset: 0;
                    border-radius: inherit;
                    padding: 1px;
                    background: linear-gradient(135deg, #818cf8, #a78bfa, transparent);
                    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
                    -webkit-mask-composite: xor;
                    mask-composite: exclude;
                    pointer-events: none;
                }
            ` }} />

            {/* Background Orbs */}
            <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden bg-[#030212]">
                <div className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] rounded-full blur-[140px] opacity-15 animate-pulse bg-indigo-600/30" />
                <div className="absolute top-[30%] -right-[10%] w-[45%] h-[45%] rounded-full blur-[130px] opacity-10 bg-violet-600/20" />
                <div className="absolute -bottom-[10%] left-[10%] w-[40%] h-[40%] rounded-full blur-[120px] opacity-15 bg-pink-600/25" />
            </div>

            {/* Birthday Announcement Bar */}
            <AnimatePresence>
                {showBirthdayBanner && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="bg-linear-to-r from-pink-500 via-purple-600 to-indigo-600 text-white text-center py-4 px-12 text-sm sm:text-base md:text-lg font-bold flex items-center justify-center gap-3 relative z-60 shadow-md font-outfit"
                        dir="ltr"
                    >
                        <Sparkles size={20} className="text-yellow-300 animate-pulse" />
                        <span>🎉 Happy Birthday, Dr. Ayaat Nabil! Wishing you a wonderful year ahead full of success, health, and happiness! 🎂✨</span>
                        <Sparkles size={20} className="text-yellow-300 animate-pulse" />
                        <button
                            onClick={() => setShowBirthdayBanner(false)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/80 hover:text-white transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Navbar */}
            <nav className={`fixed w-full z-50 transition-all duration-500 font-cairo ${showBirthdayBanner ? 'top-14 sm:top-16' : 'top-0'} ${scrolled ? 'top-0! bg-[#030212]/85 backdrop-blur-xl border-b border-indigo-500/10 py-3 shadow-2xl' : 'bg-transparent py-6'}`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="relative group">
                            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl blur opacity-30 group-hover:opacity-75 transition duration-500"></div>
                            <div className="relative w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center overflow-hidden border border-indigo-500/20">
                                {tenant.logoUrl ? (
                                    <img src={tenant.logoUrl} alt="Logo" className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-2xl font-black text-indigo-400 font-outfit">AN</span>
                                )}
                            </div>
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-white tracking-wide font-cairo flex items-center gap-2">
                                منصة د. آيات نبيل
                                <Sparkles className="w-4 h-4 text-purple-400 animate-bounce" />
                            </h1>
                            <p className="text-xs text-indigo-300 font-semibold tracking-wider">خبيرة تدريس اللغة الإنجليزية للمرحلة الثانوية</p>
                        </div>
                    </div>

                    <div className="flex gap-4 items-center">
                        {currentUser ? (
                            <>
                                <Link href={getDashboardUrlForUser(currentUser)} className="relative group overflow-hidden rounded-xl px-5 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold shadow-[0_0_20px_rgba(99,102,241,0.2)] hover:shadow-[0_0_30px_rgba(99,102,241,0.4)] hover:scale-105 transition-all text-sm sm:text-base flex items-center gap-1.5">
                                    <span>لوحة التحكم</span>
                                    <ChevronLeft size={16} />
                                </Link>
                                <button onClick={() => clearAuthSession()} className="px-3 py-1.5 text-xs text-indigo-300 hover:text-red-400 font-bold transition-colors">
                                    تسجيل الخروج
                                </button>
                            </>
                        ) : (
                            <>
                                <Link href="/login" className="px-5 py-2 text-slate-300 hover:text-white font-bold transition-colors flex items-center text-sm sm:text-base">
                                    دخول الطلاب
                                </Link>
                                <Link href={`/register/student?subdomain=${subdomain}`} className="relative group overflow-hidden rounded-xl px-5 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold shadow-[0_0_20px_rgba(99,102,241,0.2)] hover:shadow-[0_0_30px_rgba(99,102,241,0.4)] hover:scale-105 transition-all text-sm sm:text-base">
                                    <span className="relative z-10 flex items-center gap-1">ابدأ رحلتك <ChevronLeft size={16} /></span>
                                    <div className="absolute inset-0 bg-white/20 transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300"></div>
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <header className="relative pt-36 pb-20 lg:pt-56 lg:pb-36 overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="grid lg:grid-cols-12 gap-16 items-center">
                        {/* Text Content */}
                        <motion.div
                            className="w-full lg:col-span-7 text-center lg:text-right"
                            initial={{ opacity: 0, x: 50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                        >
                            <motion.div
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.3 }}
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 font-bold text-xs sm:text-sm mb-8 backdrop-blur-md shadow-[0_0_20px_rgba(99,102,241,0.05)] font-cairo"
                            >
                                <Award size={18} className="text-purple-400" /> طريقك للـ 40/40 في اللغة الإنجليزية
                            </motion.div>

                            <h2 className="text-4xl lg:text-6xl font-black font-cairo mb-8 leading-[1.3] text-white">
                                احترف الإنجليزية مع <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-purple-400 to-pink-300 drop-shadow-[0_0_20px_rgba(168,85,247,0.2)]">
                                    الدكتورة آيات نبيل
                                </span>
                            </h2>

                            <p className="text-lg sm:text-xl text-slate-300/90 mb-10 leading-relaxed font-cairo max-w-2xl mx-auto lg:mx-0 font-medium">
                                نجمع بين التأسيس الأكاديمي المتين وتدريبات المنهج المتقدمة. بأسلوب علمي مبسط وشرح شامل لكل مهارات اللغة (Vocabulary, Grammar, Skills, and Novel) لتضمن الدرجة النهائية بثقة.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-5 justify-center lg:justify-start font-cairo">
                                <a href="#courses" className="relative group px-8 py-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-black text-lg rounded-2xl transition-all hover:scale-105 shadow-[0_0_30px_rgba(99,102,241,0.3)] overflow-hidden text-center">
                                    <span className="relative z-10 flex items-center justify-center gap-2">تصفح الدورات المتاحة <ChevronLeft size={20} /></span>
                                    <div className="absolute inset-0 bg-white/20 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out"></div>
                                </a>
                                <div className="flex items-center gap-4 px-6 py-4 bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl">
                                    <div className="flex -space-x-3 -space-x-reverse">
                                        {[1, 2, 3, 4].map(i => (
                                            <div key={i} className={`w-10 h-10 rounded-full border-2 border-[#030212] bg-slate-800 flex items-center justify-center overflow-hidden shadow-lg`}>
                                                <img src={`https://i.pravatar.cc/100?img=${i + 15}`} alt="Student" className="w-full h-full object-cover" />
                                            </div>
                                        ))}
                                    </div>
                                    <div className="text-right">
                                        <div className="flex text-amber-400 mb-1"><Star size={14} fill="currentColor" /><Star size={14} fill="currentColor" /><Star size={14} fill="currentColor" /><Star size={14} fill="currentColor" /><Star size={14} fill="currentColor" /></div>
                                        <span className="text-slate-300 font-bold text-xs sm:text-sm">انضم لأكثر من +10,000 طالب متفوق</span>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Interactive Word of the Day Column */}
                        <motion.div
                            className="w-full lg:col-span-5 relative"
                            initial={{ opacity: 0, x: -50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                        >
                            <div className="gradient-border bg-slate-950/80 backdrop-blur-2xl rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-bl-full pointer-events-none" />
                                <div className="flex justify-between items-center mb-6">
                                    <span className="flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 font-black text-xs font-outfit uppercase tracking-widest">
                                        <Sparkles size={12} /> Word of the Day
                                    </span>
                                    <button
                                        onClick={() => setWordIdx(prev => (prev + 1) % WORDS_OF_THE_DAY.length)}
                                        className="text-xs text-indigo-400 font-bold flex items-center gap-1 hover:text-white transition-colors bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg"
                                    >
                                        كلمة أخرى <RefreshCw size={12} className="animate-spin-slow" />
                                    </button>
                                </div>

                                <div className="text-right">
                                    <div className="flex justify-between items-baseline mb-2 flex-row-reverse">
                                        <h3 className="text-4xl font-extrabold text-white font-outfit tracking-wide">{activeWord.word}</h3>
                                        <span className="text-xs text-slate-400 font-mono" dir="ltr">{activeWord.pronunciation}</span>
                                    </div>

                                    <div className="flex items-center gap-3 mb-6 flex-row-reverse">
                                        <button
                                            onClick={() => handlePronounce(activeWord.word)}
                                            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all bg-indigo-500/10 hover:bg-indigo-500 text-indigo-300 hover:text-white border border-indigo-500/20 ${isPlayingAudio ? 'animate-pulse scale-95 shadow-[0_0_15px_rgba(99,102,241,0.5)]' : ''}`}
                                            title="استمع للنطق الصحيح"
                                        >
                                            <Volume2 size={18} />
                                        </button>
                                        <div className="h-px bg-white/5 flex-1" />
                                        <span className="text-lg font-bold text-indigo-300">{activeWord.meaning}</span>
                                    </div>

                                    <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-4 text-left font-outfit" dir="ltr">
                                        <p className="text-sm font-semibold text-slate-200 italic leading-relaxed">
                                            &ldquo;{activeWord.example}&rdquo;
                                        </p>
                                    </div>

                                    <div className="mt-3 text-right">
                                        <p className="text-xs text-indigo-200/60 leading-relaxed font-cairo">
                                            {activeWord.arabicExample}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Decorative elements */}
                            <div className="absolute -left-6 -bottom-6 w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 animate-bounce" style={{ animationDuration: '4s' }}>
                                <BookOpen size={24} />
                            </div>
                            <div className="absolute -right-6 -top-6 w-16 h-16 rounded-full bg-indigo-500/5 border border-indigo-500/10 flex items-center justify-center text-indigo-400/30 font-bold font-outfit text-2xl tracking-tighter">
                                A+
                            </div>
                        </motion.div>
                    </div>
                </div>
            </header>

            {/* Interactive Mini-Quiz Section */}
            <section className="py-20 bg-slate-950/40 border-y border-white/5 relative">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10">
                    <div className="text-center mb-12">
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-pink-500/10 border border-pink-500/20 text-pink-300 font-bold text-xs sm:text-sm mb-4 font-cairo">
                            <Target size={14} className="text-pink-400" /> تفاعل واختبر مستواك
                        </span>
                        <h3 className="text-3xl font-black font-cairo text-white mb-4">تحدي الـ 30 ثانية في اللغة الإنجليزية!</h3>
                        <p className="text-slate-400 font-cairo text-base max-w-xl mx-auto leading-relaxed">
                            اجب عن الأسئلة التالية المعدة من واقع امتحانات الثانوية العامة، واكتشف مدى جاهزيتك للحل معنا.
                        </p>
                    </div>

                    {!quizStarted ? (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-slate-900/60 border border-indigo-500/10 rounded-3xl p-8 text-center shadow-xl backdrop-blur-md"
                        >
                            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto mb-6 text-indigo-400">
                                <Zap size={32} />
                            </div>
                            <h4 className="text-xl font-bold text-white mb-2 font-cairo">هل أنت مستعد لبدء الاختبار القصير؟</h4>
                            <p className="text-sm text-slate-400 mb-6 font-cairo">3 أسئلة سريعة تقيس مهارتك في القواعد والكلمات الشائعة.</p>
                            <button
                                onClick={() => setQuizStarted(true)}
                                className="px-8 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold rounded-xl transition-all hover:scale-105 active:scale-95 shadow-lg font-cairo"
                            >
                                ابدأ الاختبار الآن
                            </button>
                        </motion.div>
                    ) : quizCompleted ? (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-slate-900/60 border border-indigo-500/20 rounded-3xl p-8 text-center shadow-xl backdrop-blur-md"
                        >
                            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center mx-auto mb-6 text-white text-3xl font-black font-outfit shadow-lg">
                                {quizScore}/{QUIZ_QUESTIONS.length}
                            </div>
                            <h4 className="text-2xl font-bold text-white mb-2 font-cairo">
                                {quizScore === QUIZ_QUESTIONS.length ? 'أداء رائع ومبهر! 🌟' : quizScore >= 1 ? 'أداء جيد، وبإمكانك التحسن! 👍' : 'فرصة عظيمة للتعلم والتحسن! 💪'}
                            </h4>
                            <p className="text-slate-300 max-w-md mx-auto mb-8 font-cairo text-sm leading-relaxed">
                                {quizScore === QUIZ_QUESTIONS.length
                                    ? 'لديك أساسيات ممتازة في اللغة الإنجليزية! انضم إلينا فوراً لتطوير مهاراتك والتدريب على الأسئلة الأكثر تعقيداً.'
                                    : 'رحلة الألف ميل تبدأ بخطوة. معنا سنعالج كل نقاط الضعف ونشرح لك القواعد بالتفصيل لتضمن الدرجة النهائية.'}
                            </p>
                            <div className="flex flex-wrap gap-4 justify-center font-cairo">
                                <Link
                                    href={`/register/student?subdomain=${subdomain}`}
                                    className="px-6 py-3 bg-indigo-500 hover:bg-indigo-600 text-white font-bold rounded-xl shadow-lg transition-all hover:scale-105"
                                >
                                    اشترك الآن وابدأ التعلم
                                </Link>
                                <button
                                    onClick={handleRestartQuiz}
                                    className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl border border-white/5 transition-all"
                                >
                                    إعادة المحاولة
                                </button>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key={currentQuestionIdx}
                            initial={{ opacity: 0, x: -30 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 30 }}
                            className="bg-slate-900/60 border border-indigo-500/10 rounded-3xl p-6 sm:p-8 shadow-xl backdrop-blur-md text-right"
                        >
                            {/* Quiz Progress */}
                            <div className="flex justify-between items-center mb-6 border-b border-white/5 pb-4 flex-row-reverse font-outfit text-xs text-indigo-400 font-bold">
                                <span>Question {currentQuestionIdx + 1} of {QUIZ_QUESTIONS.length}</span>
                                <span>Score: {quizScore}</span>
                            </div>

                            {/* Question text */}
                            <div className="mb-8 font-outfit text-lg sm:text-xl font-bold text-white text-left" dir="ltr">
                                {QUIZ_QUESTIONS[currentQuestionIdx].question}
                            </div>

                            {/* Options list */}
                            <div className="grid gap-3 mb-6" dir="ltr">
                                {QUIZ_QUESTIONS[currentQuestionIdx].options.map((option, idx) => {
                                    const isSelected = selectedOptIdx === idx;
                                    const isCorrect = idx === QUIZ_QUESTIONS[currentQuestionIdx].correctIndex;
                                    const hasAnswered = selectedOptIdx !== null;

                                    let btnStyle = "bg-slate-900/60 border-white/5 hover:border-indigo-500/40 text-slate-300";
                                    if (hasAnswered) {
                                        if (isCorrect) {
                                            btnStyle = "bg-emerald-500/10 border-emerald-500/50 text-emerald-400 font-bold";
                                        } else if (isSelected) {
                                            btnStyle = "bg-rose-500/10 border-rose-500/50 text-rose-400 font-bold";
                                        } else {
                                            btnStyle = "bg-slate-900/30 border-white/5 text-slate-500 opacity-60";
                                        }
                                    }

                                    return (
                                        <button
                                            key={idx}
                                            disabled={hasAnswered}
                                            onClick={() => handleOptionSelect(idx)}
                                            className={`w-full p-4 rounded-xl border text-left font-semibold font-outfit transition-all flex justify-between items-center ${btnStyle} ${!hasAnswered ? 'hover:-translate-y-0.5 active:scale-[0.98]' : ''}`}
                                        >
                                            <span>{option}</span>
                                            {hasAnswered && isCorrect && <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />}
                                            {hasAnswered && isSelected && !isCorrect && <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />}
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Explanation / Feedback */}
                            <AnimatePresence>
                                {showExplanation && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        className="bg-indigo-500/5 border border-indigo-500/20 rounded-2xl p-4 mb-6 font-cairo text-sm leading-relaxed"
                                    >
                                        <div className="flex gap-2 items-start flex-row-reverse text-right">
                                            <Lightbulb className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
                                            <div>
                                                <p className="font-bold text-indigo-300 mb-1">توضيح القاعدة:</p>
                                                <p className="text-slate-300">{QUIZ_QUESTIONS[currentQuestionIdx].explanation}</p>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Actions button */}
                            {selectedOptIdx !== null && (
                                <div className="flex justify-end font-cairo">
                                    <button
                                        onClick={handleNextQuestion}
                                        className="px-6 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-md transition-all flex items-center gap-1.5 hover:scale-105 active:scale-95"
                                    >
                                        <span>{currentQuestionIdx === QUIZ_QUESTIONS.length - 1 ? 'عرض النتيجة' : 'السؤال التالي'}</span>
                                        <ChevronLeft size={16} />
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    )}
                </div>
            </section>

            {/* Why Us / Platform Features */}
            <section className="py-24 px-6 relative z-20">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <span className="inline-block px-4 py-1.5 rounded-full bg-indigo-500/10 text-indigo-300 font-bold text-sm mb-4 border border-indigo-500/20 font-cairo">
                            لماذا منصتنا التعليمية؟
                        </span>
                        <h2 className="text-3xl md:text-5xl font-bold text-white mb-4 font-cairo">
                            مزايا تضمن لك التفوق في <span className="text-indigo-400">الإنجليزية</span>
                        </h2>
                        <div className="w-24 h-1 mx-auto rounded-full bg-gradient-to-r from-indigo-500 to-purple-600"></div>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {FEATURES.map((feat, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.1, duration: 0.5 }}
                                className="bg-slate-900/40 border border-white/5 p-8 rounded-3xl hover:-translate-y-2 transition-all hover:shadow-2xl hover:border-indigo-500/30 group"
                            >
                                <div className="w-14 h-14 rounded-2xl mb-6 flex items-center justify-center text-white shadow-lg bg-indigo-500/10 border border-indigo-500/20 group-hover:scale-110 group-hover:bg-gradient-to-tr group-hover:from-indigo-500 group-hover:to-purple-600 transition-all duration-300">
                                    {feat.icon}
                                </div>
                                <h3 className="text-xl font-bold text-white mb-3 font-cairo">{feat.title}</h3>
                                <p className="text-slate-400 leading-relaxed text-sm font-cairo">{feat.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Available Courses Section */}
            <section id="courses" className="py-24 px-6 relative z-20 bg-slate-950/20 border-t border-white/5">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <span className="inline-block px-4 py-1.5 rounded-full bg-purple-500/10 text-purple-300 font-bold text-sm mb-4 border border-purple-500/20 font-cairo">
                            الدورات التدريبية
                        </span>
                        <h2 className="text-4xl font-bold text-white mb-4 font-cairo">
                            اختر كورس <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">صفك الدراسي</span>
                        </h2>
                        <p className="text-slate-400 max-w-xl mx-auto font-cairo">
                            جميع المحاضرات والكتب والامتحانات مصنفة حسب المراحل التعليمية لتوفير تجربة تعلم ذكية وموجهة.
                        </p>
                    </div>

                    {/* Filters & Search */}
                    <div className="bg-slate-900/60 backdrop-blur-xl rounded-3xl shadow-2xl border border-indigo-500/10 p-6 mb-16 font-cairo">
                        <div className="flex flex-col md:flex-row gap-6">
                            <div className="flex-1 relative">
                                <Search className="absolute right-4 top-3.5 text-indigo-400/50 w-5 h-5" />
                                <input
                                    type="text"
                                    placeholder="ابحث عن كورس إنجليزي محدد..."
                                    className="w-full pr-12 pl-4 py-3 bg-[#030212]/80 border border-white/10 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-white placeholder-slate-500 text-base"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                            <div className="w-full md:w-72">
                                <select
                                    className="w-full px-5 py-3 bg-[#030212]/80 border border-white/10 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-white text-base font-bold appearance-none cursor-pointer text-right"
                                    value={activeGrade}
                                    onChange={(e) => setActiveGrade(e.target.value)}
                                >
                                    {GRADES.map(g => (
                                        <option key={g.id} value={g.id} className="bg-[#030212] text-white">{g.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Courses Grid */}
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center py-20 font-cairo">
                            <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4" />
                            <p className="text-indigo-300 font-bold animate-pulse">جاري تحميل كورسات اللغة الإنجليزية...</p>
                        </div>
                    ) : filteredCourses.length === 0 ? (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20 bg-slate-900/20 rounded-3xl border border-white/5 font-cairo">
                            <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-white mb-2">لا توجد كورسات متاحة حالياً</h3>
                            <p className="text-slate-500 mb-6">لم يتم العثور على أي كورسات تطابق خيارات البحث الحالية.</p>
                            <button
                                onClick={() => { setActiveGrade('all'); setSearchQuery(''); }}
                                className="px-6 py-2.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 font-bold border border-indigo-500/30 rounded-xl transition-all"
                            >
                                عرض كل الكورسات
                            </button>
                        </motion.div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {filteredCourses.map((course, idx) => {
                                const courseLink = isLoggedIn
                                    ? `/student/dashboard?action=auto_handle&courseId=${course.id}`
                                    : `/register/student?redirect=/student/dashboard?action=auto_handle%26courseId=${course.id}`;
                                const thumb = course.thumbnail || 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&q=80&w=800';

                                return (
                                    <motion.div
                                        key={course.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ duration: 0.5, delay: idx * 0.05 }}
                                        className="group bg-slate-900/60 border border-white/5 rounded-3xl overflow-hidden hover:border-indigo-500/40 transition-all hover:-translate-y-2 hover:shadow-2xl flex flex-col"
                                    >
                                        <div className="relative h-48 overflow-hidden bg-slate-950">
                                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent z-10" />
                                            <img src={thumb} alt={course.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-90 group-hover:opacity-100" />
                                            <div className="absolute top-4 right-4 z-20 text-white text-xs font-bold px-3 py-1 rounded-full bg-indigo-600 shadow-md font-cairo">
                                                {GRADES.find(g => g.id === course.gradeLevel)?.name || 'كورس عام'}
                                            </div>
                                        </div>
                                        <div className="p-6 flex-1 flex flex-col justify-between text-right">
                                            <div>
                                                <h3 className="text-xl font-bold text-white mb-2 line-clamp-2 leading-snug group-hover:text-indigo-400 transition-colors font-cairo">
                                                    {course.title}
                                                </h3>
                                                <p className="text-slate-400 text-sm mb-6 line-clamp-3 leading-relaxed font-cairo">
                                                    {course.description || 'كورس لغة إنجليزية شامل يغطي القواعد والكلمات والمهارات ومراجعة مكثفة على جميع الأجزاء بالإضافة للمذكرات والامتحانات الدورية.'}
                                                </p>
                                            </div>
                                            <div className="flex items-center justify-between pt-4 border-t border-white/5 mt-auto flex-row-reverse">
                                                <div className="text-white font-bold text-lg font-cairo">
                                                    {Number(course.price) > 0 ? `${course.price} ج.م` : 'كورس مجاني'}
                                                </div>
                                                <Link
                                                    href={courseLink}
                                                    className="px-5 py-2.5 border rounded-xl text-sm font-bold transition-all flex items-center gap-1 bg-indigo-500/10 hover:bg-indigo-500 text-indigo-300 hover:text-white border-indigo-500/30 hover:border-indigo-500 font-cairo"
                                                >
                                                    <span>ابدأ الدراسة</span>
                                                    <ChevronLeft size={16} />
                                                </Link>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            {/* FAQs Accordion */}
            <section className="py-20 px-6 relative z-20 bg-slate-950/40 border-b border-white/5">
                <div className="max-w-3xl mx-auto">
                    <div className="text-center mb-16">
                        <span className="inline-block px-4 py-1.5 rounded-full bg-indigo-500/10 text-indigo-300 font-bold text-sm mb-4 border border-indigo-500/20 font-cairo">
                            الأسئلة الشائعة
                        </span>
                        <h2 className="text-3xl font-bold text-white mb-4 font-cairo">لديك سؤال؟ ابحث عن إجابته هنا</h2>
                        <div className="w-16 h-1 mx-auto rounded-full bg-gradient-to-r from-indigo-500 to-purple-600"></div>
                    </div>

                    <div className="space-y-4">
                        {FAQS.map((faq, idx) => {
                            const isOpen = openFaqIdx === idx;
                            return (
                                <div key={idx} className="bg-slate-900/40 border border-white/5 rounded-2xl overflow-hidden transition-all duration-300">
                                    <button
                                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                                        className="w-full flex items-center justify-between p-5 text-right font-cairo focus:outline-none hover:bg-white/5 transition-all"
                                    >
                                        <span className="font-bold text-slate-200 text-sm sm:text-base leading-snug">{faq.q}</span>
                                        <ChevronDown size={18} className={`text-indigo-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''} flex-shrink-0 mr-4`} />
                                    </button>
                                    <AnimatePresence initial={false}>
                                        {isOpen && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.3 }}
                                            >
                                                <div className="px-5 pb-5 pt-1 text-slate-400 text-sm font-cairo leading-relaxed border-t border-white/5">
                                                    {faq.a}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="relative bg-[#02010c] pt-20 pb-8 overflow-hidden font-cairo text-right">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-16">
                        {/* Academy details */}
                        <div>
                            <div className="flex items-center gap-3 mb-6 flex-row-reverse">
                                <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg">
                                    AN
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-white">منصة د. آيات نبيل</h3>
                                    <p className="text-indigo-400 text-xs font-semibold">خبيرة اللغة الإنجليزية</p>
                                </div>
                            </div>
                            <p className="text-slate-400 leading-relaxed text-sm">
                                منصة تعليمية متكاملة لتدريس وتأسيس مادة اللغة الإنجليزية للمراحل الثانوية والإعدادية بأسلوب أكاديمي وعصري يعتمد على الفهم والمتابعة الدورية الشاملة.
                            </p>
                        </div>

                        {/* Fast links */}
                        <div className="md:mr-10">
                            <h4 className="text-white font-bold text-lg mb-6 relative inline-block">
                                روابط سريعة
                                <span className="absolute bottom-0 right-0 w-8 h-0.5 bg-indigo-500" />
                            </h4>
                            <ul className="space-y-3.5 text-sm">
                                <li>
                                    <a href="#" className="text-slate-400 hover:text-indigo-400 transition-colors flex items-center gap-2 justify-end">
                                        الصفحة الرئيسية
                                        <ChevronLeft size={14} className="text-indigo-500" />
                                    </a>
                                </li>
                                <li>
                                    <a href="#courses" className="text-slate-400 hover:text-indigo-400 transition-colors flex items-center gap-2 justify-end">
                                        الدورات التدريبية المتاحة
                                        <ChevronLeft size={14} className="text-indigo-500" />
                                    </a>
                                </li>
                                <li>
                                    <Link href="/login" className="text-slate-400 hover:text-indigo-400 transition-colors flex items-center gap-2 justify-end">
                                        تسجيل الدخول للطلاب
                                        <ChevronLeft size={14} className="text-indigo-500" />
                                    </Link>
                                </li>
                                <li>
                                    <Link href={`/register/student?subdomain=${subdomain}`} className="text-slate-400 hover:text-indigo-400 transition-colors flex items-center gap-2 justify-end">
                                        إنشاء حساب طالب جديد
                                        <ChevronLeft size={14} className="text-indigo-500" />
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        {/* Contact details */}
                        <div>
                            <h4 className="text-white font-bold text-lg mb-6 relative inline-block">
                                تواصل معنا للدعم
                                <span className="absolute bottom-0 right-0 w-8 h-0.5 bg-indigo-500" />
                            </h4>
                            <p className="text-slate-400 text-sm leading-relaxed mb-4">
                                هل تواجه أي مشكلة في التسجيل أو الدفع؟ فريق الدعم متواجد لمساعدتك وحلها فوراً عبر الواتساب.
                            </p>
                            <a
                                href="https://wa.me/201021961600"
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-white border border-emerald-500/20 rounded-2xl font-bold text-sm transition-all"
                            >
                                <MessageCircle size={18} />
                                <span>تواصل معنا واتساب</span>
                            </a>
                        </div>
                    </div>

                    <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-500 flex-row-reverse text-center">
                        <p>جميع الحقوق محفوظة © {new Date().getFullYear()} - منصة د. آيات نبيل التعليمية (شاطر أكاديمي)</p>
                        <p className="font-cairo">تم التطوير بواسطة ❤ Yasseen Sabry Elawamy</p>
                    </div>
                </div>
            </footer>

            {/* Floating WhatsApp Quick Action */}
            <a
                href="https://wa.me/201021961600"
                target="_blank"
                rel="noreferrer"
                className="fixed bottom-6 right-6 w-14 h-14 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] transition-all hover:scale-110 active:scale-95 z-50 animate-bounce"
                style={{ animationDuration: '3s' }}
                title="تواصل معنا واتساب للدعم الفني"
            >
                <MessageCircle size={28} />
            </a>
        </div>
    );
}
