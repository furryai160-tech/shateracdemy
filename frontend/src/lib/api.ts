import { getStoredToken } from './auth';

export function getApiUrl(): string {
    if (typeof window !== 'undefined') {
        const hostname = window.location.hostname;
        if (
            hostname === 'localhost' ||
            hostname === '127.0.0.1' ||
            hostname.startsWith('192.168.') ||
            hostname.startsWith('10.') ||
            hostname.endsWith('.local')
        ) {
            return `http://${hostname}:4000`;
        }
    }
    const raw = process.env.NEXT_PUBLIC_API_URL || 'https://api.alshateracademy.com';
    return raw.endsWith('/') ? raw.slice(0, -1) : raw;
}

export const RAW_BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.alshateracademy.com';
export const API_URL = RAW_BACKEND_URL.endsWith('/') ? RAW_BACKEND_URL.slice(0, -1) : RAW_BACKEND_URL;

export function getFileUrl(path: string | null | undefined): string {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://')) {
        return path;
    }
    const baseUrl = getApiUrl();
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    return `${baseUrl}${normalizedPath}`;
}

export async function fetchAPI(endpoint: string, options: RequestInit = {}) {
    const baseUrl = getApiUrl();
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    const token = typeof window !== 'undefined' ? getStoredToken() : null;
    if (token) {
        (headers as any)['Authorization'] = `Bearer ${token}`;
    }

    let res: Response;
    try {
        res = await fetch(`${baseUrl}${endpoint}`, {
            cache: 'no-store', // Disable caching globally for better data freshness
            ...options,
            headers,
        });
    } catch (networkError: any) {
        console.warn(`[fetchAPI] يتعذر الاتصال بسيرفر الباك إند على (${baseUrl}). يرجى التأكد من تشغيل السيرفر.`);
        throw new Error(`تعذر الاتصال بالسيرفر (${baseUrl}). تأكد من تشغيل الباك إند`);
    }

    let data;
    try {
        data = await res.json();
    } catch (error) {
        // If JSON parse fails, it might be an empty success or non-JSON error
        if (res.ok) return {}; // Assume empty success
        throw new Error(`Request failed: ${res.status} ${res.statusText}`);
    }

    if (!res.ok) {
        const err: any = new Error(data.message || `Error ${res.status}: ${res.statusText}`);
        err.status = res.status;
        throw err;
    }

    return data;
}
