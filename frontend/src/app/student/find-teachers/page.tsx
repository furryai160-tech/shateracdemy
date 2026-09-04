'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Users, Loader2, BookOpen, UserPlus, ArrowLeft, CheckCircle2, GraduationCap, Hash } from 'lucide-react';
import { fetchAPI, getFileUrl } from '../../../lib/api';
import { useWorkspace, TenantInfo } from '../../../lib/workspace-context';
import { toast } from 'sonner';

function getTeacherImage(teacher: TenantInfo): string | null {
    const sub = (teacher.subdomain || '').toLowerCase();
    const name = (teacher.name || '').toLowerCase();

    // 1. If teacher uploaded a photo
    if (teacher.logoUrl && teacher.logoUrl.trim().length > 0) {
        return getFileUrl(teacher.logoUrl);
    }

    // 2. Specific real teacher files in platform if matched by subdomain
    if (sub === 'fatehimoosa' || name.includes('فتحي موسى')) {
        return '/fathy-moosa.jpg';
    }
    if (sub === 'yasynx' || sub === 'yaseenlabs' || name.includes('ياسين صبري')) {
        return '/yassin-developer.png';
    }

    // No fake photo
    return null;
}

export default function FindTeachersPage() {
    const router = useRouter();
    const { tenants, activeTenant, switchTenant, addTenant } = useWorkspace();
    const [publicTeachers, setPublicTeachers] = useState<TenantInfo[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [switchingId, setSwitchingId] = useState<string | null>(null);

    useEffect(() => {
        setIsLoading(true);
        fetchAPI('/tenants/public/teachers')
            .then(res => {
                if (Array.isArray(res)) {
                    setPublicTeachers(res);
                }
            })
            .catch(err => {
                console.error('Failed to fetch teachers:', err);
                toast.error('حدث خطأ أثناء تحميل قائمة المدرسين');
            })
            .finally(() => {
                setIsLoading(false);
            });
    }, []);

    // Merge my subscribed tenants with public teachers (my tenants take priority)
    const allAvailableTeachers = useMemo(() => {
        const list = [...tenants];

        publicTeachers.forEach(pt => {
            if (!list.some(t => t.id === pt.id || t.subdomain === pt.subdomain)) {
                list.push(pt);
            }
        });

        return list;
    }, [tenants, publicTeachers]);

    // Filter by search query
    const filteredTeachers = allAvailableTeachers.filter(teacher => {
        const q = searchQuery.toLowerCase().trim();
        if (!q) return true;
        const nameMatch = teacher.name?.toLowerCase().includes(q) || false;
        const subjectMatch = teacher.subject?.toLowerCase().includes(q) || false;
        const subMatch = teacher.subdomain?.toLowerCase().includes(q) || false;
        return nameMatch || subjectMatch || subMatch;
    });

    const handleSwitch = async (teacher: TenantInfo) => {
        if (activeTenant?.id === teacher.id) {
            toast.info(`أنت بالفعل في مساحة ${teacher.name}`);
            router.push('/student/dashboard');
            return;
        }

        setSwitchingId(teacher.id);
        try {
            const isSubscribed = tenants.some(t => t.id === teacher.id);
            if (!isSubscribed) {
                await addTenant(teacher.subdomain || teacher.id).catch(() => {});
            }
            await switchTenant(teacher.id);
            toast.success(`تم الانتقال إلى مساحة ${teacher.name}`);
            router.push('/student/dashboard');
        } catch (err: any) {
            try {
                await switchTenant(teacher.id);
                toast.success(`تم الانتقال إلى مساحة ${teacher.name}`);
                router.push('/student/dashboard');
            } catch (e: any) {
                toast.error(err.message || 'فشل التبديل إلى المدرس');
            }
        } finally {
            setSwitchingId(null);
        }
    };

    return (
        <div className="space-y-6" dir="rtl">
            {/* Header Section */}
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-200/80">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-black text-slate-900 flex items-center gap-3">
                            <div className="w-12 h-12 bg-teal-100 rounded-2xl flex items-center justify-center text-teal-700 shadow-sm shrink-0">
                                <Users className="w-6 h-6" />
                            </div>
                            استكشاف المدرسين
                        </h1>
                        <p className="text-sm font-medium text-slate-500 mt-2">
                            ابحث عن المدرسين وانضم لمساحاتهم التعليمية
                        </p>
                    </div>

                    {/* Search Bar */}
                    <div className="w-full md:w-96 relative">
                        <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                            <Search className="w-5 h-5 text-slate-400" />
                        </div>
                        <input
                            type="text"
                            placeholder="ابحث باسم المدرس أو المادة..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-4 pr-12 py-3.5 bg-slate-50 border-2 border-slate-200/80 rounded-2xl text-sm font-bold text-slate-900 placeholder:text-slate-400 placeholder:font-medium focus:outline-none focus:border-teal-500 focus:bg-white transition-all shadow-sm"
                        />
                    </div>
                </div>
            </div>

            {/* Teachers Grid */}
            {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20 text-teal-700">
                    <Loader2 className="w-10 h-10 animate-spin mb-4" />
                    <span className="font-bold text-base">جاري تحميل بطاقات المدرسين...</span>
                </div>
            ) : filteredTeachers.length === 0 ? (
                <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-sm">
                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100">
                        <Search className="w-8 h-8 text-slate-300" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2">لا يوجد نتائج</h3>
                    <p className="text-sm font-medium text-slate-500 max-w-sm mx-auto">
                        لم نتمكن من العثور على مدرسين يطابقون بحثك "{searchQuery}".
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 md:gap-6">
                    {filteredTeachers.map(teacher => {
                        const isActive = activeTenant?.id === teacher.id;
                        const isSubscribed = tenants.some(t => t.id === teacher.id || t.subdomain === teacher.subdomain);
                        const isSwitching = switchingId === teacher.id;
                        const photoUrl = getTeacherImage(teacher);

                        return (
                            <div
                                key={teacher.id}
                                className={`
                                    group flex flex-col bg-white rounded-3xl overflow-hidden border-2 transition-all duration-300 hover:shadow-xl hover:-translate-y-1
                                    ${isActive ? 'border-teal-500 shadow-xl shadow-teal-500/10' : 'border-slate-100 hover:border-teal-300'}
                                `}
                            >
                                {/* ── Header / Photo Section ── */}
                                <div className="h-48 relative w-full overflow-hidden flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-teal-950">
                                    {photoUrl ? (
                                        <>
                                            <img
                                                src={photoUrl}
                                                alt={teacher.name}
                                                className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                                            />
                                            {/* Gradient overlay */}
                                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                                        </>
                                    ) : (
                                        /* Clean Branded Placeholder when teacher has no photo */
                                        <div className="w-full h-full flex flex-col items-center justify-center relative p-4 text-center">
                                            <div className="w-16 h-16 rounded-2xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center text-teal-300 mb-2 shadow-inner group-hover:scale-110 transition-transform">
                                                <GraduationCap className="w-8 h-8" />
                                            </div>
                                            <span className="text-white/80 font-bold text-xs">منصة تعليمية</span>
                                        </div>
                                    )}

                                    {/* Top Badges */}
                                    <div className="absolute top-3 inset-x-3 flex items-center justify-between z-20 pointer-events-none">
                                        {/* Status Badge */}
                                        {isActive ? (
                                            <span className="px-3 py-1.5 bg-teal-500 text-white text-[11px] font-black rounded-xl shadow-lg backdrop-blur-md flex items-center gap-1.5">
                                                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                                                مساحتك الحالية
                                            </span>
                                        ) : isSubscribed ? (
                                            <span className="px-3 py-1.5 bg-slate-900/80 text-emerald-400 text-[11px] font-black rounded-xl shadow-lg backdrop-blur-md border border-emerald-500/30 flex items-center gap-1.5">
                                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                                مشترك
                                            </span>
                                        ) : (
                                            <span className="px-3 py-1.5 bg-slate-900/70 text-slate-200 text-[11px] font-bold rounded-xl backdrop-blur-md border border-white/10">
                                                مدرس متاح
                                            </span>
                                        )}

                                        {/* Subject Pill */}
                                        {teacher.subject && (
                                            <span className="px-3 py-1.5 bg-white/95 text-slate-900 text-[11px] font-black rounded-xl shadow-lg backdrop-blur-md border border-white/20">
                                                {teacher.subject.split(' ')[0]}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* ── Content Info Section Under Photo ── */}
                                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                                    <div className="space-y-3">
                                        <div>
                                            <h3 className="font-black text-lg text-slate-900 line-clamp-1 group-hover:text-teal-700 transition-colors" title={teacher.name}>
                                                {teacher.name}
                                            </h3>
                                        </div>

                                        {/* Subject & Subdomain info */}
                                        <div className="flex items-center justify-between text-xs">
                                            <div className="flex items-center gap-1.5 font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-lg flex-1 min-w-0 mr-2">
                                                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                                                <span className="truncate">{teacher.subject || 'مناهج عامة'}</span>
                                            </div>

                                            {teacher.subdomain && (
                                                <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-400 shrink-0">
                                                    <Hash className="w-3 h-3" />
                                                    <span className="font-mono">{teacher.subdomain}</span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Grades / Stages */}
                                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                            {teacher.grades && teacher.grades.length > 0 ? (
                                                teacher.grades.map(grade => (
                                                    <span key={grade} className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200/60">
                                                        {grade === 'PRIMARY' ? 'الابتدائية' : grade === 'PREPARATORY' ? 'الإعدادية' : grade === 'SECONDARY' ? 'الثانوية' : grade}
                                                    </span>
                                                ))
                                            ) : (
                                                <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2.5 py-1 rounded-lg">
                                                    جميع المراحل التعليمية
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Action Button */}
                                    <div className="pt-2">
                                        <button
                                            onClick={() => handleSwitch(teacher)}
                                            disabled={isSwitching || isActive}
                                            className={`
                                                w-full flex items-center justify-center gap-2 py-3 rounded-xl text-xs md:text-sm font-black transition-all duration-300
                                                ${isActive
                                                    ? 'bg-teal-50 text-teal-700 border border-teal-200 cursor-default'
                                                    : 'bg-slate-900 text-white hover:bg-teal-700 shadow-md hover:shadow-xl hover:shadow-teal-700/20 active:scale-95'
                                                }
                                            `}
                                        >
                                            {isSwitching ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                    جاري الانتقال...
                                                </>
                                            ) : isActive ? (
                                                <>
                                                    <CheckCircle2 className="w-4 h-4 text-teal-600" />
                                                    أنت في مساحة المدرس الآن
                                                </>
                                            ) : isSubscribed ? (
                                                <>
                                                    <ArrowLeft className="w-4 h-4" />
                                                    دخول مساحة المدرس
                                                </>
                                            ) : (
                                                <>
                                                    <UserPlus className="w-4 h-4" />
                                                    استكشاف والاشتراك
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}



