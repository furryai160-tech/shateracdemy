'use client';

import { useState, useEffect, useCallback } from 'react';
import { fetchAPI } from '@/lib/api';
import {
    Sparkles, Bot, User, FileJson, CheckCircle2,
    Loader2, Palette, RefreshCw, Trash2, AlertCircle,
    ChevronDown, Wand2, Eye, Download, Copy, Check,
    GraduationCap, Zap, Star
} from 'lucide-react';

// =============================================
// Types
// =============================================
interface Teacher {
    id: string;
    name: string;
    subdomain: string;
    subject: string | null;
    logoUrl: string | null;
    isActive: boolean;
}

interface AiConfig {
    id: string;
    tenantId: string | null;
    teacherName: string;
    teacherSubject: string | null;
    aiDescription: string;
    generatedTheme: any;
    isActive: boolean;
    lastGenerated: string | null;
    tenant?: { id: string; name: string; subdomain: string };
}

interface GeneratedTheme {
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    gradientFrom: string;
    gradientTo: string;
    theme: string;
    fontFamily: string;
    heroTitle: string;
    heroSubtitle: string;
    platformName: string;
    brandPersonality: string;
    colorMoodDescription: string;
    ctaText: string;
    features: { icon: string; title: string; description: string }[];
    testimonialQuote: string;
    footerTagline: string;
    socialProofText: string;
    animationStyle: string;
}

// =============================================
// Component
// =============================================
export default function AdminAiPage() {
    // Form State
    const [teachers, setTeachers] = useState<Teacher[]>([]);
    const [selectedTeacherId, setSelectedTeacherId] = useState<string>('');
    const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
    const [aiDescription, setAiDescription] = useState('');
    const [geminiApiKey, setGeminiApiKey] = useState('');
    const [showApiKey, setShowApiKey] = useState(false);

    // UI State
    const [loading, setLoading] = useState(false);
    const [htmlLoading, setHtmlLoading] = useState(false);
    const [fetchingConfig, setFetchingConfig] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [copiedJson, setCopiedJson] = useState(false);

    // Result State
    const [currentConfig, setCurrentConfig] = useState<AiConfig | null>(null);
    const [generatedTheme, setGeneratedTheme] = useState<GeneratedTheme | null>(null);
    const [showJsonPreview, setShowJsonPreview] = useState(false);

    // =========================================
    // Load teachers + current config
    // =========================================
    const loadData = useCallback(async () => {
        setFetchingConfig(true);
        try {
            const [teacherList, config] = await Promise.all([
                fetchAPI('/ai/teachers'),
                fetchAPI('/ai/config').catch(() => null),
            ]);
            setTeachers(teacherList || []);
            if (config) {
                setCurrentConfig(config);
                setGeneratedTheme(config.generatedTheme || null);
                // Pre-fill form
                setAiDescription(config.aiDescription || '');
                if (config.tenantId) setSelectedTeacherId(config.tenantId);
            }
        } catch (e: any) {
            setError('┘╪┤┘ ╪ز╪ص┘à┘è┘ ╪د┘╪ذ┘è╪د┘╪د╪ز: ' + (e.message || '╪«╪╖╪ث ╪║┘è╪▒ ┘à╪╣╪▒┘ê┘'));
        } finally {
            setFetchingConfig(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    useEffect(() => {
        if (selectedTeacherId) {
            const t = teachers.find(t => t.id === selectedTeacherId) || null;
            setSelectedTeacher(t);
        } else {
            setSelectedTeacher(null);
        }
    }, [selectedTeacherId, teachers]);

    // =========================================
    // Upload Custom HTML Page
    // =========================================
    const handleHtmlUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!selectedTeacherId) {
            setError('┘è╪ش╪ذ ╪د╪«╪ز┘è╪د╪▒ ╪د┘┘à╪»╪▒╪│ ╪ث┘ê┘╪د┘ï ┘é╪ذ┘ ╪▒┘╪╣ ╪د┘╪ز╪╡┘à┘è┘à');
            return;
        }
        const inputEl = e.target;
        setHtmlLoading(true);
        setError(null);
        setSuccess(null);
        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                const htmlContent = event.target?.result as string;
                if (!htmlContent.trim()) { setError('╪د┘┘à┘┘ ┘╪د╪▒╪║'); setHtmlLoading(false); return; }
                const result = await fetchAPI('/ai/html', {
                    method: 'POST',
                    body: JSON.stringify({
                        tenantId: selectedTeacherId,
                        htmlContent,
                        pageName: file.name.replace('.html', ''),
                    }),
                });
                setSuccess(result.message || '╪ز┘à ╪▒┘╪╣ ╪د┘╪ز╪╡┘à┘è┘à ╪ذ┘╪ش╪د╪ص! ظ£ذ');
            } catch (err: any) {
                setError(err.message || '╪ص╪»╪س ╪«╪╖╪ث ╪ث╪س┘╪د╪ة ╪د┘╪▒┘╪╣');
            } finally {
                setHtmlLoading(false);
                inputEl.value = '';
            }
        };
        reader.onerror = () => { setError('╪ز╪╣╪░┘ّ╪▒ ┘é╪▒╪د╪ة╪ر ╪د┘┘à┘┘'); setHtmlLoading(false); inputEl.value = ''; };
        reader.readAsText(file, 'UTF-8');
    };

    const handleRemoveHtml = async () => {
        if (!selectedTeacherId) return;
        if (!confirm('┘ç╪ز╪ص╪░┘ ╪د┘╪ز╪╡┘à┘è┘à ╪د┘┘à╪«╪╡╪╡ ┘ê╪ز╪▒╪ش╪╣ ┘┘┘ template ╪د┘╪د┘╪ز╪▒╪د╪╢┘è. ┘à╪ز╪ث┘â╪»╪ا')) return;
        try {
            const result = await fetchAPI(`/ai/html/${selectedTeacherId}`, { method: 'DELETE' });
            setSuccess(result.message);
        } catch (err: any) {
            setError(err.message);
        }
    };

    // =========================================
    // Upload Manual JSON
    // =========================================
    const mapJsonToTheme = (raw: any): any => {
        // ╪»╪╣┘à ┘ç┘è┘â┘ design-tokens ╪د┘┘à╪╣┘é╪» (colors.primary.main, content.heroTitle, ╪ح┘╪«)
        const primaryColor =
            raw.primaryColor ||
            raw.colors?.primary?.main ||
            raw.colors?.primary ||
            '#4f46e5';

        const secondaryColor =
            raw.secondaryColor ||
            raw.colors?.secondary?.main ||
            raw.colors?.secondary ||
            '#7c3aed';

        const accentColor =
            raw.accentColor ||
            raw.colors?.accent?.main ||
            raw.colors?.accent ||
            '#06b6d4';

        const bgColor =
            raw.colors?.background?.default ||
            raw.colors?.background ||
            raw.backgroundColor ||
            '#020617';

        const fontFamily =
            raw.typography?.fontFamily?.primary ||
            raw.typography?.fontFamily ||
            raw.fontFamily ||
            'Cairo';

        const heroTitle =
            raw.hero?.title ||
            raw.content?.heroTitle ||
            raw.heroTitle ||
            raw.meta?.name ||
            '';

        const heroSubtitle =
            raw.hero?.subtitle ||
            raw.content?.heroSubtitle ||
            raw.heroSubtitle ||
            '';

        const buttonText =
            raw.hero?.buttonText ||
            raw.ctaText ||
            '╪د╪┤╪ز╪▒┘â ╪د┘╪ت┘';

        const footerText =
            raw.footer?.text ||
            raw.content?.copyright ||
            '';

        const features = raw.features || raw.content?.features || [];

        // ┘╪ذ┘┘è ┘â╪د╪خ┘╪د┘ï ┘à┘ê╪ص╪»╪د┘ï ┘è╪│╪ز┘ê╪╣╪ذ ╪ث┘è ┘ç┘è┘â┘
        return {
            // ╪د┘┘ç┘è┘â┘ ╪د┘┘é┘è╪د╪│┘è ╪د┘╪░┘è ┘è┘é╪▒╪ث┘ç TenantLandingPage
            primaryColor,
            colors: {
                primary: primaryColor,
                secondary: secondaryColor,
                accent: accentColor,
                background: bgColor,
            },
            typography: { fontFamily },
            hero: { title: heroTitle, subtitle: heroSubtitle, buttonText },
            features,
            footer: { text: footerText },
            // ╪ث┘è╪╢╪د┘ï ╪د╪ص╪ز┘╪╕ ╪ذ┘â┘ ╪د┘┘ raw data ┘┘┘à╪▒┘ê┘╪ر
            _raw: raw,
        };
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // ┘╪ص┘╪╕ reference ┘é╪ذ┘ reset ╪د┘┘ input
        const inputEl = e.target;

        setLoading(true);
        setError(null);
        setSuccess(null);
        setGeneratedTheme(null);

        const reader = new FileReader();

        reader.onload = async (event) => {
            let jsonContent: any;

            // 1) ┘╪ص╪د┘ê┘ ┘╪ص┘┘ ╪د┘┘ JSON
            try {
                jsonContent = JSON.parse(event.target?.result as string);
            } catch {
                setError('╪د┘┘à┘┘ ┘┘è╪│ JSON ╪╡╪ص┘è╪ص╪د┘ï ظ¤ ╪ز╪ث┘â╪» ╪ث┘ ╪د┘┘à┘┘ ╪│┘┘è┘à ┘ê┘╪د ┘è╪ص╪ز┘ê┘è ╪╣┘┘ë ┘┘ê╪د╪╡┘ ╪▓╪د╪خ╪»╪ر ╪ث┘ê ╪ث╪«╪╖╪د╪ة ╪ز┘╪│┘è┘é.');
                setLoading(false);
                inputEl.value = '';
                return;
            }

            // 2) ┘╪ص┘ê┘ّ┘ ╪ث┘è ┘ç┘è┘â┘ ┘┘┘ç┘è┘â┘ ╪د┘┘à┘ê╪ص╪»
            const mappedTheme = mapJsonToTheme(jsonContent);

            // 3) ┘╪▒┘╪╣ ┘┘╪│┘è╪▒┘╪▒
            try {
                const body: any = {
                    jsonTheme: mappedTheme,
                    teacherName: selectedTeacher?.name || '╪┤╪د╪ز╪▒ ╪ث┘â╪د╪»┘è┘à┘è',
                    teacherSubject: selectedTeacher?.subject || undefined,
                };
                if (selectedTeacherId) body.tenantId = selectedTeacherId;

                const result = await fetchAPI('/ai/upload', {
                    method: 'POST',
                    body: JSON.stringify(body),
                });

                setGeneratedTheme(result.generatedTheme);
                setCurrentConfig(result.config);
                setSuccess('╪ز┘à ╪▒┘╪╣ ╪د┘╪ز╪╡┘à┘è┘à ┘ê╪ز╪╖╪ذ┘è┘é┘ç ╪ذ┘╪ش╪د╪ص! ظ£à');
                setShowJsonPreview(true);
            } catch (apiErr: any) {
                setError(apiErr.message || '╪ص╪»╪س ╪«╪╖╪ث ╪ث╪س┘╪د╪ة ╪د┘╪▒┘╪╣ ┘┘╪│┘è╪▒┘╪▒. ╪ز╪ث┘â╪» ┘à┘ ╪د╪«╪ز┘è╪د╪▒ ┘à╪»╪▒╪│ ╪ث┘ê┘╪د┘ï.');
            } finally {
                setLoading(false);
            }

            inputEl.value = '';
        };

        reader.onerror = () => {
            setError('╪ز╪╣╪░┘ّ╪▒ ┘é╪▒╪د╪ة╪ر ╪د┘┘à┘┘. ╪ص╪د┘ê┘ ┘à╪▒╪ر ╪ث╪«╪▒┘ë.');
            setLoading(false);
            inputEl.value = '';
        };

        reader.readAsText(file, 'UTF-8');
    };


    // =========================================
    // Generate Theme
    // =========================================
    const handleGenerate = async () => {
        if (!aiDescription.trim()) {
            setError('┘è╪▒╪ش┘ë ┘â╪ز╪د╪ذ╪ر ┘ê╪╡┘ ┘┘╪░┘â╪د╪ة ╪د┘╪د╪╡╪╖┘╪د╪╣┘è ╪ث┘ê┘╪د┘ï');
            return;
        }
        if (!selectedTeacherId && !aiDescription) {
            setError('┘è╪▒╪ش┘ë ╪د╪«╪ز┘è╪د╪▒ ┘à╪»╪▒╪│ ╪╣┘┘ë ╪د┘╪ث┘é┘');
            return;
        }

        setLoading(true);
        setError(null);
        setSuccess(null);
        setGeneratedTheme(null);

        try {
            const body: any = {
                aiDescription: aiDescription.trim(),
                teacherName: selectedTeacher?.name || '╪┤╪د╪ز╪▒ ╪ث┘â╪د╪»┘è┘à┘è',
                teacherSubject: selectedTeacher?.subject || undefined,
            };
            if (selectedTeacherId) body.tenantId = selectedTeacherId;
            if (geminiApiKey.trim()) body.geminiApiKey = geminiApiKey.trim();

            const result = await fetchAPI('/ai/generate', {
                method: 'POST',
                body: JSON.stringify(body),
            });

            setGeneratedTheme(result.generatedTheme);
            setCurrentConfig(result.config);
            setSuccess('╪ز┘à ╪ز┘ê┘┘è╪» ╪د┘╪ز╪╡┘à┘è┘à ┘ê╪ص┘╪╕┘ç ╪ذ┘╪ش╪د╪ص! ≡اذظ£ذ');
            setShowJsonPreview(true);
        } catch (e: any) {
            setError(e.message || '╪ص╪»╪س ╪«╪╖╪ث ╪ث╪س┘╪د╪ة ╪د┘╪د╪ز╪╡╪د┘ ╪ذ┘ Gemini AI');
        } finally {
            setLoading(false);
        }
    };

    // =========================================
    // Delete Config
    // =========================================
    const handleDelete = async () => {
        if (!currentConfig) return;
        if (!confirm('┘ç┘ ╪ز╪▒┘è╪» ╪ص╪░┘ ╪د┘╪ح╪╣╪»╪د╪» ╪د┘╪ص╪د┘┘è╪ا')) return;
        try {
            await fetchAPI(`/ai/config/${currentConfig.id}`, { method: 'DELETE' });
            setCurrentConfig(null);
            setGeneratedTheme(null);
            setSuccess('╪ز┘à ╪ص╪░┘ ╪د┘╪ح╪╣╪»╪د╪» ╪ذ┘╪ش╪د╪ص');
        } catch (e: any) {
            setError(e.message || '┘╪┤┘ ╪د┘╪ص╪░┘');
        }
    };

    // =========================================
    // Copy JSON
    // =========================================
    const handleCopyJson = () => {
        if (!generatedTheme) return;
        navigator.clipboard.writeText(JSON.stringify(generatedTheme, null, 2));
        setCopiedJson(true);
        setTimeout(() => setCopiedJson(false), 2000);
    };

    // =========================================
    // Download JSON
    // =========================================
    const handleDownloadJson = () => {
        if (!generatedTheme) return;
        const blob = new Blob([JSON.stringify(generatedTheme, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ai-theme-${selectedTeacher?.subdomain || 'platform'}-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    // =========================================
    // Render Loading
    // =========================================
    if (fetchingConfig) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[500px] gap-6">
                <div className="relative">
                    <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-2xl shadow-indigo-500/30">
                        <Bot size={36} className="text-white" />
                    </div>
                    <div className="absolute -inset-2 rounded-3xl border-2 border-indigo-400/30 animate-ping" />
                </div>
                <div className="text-center">
                    <p className="text-xl font-bold text-slate-700">╪ش╪د╪▒┘è ╪ز╪ص┘à┘è┘ ┘à╪│╪د╪╣╪» ╪د┘╪░┘â╪د╪ة ╪د┘╪د╪╡╪╖┘╪د╪╣┘è...</p>
                    <p className="text-slate-400 mt-1">┘è╪▒╪ش┘ë ╪د┘╪د┘╪ز╪╕╪د╪▒</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto" dir="rtl">
            {/* ظ¤ظ¤ظ¤ Header ظ¤ظ¤ظ¤ */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <div className="w-14 h-14 bg-gradient-to-br from-violet-600 via-indigo-600 to-purple-700 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
                            <Sparkles size={28} className="text-white" />
                        </div>
                        <div className="absolute -top-1 -left-1 w-5 h-5 bg-green-400 rounded-full border-2 border-white flex items-center justify-center">
                            <Zap size={10} className="text-white" />
                        </div>
                    </div>
                    <div>
                        <h1 className="text-2xl md:text-3xl font-black text-slate-800">
                            ┘à╪│╪د╪╣╪» ╪د┘╪░┘â╪د╪ة ╪د┘╪د╪╡╪╖┘╪د╪╣┘è
                        </h1>
                        <p className="text-slate-500 text-sm mt-0.5">
                            ╪د╪«╪ز╪▒ ┘à╪»╪▒╪│╪د┘ï ┘ê╪د┘â╪ز╪ذ ┘ê╪╡┘╪د┘ï ┬╖ Gemini 2.0 ╪│┘è┘ê┘┘ّ╪» ╪ز╪╡┘à┘è┘à ╪د┘┘à┘╪╡╪ر ┘à╪ش╪د┘╪د┘ï ظ£ذ
                        </p>
                    </div>
                </div>

                {currentConfig && (
                    <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                            <CheckCircle2 size={14} />
                            ╪ح╪╣╪»╪د╪» ┘╪┤╪╖
                        </span>
                        <button
                            onClick={handleDelete}
                            className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                            title="╪ص╪░┘ ╪د┘╪ح╪╣╪»╪د╪»"
                        >
                            <Trash2 size={18} />
                        </button>
                    </div>
                )}
            </div>

            {/* ظ¤ظ¤ظ¤ Alert Messages ظ¤ظ¤ظ¤ */}
            {error && (
                <div className="mb-6 flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 px-5 py-4 rounded-2xl">
                    <AlertCircle size={20} className="mt-0.5 shrink-0" />
                    <p className="text-sm font-medium">{error}</p>
                    <button onClick={() => setError(null)} className="ml-auto text-red-400 hover:text-red-600 shrink-0">ظ£ـ</button>
                </div>
            )}

            {success && (
                <div className="mb-6 flex items-center gap-3 bg-emerald-50 border border-emerald-200 text-emerald-700 px-5 py-4 rounded-2xl">
                    <CheckCircle2 size={20} className="shrink-0" />
                    <p className="text-sm font-bold">{success}</p>
                    <button onClick={() => setSuccess(null)} className="ml-auto text-emerald-400 hover:text-emerald-600 shrink-0">ظ£ـ</button>
                </div>
            )}

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* ظ¤ظ¤ظ¤ Left Panel: Form ظ¤ظ¤ظ¤ */}
                <div className="space-y-5">

                    {/* Teacher Select */}
                    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-8 h-8 bg-indigo-100 rounded-xl flex items-center justify-center">
                                <GraduationCap size={18} className="text-indigo-600" />
                            </div>
                            <h2 className="text-base font-bold text-slate-800">╪د╪«╪ز┘è╪د╪▒ ╪د┘┘à╪»╪▒╪│</h2>
                            <span className="text-xs text-slate-400 font-medium bg-slate-100 px-2 py-0.5 rounded-lg mr-auto">
                                {teachers.length} ┘à╪»╪▒╪│
                            </span>
                        </div>

                        <div className="relative">
                            <select
                                id="teacher-select"
                                value={selectedTeacherId}
                                onChange={(e) => setSelectedTeacherId(e.target.value)}
                                className="w-full appearance-none bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3.5 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all pr-10"
                            >
                                <option value="">ظ¤ ╪╣╪د┘à (┘â┘ ╪د┘┘à┘╪╡╪ر) ظ¤</option>
                                {teachers.map((t) => (
                                    <option key={t.id} value={t.id}>
                                        {t.name} {t.subject ? `┬╖ ${t.subject}` : ''} {!t.isActive ? '(╪║┘è╪▒ ┘╪┤╪╖)' : ''}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                        </div>

                        {/* Teacher Card Preview */}
                        {selectedTeacher && (
                            <div className="mt-4 p-4 bg-gradient-to-br from-indigo-50 to-violet-50 border border-indigo-100 rounded-2xl flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold text-lg shrink-0">
                                    {selectedTeacher.name.charAt(0)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-bold text-slate-800 truncate">{selectedTeacher.name}</p>
                                    <p className="text-sm text-slate-500">{selectedTeacher.subject || '┘╪د ╪ز┘ê╪ش╪» ┘à╪د╪»╪ر ┘à╪ص╪»╪»╪ر'}</p>
                                    <p className="text-xs text-indigo-500 font-mono mt-0.5">{selectedTeacher.subdomain}.alshateracademy.com</p>
                                </div>
                                <span className={`text-xs font-bold px-2 py-1 rounded-lg shrink-0 ${selectedTeacher.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                    {selectedTeacher.isActive ? '┘╪┤╪╖' : '┘à┘ê┘é┘ê┘'}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* ظص Custom HTML Upload - ╪د┘╪ث┘ç┘à */}
                    <div className="bg-gradient-to-br from-violet-50 to-indigo-50 rounded-3xl border-2 border-violet-200 shadow-md p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 bg-violet-600 rounded-2xl flex items-center justify-center shadow-lg shadow-violet-200">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                                </svg>
                            </div>
                            <div>
                                <h2 className="text-base font-black text-slate-800">╪▒┘╪╣ ╪ز╪╡┘à┘è┘à HTML ┘â╪د┘à┘</h2>
                                <p className="text-xs text-violet-600 font-medium">╪ث┘è ╪ز╪╡┘à┘è┘à ╪ز╪╡╪»╪▒┘ç ┘à┘ ╪ث┘è ┘à╪┤╪▒┘ê╪╣</p>
                            </div>
                            <span className="mr-auto text-[10px] bg-violet-600 text-white px-2 py-1 rounded-full font-bold">ظص ┘à┘à┘è╪▓</span>
                        </div>

                        <div className="bg-white/70 rounded-2xl p-4 mb-4 border border-violet-100">
                            <p className="text-xs text-slate-600 leading-relaxed font-medium">
                                ≡اôخ ╪د╪╣┘à┘ <code className="bg-slate-100 px-1 rounded text-violet-700 font-mono">npm run build</code> ┘┘è ┘à╪┤╪▒┘ê╪╣┘â ظ
                                ╪د┘╪ز╪ص ┘à┘┘ <code className="bg-slate-100 px-1 rounded text-violet-700 font-mono">dist/index.html</code> ظ
                                ╪د╪▒┘╪╣┘ç ┘ç┘╪د ┘ê╪│┘è╪╣┘à┘ ┘à╪ذ╪د╪┤╪▒╪ر ╪╣┘┘ë ╪╡┘╪ص╪ر ╪د┘┘à╪»╪▒╪│
                            </p>
                        </div>

                        <label className={`cursor-pointer flex items-center justify-center gap-3 border-2 border-dashed rounded-2xl py-5 px-4 font-bold transition-all mb-3 ${
                            htmlLoading || !selectedTeacherId
                                ? 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
                                : 'border-violet-300 bg-white hover:bg-violet-50 text-violet-700 hover:border-violet-500'
                        }`}>
                            {htmlLoading ? (
                                <><Loader2 size={20} className="animate-spin" /><span>╪ش╪د╪▒┘ ╪د┘╪▒┘╪╣...</span></>
                            ) : (
                                <>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                    </svg>
                                    <span>╪د╪«╪ز╪▒ ┘à┘┘ .html ┘┘╪▒┘╪╣</span>
                                </>
                            )}
                            <input
                                type="file"
                                accept=".html,.htm"
                                className="hidden"
                                onChange={handleHtmlUpload}
                                disabled={htmlLoading || !selectedTeacherId}
                            />
                        </label>
                        {!selectedTeacherId && (
                            <p className="text-xs text-amber-600 font-bold text-center">ظأبي╕ ╪د╪«╪ز╪▒ ╪د┘┘à╪»╪▒╪│ ╪ث┘ê┘╪د┘ï ┘à┘ ╪د┘┘é╪د╪خ┘à╪ر ╪ذ╪د┘╪ث╪╣┘┘ë</p>
                        )}
                        {selectedTeacherId && (
                            <button
                                onClick={handleRemoveHtml}
                                className="w-full py-2 text-xs text-red-500 hover:text-red-700 font-medium flex items-center justify-center gap-1 hover:bg-red-50 rounded-xl transition-all"
                            >
                                <Trash2 size={13} />
                                ╪ص╪░┘ ╪د┘╪ز╪╡┘à┘è┘à ╪د┘┘à╪«╪╡╪╡ ┘ê╪د┘╪▒╪ش┘ê╪╣ ┘┘╪د┘╪ز╪▒╪د╪╢┘è
                            </button>
                        )}
                    </div>

                    {/* Manual JSON Upload */}
                    <div className="bg-white rounded-3xl border border-indigo-200 shadow-sm p-6 mb-5">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-8 h-8 bg-indigo-100 rounded-xl flex items-center justify-center">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                </svg>
                            </div>
                            <h2 className="text-base font-bold text-slate-800">╪▒┘╪╣ ╪ز╪╡┘à┘è┘à JSON ┘è╪»┘ê┘è╪د┘ï</h2>
                        </div>

                        {/* Template Download */}
                        <button
                            onClick={() => {
                                const template = {
                                    primaryColor: "#4f46e5",
                                    colors: {
                                        primary: "#4f46e5",
                                        secondary: "#7c3aed",
                                        accent: "#06b6d4",
                                        background: "#020617"
                                    },
                                    typography: { fontFamily: "Cairo" },
                                    hero: {
                                        title: "╪ث┘ç┘╪د┘ï ╪ذ┘â ┘┘è ┘à┘╪╡╪ز┘╪د\n╪د┘╪ز╪╣┘┘è┘à┘è╪ر",
                                        subtitle: "╪ز╪╣┘┘ّ┘à ╪ذ╪ث┘╪╢┘ ╪د┘╪ث╪│╪د┘┘è╪ذ ┘à╪╣ ┘╪«╪ذ╪ر ┘à┘ ╪د┘┘à╪»╪▒╪│┘è┘",
                                        buttonText: "╪د╪┤╪ز╪▒┘â ╪د┘╪ت┘"
                                    },
                                    features: [
                                        { icon: "≡اôأ", title: "╪┤╪▒╪ص ┘à╪ذ╪│╪╖", description: "╪┤╪▒╪ص ┘â┘ ╪د┘╪»╪▒┘ê╪│ ╪ذ╪ث╪│┘┘ê╪ذ ╪│┘ç┘ ┘ê┘ê╪د╪╢╪ص" },
                                        { icon: "≡ا»", title: "┘à╪ز╪د╪ذ╪╣╪ر ┘à╪│╪ز┘à╪▒╪ر", description: "┘à╪ز╪د╪ذ╪╣╪ر ╪ز┘é╪»┘à ╪د┘╪╖╪د┘╪ذ ╪ث┘ê┘╪د┘ï ╪ذ╪ث┘ê┘" },
                                        { icon: "≡ا", title: "┘╪ز╪د╪خ╪ش ┘à╪╢┘à┘ê┘╪ر", description: "╪╖┘╪د╪ذ┘╪د ┘è╪ص┘é┘é┘ê┘ ╪ث╪╣┘┘ë ╪د┘╪»╪▒╪ش╪د╪ز" }
                                    ],
                                    announcementText: "",
                                    showAnnouncementBar: false,
                                    showStats: false,
                                    statsStudents: "500+",
                                    statsYears: "5",
                                    statsCourses: "30",
                                    footer: { text: "┘à┘╪╡╪ز┘╪د ╪د┘╪ز╪╣┘┘è┘à┘è╪ر ┘╪ث┘╪╢┘ ╪ز╪ش╪▒╪ذ╪ر ╪ز╪╣┘┘à" },
                                    showWhatsappFloat: false,
                                    whatsappNumber: ""
                                };
                                const blob = new Blob([JSON.stringify(template, null, 2)], { type: 'application/json' });
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = 'theme-template.json';
                                a.click();
                                URL.revokeObjectURL(url);
                            }}
                            className="w-full mb-4 py-2.5 px-4 rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-700 text-sm font-bold flex items-center justify-center gap-2 hover:bg-indigo-100 transition-all"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                            ╪ز┘╪▓┘è┘ ┘é╪د┘╪ذ JSON ╪ش╪د┘ç╪▓ ┘┘╪ز╪╣╪»┘è┘
                        </button>

                        <label className={`cursor-pointer flex items-center justify-center gap-2 border-2 border-dashed rounded-2xl py-4 px-4 font-medium transition-all ${loading ? 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed' : 'border-indigo-300 bg-indigo-50 hover:bg-indigo-100 text-indigo-700'}`}>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                            </svg>
                            <span>{loading ? '╪ش╪د╪▒┘ ╪د┘╪▒┘╪╣...' : '╪د╪«╪ز╪▒ ┘à┘┘ .json ┘┘╪▒┘╪╣'}</span>
                            <input 
                                type="file" 
                                accept=".json" 
                                className="hidden" 
                                onChange={handleFileUpload} 
                                disabled={loading}
                            />
                        </label>
                        <p className="text-xs text-slate-400 text-center mt-2">┘╪▓┘ّ┘ ╪د┘┘é╪د┘╪ذ ╪ث╪╣┘╪د┘ç╪î ╪╣╪»┘ّ┘ ┘┘è┘ç ╪د┘╪ث┘┘ê╪د┘ ┘ê╪د┘┘╪╡┘ê╪╡╪î ╪س┘à ╪د╪▒┘╪╣┘ç ┘ç┘╪د ظ£ذ</p>
                    </div>


                    {/* AI Description */}
                    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-8 h-8 bg-violet-100 rounded-xl flex items-center justify-center">
                                <Bot size={18} className="text-violet-600" />
                            </div>
                            <h2 className="text-base font-bold text-slate-800">┘ê╪╡┘ ╪د┘╪░┘â╪د╪ة ╪د┘╪د╪╡╪╖┘╪د╪╣┘è</h2>
                        </div>

                        <textarea
                            id="ai-description"
                            value={aiDescription}
                            onChange={(e) => setAiDescription(e.target.value)}
                            placeholder="╪د┘â╪ز╪ذ ┘ê╪╡┘╪د┘ï ╪ز┘╪╡┘è┘┘è╪د┘ï ┘ç┘╪د...

┘à╪س╪د┘: ╪د┘╪ث╪│╪ز╪د╪░ ╪ث╪ص┘à╪» ┘à╪ص┘à╪» ┘à╪»╪▒╪│ ╪▒┘è╪د╪╢┘è╪د╪ز ┘à╪ز┘à┘è╪▓ ┘╪╖┘╪د╪ذ ╪د┘╪س╪د┘┘ê┘è╪ر ╪د┘╪╣╪د┘à╪ر. ╪┤╪«╪╡┘è╪ز┘ç ┘é┘ê┘è╪ر ┘ê┘à╪ص┘╪▓╪ر. ┘è╪ص╪ذ ╪د┘╪ث┘┘ê╪د┘ ╪د┘╪▓╪▒┘é╪د╪ة ╪د┘╪»╪د┘â┘╪ر ┘ê┘è╪▒┘è╪» ╪ز╪╡┘à┘è┘à ╪د╪ص╪ز╪▒╪د┘┘è ┘è┘ê╪ص┘è ╪ذ╪د┘╪س┘é╪ر ┘ê╪د┘╪ش╪»┘è╪ر. ┘à┘╪╡╪ز┘ç ╪ز╪│╪ز┘ç╪»┘ ╪╖┘╪د╪ذ ╪د┘╪┤╪╣╪ذ╪ز┘è┘ ╪د┘╪╣┘┘à┘è ┘ê╪د┘╪ث╪»╪ذ┘è ┘┘è ┘à╪╡╪▒."
                            rows={8}
                            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3.5 text-slate-700 resize-none focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-all text-sm leading-relaxed placeholder:text-slate-400"
                        />

                        <div className="flex items-center justify-between mt-2">
                            <p className="text-xs text-slate-400">┘â┘┘à╪د ┘â╪د┘ ╪د┘┘ê╪╡┘ ╪ث┘â╪س╪▒ ╪ز┘╪╡┘è┘╪د┘ï╪î ┘â┘┘à╪د ┘â╪د┘ ╪د┘╪ز╪╡┘à┘è┘à ╪ث╪»┘é</p>
                            <span className={`text-xs font-mono ${aiDescription.length > 800 ? 'text-red-400' : 'text-slate-400'}`}>
                                {aiDescription.length} / 1000
                            </span>
                        </div>
                    </div>

                    {/* Optional API Key override */}
                    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
                        <button
                            onClick={() => setShowApiKey(!showApiKey)}
                            className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 transition-colors w-full"
                        >
                            <div className="w-6 h-6 bg-slate-100 rounded-lg flex items-center justify-center">
                                <ChevronDown size={14} className={`transition-transform ${showApiKey ? 'rotate-180' : ''}`} />
                            </div>
                            <span className="font-medium">┘à┘╪ز╪د╪ص Gemini API ┘à╪«╪╡╪╡</span>
                            <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-lg mr-auto font-bold">┘à╪ش╪د┘┘è ≡اô</span>
                        </button>

                        {showApiKey && (
                            <div className="mt-4">
                                <p className="text-xs text-slate-400 mb-3">
                                    ╪د╪ص╪╡┘ ╪╣┘┘ë ┘à┘╪ز╪د╪ص ┘à╪ش╪د┘┘è ┘à┘{' '}
                                    <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline font-medium">aistudio.google.com/apikey</a>
                                    {' '}┬╖ ╪د╪ز╪▒┘â┘ç ┘╪د╪▒╪║╪د┘ï ┘╪د╪│╪ز╪«╪»╪د┘à ┘à┘╪ز╪د╪ص ╪د┘╪«╪د╪»┘à.
                                </p>
                                <input
                                    id="gemini-api-key"
                                    type="password"
                                    value={geminiApiKey}
                                    onChange={(e) => setGeminiApiKey(e.target.value)}
                                    placeholder="AIzaSy..."
                                    dir="ltr"
                                    className="w-full bg-slate-50 border border-blue-200 rounded-2xl px-4 py-3 text-slate-700 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all"
                                />
                            </div>
                        )}
                    </div>

                    {/* Generate Button */}
                    <button
                        id="generate-ai-btn"
                        onClick={handleGenerate}
                        disabled={loading || !aiDescription.trim()}
                        className={`w-full py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-3 transition-all shadow-lg active:scale-95 ${
                            loading || !aiDescription.trim()
                                ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                                : 'bg-gradient-to-l from-violet-600 to-indigo-600 text-white shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40 hover:scale-[1.01]'
                        }`}
                    >
                        {loading ? (
                            <>
                                <Loader2 size={22} className="animate-spin" />
                                <span>Gemini ┘è┘┘â╪▒ ┘ê┘è╪╡┘à┘à...</span>
                            </>
                        ) : (
                            <>
                                <Wand2 size={22} />
                                <span>┘ê┘┘ّ╪» ╪د┘╪ز╪╡┘à┘è┘à ╪ذ╪د┘╪░┘â╪د╪ة ╪د┘╪د╪╡╪╖┘╪د╪╣┘è</span>
                                <Sparkles size={18} className="opacity-80" />
                            </>
                        )}
                    </button>

                    {/* Current Config Info */}
                    {currentConfig && (
                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-500">
                            <div className="flex items-center gap-2 mb-2">
                                <Star size={14} className="text-amber-500" />
                                <span className="font-bold text-slate-600">╪ت╪«╪▒ ╪ز╪╡┘à┘è┘à ┘à╪ص┘┘ê╪╕</span>
                            </div>
                            <p><span className="font-medium text-slate-700">╪د┘┘à╪»╪▒╪│:</span> {currentConfig.teacherName}</p>
                            {currentConfig.lastGenerated && (
                                <p className="mt-1"><span className="font-medium text-slate-700">╪ز╪د╪▒┘è╪« ╪د┘╪ح┘╪┤╪د╪ة:</span>{' '}
                                    {new Date(currentConfig.lastGenerated).toLocaleDateString('ar-EG', {
                                        year: 'numeric', month: 'long', day: 'numeric',
                                        hour: '2-digit', minute: '2-digit'
                                    })}
                                </p>
                            )}
                            <button
                                onClick={loadData}
                                className="mt-3 flex items-center gap-1.5 text-xs text-indigo-500 hover:text-indigo-700 font-medium transition-colors"
                            >
                                <RefreshCw size={12} />
                                ╪ز╪ص╪»┘è╪س ╪د┘╪ذ┘è╪د┘╪د╪ز
                            </button>
                        </div>
                    )}
                </div>

                {/* ظ¤ظ¤ظ¤ Right Panel: Generated Theme Preview ظ¤ظ¤ظ¤ */}
                <div className="space-y-5">

                    {/* Loading State */}
                    {loading && (
                        <div className="bg-white rounded-3xl border border-indigo-200 shadow-sm p-8 flex flex-col items-center justify-center gap-5 min-h-[400px]">
                            <div className="relative">
                                <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-2xl shadow-indigo-400/30">
                                    <Bot size={36} className="text-white" />
                                </div>
                                <div className="absolute -inset-3 rounded-3xl border-2 border-indigo-300/40 animate-ping" />
                            </div>
                            <div className="text-center">
                                <p className="text-lg font-bold text-slate-700">Gemini 2.0 ┘è╪ص┘┘ ┘ê┘è╪╡┘à┘à...</p>
                                <p className="text-slate-400 text-sm mt-1">┘è╪ز┘à ╪ز╪ص┘┘è┘ ┘ê╪╡┘┘â ┘ê╪ز┘ê┘┘è╪» ╪د┘╪ز╪╡┘à┘è┘à ╪د┘┘à╪س╪د┘┘è ┘à╪ش╪د┘╪د┘ï ظ£ذ</p>
                            </div>
                            <div className="w-full max-w-xs">
                                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                    <div className="h-full bg-gradient-to-l from-violet-500 to-indigo-500 rounded-full animate-pulse w-3/4" />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Empty State */}
                    {!loading && !generatedTheme && (
                        <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-10 flex flex-col items-center justify-center gap-4 min-h-[400px] text-center">
                            <div className="w-16 h-16 bg-gradient-to-br from-slate-100 to-slate-200 rounded-3xl flex items-center justify-center">
                                <Palette size={28} className="text-slate-400" />
                            </div>
                            <div>
                                <p className="text-lg font-bold text-slate-600">┘╪د ┘è┘ê╪ش╪» ╪ز╪╡┘à┘è┘à ┘à┘ê┘┘ّ╪» ╪ذ╪╣╪»</p>
                                <p className="text-slate-400 text-sm mt-1">
                                    ╪د╪«╪ز╪▒ ┘à╪»╪▒╪│╪د┘ï╪î ╪د┘â╪ز╪ذ ┘ê╪╡┘╪د┘ï╪î ╪س┘à ╪د╪╢╪║╪╖ "┘ê┘┘ّ╪» ╪د┘╪ز╪╡┘à┘è┘à"
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-2 justify-center mt-2">
                                {['≡اذ ╪ث┘┘ê╪د┘ ┘à╪«╪╡╪╡╪ر', 'ظ£ي╕ ┘╪╡┘ê╪╡ ╪ز╪│┘ê┘è┘é┘è╪ر', '≡ا ╪┤╪«╪╡┘è╪ر ╪د┘╪ذ╪▒╪د┘╪»', '≡ا» ╪ز╪ش╪▒╪ذ╪ر ┘à╪│╪ز╪«╪»┘à'].map(tag => (
                                    <span key={tag} className="text-xs bg-slate-100 text-slate-500 px-3 py-1.5 rounded-xl font-medium">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Generated Theme Preview */}
                    {!loading && generatedTheme && (
                        <>
                            {/* Color & Brand Section */}
                            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                                {/* Hero Preview */}
                                <div
                                    className="p-6 text-white relative overflow-hidden"
                                    style={{
                                        background: `linear-gradient(135deg, ${generatedTheme.gradientFrom || generatedTheme.primaryColor}, ${generatedTheme.gradientTo || generatedTheme.secondaryColor})`
                                    }}
                                >
                                    <div className="absolute inset-0 opacity-10"
                                        style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '24px 24px' }}
                                    />
                                    <div className="relative z-10">
                                        <div className="flex items-center gap-2 mb-3">
                                            <Sparkles size={16} className="text-white/80" />
                                            <span className="text-xs font-bold opacity-80 uppercase tracking-widest">
                                                {generatedTheme.platformName}
                                            </span>
                                        </div>
                                        <h3 className="text-xl md:text-2xl font-black leading-tight mb-2">
                                            {generatedTheme.heroTitle}
                                        </h3>
                                        <p className="text-sm opacity-80 leading-relaxed mb-4">
                                            {generatedTheme.heroSubtitle}
                                        </p>
                                        <div className="flex flex-wrap gap-2">
                                            <button
                                                className="px-4 py-2 bg-white/20 backdrop-blur-sm border border-white/30 rounded-xl text-sm font-bold hover:bg-white/30 transition-colors"
                                            >
                                                {generatedTheme.ctaText}
                                            </button>
                                            <span className="px-3 py-2 bg-white/10 rounded-xl text-xs font-medium opacity-80">
                                                {generatedTheme.socialProofText}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Colors */}
                                <div className="p-5 border-t border-slate-100">
                                    <p className="text-xs font-bold text-slate-500 mb-3 uppercase tracking-wider">┘┘ê╪ص╪ر ╪د┘╪ث┘┘ê╪د┘</p>
                                    <div className="flex gap-3 flex-wrap">
                                        {[
                                            { label: '╪▒╪خ┘è╪│┘è', color: generatedTheme.primaryColor },
                                            { label: '╪س╪د┘┘ê┘è', color: generatedTheme.secondaryColor },
                                            { label: '┘à┘à┘è╪▓', color: generatedTheme.accentColor },
                                            { label: '╪ذ╪»╪د┘è╪ر', color: generatedTheme.gradientFrom },
                                            { label: '┘┘ç╪د┘è╪ر', color: generatedTheme.gradientTo },
                                        ].filter(c => c.color).map(({ label, color }) => (
                                            <div key={label} className="flex flex-col items-center gap-1.5">
                                                <div
                                                    className="w-10 h-10 rounded-xl shadow-md border-2 border-white shadow-slate-200 cursor-pointer hover:scale-110 transition-transform"
                                                    style={{ backgroundColor: color }}
                                                    title={color}
                                                    onClick={() => navigator.clipboard.writeText(color)}
                                                />
                                                <span className="text-[10px] font-medium text-slate-500">{label}</span>
                                                <span className="text-[9px] font-mono text-slate-400">{color}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <p className="mt-3 text-xs text-slate-400 italic">
                                        ≡اْة {generatedTheme.colorMoodDescription}
                                    </p>
                                </div>
                            </div>

                            {/* Brand Personality */}
                            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5">
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <p className="text-xs font-bold text-slate-400 mb-1">╪┤╪«╪╡┘è╪ر ╪د┘╪ذ╪▒╪د┘╪»</p>
                                        <p className="text-slate-700 font-medium">{generatedTheme.brandPersonality}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-slate-400 mb-1">┘┘à╪╖ ╪د┘╪ص╪▒┘â╪ر</p>
                                        <p className="text-slate-700 font-medium capitalize">{generatedTheme.animationStyle}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-slate-400 mb-1">╪د┘╪«╪╖</p>
                                        <p className="text-slate-700 font-medium">{generatedTheme.fontFamily}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-slate-400 mb-1">╪د┘é╪ز╪ذ╪د╪│ ╪د┘┘à╪»╪▒╪│</p>
                                        <p className="text-slate-700 font-medium text-xs italic">"{generatedTheme.testimonialQuote}"</p>
                                    </div>
                                </div>
                            </div>

                            {/* Features */}
                            {generatedTheme.features && generatedTheme.features.length > 0 && (
                                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5">
                                    <p className="text-xs font-bold text-slate-400 mb-3 uppercase tracking-wider">┘à┘à┘è╪▓╪د╪ز ╪د┘┘à┘╪╡╪ر</p>
                                    <div className="grid grid-cols-1 gap-3">
                                        {generatedTheme.features.map((f, i) => (
                                            <div key={i} className="flex items-start gap-3 p-3 bg-slate-50 rounded-2xl">
                                                <span className="text-2xl shrink-0">{f.icon}</span>
                                                <div>
                                                    <p className="font-bold text-slate-700 text-sm">{f.title}</p>
                                                    <p className="text-slate-500 text-xs mt-0.5">{f.description}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* JSON Preview + Actions */}
                            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                                <div className="p-4 flex items-center justify-between border-b border-slate-100">
                                    <div className="flex items-center gap-2">
                                        <FileJson size={18} className="text-slate-500" />
                                        <span className="font-bold text-slate-700 text-sm">┘à┘┘ JSON ╪د┘┘à┘ê┘┘ّ╪»</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => setShowJsonPreview(!showJsonPreview)}
                                            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-700 font-medium px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all"
                                        >
                                            <Eye size={14} />
                                            {showJsonPreview ? '╪ح╪«┘╪د╪ة' : '╪╣╪▒╪╢'}
                                        </button>
                                        <button
                                            onClick={handleCopyJson}
                                            className="flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-800 font-medium px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-all"
                                        >
                                            {copiedJson ? <Check size={14} /> : <Copy size={14} />}
                                            {copiedJson ? '╪ز┘à ╪د┘┘╪│╪«!' : '┘╪│╪«'}
                                        </button>
                                        <button
                                            onClick={handleDownloadJson}
                                            className="flex items-center gap-1.5 text-xs text-emerald-600 hover:text-emerald-800 font-medium px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition-all"
                                        >
                                            <Download size={14} />
                                            ╪ز┘╪▓┘è┘
                                        </button>
                                    </div>
                                </div>

                                {showJsonPreview && (
                                    <div className="bg-slate-950 overflow-auto max-h-72">
                                        <pre className="p-4 text-emerald-400 text-xs font-mono leading-relaxed whitespace-pre-wrap">
                                            {JSON.stringify(generatedTheme, null, 2)}
                                        </pre>
                                    </div>
                                )}

                                <div className="p-4 bg-slate-50 border-t border-slate-100 text-center">
                                    <p className="text-xs text-slate-400">
                                        ظ£à ╪ز┘à ╪ص┘╪╕ ┘ç╪░╪د ╪د┘┘à┘┘ ╪ز┘┘é╪د╪خ┘è╪د┘ï ┘┘è ┘é╪د╪╣╪»╪ر ╪د┘╪ذ┘è╪د┘╪د╪ز
                                        {selectedTeacher && ' ┘ê╪╖┘╪ذ┘┘ّ┘é ╪╣┘┘ë ┘à┘╪╡╪ر ╪د┘┘à╪»╪▒╪│'}
                                    </p>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

