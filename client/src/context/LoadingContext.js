'use client';

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
} from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';

import { setApiLoaderHandlers } from '@/lib/api';
import { CardGridSkeleton, SkeletonBlock } from '@/components/Skeleton';

const LoadingContext = createContext(null);

export const LoadingProvider = ({ children }) => {
    const pathname = usePathname();
    const [pendingCount, setPendingCount] = useState(0);
    const [routeLoading, setRouteLoading] = useState(false);
    const safetyTimerRef = useRef(null);

    const startLoading = useCallback(() => {
        setPendingCount((count) => count + 1);
    }, []);

    const stopLoading = useCallback(() => {
        setPendingCount((count) => Math.max(0, count - 1));
    }, []);

    const clearRouteTimer = () => {
        if (safetyTimerRef.current) {
            clearTimeout(safetyTimerRef.current);
            safetyTimerRef.current = null;
        }
    };

    // Wire Axios interceptors to global progress count
    useEffect(() => {
        setApiLoaderHandlers({
            start: startLoading,
            stop: stopLoading,
        });

        return () => {
            setApiLoaderHandlers({ start: null, stop: null });
        };
    }, [startLoading, stopLoading]);

    // Clear route progress bar as soon as the new pathname renders
    useEffect(() => {
        clearRouteTimer();
        setRouteLoading(false);
    }, [pathname]);

    // Show top progress bar immediately on internal link clicks
    // and temporarily lock clicked links/submit buttons to prevent spam clicks
    useEffect(() => {
        const handleClick = (event) => {
            if (
                event.defaultPrevented ||
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
            ) {
                return;
            }

            // Anti-spam lock for already-locked elements
            const lockedEl = event.target.closest('[data-locked="true"]');
            if (lockedEl) {
                event.preventDefault();
                event.stopPropagation();
                return;
            }

            // Temporarily dim & block submit buttons right after one click
            // (let React handle the actual form submission first before locking!)
            const submitBtn = event.target.closest('button[type="submit"]');
            if (submitBtn && !submitBtn.disabled) {
                setTimeout(() => {
                    submitBtn.setAttribute('data-locked', 'true');
                    setTimeout(() => {
                        submitBtn.removeAttribute('data-locked');
                    }, 900);
                }, 0);
            }

            const anchor = event.target.closest('a');
            if (!anchor) return;

            const href = anchor.getAttribute('href');
            if (
                !href ||
                href.startsWith('#') ||
                href.startsWith('mailto:') ||
                href.startsWith('tel:') ||
                anchor.target === '_blank' ||
                anchor.hasAttribute('download')
            ) {
                return;
            }

            try {
                const targetUrl = new URL(anchor.href, window.location.href);
                if (targetUrl.origin !== window.location.origin) return;
                if (
                    targetUrl.pathname === window.location.pathname &&
                    targetUrl.search === window.location.search
                ) {
                    return;
                }

                // Dim & lock clicked link briefly to prevent spam navigation
                anchor.setAttribute('data-locked', 'true');
                setTimeout(() => {
                    anchor.removeAttribute('data-locked');
                }, 900);

                setRouteLoading(true);
                clearRouteTimer();
                safetyTimerRef.current = setTimeout(() => {
                    setRouteLoading(false);
                }, 8000);
            } catch {
                // Ignore invalid URLs
            }
        };

        document.addEventListener('click', handleClick, true);
        return () => {
            document.removeEventListener('click', handleClick, true);
            clearRouteTimer();
        };
    }, []);

    const isLoading = pendingCount > 0 || routeLoading;

    return (
        <LoadingContext.Provider value={{ isLoading, startLoading, stopLoading }}>
            {/* Non-blocking instant golden progress bar */}
            <AnimatePresence>
                {isLoading && (
                    <motion.div
                        key="top-progress-bar"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="fixed top-0 left-0 right-0 z-[100] h-1 bg-primary/20 overflow-hidden pointer-events-none"
                        aria-hidden="true"
                    >
                        <motion.div
                            className="h-full w-1/3 bg-gradient-to-r from-[#eab308] via-[#facc15] to-[#6f4e37]"
                            animate={{ x: ['-100%', '300%'] }}
                            transition={{
                                duration: 1.0,
                                repeat: Infinity,
                                ease: 'easeInOut',
                            }}
                        />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Instant skeleton transition screen on route clicks (keeps top bar running simultaneously) */}
            {routeLoading && (
                <div
                    className="fixed inset-0 z-[80] bg-bg text-fg overflow-hidden"
                    aria-busy="true"
                >
                    <div className="w-full h-[86px] bg-surface/80 border-b border-border px-6 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <SkeletonBlock className="w-[62px] h-[62px] rounded-xl" />
                            <SkeletonBlock className="h-8 w-28" />
                        </div>
                        <div className="hidden lg:flex items-center gap-2">
                            {[0, 1, 2, 3, 4].map((i) => (
                                <SkeletonBlock key={i} className="h-8 w-20 rounded-full" />
                            ))}
                        </div>
                        <SkeletonBlock className="h-9 w-28 rounded-xl" />
                    </div>

                    <div className="max-w-7xl mx-auto px-6 py-10 space-y-8">
                        <div className="bg-surface/80 border border-border rounded-2xl p-8 space-y-3">
                            <SkeletonBlock className="h-3.5 w-28" />
                            <SkeletonBlock className="h-9 w-64 max-w-full" />
                            <SkeletonBlock className="h-4 w-96 max-w-full" />
                        </div>
                        <CardGridSkeleton count={3} />
                    </div>
                </div>
            )}

            {children}
        </LoadingContext.Provider>
    );
};

export const useGlobalLoading = () => {
    const context = useContext(LoadingContext);
    if (!context) {
        throw new Error('useGlobalLoading must be used inside LoadingProvider');
    }
    return context;
};
