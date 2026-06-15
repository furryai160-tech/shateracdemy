'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
    ChevronLeft, Save, Plus, Loader2, Upload
} from 'lucide-react';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy
} from '@dnd-kit/sortable';

import { fetchAPI } from '../../../../lib/api';
import { SortableLessonItem } from './SortableLessonItem';
import { EditLessonModal } from './EditLessonModal';

export default function CourseEditorPage() {
    const params = useParams();
    const router = useRouter();
    const courseId = params.id as string;

    const [course, setCourse] = useState<any>(null);
    const [lessons, setLessons] = useState<any[]>([]);
    const [parts, setParts] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Course Parts State
    const [showPartForm, setShowPartForm] = useState(false);
    const [newPartData, setNewPartData] = useState({ title: '', price: 0 });

    // Lesson Form State
    const [showLessonForm, setShowLessonForm] = useState(false);
    const [newLessonTitle, setNewLessonTitle] = useState('');

    // Edit Modal State
    const [editingLesson, setEditingLesson] = useState<any>(null);
    const [adminReturn, setAdminReturn] = useState(false);
    const [uploading, setUploading] = useState(false);

    // Editing Part State
    const [editingPartId, setEditingPartId] = useState<string | null>(null);
    const [editPartData, setEditPartData] = useState({ title: '', price: 0 });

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
            setCourse((prev: any) => ({ ...prev, thumbnail: imageUrl }));
        } catch (error) {
            console.error("Upload error", error);
            alert("Failed to upload image");
        } finally {
            setUploading(false);
        }
    };

    // Read URL params
    useState(() => {
        if (typeof window !== 'undefined') {
            const searchParams = new URLSearchParams(window.location.search);
            setAdminReturn(searchParams.get('adminReturn') === 'true');
        }
    });

    // DnD Sensors
    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    useEffect(() => {
        async function loadData() {
            try {
                const courseData = await fetchAPI(`/courses/${courseId}`);
                setCourse(courseData);
                if (courseData.lessons) {
                    // Sort by order if available
                    const sorted = [...courseData.lessons].sort((a, b) => (a.order || 0) - (b.order || 0));
                    setLessons(sorted);
                }
                if (courseData.parts) {
                    setParts(courseData.parts.sort((a: any, b: any) => (a.order || 0) - (b.order || 0)));
                }
            } catch (error) {
                console.error('Failed to load course', error);
            } finally {
                setIsLoading(false);
            }
        }
        loadData();
    }, [courseId]);

    const handleAddLesson = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newLessonTitle.trim()) return;

        try {
            const newLesson = await fetchAPI('/lessons', {
                method: 'POST',
                body: JSON.stringify({
                    title: newLessonTitle,
                    courseId: courseId,
                    order: lessons.length
                })
            });

            setLessons([...lessons, newLesson]);
            setNewLessonTitle('');
            setShowLessonForm(false);
            // Auto-open the editor for the new lesson
            setEditingLesson(newLesson);
        } catch (error) {
            console.error('Failed to create lesson', error);
        }
    };

    const handleAddPart = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newPartData.title.trim()) return;

        try {
            const newPart = await fetchAPI(`/courses/${courseId}/parts`, {
                method: 'POST',
                body: JSON.stringify({
                    title: newPartData.title,
                    price: newPartData.price,
                    order: parts.length
                })
            });

            setParts([...parts, newPart]);
            setNewPartData({ title: '', price: 0 });
            setShowPartForm(false);
        } catch (error) {
            console.error('Failed to create part', error);
        }
    };

    const handleDeletePart = async (partId: string) => {
        if (!confirm('هل أنت متأكد من حذف هذه الوحدة/الشهر؟')) return;
        try {
            await fetchAPI(`/courses/parts/${partId}`, { method: 'DELETE' });
            setParts(parts.filter(p => p.id !== partId));
            // Update lessons that belonged to this part to be partless locally
            setLessons(lessons.map(l => l.partId === partId ? { ...l, partId: null } : l));
        } catch (error) {
            console.error('Failed to delete part', error);
        }
    };

    const handleUpdatePart = async (partId: string) => {
        if (!editPartData.title.trim()) return;
        try {
            const updatedPart = await fetchAPI(`/courses/parts/${partId}`, {
                method: 'PATCH',
                body: JSON.stringify({
                    title: editPartData.title,
                    price: editPartData.price
                })
            });
            setParts(parts.map(p => p.id === partId ? { ...p, ...updatedPart } : p));
            setEditingPartId(null);
        } catch (error) {
            console.error('Failed to update part', error);
        }
    };

    const handleDeleteLesson = async (lessonId: string) => {
        if (!confirm('هل أنت متأكد من حذف هذا الدرس؟')) return;
        try {
            await fetchAPI(`/lessons/${lessonId}`, { method: 'DELETE' });
            setLessons(lessons.filter(l => l.id !== lessonId));
        } catch (error) {
            console.error('Failed to delete lesson', error);
        }
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (active.id !== over?.id) {
            setLessons((items) => {
                const oldIndex = items.findIndex((item) => item.id === active.id);
                const newIndex = items.findIndex((item) => item.id === over?.id);

                const newItems = arrayMove(items, oldIndex, newIndex);

                // TODO: Sync order with backend
                return newItems;
            });
        }
    };

    const handleLessonUpdate = (updatedLesson: any) => {
        setLessons(lessons.map(l => l.id === updatedLesson.id ? updatedLesson : l));
        // Also update editingLesson if it's currently open (though usually this closes modal)
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    if (!course) {
        return <div>الكورس غير موجود</div>;
    }

    return (
        <div className="pb-20" dir="rtl">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => adminReturn ? router.push('/admin/courses') : router.back()}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                    >
                        <ChevronLeft size={24} className="rotate-180" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold">{course.title}</h1>
                        <p className="text-slate-500 text-sm">إدارة المحتوى والمنهج الدراسي</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 font-medium transition-colors">
                        معاينة
                    </button>
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors shadow-lg shadow-blue-600/20 flex items-center gap-2">
                        <Save size={18} />
                        حفظ التغييرات
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Main Content - Curriculum */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Course Parts / Months section */}
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">
                            <div>
                                <h2 className="text-xl font-bold text-slate-800 dark:text-white">الشهور والوحدات (اختياري)</h2>
                                <p className="text-sm text-slate-500 mt-1">قم بإنشاء شهور دراسية وتحديد سعر منفصل لها ليشتريها الطالب مجزأة بدلاً من الكورس كاملاً.</p>
                            </div>
                            <button
                                onClick={() => setShowPartForm(!showPartForm)}
                                className="text-sm font-bold text-blue-700 hover:text-blue-800 flex items-center gap-2 bg-blue-100 dark:bg-blue-900/40 dark:text-blue-300 px-4 py-2.5 rounded-xl transition-colors"
                            >
                                <Plus size={18} /> إضافة شهر/وحدة
                            </button>
                        </div>

                        {showPartForm && (
                            <form onSubmit={handleAddPart} className="mb-6 p-5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-blue-100 dark:border-blue-900/30 flex gap-4 items-end shadow-inner">
                                <div className="flex-1">
                                    <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">اسم الشهر (مثال: فيزياء شهر أكتوبر)</label>
                                    <input 
                                        type="text" 
                                        required 
                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                                        placeholder="اسم الشهر أو الوحدة..."
                                        value={newPartData.title}
                                        onChange={e => setNewPartData({...newPartData, title: e.target.value})}
                                    />
                                </div>
                                <div className="w-32">
                                    <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">السعر (ج.م)</label>
                                    <input 
                                        type="number" 
                                        required 
                                        min="0"
                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={newPartData.price === undefined ? '' : newPartData.price}
                                        onChange={e => setNewPartData({...newPartData, price: e.target.value === '' ? 0 : parseFloat(e.target.value)})}
                                    />
                                </div>
                                <button type="submit" className="px-6 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-bold transition-colors">
                                    حفظ الجزء
                                </button>
                            </form>
                        )}

                        <div className="space-y-3">
                            {parts.length === 0 ? (
                                <div className="text-center py-6 text-slate-400 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
                                    <p>لم يتم إضافة أي شهور بعد. سيُباع الكورس ككتلة واحدة.</p>
                                </div>
                            ) : (
                                parts.map((part, index) => (
                                    <div key={part.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 gap-4">
                                        {editingPartId === part.id ? (
                                            <div className="flex-1 flex flex-wrap gap-4 items-end">
                                                <div className="flex-1 min-w-[200px]">
                                                    <label className="text-xs font-bold text-slate-500 mb-1 block">الاسم</label>
                                                    <input 
                                                        type="text" 
                                                        value={editPartData.title} 
                                                        onChange={e => setEditPartData({...editPartData, title: e.target.value})}
                                                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                                                    />
                                                </div>
                                                <div className="w-24">
                                                    <label className="text-xs font-bold text-slate-500 mb-1 block">السعر</label>
                                                    <input 
                                                        type="number" 
                                                        min="0"
                                                        value={editPartData.price === undefined ? '' : editPartData.price} 
                                                        onChange={e => setEditPartData({...editPartData, price: e.target.value === '' ? 0 : parseFloat(e.target.value)})}
                                                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                                                    />
                                                </div>
                                                <div className="flex gap-2">
                                                    <button onClick={() => handleUpdatePart(part.id)} className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors">حفظ</button>
                                                    <button onClick={() => setEditingPartId(null)} className="bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors">إلغاء</button>
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="flex items-center gap-4">
                                                    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 flex items-center justify-center font-bold text-sm shrink-0">
                                                        {index + 1}
                                                    </div>
                                                    <div>
                                                        <h3 className="font-bold text-slate-800 dark:text-slate-200">{part.title}</h3>
                                                        <p className="text-xs text-slate-500 mt-1">يحتوي على {lessons.filter((l:any) => l.partId === part.id).length} دروس</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="font-bold text-green-600 bg-green-50 dark:bg-green-900/20 px-3 py-1.5 rounded-lg text-sm ml-2">
                                                        {part.price > 0 ? `${part.price} ج.م` : 'مجاني'}
                                                    </span>
                                                    <button 
                                                        onClick={() => {
                                                            setEditingPartId(part.id);
                                                            setEditPartData({ title: part.title, price: part.price });
                                                        }} 
                                                        className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20 px-3 py-1.5 rounded-lg transition-colors text-sm font-medium"
                                                    >
                                                        تعديل
                                                    </button>
                                                    <button onClick={() => handleDeletePart(part.id)} className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 px-3 py-1.5 rounded-lg transition-colors text-sm font-medium">
                                                        حذف
                                                    </button>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">
                            <div>
                                <h2 className="text-xl font-bold text-slate-800 dark:text-white">الدروس والمحتوى</h2>
                                <p className="text-sm text-slate-500 mt-1">قم بإضافة الدروس واربطها بالشهور التي أنشأتها أعلاه.</p>
                            </div>
                            <button
                                onClick={() => setShowLessonForm(true)}
                                className="text-sm font-bold text-white flex items-center gap-2 bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 px-4 py-2.5 rounded-xl transition-colors shadow-lg shadow-slate-200 dark:shadow-none"
                            >
                                <Plus size={18} />
                                إضافة درس جديد
                            </button>
                        </div>

                        {/* Add Lesson Form */}
                        {showLessonForm && (
                            <motion.form
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                onSubmit={handleAddLesson}
                                className="mb-6 p-5 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 shadow-inner"
                            >
                                <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">عنوان الدرس</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        autoFocus
                                        className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                                        placeholder="مثال: الحصة الأولى - مقدمة"
                                        value={newLessonTitle}
                                        onChange={(e) => setNewLessonTitle(e.target.value)}
                                    />
                                    <button
                                        type="submit"
                                        className="px-6 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-bold shadow-md transition-colors"
                                    >
                                        إضافة
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowLessonForm(false)}
                                        className="px-6 py-2.5 text-slate-600 bg-slate-200 hover:bg-slate-300 dark:text-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 rounded-xl font-bold transition-colors"
                                    >
                                        إلغاء
                                    </button>
                                </div>
                            </motion.form>
                        )}

                        {/* Lessons List with Drag and Drop */}
                        <DndContext
                            sensors={sensors}
                            collisionDetection={closestCenter}
                            onDragEnd={handleDragEnd}
                        >
                            <SortableContext
                                items={lessons.map(l => l.id)}
                                strategy={verticalListSortingStrategy}
                            >
                                <div className="space-y-3">
                                    {lessons.length === 0 ? (
                                        <div className="text-center py-10 text-slate-400 bg-slate-50 dark:bg-slate-800/50 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
                                            <p>لا توجد دروس بعد. ابدأ بإضافة المحتوى!</p>
                                        </div>
                                    ) : (
                                        lessons.map((lesson, index) => (
                                            <SortableLessonItem
                                                key={lesson.id}
                                                lesson={lesson}
                                                index={index}
                                                onEdit={setEditingLesson}
                                                onDelete={handleDeleteLesson}
                                            />
                                        ))
                                    )}
                                </div>
                            </SortableContext>
                        </DndContext>
                    </div>
                </div>

                {/* Sidebar - Settings */}
                <div className="space-y-6">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
                        <h3 className="font-bold mb-4">إعدادات الدورة</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1 text-slate-500">اسم الدورة</label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent"
                                        value={course.title || ''}
                                        onChange={(e) => setCourse({ ...course, title: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1 text-slate-500">صورة الغلاف</label>
                                <div className="aspect-video bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden relative group mb-3 border border-slate-200 dark:border-slate-700">
                                    <img src={course.thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=2070&auto=format&fit=crop'} alt="Thumbnail" className="w-full h-full object-cover" />
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => document.getElementById('edit-thumbnail-upload')?.click()}
                                        disabled={uploading}
                                        className="flex items-center justify-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg transition-colors shrink-0 text-sm font-medium"
                                    >
                                        {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                                    </button>
                                    <input
                                        type="text"
                                        placeholder="أو ضع رابط الصورة هنا..."
                                        className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent text-sm"
                                        value={course.thumbnail || ''}
                                        onChange={(e) => setCourse({ ...course, thumbnail: e.target.value })}
                                    />
                                </div>
                                <input
                                    id="edit-thumbnail-upload"
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={handleImageUpload}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1 text-slate-500">المرحلة الدراسية</label>
                                <select
                                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent text-sm"
                                    value={course.gradeLevel || ''}
                                    onChange={(e) => setCourse({ ...course, gradeLevel: e.target.value })}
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
                                <label className="block text-sm font-medium mb-1 text-slate-500">المادة الدراسية (اختياري)</label>
                                <select
                                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent text-sm"
                                    value={course.subject || ''}
                                    onChange={(e) => setCourse({ ...course, subject: e.target.value })}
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

                            <div>
                                <label className="block text-sm font-medium mb-1 text-slate-500">السعر (ج.م)</label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent"
                                        value={course.price || 0}
                                        onChange={(e) => setCourse({ ...course, price: parseFloat(e.target.value) })}
                                    />
                                </div>
                            </div>
                            <div className="pt-2">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                        checked={course.isPublished || false}
                                        onChange={(e) => setCourse({ ...course, isPublished: e.target.checked })}
                                    />
                                    <span className="text-sm font-medium">نشر الدورة</span>
                                </label>
                            </div>

                            <button
                                onClick={async () => {
                                    try {
                                        await fetchAPI(`/courses/${courseId}`, {
                                            method: 'PATCH',
                                            body: JSON.stringify({
                                                title: course.title,
                                                thumbnail: course.thumbnail,
                                                gradeLevel: course.gradeLevel,
                                                subject: course.subject,
                                                price: course.price,
                                                isPublished: course.isPublished
                                            })
                                        });
                                        alert('تم حفظ إعدادات الدورة!');
                                    } catch (err) {
                                        alert('فشل حفظ الإعدادات');
                                    }
                                }}
                                className="w-full py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg text-sm font-medium transition-colors"
                            >
                                تحديث الإعدادات
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Edit Modal */}
            <EditLessonModal
                isOpen={!!editingLesson}
                lesson={editingLesson}
                parts={parts}
                onClose={() => setEditingLesson(null)}
                onUpdate={handleLessonUpdate}
            />
        </div>
    );
}
