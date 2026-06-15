'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface RegisterTypeModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function RegisterTypeModal({ isOpen, onClose }: RegisterTypeModalProps) {
    const router = useRouter();
    const sheetRef = useRef<HTMLDivElement>(null);
    // step: 'type' -> 'nationality'
    const [step, setStep] = useState<'type' | 'nationality'>('type');
    const [selectedType, setSelectedType] = useState<'student' | 'teacher' | null>(null);

    // Reset on close
    useEffect(() => {
        if (!isOpen) { setStep('type'); setSelectedType(null); }
    }, [isOpen]);

    // Escape key
    useEffect(() => {
        const fn = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
        if (isOpen) window.addEventListener('keydown', fn);
        return () => window.removeEventListener('keydown', fn);
    }, [isOpen, onClose]);

    // Lock scroll
    useEffect(() => {
        if (isOpen) {
            const y = window.scrollY;
            document.body.style.cssText = `position:fixed;top:-${y}px;left:0;right:0;overflow-y:scroll;`;
        } else {
            const top = Math.abs(parseInt(document.body.style.top || '0'));
            document.body.style.cssText = '';
            window.scrollTo(0, top);
        }
        return () => { document.body.style.cssText = ''; };
    }, [isOpen]);

    const handleTypeSelect = (type: 'student' | 'teacher') => {
        setSelectedType(type);
        setStep('nationality');
    };

    const handleNationalitySelect = (nationality: 'egyptian' | 'sudanese') => {
        onClose();
        const basePath = selectedType === 'student' ? '/register/student' : '/register';
        setTimeout(() => router.push(`${basePath}?nationality=${nationality}`), 120);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        key="bd"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 z-[9998] bg-black/55"
                        style={{ WebkitTapHighlightColor: 'transparent' }}
                        onClick={onClose}
                    />

                    {/* Mobile bottom sheet */}
                    <motion.div
                        key="sheet"
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '100%' }}
                        transition={{ type: 'spring', stiffness: 340, damping: 32, mass: 0.9 }}
                        className="fixed bottom-0 inset-x-0 z-[9999] sm:hidden"
                    >
                        <Sheet ref={sheetRef} onClose={onClose} step={step} onTypeSelect={handleTypeSelect} onNationalitySelect={handleNationalitySelect} onBack={() => setStep('type')} mobile />
                    </motion.div>

                    {/* Desktop modal */}
                    <motion.div
                        key="desktop"
                        initial={{ opacity: 0, scale: 0.96, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96, y: 10 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="fixed inset-0 z-[9999] hidden sm:flex items-center justify-center p-4"
                        onClick={onClose}
                    >
                        <div onClick={(e) => e.stopPropagation()}>
                            <Sheet onClose={onClose} step={step} onTypeSelect={handleTypeSelect} onNationalitySelect={handleNationalitySelect} onBack={() => setStep('type')} mobile={false} />
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}

/* ─────────────────────────────────────────────
   Sheet inner content
───────────────────────────────────────────── */
interface SheetProps {
    onClose: () => void;
    step: 'type' | 'nationality';
    onTypeSelect: (t: 'student' | 'teacher') => void;
    onNationalitySelect: (n: 'egyptian' | 'sudanese') => void;
    onBack: () => void;
    mobile: boolean;
}

const Sheet = React.forwardRef<HTMLDivElement, SheetProps>(
    ({ onClose, step, onTypeSelect, onNationalitySelect, onBack, mobile }, ref) => (
        <div
            ref={ref}
            dir="rtl"
            className={[
                'relative bg-[#111827] w-full overflow-hidden',
                mobile ? 'rounded-t-[20px] pb-safe' : 'rounded-2xl max-w-sm mx-auto',
            ].join(' ')}
            style={{ boxShadow: '0 -8px 40px rgba(0,0,0,0.5)' }}
        >
            {/* Drag handle (mobile) */}
            {mobile && (
                <div className="flex justify-center pt-3 pb-1">
                    <div className="w-10 h-1 rounded-full bg-white/15" />
                </div>
            )}

            {/* Orange accent line */}
            <div className="h-[3px] w-full bg-gradient-to-r from-orange-500 via-amber-400 to-orange-500" />

            {/* Close button */}
            <button
                onClick={onClose}
                className="absolute top-4 left-4 w-9 h-9 flex items-center justify-center rounded-full text-slate-500 active:bg-white/10 hover:text-slate-300 transition-colors"
                aria-label="إغلاق"
                style={{ WebkitTapHighlightColor: 'transparent' }}
            >
                <X className="w-[18px] h-[18px]" />
            </button>

            <div className="px-5 pt-5 pb-6">
                <AnimatePresence mode="wait">
                    {step === 'type' ? (
                        <motion.div
                            key="type"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.18 }}
                        >
                            {/* Header */}
                            <div className="mb-5">
                                <p className="text-slate-500 text-xs mb-0.5 font-medium">منصة الشاطر أكاديمي</p>
                                <h2 className="text-xl font-bold text-white leading-snug">هتنضم إزاي؟ 👋</h2>
                                <p className="text-slate-400 text-sm mt-1">اختار اللي ينطبق عليك</p>
                            </div>

                            {/* Student */}
                            <button
                                onClick={() => onTypeSelect('student')}
                                className="w-full text-right mb-3 active:scale-[0.98] transition-transform"
                                style={{ WebkitTapHighlightColor: 'transparent' }}
                            >
                                <div className="flex items-center gap-3 p-4 rounded-xl border border-orange-500/30 bg-orange-500/[0.07] active:bg-orange-500/15">
                                    <div className="flex-shrink-0 w-11 h-11 rounded-xl bg-orange-500/15 flex items-center justify-center text-[22px] select-none leading-none">🎒</div>
                                    <div className="flex-1 min-w-0 text-right">
                                        <div className="flex items-center gap-2 mb-0.5">
                                            <span className="text-white font-semibold text-[15px]">أنا طالب</span>
                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-500/25 text-orange-400">مجاناً ✓</span>
                                        </div>
                                        <p className="text-slate-400 text-xs">اشترك وابدأ تتعلم من أي مدرس</p>
                                    </div>
                                    <ChevronRight className="text-slate-600 w-5 h-5 flex-shrink-0 rotate-180" />
                                </div>
                            </button>

                            {/* Teacher */}
                            <button
                                onClick={() => onTypeSelect('teacher')}
                                className="w-full text-right mb-5 active:scale-[0.98] transition-transform"
                                style={{ WebkitTapHighlightColor: 'transparent' }}
                            >
                                <div className="flex items-center gap-3 p-4 rounded-xl border border-white/10 bg-white/[0.03] active:bg-white/[0.07]">
                                    <div className="flex-shrink-0 w-11 h-11 rounded-xl bg-white/5 flex items-center justify-center text-[22px] select-none leading-none">📚</div>
                                    <div className="flex-1 min-w-0 text-right">
                                        <div className="flex items-center gap-2 mb-0.5">
                                            <span className="text-white font-semibold text-[15px]">أنا مدرس</span>
                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/5 text-slate-400 border border-white/10">ابني منصتك</span>
                                        </div>
                                        <p className="text-slate-400 text-xs">أنشئ أكاديميتك وجيب طلابك عليها</p>
                                    </div>
                                    <ChevronRight className="text-slate-600 w-5 h-5 flex-shrink-0 rotate-180" />
                                </div>
                            </button>

                            {/* Browse */}
                            <div className="text-center">
                                <button
                                    onClick={onClose}
                                    className="text-slate-500 text-sm py-2 px-4 rounded-lg active:bg-white/5 transition-colors"
                                    style={{ WebkitTapHighlightColor: 'transparent' }}
                                >
                                    تصفح المنصة من غير تسجيل
                                </button>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="nationality"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            transition={{ duration: 0.18 }}
                        >
                            {/* Back */}
                            <button onClick={onBack} className="flex items-center gap-1.5 text-slate-400 hover:text-white mb-4 text-sm transition-colors">
                                <ChevronRight className="w-4 h-4" />
                                رجوع
                            </button>

                            <div className="mb-5">
                                <h2 className="text-xl font-bold text-white leading-snug">اختر جنسيتك 🌍</h2>
                                <p className="text-slate-400 text-sm mt-1">سيتم تخصيص المنهج الدراسي حسب اختيارك</p>
                            </div>

                            {/* Egyptian */}
                            <button
                                onClick={() => onNationalitySelect('egyptian')}
                                className="w-full text-right mb-3 active:scale-[0.98] transition-transform"
                                style={{ WebkitTapHighlightColor: 'transparent' }}
                            >
                                <div className="flex items-center gap-3 p-4 rounded-xl border border-red-500/30 bg-red-500/[0.06] hover:bg-red-500/[0.12] transition-colors">
                                    <div className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center text-3xl select-none">🇪🇬</div>
                                    <div className="flex-1 min-w-0 text-right">
                                        <span className="text-white font-semibold text-[15px] block mb-0.5">مصري</span>
                                        <p className="text-slate-400 text-xs">المنهج المصري – إعدادي وثانوي وأزهر</p>
                                    </div>
                                    <ChevronRight className="text-slate-600 w-5 h-5 flex-shrink-0 rotate-180" />
                                </div>
                            </button>

                            {/* Sudanese */}
                            <button
                                onClick={() => onNationalitySelect('sudanese')}
                                className="w-full text-right mb-5 active:scale-[0.98] transition-transform"
                                style={{ WebkitTapHighlightColor: 'transparent' }}
                            >
                                <div className="flex items-center gap-3 p-4 rounded-xl border border-green-500/30 bg-green-500/[0.06] hover:bg-green-500/[0.12] transition-colors">
                                    <div className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center text-3xl select-none">🇸🇩</div>
                                    <div className="flex-1 min-w-0 text-right">
                                        <span className="text-white font-semibold text-[15px] block mb-0.5">سوداني</span>
                                        <p className="text-slate-400 text-xs">المنهج السوداني – متوسط وثانوي علمي وأدبي</p>
                                    </div>
                                    <ChevronRight className="text-slate-600 w-5 h-5 flex-shrink-0 rotate-180" />
                                </div>
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* iOS safe area */}
                {mobile && <div className="h-[env(safe-area-inset-bottom,16px)]" />}
            </div>
        </div>
    )
);
Sheet.displayName = 'Sheet';
