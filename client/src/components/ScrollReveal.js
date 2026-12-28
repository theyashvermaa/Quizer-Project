'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

/**
 * Scroll-scrubbed transition component.
 * Progress follows scroll position 1:1 — if the user stops scrolling,
 * the animation freezes at that exact point; scrolling back reverses it.
 */
const ScrollReveal = ({
    children,
    className = '',
    direction = 'up', // 'up' | 'left' | 'right' | 'scale'
    distance = 60,
    offset = ['start 95%', 'start 52%'],
}) => {
    const ref = useRef(null);

    const { scrollYProgress } = useScroll({
        target: ref,
        offset,
    });

    const opacity = useTransform(scrollYProgress, [0, 0.85, 1], [0.05, 0.92, 1]);
    const y = useTransform(
        scrollYProgress,
        [0, 1],
        direction === 'up' ? [distance, 0] : [0, 0]
    );
    const x = useTransform(
        scrollYProgress,
        [0, 1],
        direction === 'left'
            ? [-distance, 0]
            : direction === 'right'
              ? [distance, 0]
              : [0, 0]
    );
    const scale = useTransform(
        scrollYProgress,
        [0, 1],
        direction === 'scale' ? [0.88, 1] : [0.96, 1]
    );

    return (
        <motion.div
            ref={ref}
            style={{ opacity, x, y, scale }}
            className={`will-change-transform ${className}`}
        >
            {children}
        </motion.div>
    );
};

export default ScrollReveal;
