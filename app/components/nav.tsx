'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import AdminMenu from '@/app/components/AdminMenu';

const links = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About' },
    { href: '/packages', label: 'Packages' },
    { href: '/custom-menu', label: 'Custom Menu' },
    { href: '/gallery', label: 'Gallery' },
];

export default function Nav() {
    const [open, setOpen] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        setOpen(false);
    }, [pathname]);

    const isActive = (href: string) =>
        href === '/' ? pathname === '/' : pathname?.startsWith(href) ?? false;

    return (
        <>
            {/* Desktop navigation */}
            <div className="hidden items-center gap-5 md:flex">
                <nav className="flex items-center gap-1" aria-label="Main navigation">
                    {links.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            data-active={isActive(link.href)}
                            className="nav-link"
                        >
                            {link.label}
                        </Link>
                    ))}
                </nav>
                <div className="flex items-center gap-3 border-l border-white/15 pl-5">
                    <Link
                        href="/#contact"
                        className="inline-flex items-center gap-1.5 rounded-full bg-cream px-4 py-2 text-xs font-semibold text-forest shadow-sm transition-all hover:bg-white hover:shadow"
                    >
                        Request a Quote
                        <ArrowUpRight className="h-3.5 w-3.5 text-brand-green" />
                    </Link>
                    <AdminMenu />
                </div>
            </div>

            {/* Mobile trigger */}
            <button
                type="button"
                aria-label={open ? 'Close menu' : 'Open menu'}
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-white/90 transition-colors hover:bg-white/10 hover:text-white md:hidden"
            >
                {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            {/* Mobile drawer */}
            {open && (
                <>
                    <button
                        type="button"
                        aria-label="Close menu"
                        onClick={() => setOpen(false)}
                        className="fixed inset-0 top-16 z-40 bg-black/45 backdrop-blur-sm md:hidden"
                    />
                    <div className="absolute inset-x-0 top-16 z-50 border-b border-brand-leaf/25 bg-forest/95 px-4 pb-5 pt-3 shadow-2xl backdrop-blur-xl md:hidden">
                        <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
                            {links.map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    data-active={isActive(link.href)}
                                    onClick={() => setOpen(false)}
                                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-white/85 data-[active=true]:bg-brand-green data-[active=true]:text-white"
                                >
                                    {link.label}
                                </Link>
                            ))}
                        </nav>
                        <Link
                            href="/#contact"
                            onClick={() => setOpen(false)}
                            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-cream px-4 py-2.5 text-sm font-semibold text-forest"
                        >
                            Request a Quote <ArrowUpRight className="h-4 w-4 text-brand-green" />
                        </Link>
                        <div className="mt-3 border-t border-white/10 pt-2">
                            <AdminMenu variant="mobile" onNavigate={() => setOpen(false)} />
                        </div>
                    </div>
                </>
            )}
        </>
    );
}
