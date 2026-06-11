import React from 'react';
import { Link } from '@inertiajs/react';

interface MobileMenuProps {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    auth: { user: any };
}

const NAV_LINKS = [
    { label: 'Programs', href: '#features' },
    { label: 'Trainers', href: '#testimonials' },
    { label: 'Transformations', href: '#workflow' },
    { label: 'About', href: '#capabilities' },
    { label: 'Pricing', href: '#pricing' },
];

const MobileMenu: React.FC<MobileMenuProps> = ({ isOpen, setIsOpen, auth }) => {
    if (!isOpen) return null;

    return (
        <div className="flex flex-col flex-1 px-4 pb-6 pt-4 lg:hidden">
            <div className="flex flex-col gap-1 flex-1">
                {NAV_LINKS.map((item, index) => (
                    <a
                        key={index}
                        href={item.href}
                        onClick={() => setIsOpen(false)}
                        className="text-xs font-bold uppercase tracking-[0.18em] text-white/70 hover:text-[#F97316] transition-colors px-4 py-3 rounded-lg hover:bg-white/5"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                        {item.label}
                    </a>
                ))}
            </div>

            <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-white/10">
                {auth.user ? (
                    <Link
                        href="/dashboard"
                        className="flex items-center justify-center px-4 py-3 text-xs font-bold uppercase tracking-widest bg-[#F97316] text-white hover:bg-[#EA580C] transition-colors rounded-none"
                    >
                        Dashboard
                    </Link>
                ) : (
                    <>
                        <Link
                            href="/login"
                            className="flex items-center justify-center px-4 py-3 text-xs font-bold uppercase tracking-widest bg-[#F97316] text-white hover:bg-[#EA580C] transition-colors rounded-none"
                        >
                            Masuk
                        </Link>
                        <Link
                            href="/register"
                            className="flex items-center justify-center px-4 py-3 text-xs font-bold uppercase tracking-widest border border-white/20 text-white hover:bg-white/10 transition-colors rounded-none"
                        >
                            Daftar
                        </Link>
                    </>
                )}
            </div>
        </div>
    );
};

export default MobileMenu;
