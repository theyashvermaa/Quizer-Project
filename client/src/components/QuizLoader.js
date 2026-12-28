'use client';

import { motion } from 'framer-motion';
import BrandLogo from '@/components/BrandLogo';

const OPTIONS = ['A', 'B', 'C', 'D'];

const QuizLoader = ({ label = 'Loading...', fullScreen = false }) => {
    const content = (
        <div className="flex flex-col items-center justify-center gap-4 py-12">
            {/* Subtle pulsing brand mark */}
            <motion.div
                animate={{ scale: [1, 1.06, 1] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            >
                <BrandLogo size={52} />
            </motion.div>

            {/* Animated MCQ Option Tiles */}
            <div className="flex items-center gap-2.5">
                {OPTIONS.map((letter, index) => (
                    <motion.div
                        key={letter}
                        className="w-10 h-10 rounded-xl border border-border bg-surface text-accent font-extrabold text-sm flex items-center justify-center shadow-md"
                        animate={{
                            y: [0, -10, 0],
                            backgroundColor: [
                                'var(--surface)',
                                'var(--primary)',
                                'var(--surface)',
                            ],
                            color: [
                                'var(--accent)',
                                '#2b1d12',
                                'var(--accent)',
                            ],
                            scale: [1, 1.08, 1],
                        }}
                        transition={{
                            duration: 1.2,
                            repeat: Infinity,
                            delay: index * 0.16,
                            ease: 'easeInOut',
                        }}
                    >
                        {letter}
                    </motion.div>
                ))}
            </div>

            {/* Subtle animated loading bar */}
            <div className="w-44 h-1.5 rounded-full bg-border/60 overflow-hidden">
                <motion.div
                    className="h-full w-1/3 rounded-full bg-gradient-to-r from-[#eab308] to-[#6f4e37]"
                    animate={{ x: ['-100%', '300%'] }}
                    transition={{
                        duration: 1.3,
                        repeat: Infinity,
                        ease: 'easeInOut',
                    }}
                />
            </div>

            {label && (
                <p className="text-sm font-medium text-fg-muted tracking-wide">
                    {label}
                </p>
            )}
        </div>
    );

    if (fullScreen) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-bg text-fg px-4">
                {content}
            </div>
        );
    }

    return content;
};

export default QuizLoader;
