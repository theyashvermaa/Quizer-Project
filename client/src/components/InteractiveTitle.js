'use client';

import { motion } from 'framer-motion';

const InteractiveTitle = ({ text = 'Quizer.', className = '' }) => {
    const letters = text.split('');

    return (
        <h1
            className={`inline-flex items-baseline cursor-default select-none ${className}`}
            style={{ perspective: 600 }}
        >
            {letters.map((char, index) => {
                const isDot = char === '.';

                return (
                    <motion.span
                        key={`${char}-${index}`}
                        className={`inline-block ${isDot ? 'text-primary' : ''}`}
                        style={{ transformStyle: 'preserve-3d' }}
                        whileHover={{
                            y: -12,
                            scale: 1.18,
                            rotateX: 12,
                            rotateY: -8,
                            color: 'var(--primary)',
                            filter: 'drop-shadow(0 12px 14px rgba(234, 179, 8, 0.35)) drop-shadow(0 4px 6px rgba(52, 35, 23, 0.3))',
                        }}
                        transition={{
                            type: 'spring',
                            stiffness: 420,
                            damping: 14,
                        }}
                    >
                        {char === ' ' ? '\u00A0' : char}
                    </motion.span>
                );
            })}
        </h1>
    );
};

export default InteractiveTitle;
