'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Star, Loader2, BookOpen, PlayCircle, PlusCircle } from 'lucide-react';
import { fetchAPI } from '../../../lib/api';
import { useWorkspace } from '../../../lib/workspace-context';

export default function AvailableCoursesPage() {
    const { activeTenant } = useWorkspace();
    const [courses, setCourses] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            setLoading(true);
            try {
                let coursesData = [];
                if (activeTenant?.id) {
                    coursesData = await fetchAPI(`/courses?tenantId=${activeTenant.id}`);
                } else {
                    coursesData = await fetchAPI('/courses');
                }
                setCourses(Array.isArray(coursesData) ? coursesData : []);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [activeTenant?.id]);

    if (loading) return <div className="p-12 flex justify-center items-center h-full"><Loader2 className="animate-spin text-teal-600 w-10 h-10" /></div>;

    return (
        <div className="container mx-auto p-4 md:p-8 max-w-[1600px]" dir="rtl">
            <div className="flex justify-between items-center mb-8 border-b border-slate-200 pb-5">
                <h1 className="text-2xl font-extrabold text-slate-800">الدورات التعليمية المتاحة</h1>
            </div>
            
            {courses.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {courses.map((course: any) => (
                        <Link href={`/student/dashboard?action=auto_handle&courseId=${course.id}`} key={course.id}>
                            <div className="bg-white rounded-[1.25rem] overflow-hidden border border-slate-100 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_30px_-10px_rgba(0,0,0,0.1)] hover:-translate-y-1 transition-all duration-300 flex flex-col group h-full relative cursor-pointer">
                                <div className="relative aspect-[16/10] overflow-hidden bg-slate-50">
                                    <img src={course.thumbnail || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80"} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                                    <div className="absolute inset-0 bg-teal-900/40 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                        <PlusCircle className="text-white w-14 h-14 drop-shadow-md mb-2" strokeWidth={1.5} />
                                        <span className="text-white font-bold shadow-sm">اشترك الآن</span>
                                    </div>
                                </div>
                                <div className="p-5 flex-1 flex flex-col">
                                    <div className="flex justify-between items-center mb-3 text-[11px] font-bold">
                                        <div className="flex items-center gap-1.5 direction-ltr" dir="ltr">
                                            <span className="text-teal-700 font-extrabold text-[13px]">{course.price > 0 ? `${course.price}.00 جنيه` : 'مجاني'}</span>
                                            <span className="bg-orange-50 text-orange-600 px-2 py-0.5 rounded flex items-center gap-1"><Star size={10} fill="currentColor" /> مميزة</span>
                                        </div>
                                        <span className="text-slate-500">
                                            {course.gradeLevel === 'BAC_1' ? 'أولى بكالوريا' :
                                             course.gradeLevel === 'BAC_2' ? 'تانية بكالوريا' :
                                             course.gradeLevel === 'BAC_3' ? 'تالتة بكالوريا' :
                                             course.gradeLevel === 'SECONDARY_3' ? '3 ثانوي 2026' : (course.gradeLevel || 'عام')}
                                        </span>
                                    </div>
                                    <h3 className="font-bold text-slate-800 leading-normal line-clamp-2 md:text-base group-hover:text-teal-700 transition-colors">
                                        {course.title}
                                    </h3>
                                    <div className="mt-auto border-t border-slate-50 pt-3 mt-4 flex items-center justify-between text-slate-400 text-[11px] font-medium">
                                        <div className="flex items-center gap-1.5">
                                            <PlayCircle size={14} className="text-slate-300" />
                                            <span>{(course.lessons || []).length} محاضرة</span>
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
                    <h2 className="text-2xl font-bold text-slate-700 mb-3">لا توجد دورات متاحة</h2>
                    <p className="text-slate-500 mb-8 font-medium">المعلم الخاص بك لم يقم بنشر أي دورات تعليمية على المنصة بعد.</p>
                </div>
            )}
        </div>
    );
}
