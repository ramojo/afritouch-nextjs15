"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
    Utensils,
    Leaf,
    Coffee,
    Wine,
    ChefHat,
    Check,
    ArrowRight,
    Sparkles,
} from "lucide-react";
import QuoteDialog from "@/components/QuoteDialog";
import { Reveal } from "@/components/gallery/reveal";
import { Package } from "@/app/types/package";
import { packageAccent, packageAccentSoft } from "@/lib/brand";

const MenuSection = ({
    title,
    items,
    icon,
}: {
    title: string;
    items: string[];
    icon: React.ReactNode;
}) => {
    if (!items || items.length === 0) return null;
    return (
        <div className="space-y-3">
            <div className="flex items-center gap-2.5 border-b border-border/80 pb-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-green/10 text-brand-green">
                    {icon}
                </span>
                <h4 className="font-serif text-lg font-semibold text-wine dark:text-saffron-light">
                    {title}
                </h4>
            </div>
            <ul className="space-y-2 pl-1">
                {items.map((item, idx) => (
                    <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground/85"
                    >
                        <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-brand-leaf" />
                        <span>{item}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default function PackagesClient({ packages }: { packages: Package[] }) {
    if (packages.length === 0) {
        return (
            <div className="min-h-screen pt-28 px-4 text-center">
                <p className="text-muted-foreground">
                    No packages have been published yet.
                </p>
            </div>
        );
    }

    const defaultId = packages.find((p) => p.popular)?.id ?? packages[0].id;

    return (
        <div className="min-h-screen bg-background pt-28 pb-24 px-4 md:px-8">
            <div className="max-w-5xl mx-auto space-y-10">
                <Reveal className="text-center space-y-3">
                    <p className="eyebrow">Our menus</p>
                    <h1 className="text-4xl md:text-5xl font-semibold font-serif tracking-tight text-foreground">
                        Curated Catering{" "}
                        <span className="italic font-normal text-wine dark:text-saffron-light">
                            Packages
                        </span>
                    </h1>
                    <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                        Thoughtfully balanced menus for corporate lunches, weddings
                        and celebrations. Choose a tier below to explore every course.
                    </p>
                </Reveal>

                <Tabs defaultValue={defaultId} className="w-full">
                    <TabsList className="w-full flex h-auto flex-wrap justify-center gap-2 bg-transparent mb-8 p-0">
                        {packages.map((pkg) => {
                            const accent = packageAccent(pkg.color);
                            return (
                                <TabsTrigger
                                    key={pkg.id}
                                    value={pkg.id}
                                    className="rounded-full border border-border bg-card px-5 py-2.5 text-sm font-semibold text-muted-foreground shadow-sm transition-all hover:text-foreground hover:border-brand-green/40 data-[state=active]:border-brand-green data-[state=active]:bg-brand-green data-[state=active]:text-white data-[state=active]:shadow-md"
                                >
                                    <span
                                        className="mr-2 inline-block h-2 w-2 rounded-full ring-1 ring-black/10"
                                        style={{ backgroundColor: accent }}
                                        aria-hidden="true"
                                    />
                                    {pkg.name}
                                </TabsTrigger>
                            );
                        })}
                    </TabsList>

                    {packages.map((pkg) => {
                        const accent = packageAccent(pkg.color);
                        const softBg = packageAccentSoft(pkg.color);
                        return (
                            <TabsContent
                                key={pkg.id}
                                value={pkg.id}
                                className="animate-in fade-in duration-300"
                            >
                                <Card
                                    className="surface-elevated overflow-hidden border-t-4"
                                    style={{ borderTopColor: accent }}
                                >
                                    <CardHeader
                                        className="relative px-6 pb-8 pt-9 text-center md:px-10 border-b border-border/70"
                                        style={{
                                            background: `linear-gradient(180deg, ${softBg} 0%, transparent 100%)`,
                                        }}
                                    >
                                        <div className="flex items-center justify-center gap-2 mb-3">
                                            <Badge
                                                variant="outline"
                                                className="rounded-full border-transparent px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em]"
                                                style={{
                                                    backgroundColor: softBg,
                                                    color: accent,
                                                }}
                                            >
                                                Catering Tier
                                            </Badge>
                                            {pkg.popular && (
                                                <Badge className="rounded-full border-0 bg-wine px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-cream hover:bg-wine">
                                                    <Sparkles className="mr-1 h-3 w-3 text-saffron-light" />
                                                    Most Popular
                                                </Badge>
                                            )}
                                        </div>

                                        <h2 className="text-3xl md:text-4xl font-semibold font-serif text-foreground">
                                            {pkg.name}
                                        </h2>
                                        <p className="mt-2 font-serif text-3xl md:text-4xl font-semibold text-brand-green tabular-nums">
                                            {pkg.price}{" "}
                                            <span className="font-sans text-sm font-medium text-muted-foreground">
                                                / person
                                            </span>
                                        </p>
                                        {pkg.description && (
                                            <p className="mx-auto mt-3 max-w-lg text-sm md:text-base italic text-muted-foreground leading-relaxed">
                                                {pkg.description}
                                            </p>
                                        )}

                                        <div className="mt-6 flex justify-center md:mt-0 md:block md:absolute md:top-8 md:right-8">
                                            <QuoteDialog
                                                packageName={pkg.name}
                                                packageId={pkg.id}
                                                trigger={
                                                    <Button className="rounded-full bg-brand-green px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-green-deep transition-all flex items-center gap-2">
                                                        Book This Menu
                                                        <ArrowRight className="h-4 w-4" />
                                                    </Button>
                                                }
                                            />
                                        </div>
                                    </CardHeader>

                                    {pkg.images.length > 0 && (
                                        <div className="bg-muted/30 px-6 md:px-10 py-6 border-b border-border/60">
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                                {pkg.images.map((src, idx) => (
                                                    <div
                                                        key={`${src}-${idx}`}
                                                        className="relative aspect-square rounded-xl overflow-hidden shadow-sm ring-1 ring-border/60"
                                                    >
                                                        <Image
                                                            src={src}
                                                            alt={`${pkg.name} dish ${idx + 1}`}
                                                            fill
                                                            sizes="(min-width: 768px) 25vw, 50vw"
                                                            className="object-cover transition-transform duration-500 hover:scale-105"
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    <CardContent className="bg-card p-6 md:p-10">
                                        <div className="grid md:grid-cols-2 gap-x-12 gap-y-8">
                                            <div className="space-y-8">
                                                <MenuSection
                                                    title="Starch Selection"
                                                    items={pkg.starch}
                                                    icon={<ChefHat className="w-4 h-4" />}
                                                />
                                                <MenuSection
                                                    title="Protein Selection"
                                                    items={pkg.protein}
                                                    icon={<Utensils className="w-4 h-4" />}
                                                />
                                            </div>
                                            <div className="space-y-8">
                                                <MenuSection
                                                    title="Fresh Vegetables & Salads"
                                                    items={pkg.vegetables}
                                                    icon={<Leaf className="w-4 h-4" />}
                                                />
                                                <MenuSection
                                                    title="Dessert & Sweet Treats"
                                                    items={pkg.dessert || []}
                                                    icon={<Coffee className="w-4 h-4" />}
                                                />
                                                <MenuSection
                                                    title="Beverages"
                                                    items={pkg.drinks || []}
                                                    icon={<Wine className="w-4 h-4" />}
                                                />
                                            </div>
                                        </div>

                                        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-border/70 pt-6 sm:flex-row">
                                            <p className="text-xs text-muted-foreground">
                                                Want to swap a dish or add live stations? We customise every package for your event.
                                            </p>
                                            <QuoteDialog
                                                packageName={pkg.name}
                                                packageId={pkg.id}
                                                trigger={
                                                    <Button className="w-full sm:w-auto rounded-full bg-brand-green px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-green-deep">
                                                        Request a Quote
                                                        <ArrowRight className="ml-2 h-4 w-4" />
                                                    </Button>
                                                }
                                            />
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>
                        );
                    })}
                </Tabs>
            </div>

            <Link
                href="/custom-menu"
                className="fixed bottom-6 right-6 rounded-full bg-forest px-5 py-3.5 text-sm font-semibold text-cream shadow-elevated ring-1 ring-brand-leaf/40 transition-transform hover:-translate-y-0.5 hover:bg-brand-green flex items-center gap-2 z-40"
            >
                <ChefHat className="w-4 h-4 text-saffron-light" />
                Build a Custom Menu
            </Link>
        </div>
    );
}
