import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ShieldCheck, Lock, Eye, Database, Heart, Key } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: "سياسة الخصوصية",
    description: "سياسة الخصوصية الخاصة بمنصة الشاطر أكاديمي - نوضح فيها كيفية جمع واستخدام وحماية بياناتك الشخصية.",
};

export default function PrivacyPage() {
    return (
        <div className="min-h-screen bg-slate-950 text-white font-sans selection:bg-indigo-500/30" style={{ fontFamily: "'Cairo', sans-serif" }} dir="rtl">
            <nav className="border-b border-white/5 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-3 group">
                        <Image
                            src="/logo.jpg"
                            alt="الشاطر أكاديمي"
                            width={40}
                            height={40}
                            className="rounded-xl shadow-lg shadow-indigo-500/20"
                        />
                        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                            المنصة التعليمية
                        </span>
                    </Link>
                    <Link href="/" className="text-slate-400 hover:text-white flex items-center gap-2 text-sm transition-colors font-medium hover:bg-white/5 px-4 py-2 rounded-lg">
                        العودة للرئيسية <ArrowRight size={16} />
                    </Link>
                </div>
            </nav>

            <main className="max-w-4xl mx-auto px-6 py-20 relative">
                {/* Background decors */}
                <div className="absolute top-0 right-[20%] w-[30%] h-[30%] bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none"></div>
                <div className="absolute bottom-0 left-[20%] w-[30%] h-[30%] bg-purple-600/10 rounded-full blur-[100px] pointer-events-none"></div>

                <div className="text-center mb-20 relative z-10">
                    <div className="inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-indigo-500/10 text-indigo-400 mb-8 border border-indigo-500/20 shadow-xl shadow-indigo-500/5 rotate-3 hover:rotate-0 transition-all">
                        <Lock size={48} />
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black mb-6 tracking-tight">سياسة الخصوصية</h1>
                    <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
                        نحن ملتزمون بحماية خصوصيتك وبياناتك الشخصية. توضح هذه الصفحة كيفية جمع بياناتك، واستخدامها، وحمايتها عند استخدام منصة الشاطر أكاديمي.
                    </p>
                </div>

                <div className="space-y-8 text-slate-300 leading-relaxed relative z-10">
                    {/* Section 1 */}
                    <section className="bg-slate-900/50 hover:bg-slate-900/80 transition-colors border border-white/5 hover:border-indigo-500/20 rounded-3xl p-8 md:p-10 backdrop-blur-sm shadow-xl shadow-black/20">
                        <div className="flex items-center gap-4 mb-8 text-indigo-400 pb-6 border-b border-white/5">
                            <div className="p-3 bg-indigo-500/10 rounded-xl">
                                <Database size={32} />
                            </div>
                            <h2 className="text-2xl md:text-3xl font-bold text-white">1. البيانات التي نقوم بجمعها</h2>
                        </div>
                        <div className="space-y-6 text-lg">
                            <p>
                                لتقديم أفضل تجربة تعليمية وضمان حماية حسابك، نقوم بجمع بعض المعلومات الأساسية عند التسجيل أو استخدام المنصة:
                            </p>
                            <ul className="list-none space-y-4 text-slate-400">
                                <li className="flex gap-3">
                                    <span className="text-indigo-500 mt-1">✓</span>
                                    <span><strong>البيانات الشخصية:</strong> مثل الاسم الكامل، رقم الهاتف (ورقم ولي الأمر إن وجد)، البريد الإلكتروني، وكلمة المرور المشفرة.</span>
                                </li>
                                <li className="flex gap-3">
                                    <span className="text-indigo-500 mt-1">✓</span>
                                    <span><strong>معلومات الأجهزة والاتصال:</strong> نجمع عناوين الـ IP، نوع الجهاز ونظام التشغيل، ومعرفات الأجهزة الفريدة لتأمين الحساب والحد من محاولات الاختراق أو المشاركة غير المصرح بها.</span>
                                </li>
                                <li className="flex gap-3">
                                    <span className="text-indigo-500 mt-1">✓</span>
                                    <span><strong>بيانات التفاعل الدراسي:</strong> مثل نسبة مشاهدة الفيديوهات، نتائج الاختبارات، وتواريخ الحضور والغياب.</span>
                                </li>
                            </ul>
                        </div>
                    </section>

                    {/* Section 2 */}
                    <section className="bg-slate-900/50 hover:bg-slate-900/80 transition-colors border border-white/5 hover:border-purple-500/20 rounded-3xl p-8 md:p-10 backdrop-blur-sm shadow-xl shadow-black/20">
                        <div className="flex items-center gap-4 mb-8 text-purple-400 pb-6 border-b border-white/5">
                            <div className="p-3 bg-purple-500/10 rounded-xl">
                                <Eye size={32} />
                            </div>
                            <h2 className="text-2xl md:text-3xl font-bold text-white">2. كيف نستخدم بياناتك؟</h2>
                        </div>
                        <div className="space-y-6 text-lg">
                            <p>
                                نستخدم المعلومات التي نجمعها لأغراض محددة تهدف إلى تشغيل المنصة وتطويرها:
                            </p>
                            <ul className="list-none space-y-4 text-slate-400">
                                <li className="flex gap-3">
                                    <span className="text-purple-500 mt-1">✦</span>
                                    <span>توفير وإدارة الحسابات التعليمية وعرض المحتوى المخصص لكل طالب.</span>
                                </li>
                                <li className="flex gap-3">
                                    <span className="text-purple-500 mt-1">✦</span>
                                    <span>متابعة مستوى الطالب الأكاديمي وإرسال تقارير الأداء للاختبارات الدورية والحضور.</span>
                                </li>
                                <li className="flex gap-3">
                                    <span className="text-purple-500 mt-1">✦</span>
                                    <span>التحقق من الهوية ومنع الاستخدام المتعدد للحساب الواحد من قبل أكثر من شخص، لحماية حقوق المعلمين ومحتواهم الفكري.</span>
                                </li>
                                <li className="flex gap-3">
                                    <span className="text-purple-500 mt-1">✦</span>
                                    <span>التواصل معك لإرسال تحديثات هامة بخصوص الكورسات المشترك بها أو لحل المشكلات التقنية.</span>
                                </li>
                            </ul>
                        </div>
                    </section>

                    {/* Section 3 */}
                    <section className="bg-slate-900/50 hover:bg-slate-900/80 transition-colors border border-white/5 hover:border-emerald-500/20 rounded-3xl p-8 md:p-10 backdrop-blur-sm shadow-xl shadow-black/20">
                        <div className="flex items-center gap-4 mb-8 text-emerald-400 pb-6 border-b border-white/5">
                            <div className="p-3 bg-emerald-500/10 rounded-xl">
                                <ShieldCheck size={32} />
                            </div>
                            <h2 className="text-2xl md:text-3xl font-bold text-white">3. حماية البيانات وأمن المحتوى</h2>
                        </div>
                        <div className="space-y-6 text-lg">
                            <p>
                                نلتزم بتطبيق معايير أمان صارمة ومتقدمة تقنياً لحماية بياناتك وحقوق الملكية الفكرية:
                            </p>
                            <ul className="list-none space-y-4 text-slate-400">
                                <li className="flex gap-3">
                                    <span className="text-emerald-500 mt-1">🔒</span>
                                    <span>تشفير كلمات المرور والبيانات الحساسة بالكامل قبل حفظها في قواعد البيانات الآمنة.</span>
                                </li>
                                <li className="flex gap-3">
                                    <span className="text-emerald-500 mt-1">👁️</span>
                                    <span>استخدام تقنية العلامة المائية الرقمية الديناميكية على شاشات الفيديو لردع وتتبع أي محاولات لتسريب المحتوى التعليمي.</span>
                                </li>
                                <li className="flex gap-3">
                                    <span className="text-emerald-500 mt-1">🚫</span>
                                    <span>إيقاف وتعليق الحسابات فوراً في حال رصد محاولات تسجيل الدخول المتزامن من مواقع جغرافية مختلفة لحين التحقق من هوية صاحب الحساب.</span>
                                </li>
                            </ul>
                        </div>
                    </section>

                    {/* Section 4 */}
                    <section className="bg-slate-900/50 hover:bg-slate-900/80 transition-colors border border-white/5 hover:border-amber-500/20 rounded-3xl p-8 md:p-10 backdrop-blur-sm shadow-xl shadow-black/20">
                        <div className="flex items-center gap-4 mb-8 text-amber-400 pb-6 border-b border-white/5">
                            <div className="p-3 bg-amber-500/10 rounded-xl">
                                <Key size={32} />
                            </div>
                            <h2 className="text-2xl md:text-3xl font-bold text-white">4. مشاركة البيانات مع أطراف ثالثة</h2>
                        </div>
                        <div className="space-y-6 text-lg">
                            <p>
                                نحن لا نبيع، أو نؤجر، أو نشارك بياناتك الشخصية مع شركات تجارية أخرى لأهداف تسويقية. يتم مشاركة البيانات فقط مع:
                            </p>
                            <ul className="list-none space-y-4 text-slate-400">
                                <li className="flex gap-3">
                                    <span className="text-amber-500 mt-1">▪</span>
                                    <span>بوابات الدفع الإلكتروني المعتمدة والآمنة لإتمام عمليات الدفع للاشتراكات والكورسات.</span>
                                </li>
                                <li className="flex gap-3">
                                    <span className="text-amber-500 mt-1">▪</span>
                                    <span>شركات الاستضافة وبث الفيديو وموفري الرسائل النصية الموثوقين لضمان تقديم الخدمة بأعلى جودة ممكنة.</span>
                                </li>
                                <li className="flex gap-3">
                                    <span className="text-amber-500 mt-1">▪</span>
                                    <span>السلطات القانونية المختصة فقط في حال استدعى الأمر ذلك قانونياً أو عند حدوث انتهاك صارخ لشروط الاستخدام والملكية الفكرية.</span>
                                </li>
                            </ul>
                        </div>
                    </section>
                </div>
            </main>

            <footer className="border-t border-white/5 py-10 mt-20 text-center text-slate-500 bg-slate-950 flex flex-col items-center gap-4">
                <div>
                    <p className="font-bold text-slate-400 text-lg mb-2">أمانك وخصوصيتك هما أولويتنا</p>
                    <p>جميع الحقوق محفوظة للمعلمين وأكاديميات المنصة &copy; {new Date().getFullYear()}</p>
                </div>
                <div className="flex items-center gap-3 mt-2 text-sm bg-slate-900 border border-white/5 px-6 py-3 rounded-full hover:border-indigo-500/30 transition-all">
                    <span className="text-slate-400 flex items-center gap-1.5">
                        تم التطوير بكل <span className="text-red-500 text-lg animate-pulse">❤</span> بواسطة
                    </span>
                    <div className="flex items-center gap-2 group cursor-default" itemScope itemType="https://schema.org/Person">
                        <meta itemProp="name" content="ياسين صبري العوامي - Yasseen Sabry Elawamy" />
                        <img src="/yassin-developer.png" alt="ياسين صبري العوامي Yasseen Sabry Elawamy" className="w-6 h-6 rounded-full object-cover border-2 border-indigo-500/50 group-hover:border-indigo-400 transition-all" itemProp="image" />
                        <span className="font-bold text-indigo-400 group-hover:text-indigo-300 transition-colors">Yasseen Sabry</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
