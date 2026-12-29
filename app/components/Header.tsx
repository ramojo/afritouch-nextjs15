'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import logo from '@/public/images/afritouch_logo_transparent.png';
import Nav from '@/app/components/nav';

export default function Header() {
    const pathname = usePathname();
    const [isScrolled, setIsScrolled] = useState(false);
    const isAdmin = pathname?.startsWith('/admin') ?? false;

    useEffect(() => {
        if (isAdmin) return;
        const handleScroll = () => setIsScrolled(window.scrollY > 16);
        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, [isAdmin]);

    // The admin area has its own application shell.
    if (isAdmin) return null;

    return (
        <header
            className={`glass-bar fixed inset-x-0 top-0 z-50 transition-shadow duration-300 ${
                isScrolled ? 'shadow-[0_18px_40px_-24px_rgba(15,32,22,0.75)]' : ''
            }`}
        >
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                <Link href="/" className="group flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-cream p-0.5 shadow-sm ring-1 ring-white/50 transition-transform group-hover:scale-[1.04]">
                        <Image
                            src={logo}
                            alt="Afritouch Logo"
                            width={64}
                            height={64}
                            priority
                            className="h-9 w-9 object-contain"
                        />
                    </span>
                    <span className="flex flex-col leading-none">
                        <span className="font-serif text-[17px] font-semibold tracking-[-0.02em] text-white sm:text-lg">
                            Afritouch
                        </span>
                        <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-brand-leaf">
                            Caterers
                        </span>
                    </span>
                </Link>
                <Nav />
            </div>
            <div className="brand-rule h-[2px] w-full opacity-75" aria-hidden="true" />
        </header>
    );
}
