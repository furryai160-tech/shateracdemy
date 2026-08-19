'use client';

import { useState, useEffect } from 'react';
import {
    HeartHandshake,
    Search,
    Loader2,
    CheckCircle2,
    XCircle,
    Clock,
    User,
    Phone,
    Mail,
    GraduationCap,
    FileText,
    ExternalLink,
    MessageCircle,
    Check,
    X,
    Filter,
    Sparkles,
    AlertCircle,
    BookOpen,
    Wallet,
    Calendar,
    ChevronLeft
} from 'lucide-react';
import { fetchAPI, getFileUrl } from '../../../lib/api';

export default function TeacherExemptionsPage() {
    const [requests, setRequests] = useState<any[]>([]);
    const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL'); // ALL, PENDING, APPROVED, REJECTED

    // Modal state for taking decision
    const [selectedRequest, setSelectedRequest] = useState<any | null>(null);
    const [decisionModalOpen, setDecisionModalOpen] = useState(false);
    const [decisionAction, setDecisionAction] = useState<'APPROVED' | 'REJECTED'>('APPROVED');
    const [teacherNotes, setTeacherNotes] = useState('');
    const [autoEnroll, setAutoEnroll] = useState(true);
    const [grantWalletCredit, setGrantWalletCredit] = useState('');
    const [submittingDecision, setSubmittingDecision] = useState(false);
    const [decisionFeedback, setDecisionFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

    // Image preview modal
    const [previewFileUrl, setPreviewFileUrl] = useState<string | null>(null);

    const gradeLabel: Record<string, string> = {
        PREPARATORY_1: 'أول إعدادي',
        PREPARATORY_2: 'ثاني إعدادي',
        PREPARATORY_3: 'ثالث إعدادي',
        SECONDARY_1: 'أول ثانوي',
        SECONDARY_2: 'ثاني ثانوي',
        SECONDARY_3: 'ثالث ثانوي',
    };

    useEffect(() => {
        loadData();
    }, [statusFilter]);

    async function loadData() {
        setLoading(true);
        try {
            const query = statusFilter !== 'ALL' ? `?status=${statusFilter}` : '';
            const [data, statsData] = await Promise.all([
                fetchAPI(`/exemptions${query}`),
                fetchAPI('/exemptions/stats'),
            ]);
            setRequests(data || []);
            setStats(statsData || { total: 0, pending: 0, approved: 0, rejected: 0 });
        } catch (err) {
            console.error('Failed to load exemptions', err);
        } finally {
            setLoading(false);
        }
    }

    const filteredRequests = requests.filter(req => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
            req.user?.name?.toLowerCase().includes(q) ||
            req.user?.phone?.includes(q) ||
            req.user?.parentPhone?.includes(q) ||
            req.user?.email?.toLowerCase().includes(q) ||
            req.reason?.toLowerCase().includes(q) ||
            req.course?.title?.toLowerCase().includes(q)
        );
    });

    const openDecisionModal = (req: any, action: 'APPROVED' | 'REJECTED') => {
        setSelectedRequest(req);
        setDecisionAction(action);
        setTeacherNotes(action === 'APPROVED' ? 'تم قبول طلبك، نسأل الله لك التوفيق والتفوق الدائم 🌟' : '');
        setAutoEnroll(!!req.courseId);
        setGrantWalletCredit('');
        setDecisionFeedback(null);
        setDecisionModalOpen(true);
    };

    const handleSaveDecision = async () => {
        if (!selectedRequest) return;
        setSubmittingDecision(true);
        setDecisionFeedback(null);
        try {
            await fetchAPI(`/exemptions/${selectedRequest.id}/status`, {
                method: 'PATCH',
                body: JSON.stringify({
                    status: decisionAction,
                    teacherNotes,
                    autoEnroll: decisionAction === 'APPROVED' ? autoEnroll : false,
                    grantWalletCredit: decisionAction === 'APPROVED' && grantWalletCredit ? parseFloat(grantWalletCredit) : 0,
                }),
            });

            setDecisionFeedback({
                ok: true,
                msg: decisionAction === 'APPROVED' ? 'تمت الموافقة على الطلب وإشعار الطالب بنجاح! ✅' : 'تم رفض الطلب وإشعار الطالب. ℹ️',
            });

            setTimeout(() => {
                setDecisionModalOpen(false);
                loadData();
            }, 1200);
        } catch (err: any) {
            setDecisionFeedback({ ok: false, msg: err.message || 'حدث خطأ أثناء حفظ القرار' });
        } finally {
            setSubmittingDecision(false);
        }
    };

    return (
        <div className="container mx-auto p-4 md:p-8 max-w-[1600px] font-sans" dir="rtl">
            {/* ── Page Header ── */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 flex items-center justify-center shadow-sm">
                            <HeartHandshake size={26} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-black text-slate-800 dark:text-white">طلبات الإعفاء والتخفيض</h1>
                            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">
                                مراجعة وقبول طلبات غير القادرين والأيتام المسجلين في منصتك
                            </p>
                        </div>
                    </div>
                </div>

                {/* Search Bar */}
                <div className="relative w-full md:w-80">
                    <Search className="absolute right-4 top-3.5 text-slate-400 w-4 h-4 pointer-events-none" />
                    <input
                        type="text"
                        placeholder="ابحث بالطالب، الهاتف، أو السبب..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full pr-11 pl-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-teal-500 focus:border-teal-500 shadow-sm outline-none transition-all"
                    />
                </div>
            </div>

            {/* ── Stats Cards ── */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div
                    onClick={() => setStatusFilter('ALL')}
                    className={`cursor-pointer p-5 rounded-2xl border transition-all ${statusFilter === 'ALL' ? 'bg-slate-900 text-white border-slate-900 shadow-lg' : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-white border-slate-200 dark:border-slate-800 hover:border-slate-300'}`}
                >
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold opacity-75">إجمالي الطلبات</span>
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${statusFilter === 'ALL' ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
                            <HeartHandshake size={16} />
                        </div>
                    </div>
                    <p className="text-2xl font-black">{stats.total}</p>
                </div>

                <div
                    onClick={() => setStatusFilter('PENDING')}
                    className={`cursor-pointer p-5 rounded-2xl border transition-all ${statusFilter === 'PENDING' ? 'bg-amber-500 text-white border-amber-500 shadow-lg' : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-white border-slate-200 dark:border-slate-800 hover:border-amber-300'}`}
                >
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold opacity-75">بانتظار المراجعة</span>
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${statusFilter === 'PENDING' ? 'bg-white/20' : 'bg-amber-50 dark:bg-amber-900/30 text-amber-600'}`}>
                            <Clock size={16} />
                        </div>
                    </div>
                    <p className="text-2xl font-black">{stats.pending}</p>
                </div>

                <div
                    onClick={() => setStatusFilter('APPROVED')}
                    className={`cursor-pointer p-5 rounded-2xl border transition-all ${statusFilter === 'APPROVED' ? 'bg-emerald-600 text-white border-emerald-600 shadow-lg' : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-white border-slate-200 dark:border-slate-800 hover:border-emerald-300'}`}
                >
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold opacity-75">تمت الموافقة</span>
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${statusFilter === 'APPROVED' ? 'bg-white/20' : 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600'}`}>
                            <CheckCircle2 size={16} />
                        </div>
                    </div>
                    <p className="text-2xl font-black">{stats.approved}</p>
                </div>

                <div
                    onClick={() => setStatusFilter('REJECTED')}
                    className={`cursor-pointer p-5 rounded-2xl border transition-all ${statusFilter === 'REJECTED' ? 'bg-rose-600 text-white border-rose-600 shadow-lg' : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-white border-slate-200 dark:border-slate-800 hover:border-rose-300'}`}
                >
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold opacity-75">تم الرفض</span>
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${statusFilter === 'REJECTED' ? 'bg-white/20' : 'bg-rose-50 dark:bg-rose-900/30 text-rose-600'}`}>
                            <XCircle size={16} />
                        </div>
                    </div>
                    <p className="text-2xl font-black">{stats.rejected}</p>
                </div>
            </div>

            {/* ── Content Body ── */}
            {loading ? (
                <div className="flex items-center justify-center h-64 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
                    <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
                </div>
            ) : filteredRequests.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-12 text-center flex flex-col items-center">
                    <div className="w-20 h-20 bg-teal-50 dark:bg-teal-900/20 rounded-full flex items-center justify-center text-teal-600 mb-4">
                        <HeartHandshake size={36} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">
                        {search ? 'لم نجد أي طلب يطابق البحث' : 'لا توجد طلبات إعفاء في هذه القائمة حالياً'}
                    </h3>
                    <p className="text-sm font-medium text-slate-400 max-w-md">
                        {search ? 'جرّب البحث باسم طالب آخر أو رقم هاتفه.' : 'عندما يقوم أي طالب بتقديم طلب إعفاء أو تخفيض سيظهر هنا مباشرة للمراجعة.'}
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {filteredRequests.map((req) => {
                        const fileFullUrl = req.fileUrl ? getFileUrl(req.fileUrl) : null;
                        const isImage = req.fileUrl && /\.(jpg|jpeg|png|webp)$/i.test(req.fileUrl);

                        return (
                            <div
                                key={req.id}
                                className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-md transition-all relative overflow-hidden"
                            >
                                {/* Top status strip */}
                                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-100 dark:border-slate-800">
                                    <div className="flex items-center gap-3">
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black ${
                                            req.type === 'DISCOUNT'
                                                ? 'bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                                                : 'bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800'
                                        }`}>
                                            <Sparkles size={13} />
                                            {req.type === 'DISCOUNT' ? `طلب تخفيض (${req.discountPercentage || 'محدد'}%)` : 'طلب إعفاء كامل 100%'}
                                        </span>

                                        <span className="text-xs text-slate-400 flex items-center gap-1 font-medium">
                                            <Calendar size={13} />
                                            {new Date(req.createdAt).toLocaleDateString('ar-EG', {
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit',
                                            })}
                                        </span>
                                    </div>

                                    {/* Status Badge */}
                                    <div>
                                        {req.status === 'PENDING' && (
                                            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 animate-pulse">
                                                <Clock size={14} /> بانتظار قرار المعلم
                                            </span>
                                        )}
                                        {req.status === 'APPROVED' && (
                                            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                                                <CheckCircle2 size={14} /> تمت الموافقة ✅
                                            </span>
                                        )}
                                        {req.status === 'REJECTED' && (
                                            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                                                <XCircle size={14} /> تم الرفض ❌
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                                    {/* Student Card Info (4 cols) */}
                                    <div className="lg:col-span-4 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className="w-12 h-12 rounded-xl bg-teal-100 dark:bg-teal-900 text-teal-700 dark:text-teal-300 flex items-center justify-center font-bold text-lg shrink-0">
                                                {req.user?.name?.[0]?.toUpperCase() || <User size={20} />}
                                            </div>
                                            <div>
                                                <h4 className="font-extrabold text-slate-800 dark:text-white text-base">
                                                    {req.user?.name || 'طالب غير محدد'}
                                                </h4>
                                                <p className="text-xs text-slate-500 flex items-center gap-1">
                                                    <Mail size={12} /> {req.user?.email}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="space-y-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                                            <div className="flex items-center justify-between py-1 border-b border-slate-200/60 dark:border-slate-700/60">
                                                <span className="text-slate-400 flex items-center gap-1"><GraduationCap size={13} /> المرحلة:</span>
                                                <span className="font-bold text-slate-800 dark:text-white">{gradeLabel[req.user?.gradeLevel] || req.user?.gradeLevel || 'غير محدد'}</span>
                                            </div>

                                            <div className="flex items-center justify-between py-1 border-b border-slate-200/60 dark:border-slate-700/60">
                                                <span className="text-slate-400 flex items-center gap-1"><Phone size={13} /> هاتف الطالب:</span>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold font-mono" dir="ltr">{req.user?.phone || '—'}</span>
                                                    {req.user?.phone && (
                                                        <a
                                                            href={`https://wa.me/2${req.user.phone.replace(/\D/g, '')}`}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="text-emerald-600 hover:text-emerald-700"
                                                            title="مراسلة واتساب"
                                                        >
                                                            <MessageCircle size={14} />
                                                        </a>
                                                    )}
                                                </div>
                                            </div>

                                            {req.user?.parentPhone && (
                                                <div className="flex items-center justify-between py-1 border-b border-slate-200/60 dark:border-slate-700/60">
                                                    <span className="text-slate-400 flex items-center gap-1"><Phone size={13} /> هاتف ولي الأمر:</span>
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-bold font-mono" dir="ltr">{req.user?.parentPhone}</span>
                                                        <a
                                                            href={`https://wa.me/2${req.user.parentPhone.replace(/\D/g, '')}`}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="text-emerald-600 hover:text-emerald-700"
                                                            title="مراسلة ولي الأمر واتساب"
                                                        >
                                                            <MessageCircle size={14} />
                                                        </a>
                                                    </div>
                                                </div>
                                            )}

                                            <div className="flex items-center justify-between pt-1">
                                                <span className="text-slate-400 flex items-center gap-1"><BookOpen size={13} /> كورسات مشتركة:</span>
                                                <span className="font-bold text-teal-700 dark:text-teal-400">{req.user?._count?.enrollments || 0} كورس</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Request Details & Reason (5 cols) */}
                                    <div className="lg:col-span-5 space-y-3">
                                        {req.course && (
                                            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-xl flex items-center justify-between">
                                                <div className="flex items-center gap-2 text-xs font-bold text-blue-800 dark:text-blue-300">
                                                    <BookOpen size={14} />
                                                    <span>الكورس المستهدف: {req.course.title}</span>
                                                </div>
                                                <span className="text-xs font-extrabold text-blue-600 dark:text-blue-400">
                                                    {Number(req.course.price) > 0 ? `${req.course.price} ج.م` : 'مجاني'}
                                                </span>
                                            </div>
                                        )}

                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 mb-1">سبب ومبررات الطلب:</label>
                                            <div className="bg-slate-50 dark:bg-slate-800/40 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800 text-sm leading-relaxed text-slate-700 dark:text-slate-200 font-medium">
                                                "{req.reason}"
                                            </div>
                                        </div>

                                        {/* Proof Document */}
                                        {fileFullUrl ? (
                                            <div>
                                                <label className="block text-xs font-bold text-slate-400 mb-1">مستند الإثبات المرفق:</label>
                                                <div className="flex items-center gap-3">
                                                    {isImage ? (
                                                        <button
                                                            onClick={() => setPreviewFileUrl(fileFullUrl)}
                                                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 text-xs font-bold hover:bg-teal-100 transition-colors"
                                                        >
                                                            <FileText size={14} />
                                                            معاينة صورة المستند 🔍
                                                        </button>
                                                    ) : (
                                                        <a
                                                            href={fileFullUrl}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 text-xs font-bold hover:bg-slate-200 transition-colors"
                                                        >
                                                            <ExternalLink size={14} />
                                                            فتح ملف الإثبات المرفق (PDF) 📄
                                                        </a>
                                                    )}
                                                </div>
                                            </div>
                                        ) : (
                                            <p className="text-xs text-slate-400 font-medium">⚠️ لم يتم إرفاق مستندات إثبات مع الطلب.</p>
                                        )}

                                        {/* If resolved: show teacher notes */}
                                        {req.teacherNotes && (
                                            <div className="p-3 bg-amber-50/70 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-900/50 rounded-xl text-xs text-amber-900 dark:text-amber-200">
                                                <span className="font-bold">ملاحظات المعلم السابقة: </span>
                                                {req.teacherNotes}
                                            </div>
                                        )}
                                    </div>

                                    {/* Action Buttons (3 cols) */}
                                    <div className="lg:col-span-3 flex flex-col gap-2.5 justify-center h-full">
                                        <button
                                            onClick={() => openDecisionModal(req, 'APPROVED')}
                                            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl font-black text-sm bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20 transition-all"
                                        >
                                            <Check size={18} />
                                            قبول الطلب والتفعيل
                                        </button>

                                        <button
                                            onClick={() => openDecisionModal(req, 'REJECTED')}
                                            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl font-black text-sm bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-900/20 dark:hover:bg-rose-900/40 dark:text-rose-300 border border-rose-200 dark:border-rose-800 transition-all"
                                        >
                                            <X size={18} />
                                            رفض أو اعتذار
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* ── Decision Modal ── */}
            {decisionModalOpen && selectedRequest && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-lg p-6 md:p-8 border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in-95 duration-150" dir="rtl">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${decisionAction === 'APPROVED' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                                    {decisionAction === 'APPROVED' ? <CheckCircle2 size={24} /> : <XCircle size={24} />}
                                </div>
                                <div>
                                    <h3 className="font-extrabold text-slate-800 dark:text-white text-lg">
                                        {decisionAction === 'APPROVED' ? 'قبول طلب الإعفاء والتفعيل' : 'رفض طلب الإعفاء'}
                                    </h3>
                                    <p className="text-xs text-slate-500 font-medium">
                                        للطالب: {selectedRequest.user?.name || selectedRequest.user?.email}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setDecisionModalOpen(false)}
                                className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {decisionFeedback && (
                            <div className={`p-4 rounded-2xl mb-5 flex items-center gap-3 border text-sm font-bold ${decisionFeedback.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-rose-50 border-rose-200 text-rose-600'}`}>
                                {decisionFeedback.ok ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
                                <span>{decisionFeedback.msg}</span>
                            </div>
                        )}

                        <div className="space-y-4 mb-6">
                            {decisionAction === 'APPROVED' && selectedRequest.courseId && (
                                <div className="p-4 bg-teal-50 dark:bg-teal-900/20 border border-teal-200 dark:border-teal-800 rounded-2xl">
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={autoEnroll}
                                            onChange={e => setAutoEnroll(e.target.checked)}
                                            className="w-5 h-5 accent-teal-600 rounded cursor-pointer"
                                        />
                                        <div>
                                            <p className="font-bold text-sm text-teal-950 dark:text-teal-200">
                                                تسجيل الطالب في الكورس تلقائياً مجاناً
                                            </p>
                                            <p className="text-xs text-teal-700 dark:text-teal-400 font-medium">
                                                كورس: {selectedRequest.course?.title}
                                            </p>
                                        </div>
                                    </label>
                                </div>
                            )}

                            {decisionAction === 'APPROVED' && (
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                                        شحن رصيد هدية في محفظة الطالب (اختياري)
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            min="0"
                                            placeholder="مثلاً: 50 أو 100 ج.م لشراء المذكرات أو الامتحانات"
                                            value={grantWalletCredit}
                                            onChange={e => setGrantWalletCredit(e.target.value)}
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
                                        />
                                        <span className="absolute left-4 top-3.5 text-xs text-slate-400 font-bold">ج.م</span>
                                    </div>
                                </div>
                            )}

                            <div>
                                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                                    رسالة / ملاحظات المعلم للطالب:
                                </label>
                                <textarea
                                    value={teacherNotes}
                                    onChange={e => setTeacherNotes(e.target.value)}
                                    placeholder={decisionAction === 'APPROVED' ? 'اكتب كلمة تشجيعية للطالب...' : 'سبب الرفض أو نصيحة للطالب...'}
                                    className="w-full p-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-teal-500 min-h-[90px] resize-none"
                                />
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={handleSaveDecision}
                                disabled={submittingDecision}
                                className={`flex-1 py-3.5 rounded-xl font-bold text-white shadow-md flex items-center justify-center gap-2 ${
                                    decisionAction === 'APPROVED' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
                                } disabled:opacity-50`}
                            >
                                {submittingDecision ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
                                {submittingDecision ? 'جاري الحفظ وإرسال الإشعار...' : 'تأكيد القرار وإشعار الطالب'}
                            </button>
                            <button
                                onClick={() => setDecisionModalOpen(false)}
                                className="px-5 py-3.5 rounded-xl font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 transition-colors"
                            >
                                إلغاء
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Image Preview Modal ── */}
            {previewFileUrl && (
                <div
                    onClick={() => setPreviewFileUrl(null)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4"
                >
                    <div className="relative max-w-3xl max-h-[90vh] bg-white rounded-2xl p-2 overflow-hidden shadow-2xl" onClick={e => e.stopPropagation()}>
                        <button
                            onClick={() => setPreviewFileUrl(null)}
                            className="absolute top-4 left-4 z-10 w-9 h-9 rounded-full bg-slate-900/80 text-white flex items-center justify-center hover:bg-slate-900"
                        >
                            <X size={20} />
                        </button>
                        <img
                            src={previewFileUrl}
                            alt="مستند الإثبات"
                            className="max-h-[85vh] w-auto object-contain rounded-xl"
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
