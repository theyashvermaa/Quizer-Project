'use client';

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
} from 'react';
import Link from 'next/link';
import { io } from 'socket.io-client';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, ShieldX, X } from 'lucide-react';

import { useAuth } from '@/context/AuthContext';

const NotificationContext = createContext(null);

const SOCKET_URL = (
    process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
).replace(/\/api\/?$/, '');

const TOAST_STYLES = {
    submitted: {
        border: 'border-green-500/40',
        bg: 'bg-surface',
        icon: CheckCircle2,
        iconClass: 'text-green-600',
        label: 'Quiz Submitted',
    },
    tab_switch: {
        border: 'border-primary/60',
        bg: 'bg-surface',
        icon: AlertTriangle,
        iconClass: 'text-accent',
        label: 'Tab Switch Warning',
    },
    disqualified: {
        border: 'border-red-500/50',
        bg: 'bg-surface',
        icon: ShieldX,
        iconClass: 'text-red-600',
        label: 'Student Disqualified',
    },
};

export const NotificationProvider = ({ children }) => {
    const { user } = useAuth();

    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [toasts, setToasts] = useState([]);
    const [socket, setSocket] = useState(null);
    const timersRef = useRef(new Map());

    const dismissToast = useCallback((id) => {
        const timer = timersRef.current.get(id);
        if (timer) {
            clearTimeout(timer);
            timersRef.current.delete(id);
        }
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const pushNotification = useCallback(
        (type, payload) => {
            const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

            let message = '';
            if (type === 'submitted') {
                message = `${payload.studentName} submitted "${payload.quizTitle}" (${payload.score}/${payload.totalMarks})`;
            } else if (type === 'disqualified') {
                const scoreNote =
                    payload.score !== undefined
                        ? ` · Score: ${payload.score}/${payload.totalMarks} (excluded from avg)`
                        : '';
                const reasonText =
                    payload.reason === 'away_timeout'
                        ? `stayed outside "${payload.quizTitle}" for over 30s`
                        : `exceeded tab-switch limit in "${payload.quizTitle}" (${payload.tabSwitchCount}/${payload.maxTabSwitches})`;
                message = `${payload.studentName} was disqualified — ${reasonText}${scoreNote}`;
            } else {
                message = `${payload.studentName} switched tabs in "${payload.quizTitle}" (${payload.tabSwitchCount}/${payload.maxTabSwitches})`;
            }

            const item = {
                id,
                type,
                message,
                quizId: payload.quizId,
                quizTitle: payload.quizTitle,
                studentName: payload.studentName,
                timestamp: payload.timestamp || new Date().toISOString(),
            };

            setNotifications((prev) => [item, ...prev].slice(0, 30));
            setUnreadCount((count) => count + 1);
            setToasts((prev) => [item, ...prev].slice(0, 4));

            const timer = setTimeout(() => {
                dismissToast(id);
            }, 6000);
            timersRef.current.set(id, timer);
        },
        [dismissToast]
    );

    const markAllRead = useCallback(() => {
        setUnreadCount(0);
    }, []);

    const clearNotifications = useCallback(() => {
        setNotifications([]);
        setUnreadCount(0);
    }, []);

    useEffect(() => {
        if (!user || user.role !== 'admin') {
            setSocket((prev) => {
                if (prev) prev.disconnect();
                return null;
            });
            return;
        }

        const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
        if (!token) return;

        const socketInstance = io(SOCKET_URL, {
            auth: { token },
        });

        socketInstance.on('quiz:submitted', (payload) => {
            pushNotification('submitted', payload);
        });

        socketInstance.on('quiz:tab_switch', (payload) => {
            pushNotification('tab_switch', payload);
        });

        socketInstance.on('quiz:disqualified', (payload) => {
            pushNotification('disqualified', payload);
        });

        setSocket(socketInstance);

        return () => {
            socketInstance.disconnect();
            setSocket(null);
        };
    }, [user, pushNotification]);

    useEffect(() => {
        const timers = timersRef.current;
        return () => {
            timers.forEach((timer) => clearTimeout(timer));
            timers.clear();
        };
    }, []);

    return (
        <NotificationContext.Provider
            value={{
                notifications,
                unreadCount,
                markAllRead,
                clearNotifications,
                socket,
            }}
        >
            {children}

            {/* Live Admin Toast Popups */}
            <div className="fixed bottom-5 right-5 z-[90] flex flex-col gap-3 w-[calc(100vw-2.5rem)] max-w-sm pointer-events-none">
                <AnimatePresence>
                    {toasts.map((toast) => {
                        const style = TOAST_STYLES[toast.type] || TOAST_STYLES.submitted;
                        const Icon = style.icon;

                        return (
                            <motion.div
                                key={toast.id}
                                initial={{ opacity: 0, x: 60, scale: 0.95 }}
                                animate={{ opacity: 1, x: 0, scale: 1 }}
                                exit={{ opacity: 0, x: 60, scale: 0.95 }}
                                transition={{ duration: 0.22 }}
                                className={`pointer-events-auto rounded-2xl border ${style.border} ${style.bg} shadow-2xl p-4 flex items-start gap-3`}
                            >
                                <Icon size={20} className={`shrink-0 mt-0.5 ${style.iconClass}`} />
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-bold uppercase tracking-wider text-fg">
                                        {style.label}
                                    </p>
                                    <p className="text-xs text-fg-muted mt-0.5 leading-relaxed">
                                        {toast.message}
                                    </p>
                                    {toast.quizId && (
                                        <Link
                                            href={`/admin/quizzes/${toast.quizId}`}
                                            onClick={() => dismissToast(toast.id)}
                                            className="inline-block mt-1.5 text-[11px] font-semibold text-accent hover:underline"
                                        >
                                            View quiz submissions →
                                        </Link>
                                    )}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => dismissToast(toast.id)}
                                    aria-label="Dismiss notification"
                                    className="p-1 rounded-md text-fg-muted hover:text-fg transition cursor-pointer shrink-0"
                                >
                                    <X size={15} />
                                </button>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </div>
        </NotificationContext.Provider>
    );
};

export const useNotifications = () => {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error('useNotifications must be used inside NotificationProvider');
    }
    return context;
};
