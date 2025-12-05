// resources/js/components/Authorized.tsx
import { useAuth } from '@/hooks/useAuth';

interface AuthorizedProps {
    children: React.ReactNode;
    roles?: string | string[];
    permissions?: string | string[];
    fallback?: React.ReactNode;
}

export default function Authorized({
    children,
    roles,
    permissions,
    fallback = null,
}: AuthorizedProps) {
    const { user, hasRole, hasPermission } = useAuth();

    if (!user) return fallback;

    if (roles && !hasRole(roles)) {
        return fallback;
    }

    if (permissions && !hasPermission(permissions)) {
        return fallback;
    }

    return <>{children}</>;
}
