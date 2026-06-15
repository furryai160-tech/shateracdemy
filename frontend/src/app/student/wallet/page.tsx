'use client';

import { useState, useEffect } from 'react';
import { Wallet, Upload, History, Loader2, CheckCircle, XCircle, PlayCircle, PlusCircle, X, Banknote, List, AlertCircle } from 'lucide-react';
import { fetchAPI } from '../../../lib/api';
import Script from 'next/script';

export default function StudentWalletPage() {
    const [balance, setBalance] = useState({ balance: 0, transactions: [] });
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [amount, setAmount] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [message, setMessage] = useState('');
    const [mounted, setMounted] = useState(false);
    const [vodafoneNumber, setVodafoneNumber] = useState('');
    const [teacherCode, setTeacherCode] = useState('');
    const [chargeMethod, setChargeMethod] = useState<'vodafone' | 'fawaterk' | 'fawry'>('vodafone');
    const [vodafoneSender, setVodafoneSender] = useState('');
    const [showFawaterkOverlay, setShowFawaterkOverlay] = useState(false);
    
    const [isRechargeModalOpen, setIsRechargeModalOpen] = useState(false);

    useEffect(() => {
        setMounted(true);
        loadWalletData();
    }, []);

    const loadWalletData = async () => {
        try {
            const data = await fetchAPI('/wallet/balance');
            const history = await fetchAPI('/wallet/transactions');
            setBalance({ balance: data.balance, transactions: history });
        } catch (error) {
            console.error("Failed to load wallet balance/history", error);
        }

        try {
            const numberData = await fetchAPI('/wallet/settings/vodafone/me');
            setVodafoneNumber(numberData?.number || '');
        } catch (error) {
            console.error("Failed to load vodafone settings", error);
        }

        setLoading(false);
    };

    const handleDeposit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (chargeMethod === 'fawaterk' || chargeMethod === 'fawry') {
            if (!amount) return;
            setUploading(true);
            try {
                const token = localStorage.getItem('token');
                const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
                const apiUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
                
                const res = await fetch(`${apiUrl}/wallet/fawaterk/pay`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ amount })
                });

                const data = await res.json();
                if (data.paymentUrl) {
                    // Redirect to Fawaterk payment page
                    window.location.href = data.paymentUrl;
                } else {
                    setMessage('فشل في إنشاء فاتورة الدفع. حاول مرة أخرى.');
                }
            } catch (error: any) {
                console.error('Fawaterk Error:', error);
                setMessage(`حدث خطأ: ${error?.message || 'Unknown error'}`);
            } finally {
                setUploading(false);
            }
            return;
        }

        if (chargeMethod === 'vodafone' && (!amount || !file)) return;

        setUploading(true);
        const formData = new FormData();
        formData.append('amount', amount);
        if (file) formData.append('proof', file);
        formData.append('method', chargeMethod);
        if (chargeMethod === 'vodafone' && vodafoneSender) formData.append('senderPhone', vodafoneSender);
        if (teacherCode) formData.append('tenantCode', teacherCode);

        try {
            const token = localStorage.getItem('token');
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
            const apiUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
            const response = await fetch(`${apiUrl}/wallet/deposit`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            if (response.ok) {
                setMessage('تم إرسال طلب الشحن بنجاح. سيتم مراجعة الطلب قريباً.');
                setAmount('');
                setFile(null);
                loadWalletData(); 
                setTimeout(() => {
                    setIsRechargeModalOpen(false);
                    setMessage('');
                }, 3000);
            } else {
                setMessage('فشل في إرسال الطلب. حاول مرة أخرى.');
            }
        } catch (error) {
            console.error(error);
            setMessage('حدث خطأ أثناء الرفع.');
        } finally {
            setUploading(false);
        }
    };

    if (!mounted) return null;
    if (loading) return <div className="p-12 flex justify-center h-full items-center"><Loader2 className="animate-spin text-teal-600 w-10 h-10" /></div>;

    return (
        <div className="container mx-auto p-4 md:p-8 max-w-6xl" dir="rtl">
            <Script src="https://app.fawaterk.com/fawaterkPlugin/fawaterkPlugin.min.js" strategy="lazyOnload" />
            <h1 className="text-xl font-bold mb-6 text-slate-800 hidden md:block border-b border-slate-200 pb-4">
                المحفظة الإلكترونية
            </h1>

            <div className="flex flex-col-reverse lg:flex-row gap-6 items-start">
                {/* Left Side: Transaction History */}
                <div className="flex-1 w-full bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-5 border-b border-slate-100 flex items-center gap-2">
                        <List size={22} className="text-slate-700" />
                        <h2 className="text-lg font-bold text-slate-800">سجل العمليات</h2>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-right text-slate-600">
                            <thead className="bg-slate-50/50 text-slate-500 font-medium">
                                <tr>
                                    <th className="px-6 py-4 border-b border-slate-100 whitespace-nowrap"># رقم العملية</th>
                                    <th className="px-6 py-4 border-b border-slate-100 min-w-[200px]">تفاصيل العملية</th>
                                    <th className="px-6 py-4 border-b border-slate-100 text-left whitespace-nowrap">المبلغ</th>
                                    <th className="px-6 py-4 border-b border-slate-100 text-left whitespace-nowrap">الوقت</th>
                                </tr>
                            </thead>
                            <tbody>
                                {balance.transactions.length > 0 ? balance.transactions.map((tx: any) => {
                                    const isDeposit = tx.type === 'DEPOSIT';
                                    const amountStr = Number(tx.amount).toFixed(2);
                                    
                                    return (
                                        <tr key={tx.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                                            <td className="px-6 py-4 font-mono text-xs text-slate-400">
                                                {tx.id.split('-')[0]}...
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    {isDeposit ? (
                                                        <PlusCircle size={18} className="text-green-500 shrink-0" strokeWidth={2} />
                                                    ) : (
                                                        <PlayCircle size={18} className="text-orange-500 shrink-0" strokeWidth={2} />
                                                    )}
                                                    <span className="font-bold text-slate-700 leading-snug">
                                                        {isDeposit ? 'عملية شحن رصيد المحفظة' : `عملية شراء دورة${tx.course ? `: ${tx.course.title}` : ''}`}
                                                    </span>
                                                    {tx.status === 'PENDING' && (
                                                        <span className="text-[10px] bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">قيد الانتظار</span>
                                                    )}
                                                    {tx.status === 'REJECTED' && (
                                                        <span className="text-[10px] bg-red-100 text-red-700 px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">مرفوض</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-left direction-ltr" dir="ltr">
                                                <span className={`font-bold inline-block px-3 py-1 rounded-md text-xs tracking-wider ${isDeposit ? 'bg-green-50 text-green-600' : 'text-slate-500 border border-slate-100'}`}>
                                                    {isDeposit ? '' : '- '}$ {amountStr}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-left text-[11px] text-slate-500 whitespace-nowrap leading-relaxed">
                                                {new Date(tx.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}
                                                <br />
                                                <span className="text-slate-400">{new Date(tx.createdAt).toLocaleDateString('en-GB')}</span>
                                            </td>
                                        </tr>
                                    );
                                }) : (
                                    <tr>
                                        <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                                            لا توجد أي عمليات سابقة في المحفظة.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Right Side: Wallet Card */}
                <div className="w-full lg:w-[22rem] shrink-0 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col items-center">
                    <div className="w-full p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
                        <h2 className="font-bold text-slate-700">المحفظة الإلكترونية</h2>
                        <Wallet size={18} className="text-slate-500" />
                    </div>
                    
                    <div className="p-8 w-full flex flex-col items-center text-center">
                        <p className="text-sm font-medium text-slate-500 mb-2">الرصيد الحالي</p>
                        <div className="flex items-end justify-center gap-2 mb-8">
                            <span className="text-4xl font-extrabold text-slate-800 tracking-tight">{Number(balance.balance).toFixed(2)}</span>
                            <span className="text-slate-600 font-bold mb-1 border-r-2 border-slate-200 pr-2">جنيه</span>
                        </div>

                        <button 
                            onClick={() => setIsRechargeModalOpen(true)}
                            className="w-full py-3.5 bg-[#0f766e] hover:bg-teal-800 text-white rounded-lg font-bold transition-all shadow-sm flex items-center justify-center gap-2 mb-4"
                        >
                            شحن المحفظة
                            <Banknote size={18} />
                        </button>

                        <p className="text-[11px] leading-relaxed text-slate-400 font-medium px-4">
                            يمكنك شحن رصيد محفظتك بوسائل الدفع التي ندعمها لتتمكن من استخدام محفظتك في الشراء داخل المنصة.
                        </p>
                    </div>
                </div>
            </div>

            {/* Deposit Modal */}
            {isRechargeModalOpen && (
                <div className="fixed inset-0 bg-slate-900/50 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col relative" dir="rtl">
                        <div className="p-5 bg-teal-700 text-white flex justify-between items-center">
                            <h3 className="font-bold text-lg flex items-center gap-2">
                                <PlusCircle size={20} />
                                شحن المحفظة
                            </h3>
                            <button onClick={() => setIsRechargeModalOpen(false)} className="text-white/70 hover:text-white transition-colors">
                                <X size={20} />
                            </button>
                        </div>
                        
                        <div className="p-6">
                            {message && (
                                <div className={`p-3 rounded-lg mb-6 text-sm flex items-center gap-2 ${message.includes('نجاح') ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
                                    {message.includes('نجاح') ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                                    {message}
                                </div>
                            )}

                            <div className="flex flex-wrap gap-2 mb-6">
                                <button type="button" onClick={() => setChargeMethod('vodafone')} className={`flex-1 min-w-[100px] py-2.5 rounded-lg font-bold text-[13px] border transition-colors ${chargeMethod === 'vodafone' ? 'bg-red-50 border-red-200 text-red-700' : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'}`}>فودافون كاش مباشر</button>
                                <button type="button" onClick={() => setChargeMethod('fawaterk')} className={`flex-1 min-w-[100px] py-2.5 rounded-lg font-bold text-[13px] border transition-colors ${chargeMethod === 'fawaterk' ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'}`}>بطاقة بنكية (فيزا/ميزة)</button>
                                <button type="button" onClick={() => setChargeMethod('fawry')} className={`flex-1 min-w-[100px] flex justify-center items-center gap-1.5 py-2.5 rounded-lg font-bold text-[13px] border transition-colors ${chargeMethod === 'fawry' ? 'bg-yellow-50 border-yellow-200 text-yellow-700' : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'}`}>
                                    ماكينات فوري (Fawry)
                                </button>
                            </div>

                            <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 mb-6 text-sm text-slate-600 leading-relaxed">
                                {chargeMethod === 'vodafone' 
                                    ? <p>حول المبلغ كاش على رقم <span className="font-bold text-red-700 mx-1">{vodafoneNumber || '...'}</span> ثم ارفع صورة شاشة (Screenshot) لعملية التحويل هنا.</p>
                                    : chargeMethod === 'fawaterk'
                                    ? <p>سيتم فتح نافذة الدفع الإلكتروني (فيزا، ماستركارد، ميزة، وغيرها) بأمان عبر بوابات فواتيرك.</p>
                                    : <p>سيتم توليد كود فوري عبر بوابة فواتيرك لدفع المبلغ عبر أي ماكينة فوري.</p>
                                }
                            </div>

                            <form onSubmit={handleDeposit} className="space-y-4">
                                    {chargeMethod === 'vodafone' && (
                                        <div>
                                            <label className="block text-[13px] font-bold text-slate-700 mb-1.5">رقم الموبايل المحول منه <span className="text-red-500">*</span></label>
                                            <input
                                                type="text"
                                                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 bg-white focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none transition-all text-sm"
                                                placeholder="رقم الفودافون كاش الخاص بك"
                                                value={vodafoneSender}
                                                onChange={(e) => setVodafoneSender(e.target.value)}
                                                required={chargeMethod === 'vodafone'}
                                            />
                                        </div>
                                    )}
                                    <div>
                                        <label className="block text-[13px] font-bold text-slate-700 mb-1.5">المبلغ المراد شحنه (ج.م) <span className="text-red-500">*</span></label>
                                        <input
                                            type="number"
                                            className="w-full px-4 py-2.5 rounded-lg border border-slate-200 bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-all text-sm font-sans"
                                            placeholder="مثال: 100"
                                            value={amount}
                                            onChange={(e) => setAmount(e.target.value)}
                                            required
                                        />
                                    </div>
                                    
                                    {chargeMethod === 'vodafone' && (
                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label className="block text-[13px] font-bold text-slate-700 mb-1.5">صورة الإيصال <span className="text-red-500">*</span></label>
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    className="w-full text-sm text-slate-500 file:mr-0 file:ml-2 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100 transition-colors border border-slate-200 p-1.5 rounded-lg bg-white"
                                                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                                                    required={chargeMethod === 'vodafone'}
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-[13px] font-bold text-slate-700 mb-1.5">كود المدرس <span className="text-slate-400 font-normal text-xs">(اختياري)</span></label>
                                                <input
                                                    type="text"
                                                    className="w-full px-4 py-2.5 rounded-lg border border-slate-200 bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-all text-[13px]"
                                                    placeholder="أدخل الكود"
                                                    value={teacherCode}
                                                    onChange={(e) => setTeacherCode(e.target.value)}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    <div className="pt-2">
                                        <button
                                            type="submit"
                                            disabled={uploading}
                                            className={`w-full py-3 text-white rounded-lg font-bold transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-70 ${chargeMethod === 'vodafone' ? 'bg-teal-600 hover:bg-teal-700' : chargeMethod === 'fawaterk' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-yellow-600 hover:bg-yellow-700'}`}
                                        >
                                            {uploading ? <Loader2 className="animate-spin w-5 h-5" /> : (chargeMethod === 'fawry' ? 'متابعة للدفع عبر فوري' : chargeMethod === 'fawaterk' ? 'متابعة للدفع بالبطاقة' : 'تأكيد وإرسال الإيصال')}
                                        </button>
                                    </div>
                                </form>
                            </div>
                    </div>
                </div>
            )}

            {/* ====== Fawaterk Full-Screen Overlay ====== */}
            {showFawaterkOverlay && (
                <div
                    style={{
                        position: 'fixed', inset: 0, zIndex: 9999,
                        backgroundColor: 'rgba(0,0,0,0.6)',
                        display: 'flex', flexDirection: 'column',
                        alignItems: 'center', justifyContent: 'center'
                    }}
                >
                    <div style={{
                        background: '#fff', borderRadius: 16, width: '100%',
                        maxWidth: 600, maxHeight: '92vh', overflowY: 'auto',
                        position: 'relative', padding: 0
                    }}>
                        <button
                            onClick={() => setShowFawaterkOverlay(false)}
                            style={{
                                position: 'absolute', top: 12, left: 12,
                                zIndex: 10000, background: '#f1f5f9',
                                border: 'none', borderRadius: 8,
                                padding: '6px 14px', cursor: 'pointer',
                                fontWeight: 'bold', fontSize: 14
                            }}
                        >
                            ✕ إغلاق
                        </button>
                        <div id="fawaterkDivId" style={{ minHeight: 400, width: '100%' }} />
                    </div>
                </div>
            )}
        </div>
    );
}
