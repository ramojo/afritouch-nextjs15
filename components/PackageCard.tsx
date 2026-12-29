import React from 'react';
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Utensils, Leaf, Coffee, Wine, ChefHat } from "lucide-react";
import { packageAccent, packageAccentSoft } from "@/lib/brand";

interface MenuSectionProps {
    title: string;
    items: string[];
    icon: React.ReactNode;
}

const MenuSection = ({ title, items, icon }: MenuSectionProps) => {
    if (!items || items.length === 0) return null;
    return (
        <div className="mb-4 last:mb-0">
            <h4 className="flex items-center gap-2 mb-2 font-serif text-lg font-semibold text-wine dark:text-saffron-light">
                <span className="text-brand-green">{icon}</span> {title}
            </h4>
            <ul className="pl-8 space-y-1 list-none">
                {items.map((item, idx) => (
                    <li key={idx} className="relative text-muted-foreground text-sm md:text-base before:content-['•'] before:absolute before:-left-4 before:text-brand-leaf">
                        {item}
                    </li>
                ))}
            </ul>
        </div>
    );
};

export interface PackageData {
    name: string;
    price: string;
    description?: string;
    starch: string[];
    protein: string[];
    vegetables: string[];
    dessert?: string[];
    drinks?: string[];
    color: string;
}

const PackageCard = ({ pkg }: { pkg: PackageData }) => {
    const accent = packageAccent(pkg.color);
    const softBg = packageAccentSoft(pkg.color);

    return (
        <Card
            className="surface-elevated overflow-hidden border-t-4 transition-all duration-300"
            style={{ borderTopColor: accent }}
        >
            <CardHeader
                className="text-center pb-6 border-b border-border/60"
                style={{ background: `linear-gradient(180deg, ${softBg} 0%, transparent 100%)` }}
            >
                <Badge
                    variant="outline"
                    className="w-fit mx-auto mb-2 border-transparent font-sans text-[11px] font-semibold uppercase tracking-[0.16em]"
                    style={{ backgroundColor: softBg, color: accent }}
                >
                    Premium Catering
                </Badge>
                <CardTitle className="text-3xl font-serif font-semibold text-foreground tracking-tight">
                    {pkg.name}
                </CardTitle>
                <div className="mt-2 font-serif text-2xl font-semibold text-brand-green tabular-nums">
                    {pkg.price}
                </div>
                {pkg.description && (
                    <p className="text-muted-foreground italic mt-2 text-sm">{pkg.description}</p>
                )}
            </CardHeader>
            <CardContent className="p-6 md:p-8 space-y-6 bg-card">
                <MenuSection
                    title="Starch"
                    items={pkg.starch}
                    icon={<ChefHat className="w-5 h-5" />}
                />
                <MenuSection
                    title="Proteins"
                    items={pkg.protein}
                    icon={<Utensils className="w-5 h-5" />}
                />
                <MenuSection
                    title="Vegetables"
                    items={pkg.vegetables}
                    icon={<Leaf className="w-5 h-5" />}
                />
                <MenuSection
                    title="Dessert"
                    items={pkg.dessert || []}
                    icon={<Coffee className="w-5 h-5" />}
                />
                <MenuSection
                    title="Drinks"
                    items={pkg.drinks || []}
                    icon={<Wine className="w-5 h-5" />}
                />
            </CardContent>
        </Card>
    );
};

export default PackageCard;
