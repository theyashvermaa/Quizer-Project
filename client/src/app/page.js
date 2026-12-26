import Link from 'next/link';

import InteractiveBackground from '@/components/InteractiveBackground';
import ThemeToggle from '@/components/ThemeToggle';

export default function Home() {
    return (
        <main className="relative min-h-screen flex flex-col items-center justify-center px-6 text-fg">

            {/* Animated Background */}
            <InteractiveBackground />

            {/* Theme Toggle */}
            <div className="absolute top-6 right-6 z-10">
                <ThemeToggle />
            </div>

            {/* Hero Section */}
            <div className="relative z-10 text-center max-w-2xl">

                {/* Brand */}
                <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight">
                    Quizer
                    <span className="text-primary">.</span>
                </h1>

                {/* Tagline */}
                <p className="mt-5 text-lg sm:text-xl text-fg-muted tracking-wide">
                    Create. Assign. Evaluate.
                </p>

                <p className="mt-3 text-sm sm:text-base text-fg-muted max-w-lg mx-auto leading-relaxed">
                    A smarter way to create quizzes, manage groups,
                    and evaluate student performance — all in one place.
                </p>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-9">

                    <Link
                        href="/login"
                        className="w-full sm:w-auto px-8 py-3 rounded-xl bg-primary text-[#2b1d12] font-semibold text-center hover:opacity-90 hover:scale-105 transition-all duration-200 shadow-lg"
                    >
                        Sign In
                    </Link>

                    <Link
                        href="/register"
                        className="w-full sm:w-auto px-8 py-3 rounded-xl border border-border bg-surface/70 backdrop-blur-md text-fg font-semibold text-center hover:bg-surface transition-all duration-200"
                    >
                        Get Started
                    </Link>

                </div>

            </div>

            {/* Footer */}
            <p className="absolute bottom-6 text-xs text-fg-muted">
                © {new Date().getFullYear()} Quizer. All rights reserved.
            </p>

        </main>
    );
}
