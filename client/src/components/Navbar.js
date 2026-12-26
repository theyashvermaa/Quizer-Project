
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import ThemeToggle from '@/components/ThemeToggle';
import BrandLogo from '@/components/BrandLogo';

const Navbar = () => {
    const { user, logout } = useAuth();
    const router = useRouter();
    const pathname = usePathname();

    const handleLogout = () => {
        logout();
        router.push('/login');
    };

    return (
        <nav className="relative z-20 w-full bg-surface/80 backdrop-blur-md border-b border-border">
            <div className="max-w-7xl mx-auto px-6 py-2 flex items-center justify-between gap-4">

                {/* Brand Logo + Name */}
                <Link
                    href="/"
                    className="flex items-center gap-3 text-4xl font-extrabold tracking-tight text-fg hover:opacity-90 transition"
                >
                    <BrandLogo size={70} />
                    <span>
                        Quizer<span className="text-primary">.</span>
                    </span>
                </Link>

                {/* Right Side Actions */}
                <div className="flex items-center gap-3 sm:gap-4">
                    {user ? (
                        <>
                            <p className="hidden sm:block text-sm font-semibold text-fg">
                                {user.name}
                            </p>

                            <span className="px-3 py-1 rounded-full bg-primary/20 text-accent text-xs font-semibold capitalize">
                                {user.role}
                            </span>

                            <ThemeToggle />

                            <button
                                onClick={handleLogout}
                                className="px-4 py-2 rounded-lg border border-border text-fg text-sm font-semibold hover:bg-bg transition"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <ThemeToggle />

                            {pathname !== '/login' && (
                                <Link
                                    href="/login"
                                    className="px-4 py-2 rounded-lg border border-border text-fg text-sm font-semibold hover:bg-bg transition"
                                >
                                    Sign In
                                </Link>
                            )}

                            {pathname !== '/register' && (
                                <Link
                                    href="/register"
                                    className="px-4 py-2 rounded-lg bg-primary text-[#2b1d12] text-sm font-semibold hover:opacity-90 transition"
                                >
                                    Get Started
                                </Link>
                            )}
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
