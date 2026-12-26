'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';

const BrandLogo = ({ size = 32, className = '' }) => {
    return (
        <motion.span
            className={`inline-flex shrink-0 cursor-pointer ${className}`}
            style={{ perspective: 600, transformStyle: 'preserve-3d' }}
            whileHover={{
                y: -6,
                scale: 1.08,
                rotateX: 10,
                rotateY: -10,
                filter: 'drop-shadow(0 16px 20px rgba(234, 179, 8, 0.35)) drop-shadow(0 8px 10px rgba(52, 35, 23, 0.35))',
            }}
            whileTap={{ y: -2, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 320, damping: 18 }}
        >
            <Image
                src="/logo.png"
                alt="Quizer logo"
                width={size}
                height={size}
                priority
                className="object-contain rounded-lg"
            />
        </motion.span>
    );
};

export default BrandLogo;
