'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useScroll, useSpring } from 'framer-motion';
import {
    Users,
    KeyRound,
    Clock,
    ShieldCheck,
    BarChart3,
    Sparkles,
    Mail,
    MessageSquare,
    CheckCircle2,
    Send,
    ChevronDown,
    Zap,
    ArrowRight,
} from 'lucide-react';

import { useAuth } from '@/context/AuthContext';
import InteractiveBackground from '@/components/InteractiveBackground';
import Navbar from '@/components/Navbar';
import BrandLogo from '@/components/BrandLogo';
import InteractiveTitle from '@/components/InteractiveTitle';
import CurrentYear from '@/components/CurrentYear';
import ScrollReveal from '@/components/ScrollReveal';

const highlights = [
    {
        title: 'Multi-Group Classrooms',
        description:
            'Organize Students Into Batches Or Teams With Private Invite Codes — One Platform For Unlimited Classrooms.',
        icon: Users,
    },
    {
        title: 'Unique Quiz Access Codes',
        description:
            'Every Assessment Gets Its Own Code So Only Authorized Participants Can Unlock And Affect Group Averages.',
        icon: KeyRound,
    },
    {
        title: 'Server-Synced Timers',
        description:
            'Countdown Timers Run Off The Server Deadline, Auto-Saving Progress So Refreshes Never Break An Attempt.',
        icon: Clock,
    },
    {
        title: 'Smart Proctoring',
        description:
            'Built With Integrity In Mind — Tab-Switch Limits, Review Flags, And Live Monitoring Workflows.',
        icon: ShieldCheck,
    },
    {
        title: 'Instant Auto-Evaluation',
        description:
            'Answers Are Graded Securely On The Backend While Keeping The Answer Key Hidden From Students.',
        icon: BarChart3,
    },
    {
        title: 'Clean Exam Experience',
        description:
            'Warm, Distraction-Free Interface With Light And Dark Themes Tailored For Long Assessments.',
        icon: Sparkles,
    },
];

const HomeSPA = () => {
    const { user, loading: authLoading } = useAuth();
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, {
        stiffness: 300,
        damping: 35,
        restDelta: 0.001,
    });

    // Contact form state
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [botcheck, setBotcheck] = useState(false);
    const [sending, setSending] = useState(false);
    const [contactError, setContactError] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const handleContactSubmit = async (e) => {
        e.preventDefault();
        setContactError('');

        if (botcheck) return;

        const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY;
        if (!accessKey) {
            setContactError('Email Service Is Not Configured Yet.');
            return;
        }

        setSending(true);

        try {
            const response = await fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify({
                    access_key: accessKey,
                    subject: `[Quizer Contact] Message From ${name.trim()}`,
                    from_name: 'Quizer Contact',
                    name: name.trim(),
                    email: email.trim(),
                    replyto: email.trim(),
                    message: message.trim(),
                    botcheck: false,
                }),
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || 'Could Not Send Message. Please Try Again.');
            }

            setSubmitted(true);
            setName('');
            setEmail('');
            setMessage('');
            setBotcheck(false);
        } catch (err) {
            setContactError(
                err.message || 'Could Not Send Message. Please Try Again.'
            );
        } finally {
            setSending(false);
        }
    };

    return (
        <main className="relative min-h-screen flex flex-col text-fg overflow-x-clip">
            <InteractiveBackground />

            {/* Sticky Navbar + live scroll progress line */}
            <div className="sticky top-0 z-30">
                <Navbar />
                <motion.div
                    style={{ scaleX }}
                    className="h-[3px] origin-left bg-gradient-to-r from-[#eab308] via-[#facc15] to-[#6f4e37] pointer-events-none"
                    aria-hidden="true"
                />
            </div>

            {/* ================= HOME SECTION ================= */}
            <section
                id="home"
                className="relative z-10 min-h-[calc(100vh-88px)] flex flex-col justify-center max-w-7xl mx-auto w-full px-6 py-10 lg:py-12 scroll-mt-24"
            >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
                    {/* Left Column — Editorial Hero Copy & Actions */}
                    <div className="lg:col-span-6 text-center lg:text-left">
                        {/* Per-letter 3D Interactive Title */}
                        <InteractiveTitle
                            text="Quizer."
                            className="text-6xl sm:text-7xl xl:text-8xl font-extrabold tracking-tight leading-none"
                        />

                        {/* Tagline with hand-drawn golden underline */}
                        <h1 className="mt-4 text-2xl sm:text-3xl xl:text-4xl font-extrabold tracking-tight text-fg">
                            Create. Assign.{' '}
                            <span className="relative inline-block text-accent">
                                Evaluate.
                                <svg
                                    viewBox="0 0 180 14"
                                    fill="none"
                                    aria-hidden="true"
                                    className="absolute -bottom-2 left-0 w-full h-3 text-primary"
                                >
                                    <path
                                        d="M2 10C45 3 135 2 178 9"
                                        stroke="currentColor"
                                        strokeWidth="4"
                                        strokeLinecap="round"
                                    />
                                </svg>
                            </span>
                        </h1>

                        <p className="mt-6 text-sm sm:text-base text-fg-muted max-w-lg mx-auto lg:mx-0 leading-relaxed">
                            A Free Online Quiz Maker For Schools, Teachers &amp; Teams — Create Timed Quizzes,
                            Manage Classroom Groups, And Evaluate Student Performance With Live Proctoring.
                        </p>

                        {!authLoading && user && (
                            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/80 backdrop-blur-md px-4 py-1.5 text-xs font-semibold text-accent mt-6 shadow-sm">
                                <Sparkles size={13} />
                                <span>Welcome Back, {user.name}</span>
                            </div>
                        )}

                        {/* Role-Aware CTAs */}
                        <div
                            className={`flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 min-h-[52px] ${
                                user && !authLoading ? 'mt-4' : 'mt-8'
                            }`}
                        >
                            {authLoading ? (
                                <div className="h-[50px] w-72 rounded-xl bg-surface/40 border border-border/50 skeleton-shimmer" />
                            ) : user?.role === 'admin' ? (
                                <>
                                    <Link
                                        href="/admin"
                                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-primary text-[#2b1d12] font-bold hover:opacity-90 hover:scale-105 transition-all duration-200 shadow-lg"
                                    >
                                        Go To Dashboard
                                        <ArrowRight size={17} />
                                    </Link>

                                    <Link
                                        href="/admin/quizzes/new"
                                        className="w-full sm:w-auto px-7 py-3 rounded-full border border-border bg-surface/80 backdrop-blur-md text-fg font-semibold text-center hover:bg-surface transition-all duration-200"
                                    >
                                        Create A Quiz
                                    </Link>
                                </>
                            ) : user ? (
                                <>
                                    <Link
                                        href="/student"
                                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-primary text-[#2b1d12] font-bold hover:opacity-90 hover:scale-105 transition-all duration-200 shadow-lg"
                                    >
                                        Go To Dashboard
                                        <ArrowRight size={17} />
                                    </Link>

                                    <Link
                                        href="/student/quizzes"
                                        className="w-full sm:w-auto px-7 py-3 rounded-full border border-border bg-surface/80 backdrop-blur-md text-fg font-semibold text-center hover:bg-surface transition-all duration-200"
                                    >
                                        My Quizzes
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <Link
                                        href="/register"
                                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-primary text-[#2b1d12] font-bold hover:opacity-90 hover:scale-105 transition-all duration-200 shadow-lg"
                                    >
                                        Get Started
                                        <ArrowRight size={17} />
                                    </Link>

                                    <Link
                                        href="/login"
                                        className="w-full sm:w-auto px-7 py-3 rounded-full border border-border bg-surface/80 backdrop-blur-md text-fg font-semibold text-center hover:bg-surface transition-all duration-200"
                                    >
                                        Sign In
                                    </Link>
                                </>
                            )}
                        </div>

                        {/* 3 Mini Feature Cards */}
                        <div className="grid grid-cols-3 gap-3 mt-9 max-w-lg mx-auto lg:mx-0">
                            <div className="rounded-2xl border border-border bg-surface/85 backdrop-blur-md p-3.5 text-left shadow-md">
                                <Zap size={18} className="text-primary mb-2" />
                                <p className="text-xs font-bold text-fg leading-snug">
                                    Create Quizzes In Minutes
                                </p>
                            </div>
                            <div className="rounded-2xl border border-border bg-surface/85 backdrop-blur-md p-3.5 text-left shadow-md">
                                <Users size={18} className="text-accent mb-2" />
                                <p className="text-xs font-bold text-fg leading-snug">
                                    Manage Groups &amp; Batches
                                </p>
                            </div>
                            <div className="rounded-2xl border border-border bg-surface/85 backdrop-blur-md p-3.5 text-left shadow-md">
                                <BarChart3 size={18} className="text-green-600 mb-2" />
                                <p className="text-xs font-bold text-fg leading-snug">
                                    Track Results With Analytics
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Right Column — Real Student Photo + Floating Quizer Preview Cards */}
                    <div className="lg:col-span-6 relative pt-4 pb-6 px-2 sm:px-6 lg:px-0">
                        {/* Warm Decorative Backdrop Glow */}
                        <div
                            aria-hidden="true"
                            className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-tr from-primary/25 via-transparent to-accent/20 blur-2xl pointer-events-none"
                        />

                        {/* Student Photo Frame */}
                        <div className="relative rounded-3xl overflow-hidden border-2 border-border shadow-2xl bg-surface aspect-[16/10]">
                            <Image
                                src="/hero-student.jpg"
                                alt="Student taking a timed online quiz on Quizer"
                                fill
                                priority
                                sizes="(max-width: 1024px) 100vw, 50vw"
                                className="object-cover object-center"
                            />
                            {/* Soft warm vignette so photo blends nicely into both Light & Dark themes */}
                            <div
                                aria-hidden="true"
                                className="absolute inset-0 bg-gradient-to-t from-[#1f160f]/35 via-transparent to-transparent pointer-events-none"
                            />
                        </div>

                        {/* Floating Mini MCQ Card (Top Left) */}
                        <motion.div
                            animate={{ y: [0, -8, 0] }}
                            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                            className="hidden sm:block absolute -top-4 -left-2 xl:-left-8 w-52 rounded-2xl border border-border bg-surface/95 backdrop-blur-md shadow-2xl p-3.5 -rotate-3"
                        >
                            <p className="text-[11px] font-bold text-fg mb-2">
                                Q. What Is The Output?
                            </p>
                            <div className="space-y-1 text-[10px]">
                                <div className="flex items-center gap-1.5 text-fg-muted">
                                    <span className="w-2.5 h-2.5 rounded-full border border-border inline-block" />
                                    A) 5
                                </div>
                                <div className="flex items-center gap-1.5 font-bold text-fg rounded-md bg-primary/20 px-1.5 py-0.5">
                                    <span className="w-2.5 h-2.5 rounded-full bg-primary inline-block" />
                                    B) 10
                                </div>
                                <div className="flex items-center gap-1.5 text-fg-muted">
                                    <span className="w-2.5 h-2.5 rounded-full border border-border inline-block" />
                                    C) 15
                                </div>
                            </div>
                            <div className="mt-2.5 flex justify-end">
                                <span className="rounded-full bg-primary text-[#2b1d12] text-[9px] font-bold px-2.5 py-0.5">
                                    Next →
                                </span>
                            </div>
                        </motion.div>

                        {/* Floating Mini Exam Sheet / A+ Card (Bottom Right) */}
                        <motion.div
                            animate={{ y: [0, 8, 0] }}
                            transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
                            className="hidden sm:block absolute -bottom-2 -right-2 xl:-right-6 w-40 rounded-2xl border border-border bg-surface/95 backdrop-blur-md shadow-2xl p-3.5 rotate-3"
                        >
                            <p className="text-[10px] font-extrabold uppercase tracking-wider text-accent mb-2">
                                Exam Sheet
                            </p>
                            <div className="space-y-1.5 mb-2">
                                <div className="h-1.5 w-full rounded bg-border" />
                                <div className="h-1.5 w-4/5 rounded bg-border" />
                                <div className="h-1.5 w-3/5 rounded bg-border" />
                            </div>
                            <div className="flex justify-end">
                                <span className="w-10 h-10 rounded-full border-2 border-red-600/80 text-red-600 font-extrabold text-sm flex items-center justify-center -rotate-6">
                                    A+
                                </span>
                            </div>
                        </motion.div>
                    </div>
                </div>

                {/* Gentle Scroll Cue */}
                <a
                    href="#about"
                    aria-label="Scroll to About section"
                    className="mt-10 lg:mt-12 mx-auto inline-flex flex-col items-center gap-1 text-xs font-semibold text-fg-muted hover:text-accent transition"
                >
                    <span>Scroll To Explore</span>
                    <motion.span
                        animate={{ y: [0, 6, 0] }}
                        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                    >
                        <ChevronDown size={18} />
                    </motion.span>
                </a>
            </section>

            {/* ================= ABOUT SECTION ================= */}
            <section
                id="about"
                className="relative z-10 max-w-6xl mx-auto w-full px-6 py-20 space-y-12 scroll-mt-24"
            >
                <ScrollReveal direction="scale" offset={['start 95%', 'start 60%']}>
                    <div className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl shadow-xl p-8 sm:p-10 text-center max-w-3xl mx-auto">
                        <p className="text-xs font-semibold tracking-wider text-accent uppercase mb-2">
                            About Quizer
                        </p>
                        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
                            Create. Assign. Evaluate<span className="text-primary">.</span>
                        </h2>
                        <p className="mt-4 text-fg-muted text-sm sm:text-base leading-relaxed">
                            Quizer Is A Quiz &amp; Assessment Management Platform Built For Teachers, Trainers,
                            And Organizations Who Want Full Control Over Groups, Timing, Fairness, And Results —
                            Not Just Another Personal Trivia App.
                        </p>
                    </div>
                </ScrollReveal>

                {/* Feature Cards — scroll-scrubbed individually */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {highlights.map((item, index) => {
                        const Icon = item.icon;
                        const direction = index % 3 === 0 ? 'left' : index % 3 === 2 ? 'right' : 'up';

                        return (
                            <ScrollReveal
                                key={item.title}
                                direction={direction}
                                distance={48}
                                offset={['start 98%', 'start 68%']}
                                className="h-full"
                            >
                                <div className="h-full bg-surface/90 backdrop-blur-md border border-border rounded-2xl p-6 shadow-lg">
                                    <div className="w-11 h-11 rounded-xl bg-primary/20 text-accent flex items-center justify-center mb-4">
                                        <Icon size={22} />
                                    </div>
                                    <h3 className="text-lg font-bold mb-2">{item.title}</h3>
                                    <p className="text-sm text-fg-muted leading-relaxed">
                                        {item.description}
                                    </p>
                                </div>
                            </ScrollReveal>
                        );
                    })}
                </div>

                {/* How It Works — alternating slide-in scrubbed to scroll */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
                    <ScrollReveal direction="left" distance={64} offset={['start 96%', 'start 62%']}>
                        <div className="h-full bg-surface/90 backdrop-blur-md border border-border rounded-2xl p-6 sm:p-8 shadow-xl space-y-4">
                            <p className="text-xs font-bold uppercase tracking-wider text-accent">
                                For Admin / Creators
                            </p>
                            <h3 className="text-2xl font-bold">How To Host A Quiz</h3>
                            <ol className="space-y-3 text-sm text-fg-muted leading-relaxed">
                                <li className="flex gap-3">
                                    <span className="w-6 h-6 rounded-full bg-primary text-[#2b1d12] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">1</span>
                                    <span>Sign Up As <strong className="text-fg">Admin / Creator</strong> And Create A Group Under <strong className="text-fg">Groups</strong>.</span>
                                </li>
                                <li className="flex gap-3">
                                    <span className="w-6 h-6 rounded-full bg-primary text-[#2b1d12] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">2</span>
                                    <span>Share The Group&apos;s <strong className="text-fg">Invite Code</strong> So Students Can Join.</span>
                                </li>
                                <li className="flex gap-3">
                                    <span className="w-6 h-6 rounded-full bg-primary text-[#2b1d12] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">3</span>
                                    <span>Go To <strong className="text-fg">Quizzes → Create Quiz</strong>, Add MCQ Or Numeric Questions (Exact Or Min–Max Range), Set Timer, Deadline, Marks, And Tab-Switch Limit.</span>
                                </li>
                                <li className="flex gap-3">
                                    <span className="w-6 h-6 rounded-full bg-primary text-[#2b1d12] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">4</span>
                                    <span>Click <strong className="text-fg">Publish</strong> And Share The Unique <strong className="text-fg">Quiz Access Code</strong>.</span>
                                </li>
                                <li className="flex gap-3">
                                    <span className="w-6 h-6 rounded-full bg-primary text-[#2b1d12] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">5</span>
                                    <span>Use <strong className="text-fg">Live Proctoring</strong>, Real-Time Bell Alerts, And <strong className="text-fg">Load Analytics</strong> To Monitor And Evaluate Results.</span>
                                </li>
                            </ol>
                        </div>
                    </ScrollReveal>

                    <ScrollReveal direction="right" distance={64} offset={['start 96%', 'start 62%']}>
                        <div className="h-full bg-surface/90 backdrop-blur-md border border-border rounded-2xl p-6 sm:p-8 shadow-xl space-y-4">
                            <p className="text-xs font-bold uppercase tracking-wider text-accent">
                                For Students
                            </p>
                            <h3 className="text-2xl font-bold">How To Attempt A Quiz</h3>
                            <ol className="space-y-3 text-sm text-fg-muted leading-relaxed">
                                <li className="flex gap-3">
                                    <span className="w-6 h-6 rounded-full bg-primary text-[#2b1d12] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">1</span>
                                    <span>Sign Up As <strong className="text-fg">Student</strong>, Open <strong className="text-fg">My Groups</strong>, And Join Using Your Instructor&apos;s <strong className="text-fg">Invite Code</strong>.</span>
                                </li>
                                <li className="flex gap-3">
                                    <span className="w-6 h-6 rounded-full bg-primary text-[#2b1d12] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">2</span>
                                    <span>Open <strong className="text-fg">Quizzes</strong>, Pick An Available Test, And Enter Its Unique <strong className="text-fg">Access Code</strong>.</span>
                                </li>
                                <li className="flex gap-3">
                                    <span className="w-6 h-6 rounded-full bg-primary text-[#2b1d12] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">3</span>
                                    <span>Read The Instructions Carefully And Click <strong className="text-fg">I Agree — Start Quiz</strong> (The Timer Starts Only Then).</span>
                                </li>
                                <li className="flex gap-3">
                                    <span className="w-6 h-6 rounded-full bg-primary text-[#2b1d12] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">4</span>
                                    <span>Keep Camera &amp; Mic ON (Drag Your Preview Anywhere), Avoid Switching Tabs, And Always Return Within <strong className="text-fg">30 Seconds</strong> If You Leave.</span>
                                </li>
                                <li className="flex gap-3">
                                    <span className="w-6 h-6 rounded-full bg-primary text-[#2b1d12] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">5</span>
                                    <span>Answers Auto-Save, Use <strong className="text-fg">Mark For Review</strong> Anytime, Submit Before Time Ends, And View Scores Under <strong className="text-fg">Quizzes</strong> Once Released.</span>
                                </li>
                            </ol>
                        </div>
                    </ScrollReveal>
                </div>
            </section>

            {/* ================= CONTACT SECTION ================= */}
            <section
                id="contact"
                className="relative z-10 max-w-5xl mx-auto w-full px-6 py-20 scroll-mt-24"
            >
                <ScrollReveal direction="up" distance={50} offset={['start 95%', 'start 65%']}>
                    <div className="text-center mb-10">
                        <p className="text-xs font-semibold tracking-wider text-accent uppercase mb-2">
                            Get In Touch
                        </p>
                        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                            Contact Quizer<span className="text-primary">.</span>
                        </h2>
                        <p className="mt-3 text-fg-muted text-sm sm:text-base max-w-xl mx-auto">
                            Have Feedback, Feature Ideas, Or Need Help Setting Up Assessments For Your Class Or Organization? Drop A Message Below.
                        </p>
                    </div>
                </ScrollReveal>

                <div className="grid grid-cols-1 md:grid-cols-5 gap-6 items-start">
                    <ScrollReveal
                        direction="left"
                        distance={56}
                        offset={['start 96%', 'start 65%']}
                        className="md:col-span-2 space-y-4"
                    >
                        <div className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl p-5 shadow-lg flex items-start gap-4">
                            <div className="w-10 h-10 rounded-xl bg-primary/20 text-accent flex items-center justify-center shrink-0">
                                <Mail size={20} />
                            </div>
                            <div>
                                <h3 className="font-bold text-sm">Email Support</h3>
                                <p className="text-sm text-fg-muted mt-0.5">support@quizer.app</p>
                            </div>
                        </div>

                        <div className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl p-5 shadow-lg flex items-start gap-4">
                            <div className="w-10 h-10 rounded-xl bg-primary/20 text-accent flex items-center justify-center shrink-0">
                                <Clock size={20} />
                            </div>
                            <div>
                                <h3 className="font-bold text-sm">Response Time</h3>
                                <p className="text-sm text-fg-muted mt-0.5">Usually Within 24 Hours</p>
                            </div>
                        </div>

                        <div className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl p-5 shadow-lg flex items-start gap-4">
                            <div className="w-10 h-10 rounded-xl bg-primary/20 text-accent flex items-center justify-center shrink-0">
                                <MessageSquare size={20} />
                            </div>
                            <div>
                                <h3 className="font-bold text-sm">Feedback Welcome</h3>
                                <p className="text-sm text-fg-muted mt-0.5">
                                    Share Ideas To Make Quizer Even Better For Teachers And Students.
                                </p>
                            </div>
                        </div>
                    </ScrollReveal>

                    <ScrollReveal
                        direction="right"
                        distance={56}
                        offset={['start 96%', 'start 65%']}
                        className="md:col-span-3"
                    >
                        <div className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl shadow-xl p-6 sm:p-8">
                            {submitted ? (
                                <div className="text-center py-8 space-y-3">
                                    <CheckCircle2 size={46} className="mx-auto text-green-600" />
                                    <h3 className="text-xl font-bold">Message Received!</h3>
                                    <p className="text-sm text-fg-muted max-w-sm mx-auto">
                                        Thanks For Reaching Out. We&apos;ll Get Back To You Soon.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => setSubmitted(false)}
                                        className="mt-2 inline-flex items-center justify-center px-5 py-2.5 rounded-lg border border-border text-sm font-semibold text-fg hover:bg-bg transition cursor-pointer"
                                    >
                                        Send Another Message
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={handleContactSubmit} className="space-y-4">
                                    {/* Honeypot Spam Check */}
                                    <input
                                        type="checkbox"
                                        name="botcheck"
                                        tabIndex={-1}
                                        autoComplete="off"
                                        checked={botcheck}
                                        onChange={(e) => setBotcheck(e.target.checked)}
                                        className="hidden"
                                        aria-hidden="true"
                                    />

                                    <div>
                                        <label htmlFor="contact-name" className="block text-sm font-medium mb-1.5">
                                            Your Name
                                        </label>
                                        <input
                                            id="contact-name"
                                            type="text"
                                            placeholder="Enter your name"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            required
                                            className="w-full rounded-lg border border-border bg-bg px-4 py-2.5 text-fg placeholder:text-fg-muted outline-none focus:ring-2 focus:ring-primary/50 transition"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="contact-email" className="block text-sm font-medium mb-1.5">
                                            Email Address
                                        </label>
                                        <input
                                            id="contact-email"
                                            type="email"
                                            placeholder="you@example.com"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            required
                                            className="w-full rounded-lg border border-border bg-bg px-4 py-2.5 text-fg placeholder:text-fg-muted outline-none focus:ring-2 focus:ring-primary/50 transition"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="contact-message" className="block text-sm font-medium mb-1.5">
                                            Message
                                        </label>
                                        <textarea
                                            id="contact-message"
                                            rows={4}
                                            placeholder="Tell us how we can help..."
                                            value={message}
                                            onChange={(e) => setMessage(e.target.value)}
                                            required
                                            className="w-full rounded-lg border border-border bg-bg px-4 py-2.5 text-fg placeholder:text-fg-muted outline-none focus:ring-2 focus:ring-primary/50 transition resize-none"
                                        />
                                    </div>

                                    {contactError && (
                                        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-600">
                                            {contactError}
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={sending}
                                        className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary text-[#2b1d12] font-semibold py-3 hover:opacity-90 transition disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                        <Send size={16} />
                                        {sending ? 'Sending...' : 'Send Message'}
                                    </button>
                                </form>
                            )}
                        </div>
                    </ScrollReveal>
                </div>
            </section>

            {/* Footer */}
            <footer className="relative z-10 border-t border-border/60 bg-surface/50 backdrop-blur-md">
                <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <a
                        href="#home"
                        className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-fg hover:opacity-90 transition"
                    >
                        <BrandLogo size={38} />
                        <span>
                            Quizer<span className="text-primary">.</span>
                        </span>
                    </a>

                    <p className="text-xs text-fg-muted">
                        © <CurrentYear /> Quizer. All Rights Reserved.
                    </p>
                </div>
            </footer>
        </main>
    );
};

export default HomeSPA;
