'use client';
import { HelpCircle, MessageCircle, AlertCircle, ShieldAlert } from 'lucide-react';

export default function HelpPage() {
    return (
        <div className="container mx-auto p-4 md:p-8 max-w-4xl" dir="rtl">
            <div className="flex items-center gap-3 mb-8 border-b border-slate-200 pb-5">
                <div className="bg-teal-50 p-3 rounded-full text-teal-600">
                    <HelpCircle size={28} />
                </div>
                <h1 className="text-2xl font-extrabold text-slate-800">مركز المساعدة والدعم</h1>
            </div>
            
            <div className="bg-white rounded-[2rem] p-8 md:p-12 border border-slate-100 shadow-sm mb-8 text-center">
                <h2 className="text-2xl font-bold text-slate-800 mb-4">مرحباً! كيف يمكننا مساعدتك اليوم؟</h2>
                <p className="text-slate-600 mb-8 font-medium">إذا كنت تواجه أي مشكلة فنية أو لديك استفسار يخص محتوى الكورسات، فضلاً اختر أحد أقسام الدعم التالية ليتم تحويلك للمختص.</p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 hover:border-teal-200 cursor-pointer transition-colors group">
                        <MessageCircle size={36} strokeWidth={1.5} className="text-teal-600 mx-auto mb-4 group-hover:scale-110 transition-transform" />
                        <h3 className="font-bold text-slate-800 mb-1.5">دعم الفهم العلمي</h3>
                        <p className="text-xs text-slate-500 font-medium">للاستفسار عن مسألة أو ملخص</p>
                    </div>
                    <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 hover:border-orange-300 cursor-pointer transition-colors group">
                        <AlertCircle size={36} strokeWidth={1.5} className="text-orange-500 mx-auto mb-4 group-hover:scale-110 transition-transform" />
                        <h3 className="font-bold text-slate-800 mb-1.5">مشكلات فنية</h3>
                        <p className="text-xs text-slate-500 font-medium">خطأ تقني بالموقع أو بالحساب</p>
                    </div>
                    <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 hover:border-blue-300 cursor-pointer transition-colors group">
                        <ShieldAlert size={36} strokeWidth={1.5} className="text-blue-500 mx-auto mb-4 group-hover:scale-110 transition-transform" />
                        <h3 className="font-bold text-slate-800 mb-1.5">مشكلات المحفظة</h3>
                        <p className="text-xs text-slate-500 font-medium">تأخر الشحن أو خصم غير مبرر</p>
                    </div>
                </div>
            </div>
            
            <div className="bg-teal-900 rounded-[2rem] p-8 md:p-10 shadow-[0_10px_40px_-15px_rgba(20,184,166,0.3)] text-white flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4"></div>
                <div className="relative z-10 text-center md:text-right">
                    <h3 className="text-xl font-bold mb-2">الدعم الفني المباشر</h3>
                    <p className="text-teal-100 font-medium text-sm max-w-md">لدينا فريق جاهز للرد الفوري على كل استفساراتك عبر واتساب طوال أيام الأسبوع من الساعة 10 صباحاً وحتى 10 مساءً.</p>
                </div>
                <a href="https://wa.me/201228495250" target="_blank" rel="noopener noreferrer" className="relative z-10 bg-white text-teal-900 font-bold py-3.5 px-8 rounded-xl shrink-0 hover:bg-teal-50 transition-transform hover:scale-105 active:scale-95 shadow-sm inline-flex items-center justify-center">
                    محادثة الدعم (واتساب)
                </a>
            </div>
        </div>
    );
}
