'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    ArrowRight,
    ThumbsUp,
    CheckCircle,
    CheckCircle2,
    MessageSquare,
    Share2,
    Mic,
    PenTool,
    Image as ImageIcon,
    Send,
    Loader2,
    Sparkles,
    User,
    Award,
    Eye,
    X,
    Check
} from 'lucide-react';
import { fetchAPI, getApiUrl } from '../../../../lib/api';
import { getStoredToken } from '../../../../lib/auth';
import { AudioPlayer, AudioRecorder } from '../../../../components/community/AudioRecorderPlayer';
import MiniWhiteboard from '../../../../components/community/MiniWhiteboard';
import AiHintBox from '../../../../components/community/AiHintBox';

const resolveMediaUrl = (url: string | null | undefined): string | null => {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    const base = getApiUrl().replace(/\/$/, '');
    return `${base}${url.startsWith('/') ? url : '/' + url}`;
};

export default function PostDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = use(params);
    const postId = resolvedParams.id;
    const router = useRouter();

    const [post, setPost] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState<any>(null);

    // New Comment State
    const [commentContent, setCommentContent] = useState('');
    const [commentVoiceUrl, setCommentVoiceUrl] = useState<string | null>(null);
    const [commentWhiteboardUrl, setCommentWhiteboardUrl] = useState<string | null>(null);
    const [commentImages, setCommentImages] = useState<string[]>([]);
    const [isWhiteboardOpen, setIsWhiteboardOpen] = useState(false);
    const [isAudioRecorderOpen, setIsAudioRecorderOpen] = useState(false);
    const [isSubmittingComment, setIsSubmittingComment] = useState(false);
    const [isUploadingImage, setIsUploadingImage] = useState(false);

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                setCurrentUser(JSON.parse(userStr));
            } catch (e) {
                console.error(e);
            }
        }
        loadPost();
    }, [postId]);

    const loadPost = async () => {
        setLoading(true);
        try {
            const data = await fetchAPI(`/forum/posts/${postId}`);
            setPost(data);
        } catch (err) {
            console.error('Error loading post:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleVotePost = async () => {
        try {
            const res = await fetchAPI('/forum/vote', {
                method: 'POST',
                body: JSON.stringify({ postId, type: 'UPVOTE' }),
            });
            const delta = res.status === 'ADDED' ? 1 : res.status === 'REMOVED' ? -1 : 0;
            setPost((prev: any) => ({
                ...prev,
                upvotesCount: Math.max(0, (prev.upvotesCount || 0) + delta),
            }));
        } catch (err) {
            console.error(err);
        }
    };

    const handleVoteComment = async (commentId: string) => {
        try {
            const res = await fetchAPI('/forum/vote', {
                method: 'POST',
                body: JSON.stringify({ commentId, type: 'UPVOTE' }),
            });
            const delta = res.status === 'ADDED' ? 1 : res.status === 'REMOVED' ? -1 : 0;
            setPost((prev: any) => ({
                ...prev,
                comments: prev.comments.map((c: any) => {
                    if (c.id === commentId) {
                        return { ...c, upvotesCount: Math.max(0, (c.upvotesCount || 0) + delta) };
                    }
                    return c;
                }),
            }));
        } catch (err) {
            console.error(err);
        }
    };

    const handleMarkBestAnswer = async (commentId: string) => {
        try {
            await fetchAPI(`/forum/posts/${postId}/best-answer/${commentId}`, {
                method: 'POST',
            });
            loadPost();
        } catch (err: any) {
            alert(err.message || 'حدث خطأ أثناء اعتماد الإجابة');
        }
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        setIsUploadingImage(true);
        try {
            const formData = new FormData();
            formData.append('file', files[0]);

            const token = getStoredToken();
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
            
            // Append image markdown to comment box automatically
            const imgMarkdown = `\n![صورة مرفقة](${absoluteUrl})\n`;
            setCommentContent(prev => prev + imgMarkdown);

            setCommentImages((prev) => [...prev, absoluteUrl]);
        } catch (err) {
            console.error(err);
            alert('حدث خطأ أثناء رفع الصورة');
        } finally {
            setIsUploadingImage(false);
            e.target.value = ''; // Reset file input
        }
    };

    const handleSubmitComment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!commentContent.trim() && !commentVoiceUrl && !commentWhiteboardUrl && commentImages.length === 0) {
            alert('يرجى كتابة نص الإجابة أو تسجيل مقطع صوتي أو رسم توضيح');
            return;
        }

        setIsSubmittingComment(true);
        try {
            const allImages = [...commentImages];
            if (commentWhiteboardUrl && !allImages.includes(commentWhiteboardUrl)) {
                allImages.push(commentWhiteboardUrl);
            }

            await fetchAPI(`/forum/posts/${postId}/comments`, {
                method: 'POST',
                body: JSON.stringify({
                    content: commentContent,
                    images: allImages,
                    voiceUrl: commentVoiceUrl,
                    whiteboardData: commentWhiteboardUrl,
                }),
            });

            // Reset form
            setCommentContent('');
            setCommentVoiceUrl(null);
            setCommentWhiteboardUrl(null);
            setCommentImages([]);
            setIsAudioRecorderOpen(false);

            loadPost();
        } catch (err: any) {
            console.error(err);
            alert(err.message || 'حدث خطأ أثناء إضافة إجابتك');
        } finally {
            setIsSubmittingComment(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center" dir="rtl">
                <div className="flex items-center gap-3 text-teal-700 font-bold text-sm">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span>جاري تحميل تفاصيل المناقشة...</span>
                </div>
            </div>
        );
    }

    if (!post) {
        return (
            <div className="min-h-screen bg-slate-50 p-8 text-center" dir="rtl">
                <h2 className="text-xl font-bold mb-4">المنشور غير موجود</h2>
                <Link href="/student/community" className="text-teal-700 font-bold hover:underline">
                    العودة للمنتدى
                </Link>
            </div>
        );
    }

    const canMarkBest =
        currentUser &&
        (currentUser.id === post.authorId || currentUser.role === 'TEACHER' || currentUser.role === 'SUPER_ADMIN');

    return (
        <>
        <div className="p-4 md:p-6 max-w-4xl mx-auto" dir="rtl">
            <div className="space-y-5">
                {/* Back Nav */}
                <Link
                    href="/student/community"
                    className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-teal-700 transition"
                >
                    <ArrowRight className="w-4 h-4" />
                    <span>العودة إلى مجتمع الطلاب</span>
                </Link>

                {/* Question Main Card */}
                <div className="bg-white rounded-2xl p-5 md:p-6 border border-slate-200 shadow-sm space-y-5">
                    {/* Header: Author info & Badges */}
                    <div className="flex items-center justify-between gap-4 flex-wrap border-b border-slate-100 pb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 text-white flex items-center justify-center font-bold text-base shadow-sm">
                                {post.isAnonymous ? 'م' : post.author?.name?.[0] || 'ط'}
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <h4 className="font-bold text-slate-800 text-sm">
                                        {post.isAnonymous ? 'طالب (مجهول الهوية)' : post.author?.name || 'طالب شاطر'}
                                    </h4>
                                    {post.author?.forumRank && (
                                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-bold border border-amber-200">
                                            {post.author.forumRank}
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-0.5">
                                    <span>
                                        {new Date(post.createdAt).toLocaleDateString('ar-EG', {
                                            month: 'long',
                                            day: 'numeric',
                                            year: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit',
                                        })}
                                    </span>
                                    {post.gradeLevel && <span>• {post.gradeLevel}</span>}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            {post.isSolved && (
                                <span className="flex items-center gap-1.5 text-xs font-bold bg-green-50 text-green-700 px-3 py-1.5 rounded-xl border border-green-200">
                                    <CheckCircle2 className="w-4 h-4" />
                                    <span>مسألة محلولة</span>
                                </span>
                            )}

                            <span className="text-xs font-bold bg-slate-100 text-slate-600 px-3 py-1.5 rounded-xl border border-slate-200">
                                {post.category?.name || post.subject}
                            </span>
                        </div>
                    </div>

                    {/* Question Content */}
                    <div className="space-y-3">
                        <h1 className="text-xl font-extrabold text-slate-800 leading-snug">
                            {post.title}
                        </h1>

                        <div className="text-sm text-slate-600 leading-relaxed whitespace-pre-line font-medium">
                            {post.content}
                        </div>
                    </div>

                    {/* Attached Images */}
                    {post.images?.length > 0 && (
                        <div className="space-y-2">
                            <span className="text-xs font-bold text-slate-500">صور المسألة / المستندات المرفقة:</span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                                {post.images.map((img: string, i: number) => (
                                    <a
                                        key={i}
                                        href={img}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="group relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100 aspect-video flex items-center justify-center hover:opacity-95 transition"
                                    >
                                        <img src={img} alt="Attachment" className="w-full h-full object-contain" />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-bold transition">
                                            تكبير الصورة 🔍
                                        </div>
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Attached Voice Note */}
                    {post.voiceUrl && (
                        <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-3 flex-wrap">
                            <span className="text-xs font-bold text-teal-700 flex items-center gap-1.5">
                                <Mic className="w-4 h-4" />
                                <span>شرح صوتي من صاحب السؤال:</span>
                            </span>
                            <AudioPlayer audioUrl={post.voiceUrl} />
                        </div>
                    )}

                    {/* AI Smart Hint Box Component */}
                    <AiHintBox postId={post.id} initialHint={post.aiHint} />

                    {/* Footer Actions */}
                    <div className="flex items-center justify-between pt-4 border-t border-slate-100 text-xs text-slate-500">
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={handleVotePost}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-50 text-teal-700 font-bold hover:bg-teal-100 transition border border-teal-200"
                            >
                                <ThumbsUp className="w-4 h-4" />
                                <span>{post.upvotesCount || 0} تأييد</span>
                            </button>

                            <span className="flex items-center gap-1">
                                <Eye className="w-4 h-4" />
                                <span>{post.viewsCount || 0} مشاهدة</span>
                            </span>
                        </div>

                        <span className="text-xs text-slate-400">
                            {post.comments?.length || 0} إجابات ومشاركات
                        </span>
                    </div>
                </div>

                {/* Answers / Comments Section */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                            <MessageSquare className="w-5 h-5 text-teal-600" />
                            <span>الإجابات وحلول الطلاب ({post.comments?.length || 0})</span>
                        </h3>
                    </div>

                    {/* Comments List */}
                    {post.comments?.length === 0 ? (
                        <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center text-slate-500 text-sm font-medium">
                            لا توجد إجابات بعد على هذا السؤال. كن أول من يجيب ويحصل على نقاط المعلم الصغير!
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {post.comments?.map((comment: any) => (
                                <div
                                    key={comment.id}
                                    className={`rounded-2xl p-5 border transition ${
                                        comment.isBestAnswer
                                            ? 'bg-amber-50 border-amber-300 shadow-sm ring-2 ring-amber-400/30'
                                            : 'bg-white border-slate-200'
                                    }`}
                                >
                                    {/* Best Answer Header Banner */}
                                    {comment.isBestAnswer && (
                                        <div className="flex items-center gap-2 text-amber-700 font-extrabold text-xs mb-3 bg-amber-100 px-3 py-1.5 rounded-lg inline-flex border border-amber-200">
                                            <Award className="w-4 h-4" />
                                            <span>الإجابة النموذجية المعتمدة ⭐</span>
                                        </div>
                                    )}

                                    {/* Author Info */}
                                    <div className="flex items-center justify-between gap-4 mb-3">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs border border-slate-200">
                                                {comment.author?.name?.[0] || 'ط'}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-bold text-slate-800">
                                                        {comment.author?.name}
                                                    </span>
                                                    {comment.author?.forumRank && (
                                                        <span className="text-[10px] text-amber-600 font-semibold">
                                                            {comment.author.forumRank}
                                                        </span>
                                                    )}
                                                </div>
                                                <span className="text-[10px] text-slate-400">
                                                    {new Date(comment.createdAt).toLocaleDateString('ar-EG', {
                                                        month: 'short',
                                                        day: 'numeric',
                                                        hour: '2-digit',
                                                        minute: '2-digit',
                                                    })}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Mark Best Answer Action (Only for Author/Teacher) */}
                                        {canMarkBest && !comment.isBestAnswer && (
                                            <button
                                                type="button"
                                                onClick={() => handleMarkBestAnswer(comment.id)}
                                                className="flex items-center gap-1 px-3 py-1 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 text-xs font-bold border border-amber-500/30 transition"
                                            >
                                                <Check className="w-3.5 h-3.5" />
                                                <span>اعتماد كحل نموذجي</span>
                                            </button>
                                        )}
                                    </div>

                                    {/* Content */}
                                    <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line mb-4 font-medium">
                                        {comment.content}
                                    </p>

                                    {/* Images */}
                                    {comment.images?.length > 0 && (
                                        <div className="flex flex-wrap gap-2 mb-3">
                                            {comment.images.map((img: string, idx: number) => (
                                                <a
                                                    key={idx}
                                                    href={img}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="w-24 h-24 rounded-xl overflow-hidden border border-slate-200 block"
                                                >
                                                    <img src={img} alt="Comment Attachment" className="w-full h-full object-cover" />
                                                </a>
                                            ))}
                                        </div>
                                    )}

                                    {/* Voice Note */}
                                    {comment.voiceUrl && (
                                        <div className="mb-3">
                                            <AudioPlayer audioUrl={comment.voiceUrl} />
                                        </div>
                                    )}

                                    {/* Comment Footer */}
                                    <div className="flex items-center gap-3 pt-2 border-t border-slate-100 text-xs text-slate-500">
                                        <button
                                            type="button"
                                            onClick={() => handleVoteComment(comment.id)}
                                            className="flex items-center gap-1 text-slate-600 hover:text-teal-700 font-bold transition"
                                        >
                                            <ThumbsUp className="w-3.5 h-3.5" />
                                            <span>{comment.upvotesCount || 0} شكر</span>
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Add Answer Box */}
                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center border border-teal-200">
                            <PenTool className="w-4 h-4" />
                        </div>
                        <h4 className="font-bold text-sm text-slate-800">اكتب حلك أو شارك برأيك</h4>
                    </div>

                    <form onSubmit={handleSubmitComment} className="space-y-4">
                        <textarea
                            rows={3}
                            placeholder="اكتب خطوات الحل أو التوضيح هنا لزملائك..."
                            value={commentContent}
                            onChange={(e) => setCommentContent(e.target.value)}
                            className="w-full bg-slate-50 text-slate-800 text-sm rounded-xl p-4 border border-slate-200 outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent resize-none placeholder:text-slate-400"
                        />

                        {/* Attachments Toolbar */}
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2">
                                <label className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-teal-50 text-slate-600 hover:text-teal-700 text-xs font-semibold cursor-pointer border border-slate-200 hover:border-teal-300 transition">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={handleImageUpload}
                                    />
                                    <ImageIcon className="w-4 h-4 text-teal-600" />
                                    <span>إرفاق صورة</span>
                                </label>

                                <button
                                    type="button"
                                    onClick={() => setIsWhiteboardOpen(true)}
                                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-teal-50 text-slate-600 hover:text-teal-700 text-xs font-semibold border border-slate-200 hover:border-teal-300 transition"
                                >
                                    <PenTool className="w-4 h-4 text-teal-600" />
                                    <span>رسم على السبورة</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setIsAudioRecorderOpen(!isAudioRecorderOpen)}
                                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-teal-50 text-slate-600 hover:text-teal-700 text-xs font-semibold border border-slate-200 hover:border-teal-300 transition"
                                >
                                    <Mic className="w-4 h-4 text-teal-600" />
                                    <span>تسجيل صوتي</span>
                                </button>
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmittingComment}
                                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-bold shadow-sm transition disabled:opacity-50"
                            >
                                {isSubmittingComment ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <>
                                        <Send className="w-4 h-4" />
                                        <span>إرسال الإجابة (+10 نقاط)</span>
                                    </>
                                )}
                            </button>
                        </div>

                        {/* Audio Recorder Drawer */}
                        {isAudioRecorderOpen && (
                            <AudioRecorder
                                onAudioReady={(url) => {
                                    setCommentVoiceUrl(url);
                                    setIsAudioRecorderOpen(false);
                                }}
                            />
                        )}

                        {/* Comment Attachments Preview */}
                        <div className="flex flex-wrap gap-2 items-center">
                            {commentImages.map((img, i) => (
                                <div key={i} className="relative group w-16 h-16 rounded-xl overflow-hidden border border-slate-200">
                                    <img src={img} alt="Attachment" className="w-full h-full object-cover" />
                                    <button
                                        type="button"
                                        onClick={() => setCommentImages((prev) => prev.filter((_, idx) => idx !== i))}
                                        className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-md opacity-0 group-hover:opacity-100 transition"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                </div>
                            ))}

                            {commentWhiteboardUrl && (
                                <div className="relative group w-24 h-16 rounded-xl overflow-hidden border-2 border-purple-500 bg-white">
                                    <img src={commentWhiteboardUrl} alt="Whiteboard" className="w-full h-full object-contain" />
                                    <button
                                        type="button"
                                        onClick={() => setCommentWhiteboardUrl(null)}
                                        className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-md opacity-0 group-hover:opacity-100 transition"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                </div>
                            )}

                            {commentVoiceUrl && (
                                <div className="flex items-center gap-2">
                                    <AudioPlayer audioUrl={commentVoiceUrl} />
                                    <button
                                        type="button"
                                        onClick={() => setCommentVoiceUrl(null)}
                                        className="p-1 text-red-500 hover:bg-red-50 rounded-lg transition"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                            )}
                        </div>
                    </form>
                </div>
            </div>
        </div>

        <div>
            {/* Mini Whiteboard Modal */}
            <MiniWhiteboard
                isOpen={isWhiteboardOpen}
                onClose={() => setIsWhiteboardOpen(false)}
                onSave={(url) => setCommentWhiteboardUrl(url)}
            />
        </div>
        </>
    );
}
