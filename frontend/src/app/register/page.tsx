'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { User, Lock, Mail, ChevronLeft, Eye, EyeOff, Loader2, Phone, Book, Globe, CheckCircle, MapPin } from 'lucide-react';
import { fetchAPI } from '../../lib/api';

// ── Egyptian grade groups ──────────────────────────────────────────────────
const EGYPTIAN_GRADES = [
    { key: 'PREPARATORY', label: 'المرحلة الإعدادية' },
    { key: 'SECONDARY', label: 'المرحلة الثانوية' },
    { key: 'AZHAR_PREP', label: 'الأزهر الإعدادي' },
    { key: 'AZHAR_SEC', label: 'الأزهر الثانوي' },
];

// ── Sudanese grade groups ──────────────────────────────────────────────────
const SUDANESE_GRADES = [
    { key: 'SD_MIDDLE', label: 'المرحلة المتوسطة (الأول → الثالث متوسط)' },
    { key: 'SD_SECONDARY_SCIENCE', label: 'الثانوي – المسار العلمي' },
    { key: 'SD_SECONDARY_ARTS', label: 'الثانوي – المسار الأدبي' },
];

// ── Egyptian governorates ──────────────────────────────────────────────────
const EGYPTIAN_GOVS = [
    'القاهرة', 'الجيزة', 'الإسكندرية', 'الدقهلية', 'الشرقية', 'المنوفية',
    'القليوبية', 'البحيرة', 'الغربية', 'بورسعيد', 'دمياط', 'الإسماعيلية',
    'السويس', 'كفر الشيخ', 'الفيوم', 'بني سويف', 'مطروح', 'شمال سيناء',
    'جنوب سيناء', 'المنيا', 'أسيوط', 'سوهاج', 'قنا', 'البحر الأحمر',
    'الأقصر', 'أسوان', 'الواحات', 'الوادي الجديد',
];

// ── Sudanese states ────────────────────────────────────────────────────────
const SUDANESE_STATES = [
    'الخرطوم', 'الجزيرة', 'النيل الأبيض', 'النيل الأزرق', 'سنار',
    'كسلا', 'البحر الأحمر', 'القضارف', 'نهر النيل', 'الشمالية',
    'شمال كردفان', 'جنوب كردفان', 'غرب كردفان', 'شمال دارفور',
    'جنوب دارفور', 'وسط دارفور', 'شرق دارفور', 'غرب دارفور',
];

function TeacherRegisterForm() {
    const router = useRouter();
    const searchParams = useSearchParams();

    // nationality from modal param: 'egyptian' | 'sudanese'
    const nationalityParam = searchParams.get('nationality') as 'egyptian' | 'sudanese' | null;
    const [nationality, setNationality] = useState<'egyptian' | 'sudanese'>(
        nationalityParam === 'sudanese' ? 'sudanese' : 'egyptian'
    );

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        governorate: nationalityParam === 'sudanese' ? 'الخرطوم' : 'القاهرة',
        password: '',
        confirmPassword: '',
        subject: '',
        domain: '',
        serviceType: 'PLATFORM_ONLY',
    });

    const [selectedGrades, setSelectedGrades] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [success, setSuccess] = useState(false);
    const [createdDomain, setCreatedDomain] = useState('');

    // Reset grades and governorate when switching nationality
    useEffect(() => {
        setSelectedGrades([]);
        setFormData(prev => ({
            ...prev,
            governorate: nationality === 'sudanese' ? 'الخرطوم' : 'القاهرة'
        }));
    }, [nationality]);

    const toggleGrade = (grade: string) => {
        setSelectedGrades(prev =>
            prev.includes(grade) ? prev.filter(g => g !== grade) : [...prev, grade]
        );
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError('كلمات المرور غير متطابقة');
            setIsLoading(false);
            return;
        }
        if (selectedGrades.length === 0) {
            setError('يرجى اختيار مرحلة دراسية واحدة على الأقل');
            setIsLoading(false);
            return;
        }
        if (!formData.governorate) {
            setError('يرجى اختيار اسم المحافظة');
            setIsLoading(false);
            return;
        }

        try {
            const res = await fetchAPI('/auth/teacher-request', {
                method: 'POST',
                body: JSON.stringify({
                    name: formData.name,
                    email: formData.email,
                    phone: formData.phone,
                    governorate: formData.governorate,
                    password: formData.password,
                    subject: formData.subject,
                    grades: selectedGrades,
                    domain: formData.domain || `user-${Date.now()}`,
                    idCardUrl: 'https://placehold.co/600x400',
                    serviceType: formData.serviceType,
                    nationality,
                }),
            });
            const finalSubdomain = res?.subdomain || res?.tenant?.subdomain || formData.domain;
            setCreatedDomain(finalSubdomain);
            setSuccess(true);
        } catch (err: any) {
            setError(err.message || 'فشل التسجيل');
        } finally {
            setIsLoading(false);
        }
    };

    if (success) {
        const platformHost = process.env.NODE_ENV === 'production' ? 'alshateracademy.com' : 'localhost:3000';
        const platformUrl = `http://${createdDomain}.${platformHost}`;

        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4" dir="rtl">
                <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-xl max-w-lg w-full text-center border border-slate-100 dark:border-slate-800 animate-fade-in">
                    <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                        <CheckCircle size={44} />
                    </div>
                    <span className="inline-block px-3 py-1 bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-full text-xs font-bold mb-3">
                        تم القبول وتفعيل المنصة فوراً ✨
                    </span>
                    <h2 className="text-2xl font-extrabold mb-3 text-slate-800 dark:text-white">
                        مرحباً بك أستاذ/ة {formData.name} 🎉
                    </h2>
                    <p className="text-slate-600 dark:text-slate-300 mb-5 text-sm leading-relaxed">
                        تم قبولك وتفعيل منصتك التعليمية بنجاح! حسابك ومنصتك جاهزان الآن بشكل كامل.
                    </p>

                    <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 text-right mb-5 space-y-2">
                        <div className="text-xs font-bold text-slate-500">رابط منصتك التعليمية:</div>
                        <a
                            href={platformUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="block font-mono text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:underline break-all"
                            dir="ltr"
                        >
                            {createdDomain}.{platformHost}
                        </a>
                        <div className="text-xs text-slate-500 pt-1 border-t border-slate-200 dark:border-slate-700 flex justify-between">
                            <span>المحافظة: <strong className="text-slate-700 dark:text-slate-200">{formData.governorate}</strong></span>
                            <span>المادة: <strong className="text-slate-700 dark:text-slate-200">{formData.subject}</strong></span>
                        </div>
                    </div>

                    <div className="p-3.5 bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/80 rounded-2xl mb-6 text-xs text-emerald-800 dark:text-emerald-300 font-medium flex items-center gap-2">
                        <span className="text-lg">💬</span>
                        <span>ستصلك الآن رسالة ترحيبية وتأكيد عبر الواتساب على رقمك ({formData.phone}) خلال لحظات!</span>
                    </div>

                    <div className="space-y-3">
                        <a
                            href={platformUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="block w-full py-3.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-600/20 text-center"
                        >
                            زيارة منصتك الآن
                        </a>
                        <Link
                            href="/login"
                            className="block w-full py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl font-bold hover:bg-slate-200 transition-colors text-center text-sm"
                        >
                            تسجيل الدخول إلى لوحة التحكم
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const gradeOptions = nationality === 'sudanese' ? SUDANESE_GRADES : EGYPTIAN_GRADES;

    return (
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-slate-50 dark:bg-slate-950" dir="rtl">
            {/* Visual Side */}
            <div className="hidden lg:flex flex-col justify-center items-center bg-gradient-to-br from-indigo-900 to-slate-900 text-white p-12 relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop')] bg-cover bg-center opacity-20"></div>
                <div className="relative z-10 max-w-lg text-center">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                        <h1 className="text-5xl font-extrabold mb-6">ابني أكاديميتك الرقمية</h1>
                        <p className="text-xl text-slate-300 mb-8">
                            انضم إلى آلاف المعلمين الذين يغيرون تجربة التعليم. احصل على منصتك الخاصة، وتطبيق جوال، وأدوات استوديو متكاملة.
                        </p>
                        <div className="grid grid-cols-2 gap-4 text-right">
                            <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm">
                                <h3 className="font-bold text-lg mb-1">دومين خاص بك</h3>
                                <p className="text-sm text-slate-300">ابدأ بـ your-name.alshateracademy.com فوراً.</p>
                            </div>
                            <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm">
                                <h3 className="font-bold text-lg mb-1">آمن وخاص</h3>
                                <p className="text-sm text-slate-300">محتواك، طلابك، وقواعدك الخاصة.</p>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Form Side */}
            <div className="flex p-4 sm:p-8 overflow-y-auto h-screen">
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="m-auto my-auto py-10 px-6 sm:px-8 w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl"
                >
                    <div className="text-center mb-8">
                        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
                            طلب انضمام معلم
                        </h2>
                        <p className="text-slate-500 dark:text-slate-400 mt-2">ابدأ رحلتك التعليمية الرقمية في دقائق</p>
                    </div>

                    {/* ── Nationality Toggle ── */}
                    <div className="mb-6">
                        <label className="block text-sm font-bold mb-2 text-right text-slate-600 dark:text-slate-400">الجنسية</label>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setNationality('egyptian')}
                                className={`flex items-center justify-center gap-2 p-3 rounded-xl border-2 font-bold text-sm transition-all ${nationality === 'egyptian'
                                    ? 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
                                    : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:border-slate-300'
                                    }`}
                            >
                                <span className="text-xl">🇪🇬</span> مصري
                            </button>
                            <button
                                type="button"
                                onClick={() => setNationality('sudanese')}
                                className={`flex items-center justify-center gap-2 p-3 rounded-xl border-2 font-bold text-sm transition-all ${nationality === 'sudanese'
                                    ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                                    : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:border-slate-300'
                                    }`}
                            >
                                <span className="text-xl">🇸🇩</span> سوداني
                            </button>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {error && (
                            <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-600 border border-red-200 dark:border-red-800 rounded-xl text-sm font-medium">
                                {error}
                            </div>
                        )}

                        {/* Personal Info */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-bold uppercase text-slate-400 tracking-wider text-right">المعلومات الشخصية</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1.5 text-right">الاسم الكامل</label>
                                    <div className="relative">
                                        <User className="absolute right-3 top-3 text-slate-400 w-5 h-5" />
                                        <input
                                            type="text" required
                                            className="w-full pr-10 pl-4 py-2.5 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-xl border focus:ring-2 focus:ring-indigo-500 outline-none text-right text-slate-900 dark:text-white"
                                            placeholder="أ. محمد الشاطر"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1.5 text-right">رقم الهاتف</label>
                                    <div className="relative">
                                        <Phone className="absolute right-3 top-3 text-slate-400 w-5 h-5" />
                                        <input
                                            type="tel" required
                                            className="w-full pr-10 pl-4 py-2.5 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-xl border focus:ring-2 focus:ring-indigo-500 outline-none text-right text-slate-900 dark:text-white"
                                            placeholder={nationality === 'sudanese' ? '09xxxxxxxx' : '01xxxxxxxxx'}
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1.5 text-right">البريد الإلكتروني</label>
                                    <div className="relative">
                                        <Mail className="absolute right-3 top-3 text-slate-400 w-5 h-5" />
                                        <input
                                            type="email" required
                                            className="w-full pr-10 pl-4 py-2.5 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-xl border focus:ring-2 focus:ring-indigo-500 outline-none text-right text-slate-900 dark:text-white"
                                            placeholder="teacher@example.com"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1.5 text-right">
                                        {nationality === 'sudanese' ? 'الولاية' : 'المحافظة'} <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <MapPin className="absolute right-3 top-3 text-slate-400 w-5 h-5 pointer-events-none" />
                                        <select
                                            required
                                            className="w-full pr-10 pl-4 py-2.5 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-xl border focus:ring-2 focus:ring-indigo-500 outline-none text-right text-slate-900 dark:text-white appearance-none cursor-pointer"
                                            value={formData.governorate}
                                            onChange={(e) => setFormData({ ...formData, governorate: e.target.value })}
                                        >
                                            {(nationality === 'sudanese' ? SUDANESE_STATES : EGYPTIAN_GOVS).map((g) => (
                                                <option key={g} value={g}>{g}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Professional Profile */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-bold uppercase text-slate-400 tracking-wider text-right">الملف المهني</h3>
                            <div>
                                <label className="block text-sm font-medium mb-1.5 text-right">المادة الدراسية</label>
                                <div className="relative">
                                    <Book className="absolute right-3 top-3 text-slate-400 w-5 h-5" />
                                    <input
                                        type="text" required
                                        className="w-full pr-10 pl-4 py-2.5 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-xl border focus:ring-2 focus:ring-indigo-500 outline-none text-right text-slate-900 dark:text-white"
                                        placeholder="مثال: الرياضيات، الفيزياء"
                                        value={formData.subject}
                                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                    />
                                </div>
                            </div>

                            {/* Grade checkboxes — change dynamically with nationality */}
                            <div>
                                <label className="block text-sm font-medium mb-2 text-right">
                                    المراحل الدراسية
                                    {nationality === 'sudanese' && (
                                        <span className="mr-2 text-xs text-green-600 font-normal">(المنهج السوداني)</span>
                                    )}
                                </label>
                                <div className="space-y-2">
                                    {gradeOptions.map(grade => (
                                        <label
                                            key={grade.key}
                                            className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${selectedGrades.includes(grade.key)
                                                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                                                : 'border-slate-200 dark:border-slate-700'
                                                }`}
                                        >
                                            <input
                                                type="checkbox"
                                                className="w-5 h-5 rounded text-indigo-600 focus:ring-indigo-500"
                                                checked={selectedGrades.includes(grade.key)}
                                                onChange={() => toggleGrade(grade.key)}
                                            />
                                            <span className="font-medium text-sm">{grade.label}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Platform Data */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-bold uppercase text-slate-400 tracking-wider text-right">بيانات المنصة</h3>
                            <div>
                                <label className="block text-sm font-medium mb-1.5 text-right">رابط منصتك (Subdomain)</label>
                                <div className="flex flex-col sm:flex-row gap-2 w-full" dir="ltr">
                                    <div className="relative w-full">
                                        <input
                                            type="text" required
                                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-xl border focus:ring-2 focus:ring-indigo-500 outline-none text-left text-slate-900 dark:text-white"
                                            placeholder="your-name"
                                            value={formData.domain}
                                            onChange={(e) => {
                                                const val = e.target.value.toLowerCase().replace(/[^a-z\-]/g, '');
                                                setFormData({ ...formData, domain: val });
                                            }}
                                        />
                                        <Globe className="absolute left-3 top-3 text-slate-400 w-5 h-5" />
                                    </div>
                                    <div className="flex w-full sm:w-auto bg-slate-100 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2.5 items-center justify-center text-slate-500 text-sm font-medium whitespace-nowrap">
                                        .alshateracademy.com
                                    </div>
                                </div>
                                <p className="text-xs text-slate-400 mt-1 text-right">استخدم حروف إنجليزية وعلامة ( - ) فقط، بدون أرقام</p>
                            </div>
                        </div>

                        {/* Security */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-bold uppercase text-slate-400 tracking-wider text-right">الأمان</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="relative">
                                    <Lock className="absolute right-3 top-3 text-slate-400 w-5 h-5" />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        required
                                        className="w-full pr-10 pl-12 py-2.5 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-xl border focus:ring-2 focus:ring-indigo-500 outline-none text-right text-slate-900 dark:text-white"
                                        placeholder="كلمة المرور"
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    />
                                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute left-3 top-3 text-slate-400 hover:text-slate-600">
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                                <div className="relative">
                                    <Lock className="absolute right-3 top-3 text-slate-400 w-5 h-5" />
                                    <input
                                        type="password" required
                                        className="w-full pr-10 pl-4 py-2.5 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-xl border focus:ring-2 focus:ring-indigo-500 outline-none text-right text-slate-900 dark:text-white"
                                        placeholder="تأكيد كلمة المرور"
                                        value={formData.confirmPassword}
                                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 disabled:opacity-70 disabled:cursor-not-allowed mt-8 text-lg"
                        >
                            {isLoading ? (
                                <><Loader2 className="w-5 h-5 animate-spin" />جاري تقديم الطلب...</>
                            ) : (
                                <>إرسال الطلب <ChevronLeft size={20} /></>
                            )}
                        </button>
                    </form>

                    <p className="mt-8 text-center text-slate-500 text-sm">
                        <span>لديك حساب بالفعل؟ </span>
                        <Link href="/login" className="text-indigo-600 font-bold hover:underline">تسجيل الدخول</Link>
                    </p>
                </motion.div>
            </div>
        </div>
    );
}

export default function RegisterPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-slate-950"><div className="w-10 h-10 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" /></div>}>
            <TeacherRegisterForm />
        </Suspense>
    );
}
