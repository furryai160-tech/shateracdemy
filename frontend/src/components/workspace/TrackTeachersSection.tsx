'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import {
    BookOpen,
    Globe,
    Compass,
    Brain,
    Users,
    Dna,
    Mountain,
    FlaskConical,
    Zap,
    Calculator,
    Cpu,
    Scale,
    GraduationCap,
    ChevronDown,
    Plus,
    Check,
    Sparkles,
    FileText,
    Languages,
    Loader2
} from 'lucide-react';
import { useWorkspace, TenantInfo } from '../../lib/workspace-context';
import { fetchAPI } from '../../lib/api';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

export type StudentTrack = 'ADABY' | 'ELMY_OLOOM' | 'ELMY_REYADA' | 'AZHAR';

export interface SubjectDef {
    id: string;
    name: string;
    icon: any;
    color: string;
    bgColor: string;
    borderColor: string;
    keywords: string[];
    isCore?: boolean;
}

export interface TrackInfo {
    id: StudentTrack;
    title: string;
    shortTitle: string;
    badge: string;
    icon: any;
    subjects: SubjectDef[];
}

// ── Track Definitions according to Egyptian & Arab Secondary System ────────
export const TRACKS: TrackInfo[] = [
    {
        id: 'ADABY',
        title: 'الشعبة الأدبية (أدبي)',
        shortTitle: 'أدبي',
        badge: 'تاريخ وجغرافيا وفلسفة',
        icon: Compass,
        subjects: [
            {
                id: 'arabic',
                name: 'اللغة العربية',
                icon: BookOpen,
                color: 'text-teal-700',
                bgColor: 'bg-teal-50',
                borderColor: 'border-teal-200',
                keywords: ['عربي', 'عربية', 'اللغة العربية', 'نحو', 'بلاغة'],
                isCore: true,
            },
            {
                id: 'english',
                name: 'اللغة الإنجليزية',
                icon: Globe,
                color: 'text-blue-700',
                bgColor: 'bg-blue-50',
                borderColor: 'border-blue-200',
                keywords: ['انجليزي', 'إنجليزي', 'اللغة الإنجليزية', 'انجليزية', 'english'],
                isCore: true,
            },
            {
                id: 'history',
                name: 'التاريخ',
                icon: FileText,
                color: 'text-amber-700',
                bgColor: 'bg-amber-50',
                borderColor: 'border-amber-200',
                keywords: ['تاريخ', 'التاريخ'],
            },
            {
                id: 'geography',
                name: 'الجغرافيا',
                icon: Compass,
                color: 'text-emerald-700',
                bgColor: 'bg-emerald-50',
                borderColor: 'border-emerald-200',
                keywords: ['جغرافيا', 'الجغرافيا'],
            },
            {
                id: 'philosophy',
                name: 'الفلسفة والمنطق',
                icon: Brain,
                color: 'text-purple-700',
                bgColor: 'bg-purple-50',
                borderColor: 'border-purple-200',
                keywords: ['فلسفة', 'الفلسفة', 'منطق'],
            },
            {
                id: 'psychology',
                name: 'علم النفس والاجتماع',
                icon: Users,
                color: 'text-rose-700',
                bgColor: 'bg-rose-50',
                borderColor: 'border-rose-200',
                keywords: ['علم نفس', 'علم النفس', 'اجتماع'],
            },
            {
                id: 'french',
                name: 'اللغة الثانية (فرنسي)',
                icon: Languages,
                color: 'text-indigo-700',
                bgColor: 'bg-indigo-50',
                borderColor: 'border-indigo-200',
                keywords: ['فرنسي', 'فرنساوي', 'الفرنسية', 'ألماني', 'إيطالي'],
                isCore: true,
            },
        ],
    },
    {
        id: 'ELMY_OLOOM',
        title: 'علمي علوم',
        shortTitle: 'علمي علوم',
        badge: 'أحياء وجيولوجيا وكيمياء',
        icon: Dna,
        subjects: [
            {
                id: 'arabic',
                name: 'اللغة العربية',
                icon: BookOpen,
                color: 'text-teal-700',
                bgColor: 'bg-teal-50',
                borderColor: 'border-teal-200',
                keywords: ['عربي', 'عربية', 'اللغة العربية', 'نحو', 'بلاغة'],
                isCore: true,
            },
            {
                id: 'english',
                name: 'اللغة الإنجليزية',
                icon: Globe,
                color: 'text-blue-700',
                bgColor: 'bg-blue-50',
                borderColor: 'border-blue-200',
                keywords: ['انجليزي', 'إنجليزي', 'اللغة الإنجليزية', 'انجليزية', 'english'],
                isCore: true,
            },
            {
                id: 'biology',
                name: 'الأحياء',
                icon: Dna,
                color: 'text-emerald-700',
                bgColor: 'bg-emerald-50',
                borderColor: 'border-emerald-200',
                keywords: ['أحياء', 'احياء', 'الأحياء', 'بيولوجي', 'biology'],
            },
            {
                id: 'geology',
                name: 'الجيولوجيا وعلوم البيئة',
                icon: Mountain,
                color: 'text-amber-800',
                bgColor: 'bg-amber-50',
                borderColor: 'border-amber-200',
                keywords: ['جيولوجيا', 'الجيولوجيا', 'علوم بيئة'],
            },
            {
                id: 'chemistry',
                name: 'الكيمياء',
                icon: FlaskConical,
                color: 'text-cyan-700',
                bgColor: 'bg-cyan-50',
                borderColor: 'border-cyan-200',
                keywords: ['كيمياء', 'الكيمياء', 'كيمستري', 'chemistry'],
            },
            {
                id: 'physics',
                name: 'الفيزياء',
                icon: Zap,
                color: 'text-sky-700',
                bgColor: 'bg-sky-50',
                borderColor: 'border-sky-200',
                keywords: ['فيزياء', 'الفيزياء', 'فيزكس', 'physics'],
            },
            {
                id: 'french',
                name: 'اللغة الثانية (فرنسي)',
                icon: Languages,
                color: 'text-indigo-700',
                bgColor: 'bg-indigo-50',
                borderColor: 'border-indigo-200',
                keywords: ['فرنسي', 'فرنساوي', 'الفرنسية', 'ألماني', 'إيطالي'],
                isCore: true,
            },
        ],
    },
    {
        id: 'ELMY_REYADA',
        title: 'علمي رياضة',
        shortTitle: 'علمي رياضة',
        badge: 'رياضيات بحتة وتطبيقية وفيزياء',
        icon: Calculator,
        subjects: [
            {
                id: 'arabic',
                name: 'اللغة العربية',
                icon: BookOpen,
                color: 'text-teal-700',
                bgColor: 'bg-teal-50',
                borderColor: 'border-teal-200',
                keywords: ['عربي', 'عربية', 'اللغة العربية', 'نحو', 'بلاغة'],
                isCore: true,
            },
            {
                id: 'english',
                name: 'اللغة الإنجليزية',
                icon: Globe,
                color: 'text-blue-700',
                bgColor: 'bg-blue-50',
                borderColor: 'border-blue-200',
                keywords: ['انجليزي', 'إنجليزي', 'اللغة الإنجليزية', 'انجليزية', 'english'],
                isCore: true,
            },
            {
                id: 'pure_math',
                name: 'الرياضيات البحتة (تفاضل وجبر)',
                icon: Calculator,
                color: 'text-indigo-700',
                bgColor: 'bg-indigo-50',
                borderColor: 'border-indigo-200',
                keywords: ['رياضيات', 'رياضة', 'بحتة', 'تفاضل', 'جبر', 'math'],
            },
            {
                id: 'applied_math',
                name: 'الرياضيات التطبيقية (ميكانيكا)',
                icon: Cpu,
                color: 'text-violet-700',
                bgColor: 'bg-violet-50',
                borderColor: 'border-violet-200',
                keywords: ['ميكانيكا', 'تطبيقية', 'استاتيكا', 'ديناميكا'],
            },
            {
                id: 'physics',
                name: 'الفيزياء',
                icon: Zap,
                color: 'text-sky-700',
                bgColor: 'bg-sky-50',
                borderColor: 'border-sky-200',
                keywords: ['فيزياء', 'الفيزياء', 'فيزكس', 'physics'],
            },
            {
                id: 'chemistry',
                name: 'الكيمياء',
                icon: FlaskConical,
                color: 'text-cyan-700',
                bgColor: 'bg-cyan-50',
                borderColor: 'border-cyan-200',
                keywords: ['كيمياء', 'الكيمياء', 'chemistry'],
            },
        ],
    },
    {
        id: 'AZHAR',
        title: 'الأزهر الشريف',
        shortTitle: 'أزهر',
        badge: 'علوم شرعية وعربية ومواد ثقافية',
        icon: Scale,
        subjects: [
            {
                id: 'azhar_arabic',
                name: 'العلوم العربية (نحو وبلاغة وأدب)',
                icon: BookOpen,
                color: 'text-teal-700',
                bgColor: 'bg-teal-50',
                borderColor: 'border-teal-200',
                keywords: ['عربي', 'عربية', 'نحو', 'صرف', 'بلاغة', 'أدب'],
                isCore: true,
            },
            {
                id: 'azhar_sharia',
                name: 'العلوم الشرعية (فقه وتفسير وحديث)',
                icon: Scale,
                color: 'text-emerald-800',
                bgColor: 'bg-emerald-50',
                borderColor: 'border-emerald-200',
                keywords: ['شرعي', 'شرعية', 'فقه', 'حديث', 'تفسير', 'توحيد', 'قرآن'],
                isCore: true,
            },
            {
                id: 'english',
                name: 'اللغة الإنجليزية',
                icon: Globe,
                color: 'text-blue-700',
                bgColor: 'bg-blue-50',
                borderColor: 'border-blue-200',
                keywords: ['انجليزي', 'إنجليزي', 'english'],
                isCore: true,
            },
            {
                id: 'azhar_sciences',
                name: 'المواد الثقافية والعلمية',
                icon: GraduationCap,
                color: 'text-amber-700',
                bgColor: 'bg-amber-50',
                borderColor: 'border-amber-200',
                keywords: ['كيمياء', 'فيزياء', 'أحياء', 'تاريخ', 'جغرافيا', 'رياضيات'],
            },
        ],
    },
];

interface TrackTeachersSectionProps {
    className?: string;
    onTeacherSelect?: () => void;
}

export default function TrackTeachersSection({
    className = '',
    onTeacherSelect
}: TrackTeachersSectionProps) {
    const { tenants, activeTenant, switchTenant, isSwitching } = useWorkspace();

    const [selectedTrack, setSelectedTrack] = useState<StudentTrack>('ADABY');
    const [trackMenuOpen, setTrackMenuOpen] = useState(false);
    const [publicTeachers, setPublicTeachers] = useState<TenantInfo[]>([]);
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [switchingId, setSwitchingId] = useState<string | null>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // 1. Load saved track from LocalStorage on mount
    useEffect(() => {
        try {
            const savedTrack = localStorage.getItem('shater_student_track') as StudentTrack;
            if (savedTrack && TRACKS.some(t => t.id === savedTrack)) {
                setSelectedTrack(savedTrack);
            }
        } catch {
            // ignore
        }

        // 2. Fetch platform public teachers in background for fallback matching
        fetchAPI('/tenants/public/teachers')
            .then(res => {
                if (Array.isArray(res)) {
                    setPublicTeachers(res);
                }
            })
            .catch(() => {});
    }, []);

    // Close track dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setTrackMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelectTrack = (trackId: StudentTrack) => {
        setSelectedTrack(trackId);
        setTrackMenuOpen(false);
        try {
            localStorage.setItem('shater_student_track', trackId);
            toast.success(`تم التبديل إلى شعبة: ${TRACKS.find(t => t.id === trackId)?.title}`);
        } catch {
            // ignore
        }
    };

    const currentTrackConfig = TRACKS.find(t => t.id === selectedTrack) || TRACKS[0];

    // Merge my tenants with public teachers (my tenants take priority)
    const allAvailableTeachers = React.useMemo(() => {
        const list = [...tenants];
        publicTeachers.forEach(pt => {
            if (!list.some(t => t.id === pt.id)) {
                list.push(pt);
            }
        });
        return list;
    }, [tenants, publicTeachers]);

    // Find teacher matching a given subject definition
    const findTeacherForSubject = (subject: SubjectDef): { teacher: TenantInfo | null; isMyTeacher: boolean } => {
        // First check in student's subscribed tenants
        const myMatch = tenants.find(t => {
            if (!t.subject) return false;
            const s = t.subject.toLowerCase();
            return subject.keywords.some(kw => s.includes(kw.toLowerCase()));
        });
        if (myMatch) return { teacher: myMatch, isMyTeacher: true };

        // Fallback to all platform public teachers
        const publicMatch = allAvailableTeachers.find(t => {
            if (!t.subject) return false;
            const s = t.subject.toLowerCase();
            return subject.keywords.some(kw => s.includes(kw.toLowerCase()));
        });
        return { teacher: publicMatch || null, isMyTeacher: false };
    };

    const handleTeacherClick = async (teacher: TenantInfo | null, subjectName: string) => {
        if (!teacher) {
            toast.info(`استكشف دورات ${subjectName} من قسم "الدورات المتاحة"`);
            return;
        }

        if (activeTenant?.id === teacher.id) {
            toast.info(`أنت بالفعل تتصفح مساحة ${teacher.name}`);
            onTeacherSelect?.();
            window.location.href = '/student/dashboard';
            return;
        }

        setSwitchingId(teacher.id);
        try {
            const success = await switchTenant(teacher.id);
            if (success) {
                toast.success(`تم الانتقال إلى مساحة ${teacher.name} (${subjectName}) 🚀`);
                onTeacherSelect?.();
                setTimeout(() => {
                    window.location.href = '/student/dashboard';
                }, 300);
            }
        } catch (err: any) {
            toast.error(err.message || 'فشل التبديل إلى المدرس');
            setSwitchingId(null);
        }
    };

    return (
        <div className={`space-y-2 ${className}`}>
            {/* Header: Title and Track Switcher Dropdown */}
            <div className="flex items-center justify-between px-2 pt-1">
                <button
                    type="button"
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    className="flex items-center gap-1.5 hover:opacity-80 transition cursor-pointer text-right"
                    title={isCollapsed ? 'عرض المدرسين' : 'طي القائمة'}
                >
                    <GraduationCap className="w-4 h-4 text-teal-700" />
                    <span className="text-[11px] font-black text-slate-800 tracking-tight">
                        معلمو موادي
                    </span>
                    <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-200 ${isCollapsed ? '-rotate-90' : ''}`} />
                </button>

                {/* Track Selector Button */}
                <div className="relative" ref={dropdownRef}>
                    <button
                        onClick={() => setTrackMenuOpen(!trackMenuOpen)}
                        className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200/80 text-[10px] font-bold transition shadow-2xs group"
                        title="تغيير الشعبة الدراسية"
                    >
                        <span>{currentTrackConfig.shortTitle}</span>
                        <ChevronDown className={`w-3 h-3 text-teal-700 transition-transform duration-200 ${trackMenuOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {/* Track Dropdown Modal */}
                    <AnimatePresence>
                        {trackMenuOpen && (
                            <motion.div
                                initial={{ opacity: 0, y: 5, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 5, scale: 0.95 }}
                                transition={{ duration: 0.15 }}
                                className="absolute left-0 mt-1.5 w-48 bg-white border border-slate-200 rounded-xl shadow-xl p-1.5 z-50 overflow-hidden text-right"
                            >
                                <div className="text-[10px] font-bold text-slate-400 px-2 py-1 mb-1 border-b border-slate-100">
                                    اختر الشعبة الدراسية
                                </div>
                                <div className="space-y-0.5">
                                    {TRACKS.map(track => {
                                        const isCurrent = track.id === selectedTrack;
                                        const Icon = track.icon;
                                        return (
                                            <button
                                                key={track.id}
                                                onClick={() => handleSelectTrack(track.id)}
                                                className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs font-bold transition ${
                                                    isCurrent
                                                        ? 'bg-teal-700 text-white'
                                                        : 'text-slate-700 hover:bg-teal-50 hover:text-teal-800'
                                                }`}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <Icon className="w-3.5 h-3.5" />
                                                    <span>{track.shortTitle}</span>
                                                </div>
                                                {isCurrent && <Check className="w-3.5 h-3.5 text-white" />}
                                            </button>
                                        );
                                    })}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Subjects and Assigned Teachers List */}
            <AnimatePresence>
                {!isCollapsed && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-1 overflow-hidden"
                    >
                        {currentTrackConfig.subjects.map(subject => {
                            const { teacher, isMyTeacher } = findTeacherForSubject(subject);
                            const isActiveTeacher = Boolean(teacher && activeTenant?.id === teacher.id);
                            const isBusySwitching = switchingId === teacher?.id;
                            const Icon = subject.icon;

                            return (
                                <div
                                    key={subject.id}
                                    onClick={() => handleTeacherClick(teacher, subject.name)}
                                    className={`
                                        group flex items-center justify-between p-2 rounded-xl border transition-all duration-150 cursor-pointer
                                        ${
                                            isActiveTeacher
                                                ? 'bg-teal-50/90 border-teal-300 shadow-xs'
                                                : teacher
                                                    ? 'bg-white hover:bg-slate-50 border-slate-200/80 hover:border-teal-200 shadow-2xs'
                                                    : 'bg-slate-50/60 hover:bg-slate-100/70 border-dashed border-slate-200'
                                        }
                                    `}
                                >
                                    {/* Subject Info & Teacher Identity */}
                                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                        {/* Subject Icon Badge */}
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${subject.bgColor} ${subject.color} ${subject.borderColor}`}>
                                            <Icon className="w-4 h-4" />
                                        </div>

                                        <div className="min-w-0 text-right">
                                            <div className="flex items-center gap-1.5">
                                                <span className="text-[11px] font-bold text-slate-800 group-hover:text-teal-900 transition truncate block">
                                                    {subject.name}
                                                </span>
                                                {subject.isCore && (
                                                    <span className="text-[8px] font-extrabold bg-slate-100 text-slate-500 px-1 rounded">
                                                        عام
                                                    </span>
                                                )}
                                            </div>

                                            {/* Teacher Name or Missing Status */}
                                            <div className="flex items-center gap-1 mt-0.5">
                                                {teacher ? (
                                                    <>
                                                        <span className="text-[10px] text-teal-800 font-extrabold truncate">
                                                            {teacher.name}
                                                        </span>
                                                        {isActiveTeacher && (
                                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                                                        )}
                                                    </>
                                                ) : (
                                                    <span className="text-[10px] text-slate-400 font-medium">
                                                        لم يتم تحديد مدرس
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Button / Active State */}
                                    <div className="shrink-0 mr-1.5">
                                        {isBusySwitching ? (
                                            <Loader2 className="w-3.5 h-3.5 animate-spin text-teal-700" />
                                        ) : isActiveTeacher ? (
                                            <span className="text-[9px] font-bold bg-teal-700 text-white px-1.5 py-0.5 rounded-md shadow-2xs">
                                                الحالي
                                            </span>
                                        ) : teacher ? (
                                            <span className="text-[9px] font-bold text-slate-500 group-hover:text-teal-700 group-hover:bg-teal-50 px-1.5 py-0.5 rounded transition">
                                                تبديل ↵
                                            </span>
                                        ) : (
                                            <span className="text-[9px] font-bold text-teal-700 bg-teal-50/70 group-hover:bg-teal-100 px-1.5 py-0.5 rounded transition flex items-center gap-0.5">
                                                <Plus className="w-2.5 h-2.5" />
                                                اختيار
                                            </span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
