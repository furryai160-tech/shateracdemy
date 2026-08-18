'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    MessageSquare,
    Sparkles,
    Plus,
    Search,
    ThumbsUp,
    CheckCircle2,
    Clock,
    Flame,
    HelpCircle,
    Trophy,
    Radio,
    Image as ImageIcon,
    Mic,
    PenTool,
    ChevronLeft,
    ChevronRight,
    Award,
    Loader2,
    Hash,
    Zap
} from 'lucide-react';
import { fetchAPI } from '../../../lib/api';
import CreatePostModal from '../../../components/community/CreatePostModal';

export default function CommunityPage() {
    const [categories, setCategories] = useState<any[]>([]);
    const [posts, setPosts] = useState<any[]>([]);
    const [leaderboard, setLeaderboard] = useState<any[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [filterSort, setFilterSort] = useState<'newest' | 'popular' | 'unsolved'>('newest');
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    useEffect(() => {
        loadData();
    }, [selectedCategory, filterSort]);

    const loadData = async () => {
        setLoading(true);
        try {
            const [catsRes, postsRes, leadersRes] = await Promise.all([
                fetchAPI('/forum/categories'),
                fetchAPI(
                    `/forum/posts?sort=${filterSort}${
                        selectedCategory !== 'all' ? `&categorySlug=${selectedCategory}` : ''
                    }${searchQuery ? `&search=${encodeURIComponent(searchQuery)}` : ''}`
                ),
                fetchAPI('/forum/leaderboard?limit=5'),
            ]);

            setCategories(Array.isArray(catsRes) ? catsRes : []);
            setPosts(postsRes?.posts || []);
            setLeaderboard(Array.isArray(leadersRes) ? leadersRes : []);
        } catch (err) {
            console.error('Error loading community data:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        loadData();
    };

    const handleVote = async (e: React.MouseEvent, postId: string) => {
        e.preventDefault();
        e.stopPropagation();
        try {
            const res = await fetchAPI('/forum/vote', {
                method: 'POST',
                body: JSON.stringify({ postId, type: 'UPVOTE' }),
            });
            setPosts((prev) =>
                prev.map((p) => {
                    if (p.id === postId) {
                        const delta = res.status === 'ADDED' ? 1 : res.status === 'REMOVED' ? -1 : 0;
                        return { ...p, upvotesCount: Math.max(0, (p.upvotesCount || 0) + delta) };
                    }
                    return p;
                })
            );
        } catch (err) {
            console.error(err);
        }
    };

    const categoryColors: Record<string, string> = {
        math: 'bg-blue-50 text-blue-700 border-blue-200',
        physics: 'bg-purple-50 text-purple-700 border-purple-200',
        'chemistry-biology': 'bg-green-50 text-green-700 border-green-200',
        languages: 'bg-rose-50 text-rose-700 border-rose-200',
        challenges: 'bg-amber-50 text-amber-700 border-amber-200',
        'study-tips': 'bg-teal-50 text-teal-700 border-teal-200',
        general: 'bg-slate-100 text-slate-600 border-slate-200',
    };

    return (
        <div className="p-6 max-w-7xl mx-auto" dir="rtl">

            {/* ─── Page Header ─── */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-800 flex items-center gap-2">
                        <span className="text-2xl">💬</span>
                        مجتمع ومنتدى شاطر
                    </h1>
                    <p className="text-slate-500 text-sm mt-1 font-medium">
                        اطرح مسألتك، تناقش مع زملائك، واستعن بتلميحات المعلم الذكي
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <Link
                        href="/student/community/lounges"
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-teal-300 hover:bg-teal-50 text-slate-700 hover:text-teal-700 text-sm font-bold transition-all shadow-sm"
                    >
                        <Radio className="w-4 h-4 text-teal-600" />
                        <span>غرف المذاكرة</span>
                    </Link>

                    <button
                        type="button"
                        onClick={() => setIsCreateModalOpen(true)}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-bold shadow-sm transition-all"
                    >
                        <Plus className="w-4 h-4" />
                        <span>اطرح سؤالاً</span>
                    </button>
                </div>
            </div>

            {/* ─── Categories Tabs ─── */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-5 scrollbar-none">
                <button
                    type="button"
                    onClick={() => setSelectedCategory('all')}
                    className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition border ${
                        selectedCategory === 'all'
                            ? 'bg-teal-700 text-white border-teal-700 shadow-sm'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-teal-300 hover:text-teal-700'
                    }`}
                >
                    كل المناقشات
                </button>

                {categories.map((cat) => (
                    <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategory(cat.slug)}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition border ${
                            selectedCategory === cat.slug
                                ? 'bg-teal-700 text-white border-teal-700 shadow-sm'
                                : 'bg-white text-slate-600 border-slate-200 hover:border-teal-300 hover:text-teal-700'
                        }`}
                    >
                        <span>{cat.name}</span>
                        {cat._count?.posts > 0 && (
                            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                                selectedCategory === cat.slug ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                            }`}>
                                {cat._count.posts}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* ─── Main Layout: Feed + Sidebar ─── */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

                {/* Left/Main Column: Feed */}
                <div className="lg:col-span-3 space-y-4">

                    {/* Search & Filter Bar */}
                    <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
                        <form onSubmit={handleSearch} className="relative w-full sm:w-72">
                            <input
                                type="text"
                                placeholder="ابحث في الأسئلة والمسائل..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-slate-50 text-slate-800 text-sm rounded-xl pr-10 pl-4 py-2.5 border border-slate-200 outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent placeholder:text-slate-400"
                            />
                            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
                        </form>

                        <div className="flex items-center gap-1 bg-slate-50 rounded-xl p-1 border border-slate-200">
                            {[
                                { key: 'newest', label: 'الأحدث', icon: Clock },
                                { key: 'popular', label: 'الأكثر تفاعلاً', icon: Flame },
                                { key: 'unsolved', label: 'تحتاج حل', icon: HelpCircle },
                            ].map(({ key, label, icon: Icon }) => (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => setFilterSort(key as any)}
                                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition ${
                                        filterSort === key
                                            ? 'bg-white text-teal-700 shadow-sm border border-slate-200'
                                            : 'text-slate-500 hover:text-slate-700'
                                    }`}
                                >
                                    <Icon className="w-3.5 h-3.5" />
                                    <span className="hidden sm:inline">{label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Posts Feed */}
                    {loading ? (
                        <div className="space-y-3">
                            {[1, 2, 3].map((n) => (
                                <div key={n} className="bg-white rounded-2xl p-6 border border-slate-200 animate-pulse space-y-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-xl bg-slate-200" />
                                        <div className="space-y-1.5 flex-1">
                                            <div className="h-3 bg-slate-200 rounded w-32" />
                                            <div className="h-2.5 bg-slate-100 rounded w-20" />
                                        </div>
                                    </div>
                                    <div className="h-5 bg-slate-200 rounded w-2/3" />
                                    <div className="h-3 bg-slate-100 rounded w-full" />
                                    <div className="h-3 bg-slate-100 rounded w-4/5" />
                                </div>
                            ))}
                        </div>
                    ) : posts.length === 0 ? (
                        <div className="bg-white rounded-2xl p-12 border border-slate-200 text-center flex flex-col items-center justify-center">
                            <div className="w-16 h-16 rounded-2xl bg-teal-50 border border-teal-100 flex items-center justify-center mb-4">
                                <HelpCircle className="w-8 h-8 text-teal-600" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-800 mb-1">لا توجد أسئلة هنا بعد</h3>
                            <p className="text-sm text-slate-500 max-w-sm mb-6">كن أول من يطرح مسألة أو يشارك فائدة علمية واكسب نقاط الشرف!</p>
                            <button
                                type="button"
                                onClick={() => setIsCreateModalOpen(true)}
                                className="px-6 py-2.5 rounded-xl bg-teal-700 text-white text-sm font-bold hover:bg-teal-800 transition shadow-sm"
                            >
                                اطرح أول سؤال الآن
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {posts.map((post) => (
                                <Link
                                    key={post.id}
                                    href={`/student/community/${post.id}`}
                                    className="group block bg-white hover:bg-slate-50/80 rounded-2xl p-5 border border-slate-200 hover:border-teal-300 shadow-sm hover:shadow transition-all duration-200"
                                >
                                    {/* Author Row */}
                                    <div className="flex items-center justify-between gap-3 mb-3">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 text-white flex items-center justify-center font-bold text-sm shadow-sm shrink-0">
                                                {post.isAnonymous ? 'م' : post.author?.name?.[0] || 'ط'}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-1.5">
                                                    <span className="text-sm font-bold text-slate-800">
                                                        {post.isAnonymous ? 'طالب (مجهول)' : post.author?.name || 'طالب'}
                                                    </span>
                                                    {post.author?.forumRank && (
                                                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700 font-semibold border border-amber-200">
                                                            {post.author.forumRank}
                                                        </span>
                                                    )}
                                                </div>
                                                <span className="text-[11px] text-slate-400 font-medium">
                                                    {new Date(post.createdAt).toLocaleDateString('ar-EG', {
                                                        month: 'short', day: 'numeric',
                                                        hour: '2-digit', minute: '2-digit',
                                                    })}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 shrink-0">
                                            {post.isSolved && (
                                                <span className="flex items-center gap-1 text-[11px] font-bold bg-green-50 text-green-700 px-2.5 py-1 rounded-lg border border-green-200">
                                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                                    تم الحل
                                                </span>
                                            )}
                                            {(post.category?.slug || post.subject) && (
                                                <span className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border ${
                                                    categoryColors[post.category?.slug] || 'bg-slate-100 text-slate-600 border-slate-200'
                                                }`}>
                                                    {post.category?.name || post.subject}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Title & Snippet */}
                                    <h3 className="text-base font-bold text-slate-800 mb-1.5 group-hover:text-teal-700 transition leading-snug">
                                        {post.title}
                                    </h3>
                                    <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed mb-3 font-medium">
                                        {post.content}
                                    </p>

                                    {/* Attachment Badges */}
                                    {(post.images?.length > 0 || post.whiteboardData || post.voiceUrl || post.aiHint) && (
                                        <div className="flex items-center gap-2 mb-3 flex-wrap">
                                            {post.images?.length > 0 && (
                                                <span className="flex items-center gap-1 text-[11px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-lg border border-slate-200">
                                                    <ImageIcon className="w-3 h-3 text-blue-500" />
                                                    {post.images.length} صورة
                                                </span>
                                            )}
                                            {post.whiteboardData && (
                                                <span className="flex items-center gap-1 text-[11px] text-purple-700 bg-purple-50 px-2 py-0.5 rounded-lg border border-purple-200">
                                                    <PenTool className="w-3 h-3" />
                                                    رسمة سبورة
                                                </span>
                                            )}
                                            {post.voiceUrl && (
                                                <span className="flex items-center gap-1 text-[11px] text-rose-700 bg-rose-50 px-2 py-0.5 rounded-lg border border-rose-200">
                                                    <Mic className="w-3 h-3" />
                                                    تسجيل صوتي
                                                </span>
                                            )}
                                            {post.aiHint && (
                                                <span className="flex items-center gap-1 text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200 font-bold">
                                                    <Sparkles className="w-3 h-3" />
                                                    تلميح ذكي
                                                </span>
                                            )}
                                        </div>
                                    )}

                                    {/* Footer: Stats */}
                                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-400">
                                        <div className="flex items-center gap-4">
                                            <button
                                                type="button"
                                                onClick={(e) => handleVote(e, post.id)}
                                                className="flex items-center gap-1.5 text-slate-500 hover:text-teal-600 font-bold transition"
                                            >
                                                <ThumbsUp className="w-3.5 h-3.5" />
                                                <span>{post.upvotesCount || 0}</span>
                                            </button>
                                            <span className="flex items-center gap-1.5">
                                                <MessageSquare className="w-3.5 h-3.5" />
                                                <span>{post._count?.comments || 0} إجابة</span>
                                            </span>
                                        </div>

                                        <span className="text-teal-600 font-bold flex items-center gap-1 group-hover:gap-2 transition-all text-xs">
                                            <span>ناقش المسألة</span>
                                            <ChevronLeft className="w-3.5 h-3.5" />
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>

                {/* ─── Right Sidebar ─── */}
                <div className="space-y-4">

                    {/* Leaderboard Card */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center">
                                    <Trophy className="w-4 h-4 text-amber-600" />
                                </div>
                                <h3 className="font-bold text-slate-800 text-sm">المعلم الصغير 🏆</h3>
                            </div>
                            <Link href="/student/community/leaderboard" className="text-xs text-teal-600 font-bold hover:underline">
                                عرض الكل
                            </Link>
                        </div>

                        <div className="space-y-2">
                            {leaderboard.length === 0 ? (
                                <p className="text-xs text-slate-400 text-center py-4 font-medium">لا يوجد متصدرون بعد</p>
                            ) : leaderboard.map((user, i) => (
                                <div key={user.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100 hover:border-slate-200 transition">
                                    <div className="flex items-center gap-2.5">
                                        <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0 ${
                                            i === 0 ? 'bg-amber-400 text-white' :
                                            i === 1 ? 'bg-slate-300 text-slate-700' :
                                            i === 2 ? 'bg-amber-600 text-white' :
                                            'bg-slate-200 text-slate-600'
                                        }`}>
                                            {i + 1}
                                        </div>
                                        <div>
                                            <span className="text-xs font-bold text-slate-800 block truncate max-w-[100px]">{user.name}</span>
                                            <span className="text-[10px] text-amber-600 font-semibold">{user.forumRank}</span>
                                        </div>
                                    </div>
                                    <span className="text-xs font-extrabold text-teal-700 shrink-0">
                                        {user.forumPoints} نقطة
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Study Lounges CTA */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                        <div className="flex items-center gap-2 mb-3">
                            <div className="w-8 h-8 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center">
                                <Radio className="w-4 h-4 text-teal-600" />
                            </div>
                            <h4 className="font-bold text-slate-800 text-sm">غرف المذاكرة الصوتية</h4>
                        </div>
                        <p className="text-xs text-slate-500 mb-4 leading-relaxed font-medium">
                            ذاكر مع زملائك في غرف هادئة مع مؤقت بومودورو التركيز (25/5 دقيقة).
                        </p>
                        <Link
                            href="/student/community/lounges"
                            className="block w-full py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-bold text-center transition shadow-sm"
                        >
                            دخول غرف المذاكرة
                        </Link>
                    </div>

                    {/* Quick Stats / Tips */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                        <div className="flex items-center gap-2 mb-3">
                            <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center">
                                <Sparkles className="w-4 h-4 text-indigo-600" />
                            </div>
                            <h4 className="font-bold text-slate-800 text-sm">كيف تكسب النقاط؟</h4>
                        </div>
                        <ul className="space-y-2">
                            {[
                                { label: 'طرح سؤال', pts: '+5' },
                                { label: 'الإجابة على سؤال', pts: '+10' },
                                { label: 'الإجابة المختارة كأفضل حل', pts: '+50' },
                                { label: 'التصويت لإجابة', pts: '+2' },
                            ].map(({ label, pts }) => (
                                <li key={label} className="flex items-center justify-between text-xs font-medium text-slate-600 py-1.5 border-b border-slate-50 last:border-0">
                                    <span>{label}</span>
                                    <span className="font-extrabold text-teal-700">{pts} نقطة</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            {/* Create Post Modal */}
            <CreatePostModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onPostCreated={loadData}
                categories={categories}
            />
        </div>
    );
}
