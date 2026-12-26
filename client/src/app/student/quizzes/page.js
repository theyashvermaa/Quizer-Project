'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ArrowLeft,
    Clock,
    Calendar,
    Users,
    KeyRound,
    ClipboardList,
    X,
    CheckCircle2,
    ShieldAlert,
    Play,
    FileCheck,
} from 'lucide-react';

import api from '@/lib/api';
import ProtectedRoute from '@/components/ProtectedRoute';
import InteractiveBackground from '@/components/InteractiveBackground';
import Navbar from '@/components/Navbar';
import { CardGridSkeleton, ListSkeleton } from '@/components/Skeleton';

const STUDENT_ROLES = ['student'];

const ATTEMPT_STATUS_STYLES = {
    submitted: 'bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30',
    in_progress: 'bg-primary/20 text-accent border-primary/30',
    disqualified: 'bg-red-500/15 text-red-600 border-red-500/30',
};

export default function StudentQuizzesPage() {
    const router = useRouter();

    const [quizzes, setQuizzes] = useState([]);
    const [attempts, setAttempts] = useState([]);
    const [attemptMap, setAttemptMap] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Access-code modal state
    const [selectedQuiz, setSelectedQuiz] = useState(null);
    const [accessCode, setAccessCode] = useState('');
    const [starting, setStarting] = useState(false);
    const [startError, setStartError] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [quizzesRes, attemptsRes] = await Promise.all([
                    api.get('/quizzes'),
                    api.get('/attempts/my'),
                ]);

                const fetchedAttempts = attemptsRes.data.attempts || [];
                setQuizzes(quizzesRes.data.quizzes || []);
                setAttempts(fetchedAttempts);

                const map = {};
                fetchedAttempts.forEach((attempt) => {
                    const quizId = attempt.quiz?._id || attempt.quiz;
                    if (quizId) {
                        map[quizId] = attempt;
                    }
                });
                setAttemptMap(map);
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to load assigned quizzes.');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const openModal = (quiz) => {
        setSelectedQuiz(quiz);
        setAccessCode('');
        setStartError('');
    };

    const closeModal = () => {
        if (starting) return;
        setSelectedQuiz(null);
        setAccessCode('');
        setStartError('');
    };

    const handleStartQuiz = async (e) => {
        e.preventDefault();
        if (!selectedQuiz) return;

        setStarting(true);
        setStartError('');

        const normalizedCode = accessCode.trim().toUpperCase();
        const existingAttempt = attemptMap[selectedQuiz._id];

        try {
            // If resuming an already in-progress attempt, skip instructions and jump right back in
            if (existingAttempt?.status === 'in_progress') {
                const res = await api.post('/attempts/start', {
                    quizId: selectedQuiz._id,
                    accessCode: normalizedCode,
                });

                if (typeof window !== 'undefined') {
                    sessionStorage.setItem(
                        `quizer_attempt_${selectedQuiz._id}`,
                        JSON.stringify({
                            attempt: res.data.attempt,
                            quiz: res.data.quiz,
                        })
                    );
                }

                router.push(`/student/quizzes/${selectedQuiz._id}/attempt`);
                return;
            }

            // New attempt: verify access code WITHOUT starting the timer yet, then show Instructions page
            const res = await api.post(`/quizzes/${selectedQuiz._id}/verify-code`, {
                accessCode: normalizedCode,
            });

            if (typeof window !== 'undefined') {
                sessionStorage.removeItem(`quizer_attempt_${selectedQuiz._id}`);
                sessionStorage.setItem(
                    `quizer_pending_${selectedQuiz._id}`,
                    JSON.stringify({
                        accessCode: normalizedCode,
                        quiz: res.data.quiz,
                    })
                );
            }

            router.push(`/student/quizzes/${selectedQuiz._id}/attempt`);
        } catch (err) {
            setStartError(err.response?.data?.message || 'Could not verify access code.');
        } finally {
            setStarting(false);
        }
    };

    const formatDeadline = (isoDate) => {
        if (!isoDate) return '—';
        return new Date(isoDate).toLocaleString(undefined, {
            dateStyle: 'medium',
            timeStyle: 'short',
        });
    };

    const activeQuizzes = quizzes.filter((quiz) => {
        const attempt = attemptMap[quiz._id];
        return !attempt || attempt.status === 'in_progress';
    });

    const pastAttempts = attempts.filter(
        (attempt) => attempt.status === 'submitted' || attempt.status === 'disqualified'
    );

    return (
        <ProtectedRoute allowedRoles={STUDENT_ROLES}>
            <main className="relative min-h-screen text-fg">
                <InteractiveBackground />
                <Navbar />

                <section className="relative z-10 max-w-6xl mx-auto px-6 py-10 space-y-10">
                    <div>
                        <Link
                            href="/student"
                            className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline mb-6"
                        >
                            <ArrowLeft size={16} />
                            Back to Dashboard
                        </Link>

                        <motion.div
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4 }}
                            className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl shadow-xl p-6 sm:p-8"
                        >
                            <p className="text-xs font-semibold tracking-wider text-accent uppercase mb-2">
                                Assessments
                            </p>
                            <h1 className="text-3xl font-bold tracking-tight">My Quizzes</h1>
                            <p className="text-fg-muted text-sm mt-2">
                                Start new quizzes from your joined groups or review quizzes you have already attempted.
                            </p>
                        </motion.div>
                    </div>

                    {error && (
                        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    {loading ? (
                        <div className="space-y-8">
                            <CardGridSkeleton count={3} />
                            <ListSkeleton count={2} />
                        </div>
                    ) : (
                        <>
                            {/* Section 1: New / Active Quizzes from joined groups */}
                            <div className="space-y-4">
                                <h2 className="text-xl font-bold flex items-center gap-2">
                                    <ClipboardList size={20} className="text-accent" />
                                    Available &amp; Upcoming Quizzes ({activeQuizzes.length})
                                </h2>

                                {activeQuizzes.length === 0 ? (
                                    <div className="bg-surface/80 backdrop-blur-md border border-border rounded-2xl p-10 text-center">
                                        <ClipboardList size={34} className="mx-auto text-accent mb-3" />
                                        <h3 className="text-base font-semibold">No new quizzes right now</h3>
                                        <p className="text-sm text-fg-muted mt-1 mb-4">
                                            New published quizzes from your joined groups will appear here.
                                        </p>
                                        <Link
                                            href="/student/groups"
                                            className="inline-flex items-center gap-2 rounded-lg bg-primary text-[#2b1d12] font-semibold py-2 px-4 text-sm hover:opacity-90 transition"
                                        >
                                            View My Groups
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {activeQuizzes.map((quiz, index) => {
                                            const attempt = attemptMap[quiz._id];
                                            const isPastDeadline = new Date(quiz.deadline) < new Date();
                                            const isResuming = attempt?.status === 'in_progress';

                                            return (
                                                <motion.div
                                                    key={quiz._id}
                                                    initial={{ opacity: 0, y: 18 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ duration: 0.35, delay: index * 0.05 }}
                                                    className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl p-6 shadow-lg flex flex-col justify-between hover:-translate-y-1 transition-transform"
                                                >
                                                    <div>
                                                        <div className="flex items-start justify-between gap-2 mb-3">
                                                            <h3 className="text-lg font-bold leading-snug line-clamp-2">
                                                                {quiz.title}
                                                            </h3>
                                                            <span
                                                                className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                                                    isResuming
                                                                        ? 'bg-primary/25 text-accent border-primary/40'
                                                                        : isPastDeadline
                                                                          ? 'bg-border/60 text-fg-muted border-border'
                                                                          : 'bg-primary/20 text-accent border-primary/30'
                                                                }`}
                                                            >
                                                                {isResuming
                                                                    ? 'In Progress'
                                                                    : isPastDeadline
                                                                      ? 'Ended'
                                                                      : 'New'}
                                                            </span>
                                                        </div>

                                                        {quiz.description && (
                                                            <p className="text-xs text-fg-muted mb-4 line-clamp-2">
                                                                {quiz.description}
                                                            </p>
                                                        )}

                                                        <div className="space-y-1.5 text-xs text-fg-muted mb-6">
                                                            <p className="flex items-center gap-2">
                                                                <Users size={13} className="text-accent shrink-0" />
                                                                <span>
                                                                    {quiz.group?.name || 'Group'} ·{' '}
                                                                    {quiz.createdBy?.name || 'Instructor'}
                                                                </span>
                                                            </p>
                                                            <p className="flex items-center gap-2">
                                                                <Clock size={13} className="text-accent shrink-0" />
                                                                {quiz.durationMinutes} min timer
                                                            </p>
                                                            <p className="flex items-center gap-2">
                                                                <ShieldAlert size={13} className="text-accent shrink-0" />
                                                                Max {quiz.maxTabSwitches} tab switches
                                                            </p>
                                                            <p
                                                                className={`flex items-center gap-2 ${
                                                                    isPastDeadline ? 'text-red-600 font-medium' : ''
                                                                }`}
                                                            >
                                                                <Calendar size={13} className="text-accent shrink-0" />
                                                                Due {formatDeadline(quiz.deadline)}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    {!isPastDeadline || isResuming ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => openModal(quiz)}
                                                            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary text-[#2b1d12] py-2.5 text-sm font-semibold hover:opacity-90 transition cursor-pointer"
                                                        >
                                                            <Play size={15} />
                                                            {isResuming ? 'Resume Quiz' : 'Start Quiz'}
                                                        </button>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            disabled
                                                            className="w-full rounded-lg border border-border bg-bg/40 py-2.5 text-sm font-semibold text-fg-muted cursor-not-allowed"
                                                        >
                                                            Deadline Passed
                                                        </button>
                                                    )}
                                                </motion.div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {/* Section 2: Previously Attempted Quizzes */}
                            <div className="space-y-4">
                                <div className="flex items-center justify-between gap-4">
                                    <h2 className="text-xl font-bold flex items-center gap-2">
                                        <FileCheck size={20} className="text-accent" />
                                        Previously Attempted ({pastAttempts.length})
                                    </h2>
                                    {pastAttempts.length > 0 && (
                                        <Link
                                            href="/student/attempts"
                                            className="text-xs font-semibold text-accent hover:underline"
                                        >
                                            View full history
                                        </Link>
                                    )}
                                </div>

                                {pastAttempts.length === 0 ? (
                                    <div className="bg-surface/80 backdrop-blur-md border border-border rounded-2xl p-8 text-center text-sm text-fg-muted">
                                        Quizzes you submit or complete will appear here.
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {pastAttempts.map((attempt) => {
                                            const resultsHidden =
                                                attempt.quiz?.showResults === false ||
                                                attempt.score === undefined;

                                            return (
                                                <div
                                                    key={attempt._id}
                                                    className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl p-5 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                                                >
                                                    <div className="space-y-1">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <h3 className="font-bold text-base">
                                                                {attempt.quiz?.title || 'Quiz'}
                                                            </h3>
                                                            <span
                                                                className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
                                                                    ATTEMPT_STATUS_STYLES[attempt.status] || ''
                                                                }`}
                                                            >
                                                                {attempt.status.replace('_', ' ')}
                                                            </span>
                                                        </div>
                                                        <p className="text-xs text-fg-muted flex flex-wrap gap-x-4 gap-y-1">
                                                            <span className="inline-flex items-center gap-1">
                                                                <CheckCircle2 size={12} className="text-accent" />
                                                                {attempt.submittedAt
                                                                    ? `Submitted ${formatDeadline(attempt.submittedAt)}`
                                                                    : `Started ${formatDeadline(attempt.startedAt)}`}
                                                            </span>
                                                            <span>
                                                                Tab switches: {attempt.tabSwitchCount || 0}
                                                            </span>
                                                        </p>
                                                    </div>

                                                    <div className="shrink-0 sm:text-right">
                                                        {resultsHidden ? (
                                                            <span className="text-xs font-medium text-fg-muted italic">
                                                                Score hidden by instructor
                                                            </span>
                                                        ) : (
                                                            <p className="text-xl font-extrabold text-accent">
                                                                {attempt.score}{' '}
                                                                <span className="text-sm font-semibold text-fg-muted">
                                                                    / {attempt.totalMarks}
                                                                </span>
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </section>

                {/* Access Code Modal */}
                <AnimatePresence>
                    {selectedQuiz && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm px-4"
                            onClick={closeModal}
                        >
                            <motion.div
                                initial={{ opacity: 0, scale: 0.94, y: 12 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.94, y: 12 }}
                                transition={{ duration: 0.2 }}
                                onClick={(e) => e.stopPropagation()}
                                className="w-full max-w-md bg-surface border border-border rounded-2xl shadow-2xl p-6 sm:p-7"
                            >
                                <div className="flex items-start justify-between gap-4 mb-4">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                                            Enter Access Code
                                        </p>
                                        <h2 className="text-xl font-bold mt-1">{selectedQuiz.title}</h2>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        aria-label="Close modal"
                                        className="p-1.5 rounded-lg text-fg-muted hover:text-fg hover:bg-bg transition cursor-pointer"
                                    >
                                        <X size={18} />
                                    </button>
                                </div>

                                <p className="text-xs text-fg-muted mb-5 leading-relaxed">
                                    You have <strong>{selectedQuiz.durationMinutes} minutes</strong> once started. The timer runs on the server and cannot be paused.
                                </p>

                                <form onSubmit={handleStartQuiz} className="space-y-4">
                                    <div>
                                        <label htmlFor="quiz-access-code" className="block text-sm font-medium mb-1.5">
                                            Quiz Access Code
                                        </label>
                                        <div className="relative">
                                            <KeyRound
                                                size={16}
                                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-accent"
                                            />
                                            <input
                                                id="quiz-access-code"
                                                type="text"
                                                autoFocus
                                                placeholder="Enter 8-character code"
                                                value={accessCode}
                                                onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                                                required
                                                className="w-full rounded-lg border border-border bg-bg pl-10 pr-4 py-2.5 font-mono uppercase tracking-widest text-fg placeholder:font-sans placeholder:tracking-normal placeholder:text-fg-muted outline-none focus:ring-2 focus:ring-primary/50 transition"
                                            />
                                        </div>
                                    </div>

                                    {startError && (
                                        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-600">
                                            {startError}
                                        </div>
                                    )}

                                    <div className="flex gap-3 pt-1">
                                        <button
                                            type="button"
                                            onClick={closeModal}
                                            className="flex-1 rounded-lg border border-border py-2.5 text-sm font-semibold text-fg hover:bg-bg transition cursor-pointer"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={starting}
                                            className="flex-1 rounded-lg bg-primary text-[#2b1d12] py-2.5 text-sm font-semibold hover:opacity-90 transition disabled:opacity-60 cursor-pointer"
                                        >
                                            {starting ? 'Starting...' : 'Begin Quiz'}
                                        </button>
                                    </div>
                                </form>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>
        </ProtectedRoute>
    );
}
