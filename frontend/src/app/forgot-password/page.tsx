'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
    Phone,
    ShieldCheck,
    Lock,
    Eye,
    EyeOff,
    CheckCircle2,
    ArrowRight,
    Loader2,
    KeyRound,
    AlertCircle
} from 'lucide-react';
import { fetchAPI } from '../../lib/api';
import { toast } from 'sonner';

export default function ForgotPasswordPage() {
    const router = useRouter();

    // Parent verification state
    const [identifier, setIdentifier] = useState('');
    const [parentPhone, setParentPhone] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Loading & Status
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [isSuccess, setIsSuccess] = useState(false);

    // ── Handle Parent Phone Reset ──
    const handleParentReset = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg('');

        if (!identifier.trim()) {
            setErrorMsg('يرجى إدخال رقم هاتف الطالب أو البريد الإلكتروني');
            return;
        }

        if (!parentPhone.trim()) {
            setErrorMsg('يرجى إدخال رقم هاتف ولي الأمر');
            return;
        }

        if (newPassword.length < 6) {
            setErrorMsg('كلمة المرور يجب أن تكون 6 أحرف أو أرقام على الأقل');
            return;
        }

        if (newPassword !== confirmPassword) {
            setErrorMsg('كلمتا المرور غير متطابقتين');
            return;
        }

        setLoading(true);
        try {
            const res = await fetchAPI('/auth/reset-password-parent', {
                method: 'POST',
                body: JSON.stringify({
                    identifier: identifier.trim(),
                    parentPhone: parentPhone.trim(),
                    newPassword: newPassword,
                }),
            });

            setIsSuccess(true);
            toast.success(res.message || 'تم تغيير كلمة المرور بنجاح!');
            setTimeout(() => {
                router.push('/login');
            }, 2500);
        } catch (err: any) {
            setErrorMsg(err.message || 'حدث خطأ، يرجى التأكد من صحة رقم الطالب ورقم ولي الأمر');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 font-cairo" dir="rtl">
            <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-6 sm:p-10 border border-slate-200/90 dark:border-slate-800 relative overflow-hidden"
            >
                {/* Back to Login Button */}
                <Link
                    href="/login"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-teal-700 dark:hover:text-teal-400 transition-colors mb-6"
                >
                    <ArrowRight size={16} />
                    <span>العودة لتسجيل الدخول</span>
                </Link>

                {/* Header Title */}
                <div className="text-center mb-8">
                    <div className="w-16 h-16 rounded-2xl bg-teal-50 dark:bg-teal-950/50 border border-teal-200/80 dark:border-teal-800/50 flex items-center justify-center text-teal-700 dark:text-teal-400 mx-auto mb-4 shadow-sm">
                        <KeyRound className="w-8 h-8" />
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                        استعادة كلمة المرور
                    </h1>
                    <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 mt-2">
                        أدخل رقم هاتفك أو بريدك المسجل ورقم هاتف ولي الأمر للتحقق وتعيين كلمة مرور جديدة فوراً
                    </p>
                </div>

                {/* Global Error Banner */}
                {errorMsg && (
                    <motion.div
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 rounded-2xl text-rose-700 dark:text-rose-400 text-xs sm:text-sm font-bold flex items-start gap-2.5 mb-6"
                    >
                        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                        <span>{errorMsg}</span>
                    </motion.div>
                )}

                {/* ── SUCCESS STATE ── */}
                {isSuccess ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center py-6 space-y-4"
                    >
                        <div className="w-20 h-20 bg-emerald-50 dark:bg-emerald-950/50 border-2 border-emerald-500 rounded-full flex items-center justify-center text-emerald-600 mx-auto shadow-lg">
                            <CheckCircle2 className="w-10 h-10" />
                        </div>
                        <h3 className="text-xl font-black text-slate-900 dark:text-white">
                            تم تغيير كلمة المرور بنجاح!
                        </h3>
                        <p className="text-sm font-medium text-slate-500">
                            جاري نقلك إلى صفحة تسجيل الدخول...
                        </p>
                        <div className="pt-2">
                            <Link
                                href="/login"
                                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-teal-700 hover:bg-teal-800 text-white font-black text-sm rounded-xl transition shadow-md"
                            >
                                <span>الدخول الآن</span>
                                <ArrowRight className="w-4 h-4 rotate-180" />
                            </Link>
                        </div>
                    </motion.div>
                ) : (
                    /* ── FORM: PARENT PHONE VERIFICATION & INSTANT RESET ── */
                    <form onSubmit={handleParentReset} className="space-y-4">
                        {/* Student Identifier */}
                        <div>
                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                                رقم هاتف الطالب أو البريد الإلكتروني
                            </label>
                            <div className="relative">
                                <Phone className="absolute right-3.5 top-3.5 text-slate-400 w-4 h-4" />
                                <input
                                    type="text"
                                    required
                                    value={identifier}
                                    onChange={(e) => setIdentifier(e.target.value)}
                                    placeholder="مثال: 01012345678"
                                    className="w-full pr-10 pl-4 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all text-right"
                                    dir="ltr"
                                />
                            </div>
                        </div>

                        {/* Parent Phone */}
                        <div>
                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                                رقم هاتف ولي الأمر (المسجل بحسابك)
                            </label>
                            <div className="relative">
                                <ShieldCheck className="absolute right-3.5 top-3.5 text-teal-600 w-4 h-4" />
                                <input
                                    type="text"
                                    required
                                    value={parentPhone}
                                    onChange={(e) => setParentPhone(e.target.value)}
                                    placeholder="مثال: 01112345678"
                                    className="w-full pr-10 pl-4 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all text-right"
                                    dir="ltr"
                                />
                            </div>
                            <p className="text-[11px] text-slate-400 mt-1">
                                سيتم التحقق من تطابق رقم ولي الأمر لتأكيد هويتك وتعيين كلمة المرور الجديدة فوراً
                            </p>
                        </div>

                        {/* New Password */}
                        <div>
                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                                كلمة المرور الجديدة
                            </label>
                            <div className="relative">
                                <Lock className="absolute right-3.5 top-3.5 text-slate-400 w-4 h-4" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    minLength={6}
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="6 أحرف أو أرقام على الأقل"
                                    className="w-full pr-10 pl-11 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all text-right"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute left-3.5 top-3.5 text-slate-400 hover:text-slate-600"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        {/* Confirm New Password */}
                        <div>
                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                                تأكيد كلمة المرور الجديدة
                            </label>
                            <div className="relative">
                                <Lock className="absolute right-3.5 top-3.5 text-slate-400 w-4 h-4" />
                                <input
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    required
                                    minLength={6}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="أعد كتابة كلمة المرور"
                                    className="w-full pr-10 pl-11 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all text-right"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute left-3.5 top-3.5 text-slate-400 hover:text-slate-600"
                                >
                                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <div className="pt-3">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3.5 px-4 rounded-2xl bg-teal-700 hover:bg-teal-800 text-white font-black text-sm transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-teal-700/20 active:scale-95 disabled:opacity-50"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        <span>جاري التحقق وتغيير كلمة المرور...</span>
                                    </>
                                ) : (
                                    <>
                                        <ShieldCheck className="w-4 h-4" />
                                        <span>التحقق وتغيير كلمة المرور فوراً</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                )}

                {/* Footer Link */}
                <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 text-center text-xs text-slate-500">
                    <span>تذكرت كلمة المرور؟ </span>
                    <Link href="/login" className="text-teal-700 dark:text-teal-400 font-bold hover:underline">
                        تسجيل الدخول
                    </Link>
                </div>
            </motion.div>
        </div>
    );
}

