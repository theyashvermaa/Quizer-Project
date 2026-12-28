
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { GraduationCap, ClipboardList } from 'lucide-react';

import { useAuth } from '@/context/AuthContext';
import InteractiveBackground from '@/components/InteractiveBackground';
import Navbar from '@/components/Navbar';
import PasswordInput from '@/components/PasswordInput';
import PasswordRequirements, { isStrongPassword } from '@/components/PasswordRequirements';
import BrandLogo from '@/components/BrandLogo';

export default function RegisterPage() {

    const router = useRouter();
    const { register } = useAuth();

    // Form states
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('student');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');

        if (!isStrongPassword(password)) {
            setError('Please meet all password requirements below.');
            return;
        }

        setSubmitting(true);

        try {
            const user = await register(name, email, password, role);

            // Redirect according to the selected role
            router.push(user.role === 'admin' ? '/admin' : '/student');

        } catch (err) {
            setError(
                err.response?.data?.message || 'Registration failed'
            );

        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="relative min-h-screen flex flex-col text-fg">

            {/* Animated background */}
            <InteractiveBackground />

            {/* Top Navbar */}
            <Navbar />

            {/* Centered Form Wrapper */}
            <div className="relative z-10 flex-1 flex items-center justify-center px-4 py-10">

            {/* Register Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="relative z-10 w-full max-w-md bg-surface/90 backdrop-blur-md border border-border rounded-2xl shadow-xl p-8"
            >

                {/* Heading */}
                <div className="text-center mb-8">
                    <div className="flex justify-center mb-3">
                        <BrandLogo size={54} />
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        Create Account
                    </h1>

                    <p className="text-fg-muted mt-2 text-sm">
                        Join Quizer And Start Learning
                    </p>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600">
                        {error}
                    </div>
                )}

                {/* Register Form */}
                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* Account Role Selector */}
                    <div>
                        <p className="block text-sm font-medium mb-2">
                            I Am Signing Up As
                        </p>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setRole('student')}
                                className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                                    role === 'student'
                                        ? 'border-primary bg-primary/20 text-fg ring-1 ring-primary/50'
                                        : 'border-border bg-bg/60 text-fg-muted hover:text-fg hover:bg-bg'
                                }`}
                            >
                                <GraduationCap
                                    size={20}
                                    className={role === 'student' ? 'text-accent mb-1.5' : 'mb-1.5'}
                                />
                                <p className="text-sm font-bold text-fg leading-tight">
                                    Student
                                </p>
                                <p className="text-[11px] text-fg-muted mt-0.5 leading-snug">
                                    Join Groups &amp; Attempt Quizzes
                                </p>
                            </button>

                            <button
                                type="button"
                                onClick={() => setRole('admin')}
                                className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                                    role === 'admin'
                                        ? 'border-primary bg-primary/20 text-fg ring-1 ring-primary/50'
                                        : 'border-border bg-bg/60 text-fg-muted hover:text-fg hover:bg-bg'
                                }`}
                            >
                                <ClipboardList
                                    size={20}
                                    className={role === 'admin' ? 'text-accent mb-1.5' : 'mb-1.5'}
                                />
                                <p className="text-sm font-bold text-fg leading-tight">
                                    Admin / Creator
                                </p>
                                <p className="text-[11px] text-fg-muted mt-0.5 leading-snug">
                                    Create Groups &amp; Host Quizzes
                                </p>
                            </button>
                        </div>
                    </div>

                    {/* Name */}
                    <div>
                        <label
                            htmlFor="name"
                            className="block text-sm font-medium mb-2"
                        >
                            Full Name
                        </label>

                        <input
                            id="name"
                            type="text"
                            placeholder="Your full name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            autoComplete="name"
                            className="w-full rounded-lg border border-border bg-bg px-4 py-3 text-fg placeholder:text-fg-muted outline-none focus:ring-2 focus:ring-primary/50 transition"
                        />
                    </div>

                    {/* Email */}
                    <div>
                        <label
                            htmlFor="email"
                            className="block text-sm font-medium mb-2"
                        >
                            Email Address
                        </label>

                        <input
                            id="email"
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            autoComplete="email"
                            className="w-full rounded-lg border border-border bg-bg px-4 py-3 text-fg placeholder:text-fg-muted outline-none focus:ring-2 focus:ring-primary/50 transition"
                        />
                    </div>

                    {/* Password */}
                    <div>
                        <label
                            htmlFor="password"
                            className="block text-sm font-medium mb-2"
                        >
                            Password
                        </label>

                        <PasswordInput
                            id="password"
                            placeholder="Create a strong password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={8}
                            autoComplete="new-password"
                        />

                        <PasswordRequirements password={password} />
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full rounded-lg bg-primary text-[#2b1d12] font-semibold py-3 hover:opacity-90 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {submitting ? 'Creating Account...' : 'Create Account'}
                    </button>

                </form>

                {/* Login Link */}
                <p className="text-center text-sm text-fg-muted mt-7">
                    Already Have An Account?{' '}
                    <Link
                        href="/login"
                        className="text-accent font-semibold hover:underline"
                    >
                        Sign In
                    </Link>
                </p>

            </motion.div>

            </div>

        </main>
    );
}
