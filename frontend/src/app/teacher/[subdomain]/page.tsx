import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { fetchAPI } from '../../../lib/api';
import TenantLandingPage from '../../../components/TenantLandingPage';

// ─── Constants ─────────────────────────────────────────────────────────────────
const SITE_NAME = 'شاطر أكاديمي';
const BASE_DOMAIN =
    process.env.NODE_ENV === 'production' ? 'alshateracademy.com' : 'localhost:3000';
const PROTOCOL = process.env.NODE_ENV === 'production' ? 'https' : 'http';

// ─── Static Params (ISR - pre-build most popular teachers) ─────────────────────
export async function generateStaticParams() {
    try {
        const teachers = await fetchAPI('/tenants/public/teachers');
        if (Array.isArray(teachers)) {
            return teachers.map((t: any) => ({ subdomain: t.subdomain }));
        }
    } catch {
        // Silently fall through to ISR fallback
    }
    return [];
}

// ─── Metadata ──────────────────────────────────────────────────────────────────
export async function generateMetadata({
    params,
}: {
    params: Promise<{ subdomain: string }>;
}): Promise<Metadata> {
    const { subdomain } = await params;

    try {
        const tenant = await fetchAPI(`/tenants/subdomain/${subdomain}`);

        if (!tenant?.name) return fallbackMetadata(subdomain);

        const teacherName   = tenant.name;
        const subject       = tenant.subject         || 'مختلف المواد الدراسية';
        const grades        = tenant.grades           || tenant.educationalStages || 'جميع المراحل';
        const description   = tenant.description     || tenant.themeConfig?.introText || '';
        const logoUrl       = tenant.logoUrl         || tenant.themeConfig?.heroImage || null;
        const tenantId      = tenant.id              as string;   // ← الـ ID الفريد

        const canonicalUrl  = `${PROTOCOL}://${subdomain}.${BASE_DOMAIN}`;
        // صفحة المدرس بالـ ID الخاص بيه داخل الموقع الرئيسي
        const teacherPageUrl = `${PROTOCOL}://${BASE_DOMAIN}/teacher/${subdomain}`;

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
            // ─── الـ ID الفريد للمدرس في الـ title tag ───────────────────────
            title,
            description: fullDesc,
            keywords,
            authors: [{ name: teacherName }],
            creator: teacherName,
            publisher: SITE_NAME,

            // ─── Canonical URLs ──────────────────────────────────────────────
            alternates: {
                canonical: canonicalUrl,          // subdomain هو الـ canonical
                languages: {
                    'ar-EG': canonicalUrl,
                },
            },

            // ─── Open Graph ──────────────────────────────────────────────────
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

            // ─── Twitter Card ────────────────────────────────────────────────
            twitter: {
                card: 'summary_large_image',
                title,
                description: fullDesc,
                images: [ogImage],
            },

            // ─── أوامر لبوتات البحث ──────────────────────────────────────────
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

            // ─── معلومات إضافية تظهر في نتائج البحث ─────────────────────────
            other: {
                'teacher-id':       tenantId,        // ← الـ ID في الـ HTML head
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
// ⚠️ سبب الـ fix: استخدام script واحدة بـ @graph بدل .map() على عدة scripts
// لأن React hydration بتنفجر مع multiple <script> tags متغيرة في DOM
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

    // ── نجمع كل الـ schemas في @graph واحد ← هذه هي الطريقة الصحيحة ──────────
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
export default async function TeacherSEOPage({
    params,
}: {
    params: Promise<{ subdomain: string }>;
}) {
    const { subdomain } = await params;

    let tenant: any = null;
    try {
        tenant = await fetchAPI(`/tenants/subdomain/${subdomain}`);
    } catch {
        notFound();
    }

    if (!tenant) notFound();

    // ── script واحدة بـ @graph - لا يوجد .map() على JSX elements ────────────
    const jsonLd = buildJsonLd(tenant, subdomain);

    return (
        <>
            {/* JSON-LD - script واحدة ثابتة بدون key أو map لتجنب hydration error */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: jsonLd }}
                suppressHydrationWarning
            />

            {/* صفحة الهبوط الخاصة بالمدرس */}
            <TenantLandingPage subdomain={subdomain} initialTenantData={tenant} />
        </>
    );
}

// ISR: إعادة التوليد كل 6 ساعات
export const revalidate = 21600;
