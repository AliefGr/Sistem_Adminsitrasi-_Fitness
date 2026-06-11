import React from 'react';
import { motion } from 'framer-motion';
import Wrapper from './Wrapper';
import SectionBadge from './SectionBadge';

const PROGRAMS = [
    {
        title: 'Strength Training',
        description: 'Build raw power with progressive overload, compound lifts, and battle-tested programming.',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDH9psUtBahjpGKMzypSnoFeeankZH9ogepvJakEPlNLshdw-BpQ0ryxi2yqS_jvfDqnkmrE-PnosUCLSPLL_K6tUF-mpjFJat8B9KkMYk45woO7PQPBWyHm_m7iCu4GUttIcN4cTYrRADaH64iiifvX1prDPYoXxg9Do05bwxax83RIrWPLU0Ojr-DC75Dni0JXArsuWZCRFz6siWEyvOfiZqzJAaOYpg86cn3D1J2kdJSKwhOg3pRjdNqjz4WW1ggc2yQ_hJKIbe1',
        iconPath: 'M20.57 14.86L22 13.43L20.57 12L17 15.57L8.43 7L12 3.43L10.57 2L9.14 3.43L7.71 2L5.57 4.14L4.14 2.71L2.71 4.14L4.14 5.57L2 7.71L3.43 9.14L2 10.57L3.43 12L7 8.43L15.57 17L12 20.57L13.43 22L14.86 20.57L16.29 22L18.43 19.86L19.86 21.29L21.29 19.86L19.86 18.43L22 16.29L20.57 14.86Z',
    },
    {
        title: 'Weight Loss',
        description: 'Burn fat and reshape your body with high-intensity conditioning and nutrition coaching.',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCBe_AwkYCYoZImH3kdIWpwV_HFnIb6JEZo53XAkRIiHBGiMfYGMNJATYFnnZXezhU8LuXjxT4FDiZ-ZHrXKgsCHk4fMHRvRtktny3az_ydpA3SqBFuiVI5dyI4y6UouKjieyNkXxzFAl29jXLhiWBObepkg4UfR_dlKNnITHC7w1bxopW-3LwszH_bj2dULggmVmHeqhX9NBqA9cXgBNpIeGlPst8xNkgCJHNIkl98NjBqqR7kxJ8S_2S0yzNEPiyIbrWCRI-yj0VS',
        iconPath: 'M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2M12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4M13,7V11H17V13H13V17H11V13H7V11H11V7H13Z',
    },
    {
        title: 'Personal Coaching',
        description: '1-on-1 mentorship from elite coaches who push you past every plateau.',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDYDCEbM5tmX5ORdLeezEkSAsQQZz2YllL9WgtoI3PNpWWxXLasmS9zp78Y2J-O-TcqUcQ3KPLWEnYnCzOWXt6CKLmm-hI5Bh7U53gtQvzi5KfqHYqYgOVTogsSe4Nq_aUIhZDQZDBnWfX54zQEN8e67lMbXFn--jC42nxb4cU5tOiOBBxsndD1w6usBWYEDoKysGN8bP3_BeSFoY6o8Q1tPXQdLK3K1Ay_kVSiBdCo1GR9aLmIA1OkjbmVbPw41kuRRsdCUxMNBjzm',
        iconPath: 'M12,4A4,4 0 0,1 16,8A4,4 0 0,1 12,12A4,4 0 0,1 8,8A4,4 0 0,1 12,4M12,14C16.42,14 20,15.79 20,18V20H4V18C4,15.79 7.58,14 12,14Z',
    },
    {
        title: 'Online Programs',
        description: 'Train anywhere with structured plans, video demos, and direct coach access.',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB3sqtgZrPT7trRgE0iubp7TvflQPif-z4drO5z3kanypIp5ARumiViSv0w1gBpWtd3piRnQI7A6gfMAFYZm-ei0I8poaUECR7AkUHwv5eS-GxWS_7z2R3IDth1TjWphMVu7Eiq541VHoqiaHOlYd6_9OFZktJtaXi1gMqu9iVREih0UbtSD7dhzEUgf2blNRL1u8JiEwAxWYxevi_NQTAdQZZNetiblBMsMWlUgkHOL8kytTGa5fIJiAO-UuhYTTfKo9EFTULbcRC1',
        iconPath: 'M21,16.5C21,16.88 20.79,17.21 20.47,17.38L12.57,21.82C12.41,21.94 12.21,22 12,22C11.79,22 11.59,21.94 11.43,21.82L3.53,17.38C3.21,17.21 3,16.88 3,16.5V7.5C3,7.12 3.21,6.79 3.53,6.62L11.43,2.18C11.59,2.06 11.79,2 12,2C12.21,2 12.41,2.06 12.57,2.18L20.47,6.62C20.79,6.79 21,7.12 21,7.5V16.5Z',
    },
];

const Features: React.FC = () => {
    return (
        <section id="features" className="w-full py-16 lg:py-32 relative overflow-hidden bg-[#0A0A0A]">
            <Wrapper>
                <div className="mb-16">
                    <motion.p
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                        className="text-[#F97316] font-bold uppercase tracking-widest text-xs mb-2"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                        What we offer
                    </motion.p>
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                        className="text-5xl md:text-6xl"
                        style={{ fontFamily: "'Bebas Neue', cursive", letterSpacing: '0.05em' }}
                    >
                        OUR <span className="text-[#F97316]">PROGRAMS</span>
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className="text-gray-500 mt-4 max-w-md uppercase text-xs tracking-wide font-bold"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                        Four pillars of performance. Pick your path. Show up. Get to work.
                    </motion.p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {PROGRAMS.map((program, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: 0.2 + index * 0.1 }}
                            className="group relative overflow-hidden bg-black aspect-[3/4] cursor-pointer"
                        >
                            <img
                                alt={program.title}
                                className="w-full h-full object-cover opacity-50 grayscale group-hover:grayscale-0 transition-all duration-700 group-hover:scale-105"
                                src={program.image}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent p-8 flex flex-col justify-end">
                                <div className="text-[#F97316] mb-4">
                                    <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                                        <path d={program.iconPath} />
                                    </svg>
                                </div>
                                <h3 className="text-2xl mb-2" style={{ fontFamily: "'Bebas Neue', cursive" }}>{program.title}</h3>
                                <p className="text-xs text-gray-400 leading-relaxed mb-4" style={{ fontFamily: "'Inter', sans-serif" }}>{program.description}</p>
                                <a className="text-[10px] font-bold uppercase tracking-widest text-white hover:text-[#F97316] transition-colors" href="#" style={{ fontFamily: "'Inter', sans-serif" }}>
                                    Learn More ›
                                </a>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </Wrapper>
        </section>
    );
};

export default Features;
