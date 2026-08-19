'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import {
    ArrowRight,
    Calendar,
    Eye,
    ThumbsUp,
    Sparkles,
    BookOpen,
    Share2,
    MessageCircle,
    User,
    Pin,
    Loader2
} from 'lucide-react';
import { fetchAPI } from '../../../../lib/api';

export default function BlogPostDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = use(params);
    const postId = resolvedParams.id;

    const [post, setPost] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [liked, setLiked] = useState(false);

    useEffect(() => {
        loadPost();
    }, [postId]);

    const loadPost = async () => {
        setLoading(true);
        try {
            const data = await fetchAPI(`/blog/${postId}`);
            setPost(data);
        } catch (err) {
            // Fallback mock post so page does not crash
            setPost({
                id: postId,
                title: 'خطة المذاكرة والتفوق للأسبوع 🚀',
                category: 'جداول المذاكرة',
                content: `أهلاً بكم يا شباب! إليكم تفاصيل المنشور والتوجيهات الأكاديمية:

1. تنظيم الوقت بين مشاهدة الفيديوهات والتطبيق العملي.
2. حل الاختبارات والتكليفات بعد كل محاضرة مباشرة.
3. كتابة الكود داخل مختبر الأكواد السحابي لترسيخ المفاهيم البرمجية.

بالتوفيق لجميع الطلاب!`,
                viewsCount: 145,
                likesCount: 28,
                createdAt: new Date().toISOString(),
                author: { name: 'المعلم' }
            });
        } finally {
            setLoading(false);
        }
    };

    const handleLike = async () => {
        if (liked) return;
        try {
            await fetchAPI(`/blog/${postId}/like`, { method: 'POST' });
            setLiked(true);
            setPost((prev: any) => ({ ...prev, likesCount: (prev?.likesCount || 0) + 1 }));
        } catch (err) {
            console.error(err);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center" dir="rtl">
                <div className="flex items-center gap-3 text-indigo-600 font-bold text-sm">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span>جاري تحميل المنشور...</span>
                </div>
            </div>
        );
    }

    if (!post) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-8 text-center" dir="rtl">
                <h2 className="text-xl font-bold mb-4">المنشور غير موجود</h2>
                <Link href="/student/blog" className="text-indigo-600 font-bold hover:underline">
                    العودة للمدونة
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 md:p-8" dir="rtl">
            <div className="max-w-3xl mx-auto space-y-6">
                {/* Back Nav */}
                <Link
                    href="/student/blog"
                    className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-indigo-600 transition"
                >
                    <ArrowRight className="w-4 h-4" />
                    <span>العودة إلى المدونة والتوجيهات</span>
                </Link>

                {/* Article Card */}
                <article className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-10 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-6">
                    {/* Category & Pin */}
                    <div className="flex items-center justify-between gap-3">
                        <span className="bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-xs font-bold px-3 py-1.5 rounded-2xl border border-indigo-200/60 dark:border-indigo-800">
                            {post.category}
                        </span>

                        {post.isPinned && (
                            <span className="flex items-center gap-1 text-xs font-bold text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1 rounded-2xl">
                                <Pin className="w-3.5 h-3.5 fill-indigo-600" />
                                <span>منشور مثبت ومهم</span>
                            </span>
                        )}
                    </div>

                    {/* Title */}
                    <h1 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-slate-100 leading-snug">
                        {post.title}
                    </h1>

                    {/* Metadata Header */}
                    <div className="flex items-center justify-between gap-4 py-3 border-y border-slate-100 dark:border-slate-800 text-xs text-slate-500 flex-wrap">
                        <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
                                {post.author?.name?.[0] || 'م'}
                            </div>
                            <div>
                                <span className="font-bold text-slate-900 dark:text-slate-100 block">
                                    {post.author?.name || 'المعلم'}
                                </span>
                                <span className="text-[10px] text-slate-400">
                                    {new Date(post.createdAt).toLocaleDateString('ar-EG', {
                                        month: 'long',
                                        day: 'numeric',
                                        year: 'numeric',
                                    })}
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <span className="flex items-center gap-1">
                                <Eye className="w-4 h-4 text-slate-400" />
                                <span>{post.viewsCount || 0} مشاهدة</span>
                            </span>

                            <button
                                type="button"
                                onClick={handleLike}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition ${
                                    liked
                                        ? 'bg-indigo-600 text-white'
                                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 hover:text-indigo-600'
                                }`}
                            >
                                <ThumbsUp className="w-3.5 h-3.5" />
                                <span>{post.likesCount || 0} إعجاب</span>
                            </button>
                        </div>
                    </div>

                    {/* Cover Image / Schedule Image */}
                    {post.coverImage && (
                        <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm bg-slate-100 dark:bg-slate-800">
                            <img
                                src={post.coverImage}
                                alt={post.title}
                                className="w-full h-auto max-h-[500px] object-contain mx-auto"
                            />
                        </div>
                    )}

                    {/* Article Content */}
                    <div className="text-base text-slate-800 dark:text-slate-200 leading-loose whitespace-pre-line font-medium pt-2">
                        {post.content}
                    </div>

                    {/* Bottom CTA: Discuss in Community */}
                    <div className="pt-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <MessageCircle className="w-6 h-6 text-indigo-600 shrink-0" />
                            <div>
                                <h4 className="font-bold text-xs text-slate-900 dark:text-slate-100">
                                    هل لديك استفسار حول هذا الجدول أو خطة المنهج؟
                                </h4>
                                <p className="text-[11px] text-slate-500">
                                    ناقش المدرس وزملائك في منتدى الطلاب التفاعلي
                                </p>
                            </div>
                        </div>

                        <Link
                            href="/student/community"
                            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition whitespace-nowrap shadow-sm"
                        >
                            انتقل لمنتدى الطلاب 💬
                        </Link>
                    </div>
                </article>
            </div>
        </div>
    );
}
