'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Mail, ChevronLeft } from 'lucide-react';
import { fetchAPI } from '../../lib/api';

export default function ForgotPasswordPage() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await fetchAPI('/auth/forgot-password', {
                method: 'POST',
                body: JSON.stringify({ email })
            });
            setIsSubmitted(true);
        } catch (error: any) {
            alert(error.message || 'حدث خطأ أثناء الإرسال');
        } finally {
            setLoading(false);
        }
    };

    const handleReset = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await fetchAPI('/auth/reset-password', {
                method: 'POST',
                body: JSON.stringify({ email, otp, newPassword })
            });
            alert('تم تغيير كلمة المرور بنجاح! يمكنك الآن تسجيل الدخول.');
            router.push('/login');
        } catch (error: any) {
            alert(error.message || 'الكود غير صحيح أو انتهت صلاحيته');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 border border-slate-200 dark:border-slate-800"
            >
                <Link href="/login" className="flex items-center text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 mb-6 transition-colors">
                    <ChevronLeft size={20} className="mr-1" />
                    Back to Login
                </Link>

                <div className="text-center mb-8">
                    <h1 className="text-2xl font-bold mb-2">استعادة كلمة المرور</h1>
                    <p className="text-slate-500 dark:text-slate-400">
                        {!isSubmitted 
                            ? 'أدخل بريدك الإلكتروني ليصلك كود الاستعادة' 
                            : 'تحقق من بريدك الإلكتروني — تم إرسال الكود إليه'}
                    </p>
                </div>

                {!isSubmitted ? (
                    <form onSubmit={handleSubmit} className="space-y-6" dir="rtl">
                        <div>
                            <label className="block text-sm font-medium mb-2">البريد الإلكتروني</label>
                            <div className="relative">
                                <Mail className="absolute right-3 top-3 text-slate-400 w-5 h-5" />
                                <input
                                    type="email"
                                    required
                                    className="w-full pr-10 pl-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all text-right"
                                    placeholder="name@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-600/20 disabled:opacity-50"
                        >
                            {loading ? 'جاري الإرسال...' : 'إرسال كود الاستعادة'}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleReset} className="space-y-6" dir="rtl">
                        <div className="text-center bg-green-50 dark:bg-green-900/20 p-4 rounded-xl border border-green-200 dark:border-green-800 mb-6">
                            <p className="text-green-700 dark:text-green-300 text-sm font-medium mb-1">
                                ✅ تم إرسال كود الاستعادة!
                            </p>
                            <p className="text-green-600 dark:text-green-400 text-xs">
                                📧 تحقق من بريدك الإلكتروني (راجع مجلد Spam إذا لم يصل)
                            </p>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium mb-2">كود الاستعادة (OTP)</label>
                            <input
                                type="text"
                                required
                                maxLength={6}
                                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all text-center tracking-widest font-mono text-lg"
                                placeholder="123456"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">كلمة المرور الجديدة</label>
                            <input
                                type="password"
                                required
                                minLength={6}
                                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                                placeholder="••••••••"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-600/20 disabled:opacity-50"
                        >
                            {loading ? 'جاري الحفظ...' : 'تغيير كلمة المرور'}
                        </button>
                    </form>
                )}
            </motion.div>
        </div>
    );
}
