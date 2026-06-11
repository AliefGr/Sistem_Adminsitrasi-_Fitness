import React from 'react';
import { motion } from 'framer-motion';
import Wrapper from './Wrapper';
import SectionBadge from './SectionBadge';

const TRAINERS = [
    {
        name: 'Marcus Cole',
        specialty: 'Strength & Conditioning',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBMhsykoyzqpA_3nVdQNapL47FedbvbJkb3zQ6pQ6UxV6PcZhlhJxAxsVbD_0aZUt7qYiulwuT19BFoT-7Ij9zd0FIYUJRPlZkDuZ6MyV3lipIVksc_eqNnL0zqYP2aYr5LpPeT4OC0QBGFAxV5j6q7y5xzHGmbYZ97B6AFkLYGpef2UsuyTvay7XcQxIzy97WhY5nD6faBCLS6w0j5_7tjhjT-V2mM_B1xvjX9BrO4O62fy2n-y5wLu4oRaFk8OaYWD5LWrZ5_2N0m',
    },
    {
        name: 'Sasha Vega',
        specialty: 'Hypertrophy & Aesthetics',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBa_9VIte-IEOkqjI614rrfxk87zHdbE7zq0xAFOkbR238CGoTCqkVwrY5WXxWGhBnaZCaltLei3uZSPoA0anfa5FzxxYPHQVNQtXvlBHCb9ZID_l3sSeR-A1-fQVVnC3M3SumVmUaHEqT1PLDSJ5DF_S2Kx_ocvD6uepvC-2Q6e_S59shmqWRIukpNvRtYbuunb5RYMr-k3npn_n-DIpoB-UmDW8UUQEGkn1F6Z-QcpLo4-Nw-O4zXozHZM2zJ_uoG7KokjI58-_NE',
    },
    {
        name: 'Ryker Kane',
        specialty: 'Athletic Performance',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCEZzhzZlr0tXkiCFI8eMeoESuYFNOKjh1THYPMtPVb3sr21Y5mj76YBkpcOHcFYDPBi40bcxGXb2c18Ffj7i8wf3lliFXRcrsADXOrStvZVtNNtfT7rc7S3qhPmBA3KBm29n2zqIwKZc4rhObgWjEzWulLHj4iOzx0j8FD1X7KxbfW3AUStUJV6MZNdB40ddo51AFEUMchJoi8OaQF7AVUcT4AzCV7NymXBK8vZfLQBhPOYmavBshy7HkfHOkbD3nzaq_7NBk8nCSQ',
    },
];

const Testimonials: React.FC = () => {
    return (
        <section id="testimonials" className="w-full py-16 lg:py-32 relative overflow-hidden bg-[#0A0A0A]">
            <Wrapper>
                <div className="mb-16 text-left">
                    <motion.p
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                        className="text-[#F97316] font-bold uppercase tracking-widest text-xs mb-2"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                        • Meet the crew
                    </motion.p>
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                        className="text-5xl md:text-6xl"
                        style={{ fontFamily: "'Bebas Neue', cursive", letterSpacing: '0.05em' }}
                    >
                        ELITE <span className="text-[#F97316]">TRAINERS</span>
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className="text-gray-500 mt-2 text-xs font-bold uppercase tracking-wide"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                        Certified, decorated, and obsessed with your progress.
                    </motion.p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                    {TRAINERS.map((trainer, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: 0.3 + index * 0.15 }}
                            className="group"
                        >
                            <div className="relative overflow-hidden aspect-[4/5] bg-black mb-6">
                                <img
                                    alt={trainer.name}
                                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition duration-500 group-hover:scale-105"
                                    src={trainer.image}
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
                                <div className="absolute bottom-6 left-6">
                                    <span className="text-[10px] font-bold text-[#F97316] uppercase tracking-widest" style={{ fontFamily: "'Inter', sans-serif" }}>
                                        Ex / Coach
                                    </span>
                                    <h3 className="text-3xl text-white" style={{ fontFamily: "'Bebas Neue', cursive" }}>
                                        {trainer.name}
                                    </h3>
                                    <p className="text-[10px] text-gray-400 uppercase tracking-widest mt-1" style={{ fontFamily: "'Inter', sans-serif" }}>
                                        {trainer.specialty}
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </Wrapper>
        </section>
    );
};

export default Testimonials;
