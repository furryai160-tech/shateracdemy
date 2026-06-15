import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { fetchAPI } from '../../../../lib/api';
import TenantLandingPage from '../../../../components/TenantLandingPage';

// ─── Constants ─────────────────────────────────────────────────────────────────
const SITE_NAME   = 'شاطر أكاديمي';
const BASE_DOMAIN = process.env.NODE_ENV === 'production' ? 'alshateracademy.com' : 'localhost:3000';
const PROTOCOL    = process.env.NODE_ENV === 'production' ? 'https' : 'http';

// ─── Static Params (pre-build by ID) ──────────────────────────────────────────
export async function generateStaticParams() {
    try {
        const teachers = await fetchAPI('/tenants/public/teachers');
        if (Array.isArray(teachers)) {
            return teachers.map((t: any) => ({ id: t.id }));
        }
    } catch {
        // Silently fall through
    }
    return [];
}

// ─── Metadata ──────────────────────────────────────────────────────────────────
export async function generateMetadata({
    params,
}: {
    params: Promise<{ id: string }>;
}): Promise<Metadata> {
    const { id } = await params;

    try {
        const tenant = await fetchAPI(`/tenants/seo/${id}`);
        if (!tenant?.name) return buildFallbackMetadata(id);

        const teacherName = tenant.name;
        const subject     = tenant.subject || 'مختلف المواد الدراسية';
        const grades      = tenant.grades  || tenant.educationalStages || 'جميع المراحل';
        const description = tenant.description || tenant.themeConfig?.introText || '';
        const subdomain   = tenant.subdomain;
        const logoUrl     = tenant.logoUrl || null;

        const canonicalUrl  = `${PROTOCOL}://${subdomain}.${BASE_DOMAIN}`;
        const thisPageUrl   = `${PROTOCOL}://${BASE_DOMAIN}/teacher/id/${id}`;
        const title         = `أ. ${teacherName} | ${subject} | ${SITE_NAME}`;
        const fullDesc      = `تعلم مادة ${subject} لـ ${grades} مع أ. ${teacherName} على منصة ${SITE_NAME}. ${description}`.trim();
        const ogImage       = logoUrl
            ? logoUrl
            : `${PROTOCOL}://${BASE_DOMAIN}/api/og?name=${encodeURIComponent(teacherName)}&subject=${encodeURIComponent(subject)}`;

        return {
            title,
            description: fullDesc,
            keywords: [teacherName, `مدرس ${subject}`, subject, grades, SITE_NAME, 'منصة تعليمية', subdomain, id].join(', '),
            authors: [{ name: teacherName }],
            alternates: { canonical: canonicalUrl },
            openGraph: {
                type: 'profile',
                title,
                description: fullDesc,
                url: thisPageUrl,
                siteName: SITE_NAME,
                locale: 'ar_EG',
                images: [{ url: ogImage, width: 1200, height: 630, alt: `أ. ${teacherName}` }],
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
                googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
            },
            other: {
                'teacher-id':        id,
                'teacher-subdomain': subdomain,
                'teacher-subject':   subject,
                'teacher-grades':    grades,
            },
        };
    } catch {
        return buildFallbackMetadata(id);
    }
}

function buildFallbackMetadata(id: string): Metadata {
    return {
        title: `مدرس | ${SITE_NAME}`,
        description: `صفحة مدرس على ${SITE_NAME}`,
        robots: { index: false, follow: false },
        other: { 'teacher-id': id },
    };
}

// ─── JSON-LD Builder ───────────────────────────────────────────────────────────
// ⚠️ نبني string واحد بـ @graph بدل .map() على <script> tags
// سبب: React hydration error لما بيشوف multiple dynamic scripts في DOM
function buildJsonLd(tenant: any, tenantId: string): string {
    const teacherName  = tenant.name;
    const subject      = tenant.subject || 'مختلف المواد الدراسية';
    const grades       = tenant.grades  || tenant.educationalStages || 'جميع المراحل';
    const canonicalUrl = `${PROTOCOL}://${tenant.subdomain}.${BASE_DOMAIN}`;
    const logoUrl      = tenant.logoUrl || null;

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
        ...(course.thumbnail || logoUrl ? { image: course.thumbnail || logoUrl } : {}),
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
                ...(logoUrl ? { image: { '@type': 'ImageObject', url: logoUrl } } : {}),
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
                ...(logoUrl ? { logo: logoUrl } : {}),
                description: `أكاديمية ${teacherName} لتدريس ${subject} لـ ${grades}`,
                founder: { '@type': 'Person', name: `أ. ${teacherName}` },
                areaServed: 'EG',
                inLanguage: 'ar',
            },
            ...courseNodes,
        ],
    };

    return JSON.stringify(graph);
}

// ─── Page Component ────────────────────────────────────────────────────────────
export default async function TeacherByIdPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;

    let tenant: any = null;
    try {
        tenant = await fetchAPI(`/tenants/seo/${id}`);
    } catch {
        notFound();
    }

    if (!tenant?.subdomain) notFound();

    // script واحدة ثابتة بـ @graph - لا .map() على JSX لتجنب hydration error
    const jsonLd = buildJsonLd(tenant, id);

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: jsonLd }}
                suppressHydrationWarning
            />
            <TenantLandingPage subdomain={tenant.subdomain} initialTenantData={tenant} />
        </>
    );
}

export const revalidate = 21600;
