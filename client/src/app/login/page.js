
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

import { useAuth } from '@/context/AuthContext';
import InteractiveBackground from '@/components/InteractiveBackground';
import Navbar from '@/components/Navbar';
import PasswordInput from '@/components/PasswordInput';
import BrandLogo from '@/components/BrandLogo';

export default function LoginPage() {

    const router = useRouter();
    const { login } = useAuth();

    // Form states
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
            const user = await login(email, password);

            // Redirect according to user role
            router.push(
                user.role === 'admin' ? '/admin' : '/student'
            );

        } catch (err) {
            setError(
                err.response?.data?.message || 'Login failed'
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

            {/* Login Card */}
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
                        Welcome Back
                    </h1>

                    <p className="text-fg-muted mt-2 text-sm">
                        Sign In To Continue To Quizer
                    </p>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600">
                        {error}
                    </div>
                )}

                {/* Login Form */}
                <form onSubmit={handleSubmit} className="space-y-5">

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
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            autoComplete="current-password"
                        />
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full rounded-lg bg-primary text-[#2b1d12] font-semibold py-3 hover:opacity-90 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {submitting ? 'Signing in...' : 'Sign In'}
                    </button>

                </form>

                {/* Register Link */}
                <p className="text-center text-sm text-fg-muted mt-7">
                    Don't have an account?{' '}
                    <Link
                        href="/register"
                        className="text-accent font-semibold hover:underline"
                    >
                        Create Account
                    </Link>
                </p>

            </motion.div>

            </div>

        </main>
    );
}
