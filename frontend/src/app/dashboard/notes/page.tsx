'use client';

import { useState, useEffect } from 'react';
import { fetchAPI } from '@/lib/api';
import { FileText, Plus, Trash2, Edit, Loader2, Image as ImageIcon, X, Save } from 'lucide-react';
import { toast } from 'sonner';

// Define API URL locally for upload fetch
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://shateracdemy1-production.up.railway.app';
const uploadEndpoint = API_URL.endsWith('/') ? `${API_URL}uploads` : `${API_URL}/uploads`;

// Fix relative /uploads/... URLs → full backend URL
const resolveImageUrl = (url: string | null | undefined): string | null => {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    // Relative URL like /uploads/file-123.jpg
    const base = API_URL.replace(/\/$/, '');
    return `${base}${url.startsWith('/') ? url : '/' + url}`;
};


export default function DashboardNotesPage() {
    const [notes, setNotes] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        price: 0,
        gradeLevel: 'PREPARATORY_1',
        pdfUrl: '',
        coverUrl: ''
    });

    const [uploadingPdf, setUploadingPdf] = useState(false);
    const [uploadingCover, setUploadingCover] = useState(false);

    // Edit modal state
    const [editModal, setEditModal] = useState<{ open: boolean; note: any | null }>({ open: false, note: null });
    const [editData, setEditData] = useState({ title: '', description: '', price: 0, gradeLevel: '', coverUrl: '' });
    const [uploadingEditCover, setUploadingEditCover] = useState(false);
    const [saving, setSaving] = useState(false);

    const gradesList = [
        { id: 'PRIMARY_4', name: 'الصف الرابع الابتدائي' },
        { id: 'PRIMARY_5', name: 'الصف الخامس الابتدائي' },
        { id: 'PRIMARY_6', name: 'الصف السادس الابتدائي' },
        { id: 'PREPARATORY_1', name: 'الصف الأول الإعدادي' },
        { id: 'PREPARATORY_2', name: 'الصف الثاني الإعدادي' },
        { id: 'PREPARATORY_3', name: 'الصف الثالث الإعدادي' },
        { id: 'SECONDARY_1', name: 'الصف الأول الثانوي' },
        { id: 'SECONDARY_2', name: 'الصف الثاني الثانوي' },
        { id: 'SECONDARY_3', name: 'الصف الثالث الثانوي' },
        { id: 'AZHAR_PREP_1', name: 'الأول إعدادي أزهر' },
        { id: 'AZHAR_PREP_2', name: 'الثاني إعدادي أزهر' },
        { id: 'AZHAR_PREP_3', name: 'الثالث إعدادي أزهر' },
        { id: 'AZHAR_SEC_1', name: 'الأول ثانوي أزهر' },
        { id: 'AZHAR_SEC_2', name: 'الثاني ثانوي أزهر' },
        { id: 'AZHAR_SEC_3', name: 'الثالث ثانوي أزهر' },
    ];

    useEffect(() => {
        fetchNotes();
    }, []);

    const fetchNotes = async () => {
        try {
            const res = await fetchAPI('/notes');
            setNotes(res);
        } catch (error) {
            toast.error('فشل في تحميل المذكرات');
        } finally {
            setLoading(false);
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'pdf' | 'cover') => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (type === 'pdf') setUploadingPdf(true);
        else setUploadingCover(true);

        const formDataUpload = new FormData();
        formDataUpload.append('file', file);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(uploadEndpoint, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
                body: formDataUpload,
            });

            if (!response.ok) throw new Error('Upload failed');
            const data = await response.json();
            
            if (type === 'pdf') {
                setFormData({ ...formData, pdfUrl: data.url });
                toast.success('تم رفع ملف الـ PDF بنجاح');
            } else {
                setFormData({ ...formData, coverUrl: data.url });
                toast.success('تم رفع الغلاف بنجاح');
            }
        } catch (error) {
            console.error("Upload error", error);
            toast.error("حدث خطأ أثناء رفع الملف");
        } finally {
            if (type === 'pdf') setUploadingPdf(false);
            else setUploadingCover(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.title || !formData.pdfUrl) {
            toast.error('يرجى كتابة العنوان ورفع ملف الـ PDF على الأقل');
            return;
        }

        try {
            const newNote = await fetchAPI('/notes', {
                method: 'POST',
                body: JSON.stringify(formData)
            });
            setNotes([newNote, ...notes]);
            setShowForm(false);
            setFormData({ title: '', description: '', price: 0, gradeLevel: 'PREPARATORY_1', pdfUrl: '', coverUrl: '' });
            toast.success('تم إضافة المذكرة بنجاح');
        } catch (error) {
            toast.error('حدث خطأ أثناء إضافة المذكرة');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('هل أنت متأكد من حذف هذه المذكرة؟')) return;
        try {
            await fetchAPI(`/notes/${id}`, { method: 'DELETE' });
            setNotes(notes.filter(n => n.id !== id));
            toast.success('تم الحذف بنجاح');
        } catch (error) {
            toast.error('فشل الحذف');
        }
    };

    const openEdit = (note: any) => {
        setEditData({ title: note.title, description: note.description || '', price: Number(note.price), gradeLevel: note.gradeLevel, coverUrl: note.coverUrl || '' });
        setEditModal({ open: true, note });
    };

    const handleEditCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingEditCover(true);
        const fd = new FormData();
        fd.append('file', file);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(uploadEndpoint, { method: 'POST', headers: { 'Authorization': `Bearer ${token}` }, body: fd });
            if (!res.ok) throw new Error();
            const data = await res.json();
            setEditData(prev => ({ ...prev, coverUrl: data.url }));
            toast.success('تم رفع الصورة');
        } catch { toast.error('فشل رفع الصورة'); }
        finally { setUploadingEditCover(false); }
    };

    const handleEditSave = async () => {
        if (!editModal.note) return;
        setSaving(true);
        try {
            const updated = await fetchAPI(`/notes/${editModal.note.id}`, { method: 'PATCH', body: JSON.stringify(editData) });
            setNotes(notes.map(n => n.id === editModal.note.id ? { ...n, ...updated } : n));
            toast.success('تم التعديل بنجاح ✅');
            setEditModal({ open: false, note: null });
        } catch { toast.error('فشل التعديل'); }
        finally { setSaving(false); }
    };

    if (loading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="animate-spin text-indigo-600" size={32} /></div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white">المذكرات والكتب (PDF)</h1>
                    <p className="text-slate-500 text-sm mt-1">قم برفع وبيع مذكراتك لطلابك في الصفوف المختلفة</p>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200 dark:shadow-none"
                >
                    <Plus size={18} />
                    إضافة مذكرة جديدة
                </button>
            </div>

            {showForm && (
                <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">عنوان المذكرة</label>
                            <input 
                                type="text" required
                                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
                                placeholder="مثال: مذكرة المراجعة النهائية في الفيزياء"
                                value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">الصف الدراسي</label>
                            <select 
                                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
                                value={formData.gradeLevel} onChange={e => setFormData({...formData, gradeLevel: e.target.value})}
                            >
                                <optgroup label="التعليم العام">
                                    {gradesList.filter(g => !g.id.includes('AZHAR')).map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                                </optgroup>
                                <optgroup label="الأزهر الشريف">
                                    {gradesList.filter(g => g.id.includes('AZHAR')).map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                                </optgroup>
                            </select>
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">وصف مختصر</label>
                            <textarea 
                                rows={2}
                                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
                                placeholder="ماذا تحتوي هذه المذكرة؟"
                                value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">سعر المذكرة (ج.م)</label>
                            <div className="flex items-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, price: 0 })}
                                    className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-sm border-2 transition-all whitespace-nowrap ${formData.price === 0 ? 'bg-emerald-500 border-emerald-500 text-white shadow-md' : 'bg-white border-slate-200 text-slate-500 hover:border-emerald-400 hover:text-emerald-600'}`}
                                >
                                    🎁 مجاني
                                </button>
                                <input
                                    type="number" min="0" required
                                    className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
                                    placeholder="0"
                                    value={formData.price || ''}
                                    onChange={e => setFormData({ ...formData, price: e.target.value ? parseFloat(e.target.value) : 0 })}
                                />
                                <span className="text-slate-500 font-bold text-sm whitespace-nowrap">ج.م</span>
                            </div>
                            <p className="text-xs text-slate-400 mt-1 font-medium">
                                {formData.price === 0 ? '✅ المذكرة ستكون مجانية — يمكن للطلاب تحميلها مباشرة' : `سيدفع الطالب ${formData.price} ج.م لتحميل هذه المذكرة`}
                            </p>
                        </div>

                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                        {/* PDF Upload / Link */}
                        <div className="md:col-span-2">
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">رابط ملف الـ PDF أو رفعه مباشرة *</label>
                            <div className="flex flex-col md:flex-row items-center gap-3">
                                <input 
                                    type="text" 
                                    className="flex-1 w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none text-left"
                                    placeholder="https://..."
                                    dir="ltr"
                                    value={formData.pdfUrl} onChange={e => setFormData({...formData, pdfUrl: e.target.value})}
                                />
                                <span className="text-slate-500 font-bold hidden md:inline">أو</span>
                                <button
                                    type="button"
                                    onClick={() => document.getElementById('pdf-upload')?.click()}
                                    disabled={uploadingPdf}
                                    className="flex items-center justify-center gap-2 px-4 py-2.5 bg-rose-50 text-rose-600 dark:bg-rose-900/20 dark:text-rose-400 rounded-xl hover:bg-rose-100 dark:hover:bg-rose-900/40 transition-colors font-bold w-full md:w-auto whitespace-nowrap"
                                >
                                    {uploadingPdf ? <Loader2 size={18} className="animate-spin" /> : <FileText size={18} />}
                                    {uploadingPdf ? 'جاري الرفع...' : formData.pdfUrl ? 'تغيير الملف المرفوع' : 'رفع ملف PDF'}
                                </button>
                                <input type="file" id="pdf-upload" accept="application/pdf" className="hidden" onChange={e => handleFileUpload(e, 'pdf')} />
                                {formData.pdfUrl && formData.pdfUrl.includes('/uploads/') && <span className="text-xs font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full whitespace-nowrap">تم الرفع ✓</span>}
                            </div>
                        </div>

                        {/* Cover Upload */}
                        <div className="md:col-span-2">
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">رابط صورة غلاف المذكرة أو رفعها مباشرة (اختياري)</label>
                            <div className="flex flex-col md:flex-row items-center gap-3">
                                <input 
                                    type="text" 
                                    className="flex-1 w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none text-left"
                                    placeholder="https://..."
                                    dir="ltr"
                                    value={formData.coverUrl} onChange={e => setFormData({...formData, coverUrl: e.target.value})}
                                />
                                <span className="text-slate-500 font-bold hidden md:inline">أو</span>
                                <button
                                    type="button"
                                    onClick={() => document.getElementById('cover-upload')?.click()}
                                    disabled={uploadingCover}
                                    className="flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors font-bold w-full md:w-auto whitespace-nowrap"
                                >
                                    {uploadingCover ? <Loader2 size={18} className="animate-spin" /> : <ImageIcon size={18} />}
                                    {uploadingCover ? 'جاري الرفع...' : formData.coverUrl ? 'تغيير الغلاف' : 'رفع صورة'}
                                </button>
                                <input type="file" id="cover-upload" accept="image/*" className="hidden" onChange={e => handleFileUpload(e, 'cover')} />
                                {formData.coverUrl && formData.coverUrl.includes('/uploads/') && <span className="text-xs font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full whitespace-nowrap">تم الرفع ✓</span>}
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                        <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2.5 text-slate-600 bg-slate-100 hover:bg-slate-200 dark:text-slate-300 dark:bg-slate-800 rounded-xl font-bold transition-colors">
                            إلغاء
                        </button>
                        <button type="submit" className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 font-bold transition-colors">
                            حفظ المذكرة والنشر
                        </button>
                    </div>
                </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {notes.map(note => (
                    <div key={note.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm flex flex-col">
                        <div className="h-40 bg-slate-100 dark:bg-slate-800 flex items-center justify-center relative">
                            {resolveImageUrl(note.coverUrl) ? (
                                <img src={resolveImageUrl(note.coverUrl)!} alt={note.title} className="w-full h-full object-cover" />
                            ) : (
                                <FileText size={48} className="text-slate-300 dark:text-slate-600" />
                            )}
                            <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm dark:bg-slate-900/90 text-indigo-700 dark:text-indigo-400 text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm">
                                {Number(note.price) === 0 ? 'مجاني' : `${note.price} ج.م`}
                            </div>
                        </div>
                        <div className="p-5 flex-1 flex flex-col">
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="font-bold text-lg text-slate-800 dark:text-white line-clamp-2">{note.title}</h3>
                            </div>
                            <p className="text-xs font-medium text-slate-500 mb-3 bg-slate-50 dark:bg-slate-800 inline-block px-2 py-1 rounded-md self-start">
                                {gradesList.find(g => g.id === note.gradeLevel)?.name || note.gradeLevel}
                            </p>
                            <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-4 flex-1">
                                {note.description}
                            </p>
                            <div className="flex gap-2 mt-auto pt-4 border-t border-slate-100 dark:border-slate-800">
                                <a href={note.pdfUrl} target="_blank" className="flex-1 text-center bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold py-2 rounded-xl text-sm transition-colors">
                                    عرض الملف
                                </a>
                                <button onClick={() => openEdit(note)} className="p-2 text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-xl transition-colors" title="تعديل">
                                    <Edit size={18} />
                                </button>
                                <button onClick={() => handleDelete(note.id)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors" title="حذف">
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {notes.length === 0 && !loading && !showForm && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center flex flex-col items-center border border-slate-100 dark:border-slate-800 shadow-sm py-20">
                    <div className="w-20 h-20 bg-indigo-50 dark:bg-indigo-900/20 rounded-full flex items-center justify-center text-indigo-400 mb-5">
                        <FileText size={32} />
                    </div>
                    <h2 className="text-xl font-bold text-slate-700 dark:text-slate-200 mb-2">لا توجد مذكرات مضافة</h2>
                    <p className="text-slate-500 mb-6">قم بإضافة أول مذكرة لطلابك لشرائها أو تحميلها.</p>
                    <button onClick={() => setShowForm(true)} className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 font-bold">
                        إضافة مذكرة
                    </button>
                </div>
            )}

            {/* ── Edit Modal ── */}
            {editModal.open && editModal.note && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4" dir="rtl">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
                                    <Edit size={18} className="text-indigo-600" />
                                </div>
                                <h3 className="font-bold text-slate-800 dark:text-white text-lg">تعديل المذكرة</h3>
                            </div>
                            <button onClick={() => setEditModal({ open: false, note: null })} className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 transition-colors">
                                <X size={18} />
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            {/* Cover preview + upload & link */}
                            <div className="space-y-2">
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">صورة الغلاف (رابط أو رفع ملف)</label>
                                <div className="flex gap-4 items-center">
                                    <div className="w-20 h-20 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden flex items-center justify-center shrink-0 border border-slate-200 dark:border-slate-700">
                                        {resolveImageUrl(editData.coverUrl) ? <img src={resolveImageUrl(editData.coverUrl)!} alt="غلاف" className="w-full h-full object-cover" /> : <FileText size={28} className="text-slate-300" />}
                                    </div>
                                    <div className="flex-1 flex flex-col md:flex-row items-center gap-3">
                                        <input 
                                            type="text" 
                                            className="flex-1 w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none text-left text-sm"
                                            placeholder="رابط الصورة (https://...)"
                                            dir="ltr"
                                            value={editData.coverUrl} onChange={e => setEditData({...editData, coverUrl: e.target.value})}
                                        />
                                        <span className="text-slate-400 font-bold text-xs hidden md:inline">أو</span>
                                        <button type="button" onClick={() => document.getElementById('edit-cover-upload')?.click()} disabled={uploadingEditCover}
                                            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 rounded-xl font-bold text-sm text-slate-600 dark:text-slate-300 transition-colors whitespace-nowrap w-full md:w-auto">
                                            {uploadingEditCover ? <Loader2 size={15} className="animate-spin" /> : <ImageIcon size={15} />}
                                            {uploadingEditCover ? 'جاري الرفع...' : 'رفع ملف'}
                                        </button>
                                        <input type="file" id="edit-cover-upload" accept="image/*" className="hidden" onChange={handleEditCoverUpload} />
                                    </div>
                                </div>
                            </div>

                            {/* Title */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">عنوان المذكرة</label>
                                <input type="text" value={editData.title} onChange={e => setEditData(p => ({ ...p, title: e.target.value }))}
                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-800 dark:text-white" />
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">الوصف</label>
                                <textarea rows={2} value={editData.description} onChange={e => setEditData(p => ({ ...p, description: e.target.value }))}
                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-800 dark:text-white resize-none" />
                            </div>

                            {/* Grade */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">الصف الدراسي</label>
                                <select value={editData.gradeLevel} onChange={e => setEditData(p => ({ ...p, gradeLevel: e.target.value }))}
                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-800 dark:text-white">
                                    <optgroup label="التعليم العام">
                                        {gradesList.filter(g => !g.id.includes('AZHAR')).map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                                    </optgroup>
                                    <optgroup label="الأزهر الشريف">
                                        {gradesList.filter(g => g.id.includes('AZHAR')).map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                                    </optgroup>
                                </select>
                            </div>

                            {/* Price */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">السعر (ج.م)</label>
                                <div className="flex items-center gap-3">
                                    <button type="button" onClick={() => setEditData(p => ({ ...p, price: 0 }))}
                                        className={`px-4 py-2.5 rounded-xl font-bold text-sm border-2 transition-all whitespace-nowrap ${editData.price === 0 ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-white border-slate-200 text-slate-500 hover:border-emerald-400'}`}>
                                        🎁 مجاني
                                    </button>
                                    <input type="number" min="0" value={editData.price || ''} onChange={e => setEditData(p => ({ ...p, price: e.target.value ? parseFloat(e.target.value) : 0 }))}
                                        className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="0" />
                                    <span className="text-slate-500 font-bold text-sm">ج.م</span>
                                </div>
                                <p className="text-xs text-slate-400 mt-1">{editData.price === 0 ? '✅ مجانية' : `سيدفع الطالب ${editData.price} ج.م`}</p>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="flex gap-3 px-6 py-4 border-t border-slate-100 dark:border-slate-800">
                            <button onClick={() => setEditModal({ open: false, note: null })} className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold rounded-xl transition-colors">إلغاء</button>
                            <button onClick={handleEditSave} disabled={saving || !editData.title}
                                className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2">
                                {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                                {saving ? 'جاري الحفظ...' : 'حفظ التعديلات'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
