
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { PageSkeleton } from '@/components/Skeleton';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (loading) return;

        if (!user) {
            router.replace('/login');
        } else if (
            allowedRoles &&
            !allowedRoles.includes(user.role)
        ) {
            router.replace(
                user.role === 'admin' ? '/admin' : '/student'
            );
        }
    }, [user, loading, allowedRoles, router]);

    if (
        loading ||
        !user ||
        (allowedRoles && !allowedRoles.includes(user.role))
    ) {
        return <PageSkeleton />;
    }

    return children;
};

export default ProtectedRoute;
