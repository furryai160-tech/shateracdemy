'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, ChevronLeft, Upload } from 'lucide-react';
import { fetchAPI } from '../../../../lib/api';
import Link from 'next/link';

export default function CreateCoursePage() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        price: 0,
        thumbnail: '',
        gradeLevel: '',
        subject: '',
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [uploading, setUploading] = useState(false);
    const [tenantId, setTenantId] = useState<string | null>(null);
    const [adminReturn, setAdminReturn] = useState(false);

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        const formDataUpload = new FormData();
        formDataUpload.append('file', file);

        try {
            const rawApiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
            const API_URL = rawApiUrl.endsWith('/') ? rawApiUrl.slice(0, -1) : rawApiUrl;

            const response = await fetch(`${API_URL}/uploads`, {
                method: 'POST',
                body: formDataUpload,
            });

            if (!response.ok) throw new Error('Upload failed');
            const data = await response.json();
            const imageUrl = data.url.startsWith('http') ? data.url : `${API_URL}${data.url}`;
            setFormData(prev => ({ ...prev, thumbnail: imageUrl }));
        } catch (error) {
            console.error("Upload error", error);
            alert("Failed to upload image");
        } finally {
            setUploading(false);
        }
    };

    // Get searchParams using standard web API if not using next/navigation hooks for search params
    // But since it's a client component we can just read window.location
    useState(() => {
        if (typeof window !== 'undefined') {
            const params = new URLSearchParams(window.location.search);
            setTenantId(params.get('tenantId'));
            setAdminReturn(params.get('adminReturn') === 'true');
        }
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            // Mock tenantId for now, in a real app this comes from user session or context
            const userStr = localStorage.getItem('user');
            const user = userStr ? JSON.parse(userStr) : null;

            // If no user/tenant found, we might need to handle that, 
            // but for now let's assume the user has a tenantId or we use a fallback/placeholder
            // The schema requires tenantId. 
            // Important: The backend should ideally infer tenantId from the logged-in user if they are a teacher.
            // For this MVP step let's ensure we send something valid if possible, or update backend to handle it.

            // Let's assume the user object has a tenantId (if seeded) or we might need to create a tenant first.
            // For simplicity in this step, let's just send the data.
            // Note: Backend DTO expects tenantId.

            const payload = {
                ...formData,
                price: Number(formData.price),
                tenantId: tenantId || user?.tenantId || '968eee94-351d-4fd6-8819-ba5f86b9612d' // Fallback for dev
            };

            await fetchAPI('/courses', {
                method: 'POST',
                body: JSON.stringify(payload),
            });

            if (adminReturn) {
                router.push('/admin/courses');
            } else {
                router.push('/dashboard/courses');
            }
        } catch (err: any) {
            console.error(err);
            setError(err.message || 'Failed to create course');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto" dir="rtl">
            <div className="mb-6">
                <button
                    onClick={() => adminReturn ? router.push('/admin/courses') : router.push('/dashboard/courses')}
                    className="flex items-center text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors mb-4 gap-1"
                >
                    <ChevronLeft size={20} className="rotate-180" />
                    العودة للكورسات
                </button>
                <h1 className="text-3xl font-bold">إنشاء كورس جديد</h1>
                <p className="text-slate-500 mt-2">ابدأ بإعداد التفاصيل الأساسية للكورس.</p>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {error && (
                        <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-600 border border-red-200 dark:border-red-800 rounded-xl text-sm font-medium">
                            {error}
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">اسم الكورس</label>
                        <input
                            type="text"
                            required
                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                            placeholder="مثال: لغة عربية الصف الأول"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">الوصف</label>
                        <textarea
                            rows={4}
                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all resize-none"
                            placeholder="ما الذي سيتعلمه الطلاب في هذا الكورس؟"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">السعر (ج.م)</label>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                                placeholder="0.00"
                                value={formData.price === undefined ? '' : formData.price}
                                onChange={(e) => setFormData({ ...formData, price: e.target.value === '' ? 0 : Number(e.target.value) })}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">صورة الغلاف</label>
                            
                            <div className="flex gap-2 mb-2">
                                <button
                                    type="button"
                                    onClick={() => document.getElementById('thumbnail-upload')?.click()}
                                    disabled={uploading}
                                    className="flex items-center gap-2 px-4 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl transition-colors shrink-0 font-medium"
                                >
                                    {uploading ? <Loader2 size={18} className="animate-spin" /> : <Upload size={18} />}
                                    {uploading ? 'جاري الرفع...' : 'رفع صورة'}
                                </button>
                                <input
                                    type="url"
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                                    placeholder="أو ضع رابط الصورة هنا (https://...)"
                                    value={formData.thumbnail}
                                    onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
                                />
                            </div>
                            <input
                                id="thumbnail-upload"
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handleImageUpload}
                            />
                            {formData.thumbnail && (
                                <div className="mt-3 aspect-video bg-slate-100 dark:bg-slate-800 rounded-xl overflow-hidden relative border border-slate-200 dark:border-slate-700">
                                    <img src={formData.thumbnail} alt="Thumbnail preview" className="w-full h-full object-cover" />
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">المرحلة الدراسية</label>
                            <select
                                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                                value={formData.gradeLevel}
                                onChange={(e) => setFormData({ ...formData, gradeLevel: e.target.value })}
                            >
                                <option value="">اختر المرحلة</option>
                                <optgroup label="التعليم العام">
                                    <option value="PRIMARY_1">الابتدائية 1</option>
                                    <option value="PRIMARY_2">الابتدائية 2</option>
                                    <option value="PRIMARY_3">الابتدائية 3</option>
                                    <option value="PRIMARY_4">الابتدائية 4</option>
                                    <option value="PRIMARY_5">الابتدائية 5</option>
                                    <option value="PRIMARY_6">الابتدائية 6</option>
                                    <option value="PREPARATORY_1">الإعدادية 1</option>
                                    <option value="PREPARATORY_2">الإعدادية 2</option>
                                    <option value="PREPARATORY_3">الإعدادية 3</option>
                                    <option value="SECONDARY_1">الثانوية 1</option>
                                    <option value="SECONDARY_2">الثانوية 2</option>
                                    <option value="SECONDARY_3">الثانوية 3</option>
                                </optgroup>
                                <optgroup label="الأزهر الشريف">
                                    <option value="AZHAR_PREP_1">الأول إعدادي أزهر</option>
                                    <option value="AZHAR_PREP_2">الثاني إعدادي أزهر</option>
                                    <option value="AZHAR_PREP_3">الثالث إعدادي أزهر</option>
                                    <option value="AZHAR_SEC_1">الأول ثانوي أزهر</option>
                                    <option value="AZHAR_SEC_2">الثاني ثانوي أزهر</option>
                                    <option value="AZHAR_SEC_3">الثالث ثانوي أزهر</option>
                                </optgroup>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">المادة الدراسية (اختياري)</label>
                            <select
                                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                                value={formData.subject}
                                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                            >
                                <option value="">بدون تحديد</option>
                                <optgroup label="مواد الأزهر">
                                    <option value="قرآن">قرآن كريم</option>
                                    <option value="تفسير">تفسير</option>
                                    <option value="حديث">حديث</option>
                                    <option value="توحيد">توحيد</option>
                                    <option value="ميراث">ميراث</option>
                                    <option value="فقه حنبلي">فقه حنبلي</option>
                                    <option value="فقه حنفي">فقه حنفي</option>
                                    <option value="فقه شافعي">فقه شافعي</option>
                                    <option value="فقه مالكي">فقه مالكي</option>
                                </optgroup>
                                <optgroup label="مواد أخرى">
                                    <option value="لغة عربية">لغة عربية</option>
                                    <option value="رياضيات">رياضيات</option>
                                    <option value="علوم">علوم</option>
                                    <option value="فيزياء">فيزياء</option>
                                    <option value="كيمياء">كيمياء</option>
                                    <option value="أحياء">أحياء</option>
                                    <option value="لغة إنجليزية">لغة إنجليزية</option>
                                    <option value="تاريخ">تاريخ</option>
                                    <option value="جغرافيا">جغرافيا</option>
                                    <option value="فلسفة">فلسفة</option>
                                </optgroup>
                            </select>
                        </div>
                    </div>

                    <div className="pt-4 flex justify-end">
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-blue-600/20 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    جاري الإنشاء...
                                </>
                            ) : (
                                'إنشاء الكورس'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
