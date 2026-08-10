import { type SharedData } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import Navbar from '@/components/landing/Navbar';
import Hero from '@/components/landing/Hero';
import Features from '@/components/landing/Features';
import Workflow from '@/components/landing/Workflow';
import Capabilities from '@/components/landing/Capabilities';
import Pricing from '@/components/landing/Pricing';
import Testimonials from '@/components/landing/Testimonials';
import CTA from '@/components/landing/CTA';
import Contact from '@/components/landing/Contact';
import Footer from '@/components/landing/Footer';
import ChatBot from '@/components/landing/ChatBot';

export default function Welcome({
    canRegister = true,
}: {
    canRegister?: boolean;
}) {
    return (
        <>
        <Head title="Sistem Administrasi Fitness">
                <meta name="description" content="BandyGym — Platform administrasi fitness modern untuk mengelola member, pembayaran, dan jadwal latihan gym Anda dalam satu sistem terpadu." />
                {/* Preconnect agar Google Fonts lebih cepat */}
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                {/* Font dengan font-display=swap agar fallback aktif saat offline */}
                <link
                    href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@300;400;500;600;700;800;900&family=Caveat:wght@400;500;600;700&display=swap"
                    rel="stylesheet"
                />
                {/* Fallback font stack via style tag — berlaku saat Google Fonts tidak bisa diakses */}
                <style>{`
                    @font-face {
                        font-family: 'Bebas Neue';
                        font-style: normal;
                        font-weight: 400;
                        font-display: swap;
                        src: local('Bebas Neue'), local('BebasNeue');
                    }
                    body, html {
                        --font-sans: 'Inter', 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif;
                        --font-display: 'Bebas Neue', 'Arial Black', 'Impact', 'Franklin Gothic Medium', sans-serif;
                    }
                `}</style>
            </Head>


            <div className="landing-dark min-h-screen overflow-x-hidden" style={{ fontFamily: "'Inter', 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif" }}>
                {/* Background dot grid */}
                <div
                    className="fixed inset-0 z-0 pointer-events-none"
                    style={{
                        backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.05) 1px, transparent 1px)',
                        backgroundSize: '32px 32px',
                        maskImage: 'radial-gradient(ellipse 80% 50% at 50% 0%, black 20%, transparent 80%)',
                        WebkitMaskImage: 'radial-gradient(ellipse 80% 50% at 50% 0%, black 20%, transparent 80%)',
                    }}
                />

                <Navbar />

                <main className="relative z-10">
                    <Hero />
                    <Features />
                    <Workflow />
                    <Capabilities />
                    <Pricing />
                    <Testimonials />
                    <CTA />
                    <Contact />
                </main>

                <Footer />

                {/* Chatbot AI - floating kanan bawah */}
                <ChatBot />
            </div>
        </>
    );
}
