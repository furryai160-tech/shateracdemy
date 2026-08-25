'use client';

import React from 'react';
import { WifiOff } from 'lucide-react';
import { useWorkspace } from '../../lib/workspace-context';
import { motion, AnimatePresence } from 'framer-motion';

export default function OfflineBanner() {
    const { isOffline } = useWorkspace();

    return (
        <AnimatePresence>
            {isOffline && (
                <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="bg-amber-600/90 text-white text-xs font-semibold px-4 py-2 flex items-center justify-center gap-2 backdrop-blur-md sticky top-0 z-50 border-b border-amber-500/30"
                >
                    <WifiOff className="w-4 h-4 animate-bounce shrink-0" />
                    <span>أنت الآن في الوضع غير المتصل بالإنترنت (Offline Mode) — يتم عرض البيانات المحفوظة محلياً.</span>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
