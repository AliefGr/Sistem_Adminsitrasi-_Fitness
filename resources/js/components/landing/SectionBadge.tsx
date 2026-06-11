import React from 'react';
import { motion } from 'framer-motion';

interface SectionBadgeProps {
    title?: string;
    className?: string;
}

const SectionBadge: React.FC<SectionBadgeProps> = ({ title, className }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className={`relative inline-flex items-center justify-center px-4 py-1.5 rounded-full ${className || ''}`}
            style={{
                boxShadow: 'inset 0 1px 1px 0 rgba(255,255,255,0.15), 0 0 0 1px rgba(255,255,255,0.05)',
            }}
        >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 h-1.5 w-4/5 bg-[#F97316]/40 blur-lg" />
            <span
                className="text-sm font-medium bg-clip-text text-transparent animate-[background-shine_5s_linear_infinite]"
                style={{
                    backgroundImage: 'linear-gradient(110deg, #a3a3a3, 45%, #fafafa, 55%, #a3a3a3)',
                    backgroundSize: '250% 100%',
                    WebkitBackgroundClip: 'text',
                }}
            >
                {title}
            </span>
        </motion.div>
    );
};

export default SectionBadge;
