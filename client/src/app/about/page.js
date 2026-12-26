'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Users, KeyRound, Clock, ShieldCheck, BarChart3, Sparkles } from 'lucide-react';

import InteractiveBackground from '@/components/InteractiveBackground';
import Navbar from '@/components/Navbar';

const highlights = [
    {
        title: 'Multi-Group Classrooms',
        description: 'Organize students into batches or teams with private invite codes — one platform for unlimited classrooms.',
        icon: Users,
    },
    {
        title: 'Unique Quiz Access Codes',
        description: 'Every assessment gets its own code so only authorized participants can unlock and affect group averages.',
        icon: KeyRound,
    },
    {
        title: 'Server-Synced Timers',
        description: 'Countdown timers run off the server deadline, auto-saving progress so refreshes never break an attempt.',
        icon: Clock,
    },
    {
        title: 'Smart Proctoring',
        description: 'Built with integrity in mind — tab-switch limits, review flags, and live monitoring workflows.',
        icon: ShieldCheck,
    },
    {
        title: 'Instant Auto-Evaluation',
        description: 'Answers are graded securely on the backend while keeping the answer key hidden from students.',
        icon: BarChart3,
    },
    {
        title: 'Clean Exam Experience',
        description: 'Warm, distraction-free interface with Light and Dark themes tailored for long assessments.',
        icon: Sparkles,
    },
];

export default function AboutPage() {
    return (
        <main className="relative min-h-screen flex flex-col text-fg">
            <InteractiveBackground />
            <Navbar />

            <section className="relative z-10 flex-1 max-w-6xl mx-auto px-6 py-12 space-y-10">
                <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45 }}
                    className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl shadow-xl p-8 sm:p-10 text-center max-w-3xl mx-auto"
                >
                    <p className="text-xs font-semibold tracking-wider text-accent uppercase mb-2">
                        About Quizer
                    </p>
                    <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
                        Create. Assign. Evaluate<span className="text-primary">.</span>
                    </h1>
                    <p className="mt-4 text-fg-muted text-sm sm:text-base leading-relaxed">
                        Quizer is a Quiz &amp; Assessment Management Platform built for teachers, trainers,
                        and organizations who want full control over groups, timing, fairness, and results —
                        not just another personal trivia app.
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {highlights.map((item, index) => {
                        const Icon = item.icon;
                        return (
                            <motion.div
                                key={item.title}
                                initial={{ opacity: 0, y: 18 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.35, delay: index * 0.06 }}
                                className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl p-6 shadow-lg"
                            >
                                <div className="w-11 h-11 rounded-xl bg-primary/20 text-accent flex items-center justify-center mb-4">
                                    <Icon size={22} />
                                </div>
                                <h2 className="text-lg font-bold mb-2">{item.title}</h2>
                                <p className="text-sm text-fg-muted leading-relaxed">
                                    {item.description}
                                </p>
                            </motion.div>
                        );
                    })}
                </div>

                <div className="text-center pt-2">
                    <Link
                        href="/register"
                        className="inline-flex items-center justify-center px-8 py-3 rounded-xl bg-primary text-[#2b1d12] font-semibold hover:opacity-90 transition shadow-lg"
                    >
                        Get Started with Quizer
                    </Link>
                </div>
            </section>
        </main>
    );
}
