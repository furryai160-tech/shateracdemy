'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { fetchAPI } from '../../../../lib/api';
import { Loader2, ArrowLeft, Save, Plus, Trash2, Edit, Monitor, BookOpen, Users, Facebook, Twitter, Instagram, Youtube, Linkedin, Globe, Moon, Sun, Settings, AlertTriangle, ShieldAlert, Smartphone, Tablet, Palette, Type, Layout, Eye, EyeOff, ChevronDown, ChevronRight, MessageCircle, Video, BarChart3, Megaphone, Sparkles, Check, RefreshCw, Zap } from 'lucide-react';
import TenantLandingPage from '../../../../components/TenantLandingPage';

export default function TenantManagePage() {
    const params = useParams();
    const router = useRouter();
    const tenantId = params.id as string;

    const [tenant, setTenant] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'courses' | 'design' | 'users' | 'settings'>('courses');

    useEffect(() => {
        loadTenant();
    }, [tenantId]);

    async function loadTenant() {
        setLoading(true);
        try {
            const data = await fetchAPI(`/tenants/${tenantId}`);
            setTenant(data);
        } catch (error) {
            console.error(error);
            alert('Failed to load tenant');
        } finally {
            setLoading(false);
        }
    }

    if (loading) return <div className="flex justify-center items-center h-screen"><Loader2 className="animate-spin w-8 h-8" /></div>;
    if (!tenant) return <div className="p-8 text-center">Tenant not found</div>;

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8" dir="rtl">
            <div className="flex items-center gap-4">
                <button onClick={() => router.back()} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-500">
                    <ArrowLeft className="w-6 h-6" />
                </button>
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2 text-slate-800 dark:text-white">
                        {tenant.name}
                        {tenant.isActive ? (
                            <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full border border-green-200">نشط</span>
                        ) : (
                            <span className="bg-red-100 text-red-700 text-xs px-2 py-0.5 rounded-full border border-red-200">غير نشط</span>
                        )}
                    </h1>
                    <p className="text-slate-500 text-sm font-mono mt-1" dir="ltr">{tenant.subdomain}.alshateracademy.com</p>
                </div>
            </div>

            <div className="flex gap-4 border-b border-slate-200 dark:border-slate-800">
                <TabButton active={activeTab === 'courses'} onClick={() => setActiveTab('courses')} icon={BookOpen} label="الكورسات" />
                <TabButton active={activeTab === 'design'} onClick={() => setActiveTab('design')} icon={Monitor} label="تصميم المنصة" />
                <TabButton active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} icon={Settings} label="الإعدادات المتقدمة" />
            </div>

            <div className="min-h-[400px]">
                {activeTab === 'courses' && <CoursesManager tenantId={tenantId} />}
                {activeTab === 'design' && <DesignManager tenant={tenant} onUpdate={setTenant} />}
                {activeTab === 'settings' && <SettingsManager tenant={tenant} onUpdate={setTenant} router={router} />}
            </div>
        </div>
    );
}

function TabButton({ active, onClick, icon: Icon, label }: any) {
    return (
        <button
            onClick={onClick}
            className={`flex items-center gap-2 px-6 py-3 border-b-2 transition-colors ${active ? 'border-indigo-600 text-indigo-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
        >
            <Icon size={18} />
            {label}
        </button>
    );
}

function CoursesManager({ tenantId }: { tenantId: string }) {
    const [courses, setCourses] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({ title: '', description: '', price: 0 });

    useEffect(() => {
        loadCourses();
    }, [tenantId]);

    async function loadCourses() {
        setLoading(true);
        try {
            const data = await fetchAPI(`/courses?tenantId=${tenantId}`);
            setCourses(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    async function handleCreateCourse(e: React.FormEvent) {
        e.preventDefault();
        try {
            await fetchAPI('/courses', {
                method: 'POST',
                body: JSON.stringify({ ...formData, tenantId })
            });
            setShowForm(false);
            setFormData({ title: '', description: '', price: 0 });
            loadCourses();
            alert('تم إنشاء الكورس بنجاح');
        } catch (error) {
            alert('فشل إنشاء الكورس');
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">الكورسات المتاحة</h2>
                <button
                    onClick={() => setShowForm(true)}
                    className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
                >
                    <Plus size={18} />
                    إضافة كورس جديد
                </button>
            </div>

            {showForm && (
                <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 mb-6 animate-fade-in">
                    <h3 className="font-bold mb-4">بيانات الكورس الجديد</h3>
                    <form onSubmit={handleCreateCourse} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">اسم الكورس</label>
                            <input
                                type="text" required
                                className="w-full p-2 border rounded-lg"
                                value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">الوصف</label>
                            <textarea
                                className="w-full p-2 border rounded-lg"
                                value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">السعر</label>
                            <input
                                type="number" required
                                className="w-full p-2 border rounded-lg"
                                value={formData.price} onChange={e => setFormData({ ...formData, price: Number(e.target.value) })}
                            />
                        </div>
                        <div className="flex gap-2 justify-end">
                            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-slate-500">إلغاء</button>
                            <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg">حفظ</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses.map(course => (
                    <div key={course.id} className="bg-white border rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                        <div className="h-32 bg-slate-100 rounded-lg mb-4 flex items-center justify-center text-slate-400">
                            {course.thumbnail ? <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover rounded-lg" /> : <BookOpen size={32} />}
                        </div>
                        <h3 className="font-bold text-lg mb-1">{course.title}</h3>
                        <p className="text-slate-500 text-sm mb-3 line-clamp-2">{course.description || 'لا يوجد وصف'}</p>
                        <div className="flex justify-between items-center text-sm">
                            <span className="font-bold text-green-600">{course.price > 0 ? `${course.price} EGP` : 'مجاني'}</span>
                            <span className="text-slate-400">{course.lessons?.length || 0} درس</span>
                        </div>
                    </div>
                ))}
                {courses.length === 0 && !loading && (
                    <div className="col-span-full py-12 text-center text-slate-400 bg-slate-50 rounded-xl border border-dashed">
                        لا توجد كورسات مضافة لهذا المعلم
                    </div>
                )}
            </div>
        </div>
    );
}

// ─── Preset Templates ──────────────────────────────────────────────────────
const PRESET_TEMPLATES = [
    // ── Classic & Professional ──
    {
        id: 'dark_elite',
        name: 'Dark Elite',
        nameAr: 'فاخر داكن',
        emoji: '🌑',
        category: 'classic',
        subject: 'عام',
        desc: 'أسود وذهبي - مظهر احترافي فاخر',
        gradient: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)',
        accentDot: '#f59e0b',
        config: {
            primaryColor: '#f59e0b',
            colors: { primary: '#f59e0b', secondary: '#fbbf24', accent: '#fde68a', background: '#0a0a0a' },
            themeMode: 'dark',
            fontFamily: 'Cairo',
            welcomeTitleColor: '#fbbf24',
            buttonStyle: 'pill',
            logoShape: 'circle',
            animationPreset: 'dynamic',
            heroBadge: 'منصة التميز الأكاديمي',
        }
    },
    {
        id: 'clean_light',
        name: 'Clean Light',
        nameAr: 'ناصع مودرن',
        emoji: '☀️',
        category: 'classic',
        subject: 'عام',
        desc: 'أبيض نظيف - SaaS حديث',
        gradient: 'linear-gradient(135deg, #e0eafc, #cfdef3)',
        accentDot: '#2563eb',
        config: {
            primaryColor: '#2563eb',
            colors: { primary: '#2563eb', secondary: '#3b82f6', accent: '#60a5fa', background: '#f8fafc' },
            themeMode: 'light',
            fontFamily: 'IBM Plex Sans Arabic',
            welcomeTitleColor: '#1e293b',
            buttonStyle: 'rounded',
            logoShape: 'rounded',
            animationPreset: 'subtle',
            heroBadge: 'تعلّم بثقة واحترافية',
        }
    },
    {
        id: 'ocean_blue',
        name: 'Ocean Blue',
        nameAr: 'أزرق المحيط',
        emoji: '🌊',
        category: 'classic',
        subject: 'عام',
        desc: 'تدرجات زرقاء - إحساس أكاديمي',
        gradient: 'linear-gradient(135deg, #0575e6, #021b79)',
        accentDot: '#0ea5e9',
        config: {
            primaryColor: '#0ea5e9',
            colors: { primary: '#0ea5e9', secondary: '#38bdf8', accent: '#7dd3fc', background: '#020617' },
            themeMode: 'dark',
            fontFamily: 'Tajawal',
            welcomeTitleColor: '#e0f2fe',
            buttonStyle: 'rounded',
            logoShape: 'rounded',
            animationPreset: 'dynamic',
            heroBadge: 'رحلتك الأكاديمية تبدأ هنا',
        }
    },
    {
        id: 'emerald_pro',
        name: 'Emerald Pro',
        nameAr: 'زمردي احترافي',
        emoji: '💎',
        category: 'classic',
        subject: 'عام',
        desc: 'أخضر زمردي - انطباع الثقة',
        gradient: 'linear-gradient(135deg, #134e5e, #71b280)',
        accentDot: '#10b981',
        config: {
            primaryColor: '#10b981',
            colors: { primary: '#10b981', secondary: '#34d399', accent: '#6ee7b7', background: '#022c22' },
            themeMode: 'dark',
            fontFamily: 'Almarai',
            welcomeTitleColor: '#d1fae5',
            buttonStyle: 'pill',
            logoShape: 'circle',
            animationPreset: 'dynamic',
            heroBadge: 'العلم نور والجهل ظلام',
        }
    },
    // ── STEM Subjects ──
    {
        id: 'math_blue',
        name: 'Math Master',
        nameAr: 'الرياضيات',
        emoji: '📐',
        category: 'stem',
        subject: 'رياضيات',
        desc: 'أزرق عميق - منطقي وعلمي',
        gradient: 'linear-gradient(135deg, #1a1a2e, #16213e, #0f3460)',
        accentDot: '#4fc3f7',
        config: {
            primaryColor: '#4fc3f7',
            colors: { primary: '#4fc3f7', secondary: '#29b6f6', accent: '#81d4fa', background: '#0a0f1e' },
            themeMode: 'dark',
            fontFamily: 'IBM Plex Sans Arabic',
            welcomeTitleColor: '#e1f5fe',
            buttonStyle: 'sharp',
            logoShape: 'square',
            animationPreset: 'subtle',
            heroBadge: '🔢 أكاديمية الرياضيات المتقدمة',
            introText: 'إتقن الرياضيات من الأساسيات حتى المستويات المتقدمة. منهج منظم، شرح مبسط، وتدريبات تفاعلية.',
        }
    },
    {
        id: 'physics_purple',
        name: 'Physics Force',
        nameAr: 'الفيزياء',
        emoji: '⚛️',
        category: 'stem',
        subject: 'فيزياء',
        desc: 'بنفسجي كوني - قوانين الطبيعة',
        gradient: 'linear-gradient(135deg, #1a0533, #2d1b69, #5b21b6)',
        accentDot: '#a78bfa',
        config: {
            primaryColor: '#a78bfa',
            colors: { primary: '#a78bfa', secondary: '#c4b5fd', accent: '#ede9fe', background: '#0d0118' },
            themeMode: 'dark',
            fontFamily: 'Cairo',
            welcomeTitleColor: '#ede9fe',
            buttonStyle: 'pill',
            logoShape: 'circle',
            animationPreset: 'dynamic',
            heroBadge: '⚛️ فهم قوانين الكون',
            introText: 'رحلة مثيرة في عالم الفيزياء - من الميكانيكا إلى الكهرباء وما هو أبعد. تعلّم بطريقة ممتعة وبصرية.',
        }
    },
    {
        id: 'chemistry_orange',
        name: 'Chem Lab',
        nameAr: 'الكيمياء',
        emoji: '🧪',
        category: 'stem',
        subject: 'كيمياء',
        desc: 'برتقالي ناري - تجارب كيميائية',
        gradient: 'linear-gradient(135deg, #1a0800, #7c2d12, #c2410c)',
        accentDot: '#fb923c',
        config: {
            primaryColor: '#fb923c',
            colors: { primary: '#fb923c', secondary: '#f97316', accent: '#fed7aa', background: '#0c0500' },
            themeMode: 'dark',
            fontFamily: 'Tajawal',
            welcomeTitleColor: '#fed7aa',
            buttonStyle: 'rounded',
            logoShape: 'rounded',
            animationPreset: 'dynamic',
            heroBadge: '🧪 مختبر الكيمياء الرقمي',
            introText: 'استكشف عالم الكيمياء بين العناصر والمركبات والتفاعلات. نحوّل المعادلات المعقدة إلى فهم بسيط.',
        }
    },
    {
        id: 'biology_green',
        name: 'Bio Life',
        nameAr: 'الأحياء',
        emoji: '🌱',
        category: 'stem',
        subject: 'أحياء',
        desc: 'أخضر طبيعي - علم الحياة',
        gradient: 'linear-gradient(135deg, #052e16, #14532d, #16a34a)',
        accentDot: '#4ade80',
        config: {
            primaryColor: '#4ade80',
            colors: { primary: '#4ade80', secondary: '#22c55e', accent: '#bbf7d0', background: '#020e06' },
            themeMode: 'dark',
            fontFamily: 'Almarai',
            welcomeTitleColor: '#dcfce7',
            buttonStyle: 'pill',
            logoShape: 'circle',
            animationPreset: 'dynamic',
            heroBadge: '🔬 علوم الحياة والأحياء',
            introText: 'اكتشف أسرار الخلية والجسم البشري والنظم البيئية. تعلّم الأحياء بطريقة تفاعلية وممتعة.',
        }
    },
    // ── Humanities ──
    {
        id: 'history_sepia',
        name: 'History Hall',
        nameAr: 'التاريخ',
        emoji: '🏛️',
        category: 'humanities',
        subject: 'تاريخ',
        desc: 'بني ذهبي - حضارة وتاريخ',
        gradient: 'linear-gradient(135deg, #292015, #5c4a1e, #92702a)',
        accentDot: '#d4a017',
        config: {
            primaryColor: '#d4a017',
            colors: { primary: '#d4a017', secondary: '#b8860b', accent: '#ffd700', background: '#1a1208' },
            themeMode: 'dark',
            fontFamily: 'Amiri',
            welcomeTitleColor: '#fef3c7',
            buttonStyle: 'rounded',
            logoShape: 'rounded',
            animationPreset: 'subtle',
            heroBadge: '🏛️ رحلة عبر الزمن',
            introText: 'انطلق معنا في رحلة تاريخية شيّقة عبر الحضارات القديمة والأحداث الكبرى التي شكّلت العالم الذي نعيش فيه.',
        }
    },
    {
        id: 'geography_teal',
        name: 'Geo World',
        nameAr: 'الجغرافيا',
        emoji: '🌍',
        category: 'humanities',
        subject: 'جغرافيا',
        desc: 'أزرق فيروزي - الأرض والبيئة',
        gradient: 'linear-gradient(135deg, #042f2e, #134e4a, #0f766e)',
        accentDot: '#2dd4bf',
        config: {
            primaryColor: '#2dd4bf',
            colors: { primary: '#2dd4bf', secondary: '#14b8a6', accent: '#99f6e4', background: '#021510' },
            themeMode: 'dark',
            fontFamily: 'Cairo',
            welcomeTitleColor: '#ccfbf1',
            buttonStyle: 'rounded',
            logoShape: 'rounded',
            animationPreset: 'dynamic',
            heroBadge: '🌍 استكشاف الأرض',
            introText: 'تعلّم الجغرافيا البشرية والطبيعية - من القارات والمحيطات إلى الظواهر المناخية والتضاريس.',
        }
    },
    // ── Languages ──
    {
        id: 'english_royal',
        name: 'English Academy',
        nameAr: 'اللغة الإنجليزية',
        emoji: '🇬🇧',
        category: 'languages',
        subject: 'إنجليزي',
        desc: 'أحمر ملكي - اللغة الإنجليزية',
        gradient: 'linear-gradient(135deg, #1e0011, #7f1d1d, #b91c1c)',
        accentDot: '#f87171',
        config: {
            primaryColor: '#f87171',
            colors: { primary: '#f87171', secondary: '#ef4444', accent: '#fecaca', background: '#0d0007' },
            themeMode: 'dark',
            fontFamily: 'IBM Plex Sans Arabic',
            welcomeTitleColor: '#fee2e2',
            buttonStyle: 'pill',
            logoShape: 'circle',
            animationPreset: 'dynamic',
            heroBadge: '🎓 Master English Today',
            introText: 'Speak, write and think in English with confidence. Comprehensive courses from beginner to advanced levels with native-style teaching.',
        }
    },
    {
        id: 'arabic_gold',
        name: 'Arabic Master',
        nameAr: 'اللغة العربية',
        emoji: '📖',
        category: 'languages',
        subject: 'عربي',
        desc: 'أخضر إسلامي - لغة الضاد',
        gradient: 'linear-gradient(135deg, #0a1628, #1e3a5f, #1a4a3a)',
        accentDot: '#22c55e',
        config: {
            primaryColor: '#22c55e',
            colors: { primary: '#22c55e', secondary: '#16a34a', accent: '#86efac', background: '#040d14' },
            themeMode: 'dark',
            fontFamily: 'Amiri',
            welcomeTitleColor: '#f0fdf4',
            buttonStyle: 'rounded',
            logoShape: 'rounded',
            animationPreset: 'subtle',
            heroBadge: '📖 لسان العرب',
            introText: 'إتقن لغة الضاد نحواً وصرفاً وبلاغةً وأدباً. هنا حيث تلتقي الأصالة بالحداثة في تعليم اللغة العربية.',
        }
    },
    // ── Arts ──
    {
        id: 'art_violet',
        name: 'Art Studio',
        nameAr: 'الفنون',
        emoji: '🎨',
        category: 'arts',
        subject: 'فنون',
        desc: 'تدرجات لونية - إبداع فني',
        gradient: 'linear-gradient(135deg, #1e0038, #6d28d9, #db2777)',
        accentDot: '#e879f9',
        config: {
            primaryColor: '#e879f9',
            colors: { primary: '#e879f9', secondary: '#a855f7', accent: '#f0abfc', background: '#0e0018' },
            themeMode: 'dark',
            fontFamily: 'Cairo',
            welcomeTitleColor: '#fae8ff',
            buttonStyle: 'pill',
            logoShape: 'circle',
            animationPreset: 'dynamic',
            heroBadge: '🎨 عالم الفنون الجميلة',
            introText: 'أطلق إبداعك وانطلق في عالم الفنون البصرية والتصميم. دورات احترافية لكل من يعشق الجمال والإبداع.',
        }
    },
];

const TEMPLATE_CATEGORIES = [
    { id: 'all', label: 'الكل', emoji: '✨' },
    { id: 'classic', label: 'كلاسيكي', emoji: '🌟' },
    { id: 'stem', label: 'علوم وتقنية', emoji: '🔬' },
    { id: 'humanities', label: 'إنسانيات', emoji: '🏛️' },
    { id: 'languages', label: 'لغات', emoji: '🌐' },
    { id: 'arts', label: 'فنون', emoji: '🎨' },
];

// ─── Collapsible Section ─────────────────────────────────────────────────────
function Section({ title, icon: Icon, children, defaultOpen = true, badge }: any) {
    const [open, setOpen] = useState(defaultOpen);
    return (
        <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
            <button
                type="button"
                onClick={() => setOpen(!open)}
                className="w-full flex items-center justify-between px-5 py-4 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left"
            >
                <div className="flex items-center gap-3">
                    <div className="p-1.5 bg-indigo-100 dark:bg-indigo-900/50 rounded-lg text-indigo-600 dark:text-indigo-400">
                        <Icon size={16} />
                    </div>
                    <span className="font-bold text-slate-800 dark:text-white text-sm">{title}</span>
                    {badge && <span className="bg-indigo-100 text-indigo-700 text-xs px-2 py-0.5 rounded-full font-medium">{badge}</span>}
                </div>
                {open ? <ChevronDown size={16} className="text-slate-400" /> : <ChevronRight size={16} className="text-slate-400" />}
            </button>
            {open && <div className="p-5 space-y-4 bg-white dark:bg-slate-900">{children}</div>}
        </div>
    );
}

// ─── Toggle Row ──────────────────────────────────────────────────────────────
function ToggleRow({ label, desc, value, onChange }: { label: string; desc?: string; value: boolean; onChange: (v: boolean) => void }) {
    return (
        <div className="flex items-center justify-between gap-4 py-1">
            <div>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{label}</p>
                {desc && <p className="text-xs text-slate-400 mt-0.5">{desc}</p>}
            </div>
            <button
                type="button"
                onClick={() => onChange(!value)}
                className={`relative w-12 h-6 rounded-full transition-all duration-300 flex-shrink-0 ${value ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-600'}`}
            >
                <span className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-md transition-all duration-300 ${value ? 'right-1' : 'right-7'}`} />
            </button>
        </div>
    );
}

// ─── Color Input ─────────────────────────────────────────────────────────────
function ColorInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
    return (
        <div>
            <label className="block text-xs font-medium text-slate-500 mb-2">{label}</label>
            <div className="flex gap-2 items-center">
                <div className="relative">
                    <input type="color" className="w-10 h-10 rounded-lg cursor-pointer border border-slate-200 p-0.5" value={value} onChange={e => onChange(e.target.value)} />
                </div>
                <span className="text-xs font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-lg flex-1 text-slate-600 dark:text-slate-400">{value}</span>
            </div>
        </div>
    );
}

export function DesignManager({ tenant, onUpdate }: { tenant: any, onUpdate: (t: any) => void }) {
    const [formData, setFormData] = useState({
        name: tenant.name,
        primaryColor: tenant.primaryColor || '#2563eb',
        theme: tenant.theme || 'MODERN',
        logoUrl: tenant.logoUrl || '',
        welcomeTitle: tenant.themeConfig?.welcomeTitle || '',
        welcomeTitleColor: tenant.themeConfig?.welcomeTitleColor || '#1e293b',
        introText: tenant.themeConfig?.introText || '',
        buttonText: tenant.themeConfig?.buttonText || 'ابدأ رحلتك',
        logoShape: tenant.themeConfig?.logoShape || 'rounded',
        buttonStyle: tenant.themeConfig?.buttonStyle || 'rounded',
        fontFamily: tenant.themeConfig?.fontFamily || 'Cairo',
        heroImage: tenant.themeConfig?.heroImage || '',
        heroOverlayOpacity: tenant.themeConfig?.heroOverlayOpacity !== undefined ? tenant.themeConfig?.heroOverlayOpacity : 0.9,
        heroAlignment: tenant.themeConfig?.heroAlignment || 'center',
        heroLayout: tenant.themeConfig?.heroLayout || 'centered',
        heroBadge: tenant.themeConfig?.heroBadge || 'منصة تعليمية متقدمة',
        instructorName: tenant.themeConfig?.instructorName || tenant.name,
        instructorTitle: tenant.themeConfig?.instructorTitle || '',
        instructorExperience: tenant.themeConfig?.instructorExperience || '',
        iconColorLight: tenant.themeConfig?.iconColorLight || '#cbd5e1',
        showFeatures: tenant.themeConfig?.showFeatures !== false,
        showCourses: tenant.themeConfig?.showCourses !== false,
        showFooter: tenant.themeConfig?.showFooter !== false,
        showSocialLinks: tenant.themeConfig?.showSocialLinks !== false,
        showScrollIndicator: tenant.themeConfig?.showScrollIndicator !== false,
        showGooglePlay: tenant.themeConfig?.showGooglePlay === true,
        googlePlayLink: tenant.themeConfig?.googlePlayLink || '',
        showCustomBody: tenant.themeConfig?.showCustomBody === true,
        customBodyTitle: tenant.themeConfig?.customBodyTitle || '',
        customBodyText: tenant.themeConfig?.customBodyText || '',
        themeMode: tenant.themeConfig?.themeMode || 'dark',
        enableThemeToggle: tenant.themeConfig?.enableThemeToggle !== false,
        animationPreset: tenant.themeConfig?.animationPreset || 'dynamic',
        facebook: tenant.themeConfig?.social?.facebook || '',
        twitter: tenant.themeConfig?.social?.twitter || '',
        instagram: tenant.themeConfig?.social?.instagram || '',
        youtube: tenant.themeConfig?.social?.youtube || '',
        linkedin: tenant.themeConfig?.social?.linkedin || '',
        website: tenant.themeConfig?.social?.website || '',
        whatsappNumber: tenant.themeConfig?.whatsappNumber || tenant.mobileNumber || '',
        showWhatsappFloat: tenant.themeConfig?.showWhatsappFloat === true,
        promoVideoUrl: tenant.themeConfig?.promoVideoUrl || '',
        showAnnouncementBar: tenant.themeConfig?.showAnnouncementBar === true,
        announcementText: tenant.themeConfig?.announcementText || '',
        announcementColor: tenant.themeConfig?.announcementColor || '#4f46e5',
        statsStudents: tenant.themeConfig?.statsStudents || '',
        statsYears: tenant.themeConfig?.statsYears || '',
        statsCourses: tenant.themeConfig?.statsCourses || '',
        showStats: tenant.themeConfig?.showStats === true,
        headerStyle: tenant.themeConfig?.headerStyle || 'classic',
        cardStyle: tenant.themeConfig?.cardStyle || 'default',
        id: tenant.id,
        subdomain: tenant.subdomain,
        subject: tenant.subject,
        grades: tenant.grades
    });

    const [saving, setSaving] = useState(false);
    const [savedOk, setSavedOk] = useState(false);
    const [previewDevice, setPreviewDevice] = useState<'desktop'|'tablet'|'mobile'>('desktop');
    const [appliedPreset, setAppliedPreset] = useState<string | null>(null);
    const [templateCategory, setTemplateCategory] = useState('all');

    const set = (key: string, val: any) => setFormData(prev => ({ ...prev, [key]: val }));

    function applyPreset(preset: typeof PRESET_TEMPLATES[0]) {
        setFormData(prev => ({
            ...prev,
            primaryColor: preset.config.primaryColor,
            themeMode: preset.config.themeMode,
            fontFamily: preset.config.fontFamily,
            welcomeTitleColor: preset.config.welcomeTitleColor || prev.welcomeTitleColor,
            buttonStyle: preset.config.buttonStyle || prev.buttonStyle,
            logoShape: preset.config.logoShape || prev.logoShape,
            animationPreset: preset.config.animationPreset || prev.animationPreset,
            heroBadge: (preset.config as any).heroBadge || prev.heroBadge,
            introText: (preset.config as any).introText || prev.introText,
        }));
        setAppliedPreset(preset.id);
    }

    function buildThemeConfig() {
        return {
            welcomeTitle: formData.welcomeTitle,
            welcomeTitleColor: formData.welcomeTitleColor,
            introText: formData.introText,
            buttonText: formData.buttonText,
            logoShape: formData.logoShape,
            buttonStyle: formData.buttonStyle,
            fontFamily: formData.fontFamily,
            heroImage: formData.heroImage,
            heroOverlayOpacity: formData.heroOverlayOpacity,
            heroAlignment: formData.heroAlignment,
            heroLayout: formData.heroLayout,
            heroBadge: formData.heroBadge,
            instructorName: formData.instructorName,
            instructorTitle: formData.instructorTitle,
            instructorExperience: formData.instructorExperience,
            iconColorLight: formData.iconColorLight,
            showFeatures: formData.showFeatures,
            showCourses: formData.showCourses,
            showFooter: formData.showFooter,
            showSocialLinks: formData.showSocialLinks,
            showScrollIndicator: formData.showScrollIndicator,
            showGooglePlay: formData.showGooglePlay,
            googlePlayLink: formData.googlePlayLink,
            showCustomBody: formData.showCustomBody,
            customBodyTitle: formData.customBodyTitle,
            customBodyText: formData.customBodyText,
            themeMode: formData.themeMode,
            enableThemeToggle: formData.enableThemeToggle,
            animationPreset: formData.animationPreset,
            whatsappNumber: formData.whatsappNumber,
            showWhatsappFloat: formData.showWhatsappFloat,
            promoVideoUrl: formData.promoVideoUrl,
            showAnnouncementBar: formData.showAnnouncementBar,
            announcementText: formData.announcementText,
            announcementColor: formData.announcementColor,
            statsStudents: formData.statsStudents,
            statsYears: formData.statsYears,
            statsCourses: formData.statsCourses,
            showStats: formData.showStats,
            headerStyle: formData.headerStyle,
            cardStyle: formData.cardStyle,
            social: {
                facebook: formData.facebook,
                twitter: formData.twitter,
                instagram: formData.instagram,
                youtube: formData.youtube,
                linkedin: formData.linkedin,
                website: formData.website
            }
        };
    }

    async function handleSave(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        try {
            const updated = await fetchAPI(`/tenants/${tenant.id}`, {
                method: 'PATCH',
                body: JSON.stringify({
                    name: formData.name,
                    primaryColor: formData.primaryColor,
                    theme: formData.theme,
                    logoUrl: formData.logoUrl,
                    themeConfig: buildThemeConfig()
                })
            });
            onUpdate(updated);
            setSavedOk(true);
            setTimeout(() => setSavedOk(false), 3000);
        } catch (error) {
            alert('فشل تحديث التصميم');
        } finally {
            setSaving(false);
        }
    }

    const previewData = {
        ...formData,
        themeConfig: buildThemeConfig()
    };

    const deviceWidths = { desktop: 'w-full', tablet: 'w-[768px]', mobile: 'w-[390px]' };
    const deviceScales = { desktop: 'scale-[0.55]', tablet: 'scale-[0.5]', mobile: 'scale-[0.45]' };
    const deviceOrigins = { desktop: 'w-[182%]', tablet: 'w-[200%]', mobile: 'w-[222%]' };

    return (
        <div className="flex gap-6 items-start max-w-3xl mx-auto">
            <form onSubmit={handleSave} className="w-full space-y-6">
                
                {/* ─── Identity & Texts ─── */}
                <Section title="تعديل النصوص والمحتوى" icon={Type}>
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">اسم المنصة</label>
                        <input type="text" required className="w-full px-3 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 dark:text-white" value={formData.name} onChange={e => set('name', e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">عنوان الترحيب (Hero)</label>
                        <textarea rows={2} className="w-full px-3 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 dark:text-white resize-none" placeholder="أهلاً بك في أكاديمية..." value={formData.welcomeTitle} onChange={e => set('welcomeTitle', e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">نص الوصف</label>
                        <textarea rows={3} className="w-full px-3 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 dark:text-white resize-none" placeholder="منصتك التعليمية المتكاملة..." value={formData.introText} onChange={e => set('introText', e.target.value)} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">نص الزر الرئيسي</label>
                            <input type="text" className="w-full px-3 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 dark:text-white" value={formData.buttonText} onChange={e => set('buttonText', e.target.value)} />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">الشارة (Badge)</label>
                            <input type="text" className="w-full px-3 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 dark:text-white" value={formData.heroBadge} onChange={e => set('heroBadge', e.target.value)} />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">رابط الشعار</label>
                            <input type="url" placeholder="https://..." className="w-full px-3 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 dark:text-white" value={formData.logoUrl} onChange={e => set('logoUrl', e.target.value)} />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">رابط صورة الغلاف</label>
                            <input type="url" placeholder="https://..." className="w-full px-3 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 dark:text-white" value={formData.heroImage} onChange={e => set('heroImage', e.target.value)} />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">رقم الواتساب (مع كود الدولة)</label>
                        <input type="text" placeholder="مثال: 201012345678" className="w-full px-3 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 dark:text-white" dir="ltr" value={formData.whatsappNumber} onChange={e => set('whatsappNumber', e.target.value)} />
                    </div>
                </Section>

                {/* ─── Social Links ─── */}
                <Section title="إضافة روابط وسائل التواصل" icon={Globe} defaultOpen={true}>
                    <div className="space-y-2">
                        {[
                            {icon: Facebook, key: 'facebook', label: 'فيسبوك', color: 'text-blue-600'},
                            {icon: Twitter, key: 'twitter', label: 'تويتر (X)', color: 'text-sky-500'},
                            {icon: Instagram, key: 'instagram', label: 'انستجرام', color: 'text-pink-500'},
                            {icon: Youtube, key: 'youtube', label: 'يوتيوب', color: 'text-red-500'},
                            {icon: Linkedin, key: 'linkedin', label: 'لينكد إن', color: 'text-blue-700'},
                            {icon: Globe, key: 'website', label: 'الموقع الإلكتروني', color: 'text-teal-500'},
                        ].map(({ icon: Icon, key, label, color }) => (
                            <div key={key} className="flex items-center gap-2">
                                <Icon size={16} className={`${color} flex-shrink-0`} />
                                <input
                                    type="url"
                                    placeholder={`رابط ${label}`}
                                    className="flex-1 px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 dark:text-white"
                                    dir="ltr"
                                    value={(formData as any)[key]}
                                    onChange={e => set(key, e.target.value)}
                                />
                            </div>
                        ))}
                    </div>
                </Section>

                <div className="flex justify-end pt-4">
                    <button
                        type="submit"
                        disabled={saving}
                        className={`flex items-center gap-2 px-8 py-3 rounded-xl font-bold text-sm shadow-lg transition-all hover:scale-105 active:scale-95 ${
                            savedOk
                                ? 'bg-emerald-500 text-white shadow-emerald-200'
                                : 'bg-indigo-600 text-white shadow-indigo-200 hover:bg-indigo-700'
                        }`}
                    >
                        {saving ? <Loader2 size={18} className="animate-spin" /> : savedOk ? <Check size={18} /> : <Save size={18} />}
                        {saving ? 'جاري الحفظ...' : savedOk ? 'تم الحفظ بنجاح!' : 'حفظ التعديلات'}
                    </button>
                </div>
            </form>
        </div>
    );
}


function SocialInput({ icon: Icon, placeholder, value, onChange }: { icon: any, placeholder: string, value: string, onChange: (val: string) => void }) {
    return (
        <div className="relative">
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
                <Icon size={16} />
            </div>
            <input
                type="url"
                placeholder={placeholder}
                className="w-full pr-10 pl-3 py-2 border rounded-lg text-sm"
                value={value}
                onChange={e => onChange(e.target.value)}
            />
        </div>
    );
}

function SettingsManager({ tenant, onUpdate, router }: { tenant: any, onUpdate: any, router: any }) {
    const [loading, setLoading] = useState(false);

    const toggleStatus = async () => {
        if (!confirm(`هل أنت متأكد من أنك تريد ${tenant.isActive ? 'إيقاف' : 'تفعيل'} هذه المنصة؟`)) return;
        setLoading(true);
        try {
            const endpoint = tenant.isActive ? `/admin/tenants/${tenant.id}/deactivate` : `/admin/tenants/${tenant.id}/activate`;
            const body = tenant.isActive ? undefined : {
                start: new Date().toISOString(),
                end: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString() // 1 year default
            };

            await fetchAPI(endpoint, {
                method: 'POST',
                body: body ? JSON.stringify(body) : undefined
            });
            onUpdate({ ...tenant, isActive: !tenant.isActive });
        } catch (error) {
            console.error(error);
            alert('حدث خطأ أثناء تغيير الحالة.');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm(`تحذير خطير جداً!\nهل أنت متأكد من رغبتك في حذف منصة '${tenant.name}' نهائياً بالكامل؟\nسيتم مسح الكورسات، والطلاب، ونتائج الامتحانات وكل البيانات ولن يمكن استرجاعها.`)) return;

        const verification = prompt(`لحذف المنصة، يرجى كتابة اسم المنصة لتأكيد الحذف: ${tenant.name}`);
        if (verification !== tenant.name) {
            alert('لم يتم الحذف: اسم المنصة غير متطابق.');
            return;
        }

        setLoading(true);
        try {
            await fetchAPI(`/admin/tenants/${tenant.id}/delete`, {
                method: 'POST'
            });
            alert('تم حذف المنصة بنجاح.');
            router.push('/admin');
        } catch (error) {
            console.error(error);
            alert('حدث خطأ أثناء حذف المنصة.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6">إعدادات المنصة المتقدمة</h2>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h3 className="font-bold text-lg flex items-center gap-2 text-slate-800 dark:text-white">
                            <ShieldAlert className="text-orange-500" size={20} />
                            حالة تشغيل المنصة
                        </h3>
                        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                            عند إيقاف المنصة، لن يتمكن المعلم أو طلابه من الدخول إليها أو التفاعل مع محتواها.
                        </p>
                    </div>
                    <button
                        onClick={toggleStatus}
                        disabled={loading}
                        className={`px-6 py-3 rounded-lg font-bold text-white transition-colors flex items-center justify-center min-w-[150px]
                            ${tenant.isActive ? 'bg-orange-500 hover:bg-orange-600' : 'bg-emerald-500 hover:bg-emerald-600'}
                        `}
                    >
                        {loading ? <Loader2 size={18} className="animate-spin" /> : (
                            tenant.isActive ? 'إيقاف المنصة' : 'تشغيل المنصة'
                        )}
                    </button>
                </div>
            </div>

            <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/50 rounded-2xl p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h3 className="font-bold text-lg flex items-center gap-2 text-red-700 dark:text-red-400">
                            <AlertTriangle size={20} />
                            حذف المنصة نهائياً
                        </h3>
                        <p className="text-red-600/80 dark:text-red-400/80 text-sm mt-1 max-w-xl">
                            سيؤدي هذا الإجراء إلى مسح كافة بيانات المعلم، وكورساته، وتسجيلات الطلاب، وجميع الملفات المرتبطة بشكل دائم. هذا الإجراء لا يمكن التراجع عنه!
                        </p>
                    </div>
                    <button
                        onClick={handleDelete}
                        disabled={loading}
                        className="px-6 py-3 rounded-lg font-bold text-white bg-red-600 hover:bg-red-700 transition-colors flex items-center justify-center gap-2 min-w-[150px]"
                    >
                        {loading ? <Loader2 size={18} className="animate-spin" /> : (
                            <>
                                <Trash2 size={18} />
                                حذف نهائي
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
