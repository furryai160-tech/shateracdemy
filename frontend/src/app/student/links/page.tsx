'use client';
import { Link as LinkIcon, Facebook, Youtube, Share2, Send } from 'lucide-react';

export default function LinksPage() {
    return (
        <div className="container mx-auto p-4 md:p-8 max-w-5xl" dir="rtl">
            <div className="flex items-center gap-3 mb-8 border-b border-slate-200 pb-5">
                <div className="bg-teal-50 p-3 rounded-full text-teal-600">
                    <LinkIcon size={28} />
                </div>
                <h1 className="text-2xl font-extrabold text-slate-800">روابطنا وعناوين المنصة الرسمية</h1>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <a href="#" target="_blank" rel="noreferrer" className="bg-white rounded-3xl p-8 border border-slate-100 hover:border-blue-500 hover:shadow-lg hover:shadow-blue-500/10 transition-all group flex flex-col items-center text-center">
                    <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-5 group-hover:-translate-y-2 group-hover:scale-110 transition-all shadow-inner">
                        <Facebook size={32} strokeWidth={1.5} />
                    </div>
                    <h3 className="font-bold text-slate-800 text-lg mb-2.5">فيسبوك (الجروب الرسمي)</h3>
                    <p className="text-slate-500 text-sm font-medium mb-6 leading-relaxed">انضم إلى أكبر تجمع لطلاب الشاطر أكاديمي، استفسر وتفاعل مع زملائك، وشارك إنجازاتك اليومية.</p>
                    <span className="text-blue-600 font-bold text-sm bg-blue-50 px-5 py-2.5 rounded-full w-full group-hover:bg-blue-600 group-hover:text-white transition-colors">اضغط للإنضمام الآن</span>
                </a>
                
                <a href="https://t.me/elshateracademy" target="_blank" rel="noreferrer" className="bg-white rounded-3xl p-8 border border-slate-100 hover:border-blue-400 hover:shadow-lg hover:shadow-blue-400/10 transition-all group flex flex-col items-center text-center">
                    <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-500 mb-5 group-hover:-translate-y-2 group-hover:scale-110 transition-all shadow-inner">
                        <Send size={32} className="ml-1" strokeWidth={1.5} />
                    </div>
                    <h3 className="font-bold text-slate-800 text-lg mb-2.5">قناة التليجرام</h3>
                    <p className="text-slate-500 text-sm font-medium mb-6 leading-relaxed">احصل على أحدث التنبيهات والأخبار، مواعيد البث المباشر الهامة، والمذكرات فور صدورها مباشرة على هاتفك.</p>
                    <span className="text-blue-500 font-bold text-sm bg-blue-50 px-5 py-2.5 rounded-full w-full group-hover:bg-blue-500 group-hover:text-white transition-colors">اضغط للاشتراك الآن</span>
                </a>
                
                <a href="#" target="_blank" rel="noreferrer" className="bg-white rounded-3xl p-8 border border-slate-100 hover:border-red-500 hover:shadow-lg hover:shadow-red-500/10 transition-all group flex flex-col items-center text-center">
                    <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center text-red-600 mb-5 group-hover:-translate-y-2 group-hover:scale-110 transition-all shadow-inner">
                        <Youtube size={32} strokeWidth={1.5} />
                    </div>
                    <h3 className="font-bold text-slate-800 text-lg mb-2.5">قناة اليوتيوب</h3>
                    <p className="text-slate-500 text-sm font-medium mb-6 leading-relaxed">شاهد أحدث الشروحات المجانية، مراجعات ليلة الامتحان الشاملة، وفيديوهات تحفيزية مميزة جداً للطلاب.</p>
                    <span className="text-red-600 font-bold text-sm bg-red-50 px-5 py-2.5 rounded-full w-full group-hover:bg-red-600 group-hover:text-white transition-colors">اشترك في القناة</span>
                </a>
                
                <a href="https://wa.me/201228495250" target="_blank" rel="noreferrer" className="bg-white rounded-3xl p-8 border border-slate-100 hover:border-green-500 hover:shadow-lg hover:shadow-green-500/10 transition-all group flex flex-col items-center text-center">
                    <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center text-green-600 mb-5 group-hover:-translate-y-2 group-hover:scale-110 transition-all shadow-inner">
                        <Share2 size={32} strokeWidth={1.5} />
                    </div>
                    <h3 className="font-bold text-slate-800 text-lg mb-2.5">التواصل عبر واتساب</h3>
                    <p className="text-slate-500 text-sm font-medium mb-6 leading-relaxed">للدعم الفني والاستفسارات العاجلة بخصوص المحفظة أو التقنية، فريقنا متواجد للرد عليك بشكل مباشر لتلقي المساعدة.</p>
                    <span className="text-green-600 font-bold text-sm bg-green-50 px-5 py-2.5 rounded-full w-full group-hover:bg-green-600 group-hover:text-white transition-colors">تواصل معنا الآن</span>
                </a>
            </div>
        </div>
    );
}
