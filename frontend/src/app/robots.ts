import { MetadataRoute } from 'next';
import { headers } from 'next/headers';

export const dynamic = 'force-dynamic';

export default async function robots(): Promise<MetadataRoute.Robots> {
    const headersList = await headers();
    const host = headersList.get('host') || 'alshateracademy.com';
    const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
    const baseUrl = `${protocol}://${host}`;

    return {
        rules: [
            {
                // ── روبوتات Google ─────────────────────────────────────────────
                userAgent: 'Googlebot',
                allow: [
                    '/',
                    '/teacher/',          // ← صفحات SEO المدرسين مسموح بها
                    '/courses',
                    '/terms',
                    '/register',
                    '/_next/static/',     // ✅ مهم جداً: CSS + JS chunks اللي بتبني الصفحة
                    '/_next/image/',      // ✅ مهم جداً: الصور المحسّنة عبر next/image
                ],
                disallow: [
                    '/api/',
                    '/admin/',
                    '/student/dashboard/',
                    '/teacher/dashboard/',
                    '/_next/',            // حظر عام للمسارات الداخلية (بعد الـ Allow الأعلى منه)
                ],
            },
            {
                // ── بوتات تصوير الصفحات (للـ OG images) ───────────────────────
                userAgent: 'Twitterbot',
                allow: '/',
            },
            {
                userAgent: 'facebookexternalhit',
                allow: '/',
            },
            {
                // ── كل البوتات الأخرى ──────────────────────────────────────────
                userAgent: '*',
                allow: [
                    '/',
                    '/teacher/',          // ← مسموح للـ subdomains وصفحات المدرسين
                    '/courses',
                    '/terms',
                    '/register',
                    '/_next/static/',     // ✅ ملفات التصميم والبرمجة
                    '/_next/image/',      // ✅ الصور المحسّنة
                ],
                disallow: [
                    '/api/',
                    '/admin/',
                    '/student/dashboard/',
                    '/teacher/dashboard/',
                    '/_next/',            // حظر عام (أقل تحديداً من الـ Allow فوقه)
                ],
            },
        ],
        sitemap: `${baseUrl}/sitemap.xml`,
    };
}
