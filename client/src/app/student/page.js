
'use client';

import { motion } from 'framer-motion';
import { Users, ClipboardList, FileCheck } from 'lucide-react';

import { useAuth } from '@/context/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import InteractiveBackground from '@/components/InteractiveBackground';
import Navbar from '@/components/Navbar';

const studentFeatures = [
    {
        title: 'Join a Group',
        description: 'Join your classroom or learning group using an invite code shared by your admin.',
        icon: Users
    },
    {
        title: 'Assigned Quizzes',
        description: 'View your assigned quizzes, check deadlines, and attempt available assessments.',
        icon: ClipboardList
    },
    {
        title: 'My Attempts',
        description: 'Review your previous quiz attempts and track your learning progress.',
        icon: FileCheck
    }
];

export default function StudentDashboard() {
    const { user } = useAuth();

    return (
        <ProtectedRoute allowedRoles={['student']}>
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
                        <p className="text-sm text-primary font-semibold mb-2">
                            STUDENT DASHBOARD
                        </p>

                        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
                            Welcome, {user?.name}!
                        </h1>

                        <p className="text-fg-muted mt-3">
                            Your learning journey starts here. Join groups, complete quizzes, and track your progress.
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {studentFeatures.map((feature, index) => {
                            const Icon = feature.icon;

                            return (
                                <motion.div
                                    key={feature.title}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                        duration: 0.45,
                                        delay: index * 0.12
                                    }}
                                    className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl p-6 shadow-lg hover:-translate-y-1 transition-transform"
                                >
                                    <div className="w-12 h-12 rounded-xl bg-primary/15 text-primary flex items-center justify-center mb-5">
                                        <Icon size={24} />
                                    </div>

                                    <h2 className="text-xl font-bold mb-3">
                                        {feature.title}
                                    </h2>

                                    <p className="text-sm text-fg-muted leading-relaxed">
                                        {feature.description}
                                    </p>
                                </motion.div>
                            );
                        })}
                    </div>

                </section>
            </main>
        </ProtectedRoute>
    );
}