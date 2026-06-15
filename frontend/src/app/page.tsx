import { Metadata } from 'next';
import MainLandingPage from '../components/MainLandingPage';

export async function generateMetadata(): Promise<Metadata> {
    const defaultHost = process.env.NODE_ENV === 'production'
        ? 'https://alshateracademy.com'
        : 'http://localhost:3000';

    return {
        title: 'أكاديمية الشاطر | الصفحة الرئيسية',
        description: 'المنصة التعليمية الأولى في مصر، انضم الآن لآلاف الطلاب والمعلمين.',
        keywords: 'منصة تعليمية, شاطر أكاديمي, مدرسين أونلاين, تعليم, ثانوية عامة',
        authors: [{ name: "شاطر أكاديمي" }],
        creator: "شاطر أكاديمي",
        alternates: {
            canonical: defaultHost,
        },
        openGraph: {
            title: 'أكاديمية الشاطر',
            description: 'المنصة التعليمية الأولى في مصر',
            url: defaultHost,
            siteName: 'أكاديمية الشاطر',
            locale: "ar_EG",
            type: "website",
        },
    };
}

export default function Page() {
    // 💡 Notes on Routing:
    // Subdomains (e.g. ahmed.alshateracademy.com) have their root paths ("/")
    // automatically rewritten by middleware.ts -> /tenant/[subdomain].
    //
    // So this Page component is ONLY ever rendered for the main apex domain! 
    // This allows us to keep the code extremely clean and performant.

    return <MainLandingPage />;
}
