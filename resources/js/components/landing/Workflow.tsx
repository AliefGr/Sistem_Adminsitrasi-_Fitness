import React from 'react';
import { motion } from 'framer-motion';
import Wrapper from './Wrapper';
import SectionBadge from './SectionBadge';

const TRANSFORMATIONS = [
    {
        emoji: '🏆',
        stat: '-30 LBS',
        period: '12 WEEKS',
        quote: '"I\'m finally the strongest version of myself."',
        name: '— Marcus T.',
    },
    {
        emoji: '🏆',
        stat: '+15 LBS',
        period: 'MUSCLE / 6 MONTHS',
        quote: '"Real coaching. Real gains. No shortcuts."',
        name: '— David R.',
    },
    {
        emoji: '🏆',
        stat: '-25%',
        period: 'BODY FAT',
        quote: '"I came for results, I stayed for the family."',
        name: '— Elena K.',
    },
    {
        emoji: '🏆',
        stat: '+200%',
        period: 'STRENGTH',
        quote: '"My deadlift went from 225 to 545. Insane."',
        name: '— Jordan A.',
    },
];

const Workflow: React.FC = () => {
    return (
        <section id="workflow" className="w-full py-16 lg:py-24 relative border-y border-white/5">
            <Wrapper>
                <div className="mb-12">
                    <motion.p
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                        className="text-[#F97316] font-bold uppercase tracking-widest text-xs mb-2"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                        Real Results
                    </motion.p>
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                        className="text-5xl md:text-6xl"
                        style={{ fontFamily: "'Bebas Neue', cursive", letterSpacing: '0.05em' }}
                    >
                        TRANS<span className="text-[#F97316]">FORMATIONS</span>
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className="text-gray-500 mt-2 text-xs font-bold uppercase tracking-wide"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                        Numbers don't lie. Sweat doesn't lie. These are the receipts.
                    </motion.p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
                    {TRANSFORMATIONS.map((item, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: 0.3 + index * 0.1 }}
                            className="border-l border-white/10 pl-6 py-4"
                        >
                            <div className="text-[#F97316] mb-2 text-xl italic">{item.emoji}</div>
                            <div className="text-5xl mb-1 text-white" style={{ fontFamily: "'Bebas Neue', cursive" }}>{item.stat}</div>
                            <div className="text-[10px] uppercase font-bold text-gray-500 tracking-widest mb-6" style={{ fontFamily: "'Inter', sans-serif" }}>{item.period}</div>
                            <p className="text-sm italic text-gray-400 font-light leading-relaxed" style={{ fontFamily: "'Inter', sans-serif" }}>{item.quote}</p>
                            <p className="text-[10px] uppercase font-bold text-white tracking-widest mt-4" style={{ fontFamily: "'Inter', sans-serif" }}>{item.name}</p>
                        </motion.div>
                    ))}
                </div>
            </Wrapper>
        </section>
    );
};

export default Workflow;
