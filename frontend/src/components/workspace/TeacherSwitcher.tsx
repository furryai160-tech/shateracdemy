'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ChevronDown,
    Check,
    Plus,
    BookOpen,
    QrCode,
    Sparkles,
    X,
    Loader2,
    GraduationCap,
    School,
    ArrowRight
} from 'lucide-react';
import { useWorkspace, TenantInfo } from '../../lib/workspace-context';
import { useTheme } from '../../lib/useTheme';
import { toast } from 'sonner';

export default function TeacherSwitcher() {
    const { activeTenant, tenants, isSwitching, switchTenant, addTenant } = useWorkspace();
    const { colors, accentColor } = useTheme();

    const [isOpen, setIsOpen] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [inviteCode, setInviteCode] = useState('');
    const [isAdding, setIsAdding] = useState(false);
    const [qrScanning, setQrScanning] = useState(false);

    // Close on escape key
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setIsOpen(false);
                setShowAddModal(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const handleSelectTenant = async (tenantId: string) => {
        if (activeTenant?.id === tenantId) {
            setIsOpen(false);
            return;
        }

        try {
            await switchTenant(tenantId);
            toast.success('تم التبديل إلى مساحة المدرس بنجاح');
            setIsOpen(false);
        } catch (err: any) {
            toast.error(err.message || 'فشل التبديل بين المدرسين');
        }
    };

    const handleAddTeacherSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inviteCode.trim()) {
            toast.error('يرجى كتابة كود المدرس أو الرابط');
            return;
        }

        setIsAdding(true);
        try {
            const res = await addTenant(inviteCode.trim());
            if (res.success) {
                toast.success(res.message || 'تمت إضافة المدرس بنجاح!');
                setInviteCode('');
                setShowAddModal(false);
                setIsOpen(false);
            } else {
                toast.error(res.message || 'كود المدرس غير صحيح');
            }
        } catch (err: any) {
            toast.error(err.message || 'حدث خطأ أثناء الإضافة');
        } finally {
            setIsAdding(false);
        }
    };

    const startQrScanner = () => {
        setQrScanning(true);
        // Using html5-qrcode
        setTimeout(() => {
            try {
                const { Html5QrcodeScanner } = require('html5-qrcode');
                const scanner = new Html5QrcodeScanner(
                    "qr-reader-container",
                    { fps: 10, qrbox: { width: 220, height: 220 } },
                    /* verbose= */ false
                );
                scanner.render(
                    (decodedText: string) => {
                        scanner.clear();
                        setQrScanning(false);
                        setInviteCode(decodedText);
                        toast.success('تم قراءة الكود بنجاح!');
                    },
                    (error: any) => {
                        // ignore frame errors
                    }
                );
            } catch (err) {
                console.error("QR init error:", err);
                toast.error('تعذر تشغيل كاميرا المسح');
                setQrScanning(false);
            }
        }, 300);
    };

    return (
        <div className="relative">
            {/* Trigger Button */}
            <button
                id="teacher-switcher-trigger"
                onClick={() => setIsOpen(!isOpen)}
                className="group flex items-center gap-1.5 md:gap-2.5 px-2 md:px-3 py-1.5 rounded-full border border-white/10 bg-slate-900/60 hover:bg-slate-800/80 backdrop-blur-md transition-all duration-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                aria-expanded={isOpen}
            >
                <div className="relative w-7 h-7 md:w-8 md:h-8 rounded-full overflow-hidden border border-white/20 bg-slate-800 flex items-center justify-center shrink-0">
                    {activeTenant?.logoUrl ? (
                        <Image
                            src={activeTenant.logoUrl}
                            alt={activeTenant.name}
                            width={32}
                            height={32}
                            className="object-cover w-full h-full"
                        />
                    ) : (
                        <GraduationCap className="w-4 h-4 text-indigo-400" />
                    )}
                    {isSwitching && (
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                        </div>
                    )}
                </div>

                <div className="text-right flex flex-col min-w-[50px] max-w-[80px] md:max-w-[140px] truncate">
                    <span className="text-[9px] md:text-[10px] text-indigo-300 font-medium leading-none flex items-center gap-1">
                        <Sparkles className="w-2.5 h-2.5 hidden sm:block" />
                        المدرس
                    </span>
                    <span className="text-[11px] md:text-xs font-bold text-white truncate mt-0.5">
                        {activeTenant?.name || 'اختر'}
                    </span>
                </div>

                <ChevronDown
                    className={`w-4 h-4 text-gray-400 group-hover:text-white transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                    }`}
                />
            </button>

            {/* Switcher Modal / Bottom Sheet */}
            <AnimatePresence>
                {isOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsOpen(false)}
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 md:bg-transparent md:backdrop-blur-none"
                        />

                        {/* Content Container */}
                        <motion.div
                            initial={{ opacity: 0, y: 20, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 20, scale: 0.96 }}
                            transition={{ duration: 0.2, ease: 'easeOut' }}
                            className={`
                                fixed md:absolute z-50
                                bottom-0 md:bottom-auto md:top-full md:left-0 md:mt-2
                                w-full md:w-84
                                max-h-[85vh] md:max-h-[500px]
                                bg-slate-900/95 border border-white/10 md:rounded-2xl rounded-t-3xl
                                shadow-2xl backdrop-blur-xl overflow-hidden flex flex-col
                            `}
                        >
                            {/* Mobile Sheet Handle */}
                            <div className="md:hidden w-full flex justify-center pt-3 pb-1">
                                <div className="w-12 h-1.5 bg-white/20 rounded-full" />
                            </div>

                            {/* Header */}
                            <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                    <h3 className="font-bold text-white text-sm">تبديل المدرس (Workspace)</h3>
                                </div>
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Teachers List */}
                            <div className="p-3 overflow-y-auto space-y-1.5 max-h-[300px] scrollbar-thin">
                                {tenants.length === 0 ? (
                                    <div className="text-center py-6 px-4">
                                        <School className="w-10 h-10 text-gray-500 mx-auto mb-2 opacity-50" />
                                        <p className="text-xs text-gray-400 font-medium">لم يتم الاشتراك مع مدرسين بعد</p>
                                        <p className="text-[11px] text-gray-500 mt-1">أضف مدرسك الأول باستخدام الكود أو الـ QR</p>
                                    </div>
                                ) : (
                                    tenants.map((t) => {
                                        const isCurrent = activeTenant?.id === t.id;
                                        return (
                                            <button
                                                key={t.id}
                                                onClick={() => handleSelectTenant(t.id)}
                                                disabled={isSwitching}
                                                className={`
                                                    w-full flex items-center justify-between p-2.5 rounded-xl transition-all duration-150
                                                    ${
                                                        isCurrent
                                                            ? 'bg-indigo-600/20 border border-indigo-500/40 shadow-inner'
                                                            : 'bg-white/5 hover:bg-white/10 border border-transparent'
                                                    }
                                                `}
                                            >
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <div className="relative w-10 h-10 rounded-full overflow-hidden border border-white/15 bg-slate-800 shrink-0 flex items-center justify-center">
                                                        {t.logoUrl ? (
                                                            <Image
                                                                src={t.logoUrl}
                                                                alt={t.name}
                                                                width={40}
                                                                height={40}
                                                                className="object-cover w-full h-full"
                                                            />
                                                        ) : (
                                                            <GraduationCap className="w-5 h-5 text-indigo-300" />
                                                        )}
                                                    </div>
                                                    <div className="text-right truncate">
                                                        <div className="font-bold text-white text-xs truncate">{t.name}</div>
                                                        <div className="text-[11px] text-indigo-300/80 truncate flex items-center gap-1 mt-0.5">
                                                            <BookOpen className="w-3 h-3 shrink-0" />
                                                            {t.subject || 'عام'}
                                                        </div>
                                                    </div>
                                                </div>

                                                {isCurrent && (
                                                    <div className="w-6 h-6 rounded-full bg-indigo-500 flex items-center justify-center text-white shrink-0 shadow-md">
                                                        <Check className="w-3.5 h-3.5" />
                                                    </div>
                                                )}
                                            </button>
                                        );
                                    })
                                )}
                            </div>

                            {/* Add Teacher Footer */}
                            <div className="p-3 border-t border-white/10 bg-slate-950/40">
                                <button
                                    id="add-teacher-button"
                                    onClick={() => {
                                        setIsOpen(false);
                                        setShowAddModal(true);
                                    }}
                                    className="w-full py-2.5 px-4 rounded-xl border border-dashed border-indigo-500/50 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-300 hover:text-white flex items-center justify-center gap-2 text-xs font-bold transition duration-200"
                                >
                                    <Plus className="w-4 h-4" />
                                    <span>إضافة مدرس جديد</span>
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Add Teacher Modal */}
            <AnimatePresence>
                {showAddModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowAddModal(false)}
                            className="fixed inset-0 bg-black/70 backdrop-blur-md"
                        />

                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            className="relative w-full max-w-md bg-slate-900 border border-white/15 rounded-2xl shadow-2xl p-6 overflow-hidden z-10"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2">
                                    <div className="p-2 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400">
                                        <GraduationCap className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="text-base font-bold text-white">إضافة مدرس جديد</h3>
                                        <p className="text-xs text-gray-400">اشترك مع مدرسك بكود الدعوة أو بالمسح السريع</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => {
                                        setShowAddModal(false);
                                        setQrScanning(false);
                                    }}
                                    className="p-1 rounded-lg text-gray-400 hover:text-white"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {/* QR Scanner Container */}
                            {qrScanning ? (
                                <div className="space-y-4 my-4">
                                    <div id="qr-reader-container" className="rounded-xl overflow-hidden bg-black/40 border border-white/10" />
                                    <button
                                        type="button"
                                        onClick={() => setQrScanning(false)}
                                        className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-medium"
                                    >
                                        إلغاء مسح الكاميرا
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={handleAddTeacherSubmit} className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                                            كود المدرس أو اسم الرابط (Invite / Subdomain)
                                        </label>
                                        <input
                                            type="text"
                                            value={inviteCode}
                                            onChange={(e) => setInviteCode(e.target.value)}
                                            placeholder="مثال: FATHY-2026 أو fathy"
                                            className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                                            dir="ltr"
                                            autoFocus
                                        />
                                        <p className="text-[11px] text-gray-500 mt-1">
                                            يمكنك كتابة كود المدرس الذي حصلت عليه أو الرابط الخاص به
                                        </p>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex items-center gap-2 pt-2">
                                        <button
                                            type="button"
                                            onClick={startQrScanner}
                                            className="flex-1 py-2.5 px-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-white text-xs font-bold flex items-center justify-center gap-2 transition"
                                        >
                                            <QrCode className="w-4 h-4 text-indigo-400" />
                                            <span>مسح QR Code</span>
                                        </button>

                                        <button
                                            type="submit"
                                            disabled={isAdding}
                                            className="flex-1 py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-2 transition shadow-lg shadow-indigo-600/30 disabled:opacity-50"
                                        >
                                            {isAdding ? (
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                            ) : (
                                                <>
                                                    <span>إضافة والتبديل</span>
                                                    <ArrowRight className="w-4 h-4 rotate-180" />
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </form>
                            )}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
