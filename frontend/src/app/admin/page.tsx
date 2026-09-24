'use client';

import { useEffect, useState } from 'react';
import {
    Users, BookOpen, DollarSign, TrendingUp,
    Activity, X, Calendar, Server, MoreHorizontal, Loader2, Search, Trash2,
    MessageCircle, Power
} from 'lucide-react';
import { fetchAPI } from '../../lib/api';
import { format } from 'date-fns';

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState<'overview' | 'applications' | 'instructors'>('overview');
    const [stats, setStats] = useState<any>(null);
    const [requests, setRequests] = useState<any[]>([]);
    const [tenants, setTenants] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const [activatingTenant, setActivatingTenant] = useState<any>(null); // For modal
    const [activationDates, setActivationDates] = useState({ start: '', end: '' });

    useEffect(() => {
        loadData();
    }, []);

    async function loadData() {
        setLoading(true);
        try {
            const [statsData, requestsData] = await Promise.all([
                fetchAPI('/admin/stats'),
                fetchAPI('/admin/teacher-requests'),
            ]);
            setStats(statsData);
            setRequests(requestsData);
        } catch (error) {
            console.error("Failed to load data", error);
        } finally {
            setLoading(false);
        }
    }

    const handleSendTeacherWhatsapp = async (teacher: any) => {
        const phone = teacher.phone || teacher.mobileNumber;
        if (!phone) {
            alert('❌ لا يوجد رقم هاتف مسجل لهذا المعلم');
            return;
        }

        const name = teacher.name || 'المعلم';
        const subdomain = (teacher.domain || teacher.subdomain || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
        const platformUrl = subdomain ? `https://${subdomain}.alshateracademy.com` : 'https://alshateracademy.com';

        const welcomeText = `🎉 *أهلاً بك في أكاديمية الشاطر!*\n\nأهلاً وسهلاً بك أستاذ/ة *${name}* 🌟\nيسعدنا إبلاغك بأنه تم قبولك وتفعيل منصتك التعليمية بنجاح! 🚀\n\n🔗 رابط المنصة التعليمية:\n${platformUrl}\n\nنتمنى لك مسيرة تعليمية ملهمة وموفقة! 📚✨`;

        const cleanNumber = phone.replace(/\D/g, '');
        const formatted = cleanNumber.startsWith('01') ? '2' + cleanNumber : cleanNumber;

        const sendViaServer = confirm(
            `هل تريد إرسال رسالة الترحيب والقبول عبر واتساب للمعلم "${name}" (${phone})؟\n\n• اضغط "موافق" للإرسال التلقائي عبر خادم الواتساب.\n• اضغط "إلغاء" لفتح محادثة واتساب ويب مباشرة.`
        );

        if (sendViaServer) {
            try {
                const res = await fetchAPI('/whatsapp/send-teacher-welcome', {
                    method: 'POST',
                    body: JSON.stringify({
                        phone,
                        name,
                        subdomain,
                    })
                });
                alert(res.message || '✅ تم إرسال رسالة الواتساب بنجاح');
            } catch (error: any) {
                window.open(`https://wa.me/${formatted}?text=${encodeURIComponent(welcomeText)}`, '_blank');
            }
        } else {
            window.open(`https://wa.me/${formatted}?text=${encodeURIComponent(welcomeText)}`, '_blank');
        }
    };

    // Placeholder for activation
    const handleActivate = async (e: React.FormEvent) => {
        e.preventDefault();
        alert(`Activating tenant ${activatingTenant.id} from ${activationDates.start} to ${activationDates.end}`);
        setActivatingTenant(null);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-20" dir="rtl">
            <div className="flex items-end justify-between border-b border-slate-200 pb-4 mb-8">
                <div>
                    <h1 className="text-3xl font-black text-slate-800 mb-2">لوحة تحكم الإدارة العُليا</h1>
                    <p className="text-slate-500 font-medium">إدارة شاملة لجميع المعلمين، الاشتراكات، وحالة المنصة.</p>
                </div>
                <div className="flex gap-2 bg-slate-100 p-1 rounded-2xl">
                    <button
                        onClick={() => setActiveTab('overview')}
                        className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${activeTab === 'overview' ? 'bg-white text-indigo-600 shadow-sm shadow-slate-200/50' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        نظرة عامة
                    </button>
                    <button
                        onClick={() => setActiveTab('applications')}
                        className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 flex items-center gap-2 ${activeTab === 'applications' ? 'bg-white text-indigo-600 shadow-sm shadow-slate-200/50' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        طلبات الانضمام
                        {requests.filter(r => r.status === 'PENDING').length > 0 && (
                            <span className="px-2 py-0.5 bg-red-100 text-red-600 rounded-lg text-xs">
                                {requests.filter(r => r.status === 'PENDING').length} جديد
                            </span>
                        )}
                    </button>
                    <button
                        onClick={() => setActiveTab('instructors')}
                        className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${activeTab === 'instructors' ? 'bg-white text-indigo-600 shadow-sm shadow-slate-200/50' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        إدارة المعلمين
                    </button>
                </div>
            </div>

            {activeTab === 'overview' && (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <StatCard title="إجمالي المعلمين" value={stats?.totalTeachers || 0} icon={Users} color="bg-blue-500" />
                        <StatCard title="الكورسات النشطة" value={stats?.totalCourses || 0} icon={BookOpen} color="bg-violet-500" />
                        <StatCard title="إجمالي الطلاب" value={stats?.totalUsers || 0} icon={Activity} color="bg-orange-500" />
                        <StatCard title="الأرباح المتوقعة" value={`${(stats?.revenue || 0).toLocaleString()} ج.م`} icon={DollarSign} color="bg-emerald-500" />
                    </div>
                </>
            )}

            {activeTab === 'applications' && (
                <div className="bg-white rounded-[1.5rem] border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                        <h3 className="font-extrabold text-lg text-slate-800">طلبات انضمام المعلمين المفتوحة</h3>
                        <div className="relative">
                            <Search className="absolute right-3.5 top-3 text-slate-400 w-4 h-4" />
                            <input
                                type="text"
                                placeholder="بحث في الطلبات..."
                                className="pr-10 pl-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium outline-none w-72 text-right focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                            />
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-right text-sm">
                            <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500">
                                <tr>
                                    <th className="px-6 py-4 font-medium">مقدم الطلب</th>
                                    <th className="px-6 py-4 font-medium">المادة والمراحل</th>
                                    <th className="px-6 py-4 font-medium">رابط المنصة</th>
                                    <th className="px-6 py-4 font-medium">تاريخ الطلب</th>
                                    <th className="px-6 py-4 font-medium">الحالة</th>
                                    <th className="px-6 py-4 font-medium text-left">الإجراءات</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                                {requests.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-12 text-center text-slate-500">لا توجد طلبات جديدة.</td>
                                    </tr>
                                ) : requests.map((req) => (
                                    <tr key={req.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold">
                                                    {req.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <div className="font-medium">{req.name}</div>
                                                    <div className="text-slate-500 text-xs">{req.email}</div>
                                                    <div className="text-slate-500 text-xs">{req.phone}</div>
                                                    {req.adminNotes && (
                                                        <div className="text-indigo-600 dark:text-indigo-400 text-xs font-semibold mt-0.5">
                                                            {req.adminNotes}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="font-medium">{req.subject}</div>
                                            <div className="flex gap-1 mt-1">
                                                {Array.isArray(req.grades) && req.grades.map((g: string) => (
                                                    <span key={g} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-700 rounded text-xs text-slate-600 dark:text-slate-400 font-medium">
                                                        {g === 'PREPARATORY' ? 'إعدادي' : g === 'SECONDARY' ? 'ثانوي' : g}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <a
                                                href={`http://${req.domain}.${process.env.NODE_ENV === 'production' ? 'alshateracademy.com' : 'localhost:3000'}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="font-mono text-xs bg-slate-100 dark:bg-slate-900 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 hover:text-indigo-600 hover:border-indigo-300 transition-colors"
                                            >
                                                {req.domain}.{process.env.NODE_ENV === 'production' ? 'alshateracademy.com' : 'localhost:3000'}
                                            </a>
                                        </td>
                                        <td className="px-6 py-4 text-slate-500">
                                            {format(new Date(req.createdAt), 'yyyy/MM/dd')}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${req.status === 'PENDING' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400' :
                                                req.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400' :
                                                    'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400'
                                                }`}>
                                                {req.status === 'PENDING' ? 'قيد الانتظار' : req.status === 'APPROVED' ? 'مفعل ومقبول ✅' : 'مرفوض'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-left">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => handleSendTeacherWhatsapp(req)}
                                                    className="p-2 bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors"
                                                    title="إرسال رسالة ترحيب وقبول عبر واتساب"
                                                >
                                                    <MessageCircle size={18} />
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

            {activeTab === 'instructors' && (
                <InstructorsTab />
            )}
        </div>
    );
}

function InstructorsTab() {
    const [instructors, setInstructors] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isIndexing, setIsIndexing] = useState(false);
    const [indexingTenant, setIndexingTenant] = useState<string | null>(null);
    const [showModal, setShowModal] = useState(false);


    // Form State
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        subject: '',
        domain: '',
        grades: [] as string[],
        nationality: 'egyptian' as 'egyptian' | 'sudanese',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Grade options per nationality
    const EGYPTIAN_GRADE_OPTIONS = [
        { key: 'PREPARATORY', label: 'المرحلة الإعدادية' },
        { key: 'SECONDARY', label: 'المرحلة الثانوية' },
        { key: 'AZHAR_PREP', label: 'الأزهر الإعدادي' },
        { key: 'AZHAR_SEC', label: 'الأزهر الثانوي' },
    ];
    const SUDANESE_GRADE_OPTIONS = [
        { key: 'SD_MIDDLE', label: 'المرحلة المتوسطة (الأول – الثالث متوسط)' },
        { key: 'SD_SECONDARY_SCIENCE', label: 'الثانوي – المسار العلمي' },
        { key: 'SD_SECONDARY_ARTS', label: 'الثانوي – المسار الأدبي' },
    ];
    const gradeOptions = formData.nationality === 'sudanese' ? SUDANESE_GRADE_OPTIONS : EGYPTIAN_GRADE_OPTIONS;

    useEffect(() => {
        loadInstructors();
    }, []);

    async function loadInstructors() {
        try {
            const data = await fetchAPI('/admin/tenants');
            setInstructors(data);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await fetchAPI('/admin/instructors', {
                method: 'POST',
                body: JSON.stringify(formData)
            });
            setShowModal(false);
            setFormData({ name: '', email: '', phone: '', password: '', subject: '', domain: '', grades: [], nationality: 'egyptian' });
            loadInstructors();
            alert('تم إضافة المعلم بنجاح');
        } catch (error: any) {
            alert(error.message || 'فشل إضافة المعلم');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id: string, name: string) => {
        if (!confirm(`هل أنت متأكد من حذف المنصة الخاصة بالمعلم ${name}؟ هذا الإجراء لا يمكن التراجع عنه وسيتم مسح كل بياناته.`)) return;

        try {
            await fetchAPI(`/admin/tenants/${id}/delete`, { method: 'POST' });
            loadInstructors();
            alert('تم مسح المنصة بنجاح.');
        } catch (error: any) {
            console.error(error);
            alert(error.message || 'فشل مسح المنصة.');
        }
    };

    const handleSyncSEO = async () => {
        if (!confirm('هل أنت متأكد من إرسال كل المدرسين الحاليين لمحركات البحث (Google و Bing) دفعة واحدة؟')) return;
        
        setIsIndexing(true);
        try {
            const data = await fetchAPI('/indexing/all-teachers', { method: 'POST' });
            alert(`✅ ${data.message || 'تم تحديث أرشفة المدرسين بنجاح'}`);
        } catch (error: any) {
            console.error(error);
            alert(`❌ فشل الأرشفة: ${error.message}`);
        } finally {
            setIsIndexing(false);
        }
    };

    const handleToggleTenant = async (id: string, currentActive: boolean, name: string) => {
        const action = currentActive ? 'إيقاف / قفل' : 'تشغيل / فتح';
        if (!confirm(`هل أنت متأكد من ${action} منصة المعلم "${name}"؟`)) return;

        try {
            await fetchAPI(`/admin/tenants/${id}/toggle-status`, { method: 'POST' });
            setInstructors(prev => prev.map(t => t.id === id ? { ...t, isActive: !currentActive } : t));
            alert(`✅ تم ${action} المنصة بنجاح`);
        } catch (error: any) {
            console.error(error);
            alert(`❌ فشل تغيير حالة المنصة: ${error.message}`);
        }
    };

    const handleSendTeacherWhatsapp = async (teacher: any) => {
        const phone = teacher.phone || teacher.mobileNumber;
        if (!phone) {
            alert('❌ لا يوجد رقم هاتف مسجل لهذا المعلم');
            return;
        }

        const name = teacher.name || 'المعلم';
        const subdomain = (teacher.domain || teacher.subdomain || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
        const platformUrl = subdomain ? `https://${subdomain}.alshateracademy.com` : 'https://alshateracademy.com';

        const welcomeText = `🎉 *أهلاً بك في أكاديمية الشاطر!*\n\nأهلاً وسهلاً بك أستاذ/ة *${name}* 🌟\nيسعدنا إبلاغك بأنه تم قبولك وتفعيل منصتك التعليمية بنجاح! 🚀\n\n🔗 رابط المنصة التعليمية:\n${platformUrl}\n\nنتمنى لك مسيرة تعليمية ملهمة وموفقة! 📚✨`;

        const cleanNumber = phone.replace(/\D/g, '');
        const formatted = cleanNumber.startsWith('01') ? '2' + cleanNumber : cleanNumber;

        const sendViaServer = confirm(
            `هل تريد إرسال رسالة الترحيب والقبول عبر واتساب للمعلم "${name}" (${phone})؟\n\n• اضغط "موافق" للإرسال التلقائي عبر خادم الواتساب.\n• اضغط "إلغاء" لفتح محادثة واتساب ويب مباشرة.`
        );

        if (sendViaServer) {
            try {
                const res = await fetchAPI('/whatsapp/send-teacher-welcome', {
                    method: 'POST',
                    body: JSON.stringify({
                        phone,
                        name,
                        subdomain,
                    })
                });
                alert(res.message || '✅ تم إرسال رسالة الواتساب بنجاح');
            } catch (error: any) {
                window.open(`https://wa.me/${formatted}?text=${encodeURIComponent(welcomeText)}`, '_blank');
            }
        } else {
            window.open(`https://wa.me/${formatted}?text=${encodeURIComponent(welcomeText)}`, '_blank');
        }
    };

    const handleSyncSingleSEO = async (subdomain: string, name: string) => {
        setIndexingTenant(subdomain);
        try {
            const data = await fetchAPI(`/indexing/teacher/${subdomain}`, { method: 'POST' });
            if (data.success) {
                alert(`✅ تم إرسال منصة المعلم ${name} بنجاح إلى جوجل ومحركات البحث!`);
            } else {
                throw new Error(data.message || 'خطأ غير معروف');
            }
        } catch (error: any) {
            console.error(error);
            alert(`❌ فشل أرشفة المعلم ${name}: ${error.message}`);
        } finally {
            setIndexingTenant(null);
        }
    };

    const toggleGrade = (grade: string) => {
        if (formData.grades.includes(grade)) {
            setFormData({ ...formData, grades: formData.grades.filter(g => g !== grade) });
        } else {
            setFormData({ ...formData, grades: [...formData.grades, grade] });
        }
    };

    const handleNationalityChange = (nat: 'egyptian' | 'sudanese') => {
        setFormData({ ...formData, nationality: nat, grades: [] });
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold dark:text-white">إدارة المعلمين</h2>
                <div className="flex gap-3">
                    <button
                        onClick={handleSyncSEO}
                        disabled={isIndexing}
                        className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors"
                    >
                        {isIndexing ? <Loader2 className="animate-spin w-5 h-5" /> : <Activity size={20} />}
                        فهرسة جميع المعلمين
                    </button>
                    <button
                        onClick={() => setShowModal(true)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors"
                    >
                        <Users size={20} />
                        إضافة معلم جديد
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-[1.5rem] border border-slate-200 shadow-sm overflow-hidden mt-6">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
                        <tr>
                            <th className="px-6 py-4 font-bold text-right text-slate-600">المعلم</th>
                            <th className="px-6 py-4 font-bold text-right text-slate-600">المادة</th>
                            <th className="px-6 py-4 font-bold text-right text-slate-600">الرابط الفرعي (Subdomain)</th>
                            <th className="px-6 py-4 font-bold text-right text-slate-600">مشترك منذ</th>
                            <th className="px-6 py-4 font-bold text-right text-slate-600">الحالة</th>
                            <th className="px-6 py-4 font-bold text-left text-slate-600">الإجراءات</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {instructors.map((instructor) => (
                            <tr key={instructor.id} className="hover:bg-slate-50 transition-colors">
                                <td className="px-6 py-4 text-right">
                                    <div className="font-extrabold text-slate-800">{instructor.name}</div>
                                    <div className="text-xs text-slate-500 font-medium">{instructor.mobileNumber}</div>
                                </td>
                                <td className="px-6 py-4 text-right font-medium text-slate-700">
                                    {instructor.subject || '-'}
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <a
                                        href={`http://${instructor.subdomain}.${process.env.NODE_ENV === 'production' ? 'alshateracademy.com' : 'localhost:3000'}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="font-mono text-xs bg-slate-100/80 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:text-indigo-600 hover:border-indigo-300 transition-colors font-medium text-slate-600"
                                    >
                                        {instructor.subdomain}.{process.env.NODE_ENV === 'production' ? 'alshateracademy.com' : 'localhost:3000'}
                                    </a>
                                </td>
                                <td className="px-6 py-4 text-right font-medium text-slate-500">
                                    {new Date(instructor.createdAt).toLocaleDateString('en-US')}
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${instructor.isActive ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-red-50 text-red-600 border border-red-100'}`}>
                                        {instructor.isActive ? 'نشط' : 'غير نشط'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-left">
                                    <div className="flex items-center gap-2 justify-end">
                                        <button
                                            onClick={() => handleToggleTenant(instructor.id, instructor.isActive, instructor.name)}
                                            className={`px-3 py-1.5 rounded-xl transition-all font-bold text-xs flex items-center gap-1.5 shadow-sm ${
                                                instructor.isActive
                                                    ? 'bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200'
                                                    : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200'
                                            }`}
                                            title={instructor.isActive ? 'قفل / إيقاف المنصة' : 'تشغيل / تفعيل المنصة'}
                                        >
                                            <Power size={14} />
                                            <span>{instructor.isActive ? 'قفل المنصة' : 'تشغيل المنصة'}</span>
                                        </button>

                                        <button
                                            onClick={() => handleSendTeacherWhatsapp({
                                                name: instructor.name,
                                                phone: instructor.mobileNumber,
                                                subdomain: instructor.subdomain,
                                            })}
                                            className="p-2 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-xl transition-colors border border-emerald-200"
                                            title="إرسال رسالة ترحيب وقبول عبر واتساب"
                                        >
                                            <MessageCircle size={18} />
                                        </button>

                                        <button
                                            onClick={() => handleSyncSingleSEO(instructor.subdomain, instructor.name)}
                                            disabled={indexingTenant === instructor.subdomain}
                                            className="text-emerald-600 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 p-2 rounded-xl transition-colors disabled:opacity-50"
                                            title="فهرسة SEO"
                                        >
                                            {indexingTenant === instructor.subdomain ? (
                                                <Loader2 size={18} className="animate-spin" />
                                            ) : (
                                                <Activity size={18} />
                                            )}
                                        </button>
                                        <a
                                            href={`/admin/tenants/${instructor.id}`}
                                            className="text-indigo-600 hover:text-indigo-800 font-bold text-sm bg-indigo-50 px-4 py-2 rounded-xl hover:bg-indigo-100 transition-colors"
                                        >
                                            إدارة
                                        </a>
                                        <button
                                            onClick={() => handleDelete(instructor.id, instructor.name)}
                                            className="text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 p-2 rounded-xl transition-colors"
                                            title="مسح المنصة"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {instructors.length === 0 && !isLoading && (
                    <div className="p-12 text-center text-slate-500 font-medium">لا يوجد معلمين حالياً</div>
                )}
            </div>

            {/* Add Instructor Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-fade-in" dir="rtl">
                        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900">
                            <h3 className="text-lg font-bold">إضافة معلم جديد</h3>
                            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X size={24} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1.5">الاسم</label>
                                    <input
                                        type="text" required
                                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-lg border focus:ring-2 focus:ring-indigo-500"
                                        value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1.5">رقم الهاتف</label>
                                    <input
                                        type="tel" required
                                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-lg border focus:ring-2 focus:ring-indigo-500"
                                        value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1.5">البريد الإلكتروني</label>
                                <input
                                    type="email" required
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-lg border focus:ring-2 focus:ring-indigo-500"
                                    value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1.5">كلمة المرور</label>
                                    <input
                                        type="password" required
                                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-lg border focus:ring-2 focus:ring-indigo-500"
                                        value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1.5">المادة</label>
                                    <input
                                        type="text" required
                                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-lg border focus:ring-2 focus:ring-indigo-500"
                                        value={formData.subject} onChange={e => setFormData({ ...formData, subject: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1.5">الرابط الفرعي (Subdomain)</label>
                                <div className="flex gap-2 items-center" dir="ltr">
                                    <span className="text-slate-500 text-sm font-medium">alshateracademy.com/</span>
                                    <input
                                        type="text" required
                                        className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-lg border focus:ring-2 focus:ring-indigo-500"
                                        placeholder="mr-ahmed"
                                        value={formData.domain} onChange={e => setFormData({ ...formData, domain: e.target.value.toLowerCase().replace(/[^a-z-]/g, '') })}
                                    />
                                </div>
                            </div>

                            {/* Nationality Toggle */}
                            <div>
                                <label className="block text-sm font-medium mb-2">الجنسية</label>
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => handleNationalityChange('egyptian')}
                                        className={`flex items-center justify-center gap-2 p-2.5 rounded-lg border-2 font-bold text-sm transition-all ${
                                            formData.nationality === 'egyptian'
                                                ? 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
                                                : 'border-slate-200 dark:border-slate-700 text-slate-500'
                                        }`}
                                    >
                                        🇪🇬 مصري
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleNationalityChange('sudanese')}
                                        className={`flex items-center justify-center gap-2 p-2.5 rounded-lg border-2 font-bold text-sm transition-all ${
                                            formData.nationality === 'sudanese'
                                                ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                                                : 'border-slate-200 dark:border-slate-700 text-slate-500'
                                        }`}
                                    >
                                        🇸🇩 سوداني
                                    </button>
                                </div>
                            </div>

                            {/* Grade checkboxes */}
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    المراحل الدراسية
                                    {formData.nationality === 'sudanese' && (
                                        <span className="mr-2 text-xs text-green-600 font-normal">(المنهج السوداني)</span>
                                    )}
                                </label>
                                <div className="space-y-2">
                                    {gradeOptions.map(grade => (
                                        <label key={grade.key} className={`flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer transition-all ${
                                            formData.grades.includes(grade.key)
                                                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                                                : 'border-slate-200 dark:border-slate-700'
                                        }`}>
                                            <input
                                                type="checkbox"
                                                checked={formData.grades.includes(grade.key)}
                                                onChange={() => toggleGrade(grade.key)}
                                                className="w-4 h-4 rounded text-indigo-600"
                                            />
                                            <span className="text-sm">{grade.label}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="pt-4 flex gap-4">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 py-3 rounded-xl border border-slate-200 dark:border-slate-700 font-bold hover:bg-slate-50 dark:hover:bg-slate-800"
                                >
                                    إلغاء
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 flex justify-center items-center gap-2"
                                >
                                    {isSubmitting ? <Loader2 className="animate-spin" /> : 'إنشاء الحساب'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Keeping StatCard for use elsewhere in file if needed, but not in this component */}
        </div>
    );
}

function StatCard({ title, value, icon: Icon, color }: any) {
    const isIndigo = color.includes('indigo') || color.includes('slate') || color.includes('blue');
    const colorSplit = color.split('-')[1] || 'slate';
    const bgClass = `bg-${colorSplit}-50`;
    const iconColor = `text-${colorSplit}-600`;
    const borderColor = `border-${colorSplit}-200`;

    return (
        <div className={`bg-white p-6 rounded-[1.25rem] border ${borderColor} shadow-sm overflow-hidden flex items-center gap-5 hover:-translate-y-1 transition-transform duration-300 relative group`}>
            <div className={`w-16 h-16 rounded-[1rem] flex items-center justify-center shrink-0 border border-dashed ${bgClass} border-${colorSplit}-300 relative z-10`}>
                <Icon size={28} className={iconColor} />
            </div>
            <div className="relative z-10">
                <p className="text-slate-500 text-sm font-bold mb-1.5">{title}</p>
                <h3 className="text-3xl font-black text-slate-800 tracking-tight">{value}</h3>
            </div>
            <div className={`absolute -bottom-4 -left-4 p-8 opacity-[0.03] group-hover:opacity-[0.05] transition-opacity ${iconColor} z-0`}>
                <Icon size={120} />
            </div>
        </div>
    );
}
