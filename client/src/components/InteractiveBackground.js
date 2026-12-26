
'use client';

import { useEffect } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

const InteractiveBackground = () => {

    // 1. Track mouse position
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    // 2. Smooth mouse movement
    const smoothX = useSpring(mouseX, {
        stiffness: 60,
        damping: 20
    });

    const smoothY = useSpring(mouseY, {
        stiffness: 60,
        damping: 20
    });

    // 3. Listen for mouse movement
    useEffect(() => {

        const handleMouseMove = (e) => {
            mouseX.set(e.clientX);
            mouseY.set(e.clientY);
        };

        window.addEventListener('mousemove', handleMouseMove);

        // Cleanup event listener
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
        };

    }, [mouseX, mouseY]);

    return (
        <div
            className="fixed inset-0 -z-10 overflow-hidden pointer-events-none transition-colors duration-500"
            style={{ backgroundColor: 'var(--bg)' }}
        >

            {/* Layer 1: Subtle grid */}
            <div
                className="absolute inset-0"
                style={{
                    backgroundImage: `
                        linear-gradient(var(--grid-line) 1px, transparent 1px),
                        linear-gradient(90deg, var(--grid-line) 1px, transparent 1px)
                    `,
                    backgroundSize: '48px 48px'
                }}
            />

            {/* Layer 2: Floating ambient orbs */}

            {/* Primary Yellow Orb */}
            <motion.div
                className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full blur-[90px]"
                style={{
                    backgroundColor: 'var(--orb-1)'
                }}
                animate={{
                    x: [0, 100, 50],
                    y: [0, 80, -30],
                    scale: [1, 1.2, 0.9]
                }}
                transition={{
                    duration: 14,
                    repeat: Infinity,
                    repeatType: 'reverse',
                    ease: 'easeInOut'
                }}
            />

            {/* Brown / Mocha Orb */}
            <motion.div
                className="absolute top-1/3 -right-40 w-[450px] h-[450px] rounded-full blur-[90px]"
                style={{
                    backgroundColor: 'var(--orb-2)'
                }}
                animate={{
                    x: [0, -100, -40],
                    y: [0, 100, -50],
                    scale: [1, 0.9, 1.2]
                }}
                transition={{
                    duration: 16,
                    repeat: Infinity,
                    repeatType: 'reverse',
                    ease: 'easeInOut'
                }}
            />

            {/* Honey / Grey Orb */}
            <motion.div
                className="absolute -bottom-40 left-1/3 w-[400px] h-[400px] rounded-full blur-[90px]"
                style={{
                    backgroundColor: 'var(--orb-3)'
                }}
                animate={{
                    x: [0, 80, -60],
                    y: [0, -80, 40],
                    scale: [1, 1.15, 0.9]
                }}
                transition={{
                    duration: 18,
                    repeat: Infinity,
                    repeatType: 'reverse',
                    ease: 'easeInOut'
                }}
            />

            {/* Layer 3: Mouse-following spotlight */}
            <motion.div
                className="absolute top-0 left-0 w-[450px] h-[450px] rounded-full blur-[75px]"
                style={{
                    x: smoothX,
                    y: smoothY,
                    translateX: '-50%',
                    translateY: '-50%',
                    backgroundColor: 'var(--spotlight)'
                }}
            />

        </div>
    );
};

export default InteractiveBackground;
