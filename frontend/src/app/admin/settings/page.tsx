'use client';

import { useState, useEffect } from 'react';
import { 
    Settings, AlertTriangle, Trash2, Loader2, UserPlus, Shield, 
    KeyRound, CheckCircle2, Phone, Mail, User, ShieldCheck, Headphones, Video, UserCheck
} from 'lucide-react';
import { fetchAPI } from '../../../lib/api';

export default function AdminSettingsPage() {
    const [activeTab, setActiveTab] = useState<'team' | 'danger'>('team');
    const [team, setTeam] = useState<any[]>([]);
    const [loadingTeam, setLoadingTeam] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);

    // Form state for creating employee
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        role: 'EMPLOYEE',
        permissionPreset: 'call_center' // 'call_center' | 'course_manager' | 'teacher_approver' | 'custom'
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Change Password Modal
    const [changePwUser, setChangePwUser] = useState<any | null>(null);
    const [newPassword, setNewPassword] = useState('');
    const [masterCode, setMasterCode] = useState('');
    const [changingPw, setChangingPw] = useState(false);

    // Factory Reset State
    const [deleteText, setDeleteText] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        loadTeam();
    }, []);

    async function loadTeam() {
        setLoadingTeam(true);
        try {
            const data = await fetchAPI('/admin/team');
            setTeam(data);
        } catch (error) {
            console.error('Failed to load team', error);
        } finally {
            setLoadingTeam(false);
        }
    }

    const handleCreateEmployee = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmedName = formData.name.trim();
        const trimmedEmail = formData.email.trim().toLowerCase();
        const trimmedPhone = formData.phone.trim();
        const password = formData.password;

        if (!trimmedName) {
            alert('❌ يرجى إدخال اسم الموظف');
            return;
        }
        if (!trimmedEmail) {
            alert('❌ يرجى إدخال البريد الإلكتروني');
            return;
        }
        if (!password || password.length < 6) {
            alert('❌ كلمة المرور يجب ألا تقل عن 6 أحرف');
            return;
        }

        setIsSubmitting(true);
        try {
            await fetchAPI('/admin/users', {
                method: 'POST',
                body: JSON.stringify({
                    name: trimmedName,
                    email: trimmedEmail,
                    phone: trimmedPhone || undefined,
                    password: password,
                    role: 'EMPLOYEE'
                })
            });
            alert('✅ تم إنشاء حساب الموظف بنجاح!');
            setShowCreateModal(false);
            setFormData({
                name: '',
                email: '',
                phone: '',
                password: '',
                role: 'EMPLOYEE',
                permissionPreset: 'call_center'
            });
            loadTeam();
        } catch (error: any) {
            console.error('Create employee error:', error);
            alert('❌ ' + (error.message || 'فشل إنشاء حساب الموظف'));
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!changePwUser) return;
        if (masterCode !== '500500') {
            alert('❌ رمز الحماية الرئيسي غير صحيح!');
            return;
        }
        setChangingPw(true);
        try {
            const res = await fetchAPI(`/admin/users/${changePwUser.id}/change-password`, {
                method: 'PATCH',
                body: JSON.stringify({ newPassword, masterCode })
            });
            alert(res.message || '✅ تم تغيير كلمة المرور بنجاح');
            setChangePwUser(null);
            setNewPassword('');
            setMasterCode('');
        } catch (error: any) {
            alert('❌ ' + (error.message || 'فشل تغيير كلمة المرور'));
        } finally {
            setChangingPw(false);
        }
    };

    const handleDeleteEmployee = async (employee: any) => {
        if (employee.role === 'SUPER_ADMIN') {
            alert('لا يمكن حذف حساب المدير العام الرئيسي');
            return;
        }
        if (!confirm(`هل أنت متأكد من حذف حساب "${employee.name || employee.email}"؟`)) return;

        try {
            await fetchAPI(`/admin/users/${employee.id}`, { method: 'DELETE' });
            alert('✅ تم حذف الحساب بنجاح');
            setTeam(prev => prev.filter(t => t.id !== employee.id));
        } catch (error: any) {
            alert('❌ ' + (error.message || 'فشل حذف الحساب'));
        }
    };

    const handleFactoryReset = async () => {
        if (deleteText !== 'DELETE_ALL') return;

        if (!confirm('هل أنت متأكد بنسبة 100% أنك تريد مسح كل المنصة؟ هذا الإجراء لا يمكن التراجع عنه أبداً.')) {
            return;
        }

        setIsDeleting(true);
        try {
            await fetchAPI('/admin/factory-reset', { method: 'DELETE' });
            alert('تم مسح جميع بيانات المنصة وعادت كأنها جديدة بنجاح!');
            setDeleteText('');
            window.location.reload();
        } catch (error: any) {
            console.error('Failed to factory reset', error);
            alert(error.message || 'حدث خطأ أثناء مسح المنصة');
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-20" dir="rtl">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
                <div className="flex items-center gap-4">
                    <div className="bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-2xl border border-indigo-100 dark:border-indigo-800/40">
                        <Settings size={32} className="text-indigo-600" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-slate-800 dark:text-white mb-1">إعدادات المنصة وإدارة الفريق</h1>
                        <p className="text-slate-500 font-medium">إنشاء مستخدمين بصلاحيات محددة (كول سنتر، إدارة الكورسات، مراجعة المعلمين).</p>
                    </div>
                </div>

                {/* Tab Switcher */}
                <div className="flex gap-2 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl shrink-0">
                    <button
                        onClick={() => setActiveTab('team')}
                        className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                            activeTab === 'team'
                                ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow-sm'
                                : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                        }`}
                    >
                        👥 فريق العمل والمشرفين
                    </button>
                    <button
                        onClick={() => setActiveTab('danger')}
                        className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                            activeTab === 'danger'
                                ? 'bg-red-50 dark:bg-red-900/20 text-red-600 shadow-sm'
                                : 'text-slate-500 hover:text-red-600'
                        }`}
                    >
                        ⚠️ منطقة الخطر
                    </button>
                </div>
            </div>

            {/* TAB 1: TEAM MANAGEMENT */}
            {activeTab === 'team' && (
                <div className="space-y-6">
                    <div className="flex justify-between items-center bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                        <div>
                            <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-1">المشرفين وموظفي الإدارة</h2>
                            <p className="text-sm text-slate-500">يمكنك هنا عمل يوزر وباسورد وتحديد دور ومسؤولية كل موظف</p>
                        </div>
                        <button
                            onClick={() => setShowCreateModal(true)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-3 rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-600/20 transition-all active:scale-95"
                        >
                            <UserPlus size={20} />
                            <span>إضافة موظف / مسؤول جديد</span>
                        </button>
                    </div>

                    {/* Roles Overview Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        <div className="bg-gradient-to-br from-indigo-50 to-white dark:from-slate-900 dark:to-slate-850 p-5 rounded-2xl border border-indigo-100 dark:border-slate-800 shadow-sm">
                            <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/40 rounded-xl flex items-center justify-center text-indigo-600 mb-3">
                                <Headphones size={24} />
                            </div>
                            <h3 className="font-bold text-slate-800 dark:text-white mb-1">مسؤول كول سنتر (Call Center)</h3>
                            <p className="text-xs text-slate-500 leading-relaxed">
                                متابعة بيانات الطلاب وأرقام أولياء الأمور، وإرسال رسائل الترحيب والمتابعة بالواتساب.
                            </p>
                        </div>

                        <div className="bg-gradient-to-br from-blue-50 to-white dark:from-slate-900 dark:to-slate-850 p-5 rounded-2xl border border-blue-100 dark:border-slate-800 shadow-sm">
                            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/40 rounded-xl flex items-center justify-center text-blue-600 mb-3">
                                <Video size={24} />
                            </div>
                            <h3 className="font-bold text-slate-800 dark:text-white mb-1">مسؤول رفع المحاضرات</h3>
                            <p className="text-xs text-slate-500 leading-relaxed">
                                إدارة وتنظيم الكورسات، إنشاء الأجزاء، رفع الفيديوهات والملفات واختبارات الدروس.
                            </p>
                        </div>

                        <div className="bg-gradient-to-br from-emerald-50 to-white dark:from-slate-900 dark:to-slate-850 p-5 rounded-2xl border border-emerald-100 dark:border-slate-800 shadow-sm">
                            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/40 rounded-xl flex items-center justify-center text-emerald-600 mb-3">
                                <UserCheck size={24} />
                            </div>
                            <h3 className="font-bold text-slate-800 dark:text-white mb-1">مسؤول قبول المعلمين</h3>
                            <p className="text-xs text-slate-500 leading-relaxed">
                                استعراض طلبات انضمام المدرسين، التحقق من بطاقات الهوية، وقبول وإنشاء منصاتهم.
                            </p>
                        </div>
                    </div>

                    {/* Team Members List */}
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                        <div className="p-5 border-b border-slate-100 dark:border-slate-800 font-bold text-slate-800 dark:text-white flex justify-between items-center">
                            <span>قائمة المشرفين المعتمدين ({team.length})</span>
                            {loadingTeam && <Loader2 size={20} className="animate-spin text-indigo-600" />}
                        </div>

                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {team.length === 0 && !loadingTeam ? (
                                <div className="p-12 text-center text-slate-500">لا يوجد موظفين حالياً</div>
                            ) : (
                                team.map((member) => (
                                    <div key={member.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg ${
                                                member.role === 'SUPER_ADMIN' 
                                                    ? 'bg-red-100 text-red-600 dark:bg-red-950/40 dark:text-red-400 border border-red-200' 
                                                    : 'bg-indigo-100 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400 border border-indigo-200'
                                            }`}>
                                                {member.name?.[0] || 'U'}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-extrabold text-slate-800 dark:text-white text-base">{member.name || 'موظف'}</span>
                                                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-black ${
                                                        member.role === 'SUPER_ADMIN'
                                                            ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                                            : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400'
                                                    }`}>
                                                        {member.role === 'SUPER_ADMIN' ? 'المدير العام الرئيسي' : 'موظف إدارة / مشرف'}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-4 mt-1.5 text-xs text-slate-500 font-medium">
                                                    <span className="flex items-center gap-1"><Mail size={14} /> {member.email}</span>
                                                    {member.phone && <span className="flex items-center gap-1" dir="ltr"><Phone size={14} /> {member.phone}</span>}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 justify-end">
                                            <button
                                                onClick={() => { setChangePwUser(member); setNewPassword(''); }}
                                                className="px-3.5 py-2 text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 dark:bg-amber-900/20 dark:text-amber-300 rounded-xl flex items-center gap-1.5 transition-colors"
                                            >
                                                <KeyRound size={14} />
                                                <span>تغيير الباسورد</span>
                                            </button>

                                            {member.role !== 'SUPER_ADMIN' && (
                                                <button
                                                    onClick={() => handleDeleteEmployee(member)}
                                                    className="px-3.5 py-2 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-300 rounded-xl flex items-center gap-1.5 transition-colors"
                                                >
                                                    <Trash2 size={14} />
                                                    <span>حذف</span>
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 2: DANGER ZONE */}
            {activeTab === 'danger' && (
                <div className="bg-red-50 dark:bg-red-900/10 border-2 border-red-200 dark:border-red-900/30 rounded-3xl p-8">
                    <div className="flex items-center gap-3 mb-4 text-red-600">
                        <AlertTriangle size={24} />
                        <h2 className="text-xl font-bold">منطقة الخطر (إعادة ضبط المصنع)</h2>
                    </div>
                    <p className="text-red-800/80 dark:text-red-300 text-sm mb-6 leading-relaxed">
                        تحذير: هذا الإجراء سيقوم بحذف <strong className="font-bold underline">كافة بيانات المنصة بالكامل</strong> (المعلمين، الطلاب، الكورسات، الدروس، الاختبارات، الدفعات، الاشتراك) باستثناء حسابك الحالي (الإدارة العليا). لا يمكن التراجع عن هذا الإجراء أبداً.
                    </p>

                    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-red-100 dark:border-red-900/20">
                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">
                            لتأكيد الحذف النهائي، يرجى كتابة <span className="font-mono bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-red-600 font-bold select-all">DELETE_ALL</span> في الخانة بالأسفل:
                        </label>
                        <div className="flex flex-col sm:flex-row gap-4 items-center">
                            <input
                                type="text"
                                placeholder="اكتب DELETE_ALL للتأكيد"
                                dir="ltr"
                                value={deleteText}
                                onChange={(e) => setDeleteText(e.target.value)}
                                className="flex-1 w-full px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all font-mono placeholder:font-sans"
                            />
                            <button
                                onClick={handleFactoryReset}
                                disabled={deleteText !== 'DELETE_ALL' || isDeleting}
                                className={`w-full sm:w-auto px-8 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all whitespace-nowrap ${deleteText === 'DELETE_ALL'
                                        ? 'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/20 active:scale-95 cursor-pointer'
                                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed border border-slate-200 dark:border-slate-700'
                                    }`}
                            >
                                {isDeleting ? (
                                    <Loader2 size={20} className="animate-spin" />
                                ) : (
                                    <Trash2 size={20} />
                                )}
                                احذف جميع بيانات المنصة
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* CREATE EMPLOYEE MODAL */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 dark:border-slate-800 animate-fade-in" dir="rtl">
                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-850">
                            <div>
                                <h3 className="text-xl font-black text-slate-800 dark:text-white">إضافة حساب موظف جديد</h3>
                                <p className="text-xs text-slate-500 mt-0.5">أنشئ حساباً لمساعدك وحدد له اسم الدخول وكلمة المرور</p>
                            </div>
                            <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600 text-2xl font-bold">&times;</button>
                        </div>

                        <form onSubmit={handleCreateEmployee} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                            <div>
                                <label className="block text-sm font-bold mb-1.5 text-slate-700 dark:text-slate-300">اسم الموظف / المسؤول</label>
                                <input
                                    type="text" required
                                    placeholder="مثال: أحمد محمد (خدمة العملاء)"
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                    value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold mb-1.5 text-slate-700 dark:text-slate-300">البريد الإلكتروني (يوزر الدخول)</label>
                                    <input
                                        type="email" required
                                        placeholder="support@academy.local"
                                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-left" dir="ltr"
                                        value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold mb-1.5 text-slate-700 dark:text-slate-300">رقم الهاتف</label>
                                    <input
                                        type="tel"
                                        placeholder="01xxxxxxxxx"
                                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-left" dir="ltr"
                                        value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-bold mb-1.5 text-slate-700 dark:text-slate-300">كلمة المرور</label>
                                <input
                                    type="password" required minLength={6}
                                    placeholder="أدخل كلمة مرور قوية (6 أحرف فأكثر)"
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                    value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })}
                                />
                            </div>

                            <div className="pt-2">
                                <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">طبيعة الاختصاص / الصلاحيات:</label>
                                <div className="space-y-2">
                                    <label className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                                        formData.permissionPreset === 'call_center'
                                            ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20'
                                            : 'border-slate-200 dark:border-slate-700'
                                    }`}>
                                        <input
                                            type="radio" name="preset"
                                            checked={formData.permissionPreset === 'call_center'}
                                            onChange={() => setFormData({ ...formData, permissionPreset: 'call_center' })}
                                            className="mt-1"
                                        />
                                        <div>
                                            <div className="font-bold text-sm text-slate-800 dark:text-white">🎧 كول سنتر وخدمة عملاء</div>
                                            <div className="text-xs text-slate-500">الاطلاع على الطلاب، إرسال رسائل وتنبيهات الواتساب ومتابعة الحضور</div>
                                        </div>
                                    </label>

                                    <label className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                                        formData.permissionPreset === 'course_manager'
                                            ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20'
                                            : 'border-slate-200 dark:border-slate-700'
                                    }`}>
                                        <input
                                            type="radio" name="preset"
                                            checked={formData.permissionPreset === 'course_manager'}
                                            onChange={() => setFormData({ ...formData, permissionPreset: 'course_manager' })}
                                            className="mt-1"
                                        />
                                        <div>
                                            <div className="font-bold text-sm text-slate-800 dark:text-white">📹 مسؤول محتوى وكورسات</div>
                                            <div className="text-xs text-slate-500">رفع وإدارة الكورسات، المحاضرات، الأجزاء والواجبات والاختبارات</div>
                                        </div>
                                    </label>

                                    <label className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                                        formData.permissionPreset === 'teacher_approver'
                                            ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20'
                                            : 'border-slate-200 dark:border-slate-700'
                                    }`}>
                                        <input
                                            type="radio" name="preset"
                                            checked={formData.permissionPreset === 'teacher_approver'}
                                            onChange={() => setFormData({ ...formData, permissionPreset: 'teacher_approver' })}
                                            className="mt-1"
                                        />
                                        <div>
                                            <div className="font-bold text-sm text-slate-800 dark:text-white">👨‍🏫 مسؤول مراجعة وقبول المعلمين</div>
                                            <div className="text-xs text-slate-500">استعراض طلبات الانضمام، تدقيق الهويات وقبول وتفعيل منصات المعلمين</div>
                                        </div>
                                    </label>
                                </div>
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowCreateModal(false)}
                                    className="flex-1 py-3 rounded-xl border border-slate-200 dark:border-slate-700 font-bold hover:bg-slate-50 dark:hover:bg-slate-800"
                                >
                                    إلغاء
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 flex justify-center items-center gap-2 shadow-lg shadow-indigo-600/20 disabled:opacity-60"
                                >
                                    {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : 'حفظ وإنشاء الحساب'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* CHANGE PASSWORD MODAL */}
            {changePwUser && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden border border-slate-200 dark:border-slate-800" dir="rtl">
                        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-amber-50 dark:bg-amber-950/20">
                            <div className="flex items-center gap-2">
                                <KeyRound className="text-amber-600" size={20} />
                                <h3 className="text-lg font-bold text-slate-800 dark:text-white">تغيير كلمة المرور</h3>
                            </div>
                            <button onClick={() => setChangePwUser(null)} className="text-slate-400 hover:text-slate-600 text-2xl font-bold">&times;</button>
                        </div>
                        <form onSubmit={handleChangePassword} className="p-6 space-y-4">
                            <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3 text-sm text-slate-600 dark:text-slate-300">
                                الموظف: <strong className="text-slate-800 dark:text-white">{changePwUser.name || changePwUser.email}</strong>
                            </div>
                            <div>
                                <label className="block text-sm font-bold mb-1.5 text-slate-700 dark:text-slate-300">كلمة المرور الجديدة</label>
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none"
                                    placeholder="أدخل كلمة مرور جديدة (6 أحرف على الأقل)"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    autoFocus
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold mb-1.5 text-slate-700 dark:text-slate-300">
                                    رمز الحماية والأمان الرئيسي 🔒
                                </label>
                                <input
                                    type="password"
                                    required
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-center tracking-widest font-mono text-base font-bold"
                                    placeholder="أدخل رمز الأمان الرئيسي"
                                    value={masterCode}
                                    onChange={(e) => setMasterCode(e.target.value)}
                                />
                                <p className="text-[11px] text-slate-400 mt-1">مطلوب تصريح المدير العام لإتمام التغيير.</p>
                            </div>
                            <div className="pt-2 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => { setChangePwUser(null); setMasterCode(''); setNewPassword(''); }}
                                    className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 font-bold hover:bg-slate-50"
                                >
                                    إلغاء
                                </button>
                                <button
                                    type="submit"
                                    disabled={changingPw}
                                    className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold flex justify-center items-center gap-2"
                                >
                                    {changingPw ? <Loader2 className="animate-spin" size={18} /> : 'حفظ التغيير'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
