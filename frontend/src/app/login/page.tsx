'use client';

import { Suspense, useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Lock, Mail, ChevronRight, Eye, EyeOff, Loader2 } from 'lucide-react';
import { fetchAPI } from '../../lib/api';
import { getStoredToken, getStoredUser, saveAuthSession, getDashboardUrlForUser } from '../../lib/auth';

function LoginForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const redirectTo = searchParams.get('redirect');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isCheckingAuth, setIsCheckingAuth] = useState(true);
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        // Check if user already has an active authenticated session
        const token = getStoredToken();
        const user = getStoredUser();

        if (token && user) {
            const targetUrl = redirectTo || getDashboardUrlForUser(user);
            router.replace(targetUrl);
            return;
        }

        setIsCheckingAuth(false);
    }, [redirectTo, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            const data = await fetchAPI('/auth/login', {
                method: 'POST',
                body: JSON.stringify({ email: email, password }),
            });

            // Store JWT token & User profile in LocalStorage + persistent Cookies
            saveAuthSession(data.access_token, data.user);

            // If there's a redirect param (e.g. came from /learn/course/xxx), go there
            if (redirectTo) {
                router.push(redirectTo);
            } else {
                router.push(getDashboardUrlForUser(data.user));
            }
        } catch (err: any) {
            setError(err.message || 'فشل تسجيل الدخول. يرجى التأكد من صحة البيانات.');
        } finally {
            setIsLoading(false);
        }
    };

    if (isCheckingAuth) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 gap-4" dir="rtl">
                <div className="w-16 h-16 rounded-2xl bg-blue-600/10 flex items-center justify-center border border-blue-600/20 shadow-lg">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                </div>
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 animate-pulse">
                    جاري التحقق من بيانات الحساب ونقلك للوحة التحكم...
                </p>
            </div>
        );
    }

    return (
        <div className="min-h-screen grid grid-cols-1 md:grid-cols-2 bg-slate-50 dark:bg-slate-950" dir="rtl">
            {/* Visual Side */}
            <div className="hidden md:flex flex-col justify-center items-center bg-gradient-to-br from-blue-600 to-indigo-700 text-white p-12 relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-10 mix-blend-overlay"></div>
                <div className="relative z-10 max-w-lg text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <h1 className="text-5xl font-extrabold mb-6">مرحباً بعودتك!</h1>
                        <p className="text-xl text-blue-100 mb-8">
                            واصل إدارة أكاديميتك، متابعة تقدم طلابك، وتنمية تعليمك الرقمي.
                        </p>
                    </motion.div>
                </div>
            </div>

            {/* Form Side */}
            <div className="flex p-4 sm:p-8 overflow-y-auto h-screen">
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="m-auto my-auto py-10 w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl px-6 sm:px-8"
                >
                    <div className="text-center mb-10">
                        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
                            تسجيل الدخول
                        </h2>
                        <p className="text-slate-500 dark:text-slate-400 mt-2">قم بالدخول إلى حسابك في منصة الشاطر</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {error && (
                            <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-600 border border-red-200 dark:border-red-800 rounded-xl text-sm font-medium">
                                {error}
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300 text-right">البريد الإلكتروني أو رقم الهاتف</label>
                            <div className="relative">
                                <Mail className="absolute right-3 top-3 text-slate-400 w-5 h-5" />
                                <input
                                    type="text"
                                    required
                                    className="w-full pr-10 pl-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all text-right text-slate-900 dark:text-white"
                                    placeholder="user@example.com أو 01xxxxxxxxx"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300 text-right">كلمة المرور</label>
                            <div className="relative">
                                <Lock className="absolute right-3 top-3 text-slate-400 w-5 h-5" />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    className="w-full pr-10 pl-12 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all text-right text-slate-900 dark:text-white"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute left-3 top-3 text-slate-400 hover:text-slate-600"
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                            <div className="flex justify-end mt-2">
                                <Link href="/forgot-password" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                                    نسيت كلمة المرور؟
                                </Link>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    جاري الدخول...
                                </>
                            ) : (
                                <>
                                    تسجيل الدخول <ChevronRight size={20} className="rotate-180" />
                                </>
                            )}
                        </button>
                    </form>

                    <p className="mt-8 text-center text-slate-500 text-sm">
                        <span>ليس لديك حساب؟ </span>
                        <Link href="/register/student" className="text-indigo-600 font-bold hover:underline">
                            إنشاء حساب طالب
                        </Link>
                    </p>
                </motion.div>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
                <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            </div>
        }>
            <LoginForm />
        </Suspense>
    );
}
