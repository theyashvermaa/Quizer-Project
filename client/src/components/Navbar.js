'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
    Menu,
    X,
    ChevronDown,
    UserPen,
    Sun,
    Moon,
    LogOut,
    Bell,
    CheckCircle2,
    AlertTriangle,
    ShieldX,
    Trash2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useNotifications } from '@/context/NotificationContext';
import ThemeToggle from '@/components/ThemeToggle';
import BrandLogo from '@/components/BrandLogo';

const getNavLinks = (user) => {
    if (!user) {
        return [
            { label: 'Home', href: '/#home', section: 'home' },
            { label: 'About', href: '/#about', section: 'about' },
            { label: 'Contact', href: '/#contact', section: 'contact' },
        ];
    }

    if (user.role === 'admin') {
        return [
            { label: 'Home', href: '/#home', section: 'home' },
            { label: 'Dashboard', href: '/admin' },
            { label: 'Groups', href: '/admin/groups' },
            { label: 'Quizzes', href: '/admin/quizzes' },
            { label: 'About', href: '/#about', section: 'about' },
            { label: 'Contact', href: '/#contact', section: 'contact' },
        ];
    }

    return [
        { label: 'Home', href: '/#home', section: 'home' },
        { label: 'Dashboard', href: '/student' },
        { label: 'My Groups', href: '/student/groups' },
        { label: 'Quizzes', href: '/student/quizzes' },
        { label: 'About', href: '/#about', section: 'about' },
        { label: 'Contact', href: '/#contact', section: 'contact' },
    ];
};

const isActiveRoute = (pathname, link, activeSection) => {
    if (link.section) {
        return pathname === '/' && activeSection === link.section;
    }
    const href = link.href;
    if (href === '/admin' || href === '/student') {
        return pathname === href;
    }
    if (href === '/student/quizzes' && pathname.startsWith('/student/attempts')) {
        return true;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
};

const NavbarContent = () => {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const { notifications, unreadCount, markAllRead, clearNotifications } = useNotifications();
    const router = useRouter();
    const pathname = usePathname();

    const [mobileOpen, setMobileOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const [activeSection, setActiveSection] = useState('home');
    const profileRef = useRef(null);
    const notifRef = useRef(null);

    const navLinks = getNavLinks(user);
    const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || 'U';

    // Track which SPA section is currently in view when on "/"
    useEffect(() => {
        if (pathname !== '/') return;

        const sectionIds = ['home', 'about', 'contact'];
        const elements = sectionIds
            .map((id) => document.getElementById(id))
            .filter(Boolean);

        if (elements.length === 0) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

                if (visible.length > 0) {
                    setActiveSection(visible[0].target.id);
                }
            },
            {
                rootMargin: '-25% 0px -45% 0px',
                threshold: [0.1, 0.35, 0.6],
            }
        );

        elements.forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, [pathname]);

    const handleSectionClick = (event, link) => {
        if (!link.section || pathname !== '/') return;

        event.preventDefault();
        setMobileOpen(false);
        setActiveSection(link.section);

        const target = document.getElementById(link.section);
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            window.history.replaceState(null, '', `/#${link.section}`);
        }
    };

    // Close dropdowns on outside click or Escape
    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (profileRef.current && !profileRef.current.contains(event.target)) {
                setProfileOpen(false);
            }
            if (notifRef.current && !notifRef.current.contains(event.target)) {
                setNotifOpen(false);
            }
        };

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setProfileOpen(false);
                setNotifOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    // Close menus when route changes
    useEffect(() => {
        setProfileOpen(false);
        setNotifOpen(false);
        setMobileOpen(false);
    }, [pathname]);

    const handleToggleNotifications = () => {
        setProfileOpen(false);
        setNotifOpen((prev) => {
            const next = !prev;
            if (next) markAllRead();
            return next;
        });
    };

    const formatNotifTime = (isoDate) => {
        if (!isoDate) return '';
        return new Date(isoDate).toLocaleTimeString(undefined, {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const renderNotifIcon = (type) => {
        if (type === 'submitted') return <CheckCircle2 size={16} className="text-green-600 shrink-0 mt-0.5" />;
        if (type === 'disqualified') return <ShieldX size={16} className="text-red-600 shrink-0 mt-0.5" />;
        return <AlertTriangle size={16} className="text-accent shrink-0 mt-0.5" />;
    };

    const handleLogout = () => {
        setProfileOpen(false);
        setMobileOpen(false);
        logout();
        router.push('/login');
    };

    return (
        <nav className="relative z-30 w-full bg-surface/80 backdrop-blur-md border-b border-border">
            <div className="max-w-7xl mx-auto px-6 py-2 flex items-center justify-between gap-4">
                {/* Brand Logo + Name */}
                <Link
                    href="/"
                    className="flex items-center gap-3 text-4xl font-extrabold tracking-tight text-fg hover:opacity-90 transition shrink-0"
                >
                    <BrandLogo size={70} />
                    <span>
                        Quizer<span className="text-primary">.</span>
                    </span>
                </Link>

                {/* Desktop Center Navigation Tabs */}
                <div className="hidden lg:flex items-center gap-1 rounded-full border border-border bg-bg/60 p-1.5">
                    {navLinks.map((link) => {
                        const active = isActiveRoute(pathname, link, activeSection);
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={(e) => handleSectionClick(e, link)}
                                className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-sm font-semibold transition ${
                                    active
                                        ? 'bg-primary text-[#2b1d12] shadow-sm'
                                        : 'text-fg-muted hover:text-fg hover:bg-surface/80'
                                }`}
                            >
                                {link.label}
                            </Link>
                        );
                    })}
                </div>

                {/* Right Side Actions */}
                <div className="hidden lg:flex items-center gap-3 shrink-0">
                    {user ? (
                        <>
                            {user.role === 'admin' && (
                                <div ref={notifRef} className="relative">
                                    <button
                                        type="button"
                                        onClick={handleToggleNotifications}
                                        aria-label="Notifications"
                                        aria-expanded={notifOpen}
                                        className="relative p-2.5 rounded-xl border border-border bg-bg/60 text-fg hover:bg-surface transition cursor-pointer"
                                    >
                                        <Bell size={19} />
                                        {unreadCount > 0 && (
                                            <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center shadow">
                                                {unreadCount > 9 ? '9+' : unreadCount}
                                            </span>
                                        )}
                                    </button>

                                    <AnimatePresence>
                                        {notifOpen && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                                                transition={{ duration: 0.16 }}
                                                className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-2xl border border-border bg-surface shadow-2xl overflow-hidden z-50"
                                            >
                                                <div className="px-4 py-3 border-b border-border bg-bg/40 flex items-center justify-between">
                                                    <p className="text-sm font-bold text-fg">
                                                        Live Alerts
                                                    </p>
                                                    {notifications.length > 0 && (
                                                        <button
                                                            type="button"
                                                            onClick={clearNotifications}
                                                            className="inline-flex items-center gap-1 text-xs font-medium text-fg-muted hover:text-red-600 transition cursor-pointer"
                                                        >
                                                            <Trash2 size={12} />
                                                            Clear
                                                        </button>
                                                    )}
                                                </div>

                                                <div className="max-h-80 overflow-y-auto divide-y divide-border">
                                                    {notifications.length === 0 ? (
                                                        <div className="p-6 text-center text-xs text-fg-muted">
                                                            No alerts yet. You&apos;ll be notified live when students submit or get disqualified.
                                                        </div>
                                                    ) : (
                                                        notifications.map((item) => (
                                                            <Link
                                                                key={item.id}
                                                                href={
                                                                    item.quizId
                                                                        ? `/admin/quizzes/${item.quizId}`
                                                                        : '/admin/quizzes'
                                                                }
                                                                onClick={() => setNotifOpen(false)}
                                                                className="flex items-start gap-3 px-4 py-3 hover:bg-bg/50 transition"
                                                            >
                                                                {renderNotifIcon(item.type)}
                                                                <div className="min-w-0 flex-1">
                                                                    <p className="text-xs text-fg leading-relaxed">
                                                                        {item.message}
                                                                    </p>
                                                                    <p className="text-[10px] text-fg-muted mt-1">
                                                                        {formatNotifTime(item.timestamp)}
                                                                    </p>
                                                                </div>
                                                            </Link>
                                                        ))
                                                    )}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            )}

                        <div ref={profileRef} className="relative">
                            <button
                                type="button"
                                onClick={() => setProfileOpen((prev) => !prev)}
                                aria-expanded={profileOpen}
                                aria-haspopup="menu"
                                className="flex items-center gap-2.5 rounded-xl border border-border bg-bg/60 pl-2 pr-3 py-1.5 hover:bg-surface transition cursor-pointer"
                            >
                                <span className="w-8 h-8 rounded-lg bg-primary text-[#2b1d12] font-extrabold text-sm flex items-center justify-center shrink-0">
                                    {initial}
                                </span>
                                <span className="flex flex-col items-start leading-tight">
                                    <span className="text-sm font-semibold text-fg whitespace-nowrap">
                                        {user.name}
                                    </span>
                                    <span className="text-[11px] font-semibold text-accent capitalize">
                                        {user.role}
                                    </span>
                                </span>
                                <ChevronDown
                                    size={16}
                                    className={`text-fg-muted transition-transform duration-200 ${
                                        profileOpen ? 'rotate-180' : ''
                                    }`}
                                />
                            </button>

                            <AnimatePresence>
                                {profileOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                                        transition={{ duration: 0.16 }}
                                        role="menu"
                                        className="absolute right-0 mt-2 w-60 rounded-2xl border border-border bg-surface shadow-2xl overflow-hidden z-50"
                                    >
                                        <div className="px-4 py-3 border-b border-border bg-bg/40">
                                            <p className="text-sm font-bold text-fg truncate">
                                                {user.name}
                                            </p>
                                            <p className="text-xs text-fg-muted truncate">
                                                {user.email}
                                            </p>
                                        </div>

                                        <div className="p-2 space-y-1">
                                            <Link
                                                href="/profile"
                                                role="menuitem"
                                                onClick={() => setProfileOpen(false)}
                                                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-fg hover:bg-bg transition"
                                            >
                                                <UserPen size={16} className="text-accent" />
                                                Edit Profile
                                            </Link>

                                            <button
                                                type="button"
                                                role="menuitem"
                                                onClick={toggleTheme}
                                                className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-fg hover:bg-bg transition cursor-pointer"
                                            >
                                                <span className="flex items-center gap-3">
                                                    {theme === 'light' ? (
                                                        <Moon size={16} className="text-accent" />
                                                    ) : (
                                                        <Sun size={16} className="text-accent" />
                                                    )}
                                                    {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
                                                </span>
                                                <span className="text-[11px] font-semibold uppercase tracking-wide text-fg-muted">
                                                    {theme}
                                                </span>
                                            </button>

                                            <div className="my-1 border-t border-border" />

                                            <button
                                                type="button"
                                                role="menuitem"
                                                onClick={handleLogout}
                                                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-500/10 transition cursor-pointer"
                                            >
                                                <LogOut size={16} />
                                                Logout
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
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

                {/* Mobile Actions */}
                <div className="flex lg:hidden items-center gap-2.5">
                    {!user && <ThemeToggle />}
                    <button
                        type="button"
                        onClick={() => setMobileOpen((prev) => !prev)}
                        aria-label="Toggle navigation menu"
                        className="p-2.5 rounded-lg border border-border bg-surface text-fg hover:bg-bg transition cursor-pointer"
                    >
                        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>
            </div>

            {/* Mobile Dropdown Menu */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="lg:hidden overflow-hidden border-t border-border bg-surface/95 backdrop-blur-md"
                    >
                        <div className="px-6 py-4 space-y-2">
                            {navLinks.map((link) => {
                                const active = isActiveRoute(pathname, link, activeSection);
                                return (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        onClick={(e) => {
                                            handleSectionClick(e, link);
                                            setMobileOpen(false);
                                        }}
                                        className={`block px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
                                            active
                                                ? 'bg-primary text-[#2b1d12]'
                                                : 'text-fg-muted hover:text-fg hover:bg-bg'
                                        }`}
                                    >
                                        {link.label}
                                    </Link>
                                );
                            })}

                            <div className="pt-3 mt-3 border-t border-border space-y-2">
                                {user ? (
                                    <div className="rounded-2xl border border-border bg-bg/50 p-3 space-y-1.5">
                                        <div className="flex items-center gap-3 px-2 pb-2 border-b border-border">
                                            <span className="w-9 h-9 rounded-lg bg-primary text-[#2b1d12] font-extrabold text-sm flex items-center justify-center shrink-0">
                                                {initial}
                                            </span>
                                            <div className="flex flex-col leading-tight min-w-0">
                                                <span className="text-sm font-bold text-fg truncate">
                                                    {user.name}
                                                </span>
                                                <span className="text-[11px] font-semibold text-accent capitalize">
                                                    {user.role}
                                                </span>
                                            </div>
                                        </div>

                                        <Link
                                            href="/profile"
                                            onClick={() => setMobileOpen(false)}
                                            className="w-full flex items-center gap-3 px-2 py-2 rounded-lg text-sm font-medium text-fg hover:bg-surface transition"
                                        >
                                            <UserPen size={16} className="text-accent" />
                                            Edit Profile
                                        </Link>

                                        <button
                                            type="button"
                                            onClick={toggleTheme}
                                            className="w-full flex items-center justify-between px-2 py-2 rounded-lg text-sm font-medium text-fg hover:bg-surface transition cursor-pointer"
                                        >
                                            <span className="flex items-center gap-3">
                                                {theme === 'light' ? (
                                                    <Moon size={16} className="text-accent" />
                                                ) : (
                                                    <Sun size={16} className="text-accent" />
                                                )}
                                                {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
                                            </span>
                                            <span className="text-[11px] font-semibold uppercase text-fg-muted">
                                                {theme}
                                            </span>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            className="w-full flex items-center gap-3 px-2 py-2 rounded-lg text-sm font-semibold text-red-600 hover:bg-red-500/10 transition cursor-pointer"
                                        >
                                            <LogOut size={16} />
                                            Logout
                                        </button>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 gap-2">
                                        <Link
                                            href="/login"
                                            onClick={() => setMobileOpen(false)}
                                            className="text-center px-4 py-2.5 rounded-xl border border-border text-fg text-sm font-semibold hover:bg-bg transition"
                                        >
                                            Sign In
                                        </Link>
                                        <Link
                                            href="/register"
                                            onClick={() => setMobileOpen(false)}
                                            className="text-center px-4 py-2.5 rounded-xl bg-primary text-[#2b1d12] text-sm font-semibold hover:opacity-90 transition"
                                        >
                                            Get Started
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};

const Navbar = () => (
    <Suspense
        fallback={
            <nav
                className="sticky top-0 z-30 h-[86px] w-full border-b border-border/60 bg-surface/80 backdrop-blur-md"
                aria-hidden="true"
            />
        }
    >
        <NavbarContent />
    </Suspense>
);

export default Navbar;
