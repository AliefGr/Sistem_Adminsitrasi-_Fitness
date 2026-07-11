import React from 'react';
import Wrapper from './Wrapper';

const footerLinks = {
    quickLinks: [
        { label: 'Programs', href: '#features' },
        { label: 'Trainers', href: '#testimonials' },
        { label: 'Transformations', href: '#workflow' },
        { label: 'Pricing', href: '#pricing' },
    ],
    programs: [
        { label: 'Strength Training', href: '#' },
        { label: 'Weight Loss', href: '#' },
        { label: 'Personal Coaching', href: '#' },
        { label: 'Online Programs', href: '#' },
    ],
    contact: [
        { icon: '📍', text: 'Jalan Revolusi No 3, Dukuh Jingklak, Kebumen, Jawa Tengah 57711' },
        { icon: '📞', text: '+62 831-7489-5525' },
        { icon: '✉️', text: 'nizamhappy30@gmail.com' },
    ],
};

const Footer: React.FC = () => {
    return (
        <footer id="contact" className="w-full bg-black pt-24 pb-12 border-t border-white/5">
            <Wrapper>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-20">
                    {/* Brand Info */}
                    <div className="col-span-1 lg:col-span-1">
                        <div className="flex items-center gap-2 mb-6">
                            <div className="w-8 h-8 bg-[#F97316] rounded-sm flex items-center justify-center">
                                <span className="text-white text-xl" style={{ fontFamily: "'Bebas Neue', cursive" }}>F</span>
                            </div>
                            <span className="text-2xl tracking-tighter" style={{ fontFamily: "'Bebas Neue', cursive" }}>
                                FIT<span className="text-[#F97316]">ADMIN</span>
                            </span>
                        </div>
                        <p className="text-xs text-gray-500 leading-relaxed max-w-xs mb-8" style={{ fontFamily: "'Inter', sans-serif" }}>
                            Forge your strongest self. Elite coaching. Brutal training. Real results. Join the ranks of those who demand more.
                        </p>
                        <div className="flex gap-4">
                            {/* Instagram */}
                            <a className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-gray-400 hover:text-[#F97316] hover:border-[#F97316] transition-all" href="#">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8A3.6 3.6 0 0 0 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6A3.6 3.6 0 0 0 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
                                </svg>
                            </a>
                            {/* Twitter */}
                            <a className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-gray-400 hover:text-[#F97316] hover:border-[#F97316] transition-all" href="#">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.48.75 2.78 1.9 3.55-.7 0-1.35-.2-1.94-.53v.05c0 2.05 1.47 3.77 3.41 4.16-.36.1-.73.15-1.11.15-.27 0-.54-.02-.8-.08.54 1.68 2.11 2.9 3.97 2.93-1.46 1.14-3.3 1.82-5.31 1.82-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z" />
                                </svg>
                            </a>
                            {/* YouTube */}
                            <a className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-gray-400 hover:text-[#F97316] hover:border-[#F97316] transition-all" href="#">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M10 15l5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 19c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.65-.28 1.3-.07 2.49-.1 3.59-.1L12 5c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73z" />
                                </svg>
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="text-white text-[10px] font-bold uppercase tracking-[0.2em] mb-8" style={{ fontFamily: "'Inter', sans-serif" }}>Quick Links</h4>
                        <ul className="space-y-4">
                            {footerLinks.quickLinks.map((link) => (
                                <li key={link.label}>
                                    <a href={link.href} className="text-xs text-gray-500 hover:text-white transition-colors" style={{ fontFamily: "'Inter', sans-serif" }}>
                                        {link.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Programs */}
                    <div>
                        <h4 className="text-white text-[10px] font-bold uppercase tracking-[0.2em] mb-8" style={{ fontFamily: "'Inter', sans-serif" }}>Programs</h4>
                        <ul className="space-y-4">
                            {footerLinks.programs.map((link) => (
                                <li key={link.label}>
                                    <a href={link.href} className="text-xs text-gray-500 hover:text-white transition-colors" style={{ fontFamily: "'Inter', sans-serif" }}>
                                        {link.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div>
                        <h4 className="text-white text-[10px] font-bold uppercase tracking-[0.2em] mb-8" style={{ fontFamily: "'Inter', sans-serif" }}>Get in Touch</h4>
                        <ul className="space-y-4">
                            {footerLinks.contact.map((item, index) => (
                                <li key={index} className="flex items-start gap-3">
                                    <span className="text-[#F97316] text-xs mt-0.5">{item.icon}</span>
                                    <span className="text-xs text-gray-500 leading-relaxed" style={{ fontFamily: "'Inter', sans-serif" }}>{item.text}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Google Maps Section */}
                <div className="w-full mb-16 rounded-2xl overflow-hidden border border-white/10 shadow-2xl relative h-[320px]">
                    <iframe
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3954.4404168794317!2d109.57100507482934!3d-7.635694575519307!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e7ab50070356b1b%3A0x7190c060acbb2aa!2sBANDY%20GYM%2FFITNESS%20KARANGANYAR!5e0!3m2!1sid!2sid!4v1783221689195!5m2!1sid!2sid"
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        allowFullScreen={true}
                        loading="lazy"
                        referrerPolicy="strict-origin-when-cross-origin"
                        title="Bandy Gym Google Maps Location"
                    />
                </div>

                {/* Bottom bar */}
                <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
                    <p className="text-[10px] text-gray-600 uppercase tracking-widest" style={{ fontFamily: "'Inter', sans-serif" }}>
                        © {new Date().getFullYear()} FITADMIN. ALL RIGHTS RESERVED.
                    </p>
                    <div className="flex gap-8">
                        <a className="text-[10px] text-gray-600 uppercase tracking-widest hover:text-white transition-colors" href="#" style={{ fontFamily: "'Inter', sans-serif" }}>
                            Privacy Policy
                        </a>
                        <a className="text-[10px] text-gray-600 uppercase tracking-widest hover:text-white transition-colors" href="#" style={{ fontFamily: "'Inter', sans-serif" }}>
                            Terms of Service
                        </a>
                    </div>
                </div>
            </Wrapper>
        </footer>
    );
};

export default Footer;
