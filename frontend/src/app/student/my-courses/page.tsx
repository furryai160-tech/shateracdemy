'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { PlayCircle, Loader2, BookOpen } from 'lucide-react';
import { fetchAPI } from '../../../lib/api';
import { useWorkspace } from '../../../lib/workspace-context';

export default function MyCoursesPage() {
    const { activeTenant } = useWorkspace();
    const [enrollments, setEnrollments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        fetchAPI('/enrollments/my').then(data => {
            const list = Array.isArray(data) ? data : [];
            const filtered = list.filter((e: any) => {
                if (!activeTenant?.id) return true;
                const cTenantId = e.course?.tenantId || e.course?.tenant?.id;
                return cTenantId === activeTenant.id;
            });
            setEnrollments(filtered);
            setLoading(false);
        }).catch(err => {
            console.error(err);
            setLoading(false);
        });
    }, [activeTenant?.id]);

    if (loading) return <div className="p-12 flex justify-center items-center h-full"><Loader2 className="animate-spin text-teal-600 w-10 h-10" /></div>;

    return (
        <div className="container mx-auto p-4 md:p-8 max-w-[1600px]" dir="rtl">
            <div className="flex justify-between items-center mb-8 border-b border-slate-200 pb-5">
                <h1 className="text-2xl font-extrabold text-slate-800">دوراتي التعليمية</h1>
            </div>
            
            {enrollments.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {enrollments.map((enrollment: any) => (
                        <Link href={`/learn/course/${enrollment.course.id}`} key={enrollment.course.id}>
                            <div className="bg-white rounded-[1.25rem] overflow-hidden border border-slate-100 hover:shadow-[0_8px_30px_-10px_rgba(0,0,0,0.1)] transition-all duration-300 group flex flex-col h-full relative cursor-pointer shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)]">
                                <div className="relative aspect-[16/10] overflow-hidden bg-slate-50">
                                     <img src={enrollment.course.thumbnail || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80"} alt={enrollment.course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                        <PlayCircle className="text-white w-14 h-14 drop-shadow-md" strokeWidth={1.5} />
                                    </div>
                                </div>
                                <div className="p-5 flex-1 flex flex-col">
                                    <h3 className="font-bold text-slate-800 mb-2 line-clamp-2 leading-snug group-hover:text-teal-700 transition-colors">
                                        {enrollment.course.title}
                                    </h3>
                                    <div className="mt-auto pt-4">
                                        <div className="flex justify-between text-[11px] font-bold text-slate-500 mb-2">
                                            <span>{enrollment.progress || 0}% مكتمل</span>
                                        </div>
                                        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                            <div className="h-full bg-teal-500 rounded-full transition-all duration-500" style={{ width: `${enrollment.progress || 0}%` }}></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            ) : (
                <div className="bg-white rounded-3xl p-12 text-center flex flex-col items-center justify-center border border-slate-100 shadow-sm mt-8 py-20">
                    <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-5">
                        <BookOpen size={48} strokeWidth={1.5} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-700 mb-3">لا توجد دورات مسجلة</h2>
                    <p className="text-slate-500 mb-8 font-medium">تبدو أنك لم تقم بالتسجيل في أي دورة تعليمية حتى الآن.</p>
                    <Link href="/student/available-courses" className="bg-teal-700 text-white font-bold py-3.5 px-8 rounded-xl hover:bg-teal-800 transition-colors shadow-sm">
                        اكتشف الدورات التعليمية
                    </Link>
                </div>
            )}
        </div>
    );
}
