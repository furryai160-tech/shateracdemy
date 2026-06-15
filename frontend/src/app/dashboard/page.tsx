'use client';

import { useState, useEffect } from 'react';
import { Users, BookOpen, CreditCard, TrendingUp, Activity, UserPlus, FileCheck, Loader2, Plus, Video, Wallet, ChevronLeft } from 'lucide-react';
import { fetchAPI } from '../../lib/api';
import Link from 'next/link';

export default function DashboardPage() {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) setUser(JSON.parse(storedUser));

        async function loadStats() {
            try {
                const data = await fetchAPI('/admin/stats');
                setStats(data);
            } catch (error) {
                console.error("Failed to load dashboard stats", error);
            } finally {
                setLoading(false);
            }
        }
        loadStats();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <Loader2 className="w-10 h-10 animate-spin text-teal-600" />
            </div>
        );
    }

    return (
        <div className="container mx-auto p-4 md:p-8 max-w-[1600px] font-sans" dir="rtl">
            
            {/* Action Banner (Matching Telegram Banner from Student) */}
            <div className="bg-teal-50 border border-teal-200 rounded-[1.5rem] p-6 mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-teal-600 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-inner">
                        <Users size={28} />
                    </div>
                    <div>
                        <h3 className="text-lg md:text-xl font-bold text-teal-900 mb-1">
                            أهلاً بك، {user?.name || 'يا معلم'}!
                        </h3>
                        <p className="text-sm text-teal-700 font-medium leading-relaxed max-w-2xl">
                            مرحباً بك في لوحة تحكم المعلم. قم بإضافة دورات جديدة، تابع طلابك لحظة بلحظة، وحدد مواعيد جلسات "لايف المراجعة" الخاصة بك بكل سهولة.
                        </p>
                    </div>
                </div>
                <div className="flex gap-3 shrink-0">
                    <Link href="/dashboard/courses/new" className="px-6 py-3 bg-teal-600 text-white font-bold rounded-xl hover:bg-teal-700 transition-colors shadow-md flex items-center gap-2">
                        <Plus size={18} />
                        دورات جديدة
                    </Link>
                    <Link href="/dashboard/live" className="px-6 py-3 bg-white text-teal-700 font-bold rounded-xl border border-teal-200 hover:bg-teal-50 transition-colors shadow-sm flex items-center gap-2">
                        <Video size={18} />
                        بث مباشر
                    </Link>
                </div>
            </div>

            {/* Header Section */}
            <div className="flex justify-between items-start mb-8">
                <div className="flex flex-col">
                    <h2 className="text-[22px] font-extrabold text-slate-800 mb-1 border-r-4 border-teal-600 pr-3">
                        نظرة عامة
                    </h2>
                    <p className="text-slate-500 text-sm font-medium pr-4 mt-2">
                        إحصائيات وأرقام المنصة الخاصة بك
                    </p>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                <StatCard title="إجمالي الطلاب" value={stats?.totalUsers || 0} icon={Users} color="text-blue-600" bg="bg-blue-50" />
                <StatCard title="الكورسات النشطة" value={stats?.totalCourses || 0} icon={BookOpen} color="text-indigo-600" bg="bg-indigo-50" />
                <StatCard title="إجمالي الأرباح" value={`${stats?.revenue?.toLocaleString() || 0} ج.م`} icon={Wallet} color="text-teal-600" bg="bg-teal-50" />
                <StatCard title="إجمالي التسجيلات" value={stats?.totalEnrollments || 0} icon={Activity} color="text-orange-600" bg="bg-orange-50" />
            </div>

            {/* Recent Activity and Shortcuts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Activity */}
                <div className="lg:col-span-2">
                    <div className="flex justify-between items-start mb-6">
                        <div className="flex flex-col">
                            <h2 className="text-[22px] font-extrabold text-slate-800 mb-1 border-r-4 border-slate-800 pr-3">
                                النشاطات الأخيرة
                            </h2>
                            <p className="text-slate-500 text-sm font-medium pr-4 mt-2">
                                أحدث التحديثات وتفاعلات الطلاب
                            </p>
                        </div>
                    </div>
                    
                    <div className="bg-white rounded-[1.5rem] border border-slate-200 shadow-sm p-8 min-h-[300px] flex flex-col justify-center items-center">
                        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4 text-slate-300">
                            <FileCheck size={40} />
                        </div>
                        <h3 className="text-lg font-bold text-slate-600 mb-1">لا توجد نشاطات لتُعرض</h3>
                        <p className="text-sm text-slate-400 font-medium max-w-sm text-center">
                            ستجد هنا آخر تسجيلات الطلاب في دوراتك التعليمية عند توفرها.
                        </p>
                    </div>
                </div>

                {/* Quick Access */}
                <div>
                    <div className="flex justify-between items-start mb-6">
                        <div className="flex flex-col">
                            <h2 className="text-[22px] font-extrabold text-slate-800 mb-1 border-r-4 border-indigo-600 pr-3">
                                وصول سريع
                            </h2>
                            <p className="text-slate-500 text-sm font-medium pr-4 mt-2">
                                روابط سريعة للإدارة
                            </p>
                        </div>
                    </div>

                    <div className="bg-white rounded-[1.5rem] border border-slate-200 shadow-sm p-4 flex flex-col gap-3">
                        <ShortcutCard title="إدارة الكورسات" icon={BookOpen} href="/dashboard/courses" color="text-indigo-600" bg="bg-indigo-50" />
                        <ShortcutCard title="متابعة الطلاب" icon={Users} href="/dashboard/students" color="text-blue-600" bg="bg-blue-50" />
                        <ShortcutCard title="المحفظة والفواتير" icon={CreditCard} href="/dashboard/wallet" color="text-teal-600" bg="bg-teal-50" />
                        <ShortcutCard title="التقارير" icon={TrendingUp} href="/dashboard/analytics" color="text-orange-600" bg="bg-orange-50" />
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ title, value, icon: Icon, color, bg }: any) {
    return (
        <div className="bg-white rounded-[1.25rem] overflow-hidden border border-slate-200 p-6 flex flex-col transition-all hover:shadow-md hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
                <div className="flex flex-col">
                    <span className="text-slate-500 text-sm font-bold mb-1">{title}</span>
                </div>
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${bg} ${color}`}>
                    <Icon size={24} />
                </div>
            </div>
            <div className="flex items-end">
                <h4 className="text-3xl font-extrabold text-slate-800">{value}</h4>
            </div>
        </div>
    );
}

function ShortcutCard({ title, icon: Icon, href, color, bg }: any) {
    return (
        <Link href={href} className="group flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50 transition-all">
            <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-[1rem] flex items-center justify-center ${bg} ${color}`}>
                    <Icon size={22} />
                </div>
                <span className="font-bold text-slate-700">{title}</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 group-hover:bg-slate-100 transition-colors">
                <ChevronLeft size={16} />
            </div>
        </Link>
    );
}
