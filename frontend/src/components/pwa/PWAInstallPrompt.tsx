'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, X, Share, PlusSquare, Smartphone, CheckCircle2 } from 'lucide-react';

export default function PWAInstallPrompt() {
    const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
    const [showPrompt, setShowPrompt] = useState(false);
    const [isIOS, setIsIOS] = useState(false);
    const [isStandalone, setIsStandalone] = useState(false);

    useEffect(() => {
        // Check if already running in standalone mode (installed PWA)
        const isStandaloneMode = 
            window.matchMedia('(display-mode: standalone)').matches ||
            (window.navigator as any).standalone === true;
        
        setIsStandalone(isStandaloneMode);

        if (isStandaloneMode) return;

        // Check if user dismissed prompt recently
        const dismissedAt = localStorage.getItem('pwa_prompt_dismissed_at');
        if (dismissedAt) {
            const daysSinceDismiss = (Date.now() - parseInt(dismissedAt)) / (1000 * 60 * 60 * 24);
            if (daysSinceDismiss < 3) return; // Don't show again within 3 days
        }

        // iOS detection
        const userAgent = window.navigator.userAgent.toLowerCase();
        const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
        setIsIOS(isIosDevice);

        if (isIosDevice) {
            // Show prompt after a short delay for iOS
            const timer = setTimeout(() => setShowPrompt(true), 3000);
            return () => clearTimeout(timer);
        }

        // Android / Chrome beforeinstallprompt handler
        const handleBeforeInstallPrompt = (e: Event) => {
            e.preventDefault();
            setDeferredPrompt(e);
            setShowPrompt(true);
        };

        window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

        return () => {
            window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
        };
    }, []);

    const handleInstallClick = async () => {
        if (!deferredPrompt) return;

        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
            setShowPrompt(false);
        }
        setDeferredPrompt(null);
    };

    const handleDismiss = () => {
        setShowPrompt(false);
        localStorage.setItem('pwa_prompt_dismissed_at', Date.now().toString());
    };

    if (isStandalone || !showPrompt) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ y: 50, opacity: 0, scale: 0.95 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ y: 50, opacity: 0, scale: 0.95 }}
                className="fixed bottom-20 md:bottom-6 left-4 right-4 md:left-auto md:right-6 md:w-96 z-50 bg-slate-900/95 border border-indigo-500/30 rounded-2xl p-4 shadow-2xl backdrop-blur-xl text-white"
            >
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 p-0.5 shadow-lg shrink-0 flex items-center justify-center">
                            <Image
                                src="/icon-192x192.png"
                                alt="Shater Academy"
                                width={40}
                                height={40}
                                className="rounded-[10px] object-cover w-full h-full"
                            />
                        </div>
                        <div>
                            <h4 className="font-bold text-sm text-white">تطبيق شاطر أكاديمي</h4>
                            <p className="text-xs text-gray-300 mt-0.5">ثبّت التطبيق لتجربة أسرع وشاشة كاملة</p>
                        </div>
                    </div>
                    <button
                        onClick={handleDismiss}
                        className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {isIOS ? (
                    <div className="mt-3 pt-3 border-t border-white/10 text-xs text-gray-300 space-y-1.5">
                        <p className="font-semibold text-indigo-300 flex items-center gap-1.5">
                            <Smartphone className="w-3.5 h-3.5" />
                            خطوات التثبيت على آيفون (iOS):
                        </p>
                        <div className="flex items-center gap-2 text-[11px]">
                            <span>1. اضغط على زر المشاركة</span>
                            <Share className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        </div>
                        <div className="flex items-center gap-2 text-[11px]">
                            <span>2. اختر &quot;إضافة إلى الشاشة الرئيسية&quot;</span>
                            <PlusSquare className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        </div>
                    </div>
                ) : (
                    <div className="mt-3 pt-3 border-t border-white/10 flex items-center gap-2">
                        <button
                            onClick={handleInstallClick}
                            className="flex-1 py-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition shadow-md shadow-indigo-600/30"
                        >
                            <Download className="w-3.5 h-3.5" />
                            <span>تثبيت التطبيق الآن</span>
                        </button>
                        <button
                            onClick={handleDismiss}
                            className="py-2 px-3 bg-white/5 hover:bg-white/10 text-gray-300 rounded-xl text-xs font-medium transition"
                        >
                            لاحقاً
                        </button>
                    </div>
                )}
            </motion.div>
        </AnimatePresence>
    );
}
