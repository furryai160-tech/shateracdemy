'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    Users, Loader2, Search, BookOpen, GraduationCap, Mail, Phone,
    Wallet, Plus, X, CheckCircle, UserPlus, CalendarDays, BookMarked,
    HeartHandshake
} from 'lucide-react';
import { fetchAPI } from '../../../lib/api';

export default function StudentsPage() {
    const [students, setStudents] = useState<any[]>([]);
    const [coursesWithParts, setCoursesWithParts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    // Credit wallet modal
    const [creditModal, setCreditModal] = useState<{ open: boolean; student: any | null }>({ open: false, student: null });
    const [creditAmount, setCreditAmount] = useState('');
    const [crediting, setCrediting] = useState(false);
    const [creditResult, setCreditResult] = useState<{ ok: boolean; msg: string } | null>(null);

    // Direct enroll modal
    const [enrollModal, setEnrollModal] = useState<{ open: boolean; student: any | null }>({ open: false, student: null });
    const [enrollType, setEnrollType] = useState<'full' | 'part'>('full');
    const [selectedCourseId, setSelectedCourseId] = useState('');
    const [selectedPartId, setSelectedPartId] = useState('');
    const [enrolling, setEnrolling] = useState(false);
    const [enrollResult, setEnrollResult] = useState<{ ok: boolean; msg: string } | null>(null);

    useEffect(() => {
        loadData();
    }, []);

    async function loadData() {
        try {
            const [studentsData, coursesData] = await Promise.all([
                fetchAPI('/admin/users'),
                fetchAPI('/admin/courses-with-parts'),
            ]);
            setStudents(studentsData || []);
            setCoursesWithParts(coursesData || []);
        } catch (error) {
            console.error('Failed to load data', error);
        } finally {
            setLoading(false);
        }
    }

    const filtered = students.filter(s =>
        s.name?.toLowerCase().includes(search.toLowerCase()) ||
        s.email?.toLowerCase().includes(search.toLowerCase())
    );

    const gradeLabel: Record<string, string> = {
        PREPARATORY_1: 'أول إعدادي', PREPARATORY_2: 'ثاني إعدادي', PREPARATORY_3: 'ثالث إعدادي',
        SECONDARY_1: 'أول ثانوي', SECONDARY_2: 'ثاني ثانوي', SECONDARY_3: 'ثالث ثانوي',
    };

    // The selected course object (to show its parts)
    const selectedCourse = coursesWithParts.find(c => c.id === selectedCourseId);

    // ── Wallet Credit ──────────────────────────────────────────────────────────
    const handleCredit = async () => {
        const amount = parseFloat(creditAmount);
        if (!amount || amount <= 0 || !creditModal.student) return;
        setCrediting(true);
        setCreditResult(null);
        try {
            const result = await fetchAPI('/wallet/admin-credit', {
                method: 'POST',
                body: JSON.stringify({ userId: creditModal.student.id, amount }),
            });
            setCreditResult({ ok: true, msg: result.message || 'تم الشحن بنجاح!' });
            setCreditAmount('');
        } catch (err: any) {
            setCreditResult({ ok: false, msg: err.message || 'فشل الشحن' });
        } finally {
            setCrediting(false);
        }
    };

    // ── Direct Enroll (full course OR specific part) ────────────────────────────
    const handleEnroll = async () => {
        if (!enrollModal.student) return;
        if (enrollType === 'full' && !selectedCourseId) return;
        if (enrollType === 'part' && (!selectedCourseId || !selectedPartId)) return;

        setEnrolling(true);
        setEnrollResult(null);
        try {
            if (enrollType === 'full') {
                await fetchAPI('/enrollments/admin-enroll', {
                    method: 'POST',
                    body: JSON.stringify({ userId: enrollModal.student.id, courseId: selectedCourseId }),
                });
                setEnrollResult({ ok: true, msg: 'تم تسجيل الطالب في الكورس كاملاً بنجاح! ✅' });
            } else {
                await fetchAPI('/enrollments/admin-enroll-part', {
                    method: 'POST',
                    body: JSON.stringify({ userId: enrollModal.student.id, partId: selectedPartId }),
                });
                const partName = selectedCourse?.parts?.find((p: any) => p.id === selectedPartId)?.title || 'الشهر';
                setEnrollResult({ ok: true, msg: `تم تسجيل الطالب في "${partName}" بنجاح! ✅` });
            }
            setSelectedCourseId('');
            setSelectedPartId('');
        } catch (err: any) {
            const msg = err.message || 'فشل التسجيل';
            if (msg.includes('already') || msg.includes('مسجل') || msg.includes('مشترك')) {
                setEnrollResult({ ok: true, msg: 'الطالب مسجّل بالفعل في هذا الكورس/الشهر ✅' });
            } else {
                setEnrollResult({ ok: false, msg });
            }
        } finally {
            setEnrolling(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <Loader2 className="w-10 h-10 animate-spin text-teal-600" />
            </div>
        );
    }

    return (
        <div className="container mx-auto p-4 md:p-8 max-w-[1600px] font-sans" dir="rtl">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-8 mt-2">
                <div className="flex flex-col">
                    <h2 className="text-[22px] font-extrabold text-slate-800 mb-1 border-r-4 border-teal-600 pr-3">
                        إدارة الطلاب
                    </h2>
                    <p className="text-slate-500 text-sm font-medium pr-4 mt-2">
                        {students.length} طالب مسجل في منصتك حالياً
                    </p>
                </div>
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <Link
                        href="/dashboard/exemptions"
                        className="inline-flex items-center gap-2 px-4 py-3 bg-teal-50 hover:bg-teal-100 text-teal-700 font-extrabold text-xs rounded-2xl border border-teal-200 shadow-sm transition-all shrink-0"
                    >
                        <HeartHandshake size={16} />
                        طلبات الإعفاء والتخفيض
                    </Link>
                    <div className="relative w-full md:w-80 shrink-0">
                        <Search className="absolute right-4 top-3 text-slate-400 w-5 h-5 pointer-events-none" />
                        <input
                            type="text"
                            placeholder="ابحث باسم الطالب، الايميل، أو الموبايل..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="w-full pr-12 pl-4 py-3 bg-white border border-slate-200 rounded-[1.25rem] text-sm font-medium focus:ring-2 focus:ring-teal-500 focus:border-teal-500 shadow-sm transition-all outline-none"
                        />
                    </div>
                </div>
            </div>

            {filtered.length === 0 ? (
                <div className="bg-white rounded-[1.5rem] border border-slate-200 shadow-sm p-12 flex flex-col justify-center items-center text-center mt-8">
                    <div className="w-24 h-24 bg-teal-50 rounded-full flex items-center justify-center mb-6 text-teal-600">
                        <Users size={40} />
                    </div>
                    <h3 className="text-2xl font-bold text-slate-800 mb-3">
                        {search ? 'لم يتم العثور على طالب يطابق بحثك' : 'لا يوجد طلاب مسجلين بعد'}
                    </h3>
                    <p className="text-slate-500 font-medium max-w-md">
                        {search ? 'حاول استخدام كلمات بحث أخرى أو رقم الهاتف.' : 'بمجرد تسجيل الطلاب في المنصة الخاصة بك سيظهرون في هذه القائمة.'}
                    </p>
                </div>
            ) : (
                <div className="bg-white rounded-[1.25rem] border border-slate-200 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto pb-4">
                        <table className="w-full min-w-[800px] text-right">
                            <thead className="bg-slate-50 border-b border-slate-100">
                                <tr>
                                    <th className="p-5 text-sm font-bold text-slate-600 whitespace-nowrap">اسم الطالب</th>
                                    <th className="p-5 text-sm font-bold text-slate-600 hidden md:table-cell whitespace-nowrap">المرحلة الدراسية</th>
                                    <th className="p-5 text-sm font-bold text-slate-600 hidden lg:table-cell whitespace-nowrap">الهاتف</th>
                                    <th className="p-5 text-sm font-bold text-slate-600 text-center whitespace-nowrap">الكورسات المشترك بها</th>
                                    <th className="p-5 text-sm font-bold text-slate-600 text-center whitespace-nowrap">إجراءات سريعة</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filtered.map(student => (
                                    <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="p-5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-12 h-12 rounded-xl bg-teal-100 flex items-center justify-center text-teal-700 font-bold text-lg shrink-0 shadow-sm">
                                                    {student.name?.[0]?.toUpperCase() || '?'}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-800 text-sm">{student.name || 'بدون اسم'}</p>
                                                    <p className="text-xs font-medium text-slate-500 flex items-center gap-1 mt-1">
                                                        <Mail size={12} className="text-slate-400" />{student.email}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-5 hidden md:table-cell">
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200">
                                                <GraduationCap size={14} className="text-slate-400" />
                                                {gradeLabel[student.gradeLevel] || student.gradeLevel || 'غير محدد'}
                                            </span>
                                        </td>
                                        <td className="p-5 hidden lg:table-cell text-sm font-medium text-slate-600">
                                            {student.phone ? (
                                                <span className="flex items-center gap-1.5"><Phone size={14} className="text-slate-400" />{student.phone}</span>
                                            ) : '—'}
                                        </td>
                                        <td className="p-5 text-center">
                                            <span className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-50 border border-teal-100 text-teal-700 text-xs font-bold">
                                                <BookOpen size={14} />{student._count?.enrollments || 0} كورسات
                                            </span>
                                        </td>
                                        <td className="p-5 text-center">
                                            <div className="flex justify-center gap-2">
                                                <button
                                                    onClick={() => {
                                                        setEnrollModal({ open: true, student });
                                                        setEnrollResult(null);
                                                        setSelectedCourseId('');
                                                        setSelectedPartId('');
                                                        setEnrollType('full');
                                                    }}
                                                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-blue-50 text-blue-700 border border-blue-100 hover:bg-blue-100 rounded-lg text-xs font-bold transition-colors"
                                                >
                                                    <UserPlus size={14} />
                                                    تسجيل في كورس
                                                </button>
                                                <button
                                                    onClick={() => { setCreditModal({ open: true, student }); setCreditResult(null); setCreditAmount(''); }}
                                                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-50 text-emerald-700 border border-emerald-100 hover:bg-emerald-100 rounded-lg text-xs font-bold transition-colors"
                                                >
                                                    <Wallet size={14} />
                                                    شحن رصيد
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* ── Direct Enroll Modal ───────────────────────────────────────────── */}
            {enrollModal.open && enrollModal.student && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-[1.5rem] shadow-2xl w-full max-w-lg p-8 border border-slate-200" dir="rtl">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center border border-blue-100">
                                    <UserPlus size={24} className="text-blue-600" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-800 text-lg">تسجيل مباشر في كورس</h3>
                                    <p className="text-sm font-medium text-slate-500">{enrollModal.student.name || enrollModal.student.email}</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setEnrollModal({ open: false, student: null })}
                                className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-50 border border-slate-200 hover:bg-slate-100 transition-colors text-slate-500"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {enrollResult && (
                            <div className={`p-4 rounded-xl mb-6 flex items-center gap-3 border ${enrollResult.ok ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 'bg-red-50 border-red-100 text-red-600'}`}>
                                <CheckCircle size={20} className="shrink-0" />
                                <p className="text-sm font-bold leading-relaxed">{enrollResult.msg}</p>
                            </div>
                        )}

                        {/* ── Toggle: Full Course vs Specific Month ── */}
                        <div className="flex gap-3 mb-6">
                            <button
                                onClick={() => { setEnrollType('full'); setSelectedPartId(''); }}
                                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm border-2 transition-all ${enrollType === 'full' ? 'bg-blue-600 border-blue-600 text-white shadow-md' : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300'}`}
                            >
                                <BookMarked size={16} />
                                الكورس كاملاً
                            </button>
                            <button
                                onClick={() => setEnrollType('part')}
                                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm border-2 transition-all ${enrollType === 'part' ? 'bg-purple-600 border-purple-600 text-white shadow-md' : 'bg-white border-slate-200 text-slate-600 hover:border-purple-300'}`}
                            >
                                <CalendarDays size={16} />
                                شهر واحد فقط
                            </button>
                        </div>

                        {/* ── Course selector ── */}
                        <div className="mb-4">
                            <label className="block text-sm font-bold text-slate-700 mb-2">
                                اختر الكورس
                            </label>
                            <select
                                value={selectedCourseId}
                                onChange={e => { setSelectedCourseId(e.target.value); setSelectedPartId(''); }}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-slate-800 font-medium"
                            >
                                <option value="">-- اختر الكورس --</option>
                                {coursesWithParts.map((c: any) => (
                                    <option key={c.id} value={c.id}>
                                        {c.title} {c.price > 0 ? `(${c.price} ج.م)` : '(مجاني)'}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* ── Part selector (only when "part" mode and course selected) ── */}
                        {enrollType === 'part' && selectedCourseId && (
                            <div className="mb-6">
                                <label className="block text-sm font-bold text-slate-700 mb-2">
                                    اختر الشهر / الجزء
                                </label>
                                {selectedCourse?.parts?.length > 0 ? (
                                    <div className="grid grid-cols-2 gap-3">
                                        {selectedCourse.parts.map((part: any) => (
                                            <button
                                                key={part.id}
                                                onClick={() => setSelectedPartId(part.id)}
                                                className={`flex flex-col items-start p-3 rounded-xl border-2 font-bold text-sm transition-all text-right ${selectedPartId === part.id ? 'bg-purple-600 border-purple-600 text-white' : 'bg-white border-slate-200 text-slate-700 hover:border-purple-300'}`}
                                            >
                                                <span className="flex items-center gap-1.5 mb-1">
                                                    <CalendarDays size={14} />
                                                    {part.title}
                                                </span>
                                                <span className={`text-xs font-medium ${selectedPartId === part.id ? 'text-purple-100' : 'text-slate-400'}`}>
                                                    {Number(part.price) === 0 ? 'مجاني' : `${part.price} ج.م`}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-700 text-sm font-bold text-center">
                                        ⚠️ هذا الكورس لا يحتوي على شهور/أجزاء منفصلة
                                    </div>
                                )}
                            </div>
                        )}

                        {enrollType === 'full' && <div className="mb-6" />}

                        <button
                            onClick={handleEnroll}
                            disabled={
                                enrolling ||
                                !selectedCourseId ||
                                (enrollType === 'part' && !selectedPartId) ||
                                (enrollType === 'part' && selectedCourse?.parts?.length === 0)
                            }
                            className={`w-full py-3.5 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-2 ${enrollType === 'part' ? 'bg-purple-600 hover:bg-purple-700' : 'bg-blue-600 hover:bg-blue-700'}`}
                        >
                            {enrolling ? <Loader2 size={20} className="animate-spin" /> : <UserPlus size={20} />}
                            {enrolling ? 'جاري التنفيذ...' : enrollType === 'full' ? 'تسجيل في الكورس كاملاً' : 'تسجيل في الشهر المحدد'}
                        </button>

                        <p className="text-xs font-medium text-slate-400 text-center mt-4">
                            هذا الإجراء مجاني ويستخدم من قِبل الإدارة كهدية أو تصحيح مسار.
                        </p>
                    </div>
                </div>
            )}

            {/* ── Credit Wallet Modal ───────────────────────────────────────────── */}
            {creditModal.open && creditModal.student && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-[1.5rem] shadow-2xl w-full max-w-md p-8 border border-slate-200" dir="rtl">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center">
                                    <Wallet size={24} className="text-emerald-600" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-800 text-lg">شحن رصيد المحفظة</h3>
                                    <p className="text-sm font-medium text-slate-500">{creditModal.student.name || creditModal.student.email}</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setCreditModal({ open: false, student: null })}
                                className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-50 border border-slate-200 hover:bg-slate-100 transition-colors text-slate-500"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {creditResult && (
                            <div className={`p-4 rounded-xl mb-6 flex items-center gap-3 border ${creditResult.ok ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 'bg-red-50 border-red-100 text-red-600'}`}>
                                <CheckCircle size={20} className="shrink-0" />
                                <p className="text-sm font-bold leading-relaxed">{creditResult.msg}</p>
                            </div>
                        )}

                        <div className="mb-6">
                            <label className="block text-sm font-bold text-slate-700 mb-2">قيمة الشحن (جنية مصري)</label>
                            <input
                                type="number"
                                min="1"
                                placeholder="أدخل المبلغ..."
                                value={creditAmount}
                                onChange={e => setCreditAmount(e.target.value)}
                                className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-xl text-center text-2xl font-black text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                                onKeyDown={e => e.key === 'Enter' && handleCredit()}
                            />
                        </div>

                        <div className="grid grid-cols-4 gap-3 mb-8">
                            {[50, 100, 200, 500].map(amt => (
                                <button
                                    key={amt}
                                    onClick={() => setCreditAmount(String(amt))}
                                    className={`py-2 rounded-xl text-sm font-bold border transition-all ${creditAmount === String(amt) ? 'bg-emerald-600 border-emerald-600 text-white shadow-md' : 'bg-white border-slate-200 text-slate-600 hover:border-emerald-300 hover:text-emerald-700'}`}
                                >
                                    {amt}
                                </button>
                            ))}
                        </div>

                        <button
                            onClick={handleCredit}
                            disabled={!creditAmount || parseFloat(creditAmount) <= 0 || crediting}
                            className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
                        >
                            {crediting ? <Loader2 size={20} className="animate-spin" /> : <Wallet size={20} />}
                            {crediting ? 'جاري التنفيذ...' : `شراء باقة ${creditAmount || 0} ج.م`}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
