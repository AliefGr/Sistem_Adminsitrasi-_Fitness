// hooks/useAuth.ts
import { usePage } from '@inertiajs/react';

interface AuthUser {
    id: number;
    name: string;
    email: string;
    roles: string[];
    permissions: string[];
}

interface Auth {
    user: AuthUser | null;
    hasRole: (role: string | string[]) => boolean;
    hasAnyRole: (roles: string[]) => boolean;
    hasPermission: (permission: string | string[]) => boolean;
    hasAnyPermission: (permissions: string[]) => boolean;
}

export function useAuth(): Auth {
    const { auth } = usePage<{ auth: { user: AuthUser } }>().props;

    return {
        user: auth.user,
        hasRole: (role: string | string[]) => {
            if (!auth.user) return false;
            if (Array.isArray(role)) {
                return role.some((r) => auth.user.roles.includes(r));
            }
            return auth.user.roles.includes(role);
        },
        hasAnyRole: (roles: string[]) => {
            return roles.some((role) => auth.user?.roles.includes(role));
        },
        hasPermission: (permission: string | string[]) => {
            if (!auth.user) return false;
            
            // Super-admin bypass
            if (auth.user.roles.includes('super-admin')) return true;

            if (Array.isArray(permission)) {
                return permission.some((p) =>
                    auth.user.permissions.includes(p),
                );
            }
            return auth.user.permissions.includes(permission);
        },
        hasAnyPermission: (permissions: string[]) => {
            if (!auth.user) return false;

            // Super-admin bypass
            if (auth.user.roles.includes('super-admin')) return true;

            return permissions.some((permission) =>
                auth.user?.permissions.includes(permission),
            );
        },
    };
}
