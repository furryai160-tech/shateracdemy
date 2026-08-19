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

const DEFAULT_YASSIN_TENANT = {
    id: 'yasynx',
    name: 'المهندس ياسين صبري العوامي (Eng. Yasseen Sabry Elawamy)',
    subject: 'منهج البكالوريا، علوم الحاسب، الخوارزميات وهندسة البرمجيات',
    grades: 'أولى بكالوريا · تانية بكالوريا · تالتة بكالوريا (Baccalauréat)',
    description: 'المنصة الأولى لتعلم برمجة وعلوم حاسب البكالوريا (أولى، تانية، وتالتة بكالوريا) مع المهندس ياسين صبري العوامي. شرح متكامل للمنهج النظري والعملي، الخوارزميات، قواعد البيانات SQL، أمن الويب، وحل نماذج الامتحانات الوزارية للدرجة النهائية.',
    logoUrl: '/yassin-developer.png',
    themeConfig: {
        heroImage: '/yassin-developer.png',
        introText: 'أكاديمية YASYNX الهندسية — منهج البكالوريا وعلوم الحاسب والبرمجة الاحترافية بإشراف المهندس ياسين صبري العوامي.'
    },
    courses: [
        {
            id: 'bac1-foundations',
            title: 'منهج أولى بكالوريا: مبادئ الخوارزميات والتفكير المنطقي',
            description: 'المفاهيم التأسيسية لمنهج أولى بكالوريا: المتغيرات، الأنواع، العمليات المنطقية، الجمل الشرطية، الحلقات، مخططات التدفق وحل التمارين الوزارية.',
            price: 1200,
            gradeLevel: 'أولى بكالوريا (1ère Bac)',
            thumbnail: '/yassin-developer.png'
        },
        {
            id: 'bac2-algorithms-ds',
            title: 'منهج تانية بكالوريا: الخوارزميات المتقدمة وهياكل البيانات',
            description: 'المنهج الشامل لتانية بكالوريا: الجداول والمصفوفات، الدوال والإجراءات، خوارزميات الفرز والبحث والتحليل الرياضي للمسائل.',
            price: 1400,
            gradeLevel: 'تانية بكالوريا (2ème Bac)',
            thumbnail: '/yassin-developer.png'
        },
        {
            id: 'bac3-finals-mastery',
            title: 'منهج تالتة بكالوريا: علوم الحاسب وقواعد البيانات وتطبيقات الويب',
            description: 'مقرر تالتة بكالوريا الكامل: تصميم ونمذجة قواعد البيانات SQL & ERD، تطوير واجهات الويب، وحل امتحانات البكالوريا الرسمية بامتياز.',
            price: 1600,
            gradeLevel: 'تالتة بكالوريا (Final Bac)',
            thumbnail: '/yassin-developer.png'
        },
        {
            id: 'bac-exam-camp',
            title: 'معسكر المراجعة الشاملة وحل الامتحانات الوزارية للبكالوريا',
            description: 'حل أكثر من 25 نموذج امتحان وزاري سابق خطوة بخطوة، تصحيح الأخطاء الشائعة، استراتيجيات إدارة وقت الامتحان لنيل الدرجة النهائية.',
            price: 950,
            gradeLevel: 'مراجعة وزارية نهائية',
            thumbnail: '/yassin-developer.png'
        }
    ]
};

// ─── Metadata ──────────────────────────────────────────────────────────────────
export async function generateMetadata({
    params,
}: {
    params: Promise<{ subdomain: string }>;
}): Promise<Metadata> {
    const { subdomain } = await params;

    try {
        // نستخدم نفس الدالة للحصول على البيانات الغنية للـ SEO
        let tenant = await fetchAPI(`/tenants/subdomain/${subdomain}`);

        if (!tenant?.name) {
            if (subdomain === 'yaseenlabs' || subdomain === 'yasynx') {
                tenant = DEFAULT_YASSIN_TENANT;
            } else {
                return fallbackMetadata(subdomain);
            }
        }

        const isYasynx = subdomain === 'yasynx' || subdomain === 'yaseenlabs';
        const teacherName   = tenant.name;
        const subject       = tenant.subject         || 'مختلف المواد الدراسية';
        const grades        = tenant.grades           || tenant.educationalStages || 'جميع المراحل';
        const description   = tenant.description     || tenant.themeConfig?.introText || '';
        const logoUrl       = tenant.logoUrl         || tenant.themeConfig?.heroImage || null;
        const tenantId      = tenant.id              as string;

        const canonicalUrl  = `${PROTOCOL}://${subdomain}.${BASE_DOMAIN}`;

        const title       = isYasynx 
            ? `منهج البكالوريا وعلوم الحاسب | م. ياسين صبري (YASYNX) — تعلم البرمجة والخوارزميات`
            : `أ. ${teacherName} | ${subject} | ${SITE_NAME}`;

        const fullDesc    = isYasynx
            ? `المنصة الأولى لتعلم برمجة وعلوم حاسب البكالوريا (أولى، تانية، وتالتة بكالوريا) مع المهندس ياسين صبري. شرح مبسط للخوارزميات، هياكل البيانات، قواعد البيانات SQL، أمن الويب، وحل نماذج الامتحانات الوزارية السابقة للحصول على الدرجة النهائية 100%.`
            : `تعلم مادة ${subject} لـ ${grades} مع أ. ${teacherName} على منصة ${SITE_NAME}. ${description}`.trim();

        const keywords    = isYasynx
            ? [
                'تعلم برمجة البكالوريا',
                'منهج البكالوريا علوم الحاسب',
                'خوارزميات البكالوريا',
                'برمجة أولى بكالوريا',
                'خوارزميات تانية بكالوريا',
                'قواعد بيانات تالتة بكالوريا',
                'امتحانات البكالوريا حاسب آلي',
                'معلوماتية البكالوريا',
                'ياسين صبري برمجة',
                'موقع ياسين صبري',
                'YASYNX Engineering Academy',
                'حل امتحانات بكالوريا برمجة',
                'مراجعة نهائية بكالوريا حاسب',
                'تعلم البرمجة من الصفر للبكالوريا',
                'شرح خوارزميات البكالوريا',
                'SQL للبكالوريا',
                'أمن تطبيقات الويب للبكالوريا',
                'أولى بكالوريا',
                'تانية بكالوريا',
                'تالتة بكالوريا',
                '1ère Bac',
                '2ème Bac',
                'Baccalauréat Computer Science'
            ].join(', ')
            : [
                teacherName,
                `مدرس ${subject}`,
                subject,
                grades,
                SITE_NAME,
                'منصة تعليمية',
                'أونلاين',
                subdomain,
                tenantId,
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
                siteName: isYasynx ? 'YASYNX Engineering Academy' : SITE_NAME,
                locale: 'ar_EG',
                images: [
                    {
                        url: ogImage,
                        width: 1200,
                        height: 630,
                        alt: isYasynx ? 'أكاديمية YASYNX - منهج البكالوريا وعلوم الحاسب' : `صفحة أ. ${teacherName} - مدرس ${subject}`,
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
        if (subdomain === 'yaseenlabs' || subdomain === 'yasynx') {
            return {
                title: `منهج البكالوريا وعلوم الحاسب | م. ياسين صبري (YASYNX) — تعلم البرمجة والخوارزميات`,
                description: `المنصة الأولى لتعلم برمجة وعلوم حاسب البكالوريا (أولى، تانية، وتالتة بكالوريا) مع المهندس ياسين صبري. شرح متكامل للمنهج النظري والعملي، الخوارزميات، قواعد البيانات SQL، أمن الويب، وحل نماذج الامتحانات الوزارية للدرجة النهائية.`,
            };
        }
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
    const isYasynx = subdomain === 'yasynx' || subdomain === 'yaseenlabs';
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
            name: isYasynx ? 'أكاديمية YASYNX الهندسية' : tenant.name,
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

    const faqNode = isYasynx ? {
        '@type': 'FAQPage',
        '@id': `${canonicalUrl}#faq`,
        mainEntity: [
            {
                '@type': 'Question',
                name: 'كيف أبدأ دراسة منهج البكالوريا وعلوم الحاسب مع المهندس ياسين صبري؟',
                acceptedAnswer: {
                    '@type': 'Answer',
                    text: 'يمكنك التسجيل في منصة YASYNX واختيار مستواك الدراسي (أولى بكالوريا، تانية بكالوريا، أو تالتة بكالوريا) للوصول المباشر للمحاضرات، مختبر الأكواد السحابي، ونماذج الامتحانات الوزارية المحلولة.'
                }
            },
            {
                '@type': 'Question',
                name: 'ما هي المواد والمحاور المغطاة في منصة YASYNX للبكالوريا؟',
                acceptedAnswer: {
                    '@type': 'Answer',
                    text: 'تغطي المنصة التفكير الخوارزمي، مخططات التدفق، هياكل البيانات والمصفوفات، الدوال والإجراءات، قواعد البيانات SQL، أمن تطبيقات الويب OWASP، وحل الامتحانات الوزارية الرسمية السابقة بالتفصيل.'
                }
            },
            {
                '@type': 'Question',
                name: 'هل توفر منصة YASYNX محرر أكواد لتطبيق المسائل البرمجية عملياً؟',
                acceptedAnswer: {
                    '@type': 'Answer',
                    text: 'نعم، المنصة تحتوي على مختبر الأكواد السحابي ومحرر تفاعلي عائم يمكن استخدامه أثناء مشاهدة المحاضرات مع دعم كامل للوحة المفاتيح لتعلم كتابة الأكواد بسلاسة.'
                }
            }
        ]
    } : null;

    const graph = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'WebSite',
                '@id': `${canonicalUrl}#website`,
                name: isYasynx ? 'أكاديمية YASYNX لعلوم الحاسب ومنهج البكالوريا' : tenant.name,
                url: canonicalUrl,
                inLanguage: 'ar',
                description: isYasynx ? 'المنصة الأولى لتعلم برمجة وعلوم حاسب البكالوريا وهندسة البرمجيات مع المهندس ياسين صبري' : `منصة ${teacherName} التعليمية`,
                potentialAction: {
                    '@type': 'SearchAction',
                    target: `${canonicalUrl}/#courses?search={search_term_string}`,
                    'query-input': 'required name=search_term_string'
                }
            },
            {
                '@type': 'Person',
                '@id': `${canonicalUrl}#teacher-${tenantId}`,
                name: isYasynx ? 'المهندس ياسين صبري العوامي (Eng. Yasseen Sabry Elawamy)' : `أ. ${teacherName}`,
                identifier: tenantId,
                url: canonicalUrl,
                jobTitle: isYasynx ? 'Lead Systems Architect & Computer Science Instructor' : `مدرس ${subject}`,
                description: isYasynx ? 'مهندس برمجيات ونظم ومعلم علوم الحاسب والخوارزميات لطلاب البكالوريا' : `مدرس ${subject} لـ ${grades} على منصة ${SITE_NAME}`,
                knowsAbout: ['منهج البكالوريا', 'علوم الحاسب', 'الخوارزميات', 'هياكل البيانات', 'قواعد البيانات SQL', 'أمن تطبيقات الويب', 'هندسة البرمجيات'],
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
                name: isYasynx ? 'أكاديمية YASYNX الهندسية (YASYNX Engineering Academy)' : tenant.name,
                url: canonicalUrl,
                ...(logoUrl && { logo: logoUrl }),
                description: isYasynx ? 'أكاديمية متخصصة في تدريس منهج البكالوريا لعلوم الحاسب والمعلوماتية وهندسة البرمجيات' : `أكاديمية ${teacherName} لتدريس ${subject} لـ ${grades}`,
                founder: { '@type': 'Person', name: isYasynx ? 'المهندس ياسين صبري العوامي' : `أ. ${teacherName}` },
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
            ...(faqNode ? [faqNode] : []),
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
        // Fallback for custom configured pages if not in backend yet
    }

    if (!tenant) {
        if (subdomain === 'yaseenlabs' || subdomain === 'yasynx') {
            tenant = DEFAULT_YASSIN_TENANT;
        } else {
            notFound();
        }
    }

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
            ) : (subdomain === 'yaseenlabs' || subdomain === 'yasynx') ? (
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
