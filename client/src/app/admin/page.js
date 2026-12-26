
'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Users, ClipboardList, Activity, ArrowRight } from 'lucide-react';

import { useAuth } from '@/context/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import InteractiveBackground from '@/components/InteractiveBackground';
import Navbar from '@/components/Navbar';

const ADMIN_ROLES = ['admin'];

const adminFeatures = [
    {
        title: 'Groups',
        description: 'Create and manage student groups, invite members, and organize your classrooms.',
        icon: Users,
        href: '/admin/groups'
    },
    {
        title: 'Quizzes',
        description: 'Create quizzes, assign them to groups, and manage deadlines and results.',
        icon: ClipboardList,
        href: '/admin/quizzes'
    },
    {
        title: 'Live Proctoring & Analytics',
        description: 'Monitor quiz activity and analyze student performance and attempts.',
        icon: Activity,
        href: '/admin/quizzes'
    }
];

export default function AdminDashboard() {
    const { user } = useAuth();

    return (
        <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <main className="relative min-h-screen text-fg">
                <InteractiveBackground />
                <Navbar />

                <section className="relative z-10 max-w-7xl mx-auto px-6 py-12">

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45 }}
                        className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl shadow-xl p-8 mb-10"
                    >
                        <p className="text-sm text-accent font-semibold mb-2">
                            ADMIN DASHBOARD
                        </p>

                        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
                            Welcome back, {user?.name}!
                        </h1>

                        <p className="text-fg-muted mt-3">
                            Manage your groups, create quizzes, and track student performance from one place.
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {adminFeatures.map((feature, index) => {
                            const Icon = feature.icon;
                            const cardContent = (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                        duration: 0.45,
                                        delay: index * 0.12
                                    }}
                                    className="h-full bg-surface/90 backdrop-blur-md border border-border rounded-2xl p-6 shadow-lg hover:-translate-y-1 transition-transform flex flex-col justify-between"
                                >
                                    <div>
                                        <div className="w-12 h-12 rounded-xl bg-primary/20 text-accent flex items-center justify-center mb-5">
                                            <Icon size={24} />
                                        </div>

                                        <h2 className="text-xl font-bold mb-3">
                                            {feature.title}
                                        </h2>

                                        <p className="text-sm text-fg-muted leading-relaxed">
                                            {feature.description}
                                        </p>
                                    </div>

                                    {feature.href ? (
                                        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                                            Open {feature.title}
                                            <ArrowRight size={15} />
                                        </span>
                                    ) : (
                                        <span className="mt-5 inline-block text-xs font-medium text-fg-muted">
                                            Coming next
                                        </span>
                                    )}
                                </motion.div>
                            );

                            return feature.href ? (
                                <Link key={feature.title} href={feature.href} className="block h-full">
                                    {cardContent}
                                </Link>
                            ) : (
                                <div key={feature.title} className="h-full">
                                    {cardContent}
                                </div>
                            );
                        })}
                    </div>

                </section>
            </main>
        </ProtectedRoute>
    );
}
