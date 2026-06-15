'use client';
import { useState, useEffect } from 'react';
import { fetchAPI, getFileUrl } from '@/lib/api';
import { FileText, Search, Download, ShoppingCart, CheckCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function NotesPage() {
    const [availableNotes, setAvailableNotes] = useState<any[]>([]);
    const [myPurchases, setMyPurchases] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [payingNoteId, setPayingNoteId] = useState<string | null>(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [availableRes, purchasesRes] = await Promise.all([
                fetchAPI('/notes/available'),
                fetchAPI('/notes/my-purchases')
            ]);
            setAvailableNotes(availableRes);
            setMyPurchases(purchasesRes);
        } catch (error) {
            toast.error('حدث خطأ أثناء جلب المذكرات');
        } finally {
            setLoading(false);
        }
    };

    const handleBuyNote = async (noteId: string) => {
        if (!confirm('هل تريد تأكيد شراء هذه المذكرة وخصم ثمنها من محفظتك؟')) return;
        setPayingNoteId(noteId);
        try {
            await fetchAPI('/wallet/pay-note', {
                method: 'POST',
                body: JSON.stringify({ noteId })
            });
            toast.success('تم الشراء بنجاح! يمكنك الآن تصفح المذكرة.');
            fetchData(); // Refresh to update button states
        } catch (error: any) {
            toast.error(error.message || 'حدث خطأ أثناء الشراء');
        } finally {
            setPayingNoteId(null);
        }
    };

    const isPurchased = (noteId: string) => {
        return myPurchases.some(p => p.id === noteId);
    };

    if (loading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="animate-spin text-teal-600" size={32} /></div>;
    }

    return (
        <div className="container mx-auto p-4 md:p-8 max-w-6xl" dir="rtl">
            <div className="flex justify-between items-center mb-8 border-b border-slate-200 pb-5">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-800">المذكرات وملفات PDF</h1>
                    <p className="text-slate-500 mt-1">تصفح وحمل المذكرات الدراسية المخصصة لصفك</p>
                </div>
                <div className="relative hidden md:block w-72">
                    <input type="text" placeholder="البحث في المذكرات..." className="w-full bg-white border border-slate-200 rounded-xl py-2.5 pr-10 pl-4 text-sm focus:outline-none focus:border-teal-500 transition-colors shadow-sm" />
                    <Search className="absolute right-3 top-3 text-slate-400" size={18} />
                </div>
            </div>
            
            {availableNotes.length === 0 ? (
                <div className="bg-white rounded-3xl p-12 text-center flex flex-col items-center justify-center border border-slate-100 shadow-sm mt-8 py-20">
                    <div className="w-24 h-24 bg-teal-50 rounded-full flex items-center justify-center text-teal-400 mb-5 shadow-inner">
                        <FileText size={42} strokeWidth={1.5} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-700 mb-3 tracking-snug">لا توجد مذكرات حالياً</h2>
                    <p className="text-slate-500 font-medium max-w-md">لم يقم المعلم برفع أو تخصيص أي مذكرات دراسية لصفك الدراسي حتى الآن.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {availableNotes.map(note => {
                        const bought = isPurchased(note.id);
                        const free = Number(note.price) === 0;
                        const canAccess = bought || free;

                        return (
                            <div key={note.id} className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col group">
                                <div className="h-44 bg-slate-50 flex items-center justify-center relative overflow-hidden">
                                    {note.coverUrl ? (
                                        <img src={note.coverUrl} alt={note.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                    ) : (
                                        <div className="w-full h-full bg-gradient-to-br from-teal-50 to-emerald-50 flex flex-col items-center justify-center">
                                            <FileText size={48} className="text-teal-200 mb-2" />
                                            <span className="text-teal-800 font-bold opacity-30">PDF BOOK</span>
                                        </div>
                                    )}
                                    <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-slate-700 text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm">
                                        {free ? 'مجاني' : `${note.price} ج.م`}
                                    </div>
                                    {bought && (
                                        <div className="absolute top-3 left-3 bg-green-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm flex items-center gap-1">
                                            <CheckCircle size={14} /> تم الشراء
                                        </div>
                                    )}
                                </div>
                                <div className="p-5 flex-1 flex flex-col">
                                    <h3 className="font-bold text-lg text-slate-800 line-clamp-2 mb-2">{note.title}</h3>
                                    <p className="text-sm text-slate-500 line-clamp-2 mb-6 flex-1">
                                        {note.description || 'لا يوجد وصف للمذكرة'}
                                    </p>
                                    
                                    <div className="mt-auto">
                                        {canAccess ? (
                                            <a 
                                                href={getFileUrl(note.pdfUrl)} 
                                                target="_blank" 
                                                className="w-full flex items-center justify-center gap-2 bg-teal-50 text-teal-700 hover:bg-teal-100 font-bold py-3 rounded-xl transition-colors"
                                            >
                                                <Download size={18} />
                                                تصفح وتحميل المذكرة
                                            </a>
                                        ) : (
                                            <button 
                                                onClick={() => handleBuyNote(note.id)}
                                                disabled={payingNoteId === note.id}
                                                className="w-full flex items-center justify-center gap-2 bg-slate-900 text-white hover:bg-slate-800 font-bold py-3 rounded-xl transition-colors disabled:opacity-70"
                                            >
                                                {payingNoteId === note.id ? (
                                                    <Loader2 size={18} className="animate-spin" />
                                                ) : (
                                                    <ShoppingCart size={18} />
                                                )}
                                                {payingNoteId === note.id ? 'جاري الشراء...' : 'شراء المذكرة'}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
