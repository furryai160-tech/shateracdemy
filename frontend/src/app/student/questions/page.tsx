'use client';
import { MessageCircleQuestion, Plus } from 'lucide-react';

export default function QuestionsPage() {
    return (
        <div className="container mx-auto p-4 md:p-8 max-w-6xl" dir="rtl">
            <div className="flex justify-between items-center mb-8 border-b border-slate-200 pb-5">
                <h1 className="text-2xl font-extrabold text-slate-800">أسئلتي والاستفسارات</h1>
                <button className="bg-teal-700 hover:bg-teal-800 text-white px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all shadow-sm">
                    <Plus size={18} />
                    طرح سؤال جديد
                </button>
            </div>
            
            <div className="bg-white rounded-3xl p-12 text-center flex flex-col items-center justify-center border border-slate-100 shadow-sm mt-8 py-20">
                <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-5 shadow-inner">
                    <MessageCircleQuestion size={42} strokeWidth={1.5} />
                </div>
                <h2 className="text-2xl font-bold text-slate-700 mb-3 tracking-snug">ليس لديك أي أسئلة سابقة</h2>
                <p className="text-slate-500 font-medium max-w-md leading-relaxed">يمكنك البدء بطرح الأسئلة داخل المحاضرات التعليمية، وسوف تظهر المواضيع وإجابات المعلمين لك هنا بشكل منظم.</p>
            </div>
        </div>
    );
}
