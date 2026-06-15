'use client';

import { useState, useEffect } from 'react';
import { BarChart3, Users, BookOpen, GraduationCap, DollarSign, TrendingUp, Loader2 } from 'lucide-react';
import { fetchAPI } from '../../../lib/api';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';

const dummyChartData = [
    { name: 'يناير', revenue: 0, students: 0 },
    { name: 'فبراير', revenue: 0, students: 0 },
    { name: 'مارس', revenue: 0, students: 0 },
    { name: 'أبريل', revenue: 0, students: 0 },
    { name: 'مايو', revenue: 0, students: 0 },
    { name: 'يونيو', revenue: 0, students: 0 },
    { name: 'يوليو', revenue: 0, students: 0 },
];

export default function AnalyticsPage() {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        async function loadStats() {
            try {
                const data = await fetchAPI('/admin/stats');
                setStats(data);
            } catch (error) {
                console.error("Failed to load stats", error);
            } finally {
                setLoading(false);
            }
        }
        loadStats();
    }, []);

    if (loading || !mounted) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <Loader2 className="w-10 h-10 animate-spin text-teal-600" />
            </div>
        );
    }

    const chartData = stats?.chartData?.length > 0 ? stats.chartData.reverse() : dummyChartData; // reverse to show oldest to newest (assuming backend pushed oldest first or newest first... wait, backend pushed i=5 to 0, which is oldest to newest, so no reverse needed. Wait, looking at backend: `for (let i = 5; i >= 0; i--)` pushes 5 months ago, then 4 months ago... so it is already oldest first. I will not reverse.)

    const finalChartData = stats?.chartData || dummyChartData;

    const statCards = [
        {
            title: 'إجمالي الطلاب',
            value: stats?.totalUsers || 0,
            icon: Users,
            color: 'text-blue-600',
            bg: 'bg-blue-50 border-blue-100',
            border: 'border-blue-200'
        },
        {
            title: 'الكورسات المتاحة',
            value: stats?.totalCourses || 0,
            icon: BookOpen,
            color: 'text-teal-600',
            bg: 'bg-teal-50 border-teal-100',
            border: 'border-teal-200'
        },
        {
            title: 'إجمالي الاشتراكات',
            value: stats?.totalEnrollments || 0,
            icon: GraduationCap,
            color: 'text-emerald-600',
            bg: 'bg-emerald-50 border-emerald-100',
            border: 'border-emerald-200'
        },
        {
            title: 'الإيرادات المقدرة',
            value: `${stats?.revenue || 0} ج.م`,
            icon: DollarSign,
            color: 'text-amber-600',
            bg: 'bg-amber-50 border-amber-100',
            border: 'border-amber-200'
        }
    ];

    return (
        <div className="container mx-auto p-4 md:p-8 max-w-[1600px] font-sans" dir="rtl">
            <div className="flex flex-col mb-10 mt-2">
                <h2 className="text-[22px] font-extrabold text-slate-800 mb-1 border-r-4 border-teal-600 pr-3 flex items-center gap-2">
                    التحليلات والتقارير <BarChart3 size={24} className="text-teal-600" />
                </h2>
                <p className="text-slate-500 text-sm font-medium pr-4 mt-2">
                    نظرة شاملة ومفصلة على أداء ومبيعات الأكاديمية الخاصة بك
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-10">
                {statCards.map((card, index) => (
                    <div key={index} className={`bg-white p-6 rounded-[1.25rem] border ${card.border} shadow-sm flex items-center gap-5 hover:-translate-y-1 transition-transform duration-300`}>
                        <div className={`w-16 h-16 rounded-[1rem] flex items-center justify-center shrink-0 border ${card.bg}`}>
                            <card.icon size={28} className={card.color} />
                        </div>
                        <div>
                            <p className="text-slate-500 text-sm font-bold mb-1.5">{card.title}</p>
                            <h3 className="text-3xl font-black text-slate-800 tracking-tight">{card.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Revenue Area Chart */}
                <div className="bg-white p-6 md:p-8 rounded-[1.5rem] border border-slate-200 shadow-sm flex flex-col items-start justify-start">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center border border-teal-100">
                            <TrendingUp size={20} className="text-teal-600" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-slate-800">
                                نمو الإيرادات
                            </h2>
                            <p className="text-xs font-semibold text-slate-500">نظرة على مبيعات الأشهر الماضية</p>
                        </div>
                    </div>
                    <div className="w-full h-[350px] mt-4" dir="ltr">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={finalChartData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#0d9488" stopOpacity={0.4} />
                                        <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}£`} />
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <Tooltip
                                    contentStyle={{ borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)' }}
                                    formatter={(value: any) => [`${value} ج.م`, 'الإيرادات']}
                                    labelStyle={{ fontWeight: 'bold', color: '#1e293b', marginBottom: '4px' }}
                                />
                                <Area type="monotone" dataKey="revenue" stroke="#0d9488" strokeWidth={4} fillOpacity={1} fill="url(#colorRevenue)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Students Bar Chart */}
                <div className="bg-white p-6 md:p-8 rounded-[1.5rem] border border-slate-200 shadow-sm flex flex-col items-start justify-start">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center border border-indigo-100">
                            <Users size={20} className="text-indigo-600" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-slate-800">
                                تسجيل الطلاب الجدد
                            </h2>
                            <p className="text-xs font-semibold text-slate-500">حركة انضمام الطلاب للمنصة</p>
                        </div>
                    </div>
                    <div className="w-full h-[350px] mt-4" dir="ltr">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={finalChartData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorStudents" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.9} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0.6} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <Tooltip
                                    contentStyle={{ borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)' }}
                                    formatter={(value: any) => [`${value} طالب`, 'عدد الطلاب']}
                                    labelStyle={{ fontWeight: 'bold', color: '#1e293b', marginBottom: '4px' }}
                                    cursor={{ fill: '#f8fafc' }}
                                />
                                <Bar dataKey="students" fill="url(#colorStudents)" radius={[6, 6, 0, 0]} maxBarSize={50} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}
