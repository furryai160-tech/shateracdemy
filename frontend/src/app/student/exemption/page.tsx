'use client';
import { useState } from 'react';
import { HeartHandshake, UploadCloud, FileText, CheckCircle2, Loader2, Info } from 'lucide-react';

export default function ExemptionPage() {
    const [reason, setReason] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        // Simulate an API call to upload the data and the file
        setTimeout(() => {
            setIsSubmitting(false);
            setIsSubmitted(true);
            setReason('');
            setFile(null);
        }, 1500);
    };

    return (
        <div className="container mx-auto p-4 md:p-8 max-w-4xl" dir="rtl">
            <div className="flex items-center gap-3 mb-8 border-b border-slate-200 pb-5">
                <div className="bg-teal-50 p-3 rounded-full text-teal-600">
                    <HeartHandshake size={28} />
                </div>
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-800">طلب إعفاء أو تخفيض</h1>
                    <p className="text-slate-500 text-sm mt-1 font-medium">نحن هنا لدعمك دائماً لمواصلة تعليمك دون عوائق</p>
                </div>
            </div>

            {isSubmitted ? (
                <div className="bg-white rounded-[2rem] p-12 text-center border border-slate-100 shadow-sm flex flex-col items-center justify-center py-20 mt-8">
                    <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center text-green-500 mb-6 shadow-inner">
                        <CheckCircle2 size={48} strokeWidth={1.5} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-700 mb-3 tracking-snug">تم إرسال طلبك بنجاح</h2>
                    <p className="text-slate-500 font-medium max-w-md leading-relaxed mb-6">لقد استلمنا طلبك للإعفاء والمستندات المرفقة، سيتم مراجعة طلبك من الإدارة والرد عليك في أقرب وقت ليتسنى لك متابعة تعليمك مجاناً.</p>
                    <button onClick={() => setIsSubmitted(false)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-8 rounded-xl transition-colors">
                        إرسال طلب آخر
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-5 gap-8 items-start">
                    <div className="md:col-span-3 bg-white rounded-[2rem] p-8 border border-slate-100 shadow-sm">
                        <form onSubmit={handleSubmit}>
                            <div className="mb-6">
                                <label className="block text-slate-700 font-bold mb-3">سبب طلب الإعفاء أو التخفيض <span className="text-red-500">*</span></label>
                                <textarea
                                    value={reason}
                                    onChange={(e) => setReason(e.target.value)}
                                    placeholder="اكتب هنا شرحاً مبسطاً للحالة (مثال: عدم الاستطاعة المادية، أو وفاة الوالد/الوالدة، وغيرها...)"
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 min-h-[140px] focus:outline-none focus:border-teal-500 focus:bg-white transition-colors resize-none"
                                    required
                                />
                            </div>

                            <div className="mb-8">
                                <label className="block text-slate-700 font-bold mb-3">إرفاق مستندات الإثبات <span className="text-slate-400 text-sm font-normal">(مثل شهادة الوفاة لمن فقد أحد والديه أو ما يثبت الحالة)</span></label>
                                <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center hover:bg-slate-50 transition-colors relative">
                                    <input
                                        type="file"
                                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                        accept="image/jpeg,image/png,application/pdf"
                                    />
                                    {file ? (
                                        <div className="flex flex-col items-center">
                                            <div className="w-12 h-12 bg-teal-50 text-teal-600 rounded-full flex items-center justify-center mb-3">
                                                <FileText size={24} />
                                            </div>
                                            <p className="font-bold text-teal-700">{file.name}</p>
                                            <p className="text-xs text-slate-400 mt-1">اضغط للتغيير</p>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center">
                                            <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mb-4">
                                                <UploadCloud size={32} />
                                            </div>
                                            <p className="text-slate-600 font-bold mb-1">اضغط هنا أو أسحب الملف</p>
                                            <p className="text-xs text-slate-400">صيغ مدعومة: JPG, PNG, PDF (أقصى حجم 5MB)</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting || !reason}
                                className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-colors shadow-sm flex items-center justify-center gap-2"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 size={20} className="animate-spin" />
                                        جاري الإرسال...
                                    </>
                                ) : (
                                    'إرسال طلب الإعفاء'
                                )}
                            </button>
                        </form>
                    </div>

                    <div className="md:col-span-2 space-y-6">
                        <div className="bg-teal-900 rounded-[2rem] p-8 text-white relative overflow-hidden shadow-lg">
                            <div className="absolute top-0 left-0 w-32 h-32 bg-white opacity-5 rounded-full blur-2xl -translate-y-1/2 -translate-x-1/2"></div>
                            <div className="flex items-start gap-3 relative z-10">
                                <Info size={24} className="text-teal-300 shrink-0 mt-0.5" />
                                <div>
                                    <h3 className="font-bold text-lg mb-2">تعليمات هامة</h3>
                                    <ul className="space-y-2 text-teal-100 text-[13px] font-medium leading-relaxed list-disc list-inside marker:text-teal-500">
                                        <li>يجب إرفاق ما يثبت الحالة (كشهادة وفاة) لسرعة فحص الطلب والموافقة الفورية عليه.</li>
                                        <li>يتم التعامل مع جميع المرفقات بسرية تامة ولا تظهر إلا للمدير المختص.</li>
                                        <li>يهدف هذا النظام لمساعدة من لا يستطيع الدفع حقاً.</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
