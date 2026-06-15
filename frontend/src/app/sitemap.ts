import { MetadataRoute } from 'next';
import { headers } from 'next/headers';
import { fetchAPI } from '../lib/api';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const headersList = await headers();
    const host = headersList.get('host') || '';
    const subdomain = headersList.get('x-tenant-subdomain');

    const currentHost =
        process.env.NODE_ENV === 'production' ? 'alshateracademy.com' : 'localhost:3000';
    const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
    const baseUrl = `${protocol}://${host || currentHost}`;

    // ── صفحة المدرس (subdomain) ─────────────────────────────────────────────────
    if (subdomain) {
        let tenantUrls: MetadataRoute.Sitemap = [
            {
                url: baseUrl,
                lastModified: new Date(),
                changeFrequency: 'daily',
                priority: 1,
            },
        ];

        // نضيف كورسات المدرس في الـ sitemap لو موجودة
        try {
            const tenant = await fetchAPI(`/tenants/subdomain/${subdomain}`);
            if (tenant?.courses?.length) {
                const courseUrls: MetadataRoute.Sitemap = tenant.courses.map((c: any) => ({
                    url: `${baseUrl}#course-${c.id}`,
                    lastModified: new Date(),
                    changeFrequency: 'weekly' as const,
                    priority: 0.7,
                }));
                tenantUrls = [...tenantUrls, ...courseUrls];
            }
        } catch {
            // Silently ignore
        }

        return tenantUrls;
    }

    // ── الصفحات الثابتة للموقع الرئيسي ─────────────────────────────────────────
    const staticUrls: MetadataRoute.Sitemap = [
        {
            url: baseUrl,
            lastModified: new Date(),
            changeFrequency: 'daily',
            priority: 1,
        },
        {
            url: `${baseUrl}/courses`,
            lastModified: new Date(),
            changeFrequency: 'daily',
            priority: 0.8,
        },
        {
            url: `${baseUrl}/login`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.3,
        },
        {
            url: `${baseUrl}/register`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.5,
        },
        {
            url: `${baseUrl}/terms`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.2,
        },
    ];

    try {
        const teachers: any[] = await fetchAPI('/tenants/public/teachers');

        if (Array.isArray(teachers)) {
            // ── صفحات المدرسين على الـ subdomains (canonical) ──────────────────
            const subdomainUrls: MetadataRoute.Sitemap = teachers.map((t: any) => ({
                url: `${protocol}://${t.subdomain}.${currentHost}`,
                lastModified: new Date(),
                changeFrequency: 'daily' as const,
                priority: 0.95,
            }));

            // ── صفحات /teacher/[subdomain] على الدومين الرئيسي ────────────────
            // هذه الصفحات تحمل SEO كامل مع الـ ID الفريد لكل مدرس
            const teacherPageUrls: MetadataRoute.Sitemap = teachers.map((t: any) => ({
                url: `${protocol}://${currentHost}/teacher/${t.subdomain}`,
                lastModified: new Date(),
                changeFrequency: 'daily' as const,
                priority: 0.9,
            }));

            // ── روابط /teacher/id/[id] - الرابط بالـ ID الفريد ─────────────────
            const teacherIdUrls: MetadataRoute.Sitemap = teachers.map((t: any) => ({
                url: `${protocol}://${currentHost}/teacher/id/${t.id}`,
                lastModified: new Date(),
                changeFrequency: 'weekly' as const,
                priority: 0.7,
            }));

            return [...staticUrls, ...subdomainUrls, ...teacherPageUrls, ...teacherIdUrls];
        }
    } catch (error) {
        console.error('Failed to generate sitemap for tenants', error);
    }

    return staticUrls;
}
