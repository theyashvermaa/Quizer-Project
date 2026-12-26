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

    // Show top progress bar immediately when user clicks an internal link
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
