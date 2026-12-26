
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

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
        return (
            <div className="min-h-screen flex items-center justify-center bg-bg text-fg">
                <div className="text-center">
                    <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-fg-muted text-sm">
                        Verifying your access...
                    </p>
                </div>
            </div>
        );
    }

    return children;
};

export default ProtectedRoute;
