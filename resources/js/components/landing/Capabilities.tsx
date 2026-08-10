import React from 'react';
import { motion } from 'framer-motion';
import Wrapper from './Wrapper';
import SectionBadge from './SectionBadge';

const STATS = [
    { value: '200+', label: 'Member Aktif' },
    { value: '5+', label: 'Pelatih Berpengalaman' },
    { value: '1000+', label: 'Transformasi Nyata' },
];

const Capabilities: React.FC = () => {
    return (
        <section id="capabilities" className="w-full py-16 lg:py-32 relative overflow-hidden bg-[#0A0A0A]">
            <Wrapper>
                <div className="flex flex-col lg:flex-row items-center gap-16">
                    {/* Image side */}
                    <motion.div
                        initial={{ opacity: 0, x: -40 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                        className="w-full lg:w-1/2 relative"
                    >
                        <div className="absolute -top-10 -left-10 w-40 h-40 border-l-4 border-t-4 border-[#F97316]" />
                        <img
                            alt="Gym Environment"
                            className="w-full aspect-square object-cover shadow-2xl"
                            src="https://lh3.googleusercontent.com/aida-public/AB6AXuCQozSG7JVIzZs3yRpxtbExoU0ua20JobSBPuRD3JrAuX5EKGlLH3LA-bm16RAXrH3K9OHnb_oUH3jtM72BFdDm-eYIoPCFBLqCfLTlLlkSBEJt4_-uVwW8DptNMUQMJQ0-8M30zbdKiNZKASWjzagBE9JkIT-ozp4n4r2TONYg-KO1Qydh_9kooGC_p2Hm8-KnbS2wiC5Q0rxgTwWrV4TEc4_k8xsrXOowx1VMKLicITUKVBNZt78OyESqaLza7QHHLFKhdz74HJxd"
                        />
                        <div
                            className="absolute bottom-6 left-6 text-sm uppercase tracking-widest bg-black/60 backdrop-blur-md px-4 py-2 border border-white/10"
                            style={{ fontFamily: "'Bebas Neue', cursive" }}
                        >
                            BANDY GYM — Karanganyar, Jawa Tengah
                        </div>
                    </motion.div>

                    {/* Text side */}
                    <motion.div
                        initial={{ opacity: 0, x: 40 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="w-full lg:w-1/2"
                    >
                        <p className="text-[#F97316] font-bold uppercase tracking-widest text-xs mb-4" style={{ fontFamily: "'Inter', sans-serif" }}>
                            • Tentang Kami
                        </p>
                        <h2
                            className="text-6xl md:text-8xl mb-8 leading-[0.9]"
                            style={{ fontFamily: "'Bebas Neue', cursive", letterSpacing: '0.05em' }}
                        >
                            BANDY <span className="text-[#F97316]">GYM</span>
                        </h2>
                        <div className="space-y-6 text-gray-400 font-light leading-relaxed" style={{ fontFamily: "'Inter', sans-serif" }}>
                            <p>Bandy Gym adalah pusat kebugaran dan fitness yang berdiri di Karanganyar, Jawa Tengah. Kami hadir untuk membantu masyarakat lokal hidup lebih sehat, lebih kuat, dan lebih percaya diri setiap harinya.</p>
                            <p>Dengan fasilitas lengkap, pelatih berpengalaman, dan suasana yang mendukung, kami percaya bahwa setiap orang berhak mendapatkan tubuh terbaik mereka — tanpa ribet, tanpa batas.</p>
                        </div>

                        {/* <div className="mt-12 grid grid-cols-3 gap-8 pt-8 border-t border-white/10">
                            {STATS.map((stat, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.5, delay: 0.5 + index * 0.1 }}
                                >
                                    <div className="text-3xl text-white mb-1" style={{ fontFamily: "'Bebas Neue', cursive" }}>{stat.value}</div>
                                    <div className="text-[8px] uppercase tracking-widest text-gray-500 font-bold" style={{ fontFamily: "'Inter', sans-serif" }}>{stat.label}</div>
                                </motion.div>
                            ))}
                        </div> */}
                    </motion.div>
                </div>
            </Wrapper>
        </section>
    );
};

export default Capabilities;
