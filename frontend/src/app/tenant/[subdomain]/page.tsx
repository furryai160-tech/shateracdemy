import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import TenantLandingPage from '../../../components/TenantLandingPage';
import FatehiMoosaLandingPage from '../../../components/FatehiMoosaLandingPage';
import YassinLabsLandingPage from '../../../components/YassinLabsLandingPage';
import DrAyaatNabilLandingPage from '../../../components/DrAyaatNabilLandingPage';
import { fetchAPI } from '../../../lib/api';

// ─── Constants ─────────────────────────────────────────────────────────────────
const SITE_NAME = 'شاطر أكاديمي';
const BASE_DOMAIN =
    process.env.NODE_ENV === 'production' ? 'alshateracademy.com' : 'localhost:3000';
const PROTOCOL = process.env.NODE_ENV === 'production' ? 'https' : 'http';

// ─── Metadata ──────────────────────────────────────────────────────────────────
export async function generateMetadata({
    params,
}: {
    params: Promise<{ subdomain: string }>;
}): Promise<Metadata> {
    const { subdomain } = await params;

    try {
        // نستخدم نفس الدالة للحصول على البيانات الغنية للـ SEO
        const tenant = await fetchAPI(`/tenants/subdomain/${subdomain}`);

        if (!tenant?.name) return fallbackMetadata(subdomain);

        const teacherName   = tenant.name;
        const subject       = tenant.subject         || 'مختلف المواد الدراسية';
        const grades        = tenant.grades           || tenant.educationalStages || 'جميع المراحل';
        const description   = tenant.description     || tenant.themeConfig?.introText || '';
        const logoUrl       = tenant.logoUrl         || tenant.themeConfig?.heroImage || null;
        const tenantId      = tenant.id              as string;   // ← الـ ID الفريد

        const canonicalUrl  = `${PROTOCOL}://${subdomain}.${BASE_DOMAIN}`;

        const title       = `أ. ${teacherName} | ${subject} | ${SITE_NAME}`;
        const fullDesc    = `تعلم مادة ${subject} لـ ${grades} مع أ. ${teacherName} على منصة ${SITE_NAME}. ${description}`.trim();
        const keywords    = [
            teacherName,
            `مدرس ${subject}`,
            subject,
            grades,
            SITE_NAME,
            'منصة تعليمية',
            'أونلاين',
            subdomain,
            tenantId,           // ← الـ ID ضمن الكلمات المفتاحية
        ].filter(Boolean).join(', ');

        const ogImage = logoUrl
            ? logoUrl
            : `${PROTOCOL}://${BASE_DOMAIN}/api/og?name=${encodeURIComponent(teacherName)}&subject=${encodeURIComponent(subject)}`;

        return {
            title,
            description: fullDesc,
            keywords,
            authors: [{ name: teacherName }],
            creator: teacherName,
            publisher: SITE_NAME,

            alternates: {
                canonical: canonicalUrl,          // subdomain هو الـ canonical
                languages: {
                    'ar-EG': canonicalUrl,
                },
            },

            openGraph: {
                type: 'profile',
                title,
                description: fullDesc,
                url: canonicalUrl,
                siteName: SITE_NAME,
                locale: 'ar_EG',
                images: [
                    {
                        url: ogImage,
                        width: 1200,
                        height: 630,
                        alt: `صفحة أ. ${teacherName} - مدرس ${subject}`,
                    },
                ],
            },

            twitter: {
                card: 'summary_large_image',
                title,
                description: fullDesc,
                images: [ogImage],
            },

            robots: {
                index: true,
                follow: true,
                googleBot: {
                    index: true,
                    follow: true,
                    'max-image-preview': 'large',
                    'max-snippet': -1,
                },
            },

            other: {
                'teacher-id':       tenantId,
                'teacher-subdomain': subdomain,
                'teacher-subject':  subject,
                'teacher-grades':   grades,
            },
        };
    } catch {
        return fallbackMetadata(subdomain);
    }
}

function fallbackMetadata(subdomain: string): Metadata {
    return {
        title: `${subdomain} | ${SITE_NAME}`,
        description: `منصة ${subdomain} التعليمية على ${SITE_NAME}`,
        robots: { index: false, follow: false },
    };
}

// ─── JSON-LD Structured Data ───────────────────────────────────────────────────
function buildJsonLd(tenant: any, subdomain: string): string {
    const teacherName  = tenant.name;
    const subject      = tenant.subject || 'مختلف المواد الدراسية';
    const grades       = tenant.grades || tenant.educationalStages || 'جميع المراحل';
    const canonicalUrl = `${PROTOCOL}://${subdomain}.${BASE_DOMAIN}`;
    const logoUrl      = tenant.logoUrl || null;
    const tenantId     = tenant.id as string;

    const courseNodes = (tenant.courses ?? []).map((course: any) => ({
        '@type': 'Course',
        '@id': `${canonicalUrl}/courses/${course.id}`,
        name: course.title,
        description: course.description || `دورة ${subject} مع أ. ${teacherName}`,
        provider: {
            '@type': 'EducationalOrganization',
            '@id': `${canonicalUrl}#org-${tenantId}`,
            name: tenant.name,
        },
        educationalLevel: course.gradeLevel || grades,
        inLanguage: 'ar',
        offers: {
            '@type': 'Offer',
            price: course.price || 0,
            priceCurrency: 'EGP',
            availability: 'https://schema.org/InStock',
            url: canonicalUrl,
        },
        image: course.thumbnail || logoUrl || undefined,
    }));

    const graph = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'WebSite',
                '@id': `${canonicalUrl}#website`,
                name: tenant.name,
                url: canonicalUrl,
                inLanguage: 'ar',
                description: `منصة ${teacherName} التعليمية`,
            },
            {
                '@type': 'Person',
                '@id': `${canonicalUrl}#teacher-${tenantId}`,
                name: `أ. ${teacherName}`,
                identifier: tenantId,
                url: canonicalUrl,
                jobTitle: `مدرس ${subject}`,
                description: `مدرس ${subject} لـ ${grades} على منصة ${SITE_NAME}`,
                knowsAbout: [subject, grades, 'التعليم الإلكتروني'],
                ...(logoUrl && {
                    image: { '@type': 'ImageObject', url: logoUrl, name: `صورة أ. ${teacherName}` },
                }),
                sameAs: [
                    canonicalUrl,
                    tenant.themeConfig?.social?.facebook,
                    tenant.themeConfig?.social?.instagram,
                    tenant.themeConfig?.social?.youtube,
                ].filter(Boolean),
                worksFor: {
                    '@type': 'Organization',
                    name: SITE_NAME,
                    url: `${PROTOCOL}://${BASE_DOMAIN}`,
                },
            },
            {
                '@type': 'EducationalOrganization',
                '@id': `${canonicalUrl}#org-${tenantId}`,
                identifier: tenantId,
                name: tenant.name,
                url: canonicalUrl,
                ...(logoUrl && { logo: logoUrl }),
                description: `أكاديمية ${teacherName} لتدريس ${subject} لـ ${grades}`,
                founder: { '@type': 'Person', name: `أ. ${teacherName}` },
                ...(tenant.mobileNumber && {
                    contactPoint: {
                        '@type': 'ContactPoint',
                        telephone: tenant.mobileNumber,
                        contactType: 'customer support',
                    },
                }),
                areaServed: 'EG',
                inLanguage: 'ar',
            },
            ...courseNodes,
        ],
    };

    return JSON.stringify(graph);
}

// ─── Page Component ────────────────────────────────────────────────────────────
export default async function TenantPage({
    params,
}: {
    params: Promise<{ subdomain: string }>;
}) {
    const { subdomain } = await params;
    let tenant: any = null;
    
    try {
        tenant = await fetchAPI(`/tenants/subdomain/${subdomain}`);
    } catch {
        // null will trigger notFound correctly
    }

    if (!tenant) notFound();

    const jsonLd = buildJsonLd(tenant, subdomain);

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: jsonLd }}
                suppressHydrationWarning
            />
            {subdomain === 'fatehimoosa' ? (
                <FatehiMoosaLandingPage subdomain={subdomain} tenant={tenant} />
            ) : subdomain === 'yaseenlabs' ? (
                <YassinLabsLandingPage subdomain={subdomain} tenant={tenant} />
            ) : subdomain === 'dr-ayaatnabil' ? (
                <DrAyaatNabilLandingPage subdomain={subdomain} tenant={tenant} />
            ) : (
                <TenantLandingPage subdomain={subdomain} initialTenantData={tenant} />
            )}
        </>
    );
}

export const revalidate = 21600; // 6 hours cache for ISR
