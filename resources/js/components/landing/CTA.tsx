import React from 'react';
import { motion } from 'framer-motion';
import { Link, usePage } from '@inertiajs/react';
import { ArrowRightIcon } from 'lucide-react';
import Wrapper from './Wrapper';
import type { SharedData } from '@/types';

const CTA: React.FC = () => {
    const { auth } = usePage<SharedData>().props;

    return (
        <section className="relative w-full py-32 lg:py-48 overflow-hidden">
            {/* Background Image */}
            <div className="absolute inset-0 z-0">
                <img
                    alt="Boxing Ring"
                    className="w-full h-full object-cover opacity-40 grayscale"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuCl7QN_XYoGCiOS6tGTjSdgMv1sTeK2jEksphLyF3-JCw7z2IUCkao3IjN4qMfgv4Zp81SD5X6-1spPO2Rc58Yjhcm53pQ0h9eNrjwdaOEalFd9jHLVdTlSjnbomNI4UTfpOba3HE7YpcTAQAafnkv5WBwswuOUCwsnCuJIBiqqpSzkmrKSQjsxpfWS84MciCH0mIgNHE2Wk3Og9voprR7tBJC6yEhwMsQueNCW_ymMNhUnk-g0jMyeGpOqcp_Kn4lfuRP1H-ozUCRk"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black" />
                <div className="absolute inset-0 bg-orange-950/20" />
            </div>

            <div className="container mx-auto px-6 relative z-10 text-center">
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    className="text-[#F97316] font-bold uppercase tracking-[0.4em] mb-4 text-xs"
                    style={{ fontFamily: "'Bebas Neue', cursive" }}
                >
                    Your Move
                </motion.p>

                <motion.h2
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                    className="text-6xl md:text-8xl mb-10 leading-[0.9]"
                    style={{ fontFamily: "'Bebas Neue', cursive", letterSpacing: '0.05em' }}
                >
                    START YOUR FITNESS<br />
                    JOURNEY <span className="text-[#F97316] italic">TODAY</span>
                </motion.h2>

                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="max-w-xl mx-auto text-gray-400 text-sm mb-12 uppercase tracking-widest font-bold"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                >
                    The hardest rep is the first one. Walk through the door — we'll handle the rest.
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                >
                    <Link href={auth.user ? '/dashboard' : '/register'}>
                        <button
                            className="relative overflow-hidden flex items-center justify-center gap-2 mx-auto px-12 py-5 text-sm font-bold uppercase tracking-[0.2em] text-white cursor-pointer transition-all duration-300 hover:shadow-[0_0_30px_rgba(249,115,22,0.4)] shadow-[0_0_30px_rgba(249,115,22,0.2)]"
                            style={{ backgroundImage: 'linear-gradient(to right, #F97316, #FB923C, #F97316)', backgroundSize: '200% 100%' }}
                        >
                            <span className="relative z-10 flex items-center gap-2">
                                Join Now › <ArrowRightIcon className="size-4" />
                            </span>
                        </button>
                    </Link>
                </motion.div>
            </div>
        </section>
    );
};

export default CTA;
