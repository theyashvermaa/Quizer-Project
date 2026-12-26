
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

import { useAuth } from '@/context/AuthContext';
import InteractiveBackground from '@/components/InteractiveBackground';
import Navbar from '@/components/Navbar';

export default function RegisterPage() {

    const router = useRouter();
    const { register } = useAuth();

    // Form states
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setSubmitting(true);

        try {
            await register(name, email, password);

            // All newly registered users start as students
            router.push('/student');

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

                        <input
                            id="password"
                            type="password"
                            placeholder="Create a password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={6}
                            autoComplete="new-password"
                            className="w-full rounded-lg border border-border bg-bg px-4 py-3 text-fg placeholder:text-fg-muted outline-none focus:ring-2 focus:ring-primary/50 transition"
                        />

                        <p className="text-xs text-fg-muted mt-2">
                            Password Must Contain At Least 6 Characters.
                        </p>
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
