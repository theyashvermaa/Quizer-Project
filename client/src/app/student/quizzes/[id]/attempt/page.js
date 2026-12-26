'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
    Clock,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Send,
    KeyRound,
    ArrowLeft,
    AlertTriangle,
    Flag,
    ShieldAlert,
    ShieldX,
} from 'lucide-react';

import api from '@/lib/api';
import ProtectedRoute from '@/components/ProtectedRoute';
import ThemeToggle from '@/components/ThemeToggle';
import QuizLoader from '@/components/QuizLoader';

const STUDENT_ROLES = ['student'];

const formatRemaining = (seconds) => {
    const safe = Math.max(0, seconds);
    const hrs = Math.floor(safe / 3600);
    const mins = Math.floor((safe % 3600) / 60);
    const secs = safe % 60;

    const pad = (n) => String(n).padStart(2, '0');
    return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
};

export default function QuizAttemptPage() {
    const { id: quizId } = useParams();

    const [attempt, setAttempt] = useState(null);
    const [quiz, setQuiz] = useState(null);
    const [answers, setAnswers] = useState({});
    const [markedForReview, setMarkedForReview] = useState({});
    const [currentIndex, setCurrentIndex] = useState(0);
    const [remainingSeconds, setRemainingSeconds] = useState(null);

    const [loading, setLoading] = useState(true);
    const [needsCode, setNeedsCode] = useState(false);
    const [accessCode, setAccessCode] = useState('');
    const [startError, setStartError] = useState('');
    const [starting, setStarting] = useState(false);

    const [saveState, setSaveState] = useState('idle'); // idle | saving | saved | error
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState(null);

    // Tab-switch proctoring state
    const [tabSwitchCount, setTabSwitchCount] = useState(0);
    const [warningInfo, setWarningInfo] = useState(null); // { count, max }
    const [disqualified, setDisqualified] = useState(false);

    const autoSubmittedRef = useRef(false);
    const numericSaveTimerRef = useRef(null);
    const pendingNumericRef = useRef(null);
    const lastSwitchAtRef = useRef(0);
    const switchInFlightRef = useRef(false);

    const hydrateAttempt = useCallback((attemptData, quizData) => {
        setAttempt(attemptData);
        setQuiz(quizData);
        setTabSwitchCount(attemptData.tabSwitchCount || 0);
        setDisqualified(attemptData.status === 'disqualified');

        const initialMap = {};
        (attemptData.answers || []).forEach((a) => {
            if (a.numericAnswer !== null && a.numericAnswer !== undefined) {
                initialMap[a.questionId] = { numericAnswer: String(a.numericAnswer) };
            } else if (a.selectedIndex !== null && a.selectedIndex !== undefined) {
                initialMap[a.questionId] = { selectedIndex: a.selectedIndex };
            }
        });
        setAnswers(initialMap);

        const secsLeft = Math.max(
            0,
            Math.floor((new Date(attemptData.expiresAt).getTime() - Date.now()) / 1000)
        );
        setRemainingSeconds(secsLeft);
        setNeedsCode(false);
    }, []);

    // Load session payload & review flags saved from /student/quizzes
    useEffect(() => {
        if (!quizId) return;

        try {
            const rawReview = sessionStorage.getItem(`quizer_review_${quizId}`);
            if (rawReview) {
                setMarkedForReview(JSON.parse(rawReview));
            }
        } catch {
            // Ignore malformed review cache
        }

        try {
            const raw = sessionStorage.getItem(`quizer_attempt_${quizId}`);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed?.attempt && parsed?.quiz) {
                    hydrateAttempt(parsed.attempt, parsed.quiz);
                    setLoading(false);
                    return;
                }
            }
        } catch {
            // Fall through to asking for access code
        }

        setNeedsCode(true);
        setLoading(false);
    }, [quizId, hydrateAttempt]);

    const handleToggleReview = (questionId) => {
        setMarkedForReview((prev) => {
            const next = { ...prev };
            if (next[questionId]) {
                delete next[questionId];
            } else {
                next[questionId] = true;
            }
            try {
                sessionStorage.setItem(`quizer_review_${quizId}`, JSON.stringify(next));
            } catch {
                // Ignore sessionStorage errors
            }
            return next;
        });
    };

    const handleSubmit = useCallback(
        async (isAuto = false) => {
            if (!attempt || submitting || result) return;

            if (!isAuto) {
                const totalQ = quiz?.questions?.length || 0;
                const answeredCount = Object.values(answers).filter((a) => {
                    if (!a) return false;
                    if (a.numericAnswer !== undefined) return a.numericAnswer !== '';
                    return a.selectedIndex !== undefined && a.selectedIndex !== null;
                }).length;
                const unanswered = totalQ - answeredCount;
                const message =
                    unanswered > 0
                        ? `You still have ${unanswered} unanswered question(s). Submit anyway?`
                        : 'Are you sure you want to submit your quiz?';
                if (!window.confirm(message)) return;
            }

            setSubmitting(true);
            setError('');

            try {
                if (pendingNumericRef.current) {
                    clearTimeout(numericSaveTimerRef.current);
                    numericSaveTimerRef.current = null;
                    const { questionId, numericAnswer } = pendingNumericRef.current;
                    pendingNumericRef.current = null;
                    await api.patch(
                        `/attempts/${attempt._id}/answer`,
                        { questionId, numericAnswer },
                        { skipGlobalLoader: true }
                    );
                }

                const res = await api.post(`/attempts/${attempt._id}/submit`);
                sessionStorage.removeItem(`quizer_attempt_${quizId}`);
                sessionStorage.removeItem(`quizer_review_${quizId}`);
                setResult({
                    message: res.data.message,
                    score: res.data.score,
                    totalMarks: res.data.totalMarks,
                    autoSubmitted: isAuto,
                });
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to submit quiz.');
            } finally {
                setSubmitting(false);
            }
        },
        [attempt, submitting, result, quiz, answers, quizId]
    );

    // Server-authoritative countdown timer
    useEffect(() => {
        if (!attempt?.expiresAt || result || disqualified) return;

        const tick = () => {
            const secs = Math.max(
                0,
                Math.floor((new Date(attempt.expiresAt).getTime() - Date.now()) / 1000)
            );
            setRemainingSeconds(secs);

            if (secs === 0 && !autoSubmittedRef.current) {
                autoSubmittedRef.current = true;
                handleSubmit(true);
            }
        };

        tick();
        const interval = setInterval(tick, 1000);
        return () => clearInterval(interval);
    }, [attempt, result, disqualified, handleSubmit]);

    // Tab-switch detection & backend-enforced disqualification
    useEffect(() => {
        if (!attempt?._id || result || disqualified) return;

        const handleVisibilityChange = async () => {
            if (!document.hidden) return;

            const now = Date.now();
            if (switchInFlightRef.current || now - lastSwitchAtRef.current < 1000) {
                return;
            }

            lastSwitchAtRef.current = now;
            switchInFlightRef.current = true;

            try {
                const res = await api.post(
                    `/attempts/${attempt._id}/tab-switch`,
                    {},
                    { skipGlobalLoader: true }
                );

                const count = res.data.tabSwitchCount;
                const max = res.data.maxTabSwitches;
                setTabSwitchCount(count);

                if (res.data.disqualified) {
                    sessionStorage.removeItem(`quizer_attempt_${quizId}`);
                    sessionStorage.removeItem(`quizer_review_${quizId}`);
                    setWarningInfo(null);
                    setDisqualified(true);
                } else {
                    // Sync updated count in sessionStorage so refresh stays accurate
                    try {
                        const raw = sessionStorage.getItem(`quizer_attempt_${quizId}`);
                        if (raw) {
                            const parsed = JSON.parse(raw);
                            parsed.attempt.tabSwitchCount = count;
                            sessionStorage.setItem(`quizer_attempt_${quizId}`, JSON.stringify(parsed));
                        }
                    } catch {
                        // Ignore sessionStorage errors
                    }

                    setWarningInfo({ count, max });
                }
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to record tab switch.');
            } finally {
                switchInFlightRef.current = false;
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [attempt?._id, result, disqualified, quizId]);

    const handleUnlockWithCode = async (e) => {
        e.preventDefault();
        setStarting(true);
        setStartError('');

        try {
            const res = await api.post('/attempts/start', {
                quizId,
                accessCode: accessCode.trim().toUpperCase(),
            });

            sessionStorage.setItem(
                `quizer_attempt_${quizId}`,
                JSON.stringify({
                    attempt: res.data.attempt,
                    quiz: res.data.quiz,
                })
            );
            hydrateAttempt(res.data.attempt, res.data.quiz);
        } catch (err) {
            setStartError(err.response?.data?.message || 'Could not start or resume quiz.');
        } finally {
            setStarting(false);
        }
    };

    const persistAnswer = async (questionId, payload) => {
        setSaveState('saving');
        setError('');

        try {
            await api.patch(
                `/attempts/${attempt._id}/answer`,
                {
                    questionId,
                    ...payload,
                },
                { skipGlobalLoader: true }
            );
            setSaveState('saved');

            // Keep session cache updated in case of refresh
            try {
                const raw = sessionStorage.getItem(`quizer_attempt_${quizId}`);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    const updatedAnswers = [...(parsed.attempt.answers || [])];
                    const idx = updatedAnswers.findIndex((a) => a.questionId === questionId);
                    const record = {
                        questionId,
                        selectedIndex:
                            payload.selectedIndex !== undefined ? payload.selectedIndex : null,
                        numericAnswer:
                            payload.numericAnswer !== undefined ? payload.numericAnswer : null,
                    };
                    if (idx >= 0) {
                        updatedAnswers[idx] = record;
                    } else {
                        updatedAnswers.push(record);
                    }
                    parsed.attempt.answers = updatedAnswers;
                    sessionStorage.setItem(`quizer_attempt_${quizId}`, JSON.stringify(parsed));
                }
            } catch {
                // Ignore sessionStorage errors
            }
        } catch (err) {
            setSaveState('error');
            setError(err.response?.data?.message || 'Failed to save answer.');
        }
    };

    const handleSelectOption = async (questionId, selectedIndex) => {
        if (!attempt || result || submitting) return;

        setAnswers((prev) => {
            const next = { ...prev };
            if (selectedIndex === null) {
                delete next[questionId];
            } else {
                next[questionId] = { selectedIndex };
            }
            return next;
        });

        await persistAnswer(questionId, { selectedIndex });
    };

    const handleNumericChange = (questionId, rawValue) => {
        if (!attempt || result || submitting) return;

        setAnswers((prev) => {
            const next = { ...prev };
            if (rawValue === '') {
                delete next[questionId];
            } else {
                next[questionId] = { numericAnswer: rawValue };
            }
            return next;
        });

        if (numericSaveTimerRef.current) {
            clearTimeout(numericSaveTimerRef.current);
        }

        if (rawValue === '' || rawValue === '-' || rawValue === '.' || rawValue === '-.') {
            if (rawValue === '') {
                pendingNumericRef.current = { questionId, numericAnswer: null };
                numericSaveTimerRef.current = setTimeout(() => {
                    pendingNumericRef.current = null;
                    persistAnswer(questionId, { numericAnswer: null });
                }, 350);
            }
            return;
        }

        const parsed = Number(rawValue);
        if (!Number.isFinite(parsed)) return;

        pendingNumericRef.current = { questionId, numericAnswer: parsed };
        numericSaveTimerRef.current = setTimeout(() => {
            pendingNumericRef.current = null;
            persistAnswer(questionId, { numericAnswer: parsed });
        }, 350);
    };

    const handleClearNumeric = async (questionId) => {
        if (!attempt || result || submitting) return;
        if (numericSaveTimerRef.current) {
            clearTimeout(numericSaveTimerRef.current);
        }
        pendingNumericRef.current = null;
        setAnswers((prev) => {
            const next = { ...prev };
            delete next[questionId];
            return next;
        });
        await persistAnswer(questionId, { numericAnswer: null });
    };

    const isQuestionAnswered = (questionId) => {
        const entry = answers[questionId];
        if (!entry) return false;
        if (entry.numericAnswer !== undefined) return entry.numericAnswer !== '';
        return entry.selectedIndex !== undefined && entry.selectedIndex !== null;
    };

    const questions = quiz?.questions || [];
    const currentQuestion = questions[currentIndex];
    const answeredCount = questions.filter((q) => isQuestionAnswered(q._id)).length;
    const markedCount = Object.keys(markedForReview).length;
    const notSolvedCount = Math.max(0, questions.length - answeredCount);
    const isLowTime = remainingSeconds !== null && remainingSeconds <= 120;
    const maxSwitches = quiz?.maxTabSwitches || 3;

    let switchBadgeStyle = 'border-border bg-bg text-fg-muted';
    if (tabSwitchCount >= maxSwitches - 1 && tabSwitchCount > 0) {
        switchBadgeStyle = 'border-red-500/50 bg-red-500/15 text-red-600';
    } else if (tabSwitchCount > 0) {
        switchBadgeStyle = 'border-primary/60 bg-primary/20 text-accent';
    }

    const remainingWarnings = warningInfo ? Math.max(0, warningInfo.max - warningInfo.count) : 0;

    return (
        <ProtectedRoute allowedRoles={STUDENT_ROLES}>
            <main className="relative min-h-screen bg-bg text-fg flex flex-col transition-colors duration-300">
                {loading ? (
                    <QuizLoader fullScreen label="Preparing your quiz..." />
                ) : disqualified ? (
                    <div className="relative flex-1 flex items-center justify-center px-4 py-12">
                        <div className="absolute top-5 right-6">
                            <ThemeToggle />
                        </div>
                        <div className="w-full max-w-md bg-surface border border-red-500/30 rounded-2xl shadow-xl p-8 text-center">
                            <ShieldX size={56} className="mx-auto text-red-600 mb-4" />
                            <h1 className="text-2xl font-bold text-red-600 mb-2">
                                Disqualified
                            </h1>
                            <p className="text-sm text-fg-muted mb-5 leading-relaxed">
                                You reached the maximum tab-switch limit (
                                <strong className="text-fg">
                                    {tabSwitchCount} / {maxSwitches}
                                </strong>
                                ). Your attempt has been locked and your instructor has been notified.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-3">
                                <Link
                                    href="/student/attempts"
                                    className="flex-1 rounded-lg bg-primary text-[#2b1d12] py-2.5 text-sm font-semibold hover:opacity-90 transition"
                                >
                                    My Attempts
                                </Link>
                                <Link
                                    href="/student"
                                    className="flex-1 rounded-lg border border-border py-2.5 text-sm font-semibold text-fg hover:bg-bg transition"
                                >
                                    Dashboard
                                </Link>
                            </div>
                        </div>
                    </div>
                ) : result ? (
                    <div className="relative flex-1 flex items-center justify-center px-4 py-12">
                        <div className="absolute top-5 right-6">
                            <ThemeToggle />
                        </div>
                        <div className="w-full max-w-md bg-surface border border-border rounded-2xl shadow-xl p-8 text-center">
                            <CheckCircle2 size={52} className="mx-auto text-green-600 mb-4" />
                            <h1 className="text-2xl font-bold mb-2">
                                {result.autoSubmitted ? 'Time Up — Submitted!' : 'Quiz Submitted!'}
                            </h1>
                            <p className="text-sm text-fg-muted mb-6">
                                {result.message || 'Your answers have been recorded.'}
                            </p>

                            {result.score !== undefined ? (
                                <div className="rounded-xl border border-border bg-bg p-5 mb-6">
                                    <p className="text-xs uppercase tracking-wider text-fg-muted font-semibold mb-1">
                                        Your Score
                                    </p>
                                    <p className="text-4xl font-extrabold text-accent">
                                        {result.score} <span className="text-xl text-fg-muted">/ {result.totalMarks}</span>
                                    </p>
                                </div>
                            ) : (
                                <div className="rounded-xl border border-border bg-bg p-4 mb-6 text-sm text-fg-muted">
                                    Results will be visible once your instructor enables them.
                                </div>
                            )}

                            <div className="flex flex-col sm:flex-row gap-3">
                                <Link
                                    href="/student/attempts"
                                    className="flex-1 rounded-lg bg-primary text-[#2b1d12] py-2.5 text-sm font-semibold hover:opacity-90 transition"
                                >
                                    My Attempts
                                </Link>
                                <Link
                                    href="/student"
                                    className="flex-1 rounded-lg border border-border py-2.5 text-sm font-semibold text-fg hover:bg-bg transition"
                                >
                                    Dashboard
                                </Link>
                            </div>
                        </div>
                    </div>
                ) : needsCode ? (
                    <div className="relative flex-1 flex items-center justify-center px-4 py-12">
                        <div className="absolute top-5 right-6">
                            <ThemeToggle />
                        </div>
                        <div className="w-full max-w-md bg-surface border border-border rounded-2xl shadow-xl p-8">
                            <Link
                                href="/student/quizzes"
                                className="inline-flex items-center gap-1.5 text-sm text-accent font-medium hover:underline mb-5"
                            >
                                <ArrowLeft size={15} />
                                Back to Quizzes
                            </Link>

                            <h1 className="text-2xl font-bold mb-2">Enter Quiz Access Code</h1>
                            <p className="text-sm text-fg-muted mb-5">
                                Enter the access code to start or resume your attempt.
                            </p>

                            <form onSubmit={handleUnlockWithCode} className="space-y-4">
                                <div className="relative">
                                    <KeyRound
                                        size={16}
                                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-accent"
                                    />
                                    <input
                                        type="text"
                                        autoFocus
                                        placeholder="Enter access code"
                                        value={accessCode}
                                        onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                                        required
                                        className="w-full rounded-lg border border-border bg-bg pl-10 pr-4 py-2.5 font-mono uppercase tracking-widest text-fg placeholder:font-sans placeholder:tracking-normal placeholder:text-fg-muted outline-none focus:ring-2 focus:ring-primary/50"
                                    />
                                </div>

                                {startError && (
                                    <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-600">
                                        {startError}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={starting}
                                    className="w-full rounded-lg bg-primary text-[#2b1d12] py-2.5 text-sm font-semibold hover:opacity-90 transition disabled:opacity-60 cursor-pointer"
                                >
                                    {starting ? 'Verifying...' : 'Start / Resume Quiz'}
                                </button>
                            </form>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Calm Top Exam Bar */}
                        <header className="sticky top-0 z-20 bg-surface border-b border-border px-6 py-3.5">
                            <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
                                <div className="min-w-0">
                                    <p className="text-[11px] uppercase tracking-wider font-semibold text-accent">
                                        Quizer Assessment
                                    </p>
                                    <h1 className="text-lg font-bold truncate">{quiz?.title}</h1>
                                </div>

                                <div className="flex items-center gap-4">
                                    <span className="text-xs text-fg-muted hidden sm:inline">
                                        {saveState === 'saving'
                                            ? 'Saving...'
                                            : saveState === 'saved'
                                              ? 'Saved'
                                              : saveState === 'error'
                                                ? 'Save failed'
                                                : `${answeredCount}/${questions.length} answered`}
                                    </span>

                                    <div
                                        title="Tab switches recorded"
                                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold ${switchBadgeStyle}`}
                                    >
                                        <ShieldAlert size={14} />
                                        <span>
                                            {tabSwitchCount} / {maxSwitches}
                                        </span>
                                    </div>

                                    <div
                                        className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-1.5 font-mono font-bold text-base ${
                                            isLowTime
                                                ? 'border-red-500/40 bg-red-500/10 text-red-600 animate-pulse'
                                                : 'border-border bg-bg text-fg'
                                        }`}
                                    >
                                        <Clock size={16} className={isLowTime ? 'text-red-600' : 'text-accent'} />
                                        {formatRemaining(remainingSeconds ?? 0)}
                                    </div>

                                    <ThemeToggle />

                                    <button
                                        type="button"
                                        disabled={submitting}
                                        onClick={() => handleSubmit(false)}
                                        className="inline-flex items-center gap-2 rounded-lg bg-primary text-[#2b1d12] px-4 py-2 text-sm font-semibold hover:opacity-90 transition disabled:opacity-60 cursor-pointer"
                                    >
                                        <Send size={15} />
                                        {submitting ? 'Submitting...' : 'Submit'}
                                    </button>
                                </div>
                            </div>
                        </header>

                        {/* Exam Body */}
                        <div className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                            {/* Question Area */}
                            <div className="lg:col-span-8 space-y-5">
                                {error && (
                                    <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600">
                                        <AlertTriangle size={16} />
                                        {error}
                                    </div>
                                )}

                                {currentQuestion && (
                                    <div className="bg-surface border border-border rounded-2xl shadow-lg p-6 sm:p-8 space-y-6">
                                        <div className="flex items-center justify-between gap-4">
                                            <span className="text-xs font-bold uppercase tracking-wider text-accent">
                                                Question {currentIndex + 1} of {questions.length}
                                            </span>
                                            <span className="rounded-full bg-primary/20 text-accent px-3 py-0.5 text-xs font-semibold">
                                                {currentQuestion.marks}{' '}
                                                {currentQuestion.marks === 1 ? 'mark' : 'marks'}
                                            </span>
                                        </div>

                                        <h2 className="text-xl sm:text-2xl font-semibold leading-relaxed whitespace-pre-wrap break-words">
                                            {currentQuestion.text}
                                        </h2>

                                        {currentQuestion.type === 'numeric' ? (
                                            <div className="rounded-xl border border-border bg-bg/60 p-5 space-y-2.5">
                                                <label
                                                    htmlFor={`answer-numeric-${currentQuestion._id}`}
                                                    className="block text-xs font-semibold uppercase tracking-wider text-accent"
                                                >
                                                    Enter Numerical Answer
                                                </label>
                                                <input
                                                    id={`answer-numeric-${currentQuestion._id}`}
                                                    type="number"
                                                    step="any"
                                                    inputMode="decimal"
                                                    placeholder="Type a number..."
                                                    value={answers[currentQuestion._id]?.numericAnswer ?? ''}
                                                    onChange={(e) =>
                                                        handleNumericChange(currentQuestion._id, e.target.value)
                                                    }
                                                    className="w-full sm:w-80 rounded-xl border border-border bg-surface px-4 py-3 text-base font-semibold text-fg placeholder:text-fg-muted placeholder:font-normal outline-none focus:ring-2 focus:ring-primary/50 transition"
                                                />
                                            </div>
                                        ) : (
                                        <div className="space-y-3">
                                            {currentQuestion.options.map((option, optIndex) => {
                                                const isSelected = answers[currentQuestion._id]?.selectedIndex === optIndex;

                                                return (
                                                    <button
                                                        key={optIndex}
                                                        type="button"
                                                        onClick={() =>
                                                            handleSelectOption(currentQuestion._id, optIndex)
                                                        }
                                                        className={`w-full text-left flex items-center gap-3.5 rounded-xl border px-4 py-3.5 transition cursor-pointer ${
                                                            isSelected
                                                                ? 'border-primary bg-primary/20 text-fg font-semibold shadow-sm'
                                                                : 'border-border bg-bg/60 text-fg hover:bg-bg hover:border-accent/50'
                                                        }`}
                                                    >
                                                        <span
                                                            className={`w-7 h-7 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 ${
                                                                isSelected
                                                                    ? 'border-primary bg-primary text-[#2b1d12]'
                                                                    : 'border-border bg-surface text-fg-muted'
                                                            }`}
                                                        >
                                                            {String.fromCharCode(65 + optIndex)}
                                                        </span>
                                                        <span className="text-sm sm:text-base">{option}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        )}

                                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/60">
                                            <button
                                                type="button"
                                                onClick={() => handleToggleReview(currentQuestion._id)}
                                                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                                                    markedForReview[currentQuestion._id]
                                                        ? 'border-purple-500/50 bg-purple-500/15 text-purple-700 dark:text-purple-300'
                                                        : 'border-border bg-bg/60 text-fg-muted hover:text-fg hover:border-purple-500/40'
                                                }`}
                                            >
                                                <Flag
                                                    size={14}
                                                    fill={markedForReview[currentQuestion._id] ? 'currentColor' : 'none'}
                                                />
                                                {markedForReview[currentQuestion._id]
                                                    ? 'Marked for Review'
                                                    : 'Mark for Review'}
                                            </button>

                                            {isQuestionAnswered(currentQuestion._id) && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        currentQuestion.type === 'numeric'
                                                            ? handleClearNumeric(currentQuestion._id)
                                                            : handleSelectOption(currentQuestion._id, null)
                                                    }
                                                    className="text-xs font-medium text-fg-muted hover:text-accent underline cursor-pointer"
                                                >
                                                    Clear answer
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Prev / Next Controls */}
                                <div className="flex items-center justify-between gap-4">
                                    <button
                                        type="button"
                                        disabled={currentIndex === 0}
                                        onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-fg hover:bg-bg transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                        <ChevronLeft size={16} />
                                        Previous
                                    </button>

                                    {currentIndex < questions.length - 1 ? (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))
                                            }
                                            className="inline-flex items-center gap-1.5 rounded-lg bg-primary text-[#2b1d12] px-5 py-2.5 text-sm font-semibold hover:opacity-90 transition cursor-pointer"
                                        >
                                            Next
                                            <ChevronRight size={16} />
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            disabled={submitting}
                                            onClick={() => handleSubmit(false)}
                                            className="inline-flex items-center gap-2 rounded-lg bg-primary text-[#2b1d12] px-5 py-2.5 text-sm font-semibold hover:opacity-90 transition disabled:opacity-60 cursor-pointer"
                                        >
                                            <Send size={15} />
                                            Finish & Submit
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Question Navigator */}
                            <aside className="lg:col-span-4 bg-surface border border-border rounded-2xl shadow-lg p-6 space-y-5">
                                <div>
                                    <h3 className="text-sm font-bold uppercase tracking-wider text-accent">
                                        Question Navigator
                                    </h3>
                                    <p className="text-xs text-fg-muted mt-1">
                                        {questions.length} total questions
                                    </p>
                                </div>

                                {/* Solved / Marked / Not Solved summary */}
                                <div className="grid grid-cols-3 gap-2 text-center">
                                    <div className="rounded-xl border border-green-500/30 bg-green-500/10 py-2.5 px-1">
                                        <p className="text-lg font-extrabold text-green-700 dark:text-green-400">
                                            {answeredCount}
                                        </p>
                                        <p className="text-[10px] font-semibold uppercase tracking-wide text-fg-muted">
                                            Solved
                                        </p>
                                    </div>
                                    <div className="rounded-xl border border-purple-500/30 bg-purple-500/10 py-2.5 px-1">
                                        <p className="text-lg font-extrabold text-purple-700 dark:text-purple-300">
                                            {markedCount}
                                        </p>
                                        <p className="text-[10px] font-semibold uppercase tracking-wide text-fg-muted">
                                            Review
                                        </p>
                                    </div>
                                    <div className="rounded-xl border border-border bg-bg py-2.5 px-1">
                                        <p className="text-lg font-extrabold text-fg">
                                            {notSolvedCount}
                                        </p>
                                        <p className="text-[10px] font-semibold uppercase tracking-wide text-fg-muted">
                                            Not Solved
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-5 gap-2">
                                    {questions.map((q, idx) => {
                                        const isCurrent = idx === currentIndex;
                                        const isAnswered = isQuestionAnswered(q._id);
                                        const isMarked = !!markedForReview[q._id];

                                        let tileStyle = 'border-border bg-bg text-fg-muted hover:text-fg';
                                        if (isCurrent) {
                                            tileStyle = 'border-primary bg-primary text-[#2b1d12] ring-2 ring-primary/40';
                                        } else if (isMarked) {
                                            tileStyle = 'border-purple-500/50 bg-purple-500/20 text-purple-700 dark:text-purple-300';
                                        } else if (isAnswered) {
                                            tileStyle = 'border-green-500/40 bg-green-500/15 text-green-700 dark:text-green-400';
                                        }

                                        return (
                                            <button
                                                key={q._id || idx}
                                                type="button"
                                                onClick={() => setCurrentIndex(idx)}
                                                className={`relative h-10 rounded-lg text-sm font-bold border transition cursor-pointer ${tileStyle}`}
                                            >
                                                {idx + 1}
                                                {isMarked && isAnswered && (
                                                    <span
                                                        title="Answered & marked for review"
                                                        className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-green-500 ring-2 ring-surface"
                                                    />
                                                )}
                                                {isCurrent && isMarked && !isAnswered && (
                                                    <span
                                                        title="Marked for review"
                                                        className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-purple-600 ring-2 ring-surface"
                                                    />
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="pt-4 border-t border-border space-y-2 text-xs text-fg-muted">
                                    <div className="flex items-center gap-2">
                                        <span className="w-3.5 h-3.5 rounded bg-primary inline-block" />
                                        Current question
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="w-3.5 h-3.5 rounded bg-green-500/25 border border-green-500/40 inline-block" />
                                        Solved
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="w-3.5 h-3.5 rounded bg-purple-500/25 border border-purple-500/50 inline-block" />
                                        Marked for review
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="relative w-3.5 h-3.5 rounded bg-purple-500/25 border border-purple-500/50 inline-block">
                                            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-green-500" />
                                        </span>
                                        Solved &amp; marked for review
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="w-3.5 h-3.5 rounded bg-bg border border-border inline-block" />
                                        Not solved
                                    </div>
                                </div>
                            </aside>
                        </div>

                        {/* Tab-Switch Warning Modal */}
                        {warningInfo && (
                            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
                                <div className="w-full max-w-md bg-surface border border-red-500/40 rounded-2xl shadow-2xl p-7 text-center space-y-4">
                                    <div className="w-14 h-14 mx-auto rounded-2xl bg-red-500/15 text-red-600 flex items-center justify-center">
                                        <AlertTriangle size={30} />
                                    </div>

                                    <h2 className="text-xl font-bold text-fg">
                                        Tab Switch Detected!
                                    </h2>

                                    <div className="inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-red-500/10 px-4 py-1 text-sm font-bold text-red-600">
                                        <ShieldAlert size={15} />
                                        Tab Switches: {warningInfo.count} / {warningInfo.max}
                                    </div>

                                    <p className="text-sm text-fg-muted leading-relaxed">
                                        You cannot switch tabs during this quiz. If you do it{' '}
                                        <strong className="text-red-600">
                                            {remainingWarnings} more{' '}
                                            {remainingWarnings === 1 ? 'time' : 'times'}
                                        </strong>
                                        , you will be disqualified.
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() => setWarningInfo(null)}
                                        className="w-full rounded-xl bg-primary text-[#2b1d12] py-2.5 text-sm font-semibold hover:opacity-90 transition cursor-pointer"
                                    >
                                        I Understand — Return to Quiz
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </main>
        </ProtectedRoute>
    );
}
