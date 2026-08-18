'use client';

import React, { useState, useRef } from 'react';
import {
    X,
    Image as ImageIcon,
    PenTool,
    Mic,
    Sparkles,
    Send,
    Loader2,
    EyeOff
} from 'lucide-react';
import MiniWhiteboard from './MiniWhiteboard';
import { AudioRecorder, AudioPlayer } from './AudioRecorderPlayer';
import { fetchAPI, getApiUrl } from '../../lib/api';

const resolveMediaUrl = (url: string | null | undefined): string | null => {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    const base = getApiUrl().replace(/\/$/, '');
    return `${base}${url.startsWith('/') ? url : '/' + url}`;
};

interface CreatePostModalProps {
    isOpen: boolean;
    onClose: () => void;
    onPostCreated: () => void;
    categories: any[];
}

export default function CreatePostModal({
    isOpen,
    onClose,
    onPostCreated,
    categories,
}: CreatePostModalProps) {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
    const [subject, setSubject] = useState('رياضيات');
    const [gradeLevel, setGradeLevel] = useState('ثانوية عامة');
    const [images, setImages] = useState<string[]>([]);
    const [voiceUrl, setVoiceUrl] = useState<string | null>(null);
    const [whiteboardUrl, setWhiteboardUrl] = useState<string | null>(null);
    const [isAnonymous, setIsAnonymous] = useState(false);
    const [generateAiHint, setGenerateAiHint] = useState(true);

    const [isWhiteboardOpen, setIsWhiteboardOpen] = useState(false);
    const [isAudioRecorderOpen, setIsAudioRecorderOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isUploadingImage, setIsUploadingImage] = useState(false);

    const fileInputRef = useRef<HTMLInputElement | null>(null);

    if (!isOpen) return null;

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
            
            // Append image markdown automatically to the content!
            const imgMarkdown = `\n![صورة مرفقة](${absoluteUrl})\n`;
            setContent(prev => prev + imgMarkdown);
            
            setImages((prev) => [...prev, absoluteUrl]);
        } catch (err) {
            console.error(err);
            alert('حدث خطأ أثناء رفع الصورة');
        } finally {
            setIsUploadingImage(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || !content.trim()) {
            alert('يرجى كتابة عنوان وتفاصيل السؤال');
            return;
        }

        setIsSubmitting(true);
        try {
            const allImages = [...images];
            if (whiteboardUrl && !allImages.includes(whiteboardUrl)) {
                allImages.push(whiteboardUrl);
            }

            await fetchAPI('/forum/posts', {
                method: 'POST',
                body: JSON.stringify({
                    title,
                    content,
                    categoryId: categoryId || categories[0]?.id,
                    subject,
                    gradeLevel,
                    images: allImages,
                    voiceUrl,
                    whiteboardData: whiteboardUrl,
                    isAnonymous,
                    generateAiHint,
                }),
            });

            onPostCreated();
            onClose();
        } catch (err: any) {
            console.error(err);
            alert(err.message || 'حدث خطأ أثناء نشر السؤال');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto" dir="rtl">
            <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl border border-slate-200 overflow-hidden my-8">
                {/* Header */}
                <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-teal-50/50 to-white">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-teal-600 text-white flex items-center justify-center font-bold shadow-md shadow-teal-500/20">
                            <Sparkles className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-900 text-lg">اطرح سؤالاً أو مسألة جديدة</h3>
                            <p className="text-xs text-slate-500">ناقش مسألتك مع زملائك والمعلمين واحصل على تلميحات ذكية فورية</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {/* Category & Subject Select */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">القسم / التصنيف</label>
                            <select
                                value={categoryId}
                                onChange={(e) => setCategoryId(e.target.value)}
                                className="w-full bg-slate-50 text-slate-900 text-xs rounded-xl p-2.5 border border-slate-200 outline-none focus:ring-2 focus:ring-teal-500"
                            >
                                {categories.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">المادة</label>
                            <select
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                                className="w-full bg-slate-50 text-slate-900 text-xs rounded-xl p-2.5 border border-slate-200 outline-none focus:ring-2 focus:ring-teal-500"
                            >
                                <option value="رياضيات">الرياضيات والجبر</option>
                                <option value="فيزياء">الفيزياء</option>
                                <option value="كيمياء">الكيمياء</option>
                                <option value="أحياء">الأحياء والجيولوجيا</option>
                                <option value="لغة عربية">اللغة العربية</option>
                                <option value="لغة إنجليزية">اللغة الإنجليزية</option>
                                <option value="أخرى">مادة أخرى / عام</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">المرحلة الدراسية</label>
                            <select
                                value={gradeLevel}
                                onChange={(e) => setGradeLevel(e.target.value)}
                                className="w-full bg-slate-50 text-slate-900 text-xs rounded-xl p-2.5 border border-slate-200 outline-none focus:ring-2 focus:ring-teal-500"
                            >
                                <option value="ثانوية عامة (الصف الثالث)">ثانوية عامة (الصف الثالث)</option>
                                <option value="الصف الثاني الثانوي">الصف الثاني الثانوي</option>
                                <option value="الصف الأول الثانوي">الصف الأول الثانوي</option>
                                <option value="المرحلة الإعدادية">المرحلة الإعدادية</option>
                                <option value="أخرى">عام</option>
                            </select>
                        </div>
                    </div>

                    {/* Title */}
                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">عنوان السؤال أو المسألة</label>
                        <input
                            type="text"
                            required
                            placeholder="مثال: مسألة على قانون كيرشوف الثاني في الدائرة الكهربية"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full bg-slate-50 text-slate-900 text-sm rounded-2xl p-3 border border-slate-200 outline-none focus:ring-2 focus:ring-teal-500"
                        />
                    </div>

                    {/* Content */}
                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">تفاصيل السؤال / نص المسألة</label>
                        <textarea
                            required
                            rows={6}
                            placeholder="اكتب تفاصيل المسألة أو ما النقطة التي تحتاج مساعدة في فهمها..."
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            className="w-full bg-slate-50 text-slate-900 text-sm rounded-2xl p-3 border border-slate-200 outline-none focus:ring-2 focus:ring-teal-500 resize-none"
                        />
                    </div>

                    {/* Media Attachments Toolbar */}
                    <div className="space-y-3 pt-2">
                        <div className="flex flex-wrap items-center gap-2">
                            {/* Upload Image Button */}
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handleImageUpload}
                            />
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={isUploadingImage}
                                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-teal-700 text-xs font-semibold border border-slate-200 transition"
                            >
                                {isUploadingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageIcon className="w-4 h-4 text-teal-600" />}
                                <span>إرفاق صورة مسألة</span>
                            </button>

                            {/* Open Mini Whiteboard */}
                            <button
                                type="button"
                                onClick={() => setIsWhiteboardOpen(true)}
                                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-teal-700 text-xs font-semibold border border-slate-200 transition"
                            >
                                <PenTool className="w-4 h-4 text-teal-600" />
                                <span>سبورة الرسم</span>
                            </button>

                            {/* Open Audio Recorder */}
                            <button
                                type="button"
                                onClick={() => setIsAudioRecorderOpen(!isAudioRecorderOpen)}
                                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-teal-700 text-xs font-semibold border border-slate-200 transition"
                            >
                                <Mic className="w-4 h-4 text-teal-600" />
                                <span>تسجيل صوتي</span>
                            </button>
                        </div>

                        {/* Audio Recorder Drawer */}
                        {isAudioRecorderOpen && (
                            <AudioRecorder
                                onAudioReady={(url) => {
                                    setVoiceUrl(url);
                                    setIsAudioRecorderOpen(false);
                                }}
                            />
                        )}

                        {/* Attachments Preview */}
                        <div className="flex flex-wrap gap-3 items-center">
                            {images.map((img, i) => (
                                <div key={i} className="relative group w-20 h-20 rounded-xl overflow-hidden border border-slate-200">
                                    <img src={img} alt="Attachment" className="w-full h-full object-cover" />
                                    <button
                                        type="button"
                                        onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
                                        className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-md opacity-0 group-hover:opacity-100 transition"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                </div>
                            ))}

                            {whiteboardUrl && (
                                <div className="relative group w-28 h-20 rounded-xl overflow-hidden border-2 border-teal-600 bg-white">
                                    <img src={whiteboardUrl} alt="Whiteboard" className="w-full h-full object-contain" />
                                    <span className="absolute bottom-1 right-1 bg-teal-600 text-white text-[9px] px-1.5 py-0.5 rounded font-bold">سبورة</span>
                                    <button
                                        type="button"
                                        onClick={() => setWhiteboardUrl(null)}
                                        className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-md opacity-0 group-hover:opacity-100 transition"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                </div>
                            )}

                            {voiceUrl && (
                                <div className="flex items-center gap-2">
                                    <AudioPlayer audioUrl={voiceUrl} />
                                    <button
                                        type="button"
                                        onClick={() => setVoiceUrl(null)}
                                        className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Features Toggles */}
                    <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                        <label className="flex items-center gap-2.5 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={generateAiHint}
                                onChange={(e) => setGenerateAiHint(e.target.checked)}
                                className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500"
                            />
                            <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                                <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                                <span>تفعيل المعلم الذكي (AI Hint) لإعطاء تلميحات للمسألة فور النشر</span>
                            </span>
                        </label>

                        <label className="flex items-center gap-2.5 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={isAnonymous}
                                onChange={(e) => setIsAnonymous(e.target.checked)}
                                className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500"
                            />
                            <span className="text-xs text-slate-600 flex items-center gap-1.5">
                                <EyeOff className="w-3.5 h-3.5" />
                                <span>نشر السؤال كمجهول الهوية (بدون إظهار اسمك لزملائك)</span>
                            </span>
                        </label>
                    </div>

                    {/* Submit Buttons */}
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-xs text-teal-600 font-bold">✨ تحصل على +5 نقاط عند نشر سؤالك</span>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2.5 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-bold transition"
                            >
                                إلغاء
                            </button>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-lg shadow-teal-500/25 transition disabled:opacity-50"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        <span>جاري النشر...</span>
                                    </>
                                ) : (
                                    <>
                                        <Send className="w-4 h-4" />
                                        <span>نشر السؤال الآن</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </form>
            </div>

            {/* Mini Whiteboard Modal */}
            <MiniWhiteboard
                isOpen={isWhiteboardOpen}
                onClose={() => setIsWhiteboardOpen(false)}
                onSave={(url) => setWhiteboardUrl(url)}
            />
        </div>
    );
}
