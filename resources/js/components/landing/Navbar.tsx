import React, { useEffect, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { cn } from '@/lib/utils';
import { MenuIcon, XIcon, Dumbbell } from 'lucide-react';
import Wrapper from './Wrapper';
import MobileMenu from './MobileMenu';
import type { SharedData } from '@/types';

const NAV_LINKS = [
    { label: 'Programs', href: '#features' },
    { label: 'Trainers', href: '#testimonials' },
    { label: 'Transformations', href: '#workflow' },
    { label: 'About', href: '#capabilities' },
    { label: 'Pricing', href: '#pricing' },
];

const Navbar: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const { auth } = usePage<SharedData>().props;

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [isOpen]);

    return (
        <div className="relative w-full h-full">
            {/* Gradient mask above navbar */}
            <div className="z-[100] hidden lg:block fixed pointer-events-none inset-x-0 h-[88px] bg-[rgba(10,10,10,0.8)] backdrop-blur-sm" style={{ mask: 'linear-gradient(to bottom, #000 20%, transparent calc(100% - 20%))', WebkitMask: 'linear-gradient(to bottom, #000 20%, transparent calc(100% - 20%))' }} />

            <header
                className={cn(
                    'fixed top-4 inset-x-0 mx-auto max-w-6xl px-2 md:px-12 z-[100] transition-all duration-300 ease-in-out',
                    isOpen ? 'h-[calc(100dvh-2rem)]' : 'h-14 md:h-16'
                )}
            >
                <div className="backdrop-blur-xl rounded-xl lg:rounded-full border border-[rgba(255,255,255,0.1)] h-full flex flex-col overflow-hidden relative">
                    <div className="flex items-center justify-between w-full px-4 min-h-14 md:min-h-16 shrink-0 pb-1">
                        {/* Logo */}
                        <div className="flex items-center flex-1 lg:flex-none">
                            <a href="#" className="flex items-center gap-1.5 text-2xl font-black text-white group transition-all" style={{ fontFamily: "'Bebas Neue', cursive", letterSpacing: '0.05em' }}>
                                <Dumbbell className="size-5 text-[#F97316]" />
                                <span>BANDY<span className="text-[#F97316]">GYM</span></span>
                            </a>
                        </div>

                        {/* Desktop Nav Links */}
                        <div className="lg:flex items-center hidden gap-2 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                            {NAV_LINKS.map((item, index) => (
                                <a
                                    key={index}
                                    href={item.href}
                                    className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/70 hover:text-[#F97316] transition-colors px-3 py-1.5"
                                    style={{ fontFamily: "'Inter', sans-serif" }}
                                >
                                    {item.label}
                                </a>
                            ))}
                        </div>

                        {/* CTA + Mobile Toggle */}
                        <div className="flex items-center gap-2 lg:gap-3">
                            {auth.user ? (
                                <Link
                                    href="/dashboard"
                                    className="hidden lg:flex items-center justify-center px-5 py-2 text-xs font-bold uppercase tracking-widest bg-white text-black hover:bg-[#F97316] hover:text-white transition-all duration-300 rounded-none"
                                >
                                    Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href="/login"
                                        className="hidden lg:flex items-center justify-center px-5 py-2 text-xs font-bold uppercase tracking-widest bg-white text-black hover:bg-[#F97316] hover:text-white transition-all duration-300 rounded-none"
                                    >
                                        Masuk
                                    </Link>
                                </>
                            )}
                            <button
                                onClick={() => setIsOpen((prev) => !prev)}
                                className="lg:hidden flex items-center justify-center size-8 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                            >
                                {isOpen ? <XIcon className="size-4" /> : <MenuIcon className="size-4" />}
                            </button>
                        </div>
                    </div>

                    <MobileMenu isOpen={isOpen} setIsOpen={setIsOpen} auth={auth} />
                </div>
            </header>
        </div>
    );
};

export default Navbar;
