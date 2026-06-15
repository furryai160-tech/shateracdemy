import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    const url = request.nextUrl.clone();
    const hostname = request.headers.get('host') || '';
    const pathname = url.pathname;

    // Define the main domain
    const currentHost = process.env.NODE_ENV === 'production'
        ? 'alshateracademy.com'
        : 'localhost:3000';

    // Handle www. gracefully
    let cleanHostname = hostname;
    if (hostname.startsWith('www.')) {
        cleanHostname = hostname.substring(4);
    }

    // Skip Vercel preview URLs
    const isVercelDomain = hostname.includes('vercel.app');

    let subdomain = '';
    if (!isVercelDomain && cleanHostname !== currentHost) {
        const parts = cleanHostname.split('.');
        // e.g. ahmed.alshateracademy.com → parts = ['ahmed','alshateracademy','com']
        if (parts.length >= 2) {
            subdomain = parts[0];
        }
    }

    // Pass the subdomain as a header for Server Components
    const requestHeaders = new Headers(request.headers);

    if (subdomain) {
        requestHeaders.set('x-tenant-subdomain', subdomain);

        // ✅ KEY FIX: Rewrite root path (/) to /tenant/[subdomain]
        // But don't rewrite if already on an internal route
        if (
            pathname === '/' ||
            (!pathname.startsWith('/tenant/') &&
                !pathname.startsWith('/api/') &&
                !pathname.startsWith('/_next/') &&
                !pathname.startsWith('/login') &&
                !pathname.startsWith('/register') &&
                !pathname.startsWith('/courses') &&
                !pathname.startsWith('/student') &&
                !pathname.startsWith('/dashboard'))
        ) {
            if (pathname === '/') {
                // Rewrite homepage to the tenant page
                url.pathname = `/tenant/${subdomain}`;
            } else {
                // For other paths like /courses, keep them as-is
                // but prepend tenant context if needed
                url.pathname = pathname;
            }

            return NextResponse.rewrite(url, {
                request: { headers: requestHeaders },
            });
        }
    }

    return NextResponse.next({
        request: { headers: requestHeaders },
    });
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public folder files
         */
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|js|css|woff|woff2)).*)',
    ],
};
