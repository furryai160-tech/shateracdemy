'use client';

import React, { useState } from 'react';
import {
    Sparkles,
    Lightbulb,
    ChevronDown,
    ChevronUp,
    Bot,
    Loader2
} from 'lucide-react';
import { fetchAPI } from '../../lib/api';

interface AiHintBoxProps {
    postId: string;
    initialHint?: string | null;
}

export default function AiHintBox({ postId, initialHint }: AiHintBoxProps) {
    const [hint, setHint] = useState<string | null>(initialHint || null);
    const [isExpanded, setIsExpanded] = useState(true);
    const [isLoading, setIsLoading] = useState(false);

    const requestAiHint = async () => {
        setIsLoading(true);
        try {
            const res = await fetchAPI(`/forum/posts/${postId}/ai-hint`, {
                method: 'POST',
            });
            if (res.aiHint) {
                setHint(res.aiHint);
                setIsExpanded(true);
            }
        } catch (err) {
            console.error(err);
            alert('تعذر استدعاء المعلم الذكي حالياً، يرجى المحاولة لاحقاً');
        } finally {
            setIsLoading(false);
        }
    };

    if (!hint && !isLoading) {
        return (
            <div className="bg-gradient-to-r from-indigo-50/70 via-slate-50 to-indigo-50/40 dark:from-slate-800/80 dark:via-slate-800/40 dark:to-slate-800/80 border border-indigo-200/60 dark:border-indigo-900/40 rounded-3xl p-4 flex items-center justify-between gap-4 flex-wrap shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
                        <Bot className="w-5 h-5" />
                    </div>
                    <div>
                        <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-1.5">
                            <span>المعلم الذكي لشاطر أكاديمي (AI Tutor)</span>
                            <span className="text-[10px] bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 px-2.5 py-0.5 rounded-full font-bold">
                                تلميحات تعليمية
                            </span>
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400">هل تواجه صعوبة في السؤال؟ اطلب تلميحات تدريجية تقودك للحل دون حرقه!</p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={requestAiHint}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-500/20 transition transform active:scale-95"
                >
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>اطلب تلميح المعلم الذكي</span>
                </button>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="bg-indigo-50/40 dark:bg-slate-800/40 border border-indigo-200/60 dark:border-indigo-900/40 rounded-3xl p-6 flex items-center justify-center gap-3 text-indigo-600 dark:text-indigo-400 font-bold text-xs">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>جاري تحليل المسألة وصياغة تلميحات ذكية ومحفزة...</span>
            </div>
        );
    }

    return (
        <div className="bg-slate-50/80 dark:bg-slate-900/90 border border-indigo-200/70 dark:border-indigo-900/50 rounded-3xl p-5 shadow-sm">
            {/* Header */}
            <div
                onClick={() => setIsExpanded(!isExpanded)}
                className="flex items-center justify-between cursor-pointer select-none"
            >
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
                        <Lightbulb className="w-5 h-5 text-amber-300 animate-pulse" />
                    </div>
                    <div>
                        <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-2">
                            <span>تلميحات المعلم الذكي (AI Smart Hint)</span>
                            <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full font-bold border border-emerald-200/50 dark:border-emerald-800">
                                تدريجي بدون حرق الحل
                            </span>
                        </h4>
                        <p className="text-[11px] text-slate-500">إرشادات تفكير للمسألة لمساعدتك ومساعدة زملائك على الحل</p>
                    </div>
                </div>

                <button className="p-2 rounded-xl text-slate-400 hover:text-slate-600 transition">
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </button>
            </div>

            {/* Content */}
            {isExpanded && hint && (
                <div className="mt-4 pt-4 border-t border-slate-200/80 dark:border-slate-800 text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line bg-white dark:bg-slate-950/60 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800 font-medium">
                    {hint}
                </div>
            )}
        </div>
    );
}
