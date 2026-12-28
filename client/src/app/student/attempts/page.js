'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, FileCheck, Clock, ShieldAlert } from 'lucide-react';

import api from '@/lib/api';
import ProtectedRoute from '@/components/ProtectedRoute';
import InteractiveBackground from '@/components/InteractiveBackground';
import Navbar from '@/components/Navbar';
import { ListSkeleton } from '@/components/Skeleton';

const STUDENT_ROLES = ['student'];

const STATUS_STYLES = {
    submitted: 'bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30',
    in_progress: 'bg-primary/20 text-accent border-primary/30',
    disqualified: 'bg-red-500/15 text-red-600 border-red-500/30',
};

export default function StudentAttemptsPage() {
    const [attempts, setAttempts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchAttempts = async () => {
            try {
                const res = await api.get('/attempts/my');
                setAttempts(res.data.attempts || []);
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to load attempts.');
            } finally {
                setLoading(false);
            }
        };

        fetchAttempts();
    }, []);

    const formatDate = (isoDate) => {
        if (!isoDate) return '—';
        return new Date(isoDate).toLocaleString(undefined, {
            dateStyle: 'medium',
            timeStyle: 'short',
        });
    };

    return (
        <ProtectedRoute allowedRoles={STUDENT_ROLES}>
            <main className="relative min-h-screen text-fg">
                <InteractiveBackground />
                <Navbar />

                <section className="relative z-10 max-w-5xl mx-auto px-6 py-10">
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
                        className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl shadow-xl p-6 sm:p-8 mb-8"
                    >
                        <p className="text-xs font-semibold tracking-wider text-accent uppercase mb-2">
                            History
                        </p>
                        <h1 className="text-3xl font-bold tracking-tight">My Attempts</h1>
                        <p className="text-fg-muted text-sm mt-2">
                            Track Your Completed, In-Progress, And Past Assessments. Scores Appear When Released By Your Instructor.
                        </p>
                    </motion.div>

                    {error && (
                        <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    {loading ? (
                        <ListSkeleton count={3} />
                    ) : attempts.length === 0 ? (
                        <div className="bg-surface/80 backdrop-blur-md border border-border rounded-2xl p-12 text-center">
                            <FileCheck size={38} className="mx-auto text-accent mb-3" />
                            <h2 className="text-lg font-semibold">No Attempts Yet</h2>
                            <p className="text-sm text-fg-muted mt-1 mb-5">
                                Head Over To Assigned Quizzes To Attempt Your First Test!
                            </p>
                            <Link
                                href="/student/quizzes"
                                className="inline-flex items-center gap-2 rounded-lg bg-primary text-[#2b1d12] font-semibold py-2.5 px-5 hover:opacity-90 transition"
                            >
                                View Assigned Quizzes
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {attempts.map((attempt, index) => {
                                const resultsHidden =
                                    attempt.quiz?.showResults === false || attempt.score === undefined;

                                return (
                                    <motion.div
                                        key={attempt._id}
                                        initial={{ opacity: 0, y: 14 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.3, delay: index * 0.05 }}
                                        className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl shadow-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                                    >
                                        <div className="space-y-1.5">
                                            <div className="flex flex-wrap items-center gap-2.5">
                                                <h2 className="text-lg font-bold">
                                                    {attempt.quiz?.title || 'Quiz'}
                                                </h2>
                                                <span
                                                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
                                                        STATUS_STYLES[attempt.status] || ''
                                                    }`}
                                                >
                                                    {attempt.status.replace('_', ' ')}
                                                </span>
                                            </div>

                                            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-fg-muted">
                                                <span className="inline-flex items-center gap-1">
                                                    <Clock size={12} className="text-accent" />
                                                    Started {formatDate(attempt.startedAt)}
                                                </span>
                                                {attempt.submittedAt && (
                                                    <span>
                                                        Submitted {formatDate(attempt.submittedAt)}
                                                    </span>
                                                )}
                                                <span className="inline-flex items-center gap-1">
                                                    <ShieldAlert size={12} className="text-accent" />
                                                    Tab switches: {attempt.tabSwitchCount || 0}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="shrink-0 sm:text-right">
                                            {attempt.status === 'in_progress' ? (
                                                <Link
                                                    href={`/student/quizzes/${attempt.quiz?._id}/attempt`}
                                                    className="inline-flex items-center justify-center rounded-lg bg-primary text-[#2b1d12] px-4 py-2 text-sm font-semibold hover:opacity-90 transition"
                                                >
                                                    Resume Quiz
                                                </Link>
                                            ) : resultsHidden ? (
                                                <span className="text-xs font-medium text-fg-muted italic">
                                                    Score hidden by instructor
                                                </span>
                                            ) : (
                                                <div>
                                                    <p className="text-[11px] uppercase tracking-wider text-fg-muted font-medium">
                                                        Score
                                                    </p>
                                                    <p className="text-2xl font-extrabold text-accent">
                                                        {attempt.score}{' '}
                                                        <span className="text-sm font-semibold text-fg-muted">
                                                            / {attempt.totalMarks}
                                                        </span>
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    )}
                </section>
            </main>
        </ProtectedRoute>
    );
}
