import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import SectionBadge from './SectionBadge';
import Wrapper from './Wrapper';

/**
 * Tambah/edit foto di: public/images/gallery/
 * Update array PHOTOS di bawah sesuai nama file kamu.
 */
const PHOTOS = [
    { src: '/images/gallery/photo-1.jpg', caption: 'Bandy Gym' },
    { src: '/images/gallery/photo-2.jpg', caption: 'Bandy Gym' },
    { src: '/images/gallery/photo-3.jpg', caption: 'Bandy Gym' },
    { src: '/images/gallery/photo-4.jpg', caption: 'Bandy Gym' },
    { src: '/images/gallery/photo-5.jpg', caption: 'Bandy Gym' },
    { src: '/images/gallery/photo-6.jpg', caption: 'Bandy Gym' },
    { src: '/images/gallery/photo-7.jpg', caption: 'Bandy Gym' },
    { src: '/images/gallery/photo-8.jpg', caption: 'Bandy Gym' },
];

// Row span pattern untuk efek masonry organik
const SPANS: Array<'row-span-1' | 'row-span-2'> = [
    'row-span-2', 'row-span-1', 'row-span-1',
    'row-span-1', 'row-span-2', 'row-span-1',
    'row-span-1', 'row-span-1',
];

export default function Gallery() {
    const [lightbox, setLightbox] = useState<number | null>(null);

    const prev = () => setLightbox(i => (i! - 1 + PHOTOS.length) % PHOTOS.length);
    const next = () => setLightbox(i => (i! + 1) % PHOTOS.length);

    // Keyboard navigation
    React.useEffect(() => {
        if (lightbox === null) return;
        const handle = (e: KeyboardEvent) => {
            if (e.key === 'ArrowLeft') prev();
            if (e.key === 'ArrowRight') next();
            if (e.key === 'Escape') setLightbox(null);
        };
        window.addEventListener('keydown', handle);
        return () => window.removeEventListener('keydown', handle);
    }, [lightbox]);

    return (
        <section id="gallery" className="relative py-24 overflow-hidden">
            {/* Glow decorations */}
            <div className="absolute top-1/4 -left-32 w-96 h-96 bg-orange-500/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-orange-600/5 rounded-full blur-3xl pointer-events-none" />

            <Wrapper>
                {/* Header */}
                <div className="flex flex-col items-center gap-4 mb-14 text-center">
                    <SectionBadge title="Gallery" />
                    <h2
                        className="text-4xl md:text-5xl lg:text-6xl font-black text-white leading-none"
                        style={{ fontFamily: "'Bebas Neue', cursive", letterSpacing: '0.04em' }}
                    >
                        SUASANA{' '}
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-600">
                            BANDY GYM
                        </span>
                    </h2>
                    <p className="text-white/50 text-sm md:text-base max-w-lg leading-relaxed">
                        Fasilitas modern, suasana yang mendukung, dan komunitas yang memotivasi — semua ada di sini.
                    </p>
                </div>

                {/* Masonry Photo Grid */}
                <motion.div
                    className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 auto-rows-[160px] md:auto-rows-[180px] gap-3"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: '-60px' }}
                    variants={{ visible: { transition: { staggerChildren: 0.07 } } }}
                >
                    {PHOTOS.map((photo, i) => (
                        <motion.div
                            key={i}
                            variants={{
                                hidden: { opacity: 0, y: 20, scale: 0.97 },
                                visible: {
                                    opacity: 1, y: 0, scale: 1,
                                    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
                                },
                            }}
                            className={`relative group overflow-hidden rounded-2xl cursor-pointer ${SPANS[i % SPANS.length]}`}
                            onClick={() => setLightbox(i)}
                            whileHover={{ scale: 1.02 }}
                            transition={{ duration: 0.2 }}
                        >
                            {/* Fallback background (di bawah) */}
                            <div className="absolute inset-0 bg-zinc-900" />

                            {/* Photo — di atas fallback, z-10 */}
                            <img
                                src={photo.src}
                                alt={photo.caption}
                                className="absolute inset-0 w-full h-full object-cover z-10 transition-transform duration-700 group-hover:scale-110"
                                loading="lazy"
                            />

                            {/* Overlay gradient (di atas foto) */}
                            <div className="absolute inset-0 z-20 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                            {/* Caption slide-up on hover */}
                            <div className="absolute bottom-0 left-0 right-0 z-30 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                                <p className="text-white text-xs font-bold uppercase tracking-widest">
                                    {photo.caption}
                                </p>
                            </div>

                            {/* Orange ring on hover */}
                            <div className="absolute inset-0 z-30 rounded-2xl ring-1 ring-orange-500/0 group-hover:ring-orange-500/40 transition-all duration-300 pointer-events-none" />
                        </motion.div>
                    ))}
                </motion.div>

                <motion.p
                    className="text-center text-white/20 text-xs mt-6 tracking-widest uppercase"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.5 }}
                >
                    Klik foto untuk memperbesar · Navigasi dengan ← →
                </motion.p>
            </Wrapper>

            {/* ─── Lightbox ─── */}
            <AnimatePresence>
                {lightbox !== null && (
                    <motion.div
                        className="fixed inset-0 z-[300] flex items-center justify-center"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                    >
                        {/* Backdrop */}
                        <div
                            className="absolute inset-0 bg-black/92 backdrop-blur-xl"
                            onClick={() => setLightbox(null)}
                        />

                        {/* Image */}
                        <motion.div
                            className="relative z-10 max-w-5xl w-full mx-16"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            transition={{ type: 'spring', damping: 28, stiffness: 350 }}
                        >
                            <img
                                src={PHOTOS[lightbox].src}
                                alt={PHOTOS[lightbox].caption}
                                className="w-full max-h-[78vh] object-contain rounded-2xl shadow-2xl"
                            />
                            <p className="text-center text-white/40 text-xs mt-3 uppercase tracking-widest">
                                {lightbox + 1} / {PHOTOS.length}
                            </p>
                        </motion.div>

                        {/* Close */}
                        <button
                            onClick={() => setLightbox(null)}
                            className="absolute top-5 right-5 z-20 size-10 rounded-full bg-white/10 border border-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-all"
                        >
                            <X className="size-5" />
                        </button>

                        {/* Prev */}
                        <button
                            onClick={prev}
                            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 size-12 rounded-full bg-white/10 border border-white/10 flex items-center justify-center text-white hover:bg-orange-500/80 hover:border-orange-500 transition-all"
                        >
                            <ChevronLeft className="size-6" />
                        </button>

                        {/* Next */}
                        <button
                            onClick={next}
                            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 size-12 rounded-full bg-white/10 border border-white/10 flex items-center justify-center text-white hover:bg-orange-500/80 hover:border-orange-500 transition-all"
                        >
                            <ChevronRight className="size-6" />
                        </button>

                        {/* Thumbnail strip */}
                        <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2 px-4 overflow-x-auto z-20">
                            {PHOTOS.map((photo, i) => (
                                <button
                                    key={i}
                                    onClick={() => setLightbox(i)}
                                    className={`shrink-0 w-12 h-12 rounded-lg overflow-hidden border-2 transition-all ${
                                        i === lightbox
                                            ? 'border-orange-500 opacity-100 scale-110'
                                            : 'border-white/10 opacity-40 hover:opacity-70'
                                    }`}
                                >
                                    <img
                                        src={photo.src}
                                        alt={photo.caption}
                                        className="w-full h-full object-cover"
                                    />
                                </button>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
}
