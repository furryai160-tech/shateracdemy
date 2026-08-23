'use client';

/**
 * Unified Authentication & Session Management
 * Handles persistent storage across LocalStorage and cross-subdomain Cookies.
 */

// Cookie Helpers
function getCookie(name: string): string | null {
    if (typeof document === 'undefined') return null;
    const match = document.cookie.match(new RegExp('(^|;\\s*)(' + name + ')=([^;]*)'));
    return match ? decodeURIComponent(match[3]) : null;
}

function setCookie(name: string, value: string, days: number = 30) {
    if (typeof document === 'undefined') return;
    const maxAge = days * 24 * 60 * 60;
    
    // Set standard cookie for current host
    let cookieStr = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax`;
    
    // If on a domain (production), share across all subdomains
    const hostname = window.location.hostname;
    if (hostname.includes('alshateracademy.com')) {
        cookieStr += `; domain=.alshateracademy.com`;
    }
    
    document.cookie = cookieStr;
}

function deleteCookie(name: string) {
    if (typeof document === 'undefined') return;
    document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax`;
    const hostname = window.location.hostname;
    if (hostname.includes('alshateracademy.com')) {
        document.cookie = `${name}=; path=/; max-age=0; domain=.alshateracademy.com; SameSite=Lax`;
    }
}

/**
 * Retrieve current JWT token from LocalStorage or Cookie.
 * Synchronizes token back to LocalStorage if found in Cookie.
 */
export function getStoredToken(): string | null {
    if (typeof window === 'undefined') return null;
    
    try {
        let token = localStorage.getItem('token');
        if (token && token.trim() && token !== 'null' && token !== 'undefined') {
            return token;
        }

        // Fallback to Cookie
        const cookieToken = getCookie('shater_token') || getCookie('token');
        if (cookieToken && cookieToken.trim() && cookieToken !== 'null' && cookieToken !== 'undefined') {
            localStorage.setItem('token', cookieToken);
            return cookieToken;
        }
    } catch {
        // LocalStorage might be restricted
    }
    return null;
}

/**
 * Retrieve parsed User profile object from LocalStorage or Cookie.
 */
export function getStoredUser(): any | null {
    if (typeof window === 'undefined') return null;

    try {
        const raw = localStorage.getItem('user');
        if (raw && raw !== 'null' && raw !== 'undefined') {
            return JSON.parse(raw);
        }

        // Fallback to Cookie
        const cookieUser = getCookie('shater_user') || getCookie('user');
        if (cookieUser && cookieUser !== 'null' && cookieUser !== 'undefined') {
            const parsed = JSON.parse(cookieUser);
            localStorage.setItem('user', JSON.stringify(parsed));
            return parsed;
        }
    } catch (e) {
        console.error('Error parsing stored user:', e);
    }
    return null;
}

/**
 * Save active authentication session in LocalStorage and persistent Cookies.
 */
export function saveAuthSession(token: string, user: any) {
    if (typeof window === 'undefined') return;

    try {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        setCookie('shater_token', token, 30);
        setCookie('token', token, 30);
        setCookie('shater_user', JSON.stringify(user), 30);
        setCookie('user', JSON.stringify(user), 30);

        // Notify active components in the current window
        window.dispatchEvent(new Event('authChanged'));
    } catch (e) {
        console.error('Error saving auth session:', e);
    }
}

/**
 * Clear all authentication session tokens and cookies.
 */
export function clearAuthSession() {
    if (typeof window === 'undefined') return;

    try {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('user_avatar');

        deleteCookie('shater_token');
        deleteCookie('token');
        deleteCookie('shater_user');
        deleteCookie('user');

        window.dispatchEvent(new Event('authChanged'));
    } catch (e) {
        console.error('Error clearing auth session:', e);
    }
}

/**
 * Determine the correct dashboard URL based on the user's role.
 */
export function getDashboardUrlForUser(user: any): string {
    if (!user) return '/login';

    const role = user.role?.toUpperCase();
    if (role === 'SUPER_ADMIN' || role === 'EMPLOYEE') {
        return '/admin';
    }
    if (role === 'STUDENT' || role === 'PROGRAMMING_STUDENT') {
        return '/student/dashboard';
    }
    if (role === 'TEACHER') {
        return '/dashboard';
    }

    // Default fallback
    return '/dashboard';
}
