'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
    X,
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    Sparkles,
    Users,
    ClipboardList,
    KeyRound,
    Video,
    Camera,
    Flag,
    HelpCircle,
} from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';

const ADMIN_STEPS = [
    {
        icon: Sparkles,
        title: 'Welcome To Quizer — Admin / Creator',
        subtitle: 'Quick 30-Second Tour',
        description:
            'Quizer lets you organize students into groups, build proctored assessments, watch live camera feeds, and analyze performance — all from one place.',
        tip: 'You can replay this guide anytime using the "Tutorial" button on your dashboard.',
    },
    {
        icon: Users,
        title: '1. Create A Group & Share Invite Code',
        subtitle: 'Organize Your Classroom Or Batch',
        description:
            'Open the Groups tab in the navbar, create a new group, and copy its auto-generated Invite Code. Share that code with your students so they can join your group.',
        tip: 'Group Invite Code is for joining the group — it is separate from each quiz\'s Access Code.',
    },
    {
        icon: ClipboardList,
        title: '2. Build Your Quiz',
        subtitle: 'MCQ, Numeric & Custom Timer',
        description:
            'Open Quizzes → Create Quiz. Pick a group, set your custom timer duration, submission deadline, and tab-switch limit. Add MCQ or Numeric questions (exact value or min–max range) and choose global or manual marks.',
        tip: 'Question text preserves line breaks, so paragraphs and code snippets display cleanly.',
    },
    {
        icon: KeyRound,
        title: '3. Publish & Share the Access Code',
        subtitle: 'Keep Assessments Protected',
        description:
            'New quizzes start as Drafts so you can review them privately. Click Publish when ready, then copy and share the unique Quiz Access Code only with participants allowed to attempt.',
        tip: 'Students never see the questions or answer keys until they enter the valid access code.',
    },
    {
        icon: Video,
        title: '4. Proctor Live & Evaluate Results',
        subtitle: 'Real-Time Alerts & Analytics',
        description:
            'Inside any quiz dashboard, click Live Proctoring to monitor active cameras & audio, watch the bell icon for instant submit/disqualify alerts, and click Load Analytics for participation rates, score bounds, and unanswered question breakdowns.',
        tip: 'Disqualified attempts are still graded and shown in red, but automatically excluded from the class average.',
    },
];

const STUDENT_STEPS = [
    {
        icon: Sparkles,
        title: 'Welcome To Quizer — Student',
        subtitle: 'Quick 30-Second Tour',
        description:
            'Here is everything you need to know to join your group, start a proctored quiz, and check your results smoothly.',
        tip: 'You can replay this guide anytime using the "Tutorial" button on your dashboard.',
    },
    {
        icon: Users,
        title: '1. Join Your Group',
        subtitle: 'Get Assigned Quizzes',
        description:
            'Open My Groups in the navbar and enter the Invite Code shared by your instructor. Once joined, every published quiz assigned to that group appears in your Quizzes tab.',
        tip: 'You can belong to multiple groups at the same time.',
    },
    {
        icon: KeyRound,
        title: '2. Enter Access Code & Read Instructions',
        subtitle: 'Timer Starts Only When You Agree',
        description:
            'Open Quizzes and click Start Quiz on an available assessment. Enter the unique Quiz Access Code — you will first see the Instructions screen, and your timer will NOT start until you check the agreement box and click "I Agree — Start Quiz".',
        tip: 'If you accidentally refresh mid-test, you can resume right where you left off with the same access code.',
    },
    {
        icon: Camera,
        title: '3. Camera, Mic & Tab-Switch Rules',
        subtitle: 'Stay Focused During The Test',
        description:
            'Allow both your camera and microphone — they stay ON during the exam, and you can drag your small self-preview window anywhere on screen. Avoid switching tabs: reaching the limit OR staying outside the tab for over 30 seconds will automatically disqualify you.',
        tip: 'Keep a quiet, well-lit space with only you visible in the frame.',
    },
    {
        icon: Flag,
        title: '4. Answer, Review & Track Results',
        subtitle: 'Auto-Save & Instant Status',
        description:
            'Your answers auto-save as you select options or type numeric values. Use Mark for Review to flag tricky questions in the Solved / Review / Not Solved navigator. The quiz auto-submits when time runs out, and past attempts appear under Quizzes.',
        tip: 'Scores are visible as soon as your instructor enables results for that quiz.',
    },
];

const OnboardingTour = ({ role = 'student', userId }) => {
    const steps = role === 'admin' ? ADMIN_STEPS : STUDENT_STEPS;
    const storageKey = userId ? `quizer_onboarding_${userId}` : `quizer_onboarding_${role}`;

    const [open, setOpen] = useState(false);
    const [stepIndex, setStepIndex] = useState(0);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    // Auto-open once for first-time users on this account
    useEffect(() => {
        if (typeof window === 'undefined' || !userId) return;

        const completed = localStorage.getItem(storageKey);
        if (!completed) {
            const timer = setTimeout(() => {
                setStepIndex(0);
                setOpen(true);
            }, 300);
            return () => clearTimeout(timer);
        }
    }, [storageKey, userId]);

    const handleClose = () => {
        if (typeof window !== 'undefined') {
            localStorage.setItem(storageKey, 'true');
        }
        setOpen(false);
    };

    const handleReplay = () => {
        setStepIndex(0);
        setOpen(true);
    };

    const current = steps[stepIndex];
    const Icon = current.icon;
    const isFirst = stepIndex === 0;
    const isLast = stepIndex === steps.length - 1;

    return (
        <>
            <button
                type="button"
                onClick={handleReplay}
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-bg/70 px-3.5 py-2 text-xs font-semibold text-accent hover:bg-bg transition cursor-pointer shrink-0"
            >
                <HelpCircle size={15} />
                How It Works
            </button>

            {mounted &&
                createPortal(
                    <AnimatePresence>
                        {open && (
                            <motion.div
                                key="onboarding-backdrop"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="fixed inset-0 z-[200] flex items-center justify-center bg-black/65 backdrop-blur-sm px-4"
                                onClick={handleClose}
                            >
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.94, y: 16 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.94, y: 16 }}
                                    transition={{ duration: 0.22 }}
                                    onClick={(e) => e.stopPropagation()}
                                    className="w-full max-w-lg bg-surface border border-border rounded-2xl shadow-2xl overflow-hidden"
                                >
                                    {/* Progress bar */}
                                    <div className="h-1.5 w-full bg-border/60">
                                        <motion.div
                                            className="h-full bg-gradient-to-r from-[#eab308] to-[#6f4e37]"
                                            initial={false}
                                            animate={{ width: `${((stepIndex + 1) / steps.length) * 100}%` }}
                                            transition={{ duration: 0.25 }}
                                        />
                                    </div>

                                    <div className="p-6 sm:p-8 space-y-5">
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex items-center gap-3">
                                                {isFirst ? (
                                                    <BrandLogo size={48} />
                                                ) : (
                                                    <div className="w-12 h-12 rounded-2xl bg-primary/20 text-accent flex items-center justify-center shrink-0">
                                                        <Icon size={24} />
                                                    </div>
                                                )}
                                                <div>
                                                    <p className="text-[11px] font-bold uppercase tracking-wider text-accent">
                                                        {current.subtitle}
                                                    </p>
                                                    <h2 className="text-lg sm:text-xl font-bold text-fg leading-snug">
                                                        {current.title}
                                                    </h2>
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={handleClose}
                                                aria-label="Close tutorial"
                                                className="p-1.5 rounded-lg text-fg-muted hover:text-fg hover:bg-bg transition cursor-pointer shrink-0"
                                            >
                                                <X size={18} />
                                            </button>
                                        </div>

                                        <p className="text-sm text-fg-muted leading-relaxed">
                                            {current.description}
                                        </p>

                                        {current.tip && (
                                            <div className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-xs text-fg leading-relaxed">
                                                <strong className="text-accent">Tip: </strong>
                                                {current.tip}
                                            </div>
                                        )}

                                        {/* Dots */}
                                        <div className="flex items-center justify-center gap-2 pt-1">
                                            {steps.map((s, idx) => (
                                                <button
                                                    key={s.title}
                                                    type="button"
                                                    onClick={() => setStepIndex(idx)}
                                                    aria-label={`Go to step ${idx + 1}`}
                                                    className={`h-2 rounded-full transition-all cursor-pointer ${
                                                        idx === stepIndex
                                                            ? 'w-6 bg-primary'
                                                            : 'w-2 bg-border hover:bg-accent/50'
                                                    }`}
                                                />
                                            ))}
                                        </div>

                                        {/* Controls */}
                                        <div className="flex items-center justify-between gap-3 pt-2 border-t border-border">
                                            <button
                                                type="button"
                                                onClick={handleClose}
                                                className="text-xs font-semibold text-fg-muted hover:text-fg transition cursor-pointer"
                                            >
                                                Skip tour
                                            </button>

                                            <div className="flex items-center gap-2">
                                                {!isFirst && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                                                        className="inline-flex items-center gap-1 rounded-lg border border-border px-3.5 py-2 text-xs font-semibold text-fg hover:bg-bg transition cursor-pointer"
                                                    >
                                                        <ArrowLeft size={14} />
                                                        Back
                                                    </button>
                                                )}

                                                {isLast ? (
                                                    <button
                                                        type="button"
                                                        onClick={handleClose}
                                                        className="inline-flex items-center gap-1.5 rounded-lg bg-primary text-[#2b1d12] px-5 py-2 text-xs font-bold hover:opacity-90 transition cursor-pointer"
                                                    >
                                                        <CheckCircle2 size={15} />
                                                        Got It — Let&apos;s Start!
                                                    </button>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setStepIndex((i) => Math.min(steps.length - 1, i + 1))
                                                        }
                                                        className="inline-flex items-center gap-1 rounded-lg bg-primary text-[#2b1d12] px-4 py-2 text-xs font-bold hover:opacity-90 transition cursor-pointer"
                                                    >
                                                        Next
                                                        <ArrowRight size={14} />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>,
                    document.body
                )}
        </>
    );
};

export default OnboardingTour;
