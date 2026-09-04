'use client';

import { useState, useEffect } from 'react';
import {
    HeartHandshake,
    UploadCloud,
    FileText,
    CheckCircle2,
    Loader2,
    Info,
    Sparkles,
    Percent,
    Clock,
    XCircle,
    BookOpen,
    UserCheck,
    Calendar,
    Send,
    HelpCircle,
    Check,
    AlertCircle,
    Trash2
} from 'lucide-react';
import { fetchAPI, getFileUrl, getApiUrl } from '../../../lib/api';
import { getStoredToken } from '../../../lib/auth';
import { useWorkspace } from '../../../lib/workspace-context';
import { toast } from 'sonner';

export default function StudentExemptionPage() {
    const { activeTenant } = useWorkspace();
    const [requestType, setRequestType] = useState<'FULL_EXEMPTION' | 'DISCOUNT'>('FULL_EXEMPTION');
    const [discountPercentage, setDiscountPercentage] = useState(50);
    const [reason, setReason] = useState('');
    const [selectedTeacherId, setSelectedTeacherId] = useState(activeTenant?.id || '');
    const [selectedCourseId, setSelectedCourseId] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [uploadedFileUrl, setUploadedFileUrl] = useState<string | null>(null);
    const [uploadingFile, setUploadingFile] = useState(false);

    const [teachersData, setTeachersData] = useState<{ currentTenantId: string | null; teachers: any[] }>({
        currentTenantId: null,
        teachers: [],
    });
    const [myRequests, setMyRequests] = useState<any[]>([]);
    const [loadingData, setLoadingData] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitSuccess, setSubmitSuccess] = useState(false);
    const [activeTab, setActiveTab] = useState<'form' | 'history'>('form');

    useEffect(() => {
        loadData();
    }, [activeTenant?.id]);

    async function loadData() {
        setLoadingData(true);
        try {
            const [teachersRes, myRequestsRes] = await Promise.all([
                fetchAPI('/exemptions/teachers-courses'),
                fetchAPI('/exemptions/my'),
            ]);

            setTeachersData(teachersRes || { currentTenantId: null, teachers: [] });
            setMyRequests(myRequestsRes || []);

            if (activeTenant?.id) {
                setSelectedTeacherId(activeTenant.id);
            } else if (teachersRes?.currentTenantId) {
                setSelectedTeacherId(teachersRes.currentTenantId);
            } else if (teachersRes?.teachers?.length > 0) {
                setSelectedTeacherId(teachersRes.teachers[0].id);
            }
        } catch (err) {
            console.error('Failed to load exemption data', err);
        } finally {
            setLoadingData(false);
        }
    }

    // Selected teacher's courses
    const selectedTeacher = teachersData.teachers.find(t => t.id === selectedTeacherId);
    const availableCourses = selectedTeacher?.courses || [];

    // File upload handler
    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const selected = e.target.files?.[0];
        if (!selected) return;

        setFile(selected);
        setUploadingFile(true);

        const formData = new FormData();
        formData.append('file', selected);

        try {
            const baseUrl = getApiUrl();
            const token = getStoredToken();
            const res = await fetch(`${baseUrl}/uploads`, {
                method: 'POST',
                headers: token ? { Authorization: `Bearer ${token}` } : {},
                body: formData,
            });
            const data = await res.json();
            if (data.url) {
                setUploadedFileUrl(data.url);
                toast.success('تم إرفاق المستند بنجاح');
            } else {
                toast.error(data.message || 'فشل رفع الملف');
            }
        } catch (err) {
            console.error('Failed to upload file', err);
            toast.error('حدث خطأ أثناء رفع الملف');
        } finally {
            setUploadingFile(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!reason.trim()) {
            toast.error('يرجى كتابة سبب ومبرر طلب الإعفاء');
            return;
        }

        setIsSubmitting(true);
        try {
            await fetchAPI('/exemptions', {
                method: 'POST',
                body: JSON.stringify({
                    type: requestType,
                    discountPercentage: requestType === 'DISCOUNT' ? discountPercentage : null,
                    reason: reason.trim(),
                    fileUrl: uploadedFileUrl || null,
                    tenantId: selectedTeacherId || undefined,
                    courseId: selectedCourseId || undefined,
                }),
            });

            setSubmitSuccess(true);
            toast.success('تم إرسال طلبك للمعلم بنجاح! 🎉');
            setReason('');
            setFile(null);
            setUploadedFileUrl(null);
            loadData(); // Refresh history
        } catch (err: any) {
            toast.error(err.message || 'حدث خطأ أثناء إرسال الطلب');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="container mx-auto p-4 md:p-8 max-w-5xl font-sans" dir="rtl">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 border-b border-slate-200 pb-6">
                <div className="flex items-center gap-3.5">
                    <div className="w-14 h-14 bg-teal-50 text-teal-600 rounded-2xl flex items-center justify-center shadow-sm">
                        <HeartHandshake size={32} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800">طلب إعفاء أو تخفيض</h1>
                        <p className="text-slate-500 text-sm font-medium mt-0.5">
                            نحن نقف بجانبك دائماً لضمان استمرارك في التعلم دون أي عوائق مادية
                        </p>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex bg-slate-100 p-1.5 rounded-2xl">
                    <button
                        onClick={() => setActiveTab('form')}
                        className={`px-5 py-2.5 rounded-xl text-xs font-black transition-all ${
                            activeTab === 'form' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                        تقديم طلب جديد
                    </button>
                    <button
                        onClick={() => setActiveTab('history')}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all ${
                            activeTab === 'history' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                        <span>طلباتي السابقة</span>
                        {myRequests.length > 0 && (
                            <span className="w-5 h-5 rounded-full bg-teal-600 text-white text-[10px] flex items-center justify-center font-bold">
                                {myRequests.length}
                            </span>
                        )}
                    </button>
                </div>
            </div>

            {loadingData ? (
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="w-10 h-10 animate-spin text-teal-600" />
                </div>
            ) : activeTab === 'history' ? (
                /* ── History Tab ── */
                <div className="space-y-4">
                    {myRequests.length === 0 ? (
                        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm flex flex-col items-center">
                            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-4">
                                <Clock size={36} />
                            </div>
                            <h3 className="text-lg font-bold text-slate-700 mb-2">لا توجد طلبات سابقة</h3>
                            <p className="text-slate-400 text-sm max-w-sm mb-6">
                                لم تقم بتقديم أي طلب إعفاء أو تخفيض حتى الآن. يمكنك تقديم طلبك الأول من التبويب أعلاه.
                            </p>
                            <button
                                onClick={() => setActiveTab('form')}
                                className="bg-teal-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-teal-700 transition-colors text-sm"
                            >
                                تقديم طلب جديد الآن
                            </button>
                        </div>
                    ) : (
                        myRequests.map(req => (
                            <div key={req.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-100">
                                    <div className="flex items-center gap-3">
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black ${
                                            req.type === 'DISCOUNT' ? 'bg-purple-50 text-purple-700 border border-purple-200' : 'bg-teal-50 text-teal-700 border border-teal-200'
                                        }`}>
                                            <Sparkles size={13} />
                                            {req.type === 'DISCOUNT' ? `طلب تخفيض (${req.discountPercentage || 'محدد'}%)` : 'طلب إعفاء كامل 100%'}
                                        </span>
                                        <span className="text-xs text-slate-400 flex items-center gap-1">
                                            <Calendar size={13} />
                                            {new Date(req.createdAt).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}
                                        </span>
                                    </div>

                                    <div>
                                        {req.status === 'PENDING' && (
                                            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-amber-50 text-amber-700 border border-amber-200">
                                                <Clock size={14} /> قيد المراجعة من المعلم
                                            </span>
                                        )}
                                        {req.status === 'APPROVED' && (
                                            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                <CheckCircle2 size={14} /> تم قبول طلبك بنجاح ✅
                                            </span>
                                        )}
                                        {req.status === 'REJECTED' && (
                                            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-rose-50 text-rose-700 border border-rose-200">
                                                <XCircle size={14} /> تم الاعتذار عن الطلب ❌
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-3 text-sm">
                                    <div className="flex flex-wrap gap-4 text-xs font-bold text-slate-600">
                                        {req.tenant && (
                                            <span className="bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                                                المعلم: {req.tenant.name} {req.tenant.subject ? `(${req.tenant.subject})` : ''}
                                            </span>
                                        )}
                                        {req.course && (
                                            <span className="bg-blue-50 text-blue-700 px-3 py-1.5 rounded-lg border border-blue-100">
                                                الكورس: {req.course.title}
                                            </span>
                                        )}
                                    </div>

                                    <div>
                                        <p className="text-xs font-bold text-slate-400 mb-1">السبب المكتوب:</p>
                                        <p className="bg-slate-50 p-3 rounded-xl text-slate-700 text-xs leading-relaxed">
                                            {req.reason}
                                        </p>
                                    </div>

                                    {req.teacherNotes && (
                                        <div className="p-3 bg-teal-50 border border-teal-100 rounded-xl text-xs text-teal-900">
                                            <span className="font-bold">رد وملاحظات المعلم: </span>
                                            {req.teacherNotes}
                                        </div>
                                    )}

                                    {req.fileUrl && (
                                        <div className="pt-1">
                                            <a
                                                href={getFileUrl(req.fileUrl)}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-xs font-bold text-teal-600 hover:underline flex items-center gap-1"
                                            >
                                                <FileText size={14} /> عرض مستند الإثبات المرفق
                                            </a>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            ) : submitSuccess ? (
                /* ── Success Screen ── */
                <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm flex flex-col items-center justify-center py-16">
                    <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-500 mb-6 shadow-inner">
                        <CheckCircle2 size={48} strokeWidth={1.5} />
                    </div>
                    <h2 className="text-2xl font-black text-slate-800 mb-3">تم إرسال طلبك بنجاح!</h2>
                    <p className="text-slate-500 font-medium max-w-md leading-relaxed mb-6 text-sm">
                        لقد استلم المعلم طلبك والمستندات المرفقة، وسيتم مراجعته والرد عليك في أقرب وقت لتتمكن من متابعة دراستك بكل سهولة وتفوق.
                    </p>
                    <div className="flex gap-3">
                        <button
                            onClick={() => {
                                setSubmitSuccess(false);
                                setActiveTab('history');
                            }}
                            className="bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 px-6 rounded-xl transition-colors text-sm"
                        >
                            متابعة حالة الطلب
                        </button>
                        <button
                            onClick={() => setSubmitSuccess(false)}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-6 rounded-xl transition-colors text-sm"
                        >
                            إرسال طلب آخر
                        </button>
                    </div>
                </div>
            ) : (
                /* ── Main Form ── */
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    <div className="lg:col-span-8 bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* ── Choose Type: Full vs Discount ── */}
                            <div>
                                <label className="block text-slate-800 font-extrabold text-sm mb-3">
                                    نوع الدعم المطلوب <span className="text-red-500">*</span>
                                </label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setRequestType('FULL_EXEMPTION')}
                                        className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all text-center ${
                                            requestType === 'FULL_EXEMPTION'
                                                ? 'bg-teal-50/70 border-teal-600 text-teal-800 shadow-sm font-bold'
                                                : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                                        }`}
                                    >
                                        <HeartHandshake className={`w-7 h-7 mb-2 ${requestType === 'FULL_EXEMPTION' ? 'text-teal-600' : 'text-slate-400'}`} />
                                        <span className="text-sm font-black">إعفاء كامل (100%)</span>
                                        <span className="text-[11px] text-slate-500 mt-0.5">دراسة مجانية بالكامل للأيتام وغير القادرين</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setRequestType('DISCOUNT')}
                                        className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all text-center ${
                                            requestType === 'DISCOUNT'
                                                ? 'bg-purple-50/70 border-purple-600 text-purple-800 shadow-sm font-bold'
                                                : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                                        }`}
                                    >
                                        <Percent className={`w-7 h-7 mb-2 ${requestType === 'DISCOUNT' ? 'text-purple-600' : 'text-slate-400'}`} />
                                        <span className="text-sm font-black">طلب تخفيض مادي</span>
                                        <span className="text-[11px] text-slate-500 mt-0.5">خصم بنسبة تناسب قدرتك المالية</span>
                                    </button>
                                </div>
                            </div>

                            {/* If Discount: Slider */}
                            {requestType === 'DISCOUNT' && (
                                <div className="p-4 bg-purple-50/50 border border-purple-100 rounded-2xl">
                                    <div className="flex items-center justify-between mb-2">
                                        <label className="text-xs font-bold text-purple-900">
                                            نسبة الخصم المقترحة:
                                        </label>
                                        <span className="text-base font-black text-purple-700">
                                            {discountPercentage}%
                                        </span>
                                    </div>
                                    <input
                                        type="range"
                                        min="10"
                                        max="90"
                                        step="5"
                                        value={discountPercentage}
                                        onChange={e => setDiscountPercentage(Number(e.target.value))}
                                        className="w-full accent-purple-600 cursor-pointer"
                                    />
                                    <div className="flex justify-between text-[11px] text-purple-600 font-bold mt-1">
                                        <span>10%</span>
                                        <span>50%</span>
                                        <span>90%</span>
                                    </div>
                                </div>
                            )}

                            {/* ── Choose Teacher & Course ── */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-slate-800 font-bold text-xs mb-2">
                                        المعلم / المنصة المستهدفة <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={selectedTeacherId}
                                        onChange={e => {
                                            setSelectedTeacherId(e.target.value);
                                            setSelectedCourseId('');
                                        }}
                                        className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-teal-500 outline-none"
                                        required
                                    >
                                        <option value="">-- اختر المعلم --</option>
                                        {teachersData.teachers.map(t => (
                                            <option key={t.id} value={t.id}>
                                                {t.name} {t.subject ? `(${t.subject})` : ''} {t.id === teachersData.currentTenantId ? '⭐ (معلمك الحالي)' : ''}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-slate-800 font-bold text-xs mb-2">
                                        الكورس المطلوب (اختياري)
                                    </label>
                                    <select
                                        value={selectedCourseId}
                                        onChange={e => setSelectedCourseId(e.target.value)}
                                        className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-teal-500 outline-none"
                                    >
                                        <option value="">-- إعفاء عام من المنصة كاملة --</option>
                                        {availableCourses.map((c: any) => (
                                            <option key={c.id} value={c.id}>
                                                {c.title} {c.price > 0 ? `(${c.price} ج.م)` : ''}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* ── Reason for Request ── */}
                            <div>
                                <label className="block text-slate-800 font-bold text-xs mb-2">
                                    سبب ومبرر طلب الإعفاء أو التخفيض <span className="text-red-500">*</span>
                                </label>
                                <textarea
                                    value={reason}
                                    onChange={e => setReason(e.target.value)}
                                    placeholder="اكتب هنا شرحاً مبسطاً للحالة (مثال: عدم الاستطاعة المادية، أو وفاة الوالد/الوالدة، أو ظروف خاصة...)"
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 min-h-[120px] focus:ring-2 focus:ring-teal-500 focus:bg-white transition-colors resize-none text-sm outline-none leading-relaxed"
                                    required
                                />
                            </div>

                            {/* ── Upload Proof ── */}
                            <div>
                                <label className="block text-slate-800 font-bold text-xs mb-2">
                                    إرفاق مستند الإثبات <span className="text-slate-400 font-normal">(مثل شهادة الوفاة، أو بيان الحالة، أو ما يثبت الظروف)</span>
                                </label>
                                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center hover:bg-slate-50 transition-colors relative">
                                    <input
                                        type="file"
                                        onChange={handleFileChange}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                        accept="image/jpeg,image/png,image/webp,application/pdf"
                                    />
                                    {uploadingFile ? (
                                        <div className="flex flex-col items-center py-2">
                                            <Loader2 size={32} className="animate-spin text-teal-600 mb-2" />
                                            <p className="text-xs font-bold text-teal-700">جاري رفع المستند...</p>
                                        </div>
                                    ) : file ? (
                                        <div className="flex flex-col items-center">
                                            <div className="w-12 h-12 bg-teal-50 text-teal-600 rounded-xl flex items-center justify-center mb-2">
                                                <FileText size={24} />
                                            </div>
                                            <p className="font-bold text-teal-700 text-sm">{file.name}</p>
                                            <p className="text-xs text-slate-400 mt-1">تم إرفاق الملف بنجاح • اضغط للتغيير</p>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center py-2">
                                            <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-xl flex items-center justify-center mb-2">
                                                <UploadCloud size={28} />
                                            </div>
                                            <p className="text-slate-700 font-bold text-xs mb-1">اضغط هنا لاختيار أو سحب الملف</p>
                                            <p className="text-[11px] text-slate-400">صيغ مدعومة: JPG, PNG, PDF (أقصى حجم 20MB)</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={isSubmitting || uploadingFile || !reason.trim()}
                                className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-black py-4 rounded-2xl transition-all shadow-md flex items-center justify-center gap-2 text-base"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 size={20} className="animate-spin" />
                                        جاري إرسال الطلب للمعلم...
                                    </>
                                ) : (
                                    <>
                                        <Send size={18} />
                                        إرسال طلب الإعفاء للمعلم
                                    </>
                                )}
                            </button>
                        </form>
                    </div>

                    {/* Instructions & Privacy Sidebar (4 cols) */}
                    <div className="lg:col-span-4 space-y-4">
                        <div className="bg-gradient-to-br from-teal-900 to-slate-900 rounded-3xl p-6 text-white relative overflow-hidden shadow-lg">
                            <div className="flex items-start gap-3 relative z-10">
                                <Info size={22} className="text-teal-300 shrink-0 mt-0.5" />
                                <div>
                                    <h3 className="font-extrabold text-base mb-2">تعليمات هامة وسرية</h3>
                                    <ul className="space-y-2.5 text-teal-100 text-xs font-medium leading-relaxed list-disc list-inside marker:text-teal-400">
                                        <li>يتم التعامل مع جميع المستندات والمرفقات بسرية تامة ولا تظهر إلا لمعلمك المختص.</li>
                                        <li>إرفاق ما يثبت الحالة (مثل شهادة وفاة للأيتام) يضمن سرعة قبول طلبك فورياً.</li>
                                        <li>سيصلك إشعار فوري وتحديث مباشر عند اتخاذ القرار من قِبل المعلم.</li>
                                        <li>هذا النظام مخصص لمساعدة من لا يستطيع الدفع حقاً.</li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        {myRequests.length > 0 && (
                            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm">
                                <h4 className="font-bold text-xs text-slate-500 mb-3 flex items-center justify-between">
                                    <span>آخر طلب مقدم</span>
                                    <button
                                        onClick={() => setActiveTab('history')}
                                        className="text-teal-600 hover:underline text-[11px]"
                                    >
                                        عرض الكل
                                    </button>
                                </h4>
                                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                                    <div className="flex items-center justify-between mb-1.5">
                                        <span className="font-bold text-slate-800">{myRequests[0].type === 'DISCOUNT' ? 'تخفيض' : 'إعفاء كامل'}</span>
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                            myRequests[0].status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                                            myRequests[0].status === 'REJECTED' ? 'bg-rose-100 text-rose-800' :
                                            'bg-amber-100 text-amber-800'
                                        }`}>
                                            {myRequests[0].status === 'APPROVED' ? 'مقبول' : myRequests[0].status === 'REJECTED' ? 'مرفوض' : 'معلق'}
                                        </span>
                                    </div>
                                    <p className="text-slate-500 text-[11px] line-clamp-2">{myRequests[0].reason}</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
