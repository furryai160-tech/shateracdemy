'use client';

import { useState, useEffect, useRef } from 'react';
import { 
    Image as ImageIcon, 
    UploadCloud, 
    Copy, 
    Check, 
    Trash2, 
    Search, 
    ExternalLink, 
    Loader2, 
    Sparkles, 
    X,
    Filter,
    ArrowUpDown,
    RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

interface UploadedImage {
    id: string;
    name: string;
    url: string;
    viewerUrl: string;
    size: number;
    width?: number;
    height?: number;
    timestamp: number;
}

const IMGBB_API_KEY = '688eb152ec7a8fc531f15b0a23c5e1c5';

const formatBytes = (bytes: number, decimals = 1) => {
    if (bytes === 0) return '0 بایت';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['بايت', 'كيلوبايت', 'ميغابايت', 'جيجابايت'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

export default function DashboardImagesPage() {
    // Files & upload state
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [uploadResult, setUploadResult] = useState<UploadedImage | null>(null);
    
    // UI states
    const [isDragging, setIsDragging] = useState(false);
    const [copiedId, setCopiedId] = useState<string | null>(null);
    
    // History & filtering state
    const [history, setHistory] = useState<UploadedImage[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'largest' | 'smallest'>('newest');
    
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Load history from localStorage on mount
    useEffect(() => {
        const stored = localStorage.getItem('shater_uploaded_images');
        if (stored) {
            try {
                setHistory(JSON.parse(stored));
            } catch (e) {
                console.error('Failed to parse upload history', e);
            }
        }
    }, []);

    // Save history to localStorage when changed
    const saveHistory = (newHistory: UploadedImage[]) => {
        setHistory(newHistory);
        localStorage.setItem('shater_uploaded_images', JSON.stringify(newHistory));
    };

    // Handle file selection
    const handleFileSelect = (file: File) => {
        if (!file.type.startsWith('image/')) {
            toast.error('عذراً، يرجى اختيار ملف صورة فقط.');
            return;
        }
        if (file.size > 15 * 1024 * 1024) { // 15MB limit
            toast.error('عذراً، الحد الأقصى لحجم الصورة هو 15 ميجابايت.');
            return;
        }
        setSelectedFile(file);
        setPreviewUrl(URL.createObjectURL(file));
        setUploadResult(null);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            handleFileSelect(e.target.files[0]);
        }
    };

    // Drag and drop handlers
    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileSelect(e.dataTransfer.files[0]);
        }
    };

    // Reset upload zone
    const resetUpload = () => {
        setSelectedFile(null);
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
            setPreviewUrl(null);
        }
        setUploadResult(null);
        setUploadProgress(0);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    // Upload to ImgBB API
    const handleUpload = async () => {
        if (!selectedFile) return;

        setUploading(true);
        setUploadProgress(15);
        const toastId = toast.loading('جاري رفع الصورة إلى السيرفر...');

        try {
            const formData = new FormData();
            formData.append('image', selectedFile);
            
            setUploadProgress(45);
            
            const response = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
                method: 'POST',
                body: formData
            });

            setUploadProgress(80);

            if (!response.ok) {
                throw new Error('فشل الرفع، يرجى التحقق من الاتصال بالشبكة.');
            }

            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.error?.message || 'حدث خطأ أثناء رفع الصورة.');
            }

            setUploadProgress(100);

            const newImage: UploadedImage = {
                id: data.data.id || Math.random().toString(36).substr(2, 9),
                name: selectedFile.name,
                url: data.data.url,
                viewerUrl: data.data.url_viewer,
                size: selectedFile.size,
                width: Number(data.data.width) || undefined,
                height: Number(data.data.height) || undefined,
                timestamp: Date.now()
            };

            // Save to history
            const updatedHistory = [newImage, ...history];
            saveHistory(updatedHistory);
            
            setUploadResult(newImage);
            toast.success('تم رفع الصورة بنجاح وحفظها في السجل! 🎉', { id: toastId });
        } catch (error: any) {
            console.error('Upload Error:', error);
            toast.error(error.message || 'فشل رفع الصورة. يرجى المحاولة لاحقاً.', { id: toastId });
            setUploadProgress(0);
        } finally {
            setUploading(false);
        }
    };

    // Copy to clipboard with success state
    const handleCopy = (text: string, id: string) => {
        navigator.clipboard.writeText(text);
        setCopiedId(id);
        toast.success('تم نسخ رابط الصورة بنجاح!');
        setTimeout(() => setCopiedId(null), 2000);
    };

    // Delete image from local history
    const handleDelete = (id: string) => {
        const confirmed = window.confirm('هل أنت متأكد من حذف هذه الصورة من سجل الروابط؟ (لن يتم حذفها من الإنترنت، فقط من سجلك هنا)');
        if (confirmed) {
            const updated = history.filter(img => img.id !== id);
            saveHistory(updated);
            toast.success('تم حذف الصورة من السجل المحلي.');
        }
    };

    // Clear all local history
    const handleClearHistory = () => {
        const confirmed = window.confirm('هل أنت متأكد من مسح السجل بالكامل؟ لن تتمكن من استرجاع الروابط من هنا مجدداً.');
        if (confirmed) {
            saveHistory([]);
            toast.success('تم مسح السجل بالكامل.');
        }
    };

    // Filter and sort history
    const filteredHistory = history.filter(img => 
        img.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const sortedHistory = [...filteredHistory].sort((a, b) => {
        if (sortBy === 'newest') return b.timestamp - a.timestamp;
        if (sortBy === 'oldest') return a.timestamp - b.timestamp;
        if (sortBy === 'largest') return b.size - a.size;
        if (sortBy === 'smallest') return a.size - b.size;
        return 0;
    });

    return (
        <div className="space-y-8 font-sans" dir="rtl">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <Sparkles className="text-indigo-500 animate-pulse shrink-0" size={24} />
                        مركز رفع الصور والوسائط
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                        قم برفع صورك بشكل دائم ومجاني للحصول على روابط مباشرة عامة لإدراجها في الدروس والمذكرات والامتحانات.
                    </p>
                </div>
                {history.length > 0 && (
                    <button
                        onClick={handleClearHistory}
                        className="flex items-center gap-2 px-4 py-2 bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 rounded-xl font-bold text-sm transition-colors border border-red-200/50 dark:border-red-900/50 shrink-0"
                    >
                        <Trash2 size={16} />
                        مسح السجل بالكامل
                    </button>
                )}
            </div>

            {/* Upload Zone & Result Preview */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Upload Card */}
                <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col min-h-[400px]">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2 border-r-4 border-indigo-500 pr-2.5">
                        رفع صورة جديدة
                    </h2>
                    
                    <div className="flex-1 flex flex-col justify-center">
                        <AnimatePresence mode="wait">
                            {!previewUrl && (
                                <motion.div
                                    key="upload-zone"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    onDragOver={handleDragOver}
                                    onDragLeave={handleDragLeave}
                                    onDrop={handleDrop}
                                    onClick={() => fileInputRef.current?.click()}
                                    className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 min-h-[300px]
                                        ${isDragging 
                                            ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/15 scale-[0.99] shadow-inner' 
                                            : 'border-slate-300 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-500 hover:bg-slate-50/50 dark:hover:bg-slate-800/30'
                                        }`}
                                >
                                    <input 
                                        type="file" 
                                        ref={fileInputRef}
                                        onChange={handleInputChange}
                                        accept="image/*"
                                        className="hidden"
                                    />
                                    
                                    <motion.div
                                        animate={isDragging ? { y: -5, scale: 1.1 } : { y: 0 }}
                                        transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                                        className="w-16 h-16 bg-indigo-50 dark:bg-indigo-950/30 rounded-2xl flex items-center justify-center text-indigo-500 dark:text-indigo-400 mb-4 border border-indigo-100/50 dark:border-indigo-900/50 shadow-sm"
                                    >
                                        <UploadCloud size={32} />
                                    </motion.div>
                                    
                                    <p className="font-bold text-slate-700 dark:text-slate-200 mb-1.5 text-base">
                                        اسحب وأفلت الصورة هنا، أو اضغط للتصفح
                                    </p>
                                    <p className="text-xs text-slate-400 dark:text-slate-500 max-w-sm leading-relaxed font-medium">
                                        يدعم صيغ PNG, JPG, JPEG, WEBP, GIF <br/> الحد الأقصى للملف: 15 ميجابايت
                                    </p>
                                </motion.div>
                            )}

                            {previewUrl && !uploadResult && (
                                <motion.div
                                    key="preview-zone"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className="flex flex-col gap-5"
                                >
                                    <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 max-h-[300px] flex items-center justify-center p-2 shadow-inner">
                                        <img 
                                            src={previewUrl} 
                                            alt="Preview" 
                                            className="max-h-[280px] object-contain rounded-xl"
                                        />
                                        <button
                                            onClick={resetUpload}
                                            disabled={uploading}
                                            className="absolute top-3 left-3 bg-red-500 hover:bg-red-600 text-white p-2 rounded-full transition-colors shadow-md disabled:opacity-50"
                                            title="إلغاء واختيار صورة أخرى"
                                        >
                                            <X size={18} />
                                        </button>
                                    </div>

                                    {/* File details */}
                                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800/80 gap-2">
                                        <div className="overflow-hidden w-full sm:w-auto">
                                            <p className="text-sm font-bold text-slate-700 dark:text-slate-300 truncate" title={selectedFile?.name}>
                                                {selectedFile?.name}
                                            </p>
                                            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                                                الحجم: {selectedFile && formatBytes(selectedFile.size)}
                                            </p>
                                        </div>
                                        <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100/50 dark:border-indigo-900/50 uppercase whitespace-nowrap self-end sm:self-auto">
                                            {selectedFile?.type.split('/')[1]}
                                        </span>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex gap-3">
                                        <button
                                            onClick={resetUpload}
                                            disabled={uploading}
                                            className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold rounded-xl transition-colors disabled:opacity-50"
                                        >
                                            إلغاء
                                        </button>
                                        <button
                                            onClick={handleUpload}
                                            disabled={uploading}
                                            className="flex-2 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-md shadow-indigo-100 dark:shadow-none disabled:opacity-80"
                                        >
                                            {uploading ? (
                                                <>
                                                    <Loader2 className="animate-spin" size={20} />
                                                    <span>جاري الرفع ({uploadProgress}%)</span>
                                                </>
                                            ) : (
                                                <>
                                                    <UploadCloud size={20} />
                                                    <span>رفع وحفظ الصورة</span>
                                                </>
                                            )}
                                        </button>
                                    </div>
                                    
                                    {/* Upload progress bar */}
                                    {uploading && (
                                        <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden mt-1">
                                            <motion.div 
                                                className="bg-indigo-600 h-full rounded-full"
                                                initial={{ width: 0 }}
                                                animate={{ width: `${uploadProgress}%` }}
                                                transition={{ duration: 0.3 }}
                                            />
                                        </div>
                                    )}
                                </motion.div>
                            )}

                            {uploadResult && (
                                <motion.div
                                    key="success-zone"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className="space-y-5"
                                >
                                    <div className="relative rounded-2xl overflow-hidden border border-green-200 dark:border-green-900 bg-green-50/20 dark:bg-green-950/10 p-4 flex flex-col items-center justify-center min-h-[160px] gap-2">
                                        <div className="w-12 h-12 bg-green-100 dark:bg-green-950/50 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mb-1">
                                            <Check size={26} strokeWidth={3} />
                                        </div>
                                        <h3 className="font-bold text-green-800 dark:text-green-400 text-lg">تم رفع الصورة بنجاح!</h3>
                                        <p className="text-xs text-green-700 dark:text-green-500 font-medium">الروابط الدائمة جاهزة للاستخدام الآن</p>
                                    </div>

                                    {/* Link display & copying */}
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">الرابط المباشر (Direct Link):</label>
                                            <div className="flex gap-2">
                                                <input
                                                    type="text"
                                                    readOnly
                                                    value={uploadResult.url}
                                                    dir="ltr"
                                                    className="flex-1 px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 select-all"
                                                />
                                                <button
                                                    onClick={() => handleCopy(uploadResult.url, 'direct')}
                                                    className="px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 transition-colors shadow-sm shrink-0"
                                                >
                                                    {copiedId === 'direct' ? <Check size={18} /> : <Copy size={18} />}
                                                    <span className="hidden sm:inline">{copiedId === 'direct' ? 'تم النسخ' : 'نسخ'}</span>
                                                </button>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">رابط صفحة العرض (Viewer Link):</label>
                                            <div className="flex gap-2">
                                                <input
                                                    type="text"
                                                    readOnly
                                                    value={uploadResult.viewerUrl}
                                                    dir="ltr"
                                                    className="flex-1 px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-medium text-slate-500 dark:text-slate-400 focus:outline-none select-all"
                                                />
                                                <button
                                                    onClick={() => handleCopy(uploadResult.viewerUrl, 'viewer')}
                                                    className="px-4 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-colors shrink-0"
                                                >
                                                    {copiedId === 'viewer' ? <Check size={18} /> : <Copy size={18} />}
                                                    <span className="hidden sm:inline">{copiedId === 'viewer' ? 'تم النسخ' : 'نسخ'}</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex gap-3 pt-2">
                                        <a
                                            href={uploadResult.url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl transition-colors flex items-center justify-center gap-2 border border-slate-200 dark:border-slate-700 text-center"
                                        >
                                            <ExternalLink size={16} />
                                            معاينة في علامة تبويب جديدة
                                        </a>
                                        <button
                                            onClick={resetUpload}
                                            className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-colors text-center shadow-md shadow-indigo-100 dark:shadow-none"
                                        >
                                            رفع صورة أخرى
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Information Card (Right column) */}
                <div className="lg:col-span-5 bg-gradient-to-br from-indigo-900 to-indigo-950 dark:from-slate-900 dark:to-slate-950 p-6 rounded-2xl text-white border border-indigo-800/30 dark:border-slate-800 shadow-lg flex flex-col justify-between gap-6 relative overflow-hidden">
                    {/* Background glows */}
                    <div className="absolute top-0 left-0 w-40 h-40 bg-indigo-500/20 rounded-full blur-[60px]" />
                    <div className="absolute bottom-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-[50px]" />
                    
                    <div className="relative z-10 space-y-6">
                        <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center border border-white/15">
                            <ImageIcon size={24} className="text-indigo-300" />
                        </div>
                        
                        <div className="space-y-2">
                            <h3 className="text-xl font-bold text-white">لماذا مركز رفع الصور؟</h3>
                            <p className="text-indigo-200/90 text-sm leading-relaxed font-medium">
                                عند إعداد مذكرات PDF أو كتابة أسئلة امتحانات لطلابك، قد تحتاج لإرفاق صور توضيحية. تتيح لك هذه الصفحة تحويل أي صورة بجهازك إلى رابط مباشر، وبذلك يمكنك:
                            </p>
                        </div>

                        <ul className="space-y-3.5 text-sm text-indigo-100 font-medium">
                            <li className="flex items-start gap-2.5">
                                <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs shrink-0 mt-0.5 font-bold">✓</span>
                                <span>الحصول على روابط سريعة للصور لإضافتها في الامتحانات والواجبات.</span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs shrink-0 mt-0.5 font-bold">✓</span>
                                <span>استخدام الروابط المباشرة داخل محرر الدروس الإلكترونية (Rich Text Editors).</span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs shrink-0 mt-0.5 font-bold">✓</span>
                                <span>ضمان استقرار روابط الصور دون انتهاء الصلاحية عبر خوادم ImgBB العالمية.</span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs shrink-0 mt-0.5 font-bold">✓</span>
                                <span>الوصول السريع لصورك المرفوعة مسبقاً من خلال سجل الصور المحفوظ بمتصفحك.</span>
                            </li>
                        </ul>
                    </div>

                    <div className="relative z-10 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-indigo-300 font-bold">
                        <span>الخدمة مدعومة بواسطة ImgBB API</span>
                        <a 
                            href="https://imgbb.com" 
                            target="_blank" 
                            rel="noreferrer" 
                            className="flex items-center gap-1 hover:text-white transition-colors"
                        >
                            زيارة الموقع 
                            <ExternalLink size={12} />
                        </a>
                    </div>
                </div>
            </div>

            {/* History Section */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                
                {/* History Header & Filters */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/80">
                    <div className="flex items-center gap-3">
                        <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                            روابط الصور المرفوعة سابقاً
                        </h2>
                        <span className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-black px-2.5 py-1 rounded-full border border-slate-200/50 dark:border-slate-700/50">
                            {history.length} صور
                        </span>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
                        {/* Search Input */}
                        <div className="relative flex-1 sm:w-64">
                            <span className="absolute inset-y-0 right-3 flex items-center text-slate-400">
                                <Search size={18} />
                            </span>
                            <input
                                type="text"
                                placeholder="ابحث باسم الصورة..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-4 pr-10 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-sm font-bold text-slate-700 dark:text-slate-200"
                            />
                        </div>

                        {/* Sort Select */}
                        <div className="flex items-center gap-2 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-800 shrink-0 text-sm font-bold text-slate-700 dark:text-slate-300">
                            <ArrowUpDown size={16} className="text-slate-400" />
                            <select
                                value={sortBy}
                                onChange={(e: any) => setSortBy(e.target.value)}
                                className="bg-transparent focus:outline-none text-sm cursor-pointer"
                            >
                                <option value="newest" className="dark:bg-slate-900">الأحدث أولاً</option>
                                <option value="oldest" className="dark:bg-slate-900">الأقدم أولاً</option>
                                <option value="largest" className="dark:bg-slate-900">الأكبر حجماً</option>
                                <option value="smallest" className="dark:bg-slate-900">الأصغر حجماً</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* History Grid */}
                <AnimatePresence mode="popLayout">
                    {sortedHistory.length > 0 ? (
                        <motion.div 
                            layout
                            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6"
                        >
                            {sortedHistory.map((img) => (
                                <motion.div
                                    layout
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    transition={{ duration: 0.2 }}
                                    key={img.id}
                                    className="bg-slate-50 dark:bg-slate-800/30 rounded-2xl border border-slate-200/60 dark:border-slate-800/80 overflow-hidden flex flex-col group hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-300 relative"
                                >
                                    {/* Thumbnail Preview */}
                                    <div className="h-44 bg-slate-100 dark:bg-slate-900 flex items-center justify-center overflow-hidden relative border-b border-slate-200/50 dark:border-slate-800/50">
                                        <img 
                                            src={img.url} 
                                            alt={img.name} 
                                            loading="lazy"
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                        
                                        {/* Dimension overlay */}
                                        {img.width && img.height && (
                                            <span className="absolute bottom-2.5 right-2.5 text-[10px] bg-slate-950/70 text-slate-200 font-bold px-2 py-0.5 rounded backdrop-blur-sm">
                                                {img.width} × {img.height}
                                            </span>
                                        )}
                                        
                                        {/* Action Quick Overlays */}
                                        <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-[1px]">
                                            <a
                                                href={img.url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="w-10 h-10 bg-white hover:bg-slate-100 text-slate-800 rounded-xl flex items-center justify-center shadow-md transition-colors"
                                                title="عرض الرابط المباشر"
                                            >
                                                <ExternalLink size={18} />
                                            </a>
                                            <button
                                                onClick={() => handleDelete(img.id)}
                                                className="w-10 h-10 bg-red-600 hover:bg-red-700 text-white rounded-xl flex items-center justify-center shadow-md transition-colors"
                                                title="حذف من السجل"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Content Details */}
                                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                                        <div className="space-y-1">
                                            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate" title={img.name}>
                                                {img.name}
                                            </h4>
                                            <div className="flex items-center justify-between text-xs text-slate-400 dark:text-slate-500 font-bold">
                                                <span>{formatBytes(img.size)}</span>
                                                <span>{new Date(img.timestamp).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                            </div>
                                        </div>

                                        {/* Actions buttons */}
                                        <button
                                            onClick={() => handleCopy(img.url, img.id)}
                                            className={`w-full py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5
                                                ${copiedId === img.id 
                                                    ? 'bg-green-500 text-white' 
                                                    : 'bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/20 dark:hover:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100/50 dark:border-indigo-900/50'
                                                }`}
                                        >
                                            {copiedId === img.id ? (
                                                <>
                                                    <Check size={14} />
                                                    <span>تم نسخ الرابط!</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Copy size={14} />
                                                    <span>نسخ الرابط المباشر</span>
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </motion.div>
                    ) : (
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex flex-col items-center justify-center py-16 text-center"
                        >
                            <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 text-slate-300 dark:text-slate-600 rounded-full flex items-center justify-center mb-4">
                                <ImageIcon size={28} />
                            </div>
                            <h3 className="font-bold text-slate-600 dark:text-slate-300 text-base mb-1">
                                {searchQuery ? 'لم يتم العثور على نتائج مطابقة للبحث' : 'لا توجد صور مرفوعة سابقاً'}
                            </h3>
                            <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xs leading-relaxed font-medium">
                                {searchQuery 
                                    ? 'جرب البحث بكلمة مختلفة أو تحقق من خلو السجل من الفلاتر.' 
                                    : 'قم برفع صورتك الأولى باستخدام صندوق الرفع في الأعلى للبدء ببناء سجلك.'
                                }
                            </p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
