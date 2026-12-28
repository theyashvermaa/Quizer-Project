'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
    ArrowLeft,
    Copy,
    Check,
    Clock,
    Calendar,
    Users,
    Eye,
    EyeOff,
    Trash2,
    CheckCircle2,
    ShieldAlert,
    FileCheck,
    BarChart3,
    Video,
} from 'lucide-react';

import api from '@/lib/api';
import ProtectedRoute from '@/components/ProtectedRoute';
import InteractiveBackground from '@/components/InteractiveBackground';
import Navbar from '@/components/Navbar';
import { DetailSkeleton, PageSkeleton } from '@/components/Skeleton';

const ADMIN_ROLES = ['admin'];

const STATUS_STYLES = {
    submitted: 'bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30',
    in_progress: 'bg-primary/20 text-accent border-primary/30',
    disqualified: 'bg-red-500/15 text-red-600 border-red-500/30',
};

function AdminQuizDetailContent() {
    const { id } = useParams();
    const router = useRouter();

    const [quiz, setQuiz] = useState(null);
    const [attempts, setAttempts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [copied, setCopied] = useState(false);
    const [busy, setBusy] = useState(false);

    // Lazy-loaded Questions & Answer Key state
    const [questions, setQuestions] = useState(null);
    const [questionsOpen, setQuestionsOpen] = useState(false);
    const [loadingQuestions, setLoadingQuestions] = useState(false);

    // On-demand Analytics state (MongoDB Aggregation Pipeline)
    const [analytics, setAnalytics] = useState(null);
    const [analyticsOpen, setAnalyticsOpen] = useState(false);
    const [loadingAnalytics, setLoadingAnalytics] = useState(false);

    useEffect(() => {
        if (!id) return;

        const fetchData = async () => {
            try {
                const [quizRes, attemptsRes] = await Promise.all([
                    api.get(`/quizzes/${id}`),
                    api.get(`/attempts/quiz/${id}`),
                ]);
                setQuiz(quizRes.data.quiz);
                setAttempts(attemptsRes.data.attempts || []);
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to load quiz details.');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    const handleCopyCode = async () => {
        if (!quiz?.accessCode) return;
        try {
            await navigator.clipboard.writeText(quiz.accessCode);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch {
            setError('Could not copy access code.');
        }
    };

    const handleToggleField = async (field) => {
        if (!quiz) return;
        setBusy(true);
        setError('');

        try {
            const res = await api.patch(`/quizzes/${quiz._id}`, {
                [field]: !quiz[field],
            });
            setQuiz((prev) => ({
                ...prev,
                [field]: res.data.quiz[field],
            }));
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update quiz.');
        } finally {
            setBusy(false);
        }
    };

    const handleDeleteQuiz = async () => {
        if (!quiz) return;
        const confirmed = window.confirm(`Delete "${quiz.title}" permanently?`);
        if (!confirmed) return;

        setBusy(true);
        setError('');

        try {
            await api.delete(`/quizzes/${quiz._id}`);
            router.push('/admin/quizzes');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete quiz.');
            setBusy(false);
        }
    };

    const handleToggleQuestions = async () => {
        if (questionsOpen) {
            setQuestionsOpen(false);
            return;
        }

        // Already fetched once — just reopen without hitting the network again
        if (questions !== null) {
            setQuestionsOpen(true);
            return;
        }

        setLoadingQuestions(true);
        setError('');

        try {
            const res = await api.get(`/quizzes/${id}?includeQuestions=true`);
            setQuestions(res.data.quiz?.questions || []);
            setQuestionsOpen(true);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load questions.');
        } finally {
            setLoadingQuestions(false);
        }
    };

    const handleToggleAnalytics = async () => {
        if (analyticsOpen) {
            setAnalyticsOpen(false);
            return;
        }

        setLoadingAnalytics(true);
        setError('');

        try {
            const res = await api.get(`/quizzes/${id}/analytics`);
            setAnalytics(res.data.analytics);
            setAnalyticsOpen(true);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load analytics.');
        } finally {
            setLoadingAnalytics(false);
        }
    };

    const formatDate = (isoDate) => {
        if (!isoDate) return '—';
        return new Date(isoDate).toLocaleString(undefined, {
            dateStyle: 'medium',
            timeStyle: 'short',
        });
    };

    const submittedAttempts = attempts.filter((a) => a.status === 'submitted');
    const disqualifiedCount = attempts.filter((a) => a.status === 'disqualified').length;
    const avgScore =
        submittedAttempts.length > 0
            ? (
                submittedAttempts.reduce((sum, a) => sum + (a.score || 0), 0) /
                submittedAttempts.length
            ).toFixed(1)
            : '—';

    return (
        <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <main className="relative min-h-screen text-fg">
                <InteractiveBackground />
                <Navbar />

                <section className="relative z-10 max-w-6xl mx-auto px-6 py-10 space-y-8">
                    <Link
                        href="/admin/quizzes"
                        className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline"
                    >
                        <ArrowLeft size={16} />
                        Back to Quizzes
                    </Link>

                    {loading ? (
                        <DetailSkeleton />
                    ) : !quiz ? (
                        <div className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl p-10 text-center">
                            <p className="text-red-600 font-medium">{error || 'Quiz not found.'}</p>
                        </div>
                    ) : (
                        <>
                            {error && (
                                <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600">
                                    {error}
                                </div>
                            )}

                            {/* Quiz Header & Controls */}
                            <motion.div
                                initial={{ opacity: 0, y: 18 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.4 }}
                                className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl shadow-xl p-6 sm:p-8"
                            >
                                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                                    <div className="space-y-3">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span
                                                className={`rounded-full px-3 py-0.5 text-xs font-semibold border ${quiz.isPublished
                                                        ? 'bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30'
                                                        : 'bg-primary/20 text-accent border-primary/30'
                                                    }`}
                                            >
                                                {quiz.isPublished ? 'Published' : 'Draft'}
                                            </span>
                                            <span className="rounded-full px-3 py-0.5 text-xs font-semibold border border-border bg-bg text-fg-muted">
                                                Results: {quiz.showResults ? 'Visible' : 'Hidden'}
                                            </span>
                                        </div>

                                        <h1 className="text-3xl font-bold tracking-tight">{quiz.title}</h1>
                                        {quiz.description && (
                                            <p className="text-sm text-fg-muted max-w-2xl">{quiz.description}</p>
                                        )}

                                        <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-fg-muted pt-1">
                                            <span className="inline-flex items-center gap-1.5">
                                                <Users size={14} className="text-accent" />
                                                {quiz.group?.name || 'Group'}
                                            </span>
                                            <span className="inline-flex items-center gap-1.5">
                                                <Clock size={14} className="text-accent" />
                                                {quiz.durationMinutes} min
                                            </span>
                                            <span className="inline-flex items-center gap-1.5">
                                                <Calendar size={14} className="text-accent" />
                                                Due {formatDate(quiz.deadline)}
                                            </span>
                                            <span className="inline-flex items-center gap-1.5">
                                                <ShieldAlert size={14} className="text-accent" />
                                                Max {quiz.maxTabSwitches} tab switches
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 rounded-xl border border-border bg-bg px-4 py-3 shrink-0 self-start">
                                        <div>
                                            <p className="text-[11px] uppercase tracking-wider text-fg-muted font-medium">
                                                Quiz Access Code
                                            </p>
                                            <p className="font-mono font-bold text-xl tracking-widest text-accent">
                                                {quiz.accessCode}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={handleCopyCode}
                                            className="inline-flex items-center gap-1.5 rounded-lg bg-primary text-[#2b1d12] px-3 py-2 text-xs font-semibold hover:opacity-90 transition cursor-pointer"
                                        >
                                            {copied ? (
                                                <>
                                                    <Check size={14} />
                                                    Copied
                                                </>
                                            ) : (
                                                <>
                                                    <Copy size={14} />
                                                    Copy
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-3 mt-6 pt-5 border-t border-border">
                                    <Link
                                        href={`/admin/quizzes/${quiz._id}/proctor`}
                                        className="inline-flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-500/20 transition"
                                    >
                                        <Video size={16} />
                                        Live Proctoring
                                    </Link>

                                    <button
                                        type="button"
                                        disabled={busy}
                                        onClick={() => handleToggleField('isPublished')}
                                        className="inline-flex items-center gap-2 rounded-lg bg-primary text-[#2b1d12] px-4 py-2 text-sm font-semibold hover:opacity-90 transition disabled:opacity-50 cursor-pointer"
                                    >
                                        {quiz.isPublished ? <EyeOff size={16} /> : <Eye size={16} />}
                                        {quiz.isPublished ? 'Unpublish Quiz' : 'Publish Quiz'}
                                    </button>

                                    <button
                                        type="button"
                                        disabled={busy}
                                        onClick={() => handleToggleField('showResults')}
                                        className="inline-flex items-center gap-2 rounded-lg border border-border bg-bg/70 px-4 py-2 text-sm font-semibold text-fg hover:bg-bg transition disabled:opacity-50 cursor-pointer"
                                    >
                                        {quiz.showResults ? 'Hide Results from Students' : 'Show Results to Students'}
                                    </button>

                                    <button
                                        type="button"
                                        disabled={busy}
                                        onClick={handleDeleteQuiz}
                                        className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-500/20 transition disabled:opacity-50 cursor-pointer ml-auto"
                                    >
                                        <Trash2 size={16} />
                                        Delete Quiz
                                    </button>
                                </div>
                            </motion.div>

                            {/* Quick Stats */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl p-5 shadow-md">
                                    <p className="text-xs font-medium text-fg-muted uppercase tracking-wider">
                                        Submitted
                                    </p>
                                    <p className="text-3xl font-bold mt-1">{submittedAttempts.length}</p>
                                </div>
                                <div className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl p-5 shadow-md">
                                    <p className="text-xs font-medium text-fg-muted uppercase tracking-wider">
                                        Average Score
                                    </p>
                                    <p className="text-3xl font-bold mt-1">{avgScore}</p>
                                    <p className="text-[11px] text-fg-muted mt-1">
                                        Excludes Disqualified Attempts
                                    </p>
                                </div>
                                <div className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl p-5 shadow-md">
                                    <p className="text-xs font-medium text-fg-muted uppercase tracking-wider">
                                        Disqualified
                                    </p>
                                    <p className="text-3xl font-bold mt-1 text-red-600">{disqualifiedCount}</p>
                                </div>
                            </div>

                            {/* Submissions Table */}
                            <div className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl shadow-xl overflow-hidden">
                                <div className="px-6 py-4 border-b border-border flex items-center gap-2">
                                    <FileCheck size={18} className="text-accent" />
                                    <h2 className="text-lg font-bold">
                                        Submissions ({attempts.length})
                                    </h2>
                                </div>

                                {attempts.length === 0 ? (
                                    <div className="p-10 text-center text-sm text-fg-muted">
                                        No students have attempted this quiz yet. Share the access code{' '}
                                        <span className="font-mono font-bold text-accent">{quiz.accessCode}</span>{' '}
                                        when you&apos;re ready!
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-sm text-left">
                                            <thead className="bg-bg/60 text-xs uppercase tracking-wider text-fg-muted border-b border-border">
                                                <tr>
                                                    <th className="px-6 py-3">Student</th>
                                                    <th className="px-6 py-3">Status</th>
                                                    <th className="px-6 py-3">Score</th>
                                                    <th className="px-6 py-3">Tab Switches</th>
                                                    <th className="px-6 py-3">Submitted At</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-border">
                                                {attempts.map((attempt) => (
                                                    <tr key={attempt._id} className="hover:bg-bg/40 transition">
                                                        <td className="px-6 py-3.5">
                                                            <p className="font-semibold text-fg">
                                                                {attempt.student?.name || 'Student'}
                                                            </p>
                                                            <p className="text-xs text-fg-muted">
                                                                {attempt.student?.email}
                                                            </p>
                                                        </td>
                                                        <td className="px-6 py-3.5">
                                                            <span
                                                                className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_STYLES[attempt.status] || ''
                                                                    }`}
                                                            >
                                                                {attempt.status.replace('_', ' ')}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-3.5 font-semibold">
                                                            {attempt.status === 'in_progress' ? (
                                                                '—'
                                                            ) : (
                                                                <div>
                                                                    <span
                                                                        className={
                                                                            attempt.status === 'disqualified'
                                                                                ? 'text-red-600'
                                                                                : ''
                                                                        }
                                                                    >
                                                                        {attempt.score} / {attempt.totalMarks}
                                                                    </span>
                                                                    {attempt.status === 'disqualified' && (
                                                                        <p className="text-[10px] font-medium text-fg-muted mt-0.5">
                                                                            Excluded from average
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </td>
                                                        <td className="px-6 py-3.5">
                                                            {attempt.tabSwitchCount || 0} / {quiz.maxTabSwitches}
                                                        </td>
                                                        <td className="px-6 py-3.5 text-fg-muted">
                                                            {formatDate(attempt.submittedAt)}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>

                            {/* On-demand Performance Analytics Panel */}
                            <div className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl shadow-xl p-6 sm:p-8 space-y-6">
                                <div className="flex flex-wrap items-center justify-between gap-4">
                                    <div>
                                        <h2 className="text-lg font-bold flex items-center gap-2">
                                            <BarChart3 size={19} className="text-accent" />
                                            Performance Analytics
                                        </h2>
                                        <p className="text-xs text-fg-muted mt-0.5">
                                            Participation Rate, Score Distribution, And Per-Question Unanswered &amp; Accuracy Breakdown.
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        disabled={loadingAnalytics}
                                        onClick={handleToggleAnalytics}
                                        className="inline-flex items-center gap-2 rounded-lg bg-primary text-[#2b1d12] px-4 py-2 text-sm font-semibold hover:opacity-90 transition disabled:opacity-60 cursor-pointer"
                                    >
                                        <BarChart3 size={16} />
                                        {loadingAnalytics
                                            ? 'Calculating...'
                                            : analyticsOpen
                                              ? 'Hide Analytics'
                                              : 'Load Analytics'}
                                    </button>
                                </div>

                                {analyticsOpen && analytics && (
                                    <div className="space-y-6 pt-4 border-t border-border">
                                        {/* Participation & Completion Bars */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                            <div className="rounded-xl border border-border bg-bg/60 p-4 space-y-2">
                                                <div className="flex items-center justify-between text-xs font-semibold">
                                                    <span className="text-fg-muted uppercase tracking-wider">
                                                        Participation Rate
                                                    </span>
                                                    <span className="text-accent font-bold">
                                                        {analytics.participationRate}%
                                                    </span>
                                                </div>
                                                <div className="w-full h-2.5 rounded-full bg-border/60 overflow-hidden">
                                                    <div
                                                        className="h-full rounded-full bg-primary transition-all duration-500"
                                                        style={{ width: `${analytics.participationRate}%` }}
                                                    />
                                                </div>
                                                <p className="text-[11px] text-fg-muted">
                                                    {analytics.submitted + analytics.inProgress + analytics.disqualified} of{' '}
                                                    {analytics.totalGroupMembers} group members started ({analytics.notStarted} not started)
                                                </p>
                                            </div>

                                            <div className="rounded-xl border border-border bg-bg/60 p-4 space-y-2">
                                                <div className="flex items-center justify-between text-xs font-semibold">
                                                    <span className="text-fg-muted uppercase tracking-wider">
                                                        Completion Rate
                                                    </span>
                                                    <span className="text-green-700 dark:text-green-400 font-bold">
                                                        {analytics.completionRate}%
                                                    </span>
                                                </div>
                                                <div className="w-full h-2.5 rounded-full bg-border/60 overflow-hidden">
                                                    <div
                                                        className="h-full rounded-full bg-green-600 transition-all duration-500"
                                                        style={{ width: `${analytics.completionRate}%` }}
                                                    />
                                                </div>
                                                <p className="text-[11px] text-fg-muted">
                                                    {analytics.submitted} submitted · {analytics.inProgress} in progress ·{' '}
                                                    <span className="text-red-600 font-medium">
                                                        {analytics.disqualified} disqualified
                                                    </span>
                                                </p>
                                            </div>
                                        </div>

                                        {/* Score Bounds */}
                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                            <div className="rounded-xl border border-border bg-bg/60 p-4">
                                                <p className="text-[11px] uppercase tracking-wider text-fg-muted font-medium">
                                                    Average
                                                </p>
                                                <p className="text-2xl font-extrabold text-accent mt-1">
                                                    {analytics.averageScore ?? '—'}
                                                </p>
                                                <p className="text-[10px] text-fg-muted">Excl. disqualified</p>
                                            </div>
                                            <div className="rounded-xl border border-border bg-bg/60 p-4">
                                                <p className="text-[11px] uppercase tracking-wider text-fg-muted font-medium">
                                                    Highest
                                                </p>
                                                <p className="text-2xl font-extrabold text-green-700 dark:text-green-400 mt-1">
                                                    {analytics.highestScore ?? '—'}
                                                </p>
                                            </div>
                                            <div className="rounded-xl border border-border bg-bg/60 p-4">
                                                <p className="text-[11px] uppercase tracking-wider text-fg-muted font-medium">
                                                    Lowest
                                                </p>
                                                <p className="text-2xl font-extrabold text-fg mt-1">
                                                    {analytics.lowestScore ?? '—'}
                                                </p>
                                            </div>
                                            <div className="rounded-xl border border-border bg-bg/60 p-4">
                                                <p className="text-[11px] uppercase tracking-wider text-fg-muted font-medium">
                                                    Total Marks
                                                </p>
                                                <p className="text-2xl font-extrabold text-fg mt-1">
                                                    {analytics.totalMarks}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Per-Question Unanswered & Accuracy Table */}
                                        <div className="rounded-xl border border-border overflow-hidden">
                                            <div className="px-4 py-3 bg-bg/60 border-b border-border text-xs font-bold uppercase tracking-wider text-accent">
                                                Question Breakdown (based on {analytics.submitted} submitted)
                                            </div>
                                            <div className="overflow-x-auto">
                                                <table className="w-full text-sm text-left">
                                                    <thead className="bg-bg/40 text-xs uppercase tracking-wider text-fg-muted border-b border-border">
                                                        <tr>
                                                            <th className="px-4 py-2.5">Question</th>
                                                            <th className="px-4 py-2.5">Type</th>
                                                            <th className="px-4 py-2.5">Answered</th>
                                                            <th className="px-4 py-2.5">Unanswered</th>
                                                            <th className="px-4 py-2.5">Accuracy</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-border">
                                                        {analytics.questionStats.map((qs) => (
                                                            <tr key={qs.questionId} className="hover:bg-bg/30 transition">
                                                                <td className="px-4 py-3 max-w-md">
                                                                    <span className="font-bold text-accent mr-1.5">
                                                                        Q{qs.questionNumber}.
                                                                    </span>
                                                                    <span className="text-fg line-clamp-2 whitespace-pre-wrap break-words">
                                                                        {qs.text}
                                                                    </span>
                                                                </td>
                                                                <td className="px-4 py-3">
                                                                    <span className="rounded-full border border-border bg-bg px-2.5 py-0.5 text-[11px] font-semibold uppercase text-fg-muted">
                                                                        {qs.type}
                                                                    </span>
                                                                </td>
                                                                <td className="px-4 py-3 font-medium">
                                                                    {qs.answeredCount}
                                                                </td>
                                                                <td className="px-4 py-3 font-semibold">
                                                                    <span
                                                                        className={
                                                                            qs.unansweredCount > 0
                                                                                ? 'text-red-600'
                                                                                : 'text-fg-muted'
                                                                        }
                                                                    >
                                                                        {qs.unansweredCount}
                                                                    </span>
                                                                </td>
                                                                <td className="px-4 py-3 min-w-[140px]">
                                                                    <div className="flex items-center gap-2">
                                                                        <div className="flex-1 h-2 rounded-full bg-border/60 overflow-hidden">
                                                                            <div
                                                                                className="h-full rounded-full bg-primary"
                                                                                style={{
                                                                                    width: `${qs.accuracyPercent}%`,
                                                                                }}
                                                                            />
                                                                        </div>
                                                                        <span className="text-xs font-bold w-9 text-right">
                                                                            {qs.accuracyPercent}%
                                                                        </span>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Lazy-loaded Questions & Answer Key */}
                            <div className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl shadow-xl p-6 sm:p-8 space-y-5">
                                <div className="flex flex-wrap items-center justify-between gap-4">
                                    <div>
                                        <h2 className="text-lg font-bold">
                                            Questions &amp; Answer Key
                                            {questions !== null ? ` (${questions.length})` : ''}
                                        </h2>
                                        <p className="text-xs text-fg-muted mt-0.5">
                                            Loaded On Demand To Keep This Dashboard Fast.
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        disabled={loadingQuestions}
                                        onClick={handleToggleQuestions}
                                        className="inline-flex items-center gap-2 rounded-lg bg-primary text-[#2b1d12] px-4 py-2 text-sm font-semibold hover:opacity-90 transition disabled:opacity-60 cursor-pointer"
                                    >
                                        {questionsOpen ? <EyeOff size={16} /> : <Eye size={16} />}
                                        {loadingQuestions
                                            ? 'Loading...'
                                            : questionsOpen
                                                ? 'Hide Questions'
                                                : questions !== null
                                                    ? 'Show Questions'
                                                    : 'Load Questions & Answer Key'}
                                    </button>
                                </div>

                                {questionsOpen && questions && (
                                    questions.length === 0 ? (
                                        <p className="text-sm text-fg-muted text-center py-6">
                                            This quiz has no questions yet.
                                        </p>
                                    ) : (
                                        <div className="space-y-4 pt-2 border-t border-border">
                                            {questions.map((q, qIndex) => (
                                                <div
                                                    key={q._id || qIndex}
                                                    className="rounded-xl border border-border bg-bg/60 p-5 space-y-3"
                                                >
                                                    <div className="flex items-start justify-between gap-4">
                                                        <div className="font-semibold flex-1 min-w-0">
                                                            <span className="text-accent mr-2">Q{qIndex + 1}.</span>
                                                            <span className="whitespace-pre-wrap break-words leading-relaxed">
                                                                {q.text}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-2 shrink-0">
                                                            <span className="text-[11px] font-semibold uppercase rounded-full border border-border bg-surface px-2.5 py-0.5 text-fg-muted">
                                                                {q.type === 'numeric' ? 'Numeric' : 'MCQ'}
                                                            </span>
                                                            <span className="text-xs font-semibold rounded-full bg-primary/20 text-accent px-2.5 py-0.5">
                                                                {q.marks} {q.marks === 1 ? 'mark' : 'marks'}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {q.type === 'numeric' ? (
                                                        <div className="inline-flex items-center gap-2 rounded-lg border border-green-500/40 bg-green-500/10 text-green-700 dark:text-green-400 font-semibold px-4 py-2 text-sm">
                                                            <CheckCircle2 size={15} className="shrink-0" />
                                                            <span>
                                                                {q.numericMin !== null &&
                                                                    q.numericMin !== undefined &&
                                                                    q.numericMax !== null &&
                                                                    q.numericMax !== undefined
                                                                    ? `Accepted Range: ${q.numericMin} to ${q.numericMax}`
                                                                    : `Correct Answer: ${q.correctNumber}`}
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                            {q.options?.map((opt, optIndex) => {
                                                                const isCorrect = optIndex === q.correctIndex;
                                                                return (
                                                                    <div
                                                                        key={optIndex}
                                                                        className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${isCorrect
                                                                            ? 'border-green-500/40 bg-green-500/10 text-green-700 dark:text-green-400 font-semibold'
                                                                            : 'border-border bg-surface text-fg-muted'
                                                                            }`}
                                                                    >
                                                                        {isCorrect && (
                                                                            <CheckCircle2
                                                                                size={15}
                                                                                className="shrink-0"
                                                                            />
                                                                        )}
                                                                        <span>{opt}</span>
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )
                                )}
                            </div>
                        </>
                    )}
                </section>
            </main>
        </ProtectedRoute>
    );
}

export default function AdminQuizDetailPage() {
    return (
        <Suspense fallback={<PageSkeleton />}>
            <AdminQuizDetailContent />
        </Suspense>
    );
}
