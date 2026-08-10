import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { ArrowRightIcon } from 'lucide-react';
import Wrapper from './Wrapper';
import type { SharedData } from '@/types';

const Hero: React.FC = () => {
    const { auth } = usePage<SharedData>().props;
    const headline1 = 'PUSH BEYOND';
    const headline2 = 'LIMITS.';
    const description = 'Setiap latihan adalah langkah menuju tubuh yang lebih kuat, kesehatan yang lebih baik, dan rasa percaya diri yang lebih tinggi. Mulailah hari ini dan jadilah versi terbaik dari dirimu.';

    return (
        <section className="relative w-full min-h-screen flex flex-col justify-center items-center pt-24 pb-32 md:pb-36 overflow-hidden bg-[#010104]">
            {/* Background Image (Darkened & low opacity behind grid) */}
            <div className="absolute inset-0 z-0 pointer-events-none select-none">
                <img
                    alt="Gym Hero Background"
                    className="w-full h-full object-cover opacity-20 brightness-[0.80]"
                    src="/images/hero-section.jpg"
                />
                {/* Gradient to smooth fade into the dark background of the page */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#010104] via-transparent to-[#010104]" />
            </div>

            {/* Dot grid background on top of the image */}
            <div
                className="absolute inset-0 z-1 pointer-events-none select-none"
                style={{
                    backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.08) 1.35px, transparent 1.35px)',
                    backgroundSize: '24px 24px',
                    maskImage: 'radial-gradient(ellipse 80% 50% at 50% 50%, black 40%, transparent 100%)',
                    WebkitMaskImage: 'radial-gradient(ellipse 80% 50% at 50% 50%, black 40%, transparent 100%)',
                }}
            />
            {/* Top orange glow highlight */}
            <div className="absolute top-0 inset-x-0 w-1/2 mx-auto h-1/3 blur-[10rem] bg-[#F97316]/35 z-1 pointer-events-none" />
            {/* Center orange glow highlight behind text */}
            <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1/3 h-1/4 blur-[12rem] bg-[#F97316]/15 z-0 pointer-events-none" />

            <Wrapper className="relative z-10 w-full flex-grow flex flex-col justify-center items-center pb-12">
                <div className="flex flex-col items-center text-center max-w-4xl mx-auto">
                    {/* Subtitle - matches code.html h4 style */}
                    <motion.h4
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="text-[#F97316] font-bold uppercase tracking-[0.3em] mb-4 text-sm md:text-base"
                        style={{ fontFamily: "'Bebas Neue', cursive" }}
                    >
                        Elite Performance Gym
                    </motion.h4>

                    {/* Headline */}
                    <h1 className="text-7xl md:text-9xl font-black tracking-tight mt-2 leading-none" style={{ fontFamily: "'Bebas Neue', cursive", letterSpacing: '0.05em', fontWeight: 900 }}>
                        {headline1.split(' ').map((word, index) => (
                            <motion.span
                                key={index}
                                initial={{ filter: 'blur(10px)', opacity: 0, y: 10 }}
                                animate={{ filter: 'blur(0px)', opacity: 1, y: 0 }}
                                transition={{ duration: 0.4, delay: index * 0.05 }}
                                className="inline-block text-white"
                                style={{ fontWeight: 900 }}
                            >
                                {word}&nbsp;
                            </motion.span>
                        ))}
                        <br />
                        <motion.span
                            initial={{ filter: 'blur(10px)', opacity: 0, y: 10 }}
                            animate={{ filter: 'blur(0px)', opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: 0.15 }}
                            className="inline-block text-transparent bg-clip-text italic"
                            style={{
                                backgroundImage: 'linear-gradient(to right, #F97316, #FB923C, #F97316)',
                                backgroundSize: '200% 100%',
                                animation: 'shimmer 3s ease-in-out infinite',
                                WebkitBackgroundClip: 'text',
                                fontWeight: 900,
                            }}
                        >
                            {headline2}
                        </motion.span>
                    </h1>

                    {/* Description */}
                    <p className="text-base md:text-lg text-white/70 mt-6 max-w-2xl font-light leading-relaxed" style={{ textWrap: 'balance', fontFamily: "'Inter', sans-serif" }}>
                        {description.split(' ').map((word, index) => (
                            <motion.span
                                key={index}
                                initial={{ filter: 'blur(10px)', opacity: 0, y: 5 }}
                                animate={{ filter: 'blur(0px)', opacity: 1, y: 0 }}
                                transition={{ duration: 0.3, delay: 0.3 + index * 0.02 }}
                                className="inline-block"
                            >
                                {word}&nbsp;
                            </motion.span>
                        ))}
                    </p>

                    {/* CTA */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.6 }}
                        className="flex flex-col sm:flex-row gap-4 justify-center mt-8 w-full sm:w-auto"
                    >
                        <Link href={auth.user ? '/dashboard' : '/login'} className="w-full sm:w-auto">
                            <button className="w-full sm:w-auto bg-[#F97316] hover:bg-[#EA580C] text-white px-10 py-4 text-xs font-bold uppercase tracking-widest transition-all rounded-none cursor-pointer duration-300 hover:shadow-[0_0_30px_rgba(249,115,22,0.4)]">
                                Join Now ›
                            </button>
                        </Link>
                        <a href="#features" className="w-full sm:w-auto">
                            <button className="w-full sm:w-auto border border-white/30 hover:border-white text-white px-10 py-4 text-xs font-bold uppercase tracking-widest transition-all bg-white/5 backdrop-blur-sm rounded-none cursor-pointer duration-300">
                                Start Training
                            </button>
                        </a>
                    </motion.div>
                </div>
            </Wrapper>

            {/* Stats Overlay at Bottom of Hero (Layout matches code.html exactly: left-aligned absolute container) */}
            {/* <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.8 }}
                className="absolute bottom-8 md:bottom-10 left-0 w-full z-20"
            >
                <Wrapper className="flex justify-start gap-12 md:gap-16 text-left">
                    {[
                        { value: '500+', label: 'Members' },
                        { value: '15+', label: 'Trainers' },
                        { value: '10K+', label: 'Transformations' },
                    ].map((stat, i) => (
                        <div key={i}>
                            <div className="text-4xl md:text-5xl font-black text-white" style={{ fontFamily: "'Bebas Neue', cursive", letterSpacing: '0.05em' }}>{stat.value}</div>
                            <div className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mt-1" style={{ fontFamily: "'Inter', sans-serif" }}>{stat.label}</div>
                        </div>
                    ))}
                </Wrapper>
            </motion.div> */}
        </section>
    );
};

export default Hero;
