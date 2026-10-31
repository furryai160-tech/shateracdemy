'use client';

import React from 'react';
import Image from 'next/image';
import { Heart } from 'lucide-react';

interface DeveloperCreditsProps {
    variant?: 'pill' | 'sidebar' | 'compact' | 'simple';
    className?: string;
    isDark?: boolean;
}

export default function DeveloperCredits({
    variant = 'pill',
    className = '',
    isDark = true
}: DeveloperCreditsProps) {
    if (variant === 'sidebar') {
        return (
            <div className={`text-xs text-center flex flex-col items-center gap-2.5 p-3 rounded-2xl border transition-all ${
                isDark 
                    ? 'bg-slate-900/60 border-slate-800 text-slate-400' 
                    : 'bg-slate-50 border-slate-200/80 text-slate-500'
            } ${className}`}>
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                    <span>تم التطوير بكل</span>
                    <Heart size={12} className="text-rose-500 fill-rose-500 animate-pulse" />
                    <span>بواسطة</span>
                </div>

                <div className="flex flex-col gap-2 w-full">
                    {/* Yasseen Sabry */}
                    <div 
                        className={`flex items-center gap-2 p-1.5 rounded-xl transition-all ${
                            isDark ? 'hover:bg-slate-800/80' : 'hover:bg-white'
                        }`}
                        itemScope 
                        itemType="https://schema.org/Person"
                    >
                        <meta itemProp="name" content="ياسين صبري العوامي - Yasseen Sabry Elawamy" />
                        <div className="relative w-6 h-6 rounded-full overflow-hidden border border-indigo-500/40 shrink-0 shadow-xs">
                            <Image
                                src="/yassin-developer.png"
                                alt="ياسين صبري العوامي - Yasseen Sabry"
                                width={24}
                                height={24}
                                className="w-full h-full object-cover"
                            />
                        </div>
                        <span className="text-xs font-bold text-indigo-400 truncate">Yasseen Sabry</span>
                    </div>

                    {/* Mazen Ahmed Badr */}
                    <div 
                        className={`flex items-center gap-2 p-1.5 rounded-xl transition-all ${
                            isDark ? 'hover:bg-slate-800/80' : 'hover:bg-white'
                        }`}
                        itemScope 
                        itemType="https://schema.org/Person"
                    >
                        <meta itemProp="name" content="مازن أحمد بدر - Mazen Ahmed Badr" />
                        <div className="relative w-6 h-6 rounded-full overflow-hidden border border-cyan-400/40 shrink-0 shadow-xs shadow-cyan-500/20">
                            <Image
                                src="/mazen-developer.jpg"
                                alt="مازن أحمد بدر - Mazen Ahmed Badr"
                                width={24}
                                height={24}
                                className="w-full h-full object-cover object-[center_20%]"
                            />
                        </div>
                        <span className="text-xs font-bold text-cyan-400 truncate">Mazen Ahmed Badr</span>
                    </div>
                </div>
            </div>
        );
    }

    if (variant === 'simple') {
        return (
            <div className={`flex flex-wrap items-center justify-center gap-2 text-xs font-cairo ${className}`}>
                <span className="flex items-center gap-1 text-slate-400">
                    تم التطوير بكل <Heart size={12} className="text-rose-500 fill-rose-500 inline animate-pulse" /> بواسطة
                </span>
                <span className="font-bold text-indigo-400">Yasseen Sabry</span>
                <span className="text-slate-500">&amp;</span>
                <span className="font-bold text-cyan-400">Mazen Ahmed Badr</span>
            </div>
        );
    }

    // Default 'pill' variant (Landing pages, footers, terms, privacy)
    return (
        <div className={`inline-flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 bg-slate-900/80 backdrop-blur-md px-4 sm:px-5 py-2 rounded-full border border-white/10 hover:border-indigo-500/30 transition-all duration-300 shadow-lg shadow-black/20 ${className}`}>
            <span className="text-slate-400 text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap">
                تم التطوير بكل <Heart size={14} className="text-rose-500 fill-rose-500 animate-pulse inline" /> بواسطة
            </span>

            <div className="flex items-center gap-2 sm:gap-3">
                {/* Yasseen Sabry */}
                <div 
                    className="flex items-center gap-2 group cursor-default" 
                    itemScope 
                    itemType="https://schema.org/Person"
                >
                    <meta itemProp="name" content="ياسين صبري العوامي - Yasseen Sabry Elawamy" />
                    <div className="relative w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden border-2 border-orange-500/60 group-hover:border-orange-400 group-hover:scale-105 transition-all duration-300 shadow-[0_0_10px_rgba(249,115,22,0.3)]">
                        <Image
                            src="/yassin-developer.png"
                            alt="ياسين صبري العوامي Yasseen Sabry Elawamy"
                            fill
                            className="object-cover"
                            itemProp="image"
                        />
                    </div>
                    <span className="text-xs sm:text-sm font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-400 to-amber-400 group-hover:from-orange-300 group-hover:to-amber-300 transition-colors tracking-wide">
                        Yasseen Sabry
                    </span>
                </div>

                {/* Connector */}
                <span className="text-slate-500 text-xs font-mono">&amp;</span>

                {/* Mazen Ahmed Badr */}
                <div 
                    className="flex items-center gap-2 group cursor-default" 
                    itemScope 
                    itemType="https://schema.org/Person"
                >
                    <meta itemProp="name" content="مازن أحمد بدر - Mazen Ahmed Badr" />
                    <div className="relative w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden border-2 border-cyan-400/60 group-hover:border-cyan-300 group-hover:scale-105 transition-all duration-300 shadow-[0_0_10px_rgba(6,182,212,0.35)]">
                        <Image
                            src="/mazen-developer.jpg"
                            alt="مازن أحمد بدر Mazen Ahmed Badr"
                            fill
                            className="object-cover object-[center_20%]"
                            itemProp="image"
                        />
                    </div>
                    <span className="text-xs sm:text-sm font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-sky-300 group-hover:from-cyan-300 group-hover:to-sky-200 transition-colors tracking-wide">
                        Mazen Ahmed Badr
                    </span>
                </div>
            </div>
        </div>
    );
}
