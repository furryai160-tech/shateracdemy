'use client';
import { Info, Sparkles, Target, BookOpen } from 'lucide-react';

export default function AboutPage() {
    return (
        <div className="container mx-auto p-4 md:p-8 max-w-5xl" dir="rtl">
            <div className="flex items-center gap-3 mb-8 border-b border-slate-200 pb-5">
                <div className="bg-teal-50 p-3 rounded-full text-teal-600">
                    <Info size={28} />
                </div>
                <h1 className="text-2xl font-extrabold text-slate-800">عن منصة الشاطر أكاديمي</h1>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <div className="bg-white rounded-[2rem] p-10 border border-slate-100 shadow-sm flex flex-col justify-center">
                    <h2 className="text-3xl font-extrabold text-slate-800 mb-4 leading-tight">بوابتك للتميز والنجاح <span className="text-teal-600">الدراسي</span></h2>
                    <p className="text-slate-600 leading-loose font-medium text-sm">
                        منصة تعليمية متطورة تسعى لتقديم تجربة دراسية غير مسبوقة تدمج التكنولوجيا الحديثة مع المحتوى التفاعلي الهادف، لتتيح لطلابنا التفوق والإنجاز بمنتهى السهولة والمرونة من أي مكان.
                    </p>
                </div>
                <div className="bg-teal-900 rounded-[2rem] p-10 shadow-lg text-white relative overflow-hidden flex flex-col items-center text-center justify-center min-h-[300px]">
                    <Sparkles className="text-teal-400/30 w-32 h-32 absolute -top-10 -right-10" />
                    <BookOpen size={48} className="mb-4 text-teal-300" strokeWidth={1.5} />
                    <div className="text-4xl font-extrabold mb-2">10K+</div>
                    <p className="text-teal-100 font-bold">طالب متميز يعتمد علينا</p>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                    { title: "التفاعلية المطلقة", desc: "ندمج المحاضرات باختبارات فورية لضمان فهمك المباشر." },
                    { title: "الأمان والثبات", desc: "بنية تحتية قوية تحافظ على سرعة التصفح لآلاف الطلاب." },
                    { title: "المتابعة المستمرة", desc: "نظام شامل يرسل تقارير الأداء التفصيلية." }
                ].map((feature, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-3xl border border-slate-100 hover:shadow-md transition-shadow">
                        <div className="w-12 h-12 bg-slate-50 flex items-center justify-center rounded-xl text-teal-600 mb-4">
                            <Target size={24} />
                        </div>
                        <h3 className="font-bold text-slate-800 mb-2">{feature.title}</h3>
                        <p className="text-xs text-slate-500 leading-relaxed font-bold">{feature.desc}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
