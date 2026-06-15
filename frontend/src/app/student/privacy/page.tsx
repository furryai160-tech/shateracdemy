'use client';
import { Shield, CheckCircle } from 'lucide-react';

export default function PrivacyPage() {
    const policies = [
        "يتم حفظ كافة بيانات الطالب بصورة آمنة ولا يتم مشاركتها بأي شكل من الأشكال مع أطراف ثالثة خارجية.",
        "المنصة تلتزم بضوابط حماية المحتوى، ولا يُسمح بتسجيل أو تداول محتوى الدورات التعليمية بأي أداة خارجية.",
        "المعاملات المالية والشحنات البنكية (فودافون كاش) تتم عبر بروتوكولات آمنة وموثقة لضمان أفضل حماية للمحفظة الإلكترونية الخاصة بك.",
        "نحتفظ بحق تعليق الحسابات بشكل تلقائي في حالة اكتشاف أي محاولة للتلاعب بالأنظمة أو الدخول من عدد كبير وغير مألوف للأجهزة.",
        "المعلومات المتعلقة بالامتحانات وطرق الحل يتم تخزينها واستخدامها فقط بهدف التقييم، وتظهر نتائجها لولي الأمر كجزء من عملية المتابعة."
    ];

    return (
        <div className="container mx-auto p-4 md:p-8 max-w-4xl" dir="rtl">
            <div className="flex items-center gap-3 mb-8 border-b border-slate-200 pb-5">
                <div className="bg-teal-50 p-3 rounded-full text-teal-600">
                    <Shield size={28} />
                </div>
                <h1 className="text-2xl font-extrabold text-slate-800">سياسة الخصوصية والأمان</h1>
            </div>
            
            <div className="bg-white rounded-[2rem] p-8 md:p-12 border border-slate-100 shadow-sm">
                <h2 className="text-xl font-bold text-slate-800 mb-6">مرحباً بك في منصة الشاطر أكاديمي</h2>
                <p className="text-slate-600 leading-loose mb-8 font-medium">
                    نحن في منصة الشاطر أكاديمي نولي اهتماماً كبيراً لخصوصية مستخدمينا ولأمان المعلومات المتبادلة في رحلة التعليم. من خلال استخدامك للمنصة والإشتراك بها، فإنك توافق على البنود الأمنية والتنظيمية الموضحة أدناه والتي تم تطويرها لحمايتك.
                </p>

                <div className="space-y-4">
                    {policies.map((text, idx) => (
                        <div key={idx} className="flex gap-4 p-4 rounded-xl bg-slate-50/70 border border-slate-100/50 hover:bg-slate-50 transition-colors">
                            <CheckCircle size={20} className="text-teal-600 shrink-0 mt-0.5" />
                            <p className="text-slate-700 leading-relaxed font-bold text-sm">{text}</p>
                        </div>
                    ))}
                </div>
                
                <div className="mt-10 p-5 bg-teal-800 rounded-2xl text-white text-center shadow-lg shadow-teal-900/20">
                    <p className="font-bold text-sm">شكراً لثقتك بنا والتزامك، معاً نبني بيئة تعليمية أفضل!</p>
                </div>
            </div>
        </div>
    );
}
