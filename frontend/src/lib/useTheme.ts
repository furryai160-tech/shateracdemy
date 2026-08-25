'use client';

import { useMemo } from 'react';
import { useWorkspace } from './workspace-context';

export interface ThemeColors {
    primary: string;
    primaryHover: string;
    primaryLight: string;
    primaryGlow: string;
    accent: string;
    background: string;
    surface: string;
    surfaceElevated: string;
    surfaceBorder: string;
    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    badgeBg: string;
    badgeText: string;
}

export function useTheme() {
    const { activeTenant } = useWorkspace();

    const teacherAccent = activeTenant?.primaryColor || '#4F46E5'; // Default Shater Indigo / Blue
    const teacherName = activeTenant?.name || 'أكاديمية الشاطر';
    const teacherLogo = activeTenant?.logoUrl || '/logo.jpg';
    const teacherSubject = activeTenant?.subject || 'المنصة التعليمية';

    const colors: ThemeColors = useMemo(() => {
        return {
            primary: teacherAccent,
            primaryHover: adjustColorBrightness(teacherAccent, -15),
            primaryLight: `${teacherAccent}20`, // 12% opacity
            primaryGlow: `${teacherAccent}40`,
            accent: teacherAccent,
            background: '#0B0F19', // Modern Dark Canvas
            surface: 'rgba(17, 24, 39, 0.75)',
            surfaceElevated: 'rgba(31, 41, 55, 0.85)',
            surfaceBorder: 'rgba(255, 255, 255, 0.08)',
            textPrimary: '#F9FAFB',
            textSecondary: '#D1D5DB',
            textMuted: '#9CA3AF',
            badgeBg: `${teacherAccent}25`,
            badgeText: '#FFFFFF',
        };
    }, [teacherAccent]);

    return {
        colors,
        accentColor: teacherAccent,
        teacherName,
        teacherLogo,
        teacherBanner: (activeTenant as any)?.bannerUrl || null,
        subject: teacherSubject,
        activeTenant,
        isDefaultBrand: !activeTenant || !activeTenant.primaryColor,
    };
}

// Utility to lighten or darken a hex color
function adjustColorBrightness(hex: string, percent: number): string {
    const num = parseInt(hex.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) + amt;
    const G = (num >> 8 & 0x00FF) + amt;
    const B = (num & 0x0000FF) + amt;
    return '#' + (
        0x1000000 +
        (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
        (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
        (B < 255 ? (B < 1 ? 0 : B) : 255)
    ).toString(16).slice(1);
}
