'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { fetchAPI } from './api';
import { getStoredToken, getStoredUser, saveAuthSession } from './auth';

export interface TenantInfo {
    id: string;
    name: string;
    subdomain: string;
    logoUrl: string | null;
    primaryColor: string | null;
    subject: string | null;
    grades?: string[];
    mobileNumber?: string | null;
    isActive?: boolean;
    lastUsedAt?: string | Date;
}

interface WorkspaceContextType {
    user: any | null;
    activeTenant: TenantInfo | null;
    tenants: TenantInfo[];
    isLoading: boolean;
    isOffline: boolean;
    isSwitching: boolean;
    switchTenant: (tenantId: string) => Promise<boolean>;
    addTenant: (code: string) => Promise<{ success: boolean; message?: string }>;
    removeTenant: (tenantId: string) => Promise<boolean>;
    refreshWorkspace: () => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<any | null>(null);
    const [activeTenant, setActiveTenant] = useState<TenantInfo | null>(null);
    const [tenants, setTenants] = useState<TenantInfo[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSwitching, setIsSwitching] = useState(false);
    const [isOffline, setIsOffline] = useState(false);

    // Track online/offline status
    useEffect(() => {
        const updateOnlineStatus = () => {
            const offline = !navigator.onLine;
            setIsOffline(offline);
        };

        if (typeof window !== 'undefined') {
            setIsOffline(!navigator.onLine);
            window.addEventListener('online', updateOnlineStatus);
            window.addEventListener('offline', updateOnlineStatus);
        }

        return () => {
            if (typeof window !== 'undefined') {
                window.removeEventListener('online', updateOnlineStatus);
                window.removeEventListener('offline', updateOnlineStatus);
            }
        };
    }, []);

    // Load initial workspace data
    const refreshWorkspace = useCallback(async () => {
        const token = getStoredToken();
        const storedUser = getStoredUser();

        if (!token || !storedUser) {
            setUser(null);
            setActiveTenant(null);
            setTenants([]);
            setIsLoading(false);
            return;
        }

        setUser(storedUser);

        // Try to load cached active tenant first for instant UI response
        try {
            const cachedTenant = localStorage.getItem('active_tenant_cache');
            if (cachedTenant) {
                setActiveTenant(JSON.parse(cachedTenant));
            }
            const cachedTenants = localStorage.getItem('my_tenants_cache');
            if (cachedTenants) {
                setTenants(JSON.parse(cachedTenants));
            }
        } catch {
            // ignore cache parse errors
        }

        if (navigator.onLine) {
            try {
                const data = await fetchAPI('/auth/mobile/my-tenants');
                if (data && Array.isArray(data.tenants)) {
                    setTenants(data.tenants);
                    localStorage.setItem('my_tenants_cache', JSON.stringify(data.tenants));

                    if (data.activeTenant) {
                        setActiveTenant(data.activeTenant);
                        localStorage.setItem('active_tenant_cache', JSON.stringify(data.activeTenant));
                    } else if (data.tenants.length > 0) {
                        setActiveTenant(data.tenants[0]);
                        localStorage.setItem('active_tenant_cache', JSON.stringify(data.tenants[0]));
                    }
                }
            } catch (err) {
                console.warn('[Workspace] Error fetching my-tenants:', err);
            }
        }

        setIsLoading(false);
    }, []);

    useEffect(() => {
        refreshWorkspace();

        const handleAuthChanged = () => refreshWorkspace();
        window.addEventListener('authChanged', handleAuthChanged);
        return () => window.removeEventListener('authChanged', handleAuthChanged);
    }, [refreshWorkspace]);

    // Switch tenant without full page reload
    const switchTenant = async (tenantId: string): Promise<boolean> => {
        if (!tenantId || (activeTenant && activeTenant.id === tenantId)) {
            return true;
        }

        setIsSwitching(true);
        const token = getStoredToken();
        if (!token) {
            const foundTenant = tenants.find(t => t.id === tenantId);
            if (foundTenant) {
                setActiveTenant(foundTenant);
                localStorage.setItem('active_tenant_cache', JSON.stringify(foundTenant));
                window.dispatchEvent(new CustomEvent('workspaceChanged', { detail: { tenantId, tenant: foundTenant } }));
            }
            setIsSwitching(false);
            return true;
        }

        try {
            const res = await fetchAPI('/auth/mobile/switch-tenant', {
                method: 'POST',
                body: JSON.stringify({ tenantId }),
            });

            if (res && res.access_token) {
                saveAuthSession(res.access_token, res.user);
                setUser(res.user);
                if (res.activeTenant) {
                    setActiveTenant(res.activeTenant);
                    localStorage.setItem('active_tenant_cache', JSON.stringify(res.activeTenant));
                }

                // Update lastUsedAt in local tenants list
                setTenants(prev => {
                    const updated = prev.map(t => t.id === tenantId ? { ...t, lastUsedAt: new Date() } : t);
                    localStorage.setItem('my_tenants_cache', JSON.stringify(updated));
                    return updated;
                });

                // Dispatch global event for active pages/components to refetch their tenant-specific queries
                window.dispatchEvent(new CustomEvent('workspaceChanged', { detail: { tenantId, tenant: res.activeTenant } }));
                return true;
            }
            return false;
        } catch (error: any) {
            console.warn('[Workspace] Switch tenant failed, fallback to local switch:', error.message);
            const foundTenant = tenants.find(t => t.id === tenantId);
            if (foundTenant) {
                setActiveTenant(foundTenant);
                localStorage.setItem('active_tenant_cache', JSON.stringify(foundTenant));
                window.dispatchEvent(new CustomEvent('workspaceChanged', { detail: { tenantId, tenant: foundTenant } }));
            }
            return true;
        } finally {
            setIsSwitching(false);
        }
    };

    // Add new tenant by invite code or subdomain
    const addTenant = async (code: string): Promise<{ success: boolean; message?: string }> => {
        try {
            const res = await fetchAPI('/auth/mobile/add-tenant', {
                method: 'POST',
                body: JSON.stringify({ code }),
            });

            if (res && res.access_token) {
                saveAuthSession(res.access_token, res.user);
                setUser(res.user);
                if (res.activeTenant) {
                    setActiveTenant(res.activeTenant);
                    localStorage.setItem('active_tenant_cache', JSON.stringify(res.activeTenant));
                }

                await refreshWorkspace();
                window.dispatchEvent(new CustomEvent('workspaceChanged', { detail: { tenantId: res.activeTenant?.id, tenant: res.activeTenant } }));
                return { success: true, message: res.message || 'تمت إضافة المدرس بنجاح' };
            }
            return { success: false, message: 'حدث خطأ أثناء إضافة المدرس' };
        } catch (error: any) {
            return { success: false, message: error.message || 'فشل التحقق من كود المدرس' };
        }
    };

    // Remove tenant from student's profile
    const removeTenant = async (tenantId: string): Promise<boolean> => {
        try {
            const data = await fetchAPI('/auth/mobile/remove-tenant', {
                method: 'POST',
                body: JSON.stringify({ tenantId }),
            });

            if (data && Array.isArray(data.tenants)) {
                setTenants(data.tenants);
                localStorage.setItem('my_tenants_cache', JSON.stringify(data.tenants));
                setActiveTenant(data.activeTenant || (data.tenants[0] ?? null));
                window.dispatchEvent(new CustomEvent('workspaceChanged', { detail: { tenantId: data.activeTenantId } }));
                return true;
            }
            return false;
        } catch (e) {
            console.error('Failed to remove tenant:', e);
            return false;
        }
    };

    return (
        <WorkspaceContext.Provider
            value={{
                user,
                activeTenant,
                tenants,
                isLoading,
                isOffline,
                isSwitching,
                switchTenant,
                addTenant,
                removeTenant,
                refreshWorkspace,
            }}
        >
            {children}
        </WorkspaceContext.Provider>
    );
}

export function useWorkspace() {
    const context = useContext(WorkspaceContext);
    if (!context) {
        throw new Error('useWorkspace must be used within a WorkspaceProvider');
    }
    return context;
}
