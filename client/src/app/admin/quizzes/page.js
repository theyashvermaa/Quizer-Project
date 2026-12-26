'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
    ArrowLeft,
    Plus,
    Copy,
    Check,
    Clock,
    Calendar,
    Users,
    Trash2,
    Eye,
    EyeOff,
    ArrowRight,
    ClipboardList,
} from 'lucide-react';

import api from '@/lib/api';
import ProtectedRoute from '@/components/ProtectedRoute';
import InteractiveBackground from '@/components/InteractiveBackground';
import Navbar from '@/components/Navbar';

const ADMIN_ROLES = ['admin'];

export default function AdminQuizzesPage() {
    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [copiedId, setCopiedId] = useState(null);
    const [busyId, setBusyId] = useState(null);

    useEffect(() => {
        const fetchQuizzes = async () => {
            try {
                const res = await api.get('/quizzes');
                setQuizzes(res.data.quizzes || []);
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to load quizzes.');
            } finally {
                setLoading(false);
            }
        };

        fetchQuizzes();
    }, []);

    const handleCopyCode = async (quiz) => {
        try {
            await navigator.clipboard.writeText(quiz.accessCode);
            setCopiedId(quiz._id);
            setTimeout(() => setCopiedId(null), 1500);
        } catch {
            setError('Could not copy access code.');
        }
    };

    const handleTogglePublish = async (quiz) => {
        setBusyId(quiz._id);
        setError('');

        try {
            const res = await api.patch(`/quizzes/${quiz._id}`, {
                isPublished: !quiz.isPublished,
            });
            setQuizzes((prev) =>
                prev.map((q) =>
                    q._id === quiz._id ? { ...q, isPublished: res.data.quiz.isPublished } : q
                )
            );
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update publish status.');
        } finally {
            setBusyId(null);
        }
    };

    const handleDeleteQuiz = async (quiz) => {
        const confirmed = window.confirm(`Delete "${quiz.title}" permanently?`);
        if (!confirmed) return;

        setBusyId(quiz._id);
        setError('');

        try {
            await api.delete(`/quizzes/${quiz._id}`);
            setQuizzes((prev) => prev.filter((q) => q._id !== quiz._id));
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete quiz.');
        } finally {
            setBusyId(null);
        }
    };

    const formatDeadline = (isoDate) => {
        if (!isoDate) return '—';
        return new Date(isoDate).toLocaleString(undefined, {
            dateStyle: 'medium',
            timeStyle: 'short',
        });
    };

    return (
        <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <main className="relative min-h-screen text-fg">
                <InteractiveBackground />
                <Navbar />

                <section className="relative z-10 max-w-7xl mx-auto px-6 py-10">
                    <Link
                        href="/admin"
                        className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline mb-6"
                    >
                        <ArrowLeft size={16} />
                        Back to Dashboard
                    </Link>

                    <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                        className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl shadow-xl p-6 sm:p-8 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                        <div>
                            <p className="text-xs font-semibold tracking-wider text-accent uppercase mb-2">
                                Quiz Management
                            </p>
                            <h1 className="text-3xl font-bold tracking-tight">Your Quizzes</h1>
                            <p className="text-fg-muted text-sm mt-2">
                                Build MCQ assessments, publish them to groups, and share their unique access codes.
                            </p>
                        </div>

                        <Link
                            href="/admin/quizzes/new"
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-[#2b1d12] font-semibold py-3 px-5 hover:opacity-90 transition shrink-0 shadow-md"
                        >
                            <Plus size={18} />
                            Create Quiz
                        </Link>
                    </motion.div>

                    {error && (
                        <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    {loading ? (
                        <div className="text-center py-16 text-fg-muted">
                            <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4" />
                            Loading your quizzes...
                        </div>
                    ) : quizzes.length === 0 ? (
                        <div className="bg-surface/80 backdrop-blur-md border border-border rounded-2xl p-12 text-center">
                            <ClipboardList size={38} className="mx-auto text-accent mb-3" />
                            <h2 className="text-lg font-semibold">No quizzes created yet</h2>
                            <p className="text-sm text-fg-muted mt-1 mb-6">
                                Create your first quiz with custom timer, deadline, and unique access code.
                            </p>
                            <Link
                                href="/admin/quizzes/new"
                                className="inline-flex items-center gap-2 rounded-lg bg-primary text-[#2b1d12] font-semibold py-2.5 px-5 hover:opacity-90 transition"
                            >
                                <Plus size={18} />
                                Create First Quiz
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {quizzes.map((quiz, index) => {
                                const isBusy = busyId === quiz._id;
                                const isPastDeadline = new Date(quiz.deadline) < new Date();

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
                                                <h2 className="text-lg font-bold leading-snug line-clamp-2">
                                                    {quiz.title}
                                                </h2>
                                                <span
                                                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                        quiz.isPublished
                                                            ? 'bg-green-500/15 text-green-700 dark:text-green-400 border border-green-500/30'
                                                            : 'bg-primary/20 text-accent border border-primary/30'
                                                    }`}
                                                >
                                                    {quiz.isPublished ? 'Published' : 'Draft'}
                                                </span>
                                            </div>

                                            <div className="space-y-1.5 text-xs text-fg-muted mb-4">
                                                <p className="flex items-center gap-2">
                                                    <Users size={13} className="text-accent shrink-0" />
                                                    <span className="truncate">
                                                        {quiz.group?.name || 'Unassigned group'}
                                                    </span>
                                                </p>
                                                <p className="flex items-center gap-2">
                                                    <Clock size={13} className="text-accent shrink-0" />
                                                    {quiz.durationMinutes} min · {quiz.questions?.length || 0} questions
                                                </p>
                                                <p
                                                    className={`flex items-center gap-2 ${
                                                        isPastDeadline ? 'text-red-600 font-medium' : ''
                                                    }`}
                                                >
                                                    <Calendar size={13} className="text-accent shrink-0" />
                                                    {formatDeadline(quiz.deadline)}
                                                    {isPastDeadline ? ' (Ended)' : ''}
                                                </p>
                                            </div>

                                            <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-bg px-3 py-2 mb-5">
                                                <div>
                                                    <p className="text-[10px] uppercase tracking-wider text-fg-muted font-medium">
                                                        Access Code
                                                    </p>
                                                    <p className="font-mono font-bold text-sm tracking-widest text-accent">
                                                        {quiz.accessCode}
                                                    </p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => handleCopyCode(quiz)}
                                                    aria-label={`Copy access code for ${quiz.title}`}
                                                    className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs font-semibold text-fg hover:bg-primary/20 transition cursor-pointer"
                                                >
                                                    {copiedId === quiz._id ? (
                                                        <>
                                                            <Check size={13} className="text-green-600" />
                                                            Copied
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Copy size={13} />
                                                            Copy
                                                        </>
                                                    )}
                                                </button>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Link
                                                href={`/admin/quizzes/${quiz._id}`}
                                                className="inline-flex items-center justify-center gap-2 w-full rounded-lg bg-primary text-[#2b1d12] py-2 text-sm font-semibold hover:opacity-90 transition"
                                            >
                                                Manage & Submissions
                                                <ArrowRight size={15} />
                                            </Link>

                                            <div className="grid grid-cols-2 gap-2">
                                                <button
                                                    type="button"
                                                    disabled={isBusy}
                                                    onClick={() => handleTogglePublish(quiz)}
                                                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-border bg-bg/60 py-1.5 text-xs font-semibold text-fg hover:bg-bg transition disabled:opacity-50 cursor-pointer"
                                                >
                                                    {quiz.isPublished ? (
                                                        <>
                                                            <EyeOff size={13} />
                                                            Unpublish
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Eye size={13} />
                                                            Publish
                                                        </>
                                                    )}
                                                </button>

                                                <button
                                                    type="button"
                                                    disabled={isBusy}
                                                    onClick={() => handleDeleteQuiz(quiz)}
                                                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-500/20 transition disabled:opacity-50 cursor-pointer"
                                                >
                                                    <Trash2 size={13} />
                                                    Delete
                                                </button>
                                            </div>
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
