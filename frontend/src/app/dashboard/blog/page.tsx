'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
    Plus,
    Search,
    Edit,
    Trash2,
    Pin,
    Eye,
    ThumbsUp,
    Image as ImageIcon,
    Calendar,
    Sparkles,
    CheckCircle,
    X,
    Loader2,
    BookOpen,
    Filter,
    Layers
} from 'lucide-react';
import { fetchAPI, getApiUrl } from '../../../lib/api';

const resolveMediaUrl = (url: string | null | undefined): string | null => {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    const base = getApiUrl().replace(/\/$/, '');
    return `${base}${url.startsWith('/') ? url : '/' + url}`;
};

export default function TeacherBlogPage() {
    const [posts, setPosts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPost, setEditingPost] = useState<any | null>(null);
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [category, setCategory] = useState('جداول المذاكرة');
    const [coverImage, setCoverImage] = useState<string | null>(null);
    const [isPinned, setIsPinned] = useState(false);
    const [isPublished, setIsPublished] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploadingImage, setIsUploadingImage] = useState(false);

    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const categories = [
        'جداول المذاكرة',
        'خطة المنهج',
        'نصائح وتفوق',
        'تنبيهات هامة',
        'عام',
    ];

    useEffect(() => {
        loadPosts();
    }, [selectedCategory]);

    const loadPosts = async () => {
        setLoading(true);
        try {
            const data = await fetchAPI(
                `/blog/teacher${selectedCategory !== 'all' ? `?category=${encodeURIComponent(selectedCategory)}` : ''}`
            );
            setPosts(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Error loading blog posts:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (post: any = null) => {
        if (post) {
            setEditingPost(post);
            setTitle(post.title || '');
            setContent(post.content || '');
            setCategory(post.category || 'جداول المذاكرة');
            setCoverImage(post.coverImage || null);
            setIsPinned(post.isPinned || false);
            setIsPublished(post.isPublished !== undefined ? post.isPublished : true);
        } else {
            setEditingPost(null);
            setTitle('');
            setContent('');
            setCategory('جداول المذاكرة');
            setCoverImage(null);
            setIsPinned(false);
            setIsPublished(true);
        }
        setIsModalOpen(true);
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        setIsUploadingImage(true);
        try {
            const formData = new FormData();
            formData.append('file', files[0]);

            const token = localStorage.getItem('token');
            const baseUrl = getApiUrl();

            const res = await fetch(`${baseUrl}/uploads`, {
                method: 'POST',
                headers: {
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: formData,
            });

            if (!res.ok) throw new Error('فشل رفع الصورة');
            const data = await res.json();
            const absoluteUrl = resolveMediaUrl(data.url) || data.url;
            setCoverImage(absoluteUrl);
        } catch (err) {
            console.error(err);
            alert('حدث خطأ أثناء رفع صورة المقال');
        } finally {
            setIsUploadingImage(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleInlineImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        try {
            const formData = new FormData();
            formData.append('file', files[0]);

            const token = localStorage.getItem('token');
            const baseUrl = getApiUrl();

            const res = await fetch(`${baseUrl}/uploads`, {
                method: 'POST',
                headers: {
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: formData,
            });

            if (!res.ok) throw new Error('فشل رفع الصورة');
            const data = await res.json();
            const absoluteUrl = resolveMediaUrl(data.url) || data.url;
            
            // Append image markdown automatically to the content
            const imgMarkdown = `\n![صورة مرفقة](${absoluteUrl})\n`;
            setContent(prev => prev + imgMarkdown);
        } catch (err) {
            console.error(err);
            alert('حدث خطأ أثناء إرفاق الصورة');
        } finally {
            e.target.value = ''; // Reset file input
        }
    };

    const handleSavePost = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || !content.trim()) {
            alert('يرجى كتابة عنوان ومحتوى المنشور');
            return;
        }

        setIsSaving(true);
        try {
            const payload = {
                title,
                content,
                category,
                coverImage,
                isPinned,
                isPublished,
            };

            if (editingPost) {
                await fetchAPI(`/blog/${editingPost.id}`, {
                    method: 'PUT',
                    body: JSON.stringify(payload),
                });
            } else {
                await fetchAPI('/blog', {
                    method: 'POST',
                    body: JSON.stringify(payload),
                });
            }

            setIsModalOpen(false);
            loadPosts();
        } catch (err: any) {
            console.error(err);
            alert(err.message || 'حدث خطأ أثناء حفظ المنشور');
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('هل أنت متأكد من رغبتك في حذف هذا المنشور؟')) return;

        try {
            await fetchAPI(`/blog/${id}`, { method: 'DELETE' });
            loadPosts();
        } catch (err: any) {
            alert(err.message || 'حدث خطأ أثناء الحذف');
        }
    };

    const filteredPosts = posts.filter((p) => {
        if (!searchQuery) return true;
        return (
            p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.content.toLowerCase().includes(searchQuery.toLowerCase())
        );
    });

    return (
        <div className="space-y-5" dir="rtl">
            {/* Header */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700 shrink-0">
                        <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                        <h1 className="text-base font-black text-slate-800">المدونة وتوجيهات وخطط المنهج 📚</h1>
                        <p className="text-xs text-slate-500 font-medium mt-0.5">
                            انشر لطلابك جداول المذاكرة، خطة المنهج الأسبوعية، نصائح التفوق، والتعليمات الهامة
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => handleOpenModal()}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm shadow-sm transition"
                >
                    <Plus className="w-4 h-4" />
                    <span>كتابة منشور / جدول جديد</span>
                </button>
            </div>

            {/* Filters and Search */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 scrollbar-none">
                    <button type="button" onClick={() => setSelectedCategory('all')}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition border ${selectedCategory === 'all' ? 'bg-teal-700 text-white border-teal-700 shadow-sm' : 'bg-white text-slate-600 border-slate-200 hover:border-teal-300'}`}>
                        كل المنشورات ({posts.length})
                    </button>
                    {categories.map((cat) => (
                        <button key={cat} type="button" onClick={() => setSelectedCategory(cat)}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition border ${selectedCategory === cat ? 'bg-teal-700 text-white border-teal-700 shadow-sm' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'}`}>
                            {cat}
                        </button>
                    ))}
                </div>

                <div className="relative w-full sm:w-64 shrink-0">
                    <input type="text" placeholder="بحث في منشوراتك..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white text-slate-800 text-sm rounded-xl pr-9 pl-4 py-2.5 border border-slate-200 outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent placeholder:text-slate-400" />
                    <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
                </div>
            </div>

            {/* Posts Grid */}
            {loading ? (
                <div className="flex items-center justify-center p-16 text-teal-700 font-bold text-sm gap-2">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span>جاري تحميل المقالات...</span>
                </div>
            ) : filteredPosts.length === 0 ? (
                <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 space-y-3">
                    <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
                    <h3 className="font-bold text-slate-600">لا توجد منشورات حتى الآن</h3>
                    <p className="text-sm text-slate-400">ابدأ بنشر جدول المذاكرة أو خطة المنهج لطلابك الآن</p>
                    <button type="button" onClick={() => handleOpenModal()}
                        className="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm transition">
                        إنشاء منشور جديد
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredPosts.map((post) => (
                        <div key={post.id}
                            className={`bg-white rounded-2xl overflow-hidden border transition flex flex-col justify-between shadow-sm hover:shadow-md ${
                                post.isPinned ? 'border-teal-300 ring-2 ring-teal-100' : 'border-slate-200 hover:border-teal-300'
                            }`}>
                            <div>
                                {post.coverImage ? (
                                    <div className="h-40 w-full overflow-hidden relative bg-slate-100">
                                        <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
                                        {post.isPinned && (
                                            <span className="absolute top-2.5 right-2.5 flex items-center gap-1 bg-teal-700 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg">
                                                <Pin className="w-2.5 h-2.5 fill-white" />مثبت بالأعلى
                                            </span>
                                        )}
                                        <span className="absolute bottom-2.5 right-2.5 bg-slate-900/75 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded-lg">
                                            {post.category}
                                        </span>
                                    </div>
                                ) : (
                                    <div className="px-4 pt-4 flex items-center justify-between">
                                        <span className="bg-teal-50 text-teal-700 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-teal-200">
                                            {post.category}
                                        </span>
                                        {post.isPinned && (
                                            <span className="text-teal-700 flex items-center gap-1 text-[11px] font-bold">
                                                <Pin className="w-3 h-3 fill-teal-700" />مثبت
                                            </span>
                                        )}
                                    </div>
                                )}
                                <div className="p-4 space-y-1.5">
                                    <h3 className="font-bold text-sm text-slate-800 line-clamp-2 leading-snug">{post.title}</h3>
                                    <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed whitespace-pre-line">{post.content}</p>
                                </div>
                            </div>
                            <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                                <div className="flex items-center gap-3">
                                    <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{post.viewsCount || 0}</span>
                                    <span className="flex items-center gap-1"><ThumbsUp className="w-3.5 h-3.5" />{post.likesCount || 0}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <button type="button" onClick={() => handleOpenModal(post)}
                                        className="p-2 rounded-xl text-slate-400 hover:text-teal-700 hover:bg-teal-50 transition" title="تعديل">
                                        <Edit className="w-4 h-4" />
                                    </button>
                                    <button type="button" onClick={() => handleDelete(post.id)}
                                        className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition" title="حذف">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create / Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto" dir="rtl">
                    <div className="bg-white rounded-2xl w-full max-w-2xl shadow-xl border border-slate-200 overflow-hidden my-8">
                        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                            <h3 className="font-extrabold text-base text-slate-800">
                                {editingPost ? 'تعديل المنشور' : 'كتابة منشور / جدول جديد للطلاب'}
                            </h3>
                            <button onClick={() => setIsModalOpen(false)} className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSavePost} className="p-5 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">نوع المنشور / القسم</label>
                                <select value={category} onChange={(e) => setCategory(e.target.value)}
                                    className="w-full bg-slate-50 text-slate-800 text-sm rounded-xl p-3 border border-slate-200 outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent font-bold">
                                    {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">عنوان المنشور أو الجدول</label>
                                <input type="text" required placeholder="مثال: جدول مراجعة شهر أكتوبر + خطة إنهاء الباب الثاني"
                                    value={title} onChange={(e) => setTitle(e.target.value)}
                                    className="w-full bg-slate-50 text-slate-800 text-sm rounded-xl p-3 border border-slate-200 outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent placeholder:text-slate-400" />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">صورة الغلاف أو صورة الجدول / الخطة</label>
                                <div className="flex items-center gap-3">
                                    <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                                    <button type="button" onClick={() => fileInputRef.current?.click()} disabled={isUploadingImage}
                                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-teal-700 text-sm font-bold border border-slate-200 hover:border-teal-300 transition">
                                        {isUploadingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageIcon className="w-4 h-4" />}
                                        <span>رفع صورة من الجهاز</span>
                                    </button>
                                    {coverImage && (
                                        <div className="relative w-16 h-12 rounded-xl overflow-hidden border border-slate-200">
                                            <img src={coverImage} alt="Preview" className="w-full h-full object-cover" />
                                            <button type="button" onClick={() => setCoverImage(null)}
                                                className="absolute top-0.5 right-0.5 p-0.5 bg-red-600 text-white rounded">
                                                <X className="w-3 h-3" />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <label className="block text-xs font-bold text-slate-700">محتوى وتفاصيل المنشور / النصائح</label>
                                    <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-700 text-[11px] font-bold cursor-pointer transition">
                                        <input type="file" accept="image/*" className="hidden" onChange={handleInlineImageUpload} />
                                        <ImageIcon className="w-3.5 h-3.5" />
                                        <span>إدراج صورة في النص</span>
                                    </label>
                                </div>
                                <textarea required rows={8}
                                    placeholder="اكتب التوجيهات، خطوات المذاكرة، أو تفاصيل جدول المنهج لطلابك بالتفصيل..."
                                    value={content} onChange={(e) => setContent(e.target.value)}
                                    className="w-full bg-slate-50 text-slate-800 text-sm rounded-xl p-4 border border-slate-200 outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent resize-none leading-relaxed placeholder:text-slate-400" />
                            </div>

                            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={isPinned} onChange={(e) => setIsPinned(e.target.checked)}
                                        className="w-4 h-4 rounded accent-teal-700" />
                                    <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                                        <Pin className="w-3.5 h-3.5 text-teal-700" />
                                        تثبيت المنشور في أعلى صفحة الطلاب
                                    </span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)}
                                        className="w-4 h-4 rounded accent-teal-700" />
                                    <span className="text-xs font-bold text-slate-700">
                                        نشر المنشور فوراً (إلغاء التحديد يحفظه كمسودة)
                                    </span>
                                </label>
                            </div>

                            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                                <button type="button" onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2.5 rounded-xl text-slate-600 text-sm font-bold hover:bg-slate-50 transition">
                                    إلغاء
                                </button>
                                <button type="submit" disabled={isSaving}
                                    className="px-6 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm shadow-sm transition disabled:opacity-50">
                                    {isSaving ? 'جاري الحفظ...' : editingPost ? 'تحديث المنشور' : 'نشر الآن'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
