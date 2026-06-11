import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { ArrowRight, Check } from 'lucide-react';
import Wrapper from './Wrapper';
import SectionBadge from './SectionBadge';

type PlanType = 'member' | 'visitor';

interface PricingPlan {
    id: string;
    name: string;
    price: { member: number; visitor: number };
    description: { member: string; visitor: string };
    popular?: boolean;
    badge?: string;
    features: { member: { text: string; highlighted: boolean }[]; visitor: { text: string; highlighted: boolean }[] };
}

const PRICING_PLANS: PricingPlan[] = [
    {
        id: 'umum',
        name: 'Umum',
        price: { member: 200000, visitor: 15000 },
        description: {
            member: 'Paket membership bulanan untuk umum. Akses penuh ke semua fasilitas gym.',
            visitor: 'Kunjungan harian untuk umum. Bayar per kedatangan tanpa komitmen.',
        },
        features: {
            member: [
                { text: 'Akses penuh semua fasilitas', highlighted: true },
                { text: 'Kartu member digital (QR)', highlighted: true },
                { text: 'Check-in scan QR', highlighted: true },
                { text: 'Berlaku 30 hari', highlighted: false },
                { text: 'Bisa perpanjang online', highlighted: false },
            ],
            visitor: [
                { text: 'Akses fasilitas gym 1 hari', highlighted: true },
                { text: 'Tanpa perlu daftar member', highlighted: true },
                { text: 'Bayar langsung di kasir', highlighted: false },
                { text: 'Berlaku 1 kunjungan', highlighted: false },
            ],
        },
    },
    {
        id: 'pelajar',
        name: 'Pelajar',
        price: { member: 140000, visitor: 10000 },
        description: {
            member: 'Paket membership bulanan khusus pelajar/mahasiswa. Harga spesial dengan akses penuh.',
            visitor: 'Kunjungan harian khusus pelajar/mahasiswa. Harga lebih hemat.',
        },
        popular: true,
        badge: 'Hemat',
        features: {
            member: [
                { text: 'Akses penuh semua fasilitas', highlighted: true },
                { text: 'Kartu member digital (QR)', highlighted: true },
                { text: 'Check-in scan QR', highlighted: true },
                { text: 'Berlaku 30 hari', highlighted: true },
                { text: 'Bisa perpanjang online', highlighted: false },
                { text: 'Syarat: Kartu pelajar/mahasiswa', highlighted: false },
            ],
            visitor: [
                { text: 'Akses fasilitas gym 1 hari', highlighted: true },
                { text: 'Tanpa perlu daftar member', highlighted: true },
                { text: 'Harga spesial pelajar', highlighted: true },
                { text: 'Bayar langsung di kasir', highlighted: false },
                { text: 'Syarat: Kartu pelajar/mahasiswa', highlighted: false },
            ],
        },
    },
];

const formatPrice = (value: number) => {
    return new Intl.NumberFormat('id-ID').format(value);
};

const Pricing: React.FC = () => {
    const [planType, setPlanType] = useState<PlanType>('member');

    return (
        <section id="pricing" className="w-full py-16 lg:py-24 relative">
            <div className="hidden lg:block absolute -z-10 top-0 -left-1/4 w-1/3 h-1/3 bg-[#F97316]/10 rounded-full blur-[8rem]" />

            <Wrapper>
                <div className="flex flex-col items-center text-center">
                    <SectionBadge title="Harga" />
                    <motion.h2
                        className="text-5xl md:text-6xl mt-6"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        style={{ fontFamily: "'Bebas Neue', cursive", letterSpacing: '0.05em' }}
                    >
                        CHOOSE YOUR <span className="text-[#F97316]">PLAN</span>
                    </motion.h2>
                    <motion.p
                        className="text-gray-500 mt-2 text-xs font-bold uppercase tracking-wide"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: 0.3 }}
                        style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                        Pilih paket yang sesuai kebutuhan Anda
                    </motion.p>

                    {/* Plan type toggle: Member / Visitor */}
                    <motion.div
                        className="flex items-center gap-3 mt-14 relative"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: 0.4 }}
                    >
                        <span
                            role="button"
                            onClick={() => setPlanType('member')}
                            className={cn(
                                'text-sm font-medium transition-colors cursor-pointer',
                                planType === 'member' ? 'text-[#F97316]' : 'text-white/50'
                            )}
                        >
                            Member
                        </span>

                        <button
                            onClick={() => setPlanType(planType === 'member' ? 'visitor' : 'member')}
                            className="relative w-10 h-6 rounded-full transition-colors cursor-pointer group bg-white/10"
                        >
                            <div className={cn(
                                'absolute top-0.5 left-0.5 size-5 rounded-full scale-90 shadow-[0_0_10px_rgba(249,115,22,0.8)] group-hover:scale-[0.8] transition-all duration-300 bg-[#F97316]',
                                planType === 'visitor' ? 'translate-x-4' : 'translate-x-0'
                            )} />
                        </button>

                        <span
                            role="button"
                            onClick={() => setPlanType('visitor')}
                            className={cn(
                                'text-sm font-medium transition-colors cursor-pointer',
                                planType === 'visitor' ? 'text-[#F97316]' : 'text-white/50'
                            )}
                        >
                            Visitor
                        </span>
                    </motion.div>
                </div>

                {/* Pricing cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12 max-w-3xl mx-auto">
                    {PRICING_PLANS.map((plan, index) => (
                        <motion.div
                            key={plan.id}
                            className={cn(
                                'relative rounded-xl lg:rounded-2xl p-5 lg:p-8 overflow-hidden bg-[#111112] transition-all duration-300',
                            )}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: 0.5 + index * 0.1 }}
                        >
                            {plan.popular && (
                                <>
                                    <div className="absolute top-0 inset-x-0 h-6 w-4/5 mx-auto bg-[#F97316] blur-[3rem]" />
                                    <div className="absolute top-0 inset-x-0 h-px w-full" style={{ background: 'linear-gradient(to right, transparent, rgba(249,115,22,0.5), transparent)' }} />
                                </>
                            )}

                            {plan.popular && (
                                <div className="absolute top-4 right-4">
                                    <span className="px-3 py-1 text-xs font-medium bg-[#F97316] text-white rounded-full">
                                        {plan.badge}
                                    </span>
                                </div>
                            )}

                            <div>
                                <h3 className="text-2xl font-semibold text-white">{plan.name}</h3>
                                <div className="flex items-baseline w-full mt-4">
                                    <span className="text-4xl md:text-5xl font-semibold text-white">Rp</span>
                                    <motion.span
                                        key={`${plan.id}-${planType}`}
                                        initial={{ y: 20, opacity: 0, filter: 'blur(10px)' }}
                                        animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                                        transition={{ duration: 0.5, ease: 'easeOut' }}
                                        className="text-4xl md:text-5xl font-semibold tracking-tight text-white ml-1"
                                    >
                                        {formatPrice(plan.price[planType])}
                                    </motion.span>
                                    <motion.span
                                        key={`period-${planType}`}
                                        initial={{ y: 20, opacity: 0, filter: 'blur(10px)' }}
                                        animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                                        transition={{ duration: 0.5, ease: 'easeOut' }}
                                        className="text-white/50 text-sm ml-1"
                                    >
                                        {planType === 'member' ? '/bulan' : '/kunjungan'}
                                    </motion.span>
                                </div>
                                <motion.p
                                    key={`desc-${plan.id}-${planType}`}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ duration: 0.4 }}
                                    className="text-white/50 text-sm mt-4 leading-relaxed"
                                >
                                    {plan.description[planType]}
                                </motion.p>
                            </div>

                            <a href={plan.popular ? '/register' : '/login'}>
                                <button className={cn(
                                    'w-full mt-6 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium rounded-full cursor-pointer transition-all duration-300',
                                    plan.popular
                                        ? 'text-white hover:shadow-[0_0_30px_rgba(249,115,22,0.4)]'
                                        : 'bg-neutral-800 hover:bg-white text-white hover:text-black'
                                )} style={plan.popular ? { backgroundImage: 'linear-gradient(to right, #F97316, #FB923C, #F97316)', backgroundSize: '200% 100%' } : {}}>
                                    <span className="relative z-10 flex items-center gap-2">
                                        {planType === 'member' ? 'Daftar Member' : 'Kunjungi Gym'} <ArrowRight className="size-4" />
                                    </span>
                                </button>
                            </a>

                            <ul className="space-y-3 mt-8">
                                {plan.features[planType].map((feature, idx) => (
                                    <motion.li
                                        key={`${planType}-${idx}`}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ duration: 0.3, delay: idx * 0.05 }}
                                        className="flex items-center gap-2"
                                    >
                                        <Check className={cn(
                                            'size-3.5',
                                            feature.highlighted ? 'text-[#F97316]' : 'text-white/40'
                                        )} />
                                        <span className={cn(
                                            'text-sm leading-relaxed',
                                            feature.highlighted ? 'text-white font-medium' : 'text-white/50'
                                        )}>
                                            {feature.text}
                                        </span>
                                    </motion.li>
                                ))}
                            </ul>
                        </motion.div>
                    ))}
                </div>
            </Wrapper>
        </section>
    );
};

export default Pricing;
