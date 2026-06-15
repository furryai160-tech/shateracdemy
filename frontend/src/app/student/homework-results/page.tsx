'use client';
import { ClipboardCheck } from 'lucide-react';

export default function HomeworkResultsPage() {
    return (
        <div className="container mx-auto p-4 md:p-8 max-w-6xl" dir="rtl">
            <div className="flex justify-between items-center mb-8 border-b border-slate-200 pb-5">
                <h1 className="text-2xl font-extrabold text-slate-800">نتائج الواجبات</h1>
            </div>
            
            <div className="bg-white rounded-3xl p-12 text-center flex flex-col items-center justify-center border border-slate-100 shadow-sm mt-8 py-20">
                <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-5 shadow-inner">
                    <ClipboardCheck size={42} strokeWidth={1.5} />
                </div>
                <h2 className="text-2xl font-bold text-slate-700 mb-3 tracking-snug">لا توجد واجبات محلولة</h2>
                <p className="text-slate-500 font-medium max-w-md leading-relaxed">لم تقم بتسليم أو حل أي واجبات مرفوعة حديثاً. ستظهر إحصائياتك وتقييماتك بمجرد إتمام أول واجب لك.</p>
            </div>
        </div>
    );
}
