'use client';
import { Database, Search, Filter } from 'lucide-react';

export default function QuestionBankPage() {
    return (
        <div className="container mx-auto p-4 md:p-8 max-w-6xl" dir="rtl">
            <div className="flex justify-between items-center mb-8 border-b border-slate-200 pb-5">
                <h1 className="text-2xl font-extrabold text-slate-800">بنك الأسئلة الشامل</h1>
                <div className="flex gap-2">
                    <button className="bg-white border border-slate-200 text-slate-600 px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-slate-50 transition-all shadow-sm">
                        <Filter size={16} />
                        تصفية
                    </button>
                    <div className="relative hidden md:block w-64">
                        <input type="text" placeholder="البحث في بنك الأسئلة..." className="w-full bg-white border border-slate-200 rounded-xl py-2.5 pr-10 pl-4 text-sm focus:outline-none focus:border-teal-500 transition-colors" />
                        <Search className="absolute right-3 top-3 text-slate-400" size={16} />
                    </div>
                </div>
            </div>
            
            <div className="bg-white rounded-3xl p-12 text-center flex flex-col items-center justify-center border border-slate-100 shadow-sm mt-8 py-20">
                <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-5 shadow-inner">
                    <Database size={42} strokeWidth={1.5} />
                </div>
                <h2 className="text-2xl font-bold text-slate-700 mb-3 tracking-snug">بنك الأسئلة غير مفعل حالياً</h2>
                <p className="text-slate-500 font-medium max-w-md leading-relaxed">لم يقم المعلم بفتح خاصية أو إدراج بيانات في بنك الأسئلة الشامل حتى الآن، ترقب إضافتها قريباً.</p>
            </div>
        </div>
    );
}
