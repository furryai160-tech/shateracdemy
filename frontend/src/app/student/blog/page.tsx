'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    BookOpen, Calendar, Pin, Eye, ThumbsUp, Search, ChevronLeft,
    Loader2, ListOrdered, ClipboardList, Lightbulb, AlertCircle, FileText,
} from 'lucide-react';
import { fetchAPI } from '../../../lib/api';

const CAT_CONFIG: Record<string, { icon: React.ReactNode; color: string; bg: string; border: string }> = {
    'جداول المذاكرة': { icon: <ListOrdered className="w-3.5 h-3.5" />, color: 'text-teal-700', bg: 'bg-teal-50', border: 'border-teal-200' },
    'خطة المنهج':    { icon: <ClipboardList className="w-3.5 h-3.5" />, color: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200' },
    'نصائح وتفوق':  { icon: <Lightbulb className="w-3.5 h-3.5" />, color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200' },
    'تنبيهات هامة': { icon: <AlertCircle className="w-3.5 h-3.5" />, color: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200' },
    'عام':           { icon: <FileText className="w-3.5 h-3.5" />, color: 'text-slate-600', bg: 'bg-slate-100', border: 'border-slate-200' },
};
function getCfg(cat: string) { return CAT_CONFIG[cat] || CAT_CONFIG['عام']; }

const DEFAULT_POSTS = [
    {
        id: 'p1',
        title: 'خطة المذاكرة والتفوق للأسبوع القادم 🚀',
        category: 'جداول المذاكرة',
        content: 'أهلاً بكم يا شباب! إليكم جدول المذاكرة المقترح للأسبوع الحالي لتنظيم الوقت بين مراجعة المحاضرات وحل التكليفات والامتحانات الأسبوعية.',
        isPinned: true,
        viewsCount: 420,
        likesCount: 58,
        createdAt: new Date().toISOString(),
        author: { name: 'المعلم' }
    },
    {
        id: 'p2',
        title: 'نصائح ذهبية لتنظيم الوقت وتجنب التشتت أثناء المذاكرة 💡',
        category: 'نصائح وتفوق',
        content: 'تقنية بومودورو (Pomodoro)، التجهيز المسبق لبيئة العمل، وتدوين الملاحظات الذكية هي مفتاح الاستيعاب السريع والتركيز العالي.',
        isPinned: false,
        viewsCount: 310,
        likesCount: 45,
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        author: { name: 'المعلم' }
    },
    {
        id: 'p3',
        title: 'خارطة طريق إتقان منهج البكالوريا وهندسة البرمجيات 📚',
        category: 'خطة المنهج',
        content: 'دليل شامل خطوة بخطوة للربط بين المفاهيم النظرية والتطبيق العملي في المشاريع وحل أسئلة الامتحانات الوزارية بامتياز.',
        isPinned: false,
        viewsCount: 520,
        likesCount: 89,
        createdAt: new Date(Date.now() - 172800000).toISOString(),
        author: { name: 'المعلم' }
    }
];

export default function StudentBlogPage() {
    const [posts, setPosts] = useState<any[]>(DEFAULT_POSTS);
    const [loading, setLoading] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const categories = ['جداول المذاكرة', 'خطة المنهج', 'نصائح وتفوق', 'تنبيهات هامة', 'عام'];

    useEffect(() => { loadBlogPosts(); }, [selectedCategory]);

    const loadBlogPosts = async () => {
        setLoading(true);
        try {
            const data = await fetchAPI(`/blog${selectedCategory !== 'all' ? `?category=${encodeURIComponent(selectedCategory)}` : ''}`);
            if (Array.isArray(data) && data.length > 0) {
                setPosts(data);
            } else {
                setPosts(DEFAULT_POSTS);
            }
        } catch (err) {
            // Graceful fallback to default posts without breaking the UI
            setPosts(DEFAULT_POSTS);
        }
        finally { setLoading(false); }
    };

    const handleLike = async (e: React.MouseEvent, id: string) => {
        e.preventDefault(); e.stopPropagation();
        try {
            await fetchAPI(`/blog/${id}/like`, { method: 'POST' });
            setPosts((prev) => prev.map((p) => p.id === id ? { ...p, likesCount: (p.likesCount || 0) + 1 } : p));
        } catch (err) {
            setPosts((prev) => prev.map((p) => p.id === id ? { ...p, likesCount: (p.likesCount || 0) + 1 } : p));
        }
    };

    const filtered = posts.filter((p) => !searchQuery || p.title.toLowerCase().includes(searchQuery.toLowerCase()) || p.content.toLowerCase().includes(searchQuery.toLowerCase()));
    const pinned   = filtered.filter((p) => p.isPinned);
    const regular  = filtered.filter((p) => !p.isPinned);

    return (
        <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-5" dir="rtl">
            {/* Header Card */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700 shrink-0">
                        <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                        <h1 className="text-base font-black text-slate-800">مدونة شاطر — توجيهات وخطط المعلم 📚</h1>
                        <p className="text-xs text-slate-500 font-medium mt-0.5">جداول المذاكرة، خطط المنهج، ونصائح التفوق من المعلم مباشرةً</p>
                    </div>
                </div>
                <Link href="/student/community" className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold transition whitespace-nowrap border border-slate-200">
                    <span>منتدى الطلاب</span><ChevronLeft className="w-4 h-4" />
                </Link>
            </div>

            {/* Filters + Search */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none flex-1">
                    <button type="button" onClick={() => setSelectedCategory('all')}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition border ${selectedCategory === 'all' ? 'bg-teal-700 text-white border-teal-700 shadow-sm' : 'bg-white text-slate-600 border-slate-200 hover:border-teal-300'}`}>
                        كل المنشورات
                    </button>
                    {categories.map((cat) => {
                        const cfg = getCfg(cat);
                        return (
                            <button key={cat} type="button" onClick={() => setSelectedCategory(cat)}
                                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition border ${selectedCategory === cat ? `${cfg.bg} ${cfg.color} ${cfg.border} shadow-sm` : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'}`}>
                                {cfg.icon}{cat}
                            </button>
                        );
                    })}
                </div>
                <div className="relative w-full sm:w-64 shrink-0">
                    <input type="text" placeholder="بحث في الجداول والنصائح..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white text-slate-800 text-sm rounded-xl pr-9 pl-4 py-2.5 border border-slate-200 outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent placeholder:text-slate-400" />
                    <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
                </div>
            </div>

            {/* Content */}
            {loading ? (
                <div className="flex items-center justify-center p-16 gap-2 text-teal-700 font-bold text-sm">
                    <Loader2 className="w-6 h-6 animate-spin" /><span>جاري تحميل التوجيهات والجداول...</span>
                </div>
            ) : filtered.length === 0 ? (
                <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 space-y-3">
                    <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
                    <h3 className="font-bold text-slate-600">لا توجد منشورات في هذا القسم حتى الآن</h3>
                    <p className="text-sm text-slate-400">تابع هذه الصفحة لمعرفة خطط المنهج والجداول فور نشرها</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {pinned.length > 0 && (
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <Pin className="w-4 h-4 text-teal-700 fill-teal-700" />
                                <span className="text-sm font-extrabold text-slate-700">منشورات مثبتة ومهمة</span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {pinned.map((post) => <BlogCard key={post.id} post={post} onLike={handleLike} pinned />)}
                            </div>
                        </div>
                    )}
                    {regular.length > 0 && (
                        <div className="space-y-3">
                            {pinned.length > 0 && <span className="text-sm font-extrabold text-slate-700">باقي المنشورات</span>}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {regular.map((post) => <BlogCard key={post.id} post={post} onLike={handleLike} />)}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

function BlogCard({ post, onLike, pinned = false }: { post: any; onLike: (e: React.MouseEvent, id: string) => void; pinned?: boolean }) {
    const cfg = getCfg(post.category);
    return (
        <Link href={`/student/blog/${post.id}`}
            className={`group bg-white rounded-2xl overflow-hidden border transition flex flex-col shadow-sm hover:shadow-md ${pinned ? 'border-teal-300 ring-2 ring-teal-100' : 'border-slate-200 hover:border-teal-300'}`}>
            {post.coverImage && (
                <div className="h-40 w-full overflow-hidden relative bg-slate-100">
                    <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                    {pinned && (
                        <span className="absolute top-2.5 right-2.5 flex items-center gap-1 bg-teal-700 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg">
                            <Pin className="w-2.5 h-2.5 fill-white" />مثبت ومهم
                        </span>
                    )}
                    <span className={`absolute bottom-2.5 right-2.5 flex items-center gap-1 ${cfg.bg} ${cfg.color} ${cfg.border} border text-[10px] font-bold px-2 py-0.5 rounded-lg`}>
                        {cfg.icon}{post.category}
                    </span>
                </div>
            )}
            {!post.coverImage && (
                <div className="px-4 pt-4 flex items-center justify-between">
                    <span className={`flex items-center gap-1 ${cfg.bg} ${cfg.color} ${cfg.border} border text-[11px] font-bold px-2.5 py-1 rounded-lg`}>
                        {cfg.icon}{post.category}
                    </span>
                    {pinned && <span className="flex items-center gap-1 text-teal-700 text-[11px] font-bold"><Pin className="w-3 h-3 fill-teal-700" />مثبت</span>}
                </div>
            )}
            <div className="p-4 flex-1 space-y-1.5">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <Calendar className="w-3 h-3" />
                    <span>{new Date(post.createdAt).toLocaleDateString('ar-EG', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                </div>
                <h3 className="font-bold text-slate-800 leading-snug line-clamp-2 group-hover:text-teal-700 transition text-sm">{post.title}</h3>
                <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed whitespace-pre-line">{post.content}</p>
            </div>
            <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{post.viewsCount || 0}</span>
                    <button type="button" onClick={(e) => onLike(e, post.id)} className="flex items-center gap-1 hover:text-teal-700 font-bold transition">
                        <ThumbsUp className="w-3.5 h-3.5" />{post.likesCount || 0}
                    </button>
                </div>
                <span className="text-teal-700 font-bold text-xs flex items-center gap-1 group-hover:gap-2 transition-all">
                    قراءة المنشور<ChevronLeft className="w-3.5 h-3.5" />
                </span>
            </div>
        </Link>
    );
}

