'use client';

import { useState, useEffect } from 'react';
import { Loader2, CheckCircle, XCircle, Eye, FileText, Wallet } from 'lucide-react';
import { fetchAPI } from '../../../lib/api';

export default function TeacherWalletRequests() {
    const [requests, setRequests] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState<string | null>(null);
    const [vodafoneNumber, setVodafoneNumber] = useState('');
    const [teacherCode, setTeacherCode] = useState('');
    const [savingNumber, setSavingNumber] = useState(false);
    const [filter, setFilter] = useState('ALL'); // ALL, PENDING, APPROVED, REJECTED
    const [isSuperAdmin, setIsSuperAdmin] = useState(false);
    const [mounted, setMounted] = useState(false);

    const filteredRequests = requests.filter(req => {
        if (filter === 'ALL') return true;
        return req.status === filter;
    });

    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setMounted(true);
        // Read role from localStorage to decide which columns to show
        try {
            const raw = localStorage.getItem('user');
            if (raw) {
                const u = JSON.parse(raw);
                setIsSuperAdmin(u?.role === 'SUPER_ADMIN');
            }
        } catch (_) { }
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        setError(null);
        try {
            // Load requests independent of settings to prevent total failure
            try {
                const requestsData = await fetchAPI('/wallet/requests');
                console.log('Requests loaded:', requestsData); // Debug log
                setRequests(requestsData || []);
            } catch (e: any) {
                console.error("Failed to load requests", e);
                setError(e.message || 'Failed to load requests');
            }

            try {
                const numberData = await fetchAPI('/wallet/settings/vodafone/me');
                setVodafoneNumber(numberData.number || '');
                setTeacherCode(numberData.code || '');
            } catch (e) {
                console.error("Failed to load vodafone settings", e);
            }
        } catch (error) {
            console.error("Failed to load data", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveNumber = async () => {
        setSavingNumber(true);
        try {
            await fetchAPI('/wallet/settings/vodafone', {
                method: 'POST',
                body: JSON.stringify({ number: vodafoneNumber })
            });
            alert('تم حفظ الرقم بنجاح');
        } catch (error) {
            console.error("Failed to save number", error);
            alert('فشل حفظ الرقم');
        } finally {
            setSavingNumber(false);
        }
    };

    const handleAction = async (id: string, action: 'approve' | 'reject') => {
        if (!confirm(action === 'approve' ? 'هل أنت متأكد من قبول هذا الطلب؟' : 'هل أنت متأكد من رفض هذا الطلب؟')) return;

        setProcessing(id);
        try {
            await fetchAPI(`/wallet/${action}/${id}`, {
                method: 'PATCH',
                body: JSON.stringify(action === 'reject' ? { reason: 'رفض من قبل المدرس' } : {})
            });
            // Update status in list instead of removing (so history remains visible)
            setRequests(requests.map(r =>
                r.id === id
                    ? { ...r, status: action === 'approve' ? 'APPROVED' : 'REJECTED' }
                    : r
            ));
        } catch (error) {
            console.error(error);
            alert('حدث خطأ أثناء تنفيذ العملية');
        } finally {
            setProcessing(null);
        }
    };

    if (loading || !mounted) return (
        <div className="flex items-center justify-center h-[60vh]">
            <Loader2 className="w-10 h-10 animate-spin text-teal-600" />
        </div>
    );

    if (error) return (
        <div className="p-6 max-w-6xl mx-auto" dir="rtl">
            <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-2 border border-red-100 font-bold">
                <XCircle size={20} />
                <span>فشل في تحميل البيانات: {error}</span>
                <button onClick={loadData} className="mr-auto underline font-medium text-red-700">إعادة المحاولة</button>
            </div>
        </div>
    );

    return (
        <div className="container mx-auto p-4 md:p-8 max-w-[1600px] font-sans" dir="rtl">
            <div className="flex flex-col mb-8 mt-2">
                <h2 className="text-[22px] font-extrabold text-slate-800 mb-1 border-r-4 border-teal-600 pr-3">
                    المحفظة والطلبات
                </h2>
                <p className="text-slate-500 text-sm font-medium pr-4 mt-2">
                    إدارة إعدادات الدفع ومراجعة طلبات شحن الرصيد لطلابك
                </p>
            </div>

            {/* Vodafone Cash Number Settings */}
            <div className="bg-white rounded-[1.25rem] p-6 border border-slate-200 shadow-sm mb-8">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-lg bg-teal-50 flex items-center justify-center text-teal-600">
                        <Wallet size={20} />
                    </div>
                    <div>
                        <h3 className="font-bold text-lg text-slate-800">إعدادات الدفع</h3>
                        <p className="text-sm font-medium text-slate-500">طرق الدفع المتاحة للطلاب</p>
                    </div>
                </div>

                {teacherCode && (
                    <div className="mb-6 p-5 bg-teal-50 border border-teal-100 rounded-xl">
                        <h4 className="font-bold text-teal-800 mb-1 flex items-center gap-2">
                            كود الانستراكتور الخاص بك
                        </h4>
                        <p className="text-sm text-teal-700 font-medium">
                            <span className="block text-xl font-black text-teal-900 mt-2 mb-2 bg-white/50 w-fit px-4 py-1 rounded-lg border border-teal-200">{teacherCode}</span>
                            أعطِ هذا الكود للطلاب ليدخلوه عند الاستعلام وتأكيد الشحن لضمان وصول الطلب إليك مباشرةً.
                        </p>
                    </div>
                )}

                <h4 className="font-bold text-slate-700 mb-3 ml-2">رقم فودافون كاش للاستقبال</h4>
                <div className="flex flex-col md:flex-row gap-4 max-w-xl">
                    <input
                        type="text"
                        value={vodafoneNumber}
                        onChange={(e) => setVodafoneNumber(e.target.value)}
                        placeholder="أدخل رقم فودافون كاش الخاص بك"
                        className="flex-1 px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 font-medium text-slate-800 outline-none transition-all bg-slate-50 focus:bg-white"
                        dir="ltr"
                    />
                    <button
                        onClick={handleSaveNumber}
                        disabled={savingNumber}
                        className="px-8 py-3 bg-teal-600 text-white rounded-xl font-bold hover:bg-teal-700 disabled:opacity-50 transition-colors shrink-0 shadow-md flex items-center gap-2"
                    >
                        {savingNumber ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle size={18} />}
                        {savingNumber ? 'جاري الحفظ...' : 'حفظ التعديلات'}
                    </button>
                </div>
                <p className="text-sm text-slate-500 mt-3 font-medium">سيظهر هذا الرقم للطلاب كوسيلة الدفع المعتمدة لشحن المحفظة.</p>
            </div>

            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                <h3 className="text-[18px] font-bold text-slate-800 flex items-center gap-2 border-r-4 border-slate-300 pr-3">
                    طلبات انضمام وشحن الطلاب
                </h3>
                <div className="flex gap-3 w-full md:w-auto">
                    <span className="text-xs font-bold text-slate-400 self-center hidden sm:inline-block px-3 py-1 bg-slate-100 rounded-lg">
                        العدد: {filteredRequests.length} طلب
                    </span>
                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="flex-1 md:flex-none px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none cursor-pointer"
                    >
                        <option value="ALL">كل الطلبات</option>
                        <option value="PENDING">طلبات قيد المراجعة</option>
                        <option value="APPROVED">طلبات تم قبولها</option>
                        <option value="REJECTED">طلبات مرفوضة</option>
                    </select>
                </div>
            </div>

            <div className="bg-white rounded-[1.25rem] border border-slate-200 overflow-hidden shadow-sm">
                {filteredRequests.length > 0 ? (
                    <div className="overflow-x-auto pb-4">
                        <table className="w-full min-w-[800px] text-right">
                            <thead className="bg-slate-50 border-b border-slate-100">
                                <tr>
                                    <th className="p-5 text-sm font-bold text-slate-600 whitespace-nowrap">اسم الطالب</th>
                                    {isSuperAdmin && <th className="p-5 text-sm font-bold text-slate-600 whitespace-nowrap">المدرس / المنصة</th>}
                                    <th className="p-5 text-sm font-bold text-slate-600 whitespace-nowrap">قيمة الحوالة</th>
                                    <th className="p-5 text-sm font-bold text-slate-600 whitespace-nowrap">التاريخ</th>
                                    <th className="p-5 text-sm font-bold text-slate-600 whitespace-nowrap">صورة الإيصال</th>
                                    <th className="p-5 text-sm font-bold text-slate-600 whitespace-nowrap text-center">القرار</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredRequests.map((req) => (
                                    <tr key={req.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="p-5">
                                            <p className="font-bold text-slate-800">{req.user?.name || 'غير معروف'}</p>
                                            <p className="text-xs font-medium text-slate-500 mt-0.5" dir="ltr">{req.user?.phone}</p>
                                        </td>
                                        {isSuperAdmin && (
                                            <td className="p-5">
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-teal-50 text-teal-700 text-xs font-bold border border-teal-100">
                                                    {req.tenant?.name || 'غير محدد'}
                                                </span>
                                                {req.tenant?.subdomain && (
                                                    <p className="text-xs text-slate-400 mt-1 font-medium ml-1">@{req.tenant.subdomain}</p>
                                                )}
                                            </td>
                                        )}
                                        <td className="p-5">
                                            <span className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-sm font-black border border-emerald-100">
                                                +{req.amount} ج.م
                                            </span>
                                        </td>
                                        <td className="p-5 text-xs font-medium text-slate-500">
                                            {new Date(req.createdAt).toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' })}
                                        </td>
                                        <td className="p-5">
                                            {req.proofUrl ? (
                                                <a
                                                    href={`${(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000').endsWith('/') ? (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000').slice(0, -1) : (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000')}${req.proofUrl}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors border border-blue-100"
                                                >
                                                    <Eye size={14} /> عرض الإيصال
                                                </a>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-400 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200">
                                                    لا توجد صورة
                                                </span>
                                            )}
                                        </td>
                                        <td className="p-5 text-center">
                                            {req.status === 'PENDING' ? (
                                                <div className="flex justify-center gap-2">
                                                    <button
                                                        onClick={() => handleAction(req.id, 'approve')}
                                                        disabled={!!processing}
                                                        className="px-4 py-2 bg-emerald-50 border border-emerald-100 text-emerald-700 hover:bg-emerald-100 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5"
                                                    >
                                                        {processing === req.id ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />}
                                                        تأكيد الشحن
                                                    </button>
                                                    <button
                                                        onClick={() => handleAction(req.id, 'reject')}
                                                        disabled={!!processing}
                                                        className="px-4 py-2 bg-red-50 border border-red-100 text-red-700 hover:bg-red-100 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5"
                                                    >
                                                        <XCircle size={14} />
                                                        رفض الطلب
                                                    </button>
                                                </div>
                                            ) : (
                                                <span className={`inline-flex items-center justify-center w-32 gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border ${req.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-red-50 text-red-700 border-red-100'}`}>
                                                    {req.status === 'APPROVED' ? <><CheckCircle size={14} /> تم تأكيد الطلب</> : <><XCircle size={14} /> طلب مرفوض</>}
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="p-16 flex flex-col items-center justify-center text-center">
                        <div className="w-20 h-20 bg-slate-50 flex items-center justify-center rounded-full mb-4">
                            <FileText className="w-10 h-10 text-slate-300" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-700 mb-2">لا توجد طلبات لعرضها</h3>
                        <p className="text-slate-500 font-medium">سجل طلبات الشحن الخاص بطلابك حسب التصفية الحالية فارغ تماماً.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
