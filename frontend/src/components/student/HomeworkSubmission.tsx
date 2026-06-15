'use client';

import { useState, useEffect } from 'react';
import { Upload, CheckCircle, Loader2, FileText, FileImage } from 'lucide-react';
import { fetchAPI, getFileUrl, API_URL } from '../../lib/api';
import { toast } from 'sonner';

interface HomeworkSubmissionProps {
    lessonId: string;
}

export function HomeworkSubmission({ lessonId }: HomeworkSubmissionProps) {
    const [uploading, setUploading] = useState(false);
    const [submission, setSubmission] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadSubmission();
    }, [lessonId]);

    const loadSubmission = async () => {
        try {
            const data = await fetchAPI(`/homework/submissions/${lessonId}`);
            setSubmission(data);
        } catch (error) {
            console.error("Failed to load submission", error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        setUploading(true);
        try {
            const uploadedUrls: string[] = [];

            // Upload files
            for (const file of files) {
                const formData = new FormData();
                formData.append('file', file);
                const uploadRes = await fetch(`${API_URL}/uploads`, {
                    method: 'POST',
                    body: formData
                });
                
                if (!uploadRes.ok) throw new Error('Upload failed');
                const { url } = await uploadRes.json();
                uploadedUrls.push(url);
            }

            // Submit homework - save as JSON string if multiple, or simple string if one (for backwards compatibility, better to just JSON stringify)
            const fileUrlToSave = JSON.stringify(uploadedUrls);

            const submitRes = await fetchAPI('/homework', {
                method: 'POST',
                body: JSON.stringify({ lessonId, fileUrl: fileUrlToSave })
            });

            setSubmission(submitRes);
            toast.success('تم تسليم الواجب بنجاح!');
        } catch (error) {
            toast.error('حدث خطأ أثناء رفع الواجب');
            console.error(error);
        } finally {
            setUploading(false);
        }
    };

    if (loading) return <div className="animate-pulse h-16 bg-slate-100 rounded-xl"></div>;

    return (
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 mt-4" dir="rtl">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div>
                    <h3 className="font-bold text-lg text-slate-800 dark:text-white flex items-center gap-2">
                        {submission ? <CheckCircle className="text-green-500" size={20} /> : <FileImage className="text-blue-500" size={20} />}
                        تسليم إجابة الواجب
                    </h3>
                    <p className="text-slate-500 text-sm mt-1">
                        {submission 
                            ? `تم التسليم - الحالة: ${submission.status === 'PENDING' ? 'قيد المراجعة' : 'تم التقييم'}`
                            : 'قم برفع إجابتك كصورة أو ملف PDF ليقوم المعلم بمراجعتها'
                        }
                    </p>
                    {submission?.feedback && (
                        <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-lg text-sm border border-blue-100 dark:border-blue-800">
                            <strong>تعليق المعلم:</strong> {submission.feedback}
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                    <div className="flex flex-col gap-2">
                        {submission && (() => {
                            let urls: string[] = [];
                            try {
                                urls = JSON.parse(submission.fileUrl);
                                if (!Array.isArray(urls)) urls = [submission.fileUrl];
                            } catch {
                                urls = [submission.fileUrl];
                            }
                            return urls.map((u, i) => (
                                <a 
                                    key={i}
                                    href={getFileUrl(u)} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="px-4 py-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl font-medium text-sm transition-colors whitespace-nowrap text-center"
                                >
                                    {urls.length > 1 ? `عرض المرفق ${i + 1}` : 'عرض إجابتي'}
                                </a>
                            ));
                        })()}
                    </div>
                    
                    <button
                        onClick={() => document.getElementById(`hw-upload-${lessonId}`)?.click()}
                        disabled={uploading}
                        className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-600/20 active:scale-95 flex items-center justify-center gap-2 flex-1 md:flex-none whitespace-nowrap"
                    >
                        {uploading ? (
                            <><Loader2 size={18} className="animate-spin" /> جاري الرفع...</>
                        ) : (
                            <><Upload size={18} /> {submission ? 'إعادة رفع الواجب' : 'رفع الإجابة'}</>
                        )}
                    </button>
                    <input 
                        type="file" 
                        id={`hw-upload-${lessonId}`}
                        accept="image/*,application/pdf"
                        multiple
                        className="hidden" 
                        onChange={handleUpload}
                    />
                </div>
            </div>
        </div>
    );
}
