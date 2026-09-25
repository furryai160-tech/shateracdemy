'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function StudentCourseRedirectPage() {
    const params = useParams();
    const router = useRouter();

    useEffect(() => {
        if (params?.id) {
            router.replace(`/courses/${params.id}`);
        } else {
            router.replace('/courses');
        }
    }, [params, router]);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#010907] text-white gap-4" dir="rtl">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
                <Loader2 className="w-7 h-7 animate-spin text-amber-500" />
            </div>
            <p className="text-sm font-medium text-slate-300">جاري نقلك لصفحة الكورس...</p>
        </div>
    );
}
